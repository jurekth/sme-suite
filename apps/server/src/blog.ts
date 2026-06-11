import { db } from "@sme-suite/db";
import { blogPost } from "@sme-suite/db/schema/blog";
import type { BlogPostId, ProjectId } from "@sme-suite/domain";
import { normalizeRichTextContent } from "@sme-suite/editor-content/rich-text";
import { and, desc, eq, ne } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";

const POSTGRES_UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;
    const code = (error as { code?: unknown }).code
        ?? ((error as { cause?: { code?: unknown } }).cause?.code);
    return code === POSTGRES_UNIQUE_VIOLATION;
}

async function isBlogSlugTaken(
    projectId: ProjectId,
    slug: string,
    excludePostId?: BlogPostId,
): Promise<boolean> {
    const existing = await db.query.blogPost.findFirst({
        columns: { id: true },
        where: and(
            eq(blogPost.projectId, projectId),
            eq(blogPost.slug, slug),
            excludePostId ? ne(blogPost.id, excludePostId) : undefined,
        ),
    });

    return existing !== undefined;
}

export const getAllBlogPosts = protectedProcedure.blog.getAll.handler(async ({ input, context, errors }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        return await db
            .select()
            .from(blogPost)
            .where(eq(blogPost.projectId, ownedProject.id))
            .orderBy(desc(blogPost.updatedAt), desc(blogPost.createdAt));
    });

export const getOneBlogPost = protectedProcedure.blog.getOne.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const foundPost = await db.query.blogPost.findFirst({
            where: and(
                eq(blogPost.id, input.id),
                eq(blogPost.projectId, ownedProject.id),
            ),
        });

        if (!foundPost) {
            throw errors.NOT_FOUND();
        }

        return foundPost;
    });

export const createBlogPost = protectedProcedure.blog.create.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        if (await isBlogSlugTaken(ownedProject.id, input.slug)) {
            throw errors.SLUG_TAKEN();
        }

        try {
            const created = await db.insert(blogPost).values({
                projectId: ownedProject.id,
                title: input.title,
                slug: input.slug,
                excerpt: "",
                content: normalizeRichTextContent(""),
                status: "draft",
            }).returning();

            if (!created[0]) {
                throw errors.FAILED_TO_CREATE();
            }

            return created[0];
        } catch (error) {
            // Pre-check raced with a concurrent insert on the same slug.
            if (isUniqueViolation(error)) {
                throw errors.SLUG_TAKEN();
            }
            throw error;
        }
    });

export const updateBlogPost = protectedProcedure.blog.update.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const existingPost = await db.query.blogPost.findFirst({
            where: and(
                eq(blogPost.id, input.id),
                eq(blogPost.projectId, ownedProject.id),
            ),
        });

        if (!existingPost) {
            throw errors.NOT_FOUND();
        }

        if (await isBlogSlugTaken(ownedProject.id, input.slug, input.id)) {
            throw errors.SLUG_TAKEN();
        }

        // First publish stamps publishedAt; later saves keep it. Unpublishing
        // clears it so re-publishing reads as a fresh publish date.
        const publishedAt = input.status === "published"
            ? existingPost.publishedAt ?? new Date()
            : null;

        try {
            const updated = await db.update(blogPost)
                .set({
                    title: input.title,
                    slug: input.slug,
                    excerpt: input.excerpt,
                    content: normalizeRichTextContent(input.content),
                    status: input.status,
                    publishedAt,
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(blogPost.id, input.id),
                        eq(blogPost.projectId, ownedProject.id),
                    ),
                )
                .returning();

            if (!updated[0]) {
                throw errors.NOT_FOUND();
            }

            return updated[0];
        } catch (error) {
            if (isUniqueViolation(error)) {
                throw errors.SLUG_TAKEN();
            }
            throw error;
        }
    });

export const deleteBlogPost = protectedProcedure.blog.delete.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const deleted = await db.delete(blogPost)
            .where(
                and(
                    eq(blogPost.id, input.id),
                    eq(blogPost.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!deleted[0]) {
            throw errors.NOT_FOUND();
        }

        return { success: true };
    });

export const blogRouter = {
    getAll: getAllBlogPosts,
    getOne: getOneBlogPost,
    create: createBlogPost,
    update: updateBlogPost,
    delete: deleteBlogPost,
};
