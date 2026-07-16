import z from 'zod';
/**
 * Portable rich text document model.
 *
 * This is the canonical storage shape for long-form content such as blog
 * posts. It is deliberately independent from any specific editor library so
 * persistence, rendering, and editing can evolve separately:
 *
 * - The web app edits it with Lexical and converts to/from this shape.
 * - Public rendering (SSR renderer, previews) renders it with
 *   `RichTextContent` without needing editor dependencies.
 */
export const RICH_TEXT_DOCUMENT_VERSION = 1;
export const RichTextMarkSchema = z.enum([
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'code',
]);
export const RichTextTextNodeSchema = z.object({
    type: z.literal('text'),
    text: z.string(),
    marks: z.array(RichTextMarkSchema).optional(),
});
export const RichTextLinkNodeSchema = z.object({
    type: z.literal('link'),
    url: z.string(),
    children: z.array(RichTextTextNodeSchema),
});
export const RichTextInlineNodeSchema = z.discriminatedUnion('type', [
    RichTextTextNodeSchema,
    RichTextLinkNodeSchema,
]);
export const RichTextHeadingLevelSchema = z.union([z.literal(2), z.literal(3)]);
export const RichTextParagraphBlockSchema = z.object({
    type: z.literal('paragraph'),
    children: z.array(RichTextInlineNodeSchema),
});
export const RichTextHeadingBlockSchema = z.object({
    type: z.literal('heading'),
    level: RichTextHeadingLevelSchema,
    children: z.array(RichTextInlineNodeSchema),
});
export const RichTextQuoteBlockSchema = z.object({
    type: z.literal('quote'),
    children: z.array(RichTextInlineNodeSchema),
});
export const RichTextListTypeSchema = z.enum(['bullet', 'ordered']);
export const RichTextListBlockSchema = z.object({
    type: z.literal('list'),
    listType: RichTextListTypeSchema,
    items: z.array(z.array(RichTextInlineNodeSchema)),
});
export const RichTextDividerBlockSchema = z.object({
    type: z.literal('divider'),
});
export const RichTextImageBlockSchema = z.object({
    type: z.literal('image'),
    mediaId: z.string().optional(),
    mediaUrl: z.string().optional(),
    src: z.string().optional(),
    alt: z.string().optional(),
    caption: z.string().optional(),
});
export const RichTextYoutubeBlockSchema = z.object({
    type: z.literal('youtube'),
    videoId: z.string(),
    title: z.string().optional(),
});
export const RichTextTableBlockSchema = z.object({
    type: z.literal('table'),
    rows: z.array(z.array(z.string())),
});
export const RichTextBlockSchema = z.discriminatedUnion('type', [
    RichTextParagraphBlockSchema,
    RichTextHeadingBlockSchema,
    RichTextQuoteBlockSchema,
    RichTextListBlockSchema,
    RichTextDividerBlockSchema,
    RichTextImageBlockSchema,
    RichTextYoutubeBlockSchema,
    RichTextTableBlockSchema,
]);
export const RichTextDocumentSchema = z.object({
    version: z.literal(RICH_TEXT_DOCUMENT_VERSION),
    blocks: z.array(RichTextBlockSchema),
});
export function createEmptyRichTextDocument() {
    return { version: RICH_TEXT_DOCUMENT_VERSION, blocks: [] };
}
export function createRichTextDocumentFromPlainText(text) {
    const blocks = text
        .split(/\r?\n+/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => ({
        type: 'paragraph',
        children: [{ type: 'text', text: line }],
    }));
    return { version: RICH_TEXT_DOCUMENT_VERSION, blocks };
}
function inlineNodesToPlainText(children) {
    return children
        .map((child) => (child.type === 'text' ? child.text : inlineNodesToPlainText(child.children)))
        .join('');
}
export function richTextDocumentToPlainText(document) {
    const lines = [];
    for (const block of document.blocks) {
        if (block.type === 'divider')
            continue;
        if (block.type === 'image') {
            const text = [block.alt, block.caption].filter(Boolean).join('\n').trim();
            if (text)
                lines.push(text);
            continue;
        }
        if (block.type === 'youtube') {
            if (block.title?.trim())
                lines.push(block.title.trim());
            continue;
        }
        if (block.type === 'table') {
            const text = block.rows
                .flat()
                .map((cell) => cell.trim())
                .filter(Boolean)
                .join(' ');
            if (text)
                lines.push(text);
            continue;
        }
        if (block.type === 'list') {
            for (const item of block.items) {
                const text = inlineNodesToPlainText(item).trim();
                if (text)
                    lines.push(text);
            }
            continue;
        }
        const text = inlineNodesToPlainText(block.children).trim();
        if (text)
            lines.push(text);
    }
    return lines.join('\n\n');
}
export function isRichTextDocumentEmpty(document) {
    return richTextDocumentToPlainText(document).trim().length === 0;
}
const DEFAULT_WORDS_PER_MINUTE = 220;
export function estimateRichTextReadingMinutes(document, wordsPerMinute = DEFAULT_WORDS_PER_MINUTE) {
    const words = richTextDocumentToPlainText(document)
        .split(/\s+/)
        .filter(Boolean).length;
    if (words === 0)
        return 0;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
}
