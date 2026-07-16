import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { SectionSurface, } from '../shared';
import { BLOG_SECTION_DEFAULT_POST_COUNT, DEFAULT_BLOG_SECTION_SOURCE, normalizeBlogSectionSource, } from './blog-content';
function formatPublishedDate(publishedAt) {
    if (!publishedAt)
        return null;
    const date = new Date(publishedAt);
    if (Number.isNaN(date.getTime()))
        return null;
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}
const gridClassName = 'mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
function PostCard({ post }) {
    const publishedDate = formatPublishedDate(post.publishedAt);
    return (_jsxs("article", { className: "flex h-full flex-col rounded-theme-lg border border-theme-border bg-theme-background p-6 transition-shadow hover:shadow-sm", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm text-theme-muted-foreground", children: [publishedDate ? _jsx("time", { dateTime: post.publishedAt ?? undefined, children: publishedDate }) : null, publishedDate && post.readingMinutes > 0 ? _jsx("span", { "aria-hidden": "true", children: "\u00B7" }) : null, post.readingMinutes > 0 ? _jsxs("span", { children: [post.readingMinutes, " min read"] }) : null] }), _jsx("h3", { className: "mt-3 text-xl font-semibold tracking-tight text-theme-foreground", children: _jsx("a", { href: `/blog/${post.slug}`, className: "hover:underline", children: post.title }) }), post.excerpt ? (_jsx("p", { className: "mt-2 text-pretty text-theme-muted-foreground", children: post.excerpt })) : null, _jsx("span", { className: "mt-auto pt-4 text-sm font-medium text-theme-primary", children: "Read more" })] }));
}
function PlaceholderCards({ count }) {
    return (_jsx("div", { className: gridClassName, "aria-hidden": "true", children: Array.from({ length: count }, (_, index) => (_jsxs("div", { className: "flex h-full flex-col rounded-theme-lg border border-theme-border bg-theme-background p-6", children: [_jsx("div", { className: "h-4 w-24 rounded bg-theme-muted" }), _jsx("div", { className: "mt-4 h-5 w-3/4 rounded bg-theme-muted" }), _jsxs("div", { className: "mt-3 space-y-2", children: [_jsx("div", { className: "h-4 w-full rounded bg-theme-muted" }), _jsx("div", { className: "h-4 w-5/6 rounded bg-theme-muted" })] })] }, index))) }));
}
export const BlogPosts = ({ source, posts, sectionSpacingTop, sectionSpacingBottom, contentSlot, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const normalizedSource = normalizeBlogSectionSource(source ?? DEFAULT_BLOG_SECTION_SOURCE);
    const placeholderCount = normalizedSource.mode === 'latest'
        ? normalizedSource.count
        : Math.max(normalizedSource.postIds.length, BLOG_SECTION_DEFAULT_POST_COUNT);
    return (_jsxs(SectionSurface, { ...baseProps, children: [_jsx("div", { className: "mx-auto max-w-2xl text-center", children: contentSlot ?? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-sm/6 font-semibold text-theme-primary", children: "Blog" }), _jsx("h2", { className: "text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl", children: "Latest from the blog" })] })) }), posts === undefined ? (_jsx(PlaceholderCards, { count: placeholderCount })) : posts.length === 0 ? (_jsx("div", { className: "mt-12 rounded-theme-lg border border-dashed border-theme-border py-12 text-center", children: _jsx("p", { className: "text-theme-muted-foreground", children: "No published posts yet." }) })) : (_jsx("div", { className: gridClassName, children: posts.map((post) => (_jsx(PostCard, { post: post }, post.id))) }))] }));
};
