import { describe, expect, it } from "bun:test";

import {
  BLOG_POST_SLUG_MAX_LENGTH,
  BlogPostSlugSchema,
  slugifyBlogPostTitle,
} from "./blog-post";

describe("BlogPostSlugSchema", () => {
  it("accepts simple kebab-case slugs", () => {
    expect(BlogPostSlugSchema.safeParse("spring-menu-updates").success).toBe(true);
    expect(BlogPostSlugSchema.safeParse("a").success).toBe(true);
    expect(BlogPostSlugSchema.safeParse("post-2024").success).toBe(true);
  });

  it("rejects invalid slugs", () => {
    expect(BlogPostSlugSchema.safeParse("").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("Spring-Menu").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("-leading").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("trailing-").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("double--hyphen").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("with space").success).toBe(false);
    expect(BlogPostSlugSchema.safeParse("with/slash").success).toBe(false);
    expect(
      BlogPostSlugSchema.safeParse("x".repeat(BLOG_POST_SLUG_MAX_LENGTH + 1)).success,
    ).toBe(false);
  });
});

describe("slugifyBlogPostTitle", () => {
  it("converts titles to valid slugs", () => {
    expect(slugifyBlogPostTitle("Spring Menu Updates")).toBe("spring-menu-updates");
    expect(slugifyBlogPostTitle("  Hello,   World!  ")).toBe("hello-world");
    expect(slugifyBlogPostTitle("Café & Restaurant")).toBe("cafe-restaurant");
  });

  it("produces output accepted by the slug schema", () => {
    const titles = ["Spring Menu Updates", "Über uns: Neuigkeiten!", "100% Grass-Fed"];
    for (const title of titles) {
      expect(BlogPostSlugSchema.safeParse(slugifyBlogPostTitle(title)).success).toBe(true);
    }
  });

  it("truncates long titles to the slug limit", () => {
    const slug = slugifyBlogPostTitle("word ".repeat(100));
    expect(slug.length).toBeLessThanOrEqual(BLOG_POST_SLUG_MAX_LENGTH);
    expect(BlogPostSlugSchema.safeParse(slug).success).toBe(true);
  });
});
