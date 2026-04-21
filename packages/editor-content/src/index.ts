// Types
export * from './types';

// Utils
export { cn } from './utils/cn';

// Atoms
export * from './atoms';

// Sections
export * from './sections';

// Definitions (canonical registries)
export {
  ATOM_DEFINITIONS,
  getAtomDefinition,
  validateAtomProps,
  type AtomDefinition,
  type AtomDefinitionKey,
  type AtomDefinitionMap,
  type AtomPropsMap,
  type AtomComponentType,
  // Zod schemas
  ButtonPropsSchema,
  BadgePropsSchema,
  LinkPropsSchema,
  TextPropsSchema,
  LogoPropsSchema,
  ImagePropsSchema,
  VideoPropsSchema,
  IconPropsSchema,
  DividerPropsSchema,
  BlogPostCardPropsSchema,
  BlogPostMetaPropsSchema,
  MapPropsSchema,
  TextBlockPropsSchema,
} from './definitions/atom-definitions';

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
  PROP_MAPPERS,
  type MappedAtomProps,
} from './rendering/map-props';

export { DEFAULT_BRANDING, mergeBrandingWithDefaults, generateThemeVariables, generateThemeStylesheet } from './rendering/theme';

export {
  SLOT_PROP_MAPPINGS,
  getSlotPropName,
  SLOT_ORIENTATIONS,
  getSlotOrientation,
  SLOT_CONTAINER_CLASSES,
  getSlotContainerClasses,
  SLOT_ALLOWED_COMPONENTS,
  isComponentAllowedInSlot,
  getAllowedComponentsForSlot,
} from './rendering/slots';

export {
  SECTION_DEFINITIONS,
  getSectionDefinition,
  getSectionFields,
} from './definitions/section-definitions';

export type {
  SectionDefinition,
  SectionFieldGroup,
  SlotOrientation,
} from './definitions/section-definitions';