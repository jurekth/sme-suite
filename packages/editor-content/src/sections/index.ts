// Hero sections
export * from './hero';

// Features sections
export * from './features';

// CTA sections
export * from './cta';

// Content sections
export * from './content';

// Footer sections
export * from './footer';

// Testimonials sections
export * from './testimonials';

// Stats sections
export * from './stats';

// Logos sections
export * from './logos';

// Navbar sections
export * from './navbar';

// =============================================================================
// SECTION REGISTRY
// =============================================================================

import { HeroCentered, HeroSplit, HeroBackground } from './hero';
import { FeaturesGrid, FeaturesList } from './features';
import { CTABanner, CTACard } from './cta';
import { ContentText, ContentWithImage } from './content';
import { FooterSimple, FooterColumns } from './footer';
import { TestimonialsGrid } from './testimonials';
import { StatsRow } from './stats';
import { LogoCloud } from './logos';
import { NavbarSimple } from './navbar';

/**
 * Mapping of section variant IDs to their React components.
 * Used by renderers to resolve section nodes.
 */
export const SECTION_REGISTRY = {
  // Hero variants
  'hero-centered': HeroCentered,
  'hero-split': HeroSplit,
  'hero-background': HeroBackground,
  // Features variants
  'features-grid': FeaturesGrid,
  'features-list': FeaturesList,
  // CTA variants
  'cta-banner': CTABanner,
  'cta-card': CTACard,
  // Content variants
  'content-text': ContentText,
  'content-with-image': ContentWithImage,
  // Footer variants
  'footer-simple': FooterSimple,
  'footer-columns': FooterColumns,
  // Testimonials variants
  'testimonials-grid': TestimonialsGrid,
  // Stats variants
  'stats-row': StatsRow,
  // Logos variants
  'logos-cloud': LogoCloud,
  // Navbar variants
  'navbar-simple': NavbarSimple,
} as const;

export type SectionRegistryKey = keyof typeof SECTION_REGISTRY;
