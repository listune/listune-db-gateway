import type { Context } from "hono";

export function success<T>(c: Context, data: T, meta?: Record<string, unknown>, status = 200) {
  return c.json(
    {
      success: true as const,
      data,
      ...(meta ? { meta } : {}),
    },
    status as any
  );
}

export function error(
  c: Context,
  code: string,
  message: string,
  status = 400
) {
  return c.json(
    {
      success: false as const,
      error: {
        code,
        message,
      },
    },
    status as any
  );
}

export function paginated<T>(
  c: Context,
  data: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
  }
) {
  return c.json({
    success: true as const,
    data,
    meta: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      hasMore: pagination.page * pagination.limit < pagination.total,
    },
  });
}
