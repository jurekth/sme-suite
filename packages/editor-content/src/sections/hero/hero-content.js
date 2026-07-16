export const HERO_HEADING_SIZE_OPTIONS = [
    { value: 'compact', label: 'Compact' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'statement', label: 'Statement' },
];
const HERO_HEADING_TEXT_SIZE = {
    compact: 'lg',
    balanced: 'xl',
    statement: '2xl',
};
const DEFAULT_HERO_ACTIONS = [
    {
        id: 'primary',
        label: 'Get started',
        href: '#',
        style: 'primary',
    },
    {
        id: 'secondary',
        label: 'Learn more',
        href: '#',
        style: 'link',
    },
];
const DEFAULT_HERO_CONTENT = {
    'hero-centered': {
        eyebrow: 'Announcing our next round of funding.',
        heading: 'Data to enrich your online business',
        body: 'Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet fugiat veniam occaecat.',
        actions: DEFAULT_HERO_ACTIONS,
        media: null,
    },
    'hero-split': {
        eyebrow: 'Announcing our next round of funding.',
        heading: 'Data to enrich your online business',
        body: 'Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet fugiat veniam occaecat.',
        actions: DEFAULT_HERO_ACTIONS,
        media: {
            alt: 'Placeholder hero image',
        },
    },
    'hero-text-split': {
        heading: 'Build a website that turns visitors into customers',
        body: 'Bring your services, proof points, and next steps into one clear presence that helps customers understand what you do and why they should get in touch.',
        secondaryBody: 'Use a clean split layout when the page needs a focused introduction with a secondary message alongside it.',
        actions: DEFAULT_HERO_ACTIONS,
        media: null,
    },
};
const DEFAULT_HERO_SETTINGS = {
    headingSize: 'statement',
};
function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
function stringValue(value) {
    return typeof value === 'string' && value.trim().length > 0
        ? value.trim()
        : undefined;
}
function cloneHeroAction(action) {
    return { ...action };
}
function getHeroDefaults(variantId) {
    return DEFAULT_HERO_CONTENT[variantId] ?? DEFAULT_HERO_CONTENT['hero-centered'];
}
export function getHeroHeadingTextSize(size) {
    return HERO_HEADING_TEXT_SIZE[size ?? DEFAULT_HERO_SETTINGS.headingSize];
}
export function normalizeHeroSettings(input) {
    const headingSize = input?.headingSize;
    return {
        headingSize: headingSize === 'compact' || headingSize === 'balanced' || headingSize === 'statement'
            ? headingSize
            : DEFAULT_HERO_SETTINGS.headingSize,
    };
}
export function normalizeHeroContent(variantId, input) {
    const defaults = getHeroDefaults(variantId);
    const actions = Array.isArray(input?.actions) && input.actions.length > 0
        ? input.actions.map((action, index) => ({
            id: action.id || `action-${index + 1}`,
            label: action.label || (index === 0 ? 'Get started' : 'Learn more'),
            href: action.href || '#',
            style: action.style ?? (index === 0 ? 'primary' : 'link'),
            openInNewTab: action.openInNewTab,
        }))
        : defaults.actions.map(cloneHeroAction);
    return {
        eyebrow: input?.eyebrow ?? defaults.eyebrow,
        heading: input?.heading ?? defaults.heading,
        body: input?.body ?? defaults.body,
        secondaryBody: input?.secondaryBody ?? defaults.secondaryBody,
        actions,
        media: input?.media === undefined ? defaults.media ?? null : input.media,
    };
}
export function resolveHeroSectionOwnedProps(variantId, props) {
    const rawContent = isRecord(props.content) ? props.content : undefined;
    const rawSettings = isRecord(props.settings) ? props.settings : undefined;
    return {
        content: normalizeHeroContent(variantId, rawContent),
        settings: normalizeHeroSettings(rawSettings),
    };
}
function getAtom(nodes, nodeId) {
    const node = nodes[nodeId];
    return node?.type === 'atom' ? node : null;
}
function slotAtoms(nodes, slots, slotName) {
    return (slots[slotName] ?? [])
        .map((nodeId) => getAtom(nodes, nodeId))
        .filter((node) => node !== null);
}
function firstTextFromSlot(nodes, slots, slotName) {
    for (const atom of slotAtoms(nodes, slots, slotName)) {
        if (atom.atomType !== 'text')
            continue;
        const content = stringValue(atom.props?.content);
        if (content)
            return content;
    }
    return undefined;
}
function legacyActionsFromSlot(nodes, slots) {
    return slotAtoms(nodes, slots, 'actions')
        .filter((atom) => atom.atomType === 'button' || atom.atomType === 'link')
        .map((atom, index) => {
        const variant = stringValue(atom.props?.variant);
        const href = stringValue(atom.props?.href);
        const pageSlug = stringValue(atom.props?.pageSlug);
        const buttonStyle = atom.atomType === 'link'
            ? 'link'
            : variant === 'secondary' || variant === 'outline'
                ? 'secondary'
                : 'primary';
        return {
            id: `action-${index + 1}`,
            label: stringValue(atom.props?.label) ?? (index === 0 ? 'Get started' : 'Learn more'),
            href: pageSlug ? `/${pageSlug}` : href ?? '#',
            style: buttonStyle,
            openInNewTab: atom.props?.openInNewTab === true,
        };
    });
}
function legacyMediaFromSlot(nodes, slots) {
    const image = slotAtoms(nodes, slots, 'media').find((atom) => atom.atomType === 'image');
    if (!image)
        return undefined;
    const objectFit = stringValue(image.props?.objectFit);
    return {
        mediaId: stringValue(image.props?.mediaId),
        mediaUrl: stringValue(image.props?.mediaUrl),
        alt: stringValue(image.props?.alt) ?? 'Hero image',
        caption: stringValue(image.props?.caption),
        fit: objectFit === 'contain' ? 'contain' : objectFit === 'cover' ? 'cover' : undefined,
    };
}
export function deriveHeroSectionOwnedPropsFromLegacySlots({ variantId, props, slots, nodes, }) {
    const contentAtoms = slotAtoms(nodes, slots, 'content');
    const contentTextAtoms = contentAtoms.filter((atom) => atom.atomType === 'text');
    const headingFromContent = contentTextAtoms.find((atom) => atom.props?.as === 'heading');
    const eyebrowFromContent = contentTextAtoms.find((atom) => atom.props?.as === 'eyebrow');
    const bodyFromContent = contentTextAtoms.find((atom) => atom.props?.as === 'paragraph');
    const extraBodyFromContent = contentTextAtoms.filter((atom) => atom.props?.as === 'paragraph')[1];
    const actions = legacyActionsFromSlot(nodes, slots);
    const media = legacyMediaFromSlot(nodes, slots);
    return {
        content: normalizeHeroContent(variantId, {
            eyebrow: firstTextFromSlot(nodes, slots, 'announcement') ??
                stringValue(eyebrowFromContent?.props?.content),
            heading: firstTextFromSlot(nodes, slots, 'heading') ??
                stringValue(headingFromContent?.props?.content),
            body: firstTextFromSlot(nodes, slots, 'body') ??
                stringValue(bodyFromContent?.props?.content),
            secondaryBody: stringValue(extraBodyFromContent?.props?.content),
            actions: actions.length > 0 ? actions : undefined,
            media,
        }),
        settings: normalizeHeroSettings(isRecord(props.settings) ? props.settings : undefined),
    };
}
export function resolveHeroSectionOwnedPropsForRender({ variantId, props, slots, nodes, }) {
    if (nodes) {
        const legacyProps = deriveHeroSectionOwnedPropsFromLegacySlots({
            variantId,
            props,
            slots,
            nodes,
        });
        const rawContent = isRecord(props.content)
            ? props.content
            : undefined;
        const rawSettings = isRecord(props.settings)
            ? props.settings
            : undefined;
        return {
            content: normalizeHeroContent(variantId, {
                ...legacyProps.content,
                ...rawContent,
                actions: rawContent?.actions ?? legacyProps.content.actions,
                media: rawContent?.media === undefined ? legacyProps.content.media : rawContent.media,
            }),
            settings: normalizeHeroSettings({
                ...legacyProps.settings,
                ...rawSettings,
            }),
        };
    }
    return resolveHeroSectionOwnedProps(variantId, props);
}
export function getHeroActionButtonVariant(style) {
    return style === 'secondary' ? 'secondary' : 'primary';
}
