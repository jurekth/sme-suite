import { AlignLeft } from 'lucide-react';
import { ATOM_DEFINITIONS } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';
import EditableTextBlock from '../../components/editable-text-block';

const def = ATOM_DEFINITIONS['text-block'];

const EditorTextBlockAtom: React.FC<EditorAtomProps> = ({
  nodeId,
  isSelected,
  onEditModeChange,
}) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return (
    <EditableTextBlock
      nodeId={nodeId}
      isSelected={isSelected}
      onEditModeChange={onEditModeChange}
      content={props.content}
      align={props.align}
    />
  );
};

export const textBlockStrategy: AtomStrategy<any> = {
  type: 'text-block',
  label: def.label,
  icon: AlignLeft,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorTextBlockAtom,
};