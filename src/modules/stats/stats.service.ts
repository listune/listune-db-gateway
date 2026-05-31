import type { Pool } from "mysql2/promise";
import { getAllQuickDBValues, countQuickDBRows } from "../../db/mysql.js";
import type { GlobalStats, GlobalTrackEntry, GlobalArtistEntry } from "./stats.types.js";

let cachedGlobalStats: GlobalStats | null = null;
let cacheExpiry = 0;
const CACHE_TTL_MS = 60_000; // 60 seconds

export async function getGlobalStats(pool: Pool): Promise<GlobalStats> {
  const now = Date.now();
  if (cachedGlobalStats && cacheExpiry > now) {
    return cachedGlobalStats;
  }

  const [allStats, allTopTracks, allTopArtists] = await Promise.all([
    getAllQuickDBValues<any>(pool, "GuildStats", 10000),
    getAllQuickDBValues<any>(pool, "GuildTopTrack", 10000),
    getAllQuickDBValues<any>(pool, "GuildTopArtist", 10000),
  ]);

  let globalListenTimeMs = 0;
  let globalTracksPlayed = 0;

  for (const entry of allStats) {
    globalListenTimeMs += entry.value?.listenTimeMs ?? 0;
    globalTracksPlayed += entry.value?.tracksPlayed ?? 0;
  }

  const topGuilds = allStats
    .filter((e) => e.value?.tracksPlayed > 0)
    .sort((a, b) => (b.value.tracksPlayed ?? 0) - (a.value.tracksPlayed ?? 0))
    .slice(0, 10)
    .map((entry) => ({
      guildId: entry.id,
      tracksPlayed: entry.value.tracksPlayed ?? 0,
      listenTimeMs: entry.value.listenTimeMs ?? 0,
    }));

  const trackMap = new Map<string, GlobalTrackEntry>();
  for (const entry of allTopTracks) {
    const tracks = entry.value?.Tracks;
    if (!Array.isArray(tracks)) continue;
    for (const t of tracks) {
      if (!t.trackId) continue;
      const existing = trackMap.get(t.trackId);
      if (existing) {
        existing.count += t.count ?? 0;
        if (!existing.artworkUrl && t.artworkUrl) existing.artworkUrl = t.artworkUrl;
        if (!existing.trackUrl && t.trackUrl) existing.trackUrl = t.trackUrl;
      } else {
        trackMap.set(t.trackId, {
          trackId: t.trackId,
          name: t.name,
          trackUrl: t.trackUrl ?? null,
          artworkUrl: t.artworkUrl ?? null,
          count: t.count ?? 0,
        });
      }
    }
  }
  const topTracks = [...trackMap.values()].sort((a, b) => b.count - a.count).slice(0, 10);

  const artistMap = new Map<string, GlobalArtistEntry>();
  for (const entry of allTopArtists) {
    const artists = entry.value?.Artists;
    if (!Array.isArray(artists)) continue;
    for (const a of artists) {
      if (!a.artistId) continue;
      const existing = artistMap.get(a.artistId);
      if (existing) {
        existing.count += a.count ?? 0;
        if (!existing.artworkUrl && a.artworkUrl) existing.artworkUrl = a.artworkUrl;
        if (!existing.artistUrl && a.artistUrl) existing.artistUrl = a.artistUrl;
      } else {
        artistMap.set(a.artistId, {
          artistId: a.artistId,
          name: a.name,
          artistUrl: a.artistUrl ?? null,
          artworkUrl: a.artworkUrl ?? null,
          count: a.count ?? 0,
        });
      }
    }
  }
  const topArtists = [...artistMap.values()].sort((a, b) => b.count - a.count).slice(0, 10);

  const totalGuilds = allStats.length;

  const result: GlobalStats = {
    globalListenTimeMs,
    globalTracksPlayed,
    totalGuilds,
    topGuilds,
    topTracks,
    topArtists,
  };

  cachedGlobalStats = result;
  cacheExpiry = now + CACHE_TTL_MS;

  return result;
}
