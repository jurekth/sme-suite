import { Rows3 } from 'lucide-react';
import { BlogPostMetaAtom, type BlogPostMetaAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

function mapBlogPostMetaProps(props: ComponentProps): BlogPostMetaAtomProps {
  return {
    category: (props.category as string) || 'News',
    date: (props.date as string) || 'Apr 14, 2026',
    readTime: (props.readTime as string) || '5 min read',
    author: (props.author as string) || 'Editorial Team',
  };
}

const EditorBlogPostMetaAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  return <BlogPostMetaAtom {...mapBlogPostMetaProps(node.props)} />;
};

export const blogPostMetaStrategy: AtomStrategy<BlogPostMetaAtomProps> = {
  type: 'blog-post-meta',
  label: 'Blog Meta',
  icon: Rows3,
  description: 'Compact article metadata',
  defaultProps: {
    category: 'News',
    date: 'Apr 14, 2026',
    readTime: '5 min read',
    author: 'Editorial Team',
  },
  mapProps: mapBlogPostMetaProps,
  EditorComponent: EditorBlogPostMetaAtom,
};
