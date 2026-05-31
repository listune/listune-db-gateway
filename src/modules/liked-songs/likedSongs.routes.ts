import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getUserLikedSongs, getUserLikedArtists, getUserLikedAlbums } from "./likedSongs.service.js";
import { error } from "../../utils/response.js";
import { snowflakeSchema, paginationSchema } from "../../utils/pagination.js";

export function createLikedSongsRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/:userId/liked-songs", async (c) => {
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
    const { tracks, total } = await getUserLikedSongs(pool, userParsed.data, limit, offset);

    return c.json({
      success: true,
      data: tracks,
      meta: { page, limit, total, hasMore: page * limit < total },
    });
  });

  router.get("/:userId/liked-artists", async (c) => {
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
    const { artists, total } = await getUserLikedArtists(pool, userParsed.data, limit, offset);

    return c.json({
      success: true,
      data: artists,
      meta: { page, limit, total, hasMore: page * limit < total },
    });
  });

  router.get("/:userId/liked-albums", async (c) => {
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
    const { albums, total } = await getUserLikedAlbums(pool, userParsed.data, limit, offset);

    return c.json({
      success: true,
      data: albums,
      meta: { page, limit, total, hasMore: page * limit < total },
    });
  });

  return router;
}
