import React from 'react';
import {
  TestimonialsAtom,
  createTestimonialsAtomItem,
  type TestimonialsAtomProps,
} from '../../atoms/TestimonialsAtom';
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
  testimonialsSlot?: React.ReactNode;
}

const FALLBACK_TESTIMONIALS: TestimonialsAtomProps['items'] = [
  createTestimonialsAtomItem({
    quote: {
      content:
        'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
    },
    author: { content: 'Leah Warren' },
    role: { content: 'Founder, Warren Studio' },
  }, 'testimonial-1'),
  createTestimonialsAtomItem({
    quote: {
      content:
        'It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier.',
    },
    author: { content: 'Daniel Kim' },
    role: { content: 'Owner, Northline Build Co.' },
  }, 'testimonial-2'),
  createTestimonialsAtomItem({
    quote: {
      content:
        'The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics.',
    },
    author: { content: 'Mina Patel' },
    role: { content: 'Director, Elm Street Wellness' },
  }, 'testimonial-3'),
];

export const TestimonialsGrid: React.FC<TestimonialsGridProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
  testimonialsSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      {...baseProps}
      className="overflow-hidden"
    >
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
        {testimonialsSlot ?? (
          <TestimonialsAtom
            items={FALLBACK_TESTIMONIALS}
            columns="3"
            gap="md"
            align="left"
            variant="card"
          />
        )}
      </div>
    </SectionSurface>
  );
};

export default TestimonialsGrid;
