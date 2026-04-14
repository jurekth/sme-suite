/**
 * HeroSplit - Split Layout Hero Section Variant
 *
 * A modern hero with content on one side and media on the other.
 * Clean asymmetric layout with elegant spacing.
 *
 * Layout (mediaPosition: 'right'):
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  [Eyebrow]                                         │
 * │                                                    │
 * │  Main Headline                 ┌────────────────┐  │
 * │  Goes Here                     │                │  │
 * │                                │     Media      │  │
 * │  Supporting description        │                │  │
 * │  with comfortable width        │                │  │
 * │                                └────────────────┘  │
 * │  [Button 1]  [Button 2]                            │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface HeroSplitProps {
  /** Pre-rendered body content (headings, text, etc.) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered action buttons */
  actionsSlot?: React.ReactNode;
  /** Pre-rendered media content */
  mediaSlot?: React.ReactNode;
  /** Position of the media content */
  mediaPosition?: 'left' | 'right';
  /** Additional className for the section */
  className?: string;
}

export const HeroSplit: React.FC<HeroSplitProps> = ({
  bodySlot,
  actionsSlot,
  mediaSlot,
  mediaPosition = 'right',
  className,
}) => {
  return (
    <section
      className={cn(
        // Base
        'relative w-full overflow-hidden',
        'min-h-[80vh] flex items-center',
        // Spacing
        'py-20 md:py-24 lg:py-32',
        // Colors
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="hero"
      data-variant="split"
    >
      {/* Subtle background texture line */}
      <div
        className="absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-transparent via-theme-border/60 to-transparent hidden lg:block"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto px-5 md:px-6 lg:px-8">
        <div
          className={cn(
            'grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 xl:gap-28 items-center',
          )}
        >
          {/* Content column */}
          <div
            className={cn(
              'flex flex-col items-start gap-7 md:gap-9 max-w-xl mx-auto lg:mx-0',
              mediaPosition === 'left' ? 'lg:order-2' : 'lg:order-1'
            )}
          >
            {bodySlot && (
              <div
                className="flex flex-col items-start gap-5 w-full"
                data-slot="body"
              >
                {bodySlot}
              </div>
            )}

            {actionsSlot && (
              <div
                className="flex flex-wrap items-center gap-3 w-full"
                data-slot="actions"
              >
                {actionsSlot}
              </div>
            )}
          </div>

          {/* Media column */}
          <div
            className={cn(
              // Aspect ratio + sizing
              'relative w-full aspect-[4/3] lg:aspect-square',
              // Rounded + subtle ring
              'rounded-2xl overflow-hidden',
              'ring-1 ring-theme-border/50',
              // Fallback bg
              'bg-theme-muted/30',
              'flex items-center justify-center',
              mediaPosition === 'left' ? 'lg:order-1' : 'lg:order-2'
            )}
            data-slot="media"
          >
            {mediaSlot}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSplit;
