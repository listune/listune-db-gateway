import type { Pool } from "mysql2/promise";
import { getQuickDBValue } from "../../db/mysql.js";
import type {
  GuildStats,
  GuildTopTrackEntry,
  GuildTopArtistEntry,
  GuildListeningHistoryEntry,
} from "./guilds.types.js";

export async function getGuildInfo(pool: Pool, guildId: string) {
  const [stats, premium, playedSong] = await Promise.all([
    getQuickDBValue<GuildStats>(pool, "GuildStats", guildId),
    getQuickDBValue<any>(pool, "PremiumGuildLegacy", guildId),
    getQuickDBValue<any>(pool, "PlayedSongGuild", guildId),
  ]);

  return {
    guildId,
    guildName: playedSong?.GuildName ?? null,
    listenTimeMs: stats?.listenTimeMs ?? 0,
    tracksPlayed: stats?.tracksPlayed ?? 0,
    updatedAt: stats?.updatedAt ?? null,
    isPremium: premium?.isPremium ?? false,
    premiumPlan: premium?.plan ?? "Free",
  };
}

export async function getGuildStats(pool: Pool, guildId: string) {
  const [stats, topTrackEntry, topArtistEntry] = await Promise.all([
    getQuickDBValue<GuildStats>(pool, "GuildStats", guildId),
    getQuickDBValue<{ Tracks: GuildTopTrackEntry[] }>(pool, "GuildTopTrack", guildId),
    getQuickDBValue<{ Artists: GuildTopArtistEntry[] }>(pool, "GuildTopArtist", guildId),
  ]);

  return {
    guildId,
    listenTimeMs: stats?.listenTimeMs ?? 0,
    tracksPlayed: stats?.tracksPlayed ?? 0,
    updatedAt: stats?.updatedAt ?? null,
    topTracks: (topTrackEntry?.Tracks ?? [])
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((t) => ({
        trackId: t.trackId,
        name: t.name,
        trackUrl: t.trackUrl ?? null,
        artworkUrl: t.artworkUrl ?? null,
        count: t.count,
      })),
    topArtists: (topArtistEntry?.Artists ?? [])
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((a) => ({
        artistId: a.artistId,
        name: a.name,
        artistUrl: a.artistUrl ?? null,
        artworkUrl: a.artworkUrl ?? null,
        count: a.count,
      })),
  };
}

export async function getGuildHistory(
  pool: Pool,
  guildId: string,
  limit = 50,
  offset = 0
): Promise<{ tracks: GuildListeningHistoryEntry[]; total: number }> {
  const data = await getQuickDBValue<{ tracks: GuildListeningHistoryEntry[] }>(
    pool,
    "GuildListeningHistory",
    guildId
  );

  const allTracks = data?.tracks ?? [];
  const sorted = allTracks.sort((a, b) => b.playedAt - a.playedAt);

  return {
    tracks: sorted.slice(offset, offset + limit),
    total: sorted.length,
  };
}

export async function getGuildPremium(pool: Pool, guildId: string) {
  const data = await getQuickDBValue<any>(pool, "PremiumGuildLegacy", guildId);
  if (!data) {
    return {
      guildId,
      isPremium: false,
      plan: "Free",
      redeemedAt: null,
      expiresAt: null,
    };
  }

  return {
    guildId,
    isPremium: data.isPremium ?? false,
    plan: data.plan ?? "Free",
    redeemedAt: data.redeemedAt ?? null,
    expiresAt: data.expiresAt ?? null,
  };
}
