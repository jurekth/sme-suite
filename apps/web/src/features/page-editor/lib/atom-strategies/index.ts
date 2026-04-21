/**
 * Atom Strategies Module
 * 
 * Exports all atom strategies and the registry for use in the editor.
 */

// Types
export type {
  AtomStrategy,
  AnyAtomStrategy,
  EditorAtomProps,
  AtomStrategyRegistry,
  AtomPickerItem,
} from './types';

export { getAtomPickerItems } from './types';

// Registry
export { ATOM_STRATEGY_REGISTRY, getAtomStrategy } from './registry';

// Individual strategies (for direct access if needed)
export { buttonStrategy } from './button-strategy';
export { badgeStrategy } from './badge-strategy';
export { linkStrategy } from './link-strategy';
export { textStrategy } from './text-strategy';
export { imageStrategy } from './image-strategy';
export { videoStrategy } from './video-strategy';
export { iconStrategy } from './icon-strategy';
export { dividerStrategy } from './divider-strategy';
export { blogPostCardStrategy } from './blog-post-card-strategy';
export { blogPostMetaStrategy } from './blog-post-meta-strategy';
export { mapStrategy } from './map-strategy';
export { textBlockStrategy } from './text-block-strategy';
