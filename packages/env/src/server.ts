import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    POLAR_ACCESS_TOKEN: z.string().min(1),
    POLAR_SUCCESS_URL: z.url(),
    POLAR_WEBHOOK_SECRET: z.string().min(1),
    POLAR_SERVER: z.enum(["sandbox", "production"]).default("sandbox"),
    CORS_ORIGIN: z.url(),
    CLICKHOUSE_USER: z.string().min(1),
    CLICKHOUSE_PASSWORD: z.string().min(1),
    CLICKHOUSE_HOST: z.string().min(1).default("http://localhost:18123"),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    // S3 Configuration
    S3_BUCKET: z.string().min(1),
    S3_REGION: z.string().min(1),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),
    S3_USE_LOCALSTACK: z.boolean().default(false),
    S3_ENDPOINT: z.string().optional(), // For S3-compatible services like Cloudflare R2, MinIO
    S3_PUBLIC_URL: z.string().optional(), // Public URL prefix for accessing files
    // Imgproxy Configuration
    IMGPROXY_URL: z.string().url().optional(),
    IMGPROXY_KEY: z.string().min(1).optional(),
    IMGPROXY_SALT: z.string().min(1).optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
