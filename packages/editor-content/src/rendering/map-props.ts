/**
 * Prop Mapping Utilities
 *
 * Centralized logic for mapping ComponentNode props to atom-specific props.
 * Used by both SSR renderer and client-side renderers.
 *
 * NOTE: The canonical prop mapping logic is now in ATOM_DEFINITIONS.
 * This module re-exports the definition-based mappers for backward compatibility.
 */

export {
  mapButtonProps,
  mapBadgeProps,
  mapLinkProps,
  mapTextProps,
  mapLogoProps,
  mapImageProps,
  mapVideoProps,
  mapIconProps,
  mapDividerProps,
  mapBlogPostCardProps,
  mapBlogPostMetaProps,
  mapMapProps,
  mapTextBlockProps,
  mapPropsToAtom,
} from '../definitions/atom-definitions';

import type { ComponentProps } from '../types';
import type {
  ButtonAtomProps,
  BadgeAtomProps,
  LinkAtomProps,
  TextAtomProps,
  LogoAtomProps,
  ImageAtomProps,
  VideoAtomProps,
  IconAtomProps,
  DividerAtomProps,
  BlogPostCardAtomProps,
  BlogPostMetaAtomProps,
  MapAtomProps,
  TextBlockAtomProps,
} from '../atoms';

import {
  mapButtonProps,
  mapBadgeProps,
  mapLinkProps,
  mapTextProps,
  mapLogoProps,
  mapImageProps,
  mapVideoProps,
  mapIconProps,
  mapDividerProps,
  mapBlogPostCardProps,
  mapBlogPostMetaProps,
  mapMapProps,
  mapTextBlockProps,
} from '../definitions/atom-definitions';

/**
 * Type for the result of mapPropsToAtom - a union of all atom prop types.
 */
export type MappedAtomProps =
  | ButtonAtomProps
  | BadgeAtomProps
  | LinkAtomProps
  | TextAtomProps
  | LogoAtomProps
  | ImageAtomProps
  | VideoAtomProps
  | IconAtomProps
  | DividerAtomProps
  | BlogPostCardAtomProps
  | BlogPostMetaAtomProps
  | MapAtomProps
  | TextBlockAtomProps;

/**
 * Registry of prop mappers by component type.
 * Delegates to ATOM_DEFINITIONS for the actual mapping.
 */
export const PROP_MAPPERS: Record<string, (props: ComponentProps) => Record<string, unknown>> = {
  button: (props) => mapButtonProps(props),
  badge: (props) => mapBadgeProps(props),
  link: (props) => mapLinkProps(props),
  text: (props) => mapTextProps(props),
  logo: (props) => mapLogoProps(props),
  image: (props) => mapImageProps(props),
  video: (props) => mapVideoProps(props),
  icon: (props) => mapIconProps(props),
  divider: (props) => mapDividerProps(props),
  'blog-post-card': (props) => mapBlogPostCardProps(props),
  'blog-post-meta': (props) => mapBlogPostMetaProps(props),
  map: (props) => mapMapProps(props),
  'text-block': (props) => mapTextBlockProps(props),
};
