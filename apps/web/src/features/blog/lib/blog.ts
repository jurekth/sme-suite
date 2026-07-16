import { slugifyBlogPostTitle } from "@sme-suite/domain/blog-post";
import {
  estimateRichTextReadingMinutes,
  parseRichTextContent,
} from "@sme-suite/editor-content/rich-text";

export function slugifyBlogTitle(value: string) {
  return slugifyBlogPostTitle(value);
}

export function formatRelativeDate(value: string | Date | null | undefined) {
  if (!value) {
    return "Never";
  }

  const now = new Date();
  const then = new Date(value);
  const diffMs = now.getTime() - then.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min${diffMinutes === 1 ? "" : "s"} ago`;
  }

  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  }

  if (diffDays < 30) {
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  }

  return then.toLocaleDateString();
}

/** Reading time for stored blog content (serialized rich text or legacy plain text). */
export function estimateReadingMinutes(content: string) {
  return estimateRichTextReadingMinutes(parseRichTextContent(content));
}

/** Derive a short excerpt from plain text (use richTextDocumentToPlainText first). */
export function createExcerpt(plainText: string, fallback = "No excerpt yet.") {
  const normalized = plainText.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return fallback;
  }

  return normalized.length > 140 ? `${normalized.slice(0, 137)}...` : normalized;
}
