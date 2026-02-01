/**
 * Testimonials Sections
 *
 * Showcase customer reviews and testimonials.
 *
 * Variants:
 * - TestimonialsGrid: Cards in a grid layout
 *
 * Slots:
 * - header: Section title
 * - items: Testimonial content items
 */

export { TestimonialsGrid, type TestimonialsGridProps } from './TestimonialsGrid';

/**
 * Testimonials section content schema
 */
export interface TestimonialsContent {
  title?: string;
  subtitle?: string;
}

/**
 * Slot definitions for testimonials sections
 */
export const TESTIMONIALS_SLOTS = {
  header: {
    name: 'header',
    label: 'Header',
    accepts: ['text', 'badge'] as const,
    maxItems: 3,
  },
  items: {
    name: 'items',
    label: 'Testimonials',
    accepts: ['text', 'image'] as const,
    maxItems: 9,
  },
} as const;
