import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";

import * as schema from "@sme-suite/db/schema/index";

import { installTestEnvDefaults } from "./env";

type TestDatabase = NodePgDatabase<typeof schema>;

const TRUNCATE_SQL = `
    TRUNCATE TABLE
        "media",
        "blog_post",
        "project_domain",
        "site_layout",
        "page",
        "subscription",
        "account",
        "session",
        "verification",
        "project",
        "user"
    RESTART IDENTITY CASCADE
`;

let pool: Pool | null = null;
let db: TestDatabase | null = null;

function assertTestDatabaseUrl(rawUrl: string | undefined): string {
    if (process.env.NODE_ENV !== "test") {
        throw new Error("Refusing to run DB tests unless NODE_ENV is test.");
    }

    if (!rawUrl) {
        throw new Error("TEST_DATABASE_URL is required for server integration tests.");
    }

    const parsed = new URL(rawUrl);
    const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    const looksLikeTestDatabase = /(^|[_-])test(s)?($|[_-])|test/i.test(databaseName);

    if (!looksLikeTestDatabase) {
        throw new Error(`Refusing to run DB tests against non-test database "${databaseName}".`);
    }

    return rawUrl;
}

async function resetSchema(clientPool: Pool) {
    const bootstrapSql = await Bun.file(new URL("./schema.sql", import.meta.url)).text();

    await clientPool.query("DROP SCHEMA IF EXISTS public CASCADE");
    await clientPool.query("CREATE SCHEMA public");

    for (const statement of bootstrapSql.split(";")) {
        const sql = statement.trim();
        if (sql) {
            await clientPool.query(sql);
        }
    }
}

export async function setupTestDatabase() {
    installTestEnvDefaults();

    const databaseUrl = assertTestDatabaseUrl(process.env.TEST_DATABASE_URL);
    process.env.DATABASE_URL = databaseUrl;

    pool = new Pool({ connectionString: databaseUrl });
    db = drizzle(pool, { schema });

    await resetSchema(pool);

    const { setDbForTesting } = await import("@sme-suite/db");
    setDbForTesting(db);
}

export async function resetTestDatabase() {
    if (!pool) throw new Error("Test database has not been set up.");

    await pool.query(TRUNCATE_SQL);
}

export async function teardownTestDatabase() {
    if (pool) {
        await pool.end();
    }

    pool = null;
    db = null;

    const { resetDbForTesting } = await import("@sme-suite/db");
    resetDbForTesting();
}

export function getTestDb(): TestDatabase {
    if (!db) throw new Error("Test database has not been set up.");

    return db;
}
