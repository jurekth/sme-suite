import type { ComponentType } from 'react';
import {
  BadgeAtom,
  type BadgeAtomProps,
} from '../atoms/BadgeAtom';
import {
  BlogPostCardAtom,
  type BlogPostCardAtomProps,
} from '../atoms/BlogPostCardAtom';
import {
  BlogPostMetaAtom,
  type BlogPostMetaAtomProps,
} from '../atoms/BlogPostMetaAtom';
import {
  ButtonAtom,
  type ButtonAtomProps,
} from '../atoms/ButtonAtom';
import {
  CardsAtom,
  type CardsAtomProps,
} from '../atoms/CardsAtom';
import {
  DividerAtom,
  type DividerAtomProps,
} from '../atoms/DividerAtom';
import {
  ImageAtom,
  type ImageAtomProps,
} from '../atoms/ImageAtom';
import {
  IconAtom,
  type IconAtomProps,
} from '../atoms/IconAtom';
import {
  LinkAtom,
  type LinkAtomProps,
} from '../atoms/LinkAtom';
import {
  LogoAtom,
  type LogoAtomProps,
} from '../atoms/LogoAtom';
import {
  MapAtom,
  type MapAtomProps,
} from '../atoms/MapAtom';
import {
  TextAtom,
  type TextAtomProps,
} from '../atoms/TextAtom';
import {
  TextBlockAtom,
  type TextBlockAtomProps,
} from '../atoms/TextBlockAtom';
import {
  VideoAtom,
  type VideoAtomProps,
} from '../atoms/VideoAtom';
import { DEFAULT_ICON_NAME } from '../atoms/iconify';

export type AtomEntry<TProps extends object> = {
  component: ComponentType<TProps>;
  defaultProps: TProps;
  label: string;
};

function defineAtomEntry<TProps extends object>(entry: AtomEntry<TProps>) {
  return entry;
}

export const atomRegistry = {
  badge: defineAtomEntry<BadgeAtomProps>({
    component: BadgeAtom,
    defaultProps: {
      label: 'New',
      variant: 'accent',
      size: 'md',
    },
    label: 'Badge',
  }),
  'blog-post-card': defineAtomEntry<BlogPostCardAtomProps>({
    component: BlogPostCardAtom,
    defaultProps: {
      title: 'A practical guide to improving your website conversion rate',
      excerpt: 'A clear structure and stronger messaging can make the first impression do more of the sales work.',
      category: 'Insights',
      date: 'Apr 24, 2026',
      readTime: '5 min read',
      author: 'Studio North',
      href: '#',
    },
    label: 'Blog Post Card',
  }),
  'blog-post-meta': defineAtomEntry<BlogPostMetaAtomProps>({
    component: BlogPostMetaAtom,
    defaultProps: {
      category: 'Insights',
      date: 'Apr 24, 2026',
      readTime: '5 min read',
      author: 'Studio North',
    },
    label: 'Blog Post Meta',
  }),
  text: defineAtomEntry<TextAtomProps>({
    component: TextAtom,
    defaultProps: {
      content: 'Text',
      as: 'paragraph',
      size: 'Base',
      pretty: true,
    },
    label: 'Text',
  }),
  button: defineAtomEntry<ButtonAtomProps>({
    component: ButtonAtom,
    defaultProps: {
      label: 'Get started',
      variant: 'primary',
      size: 'md',
      disabled: false,
    },
    label: 'Button',
  }),
  cards: defineAtomEntry<CardsAtomProps>({
    component: CardsAtom,
    defaultProps: {
      columns: '3',
      gap: 'md',
      align: 'left',
      variant: 'elevated',
      items: [
        {
          eyebrow: 'Planning',
          title: 'Start from the pages customers actually need',
          body: 'Focus on clarity first so people can understand the offer and take the next step without friction.',
          ctaLabel: 'Learn more',
          href: '#',
        },
        {
          eyebrow: 'Messaging',
          title: 'Use direct language instead of generic marketing copy',
          body: 'Specific benefits and strong proof points help smaller teams look more credible immediately.',
          ctaLabel: 'See example',
          href: '#',
        },
        {
          eyebrow: 'Conversion',
          title: 'Give every card a clear reason to click',
          body: 'A simple supporting sentence and clear CTA make card grids useful instead of decorative.',
          ctaLabel: 'Explore',
          href: '#',
        },
      ],
    },
    label: 'Cards',
  }),
  divider: defineAtomEntry<DividerAtomProps>({
    component: DividerAtom,
    defaultProps: {
      orientation: 'horizontal',
      variant: 'solid',
      thickness: 'thin',
      color: 'default',
      length: 'full',
      spacing: 'md',
    },
    label: 'Divider',
  }),
  link: defineAtomEntry<LinkAtomProps>({
    component: LinkAtom,
    defaultProps: {
      label: 'Learn more',
      href: '#',
      variant: 'default',
      size: 'md',
      openInNewTab: false,
    },
    label: 'Link',
  }),
  image: defineAtomEntry<ImageAtomProps>({
    component: ImageAtom,
    defaultProps: {
      alt: 'Placeholder image',
      aspectRatio: '4/3',
      objectFit: 'cover',
      rounded: 'lg',
      width: 'full',
    },
    label: 'Image',
  }),
  icon: defineAtomEntry<IconAtomProps>({
    component: IconAtom,
    defaultProps: {
      name: DEFAULT_ICON_NAME,
      size: 'md',
      color: 'default',
      strokeWidth: 2,
    },
    label: 'Icon',
  }),
  map: defineAtomEntry<MapAtomProps>({
    component: MapAtom,
    defaultProps: {
      lat: 40.7128,
      lng: -74.006,
      zoom: 14,
      markers: [],
      showZoomControl: true,
      scrollWheelZoom: true,
      aspectRatio: '16/9',
      rounded: 'lg',
    },
    label: 'Map',
  }),
  video: defineAtomEntry<VideoAtomProps>({
    component: VideoAtom,
    defaultProps: {
      videoProvider: 'self-hosted',
      autoplay: false,
      muted: false,
      loop: false,
      showControls: true,
      aspectRatio: '16/9',
      rounded: 'lg',
    },
    label: 'Video',
  }),
  logo: defineAtomEntry<LogoAtomProps>({
    component: LogoAtom,
    defaultProps: {
      type: 'Text',
      text: 'Studio North',
      size: 'Base',
    },
    label: 'Logo',
  }),
  'text-block': defineAtomEntry<TextBlockAtomProps>({
    component: TextBlockAtom,
    defaultProps: {
      content: '',
      align: 'left',
    },
    label: 'Text Block',
  }),
} as const;

type AtomRegistry = typeof atomRegistry;

export type AtomType = keyof AtomRegistry;

type PropsOfEntry<TEntry> =
  TEntry extends AtomEntry<infer TProps> ? TProps : never;

export type AtomPropsMap = {
  [T in AtomType]: PropsOfEntry<AtomRegistry[T]>;
};

export type AtomPropsOf<T extends AtomType> = AtomPropsMap[T];
export type AtomProps = AtomPropsMap[AtomType];
type DistributivePartial<T> = T extends object ? Partial<T> : never;
export type AtomPropsInputOf<T extends AtomType> = DistributivePartial<AtomPropsOf<T>>;

export type AtomDraft<T extends AtomType = AtomType> = {
  id: string;
  type: 'atom';
  atomType: T;
  parentId: string | null;
  slotName: string | null;
  templateKey?: string | null;
  props: AtomPropsOf<T>;
};

export type AtomSeed<T extends AtomType = AtomType> =
  T extends AtomType
    ? {
        atomType: T;
        props?: AtomPropsInputOf<T>;
      }
    : never;

function generateAtomId(atomType: AtomType) {
  return `${atomType}-${Math.random().toString(36).substring(2, 9)}`;
}

export function createAtom<T extends AtomType>(
  atomType: T,
  options?: {
    id?: string;
    parentId?: string | null;
    slotName?: string | null;
    props?: AtomPropsInputOf<T>;
    templateKey?: string | null;
  },
): AtomDraft<T> {
  const entry = atomRegistry[atomType];

  return {
    id: options?.id ?? generateAtomId(atomType),
    type: 'atom',
    atomType,
    parentId: options?.parentId ?? null,
    slotName: options?.slotName ?? null,
    templateKey: options?.templateKey ?? null,
    props: {
      ...entry.defaultProps,
      ...options?.props,
    } as AtomPropsOf<T>,
  };
}

export function getAtomEntry<T extends AtomType>(atomType: T) {
  return atomRegistry[atomType];
}
