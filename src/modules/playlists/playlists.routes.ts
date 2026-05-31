import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getUserPlaylists, getPlaylistById } from "./playlists.service.js";
import { success, error } from "../../utils/response.js";
import { snowflakeSchema, paginationSchema } from "../../utils/pagination.js";

export function createPlaylistRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/:userId/playlists", async (c) => {
    const userId = c.req.param("userId");
    const userParsed = snowflakeSchema.safeParse(userId);
    if (!userParsed.success) {
      return error(c, "INVALID_USER_ID", "Invalid Discord user ID format.", 400);
    }

    const pageParsed = paginationSchema.safeParse({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
    });
    if (!pageParsed.success) {
      return error(c, "INVALID_PAGINATION", "Invalid pagination parameters.", 400);
    }

    const { page, limit } = pageParsed.data;
    const offset = (page - 1) * limit;
    const { playlists, total } = await getUserPlaylists(pool, userParsed.data, limit, offset);

    return c.json({
      success: true,
      data: playlists.map((p) => ({
        id: p.id,
        name: p.name,
        owner: p.owner,
        trackCount: p.tracks.length,
        private: p.private,
        created: p.created,
        description: p.description,
      })),
      meta: { page, limit, total, hasMore: page * limit < total },
    });
  });

  router.get("/:playlistId", async (c) => {
    const playlistId = c.req.param("playlistId");

    if (!playlistId || playlistId.length > 100) {
      return error(c, "INVALID_PLAYLIST_ID", "Invalid playlist ID.", 400);
    }

    const playlist = await getPlaylistById(pool, playlistId);

    if (!playlist) {
      return error(c, "PLAYLIST_NOT_FOUND", `Playlist "${playlistId}" not found.`, 404);
    }

    return success(c, playlist);
  });

  return router;
}
