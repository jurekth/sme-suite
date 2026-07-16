import { createRepeatableItem, defineRepeatableFields, imageRepeatableField, linkRepeatableField, mergeRepeatableFields, normalizeRepeatableItems, textRepeatableField, } from '../../atoms/repeatable';
const CARD_FIELD_IDS = ['image', 'eyebrow', 'title', 'body', 'cta'];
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
});
export function createDefaultCardsAtomFields() {
    return mergeCardsAtomFields();
}
export function mergeCardsAtomFields(fields) {
    return mergeRepeatableFields(DEFAULT_CARDS_ATOM_FIELDS, fields);
}
export function createCardsAtomItem(values = {}, id) {
    return createRepeatableItem(mergeCardsAtomFields(), values, {
        id,
        idPrefix: 'card',
    });
}
export function normalizeCardsAtomProps(props) {
    const fields = mergeCardsAtomFields(props.fields);
    return {
        ...props,
        fields,
        items: normalizeRepeatableItems(fields, props.items ?? []),
    };
}
function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
const DEFAULT_CARDS = [
    createCardsAtomItem({
        eyebrow: { content: 'Fast setup' },
        title: { content: 'Launch pages that already feel production-ready' },
        body: {
            content: 'Start from opinionated building blocks so you spend time refining the offer instead of assembling basic layout pieces.',
        },
        cta: { label: 'Explore', href: '#' },
    }, 'card-1'),
    createCardsAtomItem({
        eyebrow: { content: 'Clear structure' },
        title: { content: 'Keep complex offers understandable at a glance' },
        body: {
            content: 'Use grouped cards to explain services, deliverables, or workflows in a way that stays easy to scan on any screen size.',
        },
        cta: { label: 'View details', href: '#' },
    }, 'card-2'),
    createCardsAtomItem({
        eyebrow: { content: 'Stronger conversion' },
        title: { content: 'Give each feature a clear next step' },
        body: {
            content: 'Pair a strong headline with supporting copy and an optional CTA so feature grids can carry real commercial weight.',
        },
        cta: { label: 'See how', href: '#' },
    }, 'card-3'),
];
export function normalizeFeaturesCardsContent(input) {
    const raw = isRecord(input) ? input : undefined;
    const fields = mergeCardsAtomFields(raw?.fields);
    const items = normalizeRepeatableItems(fields, Array.isArray(raw?.items) ? raw.items : DEFAULT_CARDS);
    return {
        items,
        fields,
        columns: raw?.columns ?? '3',
        gap: raw?.gap ?? 'md',
        align: raw?.align ?? 'left',
        variant: raw?.variant ?? 'elevated',
    };
}
export function resolveFeaturesCardsOwnedProps(input) {
    return {
        content: normalizeFeaturesCardsContent(input?.content),
        settings: {},
        sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
    };
}
export function resolveFeaturesCardsOwnedPropsForRender({ props, }) {
    const rawContent = isRecord(props.content)
        ? props.content
        : undefined;
    const rawSettings = isRecord(props.settings)
        ? props.settings
        : undefined;
    return {
        content: normalizeFeaturesCardsContent(rawContent),
        settings: rawSettings ?? {},
        sectionSpacingTop: props.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: props.sectionSpacingBottom ?? 'large',
    };
}
