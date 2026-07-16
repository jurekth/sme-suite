import type { SectionImageArrayItem } from '../../rendering/section-fields';
import type { SectionSpacingPreset } from '../shared';

export interface GalleryGridContent {
  images: SectionImageArrayItem[];
}

export interface GalleryGridSettings {}

export interface GalleryGridSectionOwnedProps {
  content: GalleryGridContent;
  settings: GalleryGridSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export type GalleryGridSectionOwnedPropsInput = {
  content?: Partial<GalleryGridContent>;
  settings?: Partial<GalleryGridSettings>;
  sectionSpacingTop?: SectionSpacingPreset;
  sectionSpacingBottom?: SectionSpacingPreset;
};

export interface GallerySliderContent {
  images: SectionImageArrayItem[];
}

export interface GallerySliderSettings {}

export interface GallerySliderSectionOwnedProps {
  content: GallerySliderContent;
  settings: GallerySliderSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export type GallerySliderSectionOwnedPropsInput = {
  content?: Partial<GallerySliderContent>;
  settings?: Partial<GallerySliderSettings>;
  sectionSpacingTop?: SectionSpacingPreset;
  sectionSpacingBottom?: SectionSpacingPreset;
};

const DEFAULT_GALLERY_GRID_IMAGES: SectionImageArrayItem[] = [
  { id: 'img-1', alt: 'Gallery image 1' },
  { id: 'img-2', alt: 'Gallery image 2' },
  { id: 'img-3', alt: 'Gallery image 3' },
  { id: 'img-4', alt: 'Gallery image 4' },
  { id: 'img-5', alt: 'Gallery image 5' },
  { id: 'img-6', alt: 'Gallery image 6' },
];

const DEFAULT_GALLERY_SLIDER_IMAGES: SectionImageArrayItem[] = [
  { id: 'img-1', alt: 'Gallery slide 1' },
  { id: 'img-2', alt: 'Gallery slide 2' },
  { id: 'img-3', alt: 'Gallery slide 3' },
  { id: 'img-4', alt: 'Gallery slide 4' },
];

const DEFAULT_GRID: GalleryGridContent = { images: DEFAULT_GALLERY_GRID_IMAGES };
const DEFAULT_SLIDER: GallerySliderContent = { images: DEFAULT_GALLERY_SLIDER_IMAGES };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function normalizeImageArray(
  items: unknown,
  defaults: SectionImageArrayItem[],
): SectionImageArrayItem[] {
  if (!Array.isArray(items)) {
    return defaults;
  }

  return items.map((item, index) => {
    if (!isRecord(item)) {
      return defaults[index] ?? { id: `img-${index + 1}`, alt: '' };
    }

    return {
      id: typeof item.id === 'string' ? item.id : `img-${index + 1}`,
      mediaId: typeof item.mediaId === 'string' ? item.mediaId : undefined,
      mediaUrl: typeof item.mediaUrl === 'string' ? item.mediaUrl : undefined,
      alt: typeof item.alt === 'string' ? item.alt : '',
      caption: typeof item.caption === 'string' ? item.caption : undefined,
      fit: item.fit === 'cover' || item.fit === 'contain' ? item.fit : undefined,
      focalPoint:
        isRecord(item.focalPoint) && typeof item.focalPoint.x === 'number' && typeof item.focalPoint.y === 'number'
          ? { x: item.focalPoint.x, y: item.focalPoint.y }
          : undefined,
    } satisfies SectionImageArrayItem;
  });
}

export function normalizeGalleryGridContent(
  input?: Partial<GalleryGridContent>,
): GalleryGridContent {
  const images = normalizeImageArray(input?.images, DEFAULT_GRID.images);

  return { images };
}

export function normalizeGallerySliderContent(
  input?: Partial<GallerySliderContent>,
): GallerySliderContent {
  const images = normalizeImageArray(input?.images, DEFAULT_SLIDER.images);

  return { images };
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

type LegacyNode = {
  type?: string;
  atomType?: string;
  props?: Record<string, unknown>;
};

function slotAtoms(
  nodes: Record<string, LegacyNode>,
  slots: Record<string, string[]>,
  slotName: string,
): LegacyNode[] {
  return (slots[slotName] ?? [])
    .map((nodeId) => {
      const node = nodes[nodeId];
      return node?.type === 'atom' ? node : null;
    })
    .filter((node): node is LegacyNode => node !== null);
}

function legacyImageFromAtom(atom: LegacyNode, index: number): SectionImageArrayItem {
  const objectFit = stringValue(atom.props?.objectFit);

  return {
    id: `img-${index + 1}`,
    mediaId: stringValue(atom.props?.mediaId),
    mediaUrl: stringValue(atom.props?.mediaUrl),
    alt: stringValue(atom.props?.alt) ?? '',
    caption: stringValue(atom.props?.caption),
    fit: objectFit === 'contain' ? 'contain' : objectFit === 'cover' ? 'cover' : undefined,
  };
}

export function deriveGalleryGridOwnedPropsFromLegacySlots({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes: Record<string, LegacyNode>;
}): GalleryGridSectionOwnedProps {
  const imageAtoms = slotAtoms(nodes, slots, 'images');
  const images = imageAtoms.length > 0
    ? imageAtoms.map((atom, i) => legacyImageFromAtom(atom, i))
    : DEFAULT_GRID.images;
  const rawContent = isRecord(props.content) ? (props.content as Partial<GalleryGridContent>) : undefined;

  return {
    content: normalizeGalleryGridContent({
      images: rawContent?.images ?? images,
    }),
    settings: {},
    sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? 'large',
    sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? 'large',
  };
}

export function deriveGallerySliderOwnedPropsFromLegacySlots({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes: Record<string, LegacyNode>;
}): GallerySliderSectionOwnedProps {
  const imageAtoms = slotAtoms(nodes, slots, 'images');
  const images = imageAtoms.length > 0
    ? imageAtoms.map((atom, i) => legacyImageFromAtom(atom, i))
    : DEFAULT_SLIDER.images;
  const rawContent = isRecord(props.content) ? (props.content as Partial<GallerySliderContent>) : undefined;

  return {
    content: normalizeGallerySliderContent({
      images: rawContent?.images ?? images,
    }),
    settings: {},
    sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? 'small',
    sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? 'small',
  };
}

export function resolveGalleryGridOwnedProps(
  input?: GalleryGridSectionOwnedPropsInput,
): GalleryGridSectionOwnedProps {
  return {
    content: normalizeGalleryGridContent(input?.content),
    settings: {},
    sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
    sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
  };
}

export function resolveGallerySliderOwnedProps(
  input?: GallerySliderSectionOwnedPropsInput,
): GallerySliderSectionOwnedProps {
  return {
    content: normalizeGallerySliderContent(input?.content),
    settings: {},
    sectionSpacingTop: input?.sectionSpacingTop ?? 'small',
    sectionSpacingBottom: input?.sectionSpacingBottom ?? 'small',
  };
}

export function resolveGalleryGridOwnedPropsForRender({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes?: Record<string, LegacyNode>;
}): GalleryGridSectionOwnedProps {
  if (nodes) {
    const legacyProps = deriveGalleryGridOwnedPropsFromLegacySlots({
      variantId: 'gallery-grid',
      props,
      slots,
      nodes,
    });
    const rawContent = isRecord(props.content)
      ? (props.content as Partial<GalleryGridContent>)
      : undefined;

    return {
      content: normalizeGalleryGridContent(rawContent?.images ? rawContent : legacyProps.content),
      settings: legacyProps.settings,
      sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? legacyProps.sectionSpacingTop,
      sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? legacyProps.sectionSpacingBottom,
    };
  }

  return resolveGalleryGridOwnedProps(props as GalleryGridSectionOwnedPropsInput);
}

export function resolveGallerySliderOwnedPropsForRender({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes?: Record<string, LegacyNode>;
}): GallerySliderSectionOwnedProps {
  if (nodes) {
    const legacyProps = deriveGallerySliderOwnedPropsFromLegacySlots({
      variantId: 'gallery-slider',
      props,
      slots,
      nodes,
    });
    const rawContent = isRecord(props.content)
      ? (props.content as Partial<GallerySliderContent>)
      : undefined;

    return {
      content: normalizeGallerySliderContent(rawContent?.images ? rawContent : legacyProps.content),
      settings: legacyProps.settings,
      sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? legacyProps.sectionSpacingTop,
      sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? legacyProps.sectionSpacingBottom,
    };
  }

  return resolveGallerySliderOwnedProps(props as GallerySliderSectionOwnedPropsInput);
}