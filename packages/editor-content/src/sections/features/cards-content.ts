import {
  createRepeatableItem,
  defineRepeatableFields,
  imageRepeatableField,
  linkRepeatableField,
  mergeRepeatableFields,
  normalizeRepeatableItems,
  textRepeatableField,
  type RepeatableField,
  type RepeatableFieldTarget,
  type RepeatableFieldsInput,
  type RepeatableImageField,
  type RepeatableImageValue,
  type RepeatableItem,
  type RepeatableItemValues,
  type RepeatableItemsInput,
  type RepeatableLinkField,
  type RepeatableLinkValue,
  type RepeatableRuntimeProps,
  type RepeatableTextField,
  type RepeatableTextValue,
} from '../../atoms/repeatable';
import type {
  CardsAlign,
  CardsAtomColumnCount,
  CardsGap,
  CardsVariant,
} from '../../atoms/options';
import type { SectionSpacingPreset } from '../shared';

export type { CardsAlign, CardsAtomColumnCount, CardsGap, CardsVariant };

const CARD_FIELD_IDS = ['image', 'eyebrow', 'title', 'body', 'cta'] as const;

export type CardsAtomFieldId = (typeof CARD_FIELD_IDS)[number];

export const DEFAULT_CARDS_ATOM_FIELDS = defineRepeatableFields({
  image: imageRepeatableField({
    label: 'Image',
    enabled: false,
    sharedProps: {
      aspectRatio: '4/3',
      objectFit: 'cover',
      rounded: 'lg',
      width: 'full',
    },
    defaultValue: {
      alt: '',
    },
  }),
  eyebrow: textRepeatableField({
    label: 'Eyebrow',
    enabled: true,
    sharedProps: {
      as: 'eyebrow',
      size: 'Base',
    },
    defaultValue: {
      content: 'New Card',
    },
  }),
  title: textRepeatableField({
    label: 'Title',
    enabled: true,
    sharedProps: {
      as: 'heading',
      size: 'lg',
      pretty: true,
    },
    defaultValue: {
      content: 'Card title',
    },
  }),
  body: textRepeatableField({
    label: 'Body',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'Base',
      pretty: true,
    },
    defaultValue: {
      content: 'Explain the value of this card.',
    },
  }),
  cta: linkRepeatableField({
    label: 'CTA',
    enabled: true,
    sharedProps: {
      variant: 'default',
      size: 'md',
    },
    defaultValue: {
      label: 'Learn more',
      href: '#',
    },
  }),
} satisfies Record<CardsAtomFieldId, RepeatableField>);

export type CardsAtomFieldDefinitions = typeof DEFAULT_CARDS_ATOM_FIELDS;
export type CardsAtomFields = RepeatableFieldsInput<CardsAtomFieldDefinitions>;
export type NormalizedCardsAtomFields = CardsAtomFieldDefinitions;
export type CardsAtomField = CardsAtomFieldDefinitions[CardsAtomFieldId];
export type CardsAtomFieldTarget = RepeatableFieldTarget<CardsAtomFieldId>;
export type CardsAtomItemValues = RepeatableItemValues<CardsAtomFieldDefinitions>;
export type CardsAtomStructuredItem = RepeatableItem<CardsAtomFieldDefinitions>;
export type CardsAtomItem = CardsAtomStructuredItem;
export type CardsAtomItemsInput = RepeatableItemsInput<CardsAtomFieldDefinitions>;
export type CardsAtomRuntimeProps = RepeatableRuntimeProps<CardsAtomFieldDefinitions>;
export type CardsTextField = RepeatableTextField;
export type CardsImageField = RepeatableImageField;
export type CardsLinkField = RepeatableLinkField;
export type CardsTextValue = RepeatableTextValue;
export type CardsImageValue = RepeatableImageValue;
export type CardsLinkValue = RepeatableLinkValue;

export interface CardsAtomProps {
  fields?: CardsAtomFields;
  items: CardsAtomItemsInput;
  columns?: CardsAtomColumnCount;
  gap?: CardsGap;
  align?: CardsAlign;
  variant?: CardsVariant;
  className?: string;
}

export type NormalizedCardsAtomProps = Omit<CardsAtomProps, 'fields' | 'items'> & {
  fields: NormalizedCardsAtomFields;
  items: CardsAtomStructuredItem[];
};

export function createDefaultCardsAtomFields(): NormalizedCardsAtomFields {
  return mergeCardsAtomFields();
}

export function mergeCardsAtomFields(fields?: CardsAtomFields): NormalizedCardsAtomFields {
  return mergeRepeatableFields(DEFAULT_CARDS_ATOM_FIELDS, fields);
}

export function createCardsAtomItem(
  values: Partial<CardsAtomItemValues> = {},
  id?: string,
): CardsAtomStructuredItem {
  return createRepeatableItem(mergeCardsAtomFields(), values, {
    id,
    idPrefix: 'card',
  });
}

export function normalizeCardsAtomProps(props: CardsAtomProps): NormalizedCardsAtomProps {
  const fields = mergeCardsAtomFields(props.fields);

  return {
    ...props,
    fields,
    items: normalizeRepeatableItems(fields, props.items ?? []),
  };
}

export interface FeaturesCardsContent {
  items: CardsAtomItemsInput;
  fields?: CardsAtomFields;
  columns?: CardsAtomColumnCount;
  gap?: CardsGap;
  align?: CardsAlign;
  variant?: CardsVariant;
}

export interface FeaturesCardsSettings {}

export interface NormalizedFeaturesCardsContent {
  items: CardsAtomStructuredItem[];
  fields: NormalizedCardsAtomFields;
  columns: CardsAtomColumnCount;
  gap: CardsGap;
  align: CardsAlign;
  variant: CardsVariant;
}

export type FeaturesCardsSectionOwnedProps = {
  content: NormalizedFeaturesCardsContent;
  settings: FeaturesCardsSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
};

export type FeaturesCardsSectionOwnedPropsInput = {
  content?: Partial<FeaturesCardsContent>;
  settings?: Partial<FeaturesCardsSettings>;
  sectionSpacingTop?: SectionSpacingPreset;
  sectionSpacingBottom?: SectionSpacingPreset;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

const DEFAULT_CARDS: CardsAtomStructuredItem[] = [
  createCardsAtomItem(
    {
      eyebrow: { content: 'Fast setup' },
      title: { content: 'Launch pages that already feel production-ready' },
      body: {
        content:
          'Start from opinionated building blocks so you spend time refining the offer instead of assembling basic layout pieces.',
      },
      cta: { label: 'Explore', href: '#' },
    },
    'card-1',
  ),
  createCardsAtomItem(
    {
      eyebrow: { content: 'Clear structure' },
      title: { content: 'Keep complex offers understandable at a glance' },
      body: {
        content:
          'Use grouped cards to explain services, deliverables, or workflows in a way that stays easy to scan on any screen size.',
      },
      cta: { label: 'View details', href: '#' },
    },
    'card-2',
  ),
  createCardsAtomItem(
    {
      eyebrow: { content: 'Stronger conversion' },
      title: { content: 'Give each feature a clear next step' },
      body: {
        content:
          'Pair a strong headline with supporting copy and an optional CTA so feature grids can carry real commercial weight.',
      },
      cta: { label: 'See how', href: '#' },
    },
    'card-3',
  ),
];

export interface NormalizedFeaturesCardsContent {
  items: CardsAtomStructuredItem[];
  fields: NormalizedCardsAtomFields;
  columns: CardsAtomColumnCount;
  gap: CardsGap;
  align: CardsAlign;
  variant: CardsVariant;
}

export function normalizeFeaturesCardsContent(
  input?: Partial<FeaturesCardsContent>,
): NormalizedFeaturesCardsContent {
  const raw = isRecord(input) ? (input as Partial<FeaturesCardsContent>) : undefined;
  const fields = mergeCardsAtomFields(raw?.fields);
  const items = normalizeRepeatableItems(
    fields,
    Array.isArray(raw?.items) ? (raw!.items as CardsAtomItemsInput) : DEFAULT_CARDS,
  );

  return {
    items,
    fields,
    columns: raw?.columns ?? '3',
    gap: raw?.gap ?? 'md',
    align: raw?.align ?? 'left',
    variant: raw?.variant ?? 'elevated',
  };
}

export function resolveFeaturesCardsOwnedProps(
  input?: FeaturesCardsSectionOwnedPropsInput,
): FeaturesCardsSectionOwnedProps {
  return {
    content: normalizeFeaturesCardsContent(input?.content),
    settings: {},
    sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
    sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
  };
}

export function resolveFeaturesCardsOwnedPropsForRender({
  props,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots?: Record<string, string[]>;
  nodes?: Record<string, unknown>;
}): FeaturesCardsSectionOwnedProps {
  const rawContent = isRecord(props.content)
    ? (props.content as Partial<FeaturesCardsContent>)
    : undefined;
  const rawSettings = isRecord(props.settings)
    ? (props.settings as Partial<FeaturesCardsSettings>)
    : undefined;

  return {
    content: normalizeFeaturesCardsContent(rawContent),
    settings: rawSettings ?? {},
    sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? 'large',
    sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? 'large',
  };
}