/**
 * Atom Strategy Registry
 * 
 * Central registry that maps all atom types to their strategies.
 * This is used by the editor to render atoms with their appropriate
 * editor-specific behavior.
 */

import type { AtomStrategyRegistry } from './types';

// Import all strategies
import { buttonStrategy } from './button-strategy';
import { badgeStrategy } from './badge-strategy';
import { linkStrategy } from './link-strategy';
import { textStrategy } from './text-strategy';
import { imageStrategy } from './image-strategy';
import { videoStrategy } from './video-strategy';
import { iconStrategy } from './icon-strategy';
import { dividerStrategy } from './divider-strategy';
import { blogPostCardStrategy } from './blog-post-card-strategy';
import { blogPostMetaStrategy } from './blog-post-meta-strategy';

/**
 * The complete registry of all atom strategies.
 * 
 * This registry is used by:
 * - AtomRenderer to get the EditorComponent for each atom type
 * - Component picker to display available atoms with icons/labels
 * - Editor panels to get default props for new atoms
 */
export const ATOM_STRATEGY_REGISTRY: AtomStrategyRegistry = {
  button: buttonStrategy,
  badge: badgeStrategy,
  link: linkStrategy,
  text: textStrategy,
  image: imageStrategy,
  video: videoStrategy,
  icon: iconStrategy,
  divider: dividerStrategy,
  'blog-post-card': blogPostCardStrategy,
  'blog-post-meta': blogPostMetaStrategy,
};

/**
 * Get a strategy by component variant type.
 * Returns undefined if the type is not found.
 */
export function getAtomStrategy(type: string) {
  return ATOM_STRATEGY_REGISTRY[type as keyof AtomStrategyRegistry];
}
