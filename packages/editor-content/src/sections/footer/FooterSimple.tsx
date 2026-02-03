/**
 * FooterSimple - Minimal Footer Section
 *
 * A clean, minimal footer with copyright and links.
 * Elegant single-row layout.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │   © 2024 Company Name     Privacy | Terms | Contact│
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface FooterSimpleProps {
  /** Pre-rendered body content (logo, copyright) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered navigation links */
  linksSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const FooterSimple: React.FC<FooterSimpleProps> = ({
  bodySlot,
  linksSlot,
  className,
}) => {
  return (
    <footer
      className={cn(
        // Padding
        'py-8 lg:py-10 px-6 lg:px-8',
        // Colors
        'bg-theme-muted text-theme-muted-foreground',
        className
      )}
      data-section="footer"
      data-variant="simple"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Body (Logo/Copyright) */}
          {bodySlot && (
            <div 
              className="flex items-center gap-2"
              data-slot="body"
            >
              {bodySlot}
            </div>
          )}

          {/* Links */}
          {linksSlot && (
            <nav 
              className="flex flex-wrap items-center gap-6"
              data-slot="links"
            >
              {linksSlot}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
};

export default FooterSimple;
