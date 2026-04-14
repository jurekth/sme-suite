/**
 * NavbarSimple - Simple Navigation Bar Section
 *
 * A clean, minimal navbar with logo, navigation links, and optional CTA.
 * Sticky by default with a glass-morphism blur effect.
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
        'w-full',
        sticky && 'sticky top-0 z-50',
        // Glassmorphism background
        'bg-theme-background/80 backdrop-blur-md backdrop-saturate-150',
        // Subtle bottom border
        'border-b border-theme-border/50',
        // Smooth shadow on scroll (CSS only — shadow on the element itself)
        'shadow-sm shadow-black/[0.04]',
        className
      )}
      data-section="header"
      data-variant="navbar-simple"
    >
      <nav className="flex items-center justify-between h-[3.75rem] px-5 lg:px-8 max-w-7xl mx-auto">
        {/* Logo */}
        {logoSlot && (
          <div className="flex-shrink-0" data-slot="logo">
            {logoSlot}
          </div>
        )}

        {/* Nav links — centered on desktop */}
        {linksSlot && (
          <div
            className="hidden md:flex items-center gap-1"
            data-slot="links"
          >
            {linksSlot}
          </div>
        )}

        {/* Actions — right aligned */}
        {actionsSlot && (
          <div
            className="flex items-center gap-2"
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
