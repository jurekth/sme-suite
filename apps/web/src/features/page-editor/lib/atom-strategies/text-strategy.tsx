/**
 * Text Atom Strategy
 * 
 * Handles text components (headings, paragraphs, eyebrows) in the editor.
 * Uses EditableText for inline editing via contentEditable.
 */

import { Type } from 'lucide-react';
import { TextAtom, type TextAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import EditableText from '../../components/EditableText';
import { useNode, useBuilderStore } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to TextAtomProps.
 */
function mapTextProps(props: ComponentProps): TextAtomProps {
  return {
    content: (props.label as string) || (props.content as string) || 'Text content',
    as: (props.as as TextAtomProps['as']) || 'paragraph',
    size: props.size as TextAtomProps['size'],
    align: props.align as TextAtomProps['align'],
    pretty: props.pretty as boolean | undefined,
  };
}

/**
 * Editor wrapper for text components.
 * Uses EditableText for inline editing capability.
 */
const EditorTextAtom: React.FC<EditorAtomProps> = ({
  nodeId,
  isSelected,
  onEditModeChange,
}) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapTextProps(node.props);

  return (
    <EditableText
      nodeId={nodeId}
      isSelected={isSelected}
      onEditModeChange={onEditModeChange}
      content={props.content}
      as={props.as}
      size={props.size}
      align={props.align}
      pretty={props.pretty}
    />
  );
};

/**
 * Text atom strategy definition.
 */
export const textStrategy: AtomStrategy<TextAtomProps> = {
  type: 'text',
  label: 'Text',
  icon: Type,
  description: 'Headings, paragraphs, and eyebrows',
  defaultProps: {
    content: 'Text content',
    as: 'paragraph',
    size: 'Base',
    align: 'left',
  },
  mapProps: mapTextProps,
  EditorComponent: EditorTextAtom,
};
