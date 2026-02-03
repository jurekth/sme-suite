/**
 * Link Atom Strategy
 * 
 * Handles link/anchor components in the editor.
 */

import { Link2 } from 'lucide-react';
import { LinkAtom, type LinkAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';

/**
 * Maps store ComponentProps to LinkAtomProps.
 */
function mapLinkProps(props: ComponentProps): LinkAtomProps {
  const linkSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') ? props.size : 'md';
  
  return {
    label: (props.label as string) || 'Link',
    href: (props.href as string) || '#',
    variant: props.variant === 'primary' ? 'primary' : 'default',
    size: linkSize,
  };
}

/**
 * Editor wrapper for link components.
 * Links are rendered as-is but prevent navigation in the editor.
 */
const EditorLinkAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapLinkProps(node.props);

  // Wrap in a div that prevents link navigation
  return (
    <div onClick={(e) => e.preventDefault()}>
      <LinkAtom {...props} />
    </div>
  );
};

/**
 * Link atom strategy definition.
 */
export const linkStrategy: AtomStrategy<LinkAtomProps> = {
  type: 'link',
  label: 'Link',
  icon: Link2,
  description: 'Hyperlink to another page or URL',
  defaultProps: {
    label: 'Learn more',
    href: '#',
    variant: 'default',
    size: 'md',
  },
  mapProps: mapLinkProps,
  EditorComponent: EditorLinkAtom,
};
