import { z } from "zod";
export const databaseSchema = {
    DATABASE_URL: z.string().min(1),
};
