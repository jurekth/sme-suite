import { db } from "@sme-suite/db";
import { blogPost } from "@sme-suite/db/schema/blog";
import { and, desc, eq } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";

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

        const created = await db.insert(blogPost).values({
            projectId: ownedProject.id,
            title: input.title,
            slug: input.slug,
            excerpt: "",
            content: "",
            status: "draft",
        }).returning();

        if (!created[0]) {
            throw errors.FAILED_TO_CREATE();
        }

        return created[0];
    });

export const updateBlogPost = protectedProcedure.blog.update.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const updated = await db.update(blogPost)
            .set({
                title: input.title,
                slug: input.slug,
                excerpt: input.excerpt,
                content: input.content,
                status: input.status,
                publishedAt: input.status === "published" ? new Date() : null,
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
