import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getGlobalStats } from "./stats.service.js";
import { success } from "../../utils/response.js";

export function createStatsRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/global", async (c) => {
    const stats = await getGlobalStats(pool);
    return success(c, stats);
  });

  return router;
}
