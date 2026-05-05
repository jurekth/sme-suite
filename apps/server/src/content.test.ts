import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import type { BlogPostId, PageId, ProjectId, UserId } from "@sme-suite/domain";

import { expectOrpcError } from "../test/assertions";
import { setupTestDatabase, resetTestDatabase, teardownTestDatabase } from "../test/db";
import { seedUser } from "../test/fixtures";
import { createTestClient } from "../test/orpc";

const ownerId = "content-owner" as UserId;
const otherUserId = "content-other" as UserId;

async function createOwnedProject() {
    await seedUser(ownerId);
    const client = await createTestClient(ownerId);
    const project = await client.project.create({ name: "Content Project" });

    if (!project) throw new Error("Expected project to be created");

    return { client, projectId: project.id as ProjectId };
}

describe("page, blog, and site layout procedures", () => {
    beforeAll(async () => {
        await setupTestDatabase();
    });

    beforeEach(async () => {
        await resetTestDatabase();
    });

    afterAll(async () => {
        await teardownTestDatabase();
    });

    test("supports page CRUD within an owned project", async () => {
        const { client, projectId } = await createOwnedProject();

        const created = await client.page.create({
            projectId,
            name: "Services",
            slug: "services",
        });

        const pageId = created.id as PageId;
        expect(created).toMatchObject({ name: "Services", slug: "services" });

        const bySlug = await client.page.getBySlug({ projectId, slug: "services" });
        expect(bySlug.id).toBe(pageId);

        const updated = await client.page.update({
            projectId,
            id: pageId,
            content: {
                page: {
                    rootOrder: ["section-1"],
                    nodes: { "section-1": { type: "section" } },
                },
            },
        });
        expect(updated.content).toEqual({
            page: {
                rootOrder: ["section-1"],
                nodes: { "section-1": { type: "section" } },
            },
        });

        expect(await client.page.delete({ projectId, id: pageId })).toEqual({ success: true });
        await expectOrpcError(client.page.getOne({ projectId, id: pageId }), "NOT_FOUND");
    });

    test("rejects cross-user page reads before exposing records", async () => {
        const { projectId } = await createOwnedProject();
        await seedUser(otherUserId);
        const otherClient = await createTestClient(otherUserId);

        await expectOrpcError(otherClient.page.getAll({ projectId }), "FORBIDDEN");
    });

    test("upserts and reads site layouts by slot", async () => {
        const { client, projectId } = await createOwnedProject();
        const content = {
            rootOrder: ["custom-header"],
            nodes: { "custom-header": { type: "section" } },
        };

        const saved = await client.siteLayout.upsert({
            projectId,
            slot: "header",
            content,
        });
        const bySlot = await client.siteLayout.getBySlot({ projectId, slot: "header" });
        const layouts = await client.siteLayout.getAll({ projectId });

        expect(saved.content).toEqual(content);
        expect(bySlot?.id).toBe(saved.id);
        expect(layouts.header?.content).toEqual(content);
        expect(layouts.footer).toBeDefined();
    });

    test("supports blog post CRUD within an owned project", async () => {
        const { client, projectId } = await createOwnedProject();

        const created = await client.blog.create({
            projectId,
            title: "Launch notes",
            slug: "launch-notes",
        });
        const postId = created.id as BlogPostId;

        expect(created).toMatchObject({
            projectId,
            title: "Launch notes",
            slug: "launch-notes",
            status: "draft",
        });

        const updated = await client.blog.update({
            projectId,
            id: postId,
            title: "Published launch notes",
            slug: "launch-notes",
            excerpt: "What changed",
            content: "Full post",
            status: "published",
        });

        expect(updated.status).toBe("published");
        expect(updated.publishedAt).toBeInstanceOf(Date);

        const posts = await client.blog.getAll({ projectId });
        expect(posts.map((post) => post.id)).toContain(postId);

        expect(await client.blog.delete({ projectId, id: postId })).toEqual({ success: true });
        await expectOrpcError(client.blog.getOne({ projectId, id: postId }), "NOT_FOUND");
    });
});
