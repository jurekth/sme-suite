/**
 * LogoCloud - Partner/Client Logos Display
 *
 * A clean section for displaying partner or client logos.
 * Subtle presentation with optional header.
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
        // Padding
        'py-16 lg:py-20 px-6 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="logos"
      data-variant="cloud"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        {headerSlot && (
          <div 
            className="flex flex-col items-center text-center gap-2 mb-10"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Logos */}
        {itemsSlot && (
          <div
            className="flex flex-wrap items-center justify-center gap-10 lg:gap-16 opacity-60"
            data-slot="items"
          >
            {itemsSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default LogoCloud;
