/**
 * ContentText - Rich Text Content Section
 *
 * A clean section for text-heavy content like articles or about pages.
 * Comfortable reading width with elegant spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │                     Title                          │
 * │                                                    │
 * │   Paragraph text with comfortable line length      │
 * │   for optimal readability. Content flows           │
 * │   naturally with generous spacing between          │
 * │   elements.                                        │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface ContentTextProps {
  /** Pre-rendered body content */
  bodySlot?: React.ReactNode;
  /** Max width constraint */
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
  /** Additional className */
  className?: string;
}

const MAX_WIDTH_CLASSES = {
  sm: 'max-w-xl',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
  full: 'max-w-none',
} as const;

export const ContentText: React.FC<ContentTextProps> = ({
  bodySlot,
  maxWidth = 'md',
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
      data-section="content"
      data-variant="text"
    >
      <div className={cn('mx-auto', MAX_WIDTH_CLASSES[maxWidth])}>
        {bodySlot && (
          <div 
            className="flex flex-col gap-6"
            data-slot="body"
          >
            {bodySlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default ContentText;
