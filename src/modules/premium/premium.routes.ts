import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getUserPremium } from "./premium.service.js";
import { success, error } from "../../utils/response.js";
import { snowflakeSchema } from "../../utils/pagination.js";

export function createPremiumRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/:userId/premium", async (c) => {
    const userId = c.req.param("userId");
    const parsed = snowflakeSchema.safeParse(userId);
    if (!parsed.success) {
      return error(c, "INVALID_USER_ID", "Invalid Discord user ID format.", 400);
    }

    const premium = await getUserPremium(pool, parsed.data);
    return success(c, premium);
  });

  return router;
}
