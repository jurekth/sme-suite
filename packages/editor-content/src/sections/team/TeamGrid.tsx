/**
 * TeamGrid - Team Members Grid Section
 *
 * A clean section for showcasing team members with cards.
 * Supports 2–4 column layouts.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Meet the Team                            │
 * │                                                    │
 * │  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
 * │  │ [Photo]  │  │ [Photo]  │  │ [Photo]  │         │
 * │  │   Name   │  │   Name   │  │   Name   │         │
 * │  │  Title   │  │  Title   │  │  Title   │         │
 * │  └──────────┘  └──────────┘  └──────────┘         │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface TeamGridProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered team member cards */
  itemsSlot?: React.ReactNode;
  /** Number of columns */
  columns?: 2 | 3 | 4;
  /** Additional className */
  className?: string;
}

const GRID_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

export const TeamGrid: React.FC<TeamGridProps> = ({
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
      data-section="team"
      data-variant="grid"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-14 lg:mb-18 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Team member cards */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1 gap-8',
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

export default TeamGrid;
