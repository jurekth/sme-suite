/**
 * CTA (Call-to-Action) Sections
 *
 * CTA sections encourage user action with prominent buttons.
 * Used to drive conversions like sign-ups, purchases, or contact.
 *
 * Variants:
 * - CTABanner: Full-width banner with centered text and buttons
 * - CTACard: Contained card with action buttons
 *
 * Slots:
 * - body: Title and description
 * - actions: Action buttons and links
 * - media: Optional icon or image (CTACard only)
 */

export { CTABanner, type CTABannerProps } from './CTABanner';
export { CTACard, type CTACardProps } from './CTACard';

/**
 * CTA section content schema
 */
export interface CTAContent {
  title: string;
  subtitle?: string;
  description?: string;
  backgroundColor?: string;
  alignment?: 'left' | 'center' | 'right';
}

/**
 * Slot definitions for CTA sections
 */
export const CTA_SLOTS = {
  body: {
    name: 'body',
    label: 'Body Content',
    accepts: ['text', 'badge'] as const,
    maxItems: 4,
  },
  actions: {
    name: 'actions',
    label: 'Action Buttons',
    accepts: ['button', 'link'] as const,
    maxItems: 3,
  },
  media: {
    name: 'media',
    label: 'Media',
    accepts: ['icon', 'image'] as const,
    maxItems: 1,
  },
} as const;
