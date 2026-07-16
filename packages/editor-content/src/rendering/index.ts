/**
 * Rendering Utilities
 * 
 * Re-exports all shared rendering utilities for use by:
 * - SSR renderer (apps/renderer)
 * - Client-side PublicRenderer (apps/web)
 * - Any other rendering contexts
 */

// Slot utilities
export {
  getSlotPropName,
} from './slots';

export {
  SectionImage,
  SectionImageArray,
  SectionInstanceScope,
  SectionText,
  getSectionImageObjectPosition,
  type PageSectionRecord,
  type SectionFieldAdapter,
  type SectionFieldAdapterContext,
  type SectionFieldPath,
  type SectionImageArrayFieldRenderArgs,
  type SectionImageArrayItem,
  type SectionImageArrayProps,
  type SectionImageFit,
  type SectionImageFocalPoint,
  type SectionImageFieldRenderArgs,
  type SectionImageValue,
  type SectionTextFieldRenderArgs,
} from './section-fields';

export {
  PageNodeTree,
  PageRenderAtom,
  PageRenderNode,
  PageRenderSection,
  definePageRenderAdapter,
  type AnyAtomNode,
  type AnySectionNode,
  type AtomNodeOf,
  type AtomRenderArgs,
  type AtomRenderComponent,
  type AtomRenderDefault,
  type AtomRenderers,
  type PageRenderAdapter,
  type AtomWrapperComponent,
  type AtomWrapperProps,
  type PageRenderDocument,
  type SectionNodeOf,
  type SectionRenderArgs,
  type SectionRenderComponent,
  type SectionRenderDefault,
  type SectionRenderers,
  type SectionWrapperComponent,
  type SectionWrapperProps,
  type SlotControlProps,
} from './page-renderer';
