/**
 * Features Sections
 *
 * Feature sections display product/service features or benefits.
 * Typically used to showcase key selling points.
 *
 * Variants:
 * - FeaturesGrid: Features in a grid layout with icons
 * - FeaturesList: Vertical list with alternating layout
 *
 * Slots:
 * - header: Section title and description
 * - items: Feature items (typically icon + text combinations)
 */

export { FeaturesGrid, type FeaturesGridProps } from './FeaturesGrid';
export { FeaturesList, type FeaturesListProps } from './FeaturesList';

/**
 * Features section content schema
 */
export interface FeaturesContent {
  title?: string;
  subtitle?: string;
  description?: string;
  alignment?: 'left' | 'center' | 'right';
}

/**
 * Slot definitions for features sections
 */
export const FEATURES_SLOTS = {
  header: {
    name: 'header',
    label: 'Header',
    accepts: ['text', 'badge'] as const,
    maxItems: 4,
  },
  items: {
    name: 'items',
    label: 'Feature Items',
    accepts: ['icon', 'text', 'image'] as const,
    maxItems: 12,
  },
} as const;
