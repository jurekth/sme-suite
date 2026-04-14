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
        // Sizing
        'min-h-[88vh] w-full',
        // Padding — tighter on mobile, generous on desktop
        'pt-24 pb-16 lg:pt-36 lg:pb-24 px-5 lg:px-8',
        // Colors from theme
        'bg-theme-background text-theme-foreground',
        // Background image
        backgroundImage && 'bg-cover bg-center bg-no-repeat',
        className
      )}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
      data-section="hero"
      data-variant="centered"
    >
      {/* Subtle top-center accent line */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-32 bg-gradient-to-r from-transparent via-theme-primary/40 to-transparent"
        aria-hidden="true"
      />

      {/* Content container */}
      <div className="relative z-10 flex flex-col items-center gap-10 w-full max-w-3xl mx-auto">
        {/* Body slot — eyebrow, headline, description */}
        {bodySlot && (
          <div
            className="flex flex-col items-center gap-5 w-full"
            data-slot="body"
          >
            {bodySlot}
          </div>
        )}

        {/* Actions slot */}
        {actionsSlot && (
          <div
            className="flex flex-wrap items-center justify-center gap-3"
            data-slot="actions"
          >
            {actionsSlot}
          </div>
        )}
      </div>

      {/* Media slot — below content, full-width with perspective lift */}
      {mediaSlot && (
        <div
          className={cn(
            'relative z-10 w-full max-w-5xl mx-auto',
            'mt-16 lg:mt-24',
            // Subtle shadow to lift it off the page
            '[&>*]:rounded-xl [&>*]:shadow-2xl [&>*]:shadow-black/10'
          )}
          data-slot="media"
        >
          {mediaSlot}
        </div>
      )}
    </section>
  );
};

export default HeroCentered;
