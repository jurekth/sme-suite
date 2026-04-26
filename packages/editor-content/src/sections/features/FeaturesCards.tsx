import React from 'react';
import { CardsAtom, createCardsAtomItem, type CardsAtomProps } from '../../atoms/CardsAtom';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface FeaturesCardsSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface FeaturesCardsProps extends FeaturesCardsSectionProps {
  eyebrowSlot?: React.ReactNode;
  headingSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
  cardsSlot?: React.ReactNode;
}

const FALLBACK_CARDS: CardsAtomProps['items'] = [
  createCardsAtomItem({
    eyebrow: { content: 'Fast setup' },
    title: { content: 'Launch pages that already feel production-ready' },
    body: {
      content:
        'Start from opinionated building blocks so you spend time refining the offer instead of assembling basic layout pieces.',
    },
    cta: { label: 'Explore', href: '#' },
  }, 'card-1'),
  createCardsAtomItem({
    eyebrow: { content: 'Clear structure' },
    title: { content: 'Keep complex offers understandable at a glance' },
    body: {
      content:
        'Use grouped cards to explain services, deliverables, or workflows in a way that stays easy to scan on any screen size.',
    },
    cta: { label: 'View details', href: '#' },
  }, 'card-2'),
  createCardsAtomItem({
    eyebrow: { content: 'Stronger conversion' },
    title: { content: 'Give each feature a clear next step' },
    body: {
      content:
        'Pair a strong headline with supporting copy and an optional CTA so feature grids can carry real commercial weight.',
    },
    cta: { label: 'See how', href: '#' },
  }, 'card-3'),
];

export const FeaturesCards: React.FC<FeaturesCardsProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  eyebrowSlot,
  headingSlot,
  bodySlot,
  cardsSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      {...baseProps}
      contentClassName="flex flex-col gap-16"
      className="overflow-hidden bg-white"
    >
      <div className="mx-auto max-w-2xl text-center flex flex-col gap-4">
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
            columns="3"
            gap="md"
            align="left"
            variant="elevated"
          />
        )}
      </div>
    </SectionSurface>
  );
};

export default FeaturesCards;
