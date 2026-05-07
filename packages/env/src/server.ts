import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";
import { isOriginList } from "./origins";

const originList = z.string().min(1).refine(isOriginList, {
  message: "Expected one or more comma-separated URL origins",
});

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    STRIPE_SECRET_KEY: z.string().min(1),
    STRIPE_WEBHOOK_SECRET: z.string().min(1),
    STRIPE_PRO_PRICE_ID: z.string().min(1),
    STRIPE_PRO_YEARLY_PRICE_ID: z.string().min(1),
    CORS_ORIGIN: originList,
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
    OPENROUTER_API_KEY: z.string().min(1).optional(),
    OPENROUTER_MODEL: z.string().min(1).default("x-ai/grok-4-fast"),
    OPENROUTER_HTTP_REFERER: z.string().url().optional(),
    PUBLIC_DOMAIN: z.string().min(1).default("localhost"),
    CUSTOM_DOMAIN_CNAME_TARGET: z.string().min(1).default("sites.jrth.dev"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
