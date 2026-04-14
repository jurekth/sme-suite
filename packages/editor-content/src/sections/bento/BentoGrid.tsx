/**
 * BentoGrid - Bento-Box Feature Layout Section
 *
 * A modern asymmetric grid for showcasing features in
 * varied-size tiles — inspired by the "bento" design trend.
 *
 * Layout (6-column grid, rows vary):
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  ┌─────────────────────┐  ┌────────┐  ┌────────┐  │
 * │  │   Large Feature      │  │ Small  │  │ Small  │  │
 * │  │   (colspan 2)        │  │        │  │        │  │
 * │  └─────────────────────┘  └────────┘  └────────┘  │
 * │                                                    │
 * │  ┌────────┐  ┌────────┐  ┌─────────────────────┐  │
 * │  │ Small  │  │ Small  │  │   Large Feature      │  │
 * │  │        │  │        │  │   (colspan 2)        │  │
 * │  └────────┘  └────────┘  └─────────────────────┘  │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface BentoGridProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered bento tile items (use data-bento-size="large|small" on each) */
  itemsSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  headerSlot,
  itemsSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="bento"
      data-variant="grid"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-12 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Bento grid — 12-column base, items control their own span */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5',
              // Items can declare [data-bento-size="large"] for col-span
              '[&>[data-bento-size="large"]]:sm:col-span-2',
              '[&>[data-bento-size="tall"]]:row-span-2',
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

export default BentoGrid;
