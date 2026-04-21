import z from "zod";
import { authorizedContractBase } from "./base";
import { BlogPostIdSchema, ProjectIdSchema } from "@sme-suite/domain";

const blogPostStatusSchema = z.enum(["draft", "published"]);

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
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        title: z.string().min(1),
        slug: z.string().min(1),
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
    })
    .input(z.object({
        id: BlogPostIdSchema,
        projectId: ProjectIdSchema,
        title: z.string().min(1),
        slug: z.string().min(1),
        excerpt: z.string(),
        content: z.string(),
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
