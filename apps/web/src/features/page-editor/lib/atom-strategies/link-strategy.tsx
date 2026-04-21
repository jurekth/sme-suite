import { Link2 } from 'lucide-react';
import { ATOM_DEFINITIONS, LinkAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS.link;

const EditorLinkAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return (
    <div onClick={(e) => e.preventDefault()}>
      <LinkAtom {...props} />
    </div>
  );
};

export const linkStrategy: AtomStrategy<any> = {
  type: 'link',
  label: def.label,
  icon: Link2,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorLinkAtom,
};