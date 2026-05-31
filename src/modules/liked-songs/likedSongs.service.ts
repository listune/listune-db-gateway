import type { Pool } from "mysql2/promise";
import { getQuickDBValue } from "../../db/mysql.js";
import type { LikedSongEntry, LikedArtistEntry, LikedAlbumEntry } from "./likedSongs.types.js";

export async function getUserLikedSongs(
  pool: Pool,
  userId: string,
  limit = 50,
  offset = 0
): Promise<{ tracks: LikedSongEntry[]; total: number }> {
  const data = await getQuickDBValue<{ tracks: LikedSongEntry[] }>(pool, "LikedSongs", userId);
  const allTracks = data?.tracks ?? [];
  const sorted = allTracks.sort((a, b) => b.likedAt - a.likedAt);

  return {
    tracks: sorted.slice(offset, offset + limit),
    total: sorted.length,
  };
}

export async function getUserLikedArtists(
  pool: Pool,
  userId: string,
  limit = 50,
  offset = 0
): Promise<{ artists: LikedArtistEntry[]; total: number }> {
  const data = await getQuickDBValue<{ artists: LikedArtistEntry[] }>(pool, "LikedArtist", userId);
  const allArtists = data?.artists ?? [];
  const sorted = allArtists.sort((a, b) => b.likedAt - a.likedAt);

  return {
    artists: sorted.slice(offset, offset + limit),
    total: sorted.length,
  };
}

export async function getUserLikedAlbums(
  pool: Pool,
  userId: string,
  limit = 50,
  offset = 0
): Promise<{ albums: LikedAlbumEntry[]; total: number }> {
  const data = await getQuickDBValue<{ albums: LikedAlbumEntry[] }>(pool, "LikedAlbum", userId);
  const allAlbums = data?.albums ?? [];
  const sorted = allAlbums.sort((a, b) => b.likedAt - a.likedAt);

  return {
    albums: sorted.slice(offset, offset + limit),
    total: sorted.length,
  };
}
