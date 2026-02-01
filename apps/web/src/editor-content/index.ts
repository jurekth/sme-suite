/**
 * Editor Content - Main Entry Point
 *
 * This module exports all RENDERABLE building blocks for the page builder:
 * - Atoms: Smallest UI elements (buttons, text, images, etc.)
 * - Sections: Layout containers with named slots
 *
 * NOTE: This package is designed to be extracted into a separate package
 * for use by a server-side renderer. It should NOT contain any editor-specific
 * code (hooks, canvas components, etc.). Those live in features/page-editor/.
 *
 * Architecture:
 * - All components use Tailwind x-* classes for theming (bg-xprimary, text-xforeground, etc.)
 * - CSS variables are set on PageCanvas via useThemeRef hook (in page-editor)
 * - Sections receive pre-rendered slot children as props
 * - Atoms are leaf nodes that render inside section slots
 */

// =============================================================================
// ATOMS
// =============================================================================

export {
  // Button
  ButtonAtom,
  type ButtonAtomProps,
  // Badge
  BadgeAtom,
  type BadgeAtomProps,
  // Link
  LinkAtom,
  type LinkAtomProps,
  // Text
  TextAtom,
  type TextAtomProps,
  // Image
  ImageAtom,
  type ImageAtomProps,
  // Icon
  IconAtom,
  type IconAtomProps,
  // Divider
  DividerAtom,
  type DividerAtomProps,
} from './atoms';

// =============================================================================
// SECTIONS
// =============================================================================

export {
  // Hero sections
  HeroCentered,
  type HeroCenteredProps,
  HeroSplit,
  type HeroSplitProps,
  HeroBackground,
  type HeroBackgroundProps,
  HERO_SLOTS,
  type HeroContent,
  // Features sections
  FeaturesGrid,
  type FeaturesGridProps,
  FeaturesList,
  type FeaturesListProps,
  FEATURES_SLOTS,
  type FeaturesContent,
  // CTA sections
  CTABanner,
  type CTABannerProps,
  CTACard,
  type CTACardProps,
  CTA_SLOTS,
  type CTAContent,
  // Footer sections
  FooterSimple,
  type FooterSimpleProps,
  FooterColumns,
  type FooterColumnsProps,
  FOOTER_SLOTS,
  type FooterContent,
  // Content sections
  ContentText,
  type ContentTextProps,
  ContentWithImage,
  type ContentWithImageProps,
  CONTENT_SLOTS,
  type ContentSectionContent,
  // Testimonials sections
  TestimonialsGrid,
  type TestimonialsGridProps,
  TESTIMONIALS_SLOTS,
  type TestimonialsContent,
  // Stats sections
  StatsRow,
  type StatsRowProps,
  STATS_SLOTS,
  type StatsContent,
  // Logos sections
  LogoCloud,
  type LogoCloudProps,
  LOGOS_SLOTS,
  type LogosContent,
  // Navbar sections
  NavbarSimple,
  type NavbarSimpleProps,
  NAVBAR_SLOTS,
  type NavbarContent,
  // Form sections 
} from './sections';

// =============================================================================
// COMPONENT REGISTRY TYPE
// =============================================================================

import {
  ButtonAtom,
  BadgeAtom,
  LinkAtom,
  TextAtom,
  ImageAtom,
  IconAtom,
  DividerAtom,
} from './atoms';

import { HeroCentered, HeroSplit, HeroBackground } from './sections/hero';
import { FeaturesGrid, FeaturesList } from './sections/features';
import { CTABanner, CTACard } from './sections/cta';
import { ContentText, ContentWithImage } from './sections/content';
import { FooterSimple, FooterColumns } from './sections/footer';
import { TestimonialsGrid } from './sections/testimonials';
import { StatsRow } from './sections/stats';
import { LogoCloud } from './sections/logos';
import { NavbarSimple } from './sections/navbar';


/**
 * Mapping of component types to their React components.
 * Used by the SectionRenderer to resolve component nodes.
 */
export const ATOM_REGISTRY = {
  button: ButtonAtom,
  badge: BadgeAtom,
  link: LinkAtom,
  text: TextAtom,
  image: ImageAtom,
  icon: IconAtom,
  divider: DividerAtom,
} as const;


/**
 * Mapping of section variant IDs to their React components.
 * Used by the SectionRenderer to resolve section nodes.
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
