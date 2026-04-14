/**
 * NewsletterSection - Newsletter Signup Section
 *
 * A focused, minimal section for capturing email subscriptions.
 * Horizontal inline layout on desktop, stacked on mobile.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │          Stay in the loop                          │
 * │     Get updates delivered to your inbox.           │
 * │                                                    │
 * │     [ your@email.com          ] [Subscribe]        │
 * │     No spam. Unsubscribe anytime.                  │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface NewsletterSectionProps {
  /** Pre-rendered body content (title, description) */
  bodySlot?: React.ReactNode;
  /** Pre-rendered form (input + submit button) */
  formSlot?: React.ReactNode;
  /** Pre-rendered fine print / disclaimer text */
  disclaimerSlot?: React.ReactNode;
  /** Use accent/primary background */
  accentBackground?: boolean;
  /** Additional className */
  className?: string;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({
  bodySlot,
  formSlot,
  disclaimerSlot,
  accentBackground = false,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-16 lg:py-24 px-5 lg:px-8',
        accentBackground
          ? 'bg-theme-primary text-theme-primary-foreground'
          : 'bg-theme-muted/20 text-theme-foreground',
        'border-y border-theme-border/50',
        className
      )}
      data-section="newsletter"
      data-variant="section"
    >
      <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-6">
        {/* Body — title + description */}
        {bodySlot && (
          <div
            className="flex flex-col items-center gap-3"
            data-slot="body"
          >
            {bodySlot}
          </div>
        )}

        {/* Form — email input + button */}
        {formSlot && (
          <div
            className="w-full"
            data-slot="form"
          >
            {formSlot}
          </div>
        )}

        {/* Disclaimer */}
        {disclaimerSlot && (
          <div
            className={cn(
              'text-sm',
              accentBackground
                ? 'text-theme-primary-foreground/70'
                : 'text-theme-muted-foreground'
            )}
            data-slot="disclaimer"
          >
            {disclaimerSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsletterSection;
