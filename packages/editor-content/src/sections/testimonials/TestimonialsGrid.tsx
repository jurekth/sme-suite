import React from 'react';
import { SectionSurface, type SectionSpacingPreset } from '../shared';

export interface TestimonialsGridSectionProps {
  sectionSpacing?: SectionSpacingPreset;
}

export interface TestimonialsGridProps extends TestimonialsGridSectionProps {
  eyebrowSlot?: React.ReactNode;
  headingSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
}

const TESTIMONIALS = [
  {
    quote:
      'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
    name: 'Leah Warren',
    role: 'Founder, Warren Studio',
  },
  {
    quote:
      'It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier.',
    name: 'Daniel Kim',
    role: 'Owner, Northline Build Co.',
  },
  {
    quote:
      'The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics.',
    name: 'Mina Patel',
    role: 'Director, Elm Street Wellness',
  },
] as const;

export const TestimonialsGrid: React.FC<TestimonialsGridProps> = ({
  sectionSpacing = 'large',
  eyebrowSlot,
  headingSlot,
  bodySlot,
}) => {
  return (
    <SectionSurface
      sectionSpacing={sectionSpacing}
      className="relative isolate overflow-hidden bg-gray-50 px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrowSlot ?? <p className="text-sm/6 font-semibold text-indigo-600">Testimonials</p>}
          {headingSlot ?? (
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-balance text-gray-900 sm:text-5xl">
              Trusted by teams that need a site that actually converts
            </h2>
          )}
          {bodySlot ?? (
            <p className="mt-6 text-lg text-pretty text-gray-600 sm:text-xl/8">
              A clean, credible presence helps small businesses turn attention into enquiries, bookings, and repeat
              customers.
            </p>
          )}
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <article
              key={testimonial.name}
              className="flex h-full flex-col rounded-3xl bg-white p-8 shadow-sm ring-1 ring-gray-900/10"
            >
              <p className="text-base/8 text-gray-700">“{testimonial.quote}”</p>
              <div className="mt-8 border-t border-gray-100 pt-5">
                <p className="text-sm font-semibold text-gray-900">{testimonial.name}</p>
                <p className="mt-1 text-sm text-gray-500">{testimonial.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionSurface>
  );
};

export default TestimonialsGrid;
