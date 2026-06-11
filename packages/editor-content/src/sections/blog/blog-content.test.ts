import { describe, expect, it } from "bun:test";

import {
  BLOG_SECTION_MAX_POSTS,
  DEFAULT_BLOG_SECTION_SOURCE,
  createBlogPostPreview,
  normalizeBlogSectionSource,
  resolveBlogSectionPosts,
  type BlogPostPreview,
} from "./blog-content";
import { serializeRichTextContent } from "../../rich-text/serialization";
import { createRichTextDocumentFromPlainText } from "../../rich-text/model";

function preview(id: string, publishedAt: string | null): BlogPostPreview {
  return {
    id,
    title: `Post ${id}`,
    slug: `post-${id}`,
    excerpt: "",
    publishedAt,
    readingMinutes: 1,
  };
}

describe("normalizeBlogSectionSource", () => {
  it("defaults invalid values to latest 3", () => {
    expect(normalizeBlogSectionSource(undefined)).toEqual(DEFAULT_BLOG_SECTION_SOURCE);
    expect(normalizeBlogSectionSource(null)).toEqual(DEFAULT_BLOG_SECTION_SOURCE);
    expect(normalizeBlogSectionSource("latest")).toEqual(DEFAULT_BLOG_SECTION_SOURCE);
    expect(normalizeBlogSectionSource({ mode: "weird" })).toEqual(DEFAULT_BLOG_SECTION_SOURCE);
  });

  it("clamps latest count to 1..max", () => {
    expect(normalizeBlogSectionSource({ mode: "latest", count: 0 })).toEqual({ mode: "latest", count: 1 });
    expect(normalizeBlogSectionSource({ mode: "latest", count: 99 })).toEqual({
      mode: "latest",
      count: BLOG_SECTION_MAX_POSTS,
    });
    expect(normalizeBlogSectionSource({ mode: "latest", count: "x" })).toEqual({ mode: "latest", count: 3 });
  });

  it("cleans selected post ids", () => {
    expect(
      normalizeBlogSectionSource({ mode: "selected", postIds: ["a", "", "a", 7, "b"] }),
    ).toEqual({ mode: "selected", postIds: ["a", "b"] });
    expect(normalizeBlogSectionSource({ mode: "selected" })).toEqual({ mode: "selected", postIds: [] });
  });
});

describe("resolveBlogSectionPosts", () => {
  const posts = [
    preview("a", "2026-01-01T00:00:00.000Z"),
    preview("b", "2026-03-01T00:00:00.000Z"),
    preview("c", "2026-02-01T00:00:00.000Z"),
    preview("d", null),
  ];

  it("returns newest posts first for latest mode", () => {
    const resolved = resolveBlogSectionPosts({ mode: "latest", count: 3 }, posts);
    expect(resolved.map((post) => post.id)).toEqual(["b", "c", "a"]);
  });

  it("limits latest mode to the requested count", () => {
    expect(resolveBlogSectionPosts({ mode: "latest", count: 1 }, posts)).toHaveLength(1);
  });

  it("preserves user order in selected mode", () => {
    const resolved = resolveBlogSectionPosts({ mode: "selected", postIds: ["c", "a"] }, posts);
    expect(resolved.map((post) => post.id)).toEqual(["c", "a"]);
  });

  it("skips selected ids that are not in the published set", () => {
    const resolved = resolveBlogSectionPosts(
      { mode: "selected", postIds: ["deleted", "b", "draft"] },
      posts,
    );
    expect(resolved.map((post) => post.id)).toEqual(["b"]);
  });
});

describe("createBlogPostPreview", () => {
  const content = serializeRichTextContent(
    createRichTextDocumentFromPlainText("word ".repeat(300).trim()),
  );

  it("uses the stored excerpt when present", () => {
    const result = createBlogPostPreview({
      id: "1",
      title: "T",
      slug: "t",
      excerpt: "Hand-written excerpt",
      content,
      publishedAt: new Date("2026-05-01T12:00:00.000Z"),
    });

    expect(result.excerpt).toBe("Hand-written excerpt");
    expect(result.publishedAt).toBe("2026-05-01T12:00:00.000Z");
    expect(result.readingMinutes).toBe(2);
  });

  it("derives a truncated excerpt from content when missing", () => {
    const result = createBlogPostPreview({
      id: "1",
      title: "T",
      slug: "t",
      excerpt: "  ",
      content,
      publishedAt: null,
    });

    expect(result.excerpt.length).toBeLessThanOrEqual(140);
    expect(result.excerpt.endsWith("...")).toBe(true);
    expect(result.publishedAt).toBeNull();
  });
});
