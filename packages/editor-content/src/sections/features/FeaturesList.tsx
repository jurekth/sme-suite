/**
 * FeaturesList - Vertical List Features Section
 *
 * A modern features section with vertical stacking.
 * Each feature can have detailed content with generous spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │  ┌──────────────────────────────────────────────┐  │
 * │  │  Feature 1                                   │  │
 * │  └──────────────────────────────────────────────┘  │
 * │                          ─ ─ ─                     │
 * │  ┌──────────────────────────────────────────────┐  │
 * │  │  Feature 2                                   │  │
 * │  └──────────────────────────────────────────────┘  │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface FeaturesListProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered feature items */
  itemsSlot?: React.ReactNode;
  /** Additional className for the section */
  className?: string;
}

export const FeaturesList: React.FC<FeaturesListProps> = ({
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
      data-section="features"
      data-variant="list"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-16 lg:mb-20"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Feature items — separated by a subtle hairline divider */}
        {itemsSlot && (
          <div
            className={cn(
              'flex flex-col',
              // Hairline dividers between items via CSS
              '[&>*+*]:border-t [&>*+*]:border-theme-border/60',
              '[&>*+*]:pt-12 lg:[&>*+*]:pt-16',
              '[&>*:not(:last-child)]:pb-12 lg:[&>*:not(:last-child)]:pb-16'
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

export default FeaturesList;
