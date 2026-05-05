import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import type { ProjectId, UserId } from "@sme-suite/domain";

import { expectOrpcError } from "../test/assertions";
import { setupTestDatabase, resetTestDatabase, teardownTestDatabase } from "../test/db";
import { seedUser } from "../test/fixtures";
import { createTestClient } from "../test/orpc";

const ownerId = "user-owner" as UserId;
const otherUserId = "user-other" as UserId;

describe("project procedures", () => {
    beforeAll(async () => {
        await setupTestDatabase();
    });

    beforeEach(async () => {
        await resetTestDatabase();
    });

    afterAll(async () => {
        await teardownTestDatabase();
    });

    test("rejects protected procedures without a session", async () => {
        const client = await createTestClient();

        await expectOrpcError(client.project.getAll(), "UNAUTHORIZED");
    });

    test("creates a project with default home page and site layouts", async () => {
        await seedUser(ownerId);
        const client = await createTestClient(ownerId);

        const created = await client.project.create({
            name: "Acme Studio",
            description: "A local design studio",
            contact: {
                email: "hello@acme.example",
                phone: "555-0100",
                address: "1 Main St",
            },
        });

        expect(created?.name).toBe("Acme Studio");
        expect(created?.userOwnerId).toBe(ownerId);
        expect(created?.isPublished).toBe(false);

        const projectId = created?.id as ProjectId;
        const pages = await client.page.getAll({ projectId });
        const layouts = await client.siteLayout.getAll({ projectId });

        expect(pages).toHaveLength(1);
        expect(pages[0]).toMatchObject({
            name: "Home",
            slug: "",
        });
        expect(layouts.header).toMatchObject({ projectId, slot: "header" });
        expect(layouts.footer).toMatchObject({ projectId, slot: "footer" });
    });

    test("only exposes owned projects to reads, updates, publishing, and deletion", async () => {
        await seedUser(ownerId);
        await seedUser(otherUserId);

        const ownerClient = await createTestClient(ownerId);
        const otherClient = await createTestClient(otherUserId);
        const created = await ownerClient.project.create({ name: "Owner Project" });
        const projectId = created?.id as ProjectId;

        await expectOrpcError(otherClient.project.getOne({ id: projectId }), "NOT_FOUND");
        await expectOrpcError(otherClient.project.update({ id: projectId, name: "Taken" }), "NOT_FOUND");
        await expectOrpcError(otherClient.project.publish({ id: projectId, publish: true }), "NOT_FOUND");
        await expectOrpcError(otherClient.project.delete({ id: projectId }), "NOT_FOUND");

        const published = await ownerClient.project.publish({ id: projectId, publish: true });
        expect(published.isPublished).toBe(true);
        expect(published.publishedAt).toBeInstanceOf(Date);

        const deleted = await ownerClient.project.delete({ id: projectId });
        expect(deleted).toEqual({ success: true });
        await expectOrpcError(ownerClient.project.getOne({ id: projectId }), "NOT_FOUND");
    });

    test("merges partial settings updates without replacing unrelated settings", async () => {
        await seedUser(ownerId);
        const client = await createTestClient(ownerId);
        const created = await client.project.create({
            name: "Settings Project",
            description: "Original description",
            contact: { email: "first@example.test" },
        });
        const projectId = created?.id as ProjectId;

        await client.project.update({
            id: projectId,
            settings: {
                seo: {
                    title: "SEO title",
                    description: "SEO description",
                },
            },
        });

        const updated = await client.project.update({
            id: projectId,
            settings: {
                contact: { phone: "555-0199" },
            },
        });

        expect(updated.settings).toMatchObject({
            description: "Original description",
            contact: { phone: "555-0199" },
            seo: {
                title: "SEO title",
                description: "SEO description",
            },
        });
        expect(updated.settings?.branding).toBeDefined();
    });
});
