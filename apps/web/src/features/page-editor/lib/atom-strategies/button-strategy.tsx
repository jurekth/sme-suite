import { MousePointerClick } from 'lucide-react';
import { ATOM_DEFINITIONS } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';
import { ButtonAtom } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS.button;

const EditorButtonAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return <ButtonAtom {...props} />;
};

export const buttonStrategy: AtomStrategy<any> = {
  type: 'button',
  label: def.label,
  icon: MousePointerClick,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorButtonAtom,
};