import { createMiddleware } from "hono/factory";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
import { error } from "../utils/response.js";

export const errorHandler = createMiddleware(async (c, next) => {
  try {
    await next();
  } catch (err: unknown) {
    const e = err as Error & { code?: string };

    logger.error(`Unhandled error on ${c.req.method} ${c.req.path}:`, e.message);

    if (e.code === "ECONNREFUSED" || e.code === "ETIMEDOUT" || e.code === "PROTOCOL_CONNECTION_LOST") {
      return error(c, "DATABASE_UNAVAILABLE", "Database is currently unavailable. Please try again later.", 503);
    }

    if (e.code === "ER_NO_SUCH_TABLE") {
      return error(c, "TABLE_NOT_FOUND", "The requested data table does not exist.", 404);
    }

    if (e.code === "ER_ACCESS_DENIED_ERROR") {
      return error(c, "DATABASE_ERROR", "Database access configuration error.", 503);
    }

    const message =
      env.NODE_ENV === "development"
        ? e.message || "An unexpected error occurred"
        : "An unexpected error occurred";

    return error(c, "INTERNAL_ERROR", message, 500);
  }
});

export function notFoundHandler(c: any) {
  return error(c, "NOT_FOUND", `Route ${c.req.method} ${c.req.path} not found`, 404);
}
