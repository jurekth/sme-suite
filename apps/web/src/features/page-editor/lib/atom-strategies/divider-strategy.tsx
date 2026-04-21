import { Minus } from 'lucide-react';
import { ATOM_DEFINITIONS, DividerAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS.divider;

const EditorDividerAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return <DividerAtom {...props} />;
};

export const dividerStrategy: AtomStrategy<any> = {
  type: 'divider',
  label: def.label,
  icon: Minus,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorDividerAtom,
};