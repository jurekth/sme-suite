import type { SectionImageValue } from '../../rendering/section-fields';
import type { SectionSpacingPreset } from '../shared';

export interface MediaImageContent {
  media?: SectionImageValue | null;
}

export interface MediaImageSettings {}

export interface MediaImageSectionOwnedProps {
  content: MediaImageContent;
  settings: MediaImageSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export type MediaImageSectionOwnedPropsInput = {
  content?: Partial<MediaImageContent>;
  settings?: Partial<MediaImageSettings>;
  sectionSpacingTop?: SectionSpacingPreset;
  sectionSpacingBottom?: SectionSpacingPreset;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function normalizeMediaImageValue(
  value: unknown,
): SectionImageValue | null | undefined {
  if (value === null) return null;
  if (!isRecord(value)) return undefined;

  const objectFit = stringValue((value as Record<string, unknown>).objectFit);

  return {
    mediaId: stringValue(value.mediaId),
    mediaUrl: stringValue(value.mediaUrl),
    alt: stringValue(value.alt) ?? '',
    caption: stringValue(value.caption),
    fit: objectFit === 'contain' ? 'contain' : objectFit === 'cover' ? 'cover' : undefined,
  };
}

export function normalizeMediaImageContent(
  input?: Partial<MediaImageContent>,
): MediaImageContent {
  return {
    media: input?.media === undefined ? null : normalizeMediaImageValue(input.media),
  };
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

function legacyMediaFromSlot(
  nodes: Record<string, LegacyNode>,
  slots: Record<string, string[]>,
): SectionImageValue | null | undefined {
  const image = slotAtoms(nodes, slots, 'media').find((atom) => atom.atomType === 'image');

  if (!image) return undefined;

  return {
    mediaId: stringValue(image.props?.mediaId),
    mediaUrl: stringValue(image.props?.mediaUrl),
    alt: stringValue(image.props?.alt) ?? 'Media image',
    caption: stringValue(image.props?.caption),
  };
}

export function deriveMediaImageOwnedPropsFromLegacySlots({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes: Record<string, LegacyNode>;
}): MediaImageSectionOwnedProps {
  const media = legacyMediaFromSlot(nodes, slots);
  const rawContent = isRecord(props.content) ? (props.content as Partial<MediaImageContent>) : undefined;

  return {
    content: normalizeMediaImageContent({
      media: rawContent?.media === undefined ? media : rawContent.media,
    }),
    settings: {},
    sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? 'large',
    sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? 'large',
  };
}

export function resolveMediaImageOwnedProps(
  input?: MediaImageSectionOwnedPropsInput,
): MediaImageSectionOwnedProps {
  return {
    content: normalizeMediaImageContent(input?.content),
    settings: {},
    sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
    sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
  };
}

export function resolveMediaImageOwnedPropsForRender({
  props,
  slots,
  nodes,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots: Record<string, string[]>;
  nodes?: Record<string, LegacyNode>;
}): MediaImageSectionOwnedProps {
  if (nodes) {
    const legacyProps = deriveMediaImageOwnedPropsFromLegacySlots({
      variantId: 'media-image',
      props,
      slots,
      nodes,
    });
    const rawContent = isRecord(props.content) ? (props.content as Partial<MediaImageContent>) : undefined;

    return {
      content: normalizeMediaImageContent(rawContent ?? legacyProps.content),
      settings: legacyProps.settings,
      sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? legacyProps.sectionSpacingTop,
      sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? legacyProps.sectionSpacingBottom,
    };
  }

  return resolveMediaImageOwnedProps(props as MediaImageSectionOwnedPropsInput);
}