import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { success, error } from "../../utils/response.js";

export function createHealthRoutes(pool: Pool) {
  const router = new Hono();

  const healthCheck = async (c: any) => {
    let dbStatus = "unknown";
    let dbLatencyMs: number | null = null;

    try {
      const start = Date.now();
      const conn = await pool.getConnection();
      await conn.query("SELECT 1");
      conn.release();
      dbLatencyMs = Date.now() - start;
      dbStatus = "connected";
    } catch {
      dbStatus = "disconnected";
    }

    return success(c, {
      status: "ok",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      database: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
    });
  };

  router.get("/", healthCheck);

  return router;
}
