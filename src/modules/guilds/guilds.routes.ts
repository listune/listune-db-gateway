import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getGuildInfo, getGuildStats, getGuildHistory, getGuildPremium } from "./guilds.service.js";
import { success, error } from "../../utils/response.js";
import { snowflakeSchema, paginationSchema } from "../../utils/pagination.js";

export function createGuildRoutes(pool: Pool) {
  const router = new Hono();


  router.get("/:guildId", async (c) => {
    const guildId = c.req.param("guildId");
    const parsed = snowflakeSchema.safeParse(guildId);
    if (!parsed.success) {
      return error(c, "INVALID_GUILD_ID", "Invalid Discord guild ID format.", 400);
    }

    const info = await getGuildInfo(pool, parsed.data);
    return success(c, info);
  });


  router.get("/:guildId/stats", async (c) => {
    const guildId = c.req.param("guildId");
    const parsed = snowflakeSchema.safeParse(guildId);
    if (!parsed.success) {
      return error(c, "INVALID_GUILD_ID", "Invalid Discord guild ID format.", 400);
    }

    const stats = await getGuildStats(pool, parsed.data);
    return success(c, stats);
  });


  router.get("/:guildId/history", async (c) => {
    const guildId = c.req.param("guildId");
    const guildParsed = snowflakeSchema.safeParse(guildId);
    if (!guildParsed.success) {
      return error(c, "INVALID_GUILD_ID", "Invalid Discord guild ID format.", 400);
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
    const { tracks, total } = await getGuildHistory(pool, guildParsed.data, limit, offset);

    return c.json({
      success: true,
      data: tracks,
      meta: { page, limit, total, hasMore: page * limit < total },
    });
  });


  router.get("/:guildId/premium", async (c) => {
    const guildId = c.req.param("guildId");
    const parsed = snowflakeSchema.safeParse(guildId);
    if (!parsed.success) {
      return error(c, "INVALID_GUILD_ID", "Invalid Discord guild ID format.", 400);
    }

    const premium = await getGuildPremium(pool, parsed.data);
    return success(c, premium);
  });

  return router;
}
