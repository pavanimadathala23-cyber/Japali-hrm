import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_NAME: z.string().default('Smart HRMS'),
  DATABASE_URL: z.string().min(1).default('postgresql://hrms_user:hrms_secret_pass@localhost:5432/smart_hrms?schema=public'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:8081'),
});

export const env = envSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);
