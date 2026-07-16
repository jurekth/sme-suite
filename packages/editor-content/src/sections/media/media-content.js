function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
function stringValue(value) {
    return typeof value === 'string' && value.trim().length > 0
        ? value.trim()
        : undefined;
}
function normalizeMediaImageValue(value) {
    if (value === null)
        return null;
    if (!isRecord(value))
        return undefined;
    const objectFit = stringValue(value.objectFit);
    return {
        mediaId: stringValue(value.mediaId),
        mediaUrl: stringValue(value.mediaUrl),
        alt: stringValue(value.alt) ?? '',
        caption: stringValue(value.caption),
        fit: objectFit === 'contain' ? 'contain' : objectFit === 'cover' ? 'cover' : undefined,
    };
}
export function normalizeMediaImageContent(input) {
    return {
        media: input?.media === undefined ? null : normalizeMediaImageValue(input.media),
    };
}
function slotAtoms(nodes, slots, slotName) {
    return (slots[slotName] ?? [])
        .map((nodeId) => {
        const node = nodes[nodeId];
        return node?.type === 'atom' ? node : null;
    })
        .filter((node) => node !== null);
}
function legacyMediaFromSlot(nodes, slots) {
    const image = slotAtoms(nodes, slots, 'media').find((atom) => atom.atomType === 'image');
    if (!image)
        return undefined;
    return {
        mediaId: stringValue(image.props?.mediaId),
        mediaUrl: stringValue(image.props?.mediaUrl),
        alt: stringValue(image.props?.alt) ?? 'Media image',
        caption: stringValue(image.props?.caption),
    };
}
export function deriveMediaImageOwnedPropsFromLegacySlots({ props, slots, nodes, }) {
    const media = legacyMediaFromSlot(nodes, slots);
    const rawContent = isRecord(props.content) ? props.content : undefined;
    return {
        content: normalizeMediaImageContent({
            media: rawContent?.media === undefined ? media : rawContent.media,
        }),
        settings: {},
        sectionSpacingTop: props.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: props.sectionSpacingBottom ?? 'large',
    };
}
export function resolveMediaImageOwnedProps(input) {
    return {
        content: normalizeMediaImageContent(input?.content),
        settings: {},
        sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
        sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
    };
}
export function resolveMediaImageOwnedPropsForRender({ props, slots, nodes, }) {
    if (nodes) {
        const legacyProps = deriveMediaImageOwnedPropsFromLegacySlots({
            variantId: 'media-image',
            props,
            slots,
            nodes,
        });
        const rawContent = isRecord(props.content) ? props.content : undefined;
        return {
            content: normalizeMediaImageContent(rawContent ?? legacyProps.content),
            settings: legacyProps.settings,
            sectionSpacingTop: props.sectionSpacingTop ?? legacyProps.sectionSpacingTop,
            sectionSpacingBottom: props.sectionSpacingBottom ?? legacyProps.sectionSpacingBottom,
        };
    }
    return resolveMediaImageOwnedProps(props);
}
