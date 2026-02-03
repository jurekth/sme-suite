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
        // Padding
        'py-16 lg:py-20 px-6 lg:px-8',
        // Colors
        'bg-theme-muted text-theme-muted-foreground',
        className
      )}
      data-section="footer"
      data-variant="columns"
    >
      <div className="max-w-6xl mx-auto">
        {/* Main footer content */}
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

          {/* Links */}
          {linksSlot && (
            <div 
              className="lg:col-span-2 flex flex-wrap gap-10"
              data-slot="links"
            >
              {linksSlot}
            </div>
          )}

          {/* Actions (Newsletter) */}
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
        <div className="border-t border-theme-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">
              © {new Date().getFullYear()} All rights reserved.
            </p>

            {/* Social icons */}
            {socialSlot && (
              <div 
                className="flex items-center gap-4"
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
