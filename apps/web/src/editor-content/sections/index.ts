/**
 * Editor Content - Sections
 * 
 * Sections are the layout containers that define page structure.
 * Each section type (hero, features, etc.) can have multiple visual variants.
 * 
 * Rules for Sections:
 * 1. Use CSS variables for all colors and typography (var(--brand-*))
 * 2. Accept standardized content props from SectionNode.content
 * 3. Accept pre-rendered slot children as ReactNode props
 * 4. Must be responsive and handle different viewport sizes
 * 
 * Organization:
 * - Each section type has its own folder (hero/, features/, etc.)
 * - Variants are named files within (HeroCentered.tsx, HeroSplit.tsx)
 * - Each folder has an index.ts exporting all variants
 * 
 * Naming Convention:
 * - Folders: section-type (e.g., hero/, features/)
 * - Files: VariantName.tsx (e.g., HeroCentered.tsx)
 */

// Hero Sections
export * from './hero';

// Feature Sections
export * from './features';

// CTA Sections
export * from './cta';

// Footer Sections
export * from './footer';

// Content Sections
export * from './content';

// Testimonials Sections
export * from './testimonials';

// Stats Sections
export * from './stats';

// Logos Sections
export * from './logos';

// Navbar Sections
export * from './navbar';
