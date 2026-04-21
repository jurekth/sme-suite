import { Type } from 'lucide-react';
import { ATOM_DEFINITIONS } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';
import EditableText from '../../components/editable-text';

const def = ATOM_DEFINITIONS.text;

const EditorTextAtom: React.FC<EditorAtomProps> = ({
  nodeId,
  isSelected,
  onEditModeChange,
}) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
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

export const textStrategy: AtomStrategy<any> = {
  type: 'text',
  label: def.label,
  icon: Type,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorTextAtom,
};