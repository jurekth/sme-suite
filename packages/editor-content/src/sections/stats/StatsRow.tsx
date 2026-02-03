/**
 * StatsRow - Statistics Display Section
 *
 * A clean section for displaying key metrics.
 * Large numbers with subtle labels.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │    10K+           50+            99%           24/7│
 * │   Customers     Countries     Uptime        Support│
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface StatsRowProps {
  /** Pre-rendered stat items */
  itemsSlot?: React.ReactNode;
  /** Use accent background */
  accentBackground?: boolean;
  /** Additional className */
  className?: string;
}

export const StatsRow: React.FC<StatsRowProps> = ({
  itemsSlot,
  accentBackground = false,
  className,
}) => {
  return (
    <section
      className={cn(
        // Padding
        'py-16 lg:py-20 px-6 lg:px-8',
        // Colors - accent or muted background
        accentBackground
          ? 'bg-theme-primary text-theme-primary-foreground'
          : 'bg-theme-muted text-theme-foreground',
        className
      )}
      data-section="stats"
      data-variant="row"
    >
      <div className="max-w-6xl mx-auto">
        {itemsSlot && (
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 text-center"
            data-slot="items"
          >
            {itemsSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default StatsRow;
