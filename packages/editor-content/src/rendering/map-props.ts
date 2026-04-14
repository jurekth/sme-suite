/**
 * Prop Mapping Utilities
 * 
 * Centralized logic for mapping ComponentNode props to atom-specific props.
 * Used by both SSR renderer and client-side renderers.
 */

import type { ComponentProps, ComponentVariant } from '../types';
import type {
  ButtonAtomProps,
  BadgeAtomProps,
  LinkAtomProps,
  TextAtomProps,
  ImageAtomProps,
  IconAtomProps,
  DividerAtomProps,
  BlogPostCardAtomProps,
  BlogPostMetaAtomProps,
} from '../atoms';

/**
 * Maps generic ComponentProps to ButtonAtomProps.
 */
export function mapButtonProps(props: ComponentProps): ButtonAtomProps {
  const buttonVariant = props.variant as ButtonAtomProps['variant'];
  const buttonSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') 
    ? props.size 
    : 'md';
  
  return {
    label: (props.label as string) || 'Button',
    variant: buttonVariant || 'primary',
    size: buttonSize,
  };
}

/**
 * Maps generic ComponentProps to BadgeAtomProps.
 */
export function mapBadgeProps(props: ComponentProps): BadgeAtomProps {
  const badgeSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') 
    ? props.size 
    : 'md';
  
  return {
    label: (props.label as string) || 'Badge',
    variant: props.variant === 'secondary' ? 'secondary' :
             props.variant === 'outline' ? 'outline' : 'primary',
    size: badgeSize,
  };
}

/**
 * Maps generic ComponentProps to LinkAtomProps.
 */
export function mapLinkProps(props: ComponentProps): LinkAtomProps {
  const linkSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') 
    ? props.size 
    : 'md';
  
  return {
    label: (props.label as string) || 'Link',
    href: (props.href as string) || '#',
    variant: props.variant === 'primary' ? 'primary' : 'default',
    size: linkSize,
  };
}

/**
 * Maps generic ComponentProps to TextAtomProps.
 */
export function mapTextProps(props: ComponentProps): TextAtomProps {
  return {
    content: (props.label as string) || (props.content as string) || 'Text content',
    as: (props.as as TextAtomProps['as']) || 'paragraph',
    size: props.size as TextAtomProps['size'],
    align: props.align as TextAtomProps['align'],
    pretty: props.pretty as boolean | undefined,
  };
}

/**
 * Maps generic ComponentProps to ImageAtomProps.
 */
export function mapImageProps(props: ComponentProps): ImageAtomProps & { mediaId?: string } {
  return {
    src: (props.src as string) || 'https://via.placeholder.com/400x300',
    alt: (props.alt as string) || 'Image',
    aspectRatio: (props.aspectRatio as ImageAtomProps['aspectRatio']) || '16/9',
    objectFit: (props.objectFit as ImageAtomProps['objectFit']) || 'cover',
    rounded: (props.rounded as ImageAtomProps['rounded']) || 'md',
    mediaId: props.mediaId as string | undefined,
  };
}

/**
 * Maps generic ComponentProps to IconAtomProps.
 */
export function mapIconProps(props: ComponentProps): IconAtomProps {
  return {
    name: (props.iconName as string) || 'Star',
    size: (props.size as IconAtomProps['size']) || 'md',
    color: (props.color as IconAtomProps['color']) || 'default',
  };
}

/**
 * Maps generic ComponentProps to DividerAtomProps.
 */
export function mapDividerProps(props: ComponentProps): DividerAtomProps {
  return {
    orientation: (props.orientation as DividerAtomProps['orientation']) || 'horizontal',
    variant: (props.variant as DividerAtomProps['variant']) || 'solid',
    color: (props.color as DividerAtomProps['color']) || 'default',
  };
}

export function mapBlogPostCardProps(props: ComponentProps): BlogPostCardAtomProps {
  return {
    title: (props.title as string) || (props.label as string) || 'Blog post title',
    excerpt: (props.excerpt as string) || (props.content as string) || 'Short summary of the article.',
    category: (props.category as string) || 'News',
    date: (props.date as string) || 'Apr 14, 2026',
    readTime: (props.readTime as string) || '5 min read',
    author: (props.author as string) || 'Editorial Team',
    href: (props.href as string) || '#',
    src: (props.src as string) || '',
    alt: (props.alt as string) || 'Blog post image',
  };
}

export function mapBlogPostMetaProps(props: ComponentProps): BlogPostMetaAtomProps {
  return {
    category: (props.category as string) || 'News',
    date: (props.date as string) || 'Apr 14, 2026',
    readTime: (props.readTime as string) || '5 min read',
    author: (props.author as string) || 'Editorial Team',
  };
}

/**
 * Type for the result of mapPropsToAtom - a union of all atom prop types.
 */
export type MappedAtomProps = 
  | ButtonAtomProps
  | BadgeAtomProps
  | LinkAtomProps
  | TextAtomProps
  | (ImageAtomProps & { mediaId?: string })
  | IconAtomProps
  | DividerAtomProps
  | BlogPostCardAtomProps
  | BlogPostMetaAtomProps;

/**
 * Maps ComponentProps to the appropriate atom props based on component type.
 * This is the main entry point for prop mapping.
 */
export function mapPropsToAtom(
  componentType: ComponentVariant,
  props: ComponentProps
): MappedAtomProps {
  switch (componentType) {
    case 'button':
      return mapButtonProps(props);
    case 'badge':
      return mapBadgeProps(props);
    case 'link':
      return mapLinkProps(props);
    case 'text':
      return mapTextProps(props);
    case 'image':
      return mapImageProps(props);
    case 'icon':
      return mapIconProps(props);
    case 'divider':
      return mapDividerProps(props);
    case 'blog-post-card':
      return mapBlogPostCardProps(props);
    case 'blog-post-meta':
      return mapBlogPostMetaProps(props);
    default:
      // Fallback - return props as-is
      return props as MappedAtomProps;
  }
}

/**
 * Registry of prop mappers by component type.
 */
export const PROP_MAPPERS = {
  button: mapButtonProps,
  badge: mapBadgeProps,
  link: mapLinkProps,
  text: mapTextProps,
  image: mapImageProps,
  icon: mapIconProps,
  divider: mapDividerProps,
  'blog-post-card': mapBlogPostCardProps,
  'blog-post-meta': mapBlogPostMetaProps,
} as const;
