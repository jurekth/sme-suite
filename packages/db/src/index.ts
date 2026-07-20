import { neonConfig, Pool } from "@neondatabase/serverless";
import { env } from "@sme-suite/env/renderer";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";

import * as schema from "./schema";

function createProductionDb() {
    const pool = new Pool({ connectionString: env.DATABASE_URL });
    return drizzle(pool, { schema });
}

neonConfig.webSocketConstructor = ws;

export type Db = ReturnType<typeof createProductionDb>;

export let db: Db = createProductionDb();

