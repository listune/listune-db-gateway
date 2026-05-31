import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { cors } from "hono/cors";
import { authMiddleware } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { rateLimit } from "./middleware/rate-limit.js";
import { requestLogger } from "./middleware/request-logger.js";
import { createHealthRoutes } from "./modules/health/health.routes.js";
import { createSchemaRoutes } from "./modules/schema/schema.routes.js";
import { createUserRoutes } from "./modules/users/users.routes.js";
import { createLikedSongsRoutes } from "./modules/liked-songs/likedSongs.routes.js";
import { createPlaylistRoutes } from "./modules/playlists/playlists.routes.js";
import { createGuildRoutes } from "./modules/guilds/guilds.routes.js";
import { createPremiumRoutes } from "./modules/premium/premium.routes.js";
import { createStatsRoutes } from "./modules/stats/stats.routes.js";
import { createWidgetRoutes } from "./modules/widget/widget.routes.js";

export function createApp(pool: Pool): Hono {
  const app = new Hono();

  app.use("*", errorHandler);
  app.use("*", cors());
  app.use("*", requestLogger);
  app.use("*", rateLimit(100, 60_000)); // 100 requests per minute per IP

  app.use("*", async (c, next) => {
    await next();
    c.header("X-Content-Type-Options", "nosniff");
    c.header("X-Frame-Options", "DENY");
    c.header("X-XSS-Protection", "1; mode=block");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");
    c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  });

  app.use("*", async (c, next) => {
    const contentLength = c.req.header("content-length");
    if (contentLength && parseInt(contentLength) > 1_048_576) {
      return c.json(
        {
          success: false,
          error: {
            code: "PAYLOAD_TOO_LARGE",
            message: "Request body exceeds 1MB limit.",
          },
        },
        413
      );
    }
    await next();
  });

  app.get("/", (c) =>
    c.json({
      success: true,
      data: {
        name: "Listune API",
        version: "1.0.0",
        status: "operational",
        health: "/health",
      },
    })
  );
  app.route("/health", createHealthRoutes(pool));
  app.route("/v1/health", createHealthRoutes(pool));
  const v1 = new Hono();
  v1.use("*", authMiddleware);
  v1.route("/schema", createSchemaRoutes(pool));
  v1.route("/users", createUserRoutes(pool));
  v1.route("/users", createLikedSongsRoutes(pool));
  v1.route("/users", createPlaylistRoutes(pool));
  v1.route("/playlists", createPlaylistRoutes(pool));
  v1.route("/users", createPremiumRoutes(pool));
  v1.route("/guilds", createGuildRoutes(pool));
  v1.route("/stats", createStatsRoutes(pool));
  v1.route("/widget", createWidgetRoutes(pool));
  app.route("/v1", v1);
  app.notFound(notFoundHandler);

  return app;
}
