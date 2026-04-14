/**
 * ComparisonTable - Feature Comparison Section
 *
 * A layout for comparing plans, competitors, or features in a table.
 * Designed to scroll horizontally on small screens.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │  Feature        | Starter    | Pro      | Max      │
 * │  ───────────────┼────────────┼──────────┼──────────│
 * │  Users          | 1          | 5        | Unlim.   │
 * │  Analytics      | ✗          | ✓        | ✓        │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface ComparisonTableProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered table content */
  tableSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  headerSlot,
  tableSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="comparison"
      data-variant="table"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-14 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Table container — scrollable on mobile */}
        {tableSlot && (
          <div
            className={cn(
              'w-full overflow-x-auto pb-4',
              // Add a subtle border to the whole table wrapper
              'rounded-xl border border-theme-border/60'
            )}
            data-slot="table"
          >
            <div className="min-w-[48rem]">
              {tableSlot}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ComparisonTable;
