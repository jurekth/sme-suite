import { Newspaper } from 'lucide-react';
import { BlogPostCardAtom, type BlogPostCardAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

function mapBlogPostCardProps(props: ComponentProps): BlogPostCardAtomProps {
  return {
    title: (props.title as string) || (props.label as string) || 'Blog post title',
    excerpt: (props.excerpt as string) || (props.content as string) || 'Short article summary.',
    category: (props.category as string) || 'News',
    date: (props.date as string) || 'Apr 14, 2026',
    readTime: (props.readTime as string) || '5 min read',
    author: (props.author as string) || 'Editorial Team',
    href: (props.href as string) || '#',
    src: (props.src as string) || '',
    alt: (props.alt as string) || 'Blog post image',
  };
}

const EditorBlogPostCardAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  return <BlogPostCardAtom {...mapBlogPostCardProps(node.props)} />;
};

export const blogPostCardStrategy: AtomStrategy<BlogPostCardAtomProps> = {
  type: 'blog-post-card',
  label: 'Blog Card',
  icon: Newspaper,
  description: 'Article preview card',
  defaultProps: {
    title: 'Blog post title',
    excerpt: 'Short article summary.',
    category: 'News',
    date: 'Apr 14, 2026',
    readTime: '5 min read',
    author: 'Editorial Team',
    href: '#',
    src: '',
    alt: 'Blog post image',
  },
  mapProps: mapBlogPostCardProps,
  EditorComponent: EditorBlogPostCardAtom,
};
