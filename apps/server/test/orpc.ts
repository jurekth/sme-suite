import type { RouterClient } from "@orpc/server";
import type { Context } from "../src/context";
import type { AppRouter } from "../src/implement";
import type { UserId } from "@sme-suite/domain";

import { installTestEnvDefaults } from "./env";

type TestClient = RouterClient<AppRouter>;

interface TestContextOptions {
    headers?: Headers;
}

export function createTestContext(userId?: UserId, options: TestContextOptions = {}): Context {
    return {
        headers: options.headers ?? new Headers(),
        session: userId
            ? {
                user: {
                    id: userId,
                    name: "Test User",
                    email: `${userId}@example.test`,
                    emailVerified: true,
                    image: null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
                session: {
                    id: `session-${userId}`,
                    token: `token-${userId}`,
                    userId,
                    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    ipAddress: null,
                    userAgent: null,
                },
            }
            : null,
    } as Context;
}

export async function createTestClient(userId?: UserId, options: TestContextOptions = {}): Promise<TestClient> {
    installTestEnvDefaults();

    const [{ createRouterClient }, { appRouter }] = await Promise.all([
        import("@orpc/server"),
        import("../src/implement"),
    ]);

    return createRouterClient(appRouter, {
        context: createTestContext(userId, options),
    });
}
