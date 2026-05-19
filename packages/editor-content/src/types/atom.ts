import type { ComponentType } from 'react';
import {
  BadgeAtom,
  type BadgeAtomProps,
} from '../atoms/BadgeAtom';
import {
  ButtonAtom,
  type ButtonAtomProps,
} from '../atoms/ButtonAtom';
import {
  CardsAtom,
  createCardsAtomItem,
  createDefaultCardsAtomFields,
  type CardsAtomProps,
} from '../atoms/CardsAtom';
import {
  TestimonialsAtom,
  createTestimonialsAtomItem,
  createDefaultTestimonialsAtomFields,
  type TestimonialsAtomProps,
} from '../atoms/TestimonialsAtom';
import {
  GalleryAtom,
  createDefaultGalleryAtomFields,
  createGalleryAtomItem,
  type GalleryAtomProps,
} from '../atoms/GalleryAtom';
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
  TextAtom,
  type TextAtomProps,
} from '../atoms/TextAtom';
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
      linkType: 'url',
      href: '',
      openInNewTab: false,
    },
    label: 'Button',
  }),
  cards: defineAtomEntry<CardsAtomProps>({
    component: CardsAtom,
    defaultProps: {
      fields: createDefaultCardsAtomFields(),
      columns: '3',
      gap: 'md',
      align: 'left',
      variant: 'elevated',
      items: [
        createCardsAtomItem({
          eyebrow: { content: 'Planning' },
          title: { content: 'Start from the pages customers actually need' },
          body: { content: 'Focus on clarity first so people can understand the offer and take the next step without friction.' },
          cta: { label: 'Learn more', href: '#' },
        }, 'card-1'),
        createCardsAtomItem({
          eyebrow: { content: 'Messaging' },
          title: { content: 'Use direct language instead of generic marketing copy' },
          body: { content: 'Specific benefits and strong proof points help smaller teams look more credible immediately.' },
          cta: { label: 'See example', href: '#' },
        }, 'card-2'),
        createCardsAtomItem({
          eyebrow: { content: 'Conversion' },
          title: { content: 'Give every card a clear reason to click' },
          body: { content: 'A simple supporting sentence and clear CTA make card grids useful instead of decorative.' },
          cta: { label: 'Explore', href: '#' },
        }, 'card-3'),
      ],
    },
    label: 'Cards',
  }),
  testimonials: defineAtomEntry<TestimonialsAtomProps>({
    component: TestimonialsAtom,
    defaultProps: {
      fields: createDefaultTestimonialsAtomFields(),
      columns: '3',
      gap: 'md',
      align: 'left',
      variant: 'card',
      items: [
        createTestimonialsAtomItem({
          quote: {
            content:
              'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
          },
          author: { content: 'Leah Warren' },
          role: { content: 'Founder, Warren Studio' },
        }, 'testimonial-1'),
        createTestimonialsAtomItem({
          quote: {
            content:
              'It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier.',
          },
          author: { content: 'Daniel Kim' },
          role: { content: 'Owner, Northline Build Co.' },
        }, 'testimonial-2'),
        createTestimonialsAtomItem({
          quote: {
            content:
              'The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics.',
          },
          author: { content: 'Mina Patel' },
          role: { content: 'Director, Elm Street Wellness' },
        }, 'testimonial-3'),
      ],
    },
    label: 'Testimonials',
  }),
  gallery: defineAtomEntry<GalleryAtomProps>({
    component: GalleryAtom,
    defaultProps: {
      fields: createDefaultGalleryAtomFields(),
      columns: '3',
      gap: 'md',
      variant: 'clean',
      items: [
        createGalleryAtomItem({
          image: { alt: 'Gallery image 1' },
          caption: { content: 'Before and after detail' },
        }, 'gallery-1'),
        createGalleryAtomItem({
          image: { alt: 'Gallery image 2' },
          caption: { content: 'Customer-facing work sample' },
        }, 'gallery-2'),
        createGalleryAtomItem({
          image: { alt: 'Gallery image 3' },
          caption: { content: 'Finished project highlight' },
        }, 'gallery-3'),
      ],
    },
    label: 'Gallery',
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
      linkType: 'url',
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
      showMark: true,
    },
    label: 'Logo',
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
  return `${atomType}-${crypto.randomUUID()}`;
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
