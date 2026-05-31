import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { listTables, getTableDetail } from "./schema.service.js";
import { success, error } from "../../utils/response.js";

export function createSchemaRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/tables", async (c) => {
    const tables = await listTables(pool);
    return success(c, { tables });
  });

  router.get("/tables/:table", async (c) => {
    const tableName = c.req.param("table");
    const detail = await getTableDetail(pool, tableName);

    if (!detail) {
      return error(
        c,
        "TABLE_NOT_ALLOWED",
        `Table "${tableName}" is not in the known tables allowlist.`,
        404
      );
    }

    return success(c, detail);
  });

  return router;
}
