import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .default('postgresql://postgres:postgres@localhost:5432/ksk_orthocare'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('ksk-orthocare-dev-jwt-secret-change-in-prod'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  ADMIN_DEFAULT_EMAIL: z.string().email().default('admin@kskorthocare.local'),
  ADMIN_DEFAULT_PASSWORD: z.string().min(8).default('ChangeMeNow!2026'),
  YOUTUBE_API_KEY: z.string().trim().optional(),
  YOUTUBE_CHANNEL_ID: z.string().trim().default('UCSGwrQSpU-4IxS5KUclXH_g'),
  BLOGGER_API_KEY: z.string().trim().optional(),
  BLOGGER_BLOG_URL: z.string().trim().default('https://kskorthocare.blogspot.com/'),
  BLOGGER_BLOG_ID: z.string().trim().optional(),
  GOOGLE_PLACES_API_KEY: z.string().trim().optional(),
  GOOGLE_PLACE_ID: z.string().trim().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
