import type { BlogPostCardAtomProps } from '@sme-suite/editor-content';
import { createExcerpt, estimateReadingMinutes } from '@/features/blog/lib/blog';

export interface BlogSectionPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: 'draft' | 'published';
  publishedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface BuildBlogSectionCardsOptions {
  includeDrafts: boolean;
  showStatus: boolean;
  variantId: string;
}

interface BuildBlogSectionCardsResult {
  featured?: BlogPostCardAtomProps;
  items: BlogPostCardAtomProps[];
}

function getPostTimestamp(post: BlogSectionPost): number {
  const value = post.publishedAt ?? post.updatedAt ?? post.createdAt;
  return new Date(value).getTime();
}

function formatPostDate(value: Date | string | null): string | undefined {
  if (!value) return undefined;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function toBlogCardProps(
  post: BlogSectionPost,
  {
    showStatus,
  }: Pick<BuildBlogSectionCardsOptions, 'showStatus'>
): BlogPostCardAtomProps {
  const readMinutes = estimateReadingMinutes(post.content);

  return {
    title: post.title,
    excerpt: post.excerpt.trim() || createExcerpt(post.content, 'No excerpt yet.'),
    category: showStatus ? (post.status === 'draft' ? 'Draft' : 'Published') : undefined,
    date: formatPostDate(post.publishedAt ?? post.updatedAt ?? post.createdAt),
    readTime: readMinutes > 0 ? `${readMinutes} min read` : undefined,
    href: `/blog/${post.slug}`,
    alt: post.title,
  };
}

function sortPosts(posts: BlogSectionPost[]): BlogSectionPost[] {
  return [...posts].sort((left, right) => {
    const leftRank = left.status === 'published' ? 0 : 1;
    const rightRank = right.status === 'published' ? 0 : 1;

    if (leftRank !== rightRank) {
      return leftRank - rightRank;
    }

    return getPostTimestamp(right) - getPostTimestamp(left);
  });
}

export function buildBlogSectionCards(
  posts: BlogSectionPost[],
  options: BuildBlogSectionCardsOptions
): BuildBlogSectionCardsResult {
  const visiblePosts = sortPosts(posts).filter((post) =>
    options.includeDrafts ? true : post.status === 'published'
  );

  if (options.variantId === 'blog-featured') {
    const [featuredPost, ...rest] = visiblePosts;

    return {
      featured: featuredPost ? toBlogCardProps(featuredPost, options) : undefined,
      items: rest.slice(0, 3).map((post) => toBlogCardProps(post, options)),
    };
  }

  return {
    items: visiblePosts.slice(0, 6).map((post) => toBlogCardProps(post, options)),
  };
}
