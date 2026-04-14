/**
 * TimelineList - Process / Story Timeline Section
 *
 * A vertical or horizontal timeline for showing steps,
 * milestones, or a company history.
 *
 * Layout (vertical):
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │           Our Journey                              │
 * │                                                    │
 * │   ●── 2020   Founded the company                   │
 * │   │                                                │
 * │   ●── 2021   Launched first product                │
 * │   │                                                │
 * │   ●── 2023   Reached 10K customers                 │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface TimelineListProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered timeline step items */
  itemsSlot?: React.ReactNode;
  /** Alignment of alternating items on desktop */
  layout?: 'left' | 'alternating';
  /** Additional className */
  className?: string;
}

export const TimelineList: React.FC<TimelineListProps> = ({
  headerSlot,
  itemsSlot,
  layout = 'left',
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="timeline"
      data-variant="list"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-16 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Timeline items */}
        {itemsSlot && (
          <div
            className={cn(
              'relative flex flex-col',
              // Left spine line
              layout === 'left' && [
                'pl-8 md:pl-12',
                // Vertical rail
                'before:absolute before:left-0 md:before:left-4 before:top-2 before:bottom-2',
                'before:w-px before:bg-gradient-to-b before:from-transparent before:via-theme-border before:to-transparent',
              ],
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

export default TimelineList;
