import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getUserProfile, getUserStats, getUserListeningHistory } from "./users.service.js";
import { success, error } from "../../utils/response.js";
import { snowflakeSchema, paginationSchema } from "../../utils/pagination.js";

export function createUserRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/:userId", async (c) => {
    const userId = c.req.param("userId");
    const parsed = snowflakeSchema.safeParse(userId);

    if (!parsed.success) {
      return error(c, "INVALID_USER_ID", "Invalid Discord user ID format. Must be a 17-20 digit number.", 400);
    }

    const profile = await getUserProfile(pool, parsed.data);

    if (!profile) {
      return error(c, "USER_NOT_FOUND", `User ${parsed.data} not found.`, 404);
    }

    return success(c, profile);
  });

  router.get("/:userId/stats", async (c) => {
    const userId = c.req.param("userId");
    const parsed = snowflakeSchema.safeParse(userId);

    if (!parsed.success) {
      return error(c, "INVALID_USER_ID", "Invalid Discord user ID format.", 400);
    }

    const stats = await getUserStats(pool, parsed.data);
    return success(c, stats);
  });

  router.get("/:userId/history", async (c) => {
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

    const { tracks, total } = await getUserListeningHistory(pool, userParsed.data, limit, offset);

    return c.json({
      success: true,
      data: tracks,
      meta: {
        page,
        limit,
        total,
        hasMore: page * limit < total,
      },
    });
  });

  return router;
}
