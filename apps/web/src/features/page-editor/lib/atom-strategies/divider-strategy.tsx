/**
 * Divider Atom Strategy
 * 
 * Handles divider/separator components in the editor.
 */

import { Minus } from 'lucide-react';
import { DividerAtom, type DividerAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to DividerAtomProps.
 */
function mapDividerProps(props: ComponentProps): DividerAtomProps {
  return {
    orientation: (props.orientation as DividerAtomProps['orientation']) || 'horizontal',
    variant: (props.variant as DividerAtomProps['variant']) || 'solid',
    color: (props.color as DividerAtomProps['color']) || 'default',
  };
}

/**
 * Editor wrapper for divider components.
 */
const EditorDividerAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapDividerProps(node.props);

  return <DividerAtom {...props} />;
};

/**
 * Divider atom strategy definition.
 */
export const dividerStrategy: AtomStrategy<DividerAtomProps> = {
  type: 'divider',
  label: 'Divider',
  icon: Minus,
  description: 'Horizontal or vertical separator',
  defaultProps: {
    orientation: 'horizontal',
    variant: 'solid',
    color: 'default',
  },
  mapProps: mapDividerProps,
  EditorComponent: EditorDividerAtom,
};
