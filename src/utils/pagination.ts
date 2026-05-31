import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

export function getOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

export const snowflakeSchema = z
  .string()
  .regex(/^\d{17,20}$/, "Invalid Discord ID format");
