/**
 * FeaturesGrid - Grid Layout Features Section
 *
 * A modern features section with clean card grid layout.
 * Uses generous whitespace and elegant typography.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │        Supporting description                      │
 * │                                                    │
 * │  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
 * │  │  Icon    │  │  Icon    │  │  Icon    │         │
 * │  │  Title   │  │  Title   │  │  Title   │         │
 * │  │  Desc    │  │  Desc    │  │  Desc    │         │
 * │  └──────────┘  └──────────┘  └──────────┘         │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface FeaturesGridProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered feature items */
  itemsSlot?: React.ReactNode;
  /** Number of columns in the grid */
  columns?: 2 | 3 | 4;
  /** Additional className for the section */
  className?: string;
}

const GRID_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

export const FeaturesGrid: React.FC<FeaturesGridProps> = ({
  headerSlot,
  itemsSlot,
  columns = 3,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="features"
      data-variant="grid"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-14 lg:mb-20 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Feature cards */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1 gap-6 lg:gap-8',
              GRID_COLS[columns]
            )}
            data-slot="items"
          >
            {itemsSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturesGrid;
