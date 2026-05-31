import { createMiddleware } from "hono/factory";
import { env } from "../config/env.js";
import { error } from "../utils/response.js";
import { timingSafeEqual } from "node:crypto";

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    const buf = Buffer.alloc(a.length);
    timingSafeEqual(buf, buf);
    return false;
  }
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export const authMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header("Authorization");
  const customHeader = c.req.header("x-admin-secret");

  let providedSecret: string | null = null;

  if (authHeader) {
    const parts = authHeader.split(" ");
    if (parts.length === 2 && parts[0] === "Bearer") {
      providedSecret = parts[1];
    }
  }

  if (!providedSecret && customHeader) {
    providedSecret = customHeader;
  }

  if (!providedSecret) {
    return error(c, "AUTH_MISSING", "Authentication required. Provide Authorization: Bearer <secret> header.", 401);
  }

  if (!safeCompare(providedSecret, env.ADMIN_SECRET)) {
    return error(c, "AUTH_INVALID", "Invalid authentication credentials.", 403);
  }

  await next();
});
