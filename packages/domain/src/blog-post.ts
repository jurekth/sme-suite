import z from "zod";

/**
 * Blog Post domain rules.
 *
 * Blog post slugs are URL path segments under a Site / Project
 * (e.g. /blog/<slug>), unlike Project subdomains in `slug.ts`.
 */

export const BLOG_POST_TITLE_MAX_LENGTH = 200;
export const BLOG_POST_SLUG_MAX_LENGTH = 160;
export const BLOG_POST_EXCERPT_MAX_LENGTH = 500;
export const BLOG_POST_CONTENT_MAX_LENGTH = 200_000;

export const BlogPostSlugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(BLOG_POST_SLUG_MAX_LENGTH, `Slug must be at most ${BLOG_POST_SLUG_MAX_LENGTH} characters`)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can only contain lowercase letters, numbers, and single hyphens",
  );

export const BlogPostTitleSchema = z
  .string()
  .min(1, "Title is required")
  .max(BLOG_POST_TITLE_MAX_LENGTH, `Title must be at most ${BLOG_POST_TITLE_MAX_LENGTH} characters`);

export const BlogPostStatusSchema = z.enum(["draft", "published"]);
export type BlogPostStatus = z.infer<typeof BlogPostStatusSchema>;

/**
 * Generate a valid blog post slug from a title. Unicode letters are
 * transliterated to their base form (é -> e) before stripping.
 */
export function slugifyBlogPostTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, BLOG_POST_SLUG_MAX_LENGTH)
    .replace(/-+$/, "");
}
