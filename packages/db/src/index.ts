import { neon, neonConfig } from "@neondatabase/serverless";
import { env } from "@sme-suite/env/renderer";
import { drizzle } from "drizzle-orm/neon-http";
import ws from "ws";

import * as schema from "./schema";

function createProductionDb() {
    const sql = neon(env.DATABASE_URL);
    return drizzle(sql, { schema });
}

neonConfig.webSocketConstructor = ws;

export type Db = ReturnType<typeof createProductionDb>;

export let db: Db = createProductionDb();


