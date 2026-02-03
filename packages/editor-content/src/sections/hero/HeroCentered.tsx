/**
 * HeroCentered - Centered Hero Section Variant
 *
 * A modern hero section with centered layout and generous whitespace.
 * Features an elegant typographic hierarchy without heavy weights.
 *
 * Layout:
 * ┌─────────────────────────────────────────┐
 * │                                         │
 * │              [Eyebrow]                  │
 * │                                         │
 * │           Main Headline                 │
 * │                                         │
 * │      Supporting description text        │
 * │      with comfortable line length       │
 * │                                         │
 * │        [Button 1]  [Button 2]           │
 * │                                         │
 * │              [Media]                    │
 * │                                         │
 * └─────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface HeroCenteredProps {
  /** Pre-rendered body content (headings, text, etc.) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered action buttons */
  actionsSlot?: React.ReactNode;
  /** Pre-rendered media content */
  mediaSlot?: React.ReactNode;
  /** Background image URL */
  backgroundImage?: string;
  /** Additional className for the section */
  className?: string;
}

export const HeroCentered: React.FC<HeroCenteredProps> = ({
  bodySlot,
  actionsSlot,
  mediaSlot,
  backgroundImage,
  className,
}) => {
  return (
    <section
      className={cn(
        // Layout
        'relative flex flex-col items-center justify-center text-center',
        // Sizing - generous vertical padding
        'min-h-[85vh] w-full',
        // Padding
        'py-20 lg:py-32 px-6 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        // Background image handling
        backgroundImage && 'bg-cover bg-center bg-no-repeat',
        className
      )}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
      data-section="hero"
      data-variant="centered"
    >
      {/* Content container with comfortable max-width */}
      <div className="flex flex-col items-center gap-8 max-w-3xl mx-auto">
        {/* Body slot - contains eyebrow, headline, description */}
        {bodySlot && (
          <div
            className="flex flex-col items-center gap-6"
            data-slot="body"
          >
            {bodySlot}
          </div>
        )}

        {/* Actions slot - CTA buttons with spacing */}
        {actionsSlot && (
          <div
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
            data-slot="actions"
          >
            {actionsSlot}
          </div>
        )}
      </div>

      {/* Media slot - images, videos, etc. */}
      {mediaSlot && (
        <div
          className="w-full max-w-5xl mx-auto mt-16 lg:mt-20"
          data-slot="media"
        >
          {mediaSlot}
        </div>
      )}
    </section>
  );
};

export default HeroCentered;
