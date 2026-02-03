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
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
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
        // Padding - generous vertical space
        'py-20 lg:py-28 px-6 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="features"
      data-variant="grid"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header slot - section title and description */}
        {headerSlot && (
          <div 
            className="flex flex-col items-center text-center gap-4 mb-16 max-w-3xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Items slot - feature cards in grid */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1 gap-8 lg:gap-12',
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
