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
 * │                                                    │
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
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="features"
      data-variant="list"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header slot - section title and description */}
        {headerSlot && (
          <div 
            className="flex flex-col items-center text-center gap-4 mb-16"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Items slot - feature items in vertical list */}
        {itemsSlot && (
          <div
            className="flex flex-col gap-16 lg:gap-20"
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
