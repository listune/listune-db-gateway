import mysql from "mysql2/promise";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

export function createPool(): mysql.Pool {
  const pool = mysql.createPool({
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    database: env.DATABASE_NAME,
    ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
    connectionLimit: env.DATABASE_CONNECTION_LIMIT,
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 10000,
  });

  pool.on("connection", () => {
    logger.debug("New database connection established");
  });

  return pool;
}

export async function getQuickDBValue<T = unknown>(
  pool: mysql.Pool,
  table: string,
  key: string
): Promise<T | null> {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT \`json\` AS \`value\` FROM \`${sanitizeTableName(table)}\` WHERE \`ID\` = ? LIMIT 1`,
      [key]
    );

    if (!rows || rows.length === 0) return null;

    const raw = rows[0].value;
    if (raw === null || raw === undefined) return null;

    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as T;
    }
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === "ER_NO_SUCH_TABLE" || error.code === "ER_BAD_FIELD_ERROR") {
      return null;
    }
    throw err;
  }
}

export async function getAllQuickDBValues<T = unknown>(
  pool: mysql.Pool,
  table: string,
  limit = 1000,
  offset = 0
): Promise<{ id: string; value: T }[]> {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT \`ID\` AS \`id\`, \`json\` AS \`value\` FROM \`${sanitizeTableName(table)}\` LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return (rows || []).map((row) => ({
      id: row.id as string,
      value: safeParseJSON<T>(row.value),
    }));
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === "ER_NO_SUCH_TABLE" || error.code === "ER_BAD_FIELD_ERROR") {
      return [];
    }
    throw err;
  }
}

export async function countQuickDBRows(
  pool: mysql.Pool,
  table: string
): Promise<number> {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM \`${sanitizeTableName(table)}\``
    );
    return rows[0]?.total ?? 0;
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === "ER_NO_SUCH_TABLE" || error.code === "ER_BAD_FIELD_ERROR") {
      return 0;
    }
    throw err;
  }
}

function sanitizeTableName(name: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid table name: ${name}`);
  }
  return name;
}

function safeParseJSON<T>(raw: unknown): T {
  if (raw === null || raw === undefined) return null as T;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as T;
    }
  }
  return raw as T;
}
