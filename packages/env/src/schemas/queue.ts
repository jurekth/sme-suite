import { z } from "zod";

export const queueSchema = {
  REDIS_URL: z.string().min(1).default("redis://localhost:6379"),
};
