/**
 * Content Sections
 *
 * Generic content sections for flexible page layouts.
 * Used for text-heavy content, articles, or custom layouts.
 *
 * Variants:
 * - ContentText: Rich text content area
 * - ContentWithImage: Split layout with text and image
 *
 * Slots:
 * - body: Main content area (text, images, etc.)
 * - media: Image or video (ContentWithImage)
 * - actions: Optional buttons
 */

export { ContentText, type ContentTextProps } from './ContentText';
export { ContentWithImage, type ContentWithImageProps } from './ContentWithImage';

/**
 * Content section content schema
 */
export interface ContentSectionContent {
  title?: string;
  subtitle?: string;
  body?: string;
  backgroundColor?: string;
  alignment?: 'left' | 'center' | 'right';
}

/**
 * Slot definitions for content sections
 */
export const CONTENT_SLOTS = {
  body: {
    name: 'body',
    label: 'Body Content',
    accepts: ['text', 'image', 'button', 'link', 'divider', 'badge'] as const,
    maxItems: 20,
  },
  media: {
    name: 'media',
    label: 'Media',
    accepts: ['image'] as const,
    maxItems: 1,
  },
  actions: {
    name: 'actions',
    label: 'Actions',
    accepts: ['button', 'link'] as const,
    maxItems: 3,
  },
} as const;
