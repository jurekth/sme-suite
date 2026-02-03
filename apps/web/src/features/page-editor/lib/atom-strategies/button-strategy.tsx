/**
 * Button Atom Strategy
 * 
 * Handles button components in the editor.
 */

import { MousePointerClick } from 'lucide-react';
import { ButtonAtom, type ButtonAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to ButtonAtomProps.
 */
function mapButtonProps(props: ComponentProps): ButtonAtomProps {
  const buttonVariant = props.variant as ButtonAtomProps['variant'];
  const buttonSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') ? props.size : 'md';
  
  return {
    label: (props.label as string) || 'Button',
    variant: buttonVariant || 'primary',
    size: buttonSize,
  };
}

/**
 * Editor wrapper for button components.
 * Buttons are rendered as-is without special editing behavior.
 */
const EditorButtonAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapButtonProps(node.props);

  return <ButtonAtom {...props} />;
};

/**
 * Button atom strategy definition.
 */
export const buttonStrategy: AtomStrategy<ButtonAtomProps> = {
  type: 'button',
  label: 'Button',
  icon: MousePointerClick,
  description: 'Clickable button with various styles',
  defaultProps: {
    label: 'Click me',
    variant: 'primary',
    size: 'md',
  },
  mapProps: mapButtonProps,
  EditorComponent: EditorButtonAtom,
};
