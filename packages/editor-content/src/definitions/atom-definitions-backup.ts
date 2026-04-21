/**
 * Atom Definitions
 *
 * The canonical registry for all atom types. Each definition owns:
 * - type, label, description, icon
 * - Zod schema for validation
 * - Default props
 * - Inspector field definitions
 * - mapProps function for rendering
 *
 * This is the single source of truth — everything else is derived from here.
 */

import { z } from 'zod';
import type { LucideIcon } from 'lucide-react';
import type { ComponentVariant } from '../types/variants';
import type { PropField } from '../types/prop-fields';

type ComponentPropsInput = Record<string, unknown>;
import {
  MousePointerClick,
  Tag,
  Link2,
  Type,
  ImageIcon,
  Video,
  Star,
  Minus,
  Newspaper,
  Rows3,
  MapPin,
  AlignLeft,
} from 'lucide-react';
import {
  ButtonAtom,
  BadgeAtom,
  LinkAtom,
  TextAtom,
  ImageAtom,
  VideoAtom,
  IconAtom,
  DividerAtom,
  BlogPostCardAtom,
  BlogPostMetaAtom,
  MapAtom,
  TextBlockAtom,
} from '../atoms';
import { DEFAULT_ICON_NAME } from '../atoms/iconify';
import LogoAtom from '../atoms/LogoAtom';

// =============================================================================
// ZOD SCHEMAS
// =============================================================================

export const ButtonPropsSchema = z.object({
  label: z.string().default('Button'),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost']).default('primary'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
  disabled: z.boolean().default(false),
});

export const BadgePropsSchema = z.object({
  label: z.string().default('Badge'),
  variant: z.enum(['primary', 'secondary', 'accent', 'outline']).default('primary'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
});

export const LinkPropsSchema = z.object({
  label: z.string().default('Link'),
  href: z.string().default('#'),
  linkType: z.enum(['url', 'page']).default('url'),
  pageId: z.string().optional(),
  pageSlug: z.string().optional(),
  variant: z.enum(['default', 'muted', 'primary', 'underline']).default('default'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
  openInNewTab: z.boolean().default(false),
});

export const TextPropsSchema = z.object({
  content: z.string().default('Text content'),
  as: z.enum(['heading', 'paragraph', 'eyebrow']).default('paragraph'),
  size: z.enum(['SM', 'Base', 'LG', 'L', 'XL', '2XL', '3XL']).default('Base'),
  align: z.enum(['left', 'center', 'right']).default('left'),
  pretty: z.boolean().optional(),
});

export const LogoPropsSchema = z.object({
  text: z.string().default('Logo'),
  type: z.enum(['Text']).default('Text'),
  size: z.enum(['SM', 'Base', 'LG']).default('Base'),
});

export const ImagePropsSchema = z.object({
  src: z.string().optional(),
  alt: z.string().default('Image'),
  aspectRatio: z.enum(['auto', 'square', '16/9', '4/3', '3/2', '21/9']).default('16/9'),
  objectFit: z.enum(['cover', 'contain', 'fill', 'none']).default('cover'),
  rounded: z.enum(['none', 'sm', 'md', 'lg', 'full']).default('md'),
  mediaId: z.string().optional(),
  mediaUrl: z.string().optional(),
  caption: z.string().optional(),
});

export const VideoPropsSchema = z.object({
  videoSrc: z.string().optional(),
  videoProvider: z.enum(['youtube', 'vimeo', 'self-hosted']).default('self-hosted'),
  videoId: z.string().optional(),
  poster: z.string().optional(),
  posterMediaId: z.string().optional(),
  autoplay: z.boolean().default(false),
  muted: z.boolean().default(false),
  loop: z.boolean().default(false),
  showControls: z.boolean().default(true),
  aspectRatio: z.enum(['auto', '16/9', '4/3', '1/1', '21/9']).default('16/9'),
  rounded: z.enum(['none', 'sm', 'md', 'lg', 'full']).default('md'),
  mediaId: z.string().optional(),
  mediaUrl: z.string().optional(),
  posterUrl: z.string().optional(),
});

export const IconPropsSchema = z.object({
  name: z.string().default(DEFAULT_ICON_NAME),
  size: z.enum(['sm', 'md', 'lg', 'xl']).default('md'),
  color: z.enum(['default', 'muted', 'primary', 'secondary', 'accent']).default('default'),
  strokeWidth: z.number().default(2),
});

export const DividerPropsSchema = z.object({
  orientation: z.enum(['horizontal', 'vertical']).default('horizontal'),
  variant: z.enum(['solid', 'dashed', 'dotted']).default('solid'),
  thickness: z.enum(['thin', 'medium', 'thick']).default('medium'),
  color: z.enum(['default', 'muted', 'primary', 'accent']).default('default'),
  length: z.enum(['full', '3/4', '1/2', '1/4']).default('full'),
  spacing: z.enum(['sm', 'md', 'lg']).default('md'),
});

export const BlogPostCardPropsSchema = z.object({
  title: z.string().default('Blog post title'),
  excerpt: z.string().default('Short article summary.'),
  category: z.string().default('News'),
  date: z.string().default('Apr 14, 2026'),
  readTime: z.string().default('5 min read'),
  author: z.string().default('Editorial Team'),
  href: z.string().default('#'),
  src: z.string().default(''),
  alt: z.string().default('Blog post image'),
});

export const BlogPostMetaPropsSchema = z.object({
  category: z.string().default('News'),
  date: z.string().default('Apr 14, 2026'),
  readTime: z.string().default('5 min read'),
  author: z.string().default('Editorial Team'),
});

export const MapPropsSchema = z.object({
  lat: z.number().default(40.7128),
  lng: z.number().default(-74.006),
  zoom: z.number().default(15),
  markers: z.array(z.object({ lat: z.number(), lng: z.number(), label: z.string().optional() })).default([]),
  showZoomControl: z.boolean().default(true),
  scrollWheelZoom: z.boolean().default(true),
  aspectRatio: z.enum(['auto', 'square', '16/9', '4/3']).default('16/9'),
  rounded: z.enum(['none', 'sm', 'md', 'lg', 'full']).default('md'),
});

export const TextBlockPropsSchema = z.object({
  content: z.string().default(''),
  align: z.enum(['left', 'center', 'right']).default('left'),
});

// =============================================================================
// PROP MAPPERS
// =============================================================================

const BUTTON_VARIANTS = new Set(['primary', 'secondary', 'outline', 'ghost'] as const);
const BADGE_VARIANTS = new Set(['primary', 'secondary', 'accent', 'outline'] as const);
const LINK_VARIANTS = new Set(['default', 'muted', 'primary', 'underline'] as const);

export function mapButtonProps(props: ComponentPropsInput) {
  return ButtonPropsSchema.parse({
    label: typeof props.label === 'string' && props.label.trim() ? props.label : 'Button',
    variant: BUTTON_VARIANTS.has(props.variant as any) ? props.variant : 'primary',
    size: ['sm', 'md', 'lg'].includes(props.size as string) ? props.size : 'md',
    disabled: props.disabled === true,
  });
}

export function mapBadgeProps(props: ComponentPropsInput) {
  return BadgePropsSchema.parse({
    label: typeof props.label === 'string' && props.label.trim() ? props.label : 'Badge',
    variant: BADGE_VARIANTS.has(props.variant as any) ? props.variant : 'primary',
    size: ['sm', 'md', 'lg'].includes(props.size as string) ? props.size : 'md',
  });
}

export function mapLinkProps(props: ComponentPropsInput) {
  let href: string;
  if (props.linkType === 'page' && typeof props.pageSlug === 'string' && props.pageSlug.length > 0) {
    href = props.pageSlug === '' ? '/' : `/${props.pageSlug}`;
  } else {
    href = typeof props.href === 'string' && props.href.length > 0 ? props.href : '#';
  }
  return LinkPropsSchema.parse({
    label: typeof props.label === 'string' && props.label.trim() ? props.label : 'Link',
    href,
    linkType: props.linkType || 'url',
    pageId: props.pageId,
    pageSlug: props.pageSlug,
    variant: LINK_VARIANTS.has(props.variant as any) ? props.variant : 'default',
    size: ['sm', 'md', 'lg'].includes(props.size as string) ? props.size : 'md',
    openInNewTab: props.openInNewTab === true,
  });
}

export function mapTextProps(props: ComponentPropsInput) {
  return TextPropsSchema.parse({
    content: (props.label as string) || (props.content as string) || 'Text content',
    as: props.as || 'paragraph',
    size: props.size || 'Base',
    align: props.align || 'left',
    pretty: props.pretty,
  });
}

export function mapImageProps(props: ComponentPropsInput) {
  return ImagePropsSchema.parse({
    alt: props.alt || 'Image',
    aspectRatio: props.aspectRatio || '16/9',
    objectFit: props.objectFit || 'cover',
    rounded: props.rounded || 'md',
    mediaId: props.mediaId,
    mediaUrl: typeof props.src === 'string' && props.src.trim() ? props.src : undefined,
    caption: props.caption,
  });
}

export function mapVideoProps(props: ComponentPropsInput) {
  return VideoPropsSchema.parse({
    videoProvider: props.videoProvider || 'self-hosted',
    videoId: props.videoId,
    poster: props.poster,
    posterMediaId: props.posterMediaId,
    autoplay: props.autoplay || false,
    muted: props.muted || false,
    loop: props.loop || false,
    showControls: props.controls !== undefined ? props.controls : true,
    aspectRatio: props.aspectRatio || '16/9',
    rounded: props.rounded || 'md',
    mediaId: props.mediaId,
    mediaUrl:
      typeof props.videoSrc === 'string' && props.videoSrc.trim()
        ? props.videoSrc
        : undefined,
    posterUrl:
      typeof props.poster === 'string' && props.poster.trim()
        ? props.poster
        : undefined,
  });
}

export function mapIconProps(props: ComponentPropsInput) {
  return IconPropsSchema.parse({
    name: props.iconName || DEFAULT_ICON_NAME,
    size: props.size || 'md',
    color: props.color || 'default',
    strokeWidth: props.strokeWidth ?? 2,
  });
}

export function mapDividerProps(props: ComponentPropsInput) {
  return DividerPropsSchema.parse({
    orientation: props.orientation || 'horizontal',
    variant: props.variant || 'solid',
    thickness: props.thickness || 'medium',
    color: props.color || 'default',
    length: props.length || 'full',
    spacing: props.spacing || 'md',
  });
}

export function mapBlogPostCardProps(props: ComponentPropsInput) {
  return BlogPostCardPropsSchema.parse({
    title: props.title || props.label || 'Blog post title',
    excerpt: props.excerpt || props.content || 'Short article summary.',
    category: props.category || 'News',
    date: props.date || 'Apr 14, 2026',
    readTime: props.readTime || '5 min read',
    author: props.author || 'Editorial Team',
    href: props.href || '#',
    src: props.src || '',
    alt: props.alt || 'Blog post image',
  });
}

export function mapBlogPostMetaProps(props: ComponentPropsInput) {
  return BlogPostMetaPropsSchema.parse({
    category: props.category || 'News',
    date: props.date || 'Apr 14, 2026',
    readTime: props.readTime || '5 min read',
    author: props.author || 'Editorial Team',
  });
}

export function mapLogoProps(props: ComponentPropsInput) {
  return LogoPropsSchema.parse({
    text: props.text || 'Logo',
    type: props.type || 'Text',
    size: props.size || 'Base',
  });
}

export function mapMapProps(props: ComponentPropsInput) {
  return MapPropsSchema.parse({
    lat: typeof props.lat === 'number' ? props.lat : 40.7128,
    lng: typeof props.lng === 'number' ? props.lng : -74.006,
    zoom: typeof props.zoom === 'number' ? props.zoom : 15,
    markers: Array.isArray(props.markers) ? props.markers : [],
    showZoomControl: props.showZoomControl !== false,
    scrollWheelZoom: props.scrollWheelZoom !== false,
    aspectRatio: props.aspectRatio || '16/9',
    rounded: props.rounded || 'md',
  });
}

export function mapTextBlockProps(props: ComponentPropsInput) {
  return TextBlockPropsSchema.parse({
    content: typeof props.content === 'string' ? props.content : '',
    align: props.align || 'left',
  });
}

// =============================================================================
// ATOM DEFINITION TYPE
// =============================================================================

export interface AtomDefinition<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  type: ComponentVariant;
  label: string;
  description: string;
  icon: LucideIcon;
  component: React.ComponentType<any>;
  schema: TSchema;
  defaults: z.infer<TSchema>;
  fields: PropField[];
  mapProps: (props: ComponentPropsInput) => z.infer<TSchema>;
}

// =============================================================================
// ATOM DEFINITIONS REGISTRY
// =============================================================================

export const ATOM_DEFINITIONS = {
  button: {
    type: 'button',
    label: 'Button',
    description: 'Clickable button with various styles',
    icon: MousePointerClick,
    component: ButtonAtom,
    schema: ButtonPropsSchema,
    defaults: ButtonPropsSchema.parse({}),
    fields: [
      { key: 'label', label: 'Label', type: 'text' as const, placeholder: 'Button text...' },
      {
        key: 'variant', label: 'Variant', type: 'button-group' as const,
        options: [
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'outline', label: 'Outline' },
          { value: 'ghost', label: 'Ghost' },
        ],
      },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ],
      },
      { key: 'disabled', label: 'Disabled', type: 'boolean' as const, description: 'Make button non-interactive' },
    ],
    mapProps: mapButtonProps,
  } satisfies AtomDefinition<typeof ButtonPropsSchema>,

  logo: {
    type: 'logo',
    label: 'Logo',
    description: 'Company logo',
    icon: Tag,
    component: LogoAtom,
    schema: LogoPropsSchema,
    defaults: LogoPropsSchema.parse({}),
    fields: [
      { key: 'text', label: 'Text', type: 'text' as const, placeholder: 'Logo text...' },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'SM', label: 'S' },
          { value: 'Base', label: 'M' },
          { value: 'LG', label: 'L' },
        ],
      },
    ],
    mapProps: mapLogoProps,
  } satisfies AtomDefinition<typeof LogoPropsSchema>,

  badge: {
    type: 'badge',
    label: 'Badge',
    description: 'Small label or tag',
    icon: Tag,
    component: BadgeAtom,
    schema: BadgePropsSchema,
    defaults: BadgePropsSchema.parse({}),
    fields: [
      { key: 'label', label: 'Label', type: 'text' as const, placeholder: 'Badge text...' },
      {
        key: 'variant', label: 'Variant', type: 'button-group' as const,
        options: [
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'accent', label: 'Accent' },
          { value: 'outline', label: 'Outline' },
        ],
      },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ],
      },
    ],
    mapProps: mapBadgeProps,
  } satisfies AtomDefinition<typeof BadgePropsSchema>,

  link: {
    type: 'link',
    label: 'Link',
    description: 'Hyperlink to another page or URL',
    icon: Link2,
    component: LinkAtom,
    schema: LinkPropsSchema,
    defaults: LinkPropsSchema.parse({}),
    fields: [
      { key: 'label', label: 'Label', type: 'text' as const, placeholder: 'Link text...' },
      { key: 'linkType', label: 'Link Type', type: 'link-type' as const },
      { key: 'href', label: 'URL', type: 'text' as const, placeholder: 'https://...' },
      { key: 'pageId', label: 'Page', type: 'page-select' as const },
      {
        key: 'variant', label: 'Variant', type: 'select' as const,
        options: [
          { value: 'default', label: 'Default' },
          { value: 'muted', label: 'Muted' },
          { value: 'primary', label: 'Primary' },
          { value: 'underline', label: 'Underline' },
        ],
      },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ],
      },
      { key: 'openInNewTab', label: 'Open in new tab', type: 'boolean' as const },
    ],
    mapProps: mapLinkProps,
  } satisfies AtomDefinition<typeof LinkPropsSchema>,

  text: {
    type: 'text',
    label: 'Text',
    description: 'Headings, paragraphs, and eyebrows',
    icon: Type,
    component: TextAtom,
    schema: TextPropsSchema,
    defaults: TextPropsSchema.parse({}),
    fields: [
      { key: 'content', label: 'Content', type: 'text' as const, placeholder: 'Enter text...' },
      {
        key: 'as', label: 'Type', type: 'button-group' as const,
        options: [
          { value: 'heading', label: 'Heading' },
          { value: 'paragraph', label: 'Paragraph' },
          { value: 'eyebrow', label: 'Eyebrow' },
        ],
      },
      {
        key: 'align', label: 'Alignment', type: 'button-group' as const,
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    ],
    mapProps: mapTextProps,
  } satisfies AtomDefinition<typeof TextPropsSchema>,

  image: {
    type: 'image',
    label: 'Image',
    description: 'Image with aspect ratio control',
    icon: ImageIcon,
    component: ImageAtom,
    schema: ImagePropsSchema,
    defaults: ImagePropsSchema.parse({}),
    fields: [
      { key: 'alt', label: 'Alt Text', type: 'text' as const, placeholder: 'Image description...' },
      { key: 'caption', label: 'Caption', type: 'text' as const, placeholder: 'Optional caption...' },
      {
        key: 'aspectRatio', label: 'Aspect Ratio', type: 'select' as const,
        options: [
          { value: 'auto', label: 'Auto' },
          { value: 'square', label: 'Square (1:1)' },
          { value: '16/9', label: 'Widescreen (16:9)' },
          { value: '4/3', label: 'Standard (4:3)' },
          { value: '3/2', label: 'Photo (3:2)' },
          { value: '21/9', label: 'Ultrawide (21:9)' },
        ],
      },
      {
        key: 'objectFit', label: 'Object Fit', type: 'select' as const,
        options: [
          { value: 'cover', label: 'Cover' },
          { value: 'contain', label: 'Contain' },
          { value: 'fill', label: 'Fill' },
          { value: 'none', label: 'None' },
        ],
      },
      {
        key: 'rounded', label: 'Rounded', type: 'button-group' as const,
        options: [
          { value: 'none', label: 'None' },
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
          { value: 'full', label: 'Full' },
        ],
      },
    ],
    mapProps: mapImageProps,
  } satisfies AtomDefinition<typeof ImagePropsSchema>,

  video: {
    type: 'video',
    label: 'Video',
    description: 'Embed YouTube, Vimeo, or self-hosted videos',
    icon: Video,
    component: VideoAtom,
    schema: VideoPropsSchema,
    defaults: VideoPropsSchema.parse({}),
    fields: [
      {
        key: 'videoProvider', label: 'Provider', type: 'button-group' as const,
        options: [
          { value: 'self-hosted', label: 'Self-hosted' },
          { value: 'youtube', label: 'YouTube' },
          { value: 'vimeo', label: 'Vimeo' },
        ],
      },
      { key: 'videoId', label: 'Video ID', type: 'text' as const, placeholder: 'YouTube/Vimeo video ID...' },
      { key: 'autoplay', label: 'Autoplay', type: 'boolean' as const, description: 'Auto-play video on load' },
      { key: 'muted', label: 'Muted', type: 'boolean' as const, description: 'Mute audio' },
      { key: 'loop', label: 'Loop', type: 'boolean' as const, description: 'Loop playback' },
      { key: 'controls', label: 'Show Controls', type: 'boolean' as const, description: 'Show player controls' },
      {
        key: 'aspectRatio', label: 'Aspect Ratio', type: 'select' as const,
        options: [
          { value: 'auto', label: 'Auto' },
          { value: '16/9', label: 'Widescreen (16:9)' },
          { value: '4/3', label: 'Standard (4:3)' },
          { value: '1/1', label: 'Square (1:1)' },
          { value: '21/9', label: 'Ultrawide (21:9)' },
        ],
      },
      {
        key: 'rounded', label: 'Rounded', type: 'button-group' as const,
        options: [
          { value: 'none', label: 'None' },
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
          { value: 'full', label: 'Full' },
        ],
      },
    ],
    mapProps: mapVideoProps,
  } satisfies AtomDefinition<typeof VideoPropsSchema>,

  icon: {
    type: 'icon',
    label: 'Icon',
    description: 'Decorative icon from Iconify Lucide search',
    icon: Star,
    component: IconAtom,
    schema: IconPropsSchema,
    defaults: IconPropsSchema.parse({}),
    fields: [
      { key: 'iconName', label: 'Icon', type: 'icon-search' as const },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
          { value: 'xl', label: 'XL' },
        ],
      },
      {
        key: 'color', label: 'Color', type: 'select' as const,
        options: [
          { value: 'default', label: 'Default' },
          { value: 'muted', label: 'Muted' },
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'accent', label: 'Accent' },
        ],
      },
      { key: 'strokeWidth', label: 'Stroke Width', type: 'number' as const, min: 1, max: 4, step: 0.5 },
    ],
    mapProps: mapIconProps,
  } satisfies AtomDefinition<typeof IconPropsSchema>,

  divider: {
    type: 'divider',
    label: 'Divider',
    description: 'Horizontal or vertical separator',
    icon: Minus,
    component: DividerAtom,
    schema: DividerPropsSchema,
    defaults: DividerPropsSchema.parse({}),
    fields: [
      {
        key: 'orientation', label: 'Orientation', type: 'button-group' as const,
        options: [
          { value: 'horizontal', label: 'Horizontal' },
          { value: 'vertical', label: 'Vertical' },
        ],
      },
      {
        key: 'variant', label: 'Style', type: 'button-group' as const,
        options: [
          { value: 'solid', label: 'Solid' },
          { value: 'dashed', label: 'Dashed' },
          { value: 'dotted', label: 'Dotted' },
        ],
      },
      {
        key: 'thickness', label: 'Thickness', type: 'button-group' as const,
        options: [
          { value: 'thin', label: 'Thin' },
          { value: 'medium', label: 'Medium' },
          { value: 'thick', label: 'Thick' },
        ],
      },
      {
        key: 'color', label: 'Color', type: 'select' as const,
        options: [
          { value: 'default', label: 'Default' },
          { value: 'muted', label: 'Muted' },
          { value: 'primary', label: 'Primary' },
          { value: 'accent', label: 'Accent' },
        ],
      },
      {
        key: 'length', label: 'Length', type: 'select' as const,
        options: [
          { value: 'full', label: 'Full' },
          { value: '3/4', label: '75%' },
          { value: '1/2', label: '50%' },
          { value: '1/4', label: '25%' },
        ],
      },
      {
        key: 'spacing', label: 'Spacing', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ],
      },
    ],
    mapProps: mapDividerProps,
  } satisfies AtomDefinition<typeof DividerPropsSchema>,

  'blog-post-card': {
    type: 'blog-post-card',
    label: 'Blog Card',
    description: 'Article preview card',
    icon: Newspaper,
    component: BlogPostCardAtom,
    schema: BlogPostCardPropsSchema,
    defaults: BlogPostCardPropsSchema.parse({}),
    fields: [
      { key: 'title', label: 'Title', type: 'text' as const, placeholder: 'Post title...' },
      { key: 'excerpt', label: 'Excerpt', type: 'text' as const, placeholder: 'Short summary...' },
      { key: 'category', label: 'Category', type: 'text' as const, placeholder: 'News' },
      { key: 'date', label: 'Date', type: 'text' as const, placeholder: 'Apr 14, 2026' },
      { key: 'readTime', label: 'Read Time', type: 'text' as const, placeholder: '5 min read' },
      { key: 'author', label: 'Author', type: 'text' as const, placeholder: 'Editorial Team' },
      { key: 'href', label: 'URL', type: 'text' as const, placeholder: '/blog/post' },
      { key: 'src', label: 'Image URL', type: 'text' as const, placeholder: 'https://...' },
      { key: 'alt', label: 'Image Alt', type: 'text' as const, placeholder: 'Blog post image' },
    ],
    mapProps: mapBlogPostCardProps,
  } satisfies AtomDefinition<typeof BlogPostCardPropsSchema>,

  'blog-post-meta': {
    type: 'blog-post-meta',
    label: 'Blog Meta',
    description: 'Compact article metadata',
    icon: Rows3,
    component: BlogPostMetaAtom,
    schema: BlogPostMetaPropsSchema,
    defaults: BlogPostMetaPropsSchema.parse({}),
    fields: [
      { key: 'category', label: 'Category', type: 'text' as const, placeholder: 'News' },
      { key: 'date', label: 'Date', type: 'text' as const, placeholder: 'Apr 14, 2026' },
      { key: 'readTime', label: 'Read Time', type: 'text' as const, placeholder: '5 min read' },
      { key: 'author', label: 'Author', type: 'text' as const, placeholder: 'Editorial Team' },
    ],
    mapProps: mapBlogPostMetaProps,
  } satisfies AtomDefinition<typeof BlogPostMetaPropsSchema>,

  map: {
    type: 'map',
    label: 'Map',
    description: 'Interactive map with markers',
    icon: MapPin,
    component: MapAtom,
    schema: MapPropsSchema,
    defaults: MapPropsSchema.parse({}),
    fields: [
      { key: 'lat', label: 'Latitude', type: 'number' as const, placeholder: '40.7128', step: 0.0001 },
      { key: 'lng', label: 'Longitude', type: 'number' as const, placeholder: '-74.006', step: 0.0001 },
      { key: 'zoom', label: 'Zoom', type: 'number' as const, min: 1, max: 18, step: 1 },
      { key: 'showZoomControl', label: 'Zoom Controls', type: 'boolean' as const, description: 'Show zoom in/out buttons' },
      { key: 'scrollWheelZoom', label: 'Scroll Zoom', type: 'boolean' as const, description: 'Allow scroll to zoom' },
      {
        key: 'aspectRatio', label: 'Aspect Ratio', type: 'select' as const,
        options: [
          { value: 'auto', label: 'Auto' },
          { value: 'square', label: 'Square (1:1)' },
          { value: '16/9', label: 'Widescreen (16:9)' },
          { value: '4/3', label: 'Standard (4:3)' },
        ],
      },
      {
        key: 'rounded', label: 'Rounded', type: 'button-group' as const,
        options: [
          { value: 'none', label: 'None' },
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
          { value: 'full', label: 'Full' },
        ],
      },
    ],
    mapProps: mapMapProps,
  } satisfies AtomDefinition<typeof MapPropsSchema>,

  'text-block': {
    type: 'text-block',
    label: 'Text Block',
    description: 'Rich text with formatting, lists, and headings',
    icon: AlignLeft,
    component: TextBlockAtom,
    schema: TextBlockPropsSchema,
    defaults: TextBlockPropsSchema.parse({}),
    fields: [
      {
        key: 'align', label: 'Alignment', type: 'button-group' as const,
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    ],
    mapProps: mapTextBlockProps,
  } satisfies AtomDefinition<typeof TextBlockPropsSchema>,
} as const satisfies Record<string, AtomDefinition>;

// =============================================================================
// DERIVED TYPES
// =============================================================================

export type AtomDefinitionKey = keyof typeof ATOM_DEFINITIONS;
export type AtomDefinitionMap = typeof ATOM_DEFINITIONS;

export type AtomPropsMap = {
  [K in AtomDefinitionKey]: z.infer<(typeof ATOM_DEFINITIONS)[K]['schema']>;
};

export type AtomComponentType = {
  [K in AtomDefinitionKey]: (typeof ATOM_DEFINITIONS)[K]['component'];
};

/**
 * Get an atom definition by component type.
 * Returns undefined if the type is not found.
 */
export function getAtomDefinition(type: string): AtomDefinition | undefined {
  return ATOM_DEFINITIONS[type as AtomDefinitionKey];
}

/**
 * Validate atom props against the Zod schema for a given component type.
 * Returns the parsed (validated) props if valid, or the raw props if no schema is found.
 * Strips unknown keys and applies defaults.
 */
export function validateAtomProps(type: string, props: unknown): Record<string, unknown> {
  const definition = getAtomDefinition(type);
  if (definition) {
    return definition.schema.parse(props) as Record<string, unknown>;
  }
  return props as Record<string, unknown>;
}

/**
 * Map component props to atom-specific props using the definition's mapProps.
 * Falls back to raw props if the type is not found.
 */
export function mapPropsToAtom(
  componentType: string,
  props: ComponentPropsInput,
): Record<string, unknown> {
  const definition = getAtomDefinition(componentType);
  if (definition) {
    return definition.mapProps(props) as Record<string, unknown>;
  }
  return props;
}
