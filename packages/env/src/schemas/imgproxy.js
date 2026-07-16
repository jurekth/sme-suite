import { z } from "zod";
export const imgproxySchema = {
    IMGPROXY_URL: z.string().url().optional(),
    IMGPROXY_KEY: z.string().min(1).optional(),
    IMGPROXY_SALT: z.string().min(1).optional(),
};
