/**
 * ContactSection - Contact Information & Form Layout
 *
 * A two-column section with contact details on one side
 * and a form (or map) on the other.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  ┌──────────────────┐  ┌──────────────────────┐   │
 * │  │  Get in Touch     │  │  [Form Field]        │   │
 * │  │                  │  │  [Form Field]        │   │
 * │  │  📍 Address      │  │  [Form Field]        │   │
 * │  │  📧 Email        │  │                      │   │
 * │  │  📞 Phone        │  │  [ Submit Button ]   │   │
 * │  └──────────────────┘  └──────────────────────┘   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface ContactSectionProps {
  /** Pre-rendered contact info (address, email, phone, social) */
  infoSlot?: React.ReactNode;
  /** Pre-rendered form or map */
  formSlot?: React.ReactNode;
  /** Swap info/form column order */
  formPosition?: 'left' | 'right';
  /** Additional className */
  className?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  infoSlot,
  formSlot,
  formPosition = 'right',
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="contact"
      data-variant="split"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Info column */}
          {infoSlot && (
            <div
              className={cn(
                'flex flex-col gap-8',
                formPosition === 'left' ? 'lg:order-2' : 'lg:order-1'
              )}
              data-slot="info"
            >
              {infoSlot}
            </div>
          )}

          {/* Form column */}
          {formSlot && (
            <div
              className={cn(
                // Card container for the form
                'rounded-2xl border border-theme-border/60 bg-theme-muted/20',
                'p-8 lg:p-10',
                formPosition === 'left' ? 'lg:order-1' : 'lg:order-2'
              )}
              data-slot="form"
            >
              {formSlot}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
