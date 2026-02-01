/**
 * Hero Sections
 *
 * Hero sections are the prominent top sections of a page.
 * They typically contain:
 * - Main headline
 * - Subtitle/description
 * - Call-to-action buttons (in 'actions' slot)
 * - Optional media (in 'media' slot)
 *
 * Variants:
 * - HeroCentered: Centered text with actions below
 * - HeroSplit: Text on one side, media on the other
 * - HeroBackground: Full-size background image with overlay
 */

export { HeroCentered, type HeroCenteredProps } from './HeroCentered';
export { HeroSplit, type HeroSplitProps } from './HeroSplit';
export { HeroBackground, type HeroBackgroundProps } from './HeroBackground';

/**
 * Hero section content schema
 * All hero variants share this content structure
 */
export interface HeroContent {
  title: string;
  subtitle?: string;
  description?: string;
  backgroundImage?: string;
  backgroundColor?: string;
  alignment?: 'left' | 'center' | 'right';
}

/**
 * Slot definitions for hero sections
 */
export const HERO_SLOTS = {
  actions: {
    name: 'actions',
    label: 'Call-to-Action Buttons',
    accepts: ['button', 'link'] as const,
    maxItems: 3,
  },
  media: {
    name: 'media',
    label: 'Media Content',
    accepts: ['image', 'icon'] as const,
    maxItems: 1,
  },
} as const;
