/**
 * PricingCards - Pricing Tiers Grid Section
 *
 * A modern pricing section with tiered plan cards.
 * Supports 2–4 columns with a featured/highlighted tier.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │        Supporting description                      │
 * │                                                    │
 * │  ┌──────────┐  ┌══════════╗  ┌──────────┐         │
 * │  │  Starter │  ║   Pro   ║  │Enterprise│         │
 * │  │  $9/mo  │  ║  $29/mo ║  │ Contact  │         │
 * │  │  [CTA]  │  ║  [CTA]  ║  │  [CTA]  │         │
 * │  └──────────┘  ╚══════════╝  └──────────┘         │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface PricingCardsProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered pricing tier cards */
  itemsSlot?: React.ReactNode;
  /** Pre-rendered toggle (monthly/annual billing switcher) */
  toggleSlot?: React.ReactNode;
  /** Number of pricing columns */
  columns?: 2 | 3 | 4;
  /** Additional className */
  className?: string;
}

const GRID_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

export const PricingCards: React.FC<PricingCardsProps> = ({
  headerSlot,
  itemsSlot,
  toggleSlot,
  columns = 3,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="pricing"
      data-variant="cards"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-10 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Billing toggle (monthly / annual) */}
        {toggleSlot && (
          <div
            className="flex justify-center mb-10"
            data-slot="toggle"
          >
            {toggleSlot}
          </div>
        )}

        {/* Pricing tier cards */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1 gap-5',
              GRID_COLS[columns],
              // Align items to the top so featured card can grow
              'items-start'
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

export default PricingCards;
