import type { AtomStrategyRegistry } from './types';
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
import { mapStrategy } from './map-strategy';
import { textBlockStrategy } from './text-block-strategy';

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
  map: mapStrategy,
  'text-block': textBlockStrategy,
};

export function getAtomStrategy(type: string) {
  return ATOM_STRATEGY_REGISTRY[type as keyof AtomStrategyRegistry];
}