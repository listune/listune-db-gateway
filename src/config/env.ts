import { z } from "zod";

const envSchema = z.object({
  DATABASE_HOST: z.string().min(1, "DATABASE_HOST is required"),
  DATABASE_PORT: z.coerce.number().int().positive().default(3306),
  DATABASE_USER: z.string().min(1, "DATABASE_USER is required"),
  DATABASE_PASSWORD: z.string().min(1, "DATABASE_PASSWORD is required"),
  DATABASE_NAME: z.string().min(1, "DATABASE_NAME is required"),
  DATABASE_SSL: z
    .string()
    .default("false")
    .transform((v) => v === "true"),
  DATABASE_CONNECTION_LIMIT: z.coerce.number().int().positive().default(5),
  ADMIN_SECRET: z.string().min(16, "ADMIN_SECRET must be at least 16 characters"),
  PORT: z.coerce.number().int().positive().default(3001),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  • ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    console.error(`\n❌ Environment validation failed:\n${formatted}\n`);
    console.error("Copy .env.example to .env and fill in your values.\n");
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
