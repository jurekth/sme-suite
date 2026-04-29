import { neon, neonConfig } from "@neondatabase/serverless";
import { env } from "@sme-suite/env/renderer";
import { drizzle } from "drizzle-orm/neon-http";
import ws from "ws";

import * as schema from "./schema";

neonConfig.webSocketConstructor = ws;

const sql = neon(env.DATABASE_URL);
export const db = drizzle(sql, { schema });