/**
 * LogoCloud - Partner/Client Logos Display
 *
 * A clean section for displaying partner or client logos.
 * Subtle presentation with faded edges for a modern marquee feel.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │          Trusted by leading companies              │
 * │                                                    │
 * │   [Logo]  [Logo]  [Logo]  [Logo]  [Logo]  [Logo]   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface LogoCloudProps {
  /** Pre-rendered header content */
  headerSlot?: React.ReactNode;
  /** Pre-rendered logo items */
  itemsSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const LogoCloud: React.FC<LogoCloudProps> = ({
  headerSlot,
  itemsSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-14 lg:py-20 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        // Top hairline
        'border-t border-theme-border/50',
        className
      )}
      data-section="logos"
      data-variant="cloud"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header — small label */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-2 mb-10"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Logos with edge fade mask */}
        {itemsSlot && (
          <div
            className="relative"
            aria-hidden={false}
          >
            {/* Left fade */}
            <div
              className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-theme-background to-transparent z-10 pointer-events-none"
              aria-hidden="true"
            />
            {/* Right fade */}
            <div
              className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-theme-background to-transparent z-10 pointer-events-none"
              aria-hidden="true"
            />

            <div
              className="flex flex-wrap items-center justify-center gap-8 lg:gap-14 opacity-50 hover:opacity-60 transition-opacity duration-300"
              data-slot="items"
            >
              {itemsSlot}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default LogoCloud;
