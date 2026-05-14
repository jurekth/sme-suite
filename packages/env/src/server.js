import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { databaseSchema, authSchema, stripeSchema, s3Schema, imgproxySchema, analyticsSchema, aiSchema, pexelsSchema, commonServerSchema, } from "./schemas";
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
        ...commonServerSchema,
        CORS_ORIGIN: z.url(),
        PUBLIC_DOMAIN: z.string().min(1).default("localhost"),
        CUSTOM_DOMAIN_CNAME_TARGET: z.string().min(1).default("sites.jrth.dev"),
    },
    runtimeEnv: process.env,
    emptyStringAsUndefined: true,
});
