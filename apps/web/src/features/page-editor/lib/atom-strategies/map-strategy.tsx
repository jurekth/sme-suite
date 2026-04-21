import { MapPin } from 'lucide-react';
import { ATOM_DEFINITIONS, MapAtom, isComponentNode } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';

const def = ATOM_DEFINITIONS.map;

const EditorMapAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return <MapAtom {...props} />;
};

export const mapStrategy: AtomStrategy<any> = {
  type: 'map',
  label: def.label,
  icon: MapPin,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorMapAtom,
};