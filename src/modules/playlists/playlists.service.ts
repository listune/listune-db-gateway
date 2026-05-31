import type { Pool, RowDataPacket } from "mysql2/promise";
import { getQuickDBValue, getAllQuickDBValues, countQuickDBRows } from "../../db/mysql.js";
import type { Playlist } from "./playlists.types.js";

export async function getUserPlaylists(
  pool: Pool,
  userId: string,
  limit = 20,
  offset = 0
): Promise<{ playlists: Playlist[]; total: number }> {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT \`id\`, \`value\` FROM \`playlist\` WHERE JSON_EXTRACT(\`value\`, '$.owner') = ? ORDER BY JSON_EXTRACT(\`value\`, '$.created') DESC LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    const [countRows] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM \`playlist\` WHERE JSON_EXTRACT(\`value\`, '$.owner') = ?`,
      [userId]
    );

    const playlists: Playlist[] = (rows || []).map((row) => {
      const val = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
      return {
        id: val.id ?? row.id,
        name: val.name ?? "Untitled",
        owner: val.owner ?? userId,
        tracks: val.tracks ?? [],
        private: val.private ?? false,
        created: val.created ?? 0,
        description: val.description ?? null,
      };
    });

    return {
      playlists,
      total: countRows[0]?.total ?? 0,
    };
  } catch (err: unknown) {
    const e = err as { code?: string };
    if (e.code === "ER_NO_SUCH_TABLE") {
      return { playlists: [], total: 0 };
    }
    throw err;
  }
}

export async function getPlaylistById(
  pool: Pool,
  playlistId: string
): Promise<Playlist | null> {
  const data = await getQuickDBValue<any>(pool, "playlist", playlistId);
  if (!data) return null;

  return {
    id: data.id ?? playlistId,
    name: data.name ?? "Untitled",
    owner: data.owner ?? "",
    tracks: data.tracks ?? [],
    private: data.private ?? false,
    created: data.created ?? 0,
    description: data.description ?? null,
  };
}
