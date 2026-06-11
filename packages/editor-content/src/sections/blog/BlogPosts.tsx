import React from 'react';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';
import {
  BLOG_SECTION_DEFAULT_POST_COUNT,
  DEFAULT_BLOG_SECTION_SOURCE,
  normalizeBlogSectionSource,
  type BlogPostPreview,
  type BlogSectionSource,
} from './blog-content';

export interface BlogPostsSectionProps {
  source: BlogSectionSource;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface BlogPostsProps extends BlogPostsSectionProps {
  contentSlot?: React.ReactNode;
  /**
   * Resolved posts, injected by the rendering environment (editor canvas or
   * SSR). Undefined means "not resolved" and renders placeholders; an empty
   * array means the project has no matching published posts.
   */
  posts?: BlogPostPreview[];
}

function formatPublishedDate(publishedAt: string | null): string | null {
  if (!publishedAt) return null;

  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const gridClassName = 'mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

function PostCard({ post }: { post: BlogPostPreview }) {
  const publishedDate = formatPublishedDate(post.publishedAt);

  return (
    <article className="flex h-full flex-col rounded-theme-lg border border-theme-border bg-theme-background p-6 transition-shadow hover:shadow-sm">
      <div className="flex items-center gap-2 text-sm text-theme-muted-foreground">
        {publishedDate ? <time dateTime={post.publishedAt ?? undefined}>{publishedDate}</time> : null}
        {publishedDate && post.readingMinutes > 0 ? <span aria-hidden="true">·</span> : null}
        {post.readingMinutes > 0 ? <span>{post.readingMinutes} min read</span> : null}
      </div>
      <h3 className="mt-3 text-xl font-semibold tracking-tight text-theme-foreground">
        <a href={`/blog/${post.slug}`} className="hover:underline">
          {post.title}
        </a>
      </h3>
      {post.excerpt ? (
        <p className="mt-2 text-pretty text-theme-muted-foreground">{post.excerpt}</p>
      ) : null}
      <span className="mt-auto pt-4 text-sm font-medium text-theme-primary">Read more</span>
    </article>
  );
}

function PlaceholderCards({ count }: { count: number }) {
  return (
    <div className={gridClassName} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col rounded-theme-lg border border-theme-border bg-theme-background p-6"
        >
          <div className="h-4 w-24 rounded bg-theme-muted" />
          <div className="mt-4 h-5 w-3/4 rounded bg-theme-muted" />
          <div className="mt-3 space-y-2">
            <div className="h-4 w-full rounded bg-theme-muted" />
            <div className="h-4 w-5/6 rounded bg-theme-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export const BlogPosts: React.FC<BlogPostsProps> = ({
  source,
  posts,
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };
  const normalizedSource = normalizeBlogSectionSource(source ?? DEFAULT_BLOG_SECTION_SOURCE);
  const placeholderCount = normalizedSource.mode === 'latest'
    ? normalizedSource.count
    : Math.max(normalizedSource.postIds.length, BLOG_SECTION_DEFAULT_POST_COUNT);

  return (
    <SectionSurface {...baseProps}>
      <div className="mx-auto max-w-2xl text-center">
        {contentSlot ?? (
          <>
            <p className="text-sm/6 font-semibold text-theme-primary">Blog</p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl">
              Latest from the blog
            </h2>
          </>
        )}
      </div>

      {posts === undefined ? (
        <PlaceholderCards count={placeholderCount} />
      ) : posts.length === 0 ? (
        <div className="mt-12 rounded-theme-lg border border-dashed border-theme-border py-12 text-center">
          <p className="text-theme-muted-foreground">No published posts yet.</p>
        </div>
      ) : (
        <div className={gridClassName}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </SectionSurface>
  );
};
