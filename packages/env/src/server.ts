import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import {
  databaseSchema,
  authSchema,
  stripeSchema,
  s3Schema,
  imgproxySchema,
  analyticsSchema,
  aiSchema,
  pexelsSchema,
  queueSchema,
  emailSchema,
  bullboardSchema,
  commonServerSchema,
} from "./schemas";
import { z } from "zod";

export const env = createEnv({
  server: {
    ...databaseSchema,
    ...authSchema,
    ...stripeSchema,
    ...s3Schema,
    ...imgproxySchema,
    ...analyticsSchema,
    ...aiSchema,
    ...pexelsSchema,
    ...queueSchema,
    ...emailSchema,
    ...bullboardSchema,
    ...commonServerSchema,
    CORS_ORIGIN: z
      .string()
      .min(1)
      .refine(
        (value) => value.split(",").every((part) => part.trim() === "" || z.url().safeParse(part.trim()).success),
        "CORS_ORIGIN must be a comma-separated list of valid URLs",
      ),
    PUBLIC_DOMAIN: z.string().min(1).default("localhost"),
    CUSTOM_DOMAIN_CNAME_TARGET: z.string().min(1).default("sites.jrth.dev"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
