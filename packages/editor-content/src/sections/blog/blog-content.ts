import {
  estimateRichTextReadingMinutes,
  parseRichTextContent,
  richTextDocumentToPlainText,
} from '../../rich-text';

/**
 * Blog Posts section data binding.
 *
 * The section stores a query description (`BlogSectionSource`), never post
 * data, so pages cannot go stale when posts change. Both the editor canvas
 * and public rendering resolve the source against the project's published
 * posts with `resolveBlogSectionPosts`, then pass the resulting
 * `BlogPostPreview[]` to the pure section component.
 */

export const BLOG_SECTION_MAX_POSTS = 6;
export const BLOG_SECTION_DEFAULT_POST_COUNT = 3;

/** Display shape consumed by the BlogPosts section. `publishedAt` is an ISO string. */
export interface BlogPostPreview {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string | null;
  readingMinutes: number;
}

export type BlogSectionSource =
  | { mode: 'latest'; count: number }
  | { mode: 'selected'; postIds: string[] };

export const DEFAULT_BLOG_SECTION_SOURCE: BlogSectionSource = {
  mode: 'latest',
  count: BLOG_SECTION_DEFAULT_POST_COUNT,
};

function clampPostCount(value: unknown): number {
  const count = typeof value === 'number' && Number.isFinite(value)
    ? Math.round(value)
    : BLOG_SECTION_DEFAULT_POST_COUNT;

  return Math.min(BLOG_SECTION_MAX_POSTS, Math.max(1, count));
}

export function normalizeBlogSectionSource(value: unknown): BlogSectionSource {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ...DEFAULT_BLOG_SECTION_SOURCE };
  }

  const record = value as Record<string, unknown>;

  if (record.mode === 'selected') {
    const rawIds = Array.isArray(record.postIds) ? record.postIds : [];
    const postIds = rawIds.filter(
      (id, index): id is string =>
        typeof id === 'string' && id.length > 0 && rawIds.indexOf(id) === index,
    );

    return { mode: 'selected', postIds: postIds.slice(0, BLOG_SECTION_MAX_POSTS) };
  }

  return { mode: 'latest', count: clampPostCount(record.count) };
}

function publishedTime(post: BlogPostPreview): number {
  if (!post.publishedAt) return 0;
  const time = new Date(post.publishedAt).getTime();
  return Number.isFinite(time) ? time : 0;
}

/**
 * Resolve a section source against the project's published posts.
 *
 * Callers must pass published posts only; this is what keeps drafts from
 * leaking by construction. Selected post IDs that are missing from the
 * published set (deleted or unpublished) are silently skipped.
 */
export function resolveBlogSectionPosts(
  source: BlogSectionSource,
  publishedPosts: readonly BlogPostPreview[],
): BlogPostPreview[] {
  if (source.mode === 'selected') {
    const byId = new Map(publishedPosts.map((post) => [post.id, post]));
    return source.postIds
      .map((id) => byId.get(id))
      .filter((post): post is BlogPostPreview => post !== undefined)
      .slice(0, BLOG_SECTION_MAX_POSTS);
  }

  return [...publishedPosts]
    .sort((a, b) => publishedTime(b) - publishedTime(a))
    .slice(0, clampPostCount(source.count));
}

/**
 * Map a stored blog post to its preview shape. Falls back to deriving the
 * excerpt and reading time from the rich text content.
 */
export function createBlogPostPreview(post: {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  publishedAt: Date | string | null;
}): BlogPostPreview {
  const document = parseRichTextContent(post.content);
  const excerpt = post.excerpt.trim() || derivedExcerpt(richTextDocumentToPlainText(document));
  const publishedAt = post.publishedAt
    ? new Date(post.publishedAt).toISOString()
    : null;

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt,
    publishedAt,
    readingMinutes: estimateRichTextReadingMinutes(document),
  };
}

const EXCERPT_MAX_LENGTH = 140;

function derivedExcerpt(plainText: string): string {
  const normalized = plainText.replace(/\s+/g, ' ').trim();
  if (normalized.length <= EXCERPT_MAX_LENGTH) return normalized;
  return `${normalized.slice(0, EXCERPT_MAX_LENGTH - 3)}...`;
}
