/**
 * CTACard - Card Style Call to Action
 *
 * A contained CTA with optional icon/media.
 * Clean card design with rounded corners and subtle border.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │        ┌────────────────────────────────┐          │
 * │        │         [Icon/Media]           │          │
 * │        │                                │          │
 * │        │       Section Headline         │          │
 * │        │     Supporting description     │          │
 * │        │                                │          │
 * │        │    [Button 1]  [Button 2]      │          │
 * │        └────────────────────────────────┘          │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface CTACardProps {
  /** Pre-rendered media/icon content */
  mediaSlot?: React.ReactNode;
  /** Pre-rendered body content (heading, description) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered action buttons */
  actionsSlot?: React.ReactNode;
  /** Additional className for the section */
  className?: string;
}

export const CTACard: React.FC<CTACardProps> = ({
  mediaSlot,
  bodySlot,
  actionsSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="cta"
      data-variant="card"
    >
      <div className="max-w-2xl mx-auto">
        {/* Card */}
        <div
          className={cn(
            'flex flex-col items-center text-center gap-7',
            'bg-theme-muted/40 border border-theme-border/60',
            'rounded-2xl p-10 lg:p-14',
          )}
        >
          {/* Media / Icon */}
          {mediaSlot && (
            <div
              className="flex items-center justify-center"
              data-slot="media"
            >
              {mediaSlot}
            </div>
          )}

          {/* Body */}
          {bodySlot && (
            <div
              className="flex flex-col items-center gap-3 max-w-md"
              data-slot="body"
            >
              {bodySlot}
            </div>
          )}

          {/* Actions */}
          {actionsSlot && (
            <div
              className="flex flex-wrap items-center justify-center gap-3"
              data-slot="actions"
            >
              {actionsSlot}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CTACard;
