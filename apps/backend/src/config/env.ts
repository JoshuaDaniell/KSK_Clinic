import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  CAPTCHA_VERIFY_URL: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().url().refine((value) => new URL(value).protocol === 'https:', 'CAPTCHA_VERIFY_URL must use HTTPS').optional()
  ),
  CAPTCHA_SECRET: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().min(1).optional()
  ),
  CAPTCHA_ENABLED: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  PUBLIC_APPOINTMENT_RATE_LIMIT: z.coerce.number().int().positive().default(5),
  APPOINTMENTS_EXCEL_PATH: z.string().trim().min(1).optional(),
  APPOINTMENTS_EXPORT_KEY: z.string().trim().min(16).optional(),
  GOOGLE_SHEETS_WEBHOOK_URL: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().url().refine((value) => new URL(value).protocol === 'https:', 'GOOGLE_SHEETS_WEBHOOK_URL must use HTTPS').optional()
  ),
  GOOGLE_SHEETS_WEBHOOK_SECRET: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().min(1).optional()
  ),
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
