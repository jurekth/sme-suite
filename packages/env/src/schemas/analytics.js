import { z } from "zod";
export const analyticsSchema = {
    CLICKHOUSE_USER: z.string().min(1),
    CLICKHOUSE_PASSWORD: z.string().min(1),
    CLICKHOUSE_HOST: z.string().min(1).default("http://localhost:18123"),
};
