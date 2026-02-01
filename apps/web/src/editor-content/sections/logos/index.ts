/**
 * Logos Sections
 *
 * Display partner, client, or integration logos for social proof.
 *
 * Variants:
 * - LogoCloud: Horizontal display of logos
 *
 * Slots:
 * - header: Optional title
 * - items: Logo images
 */

export { LogoCloud, type LogoCloudProps } from './LogoCloud';

/**
 * Logos section content schema
 */
export interface LogosContent {
  title?: string;
}

/**
 * Slot definitions for logos sections
 */
export const LOGOS_SLOTS = {
  header: {
    name: 'header',
    label: 'Header',
    accepts: ['text'] as const,
    maxItems: 2,
  },
  items: {
    name: 'items',
    label: 'Logos',
    accepts: ['image'] as const,
    maxItems: 12,
  },
} as const;
