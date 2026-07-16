import { createRepeatableItem, defineRepeatableFields, imageRepeatableField, mergeRepeatableFields, normalizeRepeatableItems, textRepeatableField, } from '../../atoms/repeatable';
const TESTIMONIAL_FIELD_IDS = ['quote', 'avatar', 'author', 'role'];
export const DEFAULT_TESTIMONIALS_ATOM_FIELDS = defineRepeatableFields({
    quote: textRepeatableField({
        label: 'Quote',
        enabled: true,
        sharedProps: {
            as: 'paragraph',
            size: 'Base',
            pretty: true,
            className: 'text-base/8 text-theme-muted-foreground',
        },
        defaultValue: {
            content: 'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
        },
    }),
    avatar: imageRepeatableField({
        label: 'Avatar',
        enabled: false,
        sharedProps: {
            aspectRatio: 'square',
            objectFit: 'cover',
            rounded: 'full',
            width: '48px',
            className: 'shrink-0',
        },
        defaultValue: {
            alt: '',
        },
    }),
    author: textRepeatableField({
        label: 'Author',
        enabled: true,
        sharedProps: {
            as: 'paragraph',
            size: 'SM',
            className: 'font-semibold text-theme-foreground',
        },
        defaultValue: {
            content: 'Leah Warren',
        },
    }),
    role: textRepeatableField({
        label: 'Role',
        enabled: true,
        sharedProps: {
            as: 'paragraph',
            size: 'SM',
            className: 'mt-1 text-theme-muted-foreground',
        },
        defaultValue: {
            content: 'Founder, Warren Studio',
        },
    }),
});
function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
export function createDefaultTestimonialsAtomFields() {
    return mergeTestimonialsAtomFields();
}
export function mergeTestimonialsAtomFields(fields) {
    return mergeRepeatableFields(DEFAULT_TESTIMONIALS_ATOM_FIELDS, fields);
}
export function createTestimonialsAtomItem(values = {}, id) {
    return createRepeatableItem(mergeTestimonialsAtomFields(), values, {
        id,
        idPrefix: 'testimonial',
    });
}
export function normalizeTestimonialsAtomProps(props) {
    const fields = mergeTestimonialsAtomFields(props.fields);
    return {
        fields,
        items: normalizeRepeatableItems(fields, props.items ?? []),
        columns: props.columns ?? '3',
        gap: props.gap ?? 'md',
        align: props.align ?? 'left',
        variant: props.variant ?? 'card',
        className: props.className,
    };
}
const DEFAULT_TESTIMONIALS = [
    createTestimonialsAtomItem({
        quote: {
            content: 'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
        },
        author: { content: 'Leah Warren' },
        role: { content: 'Founder, Warren Studio' },
    }, 'testimonial-1'),
    createTestimonialsAtomItem({
        quote: {
            content: 'It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier.',
        },
        author: { content: 'Daniel Kim' },
        role: { content: 'Owner, Northline Build Co.' },
    }, 'testimonial-2'),
    createTestimonialsAtomItem({
        quote: {
            content: 'The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics.',
        },
        author: { content: 'Mina Patel' },
        role: { content: 'Director, Elm Street Wellness' },
    }, 'testimonial-3'),
];
export function normalizeTestimonialsGridContent(input) {
    const raw = isRecord(input) ? input : undefined;
    const fields = mergeTestimonialsAtomFields(raw?.fields);
    const items = normalizeRepeatableItems(fields, Array.isArray(raw?.items) ? raw.items : DEFAULT_TESTIMONIALS);
    return {
        items,
        fields,
        columns: raw?.columns ?? '3',
        gap: raw?.gap ?? 'md',
        align: raw?.align ?? 'left',
        variant: raw?.variant ?? 'card',
        className: raw?.className,
    };
}
export function resolveTestimonialsGridOwnedProps(input) {
    return {
        content: normalizeTestimonialsGridContent(input?.content),
        settings: {},
        sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
    };
}
export function resolveTestimonialsGridOwnedPropsForRender({ props, }) {
    const rawContent = isRecord(props.content)
        ? props.content
        : undefined;
    const rawSettings = isRecord(props.settings)
        ? props.settings
        : undefined;
    return {
        content: normalizeTestimonialsGridContent(rawContent),
        settings: rawSettings ?? {},
        sectionSpacingTop: props.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: props.sectionSpacingBottom ?? 'large',
    };
}
