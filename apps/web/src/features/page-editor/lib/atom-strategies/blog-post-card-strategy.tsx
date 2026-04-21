import { Newspaper } from 'lucide-react';
import { ATOM_DEFINITIONS, BlogPostCardAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';

const def = ATOM_DEFINITIONS['blog-post-card'];

const EditorBlogPostCardAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  return <BlogPostCardAtom {...def.mapProps(node.props)} />;
};

export const blogPostCardStrategy: AtomStrategy<any> = {
  type: 'blog-post-card',
  label: def.label,
  icon: Newspaper,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorBlogPostCardAtom,
};