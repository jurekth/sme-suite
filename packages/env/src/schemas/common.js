import { z } from "zod";
export const commonServerSchema = {
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
};
export const commonWebSchema = {
    VITE_PUBLIC_DOMAIN: z.string().default("localhost"),
};
