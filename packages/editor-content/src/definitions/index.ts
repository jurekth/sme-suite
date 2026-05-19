export type DefinitionAtomType =
  | 'badge'
  | 'text'
  | 'button'
  | 'cards'
  | 'testimonials'
  | 'gallery'
  | 'divider'
  | 'link'
  | 'image'
  | 'icon'
  | 'video'
  | 'logo';

export type DefinitionSectionVariantId =
  | 'hero-centered'
  | 'hero-split'
  | 'hero-split-copy'
  | 'features-cards'
  | 'gallery-grid'
  | 'gallery-featured'
  | 'media-image'
  | 'navbar-centered'
  | 'testimonials-grid'
  | 'footer-simple';

export interface DefinitionAtomSeed {
  atomType: DefinitionAtomType;
  props?: Record<string, unknown>;
}

export interface DefinitionSlot {
  name: string;
  label?: string;
  accepts: readonly DefinitionAtomType[];
  maxItems?: number;
  defaultAtoms?: readonly DefinitionAtomSeed[];
}

export interface DefinitionSectionEntry {
  label: string;
  defaultProps: Record<string, unknown>;
  baseProps?: readonly string[];
  slots: readonly DefinitionSlot[];
}

export interface DefinitionSectionNode {
  id: string;
  type: 'section';
  variantId: DefinitionSectionVariantId;
  parentId: string | null;
  slotName: string | null;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
}

export interface DefinitionAtomNode {
  id: string;
  type: 'atom';
  atomType: DefinitionAtomType;
  parentId: string | null;
  slotName: string | null;
  templateKey?: string | null;
  props: Record<string, unknown>;
}

export type DefinitionBuilderNode = DefinitionSectionNode | DefinitionAtomNode;

export const definitionAtomTypes = [
  'badge',
  'text',
  'button',
  'cards',
  'testimonials',
  'gallery',
  'divider',
  'link',
  'image',
  'icon',
  'video',
  'logo',
] as const satisfies readonly DefinitionAtomType[];

const atomDefaultProps = {
  badge: { label: 'New', variant: 'accent', size: 'md' },
  text: { content: 'Text', as: 'paragraph', size: 'Base', pretty: true },
  button: {
    label: 'Get started',
    variant: 'primary',
    size: 'md',
    disabled: false,
    linkType: 'url',
    href: '',
    openInNewTab: false,
  },
  cards: {
    columns: '3',
    gap: 'md',
    align: 'left',
    variant: 'elevated',
    items: [],
  },
  testimonials: {
    columns: '3',
    gap: 'md',
    align: 'left',
    variant: 'card',
    items: [],
  },
  gallery: {
    columns: '3',
    gap: 'md',
    variant: 'clean',
    items: [],
  },
  divider: {
    orientation: 'horizontal',
    variant: 'solid',
    thickness: 'thin',
    color: 'default',
    length: 'full',
    spacing: 'md',
  },
  link: {
    label: 'Learn more',
    linkType: 'url',
    href: '#',
    variant: 'default',
    size: 'md',
    openInNewTab: false,
  },
  image: {
    alt: 'Placeholder image',
    aspectRatio: '4/3',
    objectFit: 'cover',
    rounded: 'lg',
    width: 'full',
  },
  icon: {
    name: 'lucide:star',
    size: 'md',
    color: 'default',
    strokeWidth: 2,
  },
  video: {
    videoProvider: 'self-hosted',
    autoplay: false,
    muted: false,
    loop: false,
    showControls: true,
    aspectRatio: '16/9',
    rounded: 'lg',
  },
  logo: {
    type: 'Text',
    text: 'Studio North',
    size: 'Base',
    showMark: true,
  },
} as const satisfies Record<DefinitionAtomType, Record<string, unknown>>;

export const sectionDefinitions = {
  'hero-centered': {
    label: 'Hero',
    defaultProps: {
      fullHeight: false,
      sectionSpacingTop: 'xl',
      sectionSpacingBottom: 'xl',
    },
    baseProps: ['fullHeight', 'sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'actions', label: 'Actions', accepts: ['button', 'link'], maxItems: 3 },
    ],
  },
  'hero-split': {
    label: 'Hero Split',
    defaultProps: { fullHeight: false },
    baseProps: ['fullHeight'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'actions', label: 'Actions', accepts: ['button', 'link'], maxItems: 3 },
      { name: 'media', label: 'Media', accepts: ['image', 'video', 'gallery'], maxItems: 1 },
    ],
  },
  'hero-split-copy': {
    label: 'Hero Text Split',
    defaultProps: {
      fullHeight: false,
      sectionSpacingTop: 'xl',
      sectionSpacingBottom: 'xl',
    },
    baseProps: ['fullHeight', 'sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'heading', label: 'Heading', accepts: ['text'], maxItems: 1 },
      { name: 'actions', label: 'Actions', accepts: ['button', 'link'], maxItems: 3 },
      { name: 'body', label: 'Body', accepts: ['text'], maxItems: 1 },
    ],
  },
  'features-cards': {
    label: 'Features',
    defaultProps: {
      sectionSpacingTop: 'large',
      sectionSpacingBottom: 'large',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'cards', label: 'Cards', accepts: ['cards'], maxItems: 1 },
    ],
  },
  'gallery-grid': {
    label: 'Gallery',
    defaultProps: {
      sectionSpacingTop: 'large',
      sectionSpacingBottom: 'large',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'gallery', label: 'Gallery', accepts: ['gallery'], maxItems: 1 },
    ],
  },
  'gallery-featured': {
    label: 'Featured Gallery',
    defaultProps: {
      sectionSpacingTop: 'large',
      sectionSpacingBottom: 'large',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'gallery', label: 'Gallery', accepts: ['gallery'], maxItems: 1 },
    ],
  },
  'media-image': {
    label: 'Image',
    defaultProps: {
      sectionSpacingTop: 'large',
      sectionSpacingBottom: 'large',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'media', label: 'Image', accepts: ['image', 'gallery'], maxItems: 1 },
    ],
  },
  'navbar-centered': {
    label: 'Navbar',
    defaultProps: {},
    slots: [
      { name: 'logo', label: 'Logo', accepts: ['logo', 'text', 'image'], maxItems: 1 },
      { name: 'links', label: 'Links', accepts: ['link'], maxItems: 4 },
      { name: 'actions', label: 'Actions', accepts: ['button', 'link'], maxItems: 2 },
    ],
  },
  'testimonials-grid': {
    label: 'Testimonials',
    defaultProps: {
      sectionSpacingTop: 'large',
      sectionSpacingBottom: 'large',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'content', label: 'Content', accepts: ['text'], maxItems: 4 },
      { name: 'testimonials', label: 'Testimonials', accepts: ['testimonials'], maxItems: 1 },
    ],
  },
  'footer-simple': {
    label: 'Footer',
    defaultProps: {
      sectionSpacingTop: 'medium',
      sectionSpacingBottom: 'medium',
    },
    baseProps: ['sectionSpacingTop', 'sectionSpacingBottom'],
    slots: [
      { name: 'brand', label: 'Brand', accepts: ['logo', 'text', 'image'], maxItems: 1 },
      { name: 'description', label: 'Description', accepts: ['text'], maxItems: 2 },
      { name: 'links', label: 'Links', accepts: ['link'], maxItems: 8 },
      { name: 'legal', label: 'Legal copy', accepts: ['text'], maxItems: 1 },
      { name: 'utilityLinks', label: 'Utility links', accepts: ['link'], maxItems: 4 },
    ],
  },
} as const satisfies Record<DefinitionSectionVariantId, DefinitionSectionEntry>;

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function getDefinitionSectionEntry(
  variantId: string,
): DefinitionSectionEntry | null {
  return variantId in sectionDefinitions
    ? sectionDefinitions[variantId as DefinitionSectionVariantId]
    : null;
}

export function getDefinitionSlotDefinitions(
  variantId: DefinitionSectionVariantId,
): readonly DefinitionSlot[] {
  return sectionDefinitions[variantId].slots;
}

export function canAcceptDefinitionAtomInSlot(
  variantId: DefinitionSectionVariantId,
  slotName: string,
  atomType: DefinitionAtomType,
): boolean {
  const slot = getDefinitionSlotDefinitions(variantId).find((definition) => definition.name === slotName);
  return !!slot && slot.accepts.includes(atomType);
}

export function createDefinitionSection(
  variantId: DefinitionSectionVariantId,
  props: Record<string, unknown> = {},
): DefinitionSectionNode {
  const entry = sectionDefinitions[variantId];
  const sectionId = createId(variantId);

  return {
    id: sectionId,
    type: 'section',
    parentId: null,
    slotName: null,
    variantId,
    props: {
      ...entry.defaultProps,
      ...props,
    },
    slots: Object.fromEntries(entry.slots.map((slot) => [slot.name, []])),
  };
}

export function createDefinitionAtom(
  atomType: DefinitionAtomType,
  options: {
    parentId?: string | null;
    slotName?: string | null;
    props?: Record<string, unknown>;
  } = {},
): DefinitionAtomNode {
  return {
    id: createId(atomType),
    type: 'atom',
    atomType,
    parentId: options.parentId ?? null,
    slotName: options.slotName ?? null,
    templateKey: null,
    props: {
      ...atomDefaultProps[atomType],
      ...options.props,
    },
  };
}

export function createDefinitionCardsItem(
  values: {
    eyebrow?: { content: string };
    title: { content: string };
    body: { content: string };
    cta?: { label: string; href: string };
  },
  id: string,
) {
  return {
    id,
    values: {
      image: { alt: '' },
      eyebrow: values.eyebrow ?? { content: 'Service' },
      title: values.title,
      body: values.body,
      cta: values.cta ?? { label: 'Learn more', href: '#' },
    },
  };
}

export function createDefinitionTestimonialsItem(
  values: {
    quote: { content: string };
    author: { content: string };
    role: { content: string };
  },
  id: string,
) {
  return {
    id,
    values: {
      quote: values.quote,
      avatar: { alt: '' },
      author: values.author,
      role: values.role,
    },
  };
}

export function createDefinitionGalleryItem(
  values: {
    mediaId?: string;
    mediaUrl?: string;
    alt?: string;
    caption?: { content: string };
  },
  id: string,
) {
  return {
    id,
    values: {
      image: {
        mediaId: values.mediaId,
        mediaUrl: values.mediaUrl,
        alt: values.alt ?? 'Gallery image',
      },
      caption: values.caption ?? { content: 'Project detail' },
    },
  };
}
