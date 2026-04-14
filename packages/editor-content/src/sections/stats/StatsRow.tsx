/**
 * StatsRow - Statistics Display Section
 *
 * A clean section for displaying key metrics.
 * Large numbers with subtle labels, divided by hairline separators.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │    10K+     │     50+     │     99%     │    24/7  │
 * │   Customers │  Countries  │   Uptime    │  Support │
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
        'py-14 lg:py-20 px-5 lg:px-8',
        accentBackground
          ? 'bg-theme-primary text-theme-primary-foreground'
          : 'bg-theme-muted/20 text-theme-foreground',
        'border-y border-theme-border/50',
        className
      )}
      data-section="stats"
      data-variant="row"
    >
      <div className="max-w-5xl mx-auto">
        {itemsSlot && (
          <div
            className={cn(
              // Grid with vertical dividers on desktop
              'grid grid-cols-2 md:grid-cols-4',
              'text-center',
              // Vertical hairlines between items (desktop)
              '[&>*+*]:border-l [&>*+*]:border-theme-border/50',
              // Horizontal hairlines on mobile (second row)
              '[&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-theme-border/50 md:[&>*:nth-child(n+3)]:border-t-0',
              // Padding inside each cell
              '[&>*]:px-6 [&>*]:py-6 md:[&>*]:px-8'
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

export default StatsRow;
