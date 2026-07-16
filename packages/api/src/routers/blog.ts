import z from "zod";
import { authorizedContractBase } from "./base";
import { BlogPostIdSchema, ProjectIdSchema } from "@sme-suite/domain";
import {
    BLOG_POST_CONTENT_MAX_LENGTH,
    BLOG_POST_EXCERPT_MAX_LENGTH,
    BlogPostSlugSchema,
    BlogPostStatusSchema,
    BlogPostTitleSchema,
} from "@sme-suite/domain/blog-post";

const blogPostStatusSchema = BlogPostStatusSchema;

const blogPostSchema = z.object({
    id: BlogPostIdSchema,
    projectId: ProjectIdSchema,
    title: z.string(),
    slug: z.string(),
    excerpt: z.string(),
    content: z.string(),
    status: blogPostStatusSchema,
    publishedAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

const createBlogPost = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create blog post",
        },
        SLUG_TAKEN: {
            message: "A blog post with this slug already exists",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        title: BlogPostTitleSchema,
        slug: BlogPostSlugSchema,
    }))
    .output(blogPostSchema);

const getAllBlogPosts = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(z.array(blogPostSchema));

const getOneBlogPost = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Blog post not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: BlogPostIdSchema,
    }))
    .output(blogPostSchema);

const updateBlogPost = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Blog post not found",
        },
        SLUG_TAKEN: {
            message: "A blog post with this slug already exists",
        },
    })
    .input(z.object({
        id: BlogPostIdSchema,
        projectId: ProjectIdSchema,
        title: BlogPostTitleSchema,
        slug: BlogPostSlugSchema,
        excerpt: z.string().max(BLOG_POST_EXCERPT_MAX_LENGTH),
        content: z.string().max(BLOG_POST_CONTENT_MAX_LENGTH),
        status: blogPostStatusSchema,
    }))
    .output(blogPostSchema);

const deleteBlogPost = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Blog post not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: BlogPostIdSchema,
    }))
    .output(z.object({
        success: z.boolean(),
    }));

export const blogContract = {
    create: createBlogPost,
    getAll: getAllBlogPosts,
    getOne: getOneBlogPost,
    update: updateBlogPost,
    delete: deleteBlogPost,
};
