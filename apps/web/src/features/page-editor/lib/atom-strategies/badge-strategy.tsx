import { Tag } from 'lucide-react';
import { ATOM_DEFINITIONS, BadgeAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS.badge;

const EditorBadgeAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  return <BadgeAtom {...props} />;
};

export const badgeStrategy: AtomStrategy<any> = {
  type: 'badge',
  label: def.label,
  icon: Tag,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorBadgeAtom,
};