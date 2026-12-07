import { z } from 'zod';

/**
 * Every environment variable the application reads, validated once at
 * startup. Values come from the process environment or from `.env`.
 */
export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    /** Comma-separated list of origins allowed by CORS; empty disables CORS. */
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    /**
     * Serves Swagger UI at `/docs` and the OpenAPI document at `/docs/json`.
     * Defaults to on everywhere except production.
     */
    SWAGGER_ENABLED: z.stringbool().optional(),

    DATABASE_HOST: z.string().min(1).default('localhost'),
    DATABASE_PORT: z.coerce.number().int().positive().default(5432),
    DATABASE_USER: z.string().min(1),
    DATABASE_PASSWORD: z.string().default(''),
    DATABASE_NAME: z.string().min(1),
    /** Connect over TLS; the server certificate is verified. */
    DATABASE_SSL: z.stringbool().default(false),
    /** Accept a self-signed server certificate. Never enable in production. */
    DATABASE_SSL_ALLOW_SELF_SIGNED: z.stringbool().default(false),
    DATABASE_LOGGING: z.stringbool().default(false),
  })
  .transform((env) => ({
    ...env,
    SWAGGER_ENABLED: env.SWAGGER_ENABLED ?? env.NODE_ENV !== 'production',
  }));

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
