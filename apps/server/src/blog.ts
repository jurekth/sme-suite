import { db } from "@sme-suite/db";
import { blogPost } from "@sme-suite/db/schema/blog";
import { and, desc, eq } from "drizzle-orm";

import { ownedProjectProcedure } from "./auth";

export const getAllBlogPosts = ownedProjectProcedure.blog.getAll.handler(async ({ context }) => {
        return await db
            .select()
            .from(blogPost)
            .where(eq(blogPost.projectId, context.project.id))
            .orderBy(desc(blogPost.updatedAt), desc(blogPost.createdAt));
    });

export const getOneBlogPost = ownedProjectProcedure.blog.getOne.handler(async ({ input, errors, context }) => {
        const foundPost = await db.query.blogPost.findFirst({
            where: and(
                eq(blogPost.id, input.id),
                eq(blogPost.projectId, context.project.id),
            ),
        });

        if (!foundPost) {
            throw errors.NOT_FOUND();
        }

        return foundPost;
    });

export const createBlogPost = ownedProjectProcedure.blog.create.handler(async ({ input, errors, context }) => {
        const created = await db.insert(blogPost).values({
            projectId: context.project.id,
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

export const updateBlogPost = ownedProjectProcedure.blog.update.handler(async ({ input, errors, context }) => {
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
                    eq(blogPost.projectId, context.project.id),
                ),
            )
            .returning();

        if (!updated[0]) {
            throw errors.NOT_FOUND();
        }

        return updated[0];
    });

export const deleteBlogPost = ownedProjectProcedure.blog.delete.handler(async ({ input, errors, context }) => {
        const deleted = await db.delete(blogPost)
            .where(
                and(
                    eq(blogPost.id, input.id),
                    eq(blogPost.projectId, context.project.id),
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
