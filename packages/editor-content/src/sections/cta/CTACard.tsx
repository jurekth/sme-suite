/**
 * CTACard - Card Style Call to Action
 *
 * A contained CTA with optional icon/media.
 * Clean card design with rounded corners and subtle background.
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
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="cta"
      data-variant="card"
    >
      <div className="max-w-2xl mx-auto">
        {/* Card container */}
        <div className="flex flex-col items-center text-center gap-6 bg-theme-muted rounded-2xl p-10 lg:p-14">
          {/* Media slot - icon or image */}
          {mediaSlot && (
            <div data-slot="media">
              {mediaSlot}
            </div>
          )}

          {/* Body slot - heading and description */}
          {bodySlot && (
            <div 
              className="flex flex-col items-center gap-4"
              data-slot="body"
            >
              {bodySlot}
            </div>
          )}

          {/* Actions slot - CTA buttons */}
          {actionsSlot && (
            <div
              className="flex flex-wrap items-center justify-center gap-4 pt-2"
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
