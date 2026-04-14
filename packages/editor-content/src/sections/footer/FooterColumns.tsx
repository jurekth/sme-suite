/**
 * FooterColumns - Multi-Column Footer Section
 *
 * A comprehensive footer with logo, link groups, and social icons.
 * Clean grid layout with proper hierarchy.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │  ┌────────┐  ┌────────┐  ┌────────┐  ┌──────────┐ │
 * │  │ Logo   │  │Product │  │Company │  │Newsletter│ │
 * │  │        │  │ Link   │  │ Link   │  │          │ │
 * │  │ Tagline│  │ Link   │  │ Link   │  │ [Email]  │ │
 * │  │        │  │ Link   │  │ Link   │  │[Subscribe│ │
 * │  └────────┘  └────────┘  └────────┘  └──────────┘ │
 * ├────────────────────────────────────────────────────┤
 * │   © 2024 Company         [Social Icons]            │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface FooterColumnsProps {
  /** Pre-rendered body content (logo, tagline) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered link columns */
  linksSlot?: React.ReactNode;
  /** Pre-rendered social icons */
  socialSlot?: React.ReactNode;
  /** Pre-rendered actions (newsletter, etc.) */
  actionsSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const FooterColumns: React.FC<FooterColumnsProps> = ({
  bodySlot,
  linksSlot,
  socialSlot,
  actionsSlot,
  className,
}) => {
  return (
    <footer
      className={cn(
        'py-16 lg:py-20 px-5 lg:px-8',
        // Slightly different from main bg for visual separation
        'bg-theme-muted/20 text-theme-muted-foreground',
        'border-t border-theme-border/60',
        className
      )}
      data-section="footer"
      data-variant="columns"
    >
      <div className="max-w-6xl mx-auto">
        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          {/* Brand column */}
          {bodySlot && (
            <div
              className="flex flex-col gap-4"
              data-slot="body"
            >
              {bodySlot}
            </div>
          )}

          {/* Link columns */}
          {linksSlot && (
            <div
              className="lg:col-span-2 flex flex-wrap gap-10"
              data-slot="links"
            >
              {linksSlot}
            </div>
          )}

          {/* Newsletter / extra action */}
          {actionsSlot && (
            <div
              className="flex flex-col gap-4"
              data-slot="actions"
            >
              {actionsSlot}
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-theme-border/60 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <p>© {new Date().getFullYear()} All rights reserved.</p>

            {socialSlot && (
              <div
                className="flex items-center gap-3"
                data-slot="social"
              >
                {socialSlot}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterColumns;
