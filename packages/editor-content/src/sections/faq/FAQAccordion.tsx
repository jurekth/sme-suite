/**
 * FAQAccordion - Frequently Asked Questions Section
 *
 * A clean FAQ section with expandable accordion items.
 * Two-column layout option for longer question sets.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │  ─────────────────────────────────────────  [+]    │
 * │  Question one                                      │
 * │  ─────────────────────────────────────────  [−]    │
 * │  Answer text for question one                      │
 * │  ─────────────────────────────────────────  [+]    │
 * │  Question two                                      │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface FAQAccordionProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered FAQ accordion items */
  itemsSlot?: React.ReactNode;
  /** Use two-column layout for large screens */
  twoColumn?: boolean;
  /** Additional className */
  className?: string;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({
  headerSlot,
  itemsSlot,
  twoColumn = false,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="faq"
      data-variant="accordion"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-14 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* FAQ items */}
        {itemsSlot && (
          <div
            className={cn(
              twoColumn
                ? 'grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-0'
                : 'flex flex-col',
              // Hairline dividers via child selector
              '[&>*]:border-b [&>*]:border-theme-border/60',
              '[&>*:first-child]:border-t [&>*:first-child]:border-theme-border/60',
            )}
            data-slot="items"
          >
            {itemsSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default FAQAccordion;
