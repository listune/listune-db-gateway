import "dotenv/config";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { serve } from "@hono/node-server";
import { createPool } from "./db/mysql.js";
import { logger } from "./utils/logger.js";

async function main() {
  const pool = createPool();
  try {
    const conn = await pool.getConnection();
    conn.release();
    logger.info("Database connection verified successfully");
  } catch (err) {
    logger.error("Failed to connect to database on startup:", (err as Error).message);
    logger.error("The API will start but database endpoints will return errors");
  }

  const app = createApp(pool);

  const port = env.PORT;

  serve(
    {
      fetch: app.fetch,
      port,
    },
    (info) => {
      logger.info(`Listune API running on http://localhost:${info.port}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
      logger.info(`Health check: http://localhost:${info.port}/health`);
    }
  );
}

main().catch((err) => {
  logger.error("Fatal startup error:", err);
  process.exit(1);
});
