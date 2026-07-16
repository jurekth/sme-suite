import React from 'react';
import {
  resolveTestimonialsGridOwnedPropsForRender,
  type TestimonialsAtomRuntimeProps,
  type TestimonialsGridContent,
} from './testimonials-content';
import { TestimonialsList } from './TestimonialsList';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface TestimonialsGridSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface TestimonialsGridProps extends TestimonialsGridSectionProps {
  contentSlot?: React.ReactNode;
  content?: TestimonialsGridContent;
  renderField?: TestimonialsAtomRuntimeProps['renderField'];
  selectedField?: TestimonialsAtomRuntimeProps['selectedField'];
  onFieldSelect?: TestimonialsAtomRuntimeProps['onFieldSelect'];
}

export const TestimonialsGrid: React.FC<TestimonialsGridProps> = ({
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

  const owned = resolveTestimonialsGridOwnedPropsForRender({
    variantId: 'testimonials-grid',
    props: { content, sectionSpacingTop, sectionSpacingBottom },
  });

  return (
    <SectionSurface {...baseProps} className="overflow-hidden">
      <div className="mx-auto max-w-2xl text-center">
        {contentSlot ?? (
          <>
            <p className="text-sm/6 font-semibold text-theme-primary">Testimonials</p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl">
              Trusted by teams that need a site that actually converts
            </h2>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              A clean, credible presence helps small businesses turn attention into enquiries, bookings, and repeat
              customers.
            </p>
          </>
        )}
      </div>

      <div className="mt-16">
        <TestimonialsList
          {...owned.content}
          renderField={renderField}
          selectedField={selectedField}
          onFieldSelect={onFieldSelect}
        />
      </div>
    </SectionSurface>
  );
};

export default TestimonialsGrid;