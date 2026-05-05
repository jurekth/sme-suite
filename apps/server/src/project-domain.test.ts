import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";
import type { ProjectId, UserId } from "@sme-suite/domain";

import { expectOrpcError } from "../test/assertions";
import { setupTestDatabase, resetTestDatabase, teardownTestDatabase } from "../test/db";
import { seedUser } from "../test/fixtures";
import { createTestClient } from "../test/orpc";

const resolveCname = mock(async () => ["sites.example.test."]);

mock.module("node:dns/promises", () => ({
    resolveCname,
}));

const ownerId = "domain-owner" as UserId;
const otherUserId = "domain-other" as UserId;
const originalFetch = globalThis.fetch;

async function createProjectForUser(userId: UserId, name: string) {
    await seedUser(userId);
    const client = await createTestClient(userId);
    const project = await client.project.create({ name });

    if (!project) throw new Error("Expected project to be created");

    return { client, projectId: project.id as ProjectId };
}

describe("project domain procedures", () => {
    beforeAll(async () => {
        await setupTestDatabase();
    });

    beforeEach(async () => {
        await resetTestDatabase();
        resolveCname.mockClear();
        globalThis.fetch = mock(async () => new Response("ok", { status: 204 })) as unknown as typeof fetch;
    });

    afterAll(async () => {
        globalThis.fetch = originalFetch;
        await teardownTestDatabase();
    });

    test("upserts, checks, and deletes a domain for an owned project", async () => {
        const { client, projectId } = await createProjectForUser(ownerId, "Domain Project");

        const saved = await client.project.upsertDomain({
            projectId,
            hostname: " WWW.CustomerDomain.com. ",
        });

        expect(saved.domain).toMatchObject({
            projectId,
            hostname: "www.customerdomain.com",
            status: "pending_dns",
            kind: "www",
        });
        expect(saved.instructions[0]).toMatchObject({
            type: "CNAME",
            name: "www.customerdomain.com",
            value: "sites.example.test",
        });

        const checked = await client.project.checkDomain({ projectId });
        expect(resolveCname).toHaveBeenCalledWith("www.customerdomain.com");
        expect(checked.domain?.status).toBe("active");
        expect(checked.domain?.verifiedAt).toBeInstanceOf(Date);
        expect(checked.checks.map((check) => check.status)).toEqual(["valid", "valid"]);

        expect(await client.project.deleteDomain({ projectId })).toEqual({ success: true });
        const afterDelete = await client.project.getDomain({ projectId });
        expect(afterDelete.domain).toBeNull();
    });

    test("rejects cross-user domain ownership and hostname conflicts", async () => {
        const owner = await createProjectForUser(ownerId, "Domain Owner");
        const other = await createProjectForUser(otherUserId, "Other Project");

        await owner.client.project.upsertDomain({
            projectId: owner.projectId,
            hostname: "www.shared-domain.com",
        });

        await expectOrpcError(
            other.client.project.upsertDomain({
                projectId: other.projectId,
                hostname: "www.shared-domain.com",
            }),
            "CONFLICT",
        );
        await expectOrpcError(
            other.client.project.deleteDomain({ projectId: owner.projectId }),
            "NOT_FOUND",
        );
    });
});
