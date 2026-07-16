import { z } from "zod";
const booleanFlag = z.preprocess((value) => {
    if (value === undefined || value === "") {
        return false;
    }
    if (typeof value === "boolean") {
        return value;
    }
    if (typeof value === "string") {
        const normalized = value.toLowerCase();
        if (["true", "1", "yes", "on"].includes(normalized)) {
            return true;
        }
        if (["false", "0", "no", "off"].includes(normalized)) {
            return false;
        }
    }
    return value;
}, z.boolean());
export const commonServerSchema = {
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
    USE_MOCK_DATA: booleanFlag,
};
export const commonWebSchema = {
    VITE_PUBLIC_DOMAIN: z.string().default("localhost"),
};
