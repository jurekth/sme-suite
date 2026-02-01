/**
 * Stats Sections
 *
 * Display key metrics and statistics prominently.
 *
 * Variants:
 * - StatsRow: Horizontal row of stat items
 *
 * Slots:
 * - items: Stat items (number + label)
 */

export { StatsRow, type StatsRowProps } from './StatsRow';

/**
 * Stats section content schema
 */
export interface StatsContent {
  backgroundColor?: string;
}

/**
 * Slot definitions for stats sections
 */
export const STATS_SLOTS = {
  items: {
    name: 'items',
    label: 'Stat Items',
    accepts: ['text'] as const,
    maxItems: 6,
  },
} as const;
