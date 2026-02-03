/**
 * Icon Atom Strategy
 * 
 * Handles icon components in the editor.
 */

import { Star } from 'lucide-react';
import { IconAtom, type IconAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to IconAtomProps.
 */
function mapIconProps(props: ComponentProps): IconAtomProps {
  return {
    name: (props.iconName as string) || 'Star',
    size: (props.size as IconAtomProps['size']) || 'md',
    color: (props.color as IconAtomProps['color']) || 'default',
  };
}

/**
 * Editor wrapper for icon components.
 */
const EditorIconAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapIconProps(node.props);

  return <IconAtom {...props} />;
};

/**
 * Icon atom strategy definition.
 */
export const iconStrategy: AtomStrategy<IconAtomProps> = {
  type: 'icon',
  label: 'Icon',
  icon: Star,
  description: 'Decorative icon from Lucide library',
  defaultProps: {
    name: 'Star',
    size: 'md',
    color: 'default',
  },
  mapProps: mapIconProps,
  EditorComponent: EditorIconAtom,
};
