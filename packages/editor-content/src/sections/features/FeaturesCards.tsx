import React from 'react';
import {
  resolveFeaturesCardsOwnedPropsForRender,
  type CardsAtomRuntimeProps,
  type FeaturesCardsContent,
} from './cards-content';
import { CardsList } from './CardsList';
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
  contentSlot?: React.ReactNode;
  content?: FeaturesCardsContent;
  renderField?: CardsAtomRuntimeProps['renderField'];
  selectedField?: CardsAtomRuntimeProps['selectedField'];
  onFieldSelect?: CardsAtomRuntimeProps['onFieldSelect'];
}

export const FeaturesCards: React.FC<FeaturesCardsProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  content,
  contentSlot,
  renderField,
  selectedField,
  onFieldSelect,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  const owned = resolveFeaturesCardsOwnedPropsForRender({
    variantId: 'features-cards',
    props: { content, sectionSpacingTop, sectionSpacingBottom },
  });

  return (
    <SectionSurface
      {...baseProps}
      contentClassName="flex flex-col gap-16"
      className="overflow-hidden"
    >
      <div className="mx-auto max-w-2xl text-center flex flex-col gap-4">
        {contentSlot ?? (
          <>
            <p className="text-sm/6 font-semibold text-theme-primary">Features</p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl">
              A flexible feature grid powered by one typed cards atom
            </h2>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              Keep the section layout stable while the editor controls the actual card content through structured props.
            </p>
          </>
        )}
      </div>

      <div>
        <CardsList
          {...owned.content}
          renderField={renderField}
          selectedField={selectedField}
          onFieldSelect={onFieldSelect}
        />
      </div>
    </SectionSurface>
  );
};

export default FeaturesCards;