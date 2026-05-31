import type { Pool } from "mysql2/promise";
import { getQuickDBValue } from "../../db/mysql.js";
import type {
  UserProfile,
  PlayedSongUser,
  UserStatsResponse,
  UserListeningHistoryEntry,
} from "./users.types.js";

export async function getUserProfile(pool: Pool, userId: string): Promise<UserProfile | null> {
  const data = await getQuickDBValue<any>(pool, "UserProfile", userId);
  if (!data) return null;

  return {
    userId: data.userId ?? userId,
    firstLogin: data.firstLogin ?? 0,
    lastLogin: data.lastLogin ?? 0,
    loginCount: data.loginCount ?? 0,
  };
}

export async function getUserStats(pool: Pool, userId: string): Promise<UserStatsResponse> {
  const [played, topTrack, topArtist, profile] = await Promise.all([
    getQuickDBValue<PlayedSongUser>(pool, "PlayedSongUser", userId),
    getQuickDBValue<{ Tracks: any[] }>(pool, "TopTrack", userId),
    getQuickDBValue<{ Artists: any[] }>(pool, "TopArtist", userId),
    getUserProfile(pool, userId),
  ]);

  return {
    userId,
    username: played?.username ?? null,
    displayName: played?.displayname ?? null,
    avatarURL: played?.avatarURL ?? null,
    totalSongsPlayed: played?.totalSongsPlayed ?? 0,
    listenTimeMs: played?.listenTimeMs ?? 0,
    topTracks: (topTrack?.Tracks ?? [])
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((t) => ({
        name: t.name,
        count: t.count,
        artworkUrl: t.artworkUrl ?? null,
        trackUrl: t.trackUrl ?? null,
      })),
    topArtists: (topArtist?.Artists ?? [])
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((a) => ({
        name: a.name,
        count: a.count,
        artworkUrl: a.artworkUrl ?? null,
        artistUrl: a.artistUrl ?? null,
      })),
    memberSince: profile?.firstLogin ? new Date(profile.firstLogin).toISOString() : null,
  };
}

export async function getUserListeningHistory(
  pool: Pool,
  userId: string,
  limit = 50,
  offset = 0
): Promise<{ tracks: UserListeningHistoryEntry[]; total: number }> {
  const data = await getQuickDBValue<{ tracks: UserListeningHistoryEntry[] }>(
    pool,
    "UserListeningHistory",
    userId
  );

  const allTracks = data?.tracks ?? [];
  const sorted = allTracks.sort((a, b) => b.playedAt - a.playedAt);

  return {
    tracks: sorted.slice(offset, offset + limit),
    total: sorted.length,
  };
}
