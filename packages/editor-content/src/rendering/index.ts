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
  type AtomWrapperComponent,
  type AtomWrapperProps,
  type PageRenderAdapter,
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
