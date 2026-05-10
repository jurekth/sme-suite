import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";
import { databaseSchema, s3Schema, imgproxySchema, commonServerSchema, } from "./schemas";
export const env = createEnv({
    server: {
        ...databaseSchema,
        ...s3Schema,
        ...imgproxySchema,
        ...commonServerSchema,
        PUBLIC_DOMAIN: z.string().min(1).default("localhost"),
    },
    runtimeEnv: process.env,
    emptyStringAsUndefined: true,
});
