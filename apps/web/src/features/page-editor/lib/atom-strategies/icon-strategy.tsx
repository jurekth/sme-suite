import { Star } from 'lucide-react';
import { ATOM_DEFINITIONS, IconAtom, DEFAULT_ICON_NAME } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS.icon;

const EditorIconAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return <IconAtom {...props} />;
};

export const iconStrategy: AtomStrategy<any> = {
  type: 'icon',
  label: def.label,
  icon: Star,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorIconAtom,
};