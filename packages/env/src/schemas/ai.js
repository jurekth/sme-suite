import { z } from "zod";
export const aiSchema = {
    OPENROUTER_API_KEY: z.string().min(1).optional(),
    OPENROUTER_MODEL: z.string().min(1).default("x-ai/grok-4-fast"),
    OPENROUTER_IMAGE_MODEL: z.string().min(1).default("google/gemini-3.1-flash-image-preview"),
    OPENROUTER_HTTP_REFERER: z.string().url().optional(),
};
