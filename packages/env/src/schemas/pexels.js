import { z } from "zod";
export const pexelsSchema = {
    PEXELS_API_KEY: z.string().min(1).optional(),
};
