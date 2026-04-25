import React from 'react';
import { CardsAtom, type CardsAtomProps } from '../../atoms/CardsAtom';
import { SectionSurface, type SectionSpacingPreset } from '../shared';

export interface FeaturesCardsSectionProps {
  sectionSpacing?: SectionSpacingPreset;
}

export interface FeaturesCardsProps extends FeaturesCardsSectionProps {
  eyebrowSlot?: React.ReactNode;
  headingSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
  cardsSlot?: React.ReactNode;
}

const FALLBACK_CARDS: CardsAtomProps['items'] = [
  {
    eyebrow: 'Fast setup',
    title: 'Launch pages that already feel production-ready',
    body: 'Start from opinionated building blocks so you spend time refining the offer instead of assembling basic layout pieces.',
    ctaLabel: 'Explore',
    href: '#',
  },
  {
    eyebrow: 'Clear structure',
    title: 'Keep complex offers understandable at a glance',
    body: 'Use grouped cards to explain services, deliverables, or workflows in a way that stays easy to scan on any screen size.',
    ctaLabel: 'View details',
    href: '#',
  },
  {
    eyebrow: 'Stronger conversion',
    title: 'Give each feature a clear next step',
    body: 'Pair a strong headline with supporting copy and an optional CTA so feature grids can carry real commercial weight.',
    ctaLabel: 'See how',
    href: '#',
  },
];

export const FeaturesCards: React.FC<FeaturesCardsProps> = ({
  sectionSpacing = 'large',
  eyebrowSlot,
  headingSlot,
  bodySlot,
  cardsSlot,
}) => {
  return (
    <SectionSurface
      sectionSpacing={sectionSpacing}
      className="relative isolate overflow-hidden bg-white px-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-16">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrowSlot ?? (
            <p className="text-sm/6 font-semibold text-indigo-600">
              Features
            </p>
          )}
          {headingSlot ?? (
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-balance text-gray-900 sm:text-5xl">
              A flexible feature grid powered by one typed cards atom
            </h2>
          )}
          {bodySlot ?? (
            <p className="mt-6 text-lg text-pretty text-gray-600 sm:text-xl/8">
              Keep the section layout stable while the editor controls the actual card content through structured props.
            </p>
          )}
        </div>

        <div>
          {cardsSlot ?? (
            <CardsAtom
              items={FALLBACK_CARDS}
              mobileColumns="1"
              tabletColumns="2"
              desktopColumns="3"
              gap="md"
              align="left"
              variant="elevated"
            />
          )}
        </div>
      </div>
    </SectionSurface>
  );
};

export default FeaturesCards;
