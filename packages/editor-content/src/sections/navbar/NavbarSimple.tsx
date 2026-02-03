/**
 * NavbarSimple - Simple Navigation Bar Section
 *
 * A clean, minimal navbar with logo, navigation links, and optional CTA.
 * Sticky by default with a subtle border bottom.
 *
 * Layout:
 * ┌─────────────────────────────────────────────────────────────┐
 * │  [Logo]         [Link] [Link] [Link]           [CTA Button] │
 * └─────────────────────────────────────────────────────────────┘
 *
 * Slots:
 * - logo: Company logo or brand text
 * - links: Navigation links
 * - actions: CTA button(s)
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface NavbarSimpleProps {
  /** Pre-rendered logo/brand content */
  logoSlot?: React.ReactNode;
  /** Pre-rendered navigation links */
  linksSlot?: React.ReactNode;
  /** Pre-rendered action buttons (CTAs) */
  actionsSlot?: React.ReactNode;
  /** Whether the navbar should be sticky */
  sticky?: boolean;
  /** Additional className for the section */
  className?: string;
}

export const NavbarSimple: React.FC<NavbarSimpleProps> = ({
  logoSlot,
  linksSlot,
  actionsSlot,
  sticky = true,
  className,
}) => {
  return (
    <header
      className={cn(
        // Layout
        'w-full',
        // Sticky behavior
        sticky && 'sticky top-0 z-50',
        // Colors from theme
        'bg-theme-background/95 backdrop-blur-sm',
        // Border
        'border-b border-theme-border',
        className
      )}
      data-section="header"
      data-variant="navbar-simple"
    >
      <nav className="flex items-center justify-between h-16 px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Logo slot */}
        {logoSlot && (
          <div className="flex-shrink-0" data-slot="logo">
            {logoSlot}
          </div>
        )}

        {/* Navigation links - centered on desktop */}
        {linksSlot && (
          <div
            className="hidden md:flex items-center gap-6"
            data-slot="links"
          >
            {linksSlot}
          </div>
        )}

        {/* Actions slot - right aligned */}
        {actionsSlot && (
          <div
            className="flex items-center gap-3"
            data-slot="actions"
          >
            {actionsSlot}
          </div>
        )}
      </nav>
    </header>
  );
};

export default NavbarSimple;
