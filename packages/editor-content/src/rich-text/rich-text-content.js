import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment } from 'react';
import { cn } from '../utils/cn';
import { getYouTubeEmbedUrl, sanitizeRichTextMediaUrl, sanitizeRichTextUrl } from './url';
function TextNodeContent({ node }) {
    const marks = node.marks ?? [];
    let content = node.text;
    if (marks.includes('code')) {
        content = (_jsx("code", { className: "rounded-theme-sm bg-theme-muted px-1.5 py-0.5 font-mono text-[0.9em]", children: content }));
    }
    if (marks.includes('bold'))
        content = _jsx("strong", { className: "font-semibold", children: content });
    if (marks.includes('italic'))
        content = _jsx("em", { children: content });
    if (marks.includes('underline'))
        content = _jsx("u", { children: content });
    if (marks.includes('strikethrough'))
        content = _jsx("s", { children: content });
    return _jsx(_Fragment, { children: content });
}
function InlineNodes({ nodes }) {
    return (_jsx(_Fragment, { children: nodes.map((node, index) => {
            if (node.type === 'link') {
                const href = sanitizeRichTextUrl(node.url);
                const children = node.children.map((child, childIndex) => (_jsx(TextNodeContent, { node: child }, childIndex)));
                if (!href) {
                    return _jsx(Fragment, { children: children }, index);
                }
                return (_jsx("a", { href: href, rel: "noopener", className: "text-theme-primary underline underline-offset-2 hover:opacity-80", children: children }, index));
            }
            return _jsx(TextNodeContent, { node: node }, index);
        }) }));
}
function BlockContent({ block, resolveMediaUrl, }) {
    switch (block.type) {
        case 'paragraph':
            if (block.children.length === 0) {
                return _jsx("p", { "aria-hidden": "true", children: ' ' });
            }
            return (_jsx("p", { className: "leading-relaxed whitespace-pre-line", children: _jsx(InlineNodes, { nodes: block.children }) }));
        case 'heading':
            if (block.level === 2) {
                return (_jsx("h2", { className: "mt-4 font-theme-display text-3xl font-medium tracking-tight text-balance", children: _jsx(InlineNodes, { nodes: block.children }) }));
            }
            return (_jsx("h3", { className: "mt-2 font-theme-display text-2xl font-medium tracking-tight text-balance", children: _jsx(InlineNodes, { nodes: block.children }) }));
        case 'quote':
            return (_jsx("blockquote", { className: "border-l-2 border-theme-border pl-5 text-theme-muted-foreground italic leading-relaxed", children: _jsx(InlineNodes, { nodes: block.children }) }));
        case 'list': {
            const items = block.items.map((item, index) => (_jsx("li", { className: "leading-relaxed", children: _jsx(InlineNodes, { nodes: item }) }, index)));
            if (block.listType === 'ordered') {
                return _jsx("ol", { className: "flex list-decimal flex-col gap-2 pl-6", children: items });
            }
            return _jsx("ul", { className: "flex list-disc flex-col gap-2 pl-6", children: items });
        }
        case 'divider':
            return _jsx("hr", { className: "my-4 border-theme-border" });
        case 'image': {
            const resolvedMediaUrl = block.mediaId ? resolveMediaUrl?.(block.mediaId) : undefined;
            const src = sanitizeRichTextMediaUrl(resolvedMediaUrl ?? block.mediaUrl ?? block.src ?? '');
            if (!src)
                return null;
            return (_jsxs("figure", { className: "my-2 flex flex-col gap-2", children: [_jsx("img", { src: src, alt: block.alt ?? '', className: "w-full rounded-theme-md border border-theme-border object-cover", loading: "lazy" }), block.caption?.trim() ? (_jsx("figcaption", { className: "text-sm text-theme-muted-foreground", children: block.caption })) : null] }));
        }
        case 'youtube': {
            const src = getYouTubeEmbedUrl(block.videoId);
            if (!src)
                return null;
            return (_jsx("div", { className: "my-2 overflow-hidden rounded-theme-md border border-theme-border", children: _jsx("iframe", { src: src, title: block.title?.trim() || 'YouTube video', className: "aspect-video w-full", allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share", allowFullScreen: true, loading: "lazy" }) }));
        }
        case 'table':
            if (block.rows.length === 0)
                return null;
            return (_jsx("div", { className: "my-2 overflow-x-auto", children: _jsx("table", { className: "w-full border-collapse text-left text-sm", children: _jsx("tbody", { children: block.rows.map((row, rowIndex) => (_jsx("tr", { children: row.map((cell, cellIndex) => (_jsx("td", { className: "border border-theme-border px-3 py-2 align-top leading-relaxed", children: cell }, cellIndex))) }, rowIndex))) }) }) }));
    }
}
/**
 * Pure rich text renderer. Uses theme-aware utilities so output follows the
 * project's Branding in both the SSR renderer and in-app previews. Must stay
 * free of editor and builder dependencies.
 */
export function RichTextContent({ document, className, resolveMediaUrl, }) {
    return (_jsx("div", { className: cn('flex flex-col gap-5 font-theme-body text-theme-foreground', className), children: document.blocks.map((block, index) => (_jsx(BlockContent, { block: block, resolveMediaUrl: resolveMediaUrl }, index))) }));
}
