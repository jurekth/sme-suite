import { Rows3 } from 'lucide-react';
import { ATOM_DEFINITIONS, BlogPostMetaAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS['blog-post-meta'];

const EditorBlogPostMetaAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  return <BlogPostMetaAtom {...def.mapProps(node.props)} />;
};

export const blogPostMetaStrategy: AtomStrategy<any> = {
  type: 'blog-post-meta',
  label: def.label,
  icon: Rows3,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorBlogPostMetaAtom,
};