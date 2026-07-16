import { z } from "zod";

export const analyticsSchema = {
  CLICKHOUSE_USER: z.string().min(1),
  CLICKHOUSE_PASSWORD: z.string().min(1),
  CLICKHOUSE_HOST: z.string().min(1).default("http://localhost:18123"),
  // Long, random, high-entropy secret used by `capjs-core` to sign/verify
  // CAP challenge JWTs. Must be consistent across server processes and at
  // least 16 bytes. When unset, the public analytics track endpoint refuses
  // all submissions.
  CAP_SECRET: z.string().min(16).optional(),
};