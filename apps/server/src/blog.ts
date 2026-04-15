import { db } from "@sme-suite/db";
import { blogPost } from "@sme-suite/db/schema/blog";
import { protectedProcedure } from "./auth";
import { and, desc, eq } from "drizzle-orm";

export const getAllBlogPosts = protectedProcedure.blog.getAll
    .handler(async ({ input }) => {
        return db
            .select()
            .from(blogPost)
            .where(eq(blogPost.projectId, input.projectId))
            .orderBy(desc(blogPost.updatedAt), desc(blogPost.createdAt));
    });

export const getOneBlogPost = protectedProcedure.blog.getOne
    .handler(async ({ input, errors }) => {
        const foundPost = await db.query.blogPost.findFirst({
            where: eq(blogPost.id, input.id),
        });

        if (!foundPost) {
            throw errors.NOT_FOUND();
        }

        return foundPost;
    });

export const createBlogPost = protectedProcedure.blog.create
    .handler(async ({ input, errors }) => {
        const created = await db.insert(blogPost).values({
            projectId: input.projectId,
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

export const updateBlogPost = protectedProcedure.blog.update
    .handler(async ({ input, errors }) => {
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
                    eq(blogPost.projectId, input.projectId),
                ),
            )
            .returning();

        if (!updated[0]) {
            throw errors.NOT_FOUND();
        }

        return updated[0];
    });

export const deleteBlogPost = protectedProcedure.blog.delete
    .handler(async ({ input, errors }) => {
        const deleted = await db.delete(blogPost)
            .where(eq(blogPost.id, input.id))
            .returning();

        if (!deleted[0]) {
            throw errors.NOT_FOUND();
        }

        return { success: true };
    });
