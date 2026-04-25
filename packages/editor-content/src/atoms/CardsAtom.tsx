import React from 'react';

import { cn } from '../utils/cn';
import {
  createRepeatableItem,
  defineRepeatableFields,
  imageRepeatableField,
  linkRepeatableField,
  mergeRepeatableFields,
  normalizeRepeatableItems,
  renderRepeatableField,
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
} from './repeatable';
import type {
  CardsAlign,
  CardsAtomColumnCount,
  CardsGap,
  CardsVariant,
} from './options';

export interface LegacyCardsAtomItem {
  eyebrow?: string;
  title: string;
  body?: string;
  href?: string;
  ctaLabel?: string;
}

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
export type CardsAtomItemsInput = RepeatableItemsInput<CardsAtomFieldDefinitions, LegacyCardsAtomItem>;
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
  /** @deprecated Use `columns` instead. */
  mobileColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  tabletColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  desktopColumns?: CardsAtomColumnCount;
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

function legacyCardToStructured(
  item: LegacyCardsAtomItem,
  index: number,
  fields: NormalizedCardsAtomFields,
): CardsAtomStructuredItem {
  return createRepeatableItem(
    fields,
    {
      eyebrow: item.eyebrow ? { content: item.eyebrow } : undefined,
      title: { content: item.title },
      body: item.body ? { content: item.body } : undefined,
      cta:
        item.href || item.ctaLabel
          ? {
              label: item.ctaLabel ?? 'Learn more',
              href: item.href ?? '#',
            }
          : undefined,
    },
    {
      id: `card-${index + 1}`,
    },
  );
}

export function normalizeCardsAtomProps(props: CardsAtomProps): NormalizedCardsAtomProps {
  const fields = mergeCardsAtomFields(props.fields);

  return {
    ...props,
    fields,
    items: normalizeRepeatableItems(fields, props.items ?? [], legacyCardToStructured),
  };
}

const SINGLE_PROP_GRID_CLASSES = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} satisfies Record<CardsAtomColumnCount, string>;

const BASE_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-2',
  '3': 'grid-cols-3',
  '4': 'grid-cols-4',
};

const TABLET_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'md:grid-cols-1',
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-3',
  '4': 'md:grid-cols-4',
};

const DESKTOP_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'lg:grid-cols-1',
  '2': 'lg:grid-cols-2',
  '3': 'lg:grid-cols-3',
  '4': 'lg:grid-cols-4',
};

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} satisfies Record<CardsGap, string>;

const ALIGN_CLASSES = {
  left: 'items-start text-left',
  center: 'items-center text-center',
} satisfies Record<CardsAlign, string>;

const CARD_CLASSES = {
  outline:
    'border border-white/80 bg-white/85 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_20px_48px_rgba(15,23,42,0.08)] backdrop-blur',
  soft:
    'border border-transparent bg-neutral-50 shadow-[0_1px_1px_rgba(15,23,42,0.02),0_10px_30px_rgba(15,23,42,0.05)]',
  elevated:
    'border border-white/80 bg-white shadow-[0_1px_1px_rgba(15,23,42,0.05),0_24px_56px_rgba(15,23,42,0.1)]',
} satisfies Record<CardsVariant, string>;

function getResponsiveColumns({
  columns,
  mobileColumns,
  tabletColumns,
  desktopColumns,
}: Pick<CardsAtomProps, 'columns' | 'mobileColumns' | 'tabletColumns' | 'desktopColumns'>) {
  const hasLegacyResponsiveColumns = Boolean(mobileColumns || tabletColumns || desktopColumns);

  if (!hasLegacyResponsiveColumns) {
    const resolvedColumns = columns ?? '3';
    return {
      gridClasses: SINGLE_PROP_GRID_CLASSES[resolvedColumns],
      mobile: '1',
      tablet: resolvedColumns === '1' ? '1' : '2',
      desktop: resolvedColumns,
    };
  }

  const resolvedDesktop = desktopColumns ?? tabletColumns ?? mobileColumns ?? columns ?? '3';
  const resolvedTablet =
    tabletColumns ??
    (resolvedDesktop === '1' ? '1' : '2');
  const resolvedMobile = mobileColumns ?? '1';

  return {
    gridClasses: cn(
      BASE_GRID_CLASSES[resolvedMobile],
      TABLET_GRID_CLASSES[resolvedTablet],
      DESKTOP_GRID_CLASSES[resolvedDesktop],
    ),
    mobile: resolvedMobile,
    tablet: resolvedTablet,
    desktop: resolvedDesktop,
  };
}

export const CardsAtom: React.FC<CardsAtomProps & CardsAtomRuntimeProps> = ({
  items,
  fields,
  columns = '3',
  mobileColumns,
  tabletColumns,
  desktopColumns,
  gap = 'md',
  align = 'left',
  variant = 'elevated',
  className,
  selectedField,
  onFieldSelect,
  renderField,
}) => {
  const normalized = normalizeCardsAtomProps({
    fields,
    items,
    columns,
    mobileColumns,
    tabletColumns,
    desktopColumns,
    gap,
    align,
    variant,
    className,
  });

  if (normalized.items.length === 0) {
    return null;
  }

  const responsiveColumns = getResponsiveColumns({
    columns,
    mobileColumns,
    tabletColumns,
    desktopColumns,
  });

  return (
    <div
      className={cn('grid w-full', responsiveColumns.gridClasses, GAP_CLASSES[gap], className)}
      data-atom="cards"
      data-columns={responsiveColumns.desktop}
      data-columns-mobile={responsiveColumns.mobile}
      data-columns-tablet={responsiveColumns.tablet}
      data-variant={variant}
    >
      {normalized.items.map((item) => (
        <article
          key={item.id}
          className={cn(
            'group relative flex h-full flex-col gap-6 overflow-hidden rounded-[30px] p-8 transition-transform duration-200 hover:-translate-y-1',
            ALIGN_CLASSES[align],
            CARD_CLASSES[variant],
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-24 rounded-full bg-gradient-to-b from-indigo-100/80 to-transparent blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            {CARD_FIELD_IDS.map((fieldId) => {
              const field = normalized.fields[fieldId];
              if (!field.enabled || fieldId === 'cta') {
                return null;
              }

              const fieldNode = renderRepeatableField({
                item,
                fieldId,
                field,
                value: item.values[fieldId],
                selectedField,
                onFieldSelect,
                renderField,
                textFallbackAlign: align,
              });

              return fieldNode ? <React.Fragment key={fieldId}>{fieldNode}</React.Fragment> : null;
            })}
          </div>

          {normalized.fields.cta.enabled ? (
            renderRepeatableField({
              item,
              fieldId: 'cta',
              field: normalized.fields.cta,
              value: item.values.cta,
              selectedField,
              onFieldSelect,
              renderField,
              className: cn('relative z-10 mt-auto pt-2', align === 'center' && 'self-center'),
              textFallbackAlign: align,
            })
          ) : null}
        </article>
      ))}
    </div>
  );
};

export default CardsAtom;
