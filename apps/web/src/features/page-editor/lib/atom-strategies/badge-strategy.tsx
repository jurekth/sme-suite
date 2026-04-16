/**
 * Badge Atom Strategy
 * 
 * Handles badge/tag components in the editor.
 */

import { Tag } from 'lucide-react';
import {
  BadgeAtom,
  mapBadgeProps as mapSharedBadgeProps,
  type BadgeAtomProps,
} from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to BadgeAtomProps.
 */
function mapBadgeProps(props: ComponentProps): BadgeAtomProps {
  return mapSharedBadgeProps(props);
}

/**
 * Editor wrapper for badge components.
 */
const EditorBadgeAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapBadgeProps(node.props);

  return <BadgeAtom {...props} />;
};

/**
 * Badge atom strategy definition.
 */
export const badgeStrategy: AtomStrategy<BadgeAtomProps> = {
  type: 'badge',
  label: 'Badge',
  icon: Tag,
  description: 'Small label or tag',
  defaultProps: {
    label: 'New',
    variant: 'primary',
    size: 'md',
  },
  mapProps: mapBadgeProps,
  EditorComponent: EditorBadgeAtom,
};
