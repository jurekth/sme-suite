/**
 * Prop Mapping Utilities
 *
 * Centralized logic for mapping ComponentNode props to atom-specific props.
 * Used by both SSR renderer and client-side renderers.
 */
/**
 * Maps generic ComponentProps to ButtonAtomProps.
 */
export function mapButtonProps(props) {
    const buttonVariant = props.variant;
    const buttonSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg')
        ? props.size
        : 'md';
    return {
        label: props.label || 'Button',
        variant: buttonVariant || 'primary',
        size: buttonSize,
    };
}
/**
 * Maps generic ComponentProps to BadgeAtomProps.
 */
export function mapBadgeProps(props) {
    const badgeSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg')
        ? props.size
        : 'md';
    return {
        label: props.label || 'Badge',
        variant: props.variant === 'secondary' ? 'secondary' :
            props.variant === 'outline' ? 'outline' : 'primary',
        size: badgeSize,
    };
}
/**
 * Maps generic ComponentProps to LinkAtomProps.
 */
export function mapLinkProps(props) {
    const linkSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg')
        ? props.size
        : 'md';
    return {
        label: props.label || 'Link',
        href: props.href || '#',
        variant: props.variant === 'primary' ? 'primary' : 'default',
        size: linkSize,
    };
}
/**
 * Maps generic ComponentProps to TextAtomProps.
 */
export function mapTextProps(props) {
    return {
        content: props.label || props.content || 'Text content',
        as: props.as || 'paragraph',
        size: props.size,
        align: props.align,
        pretty: props.pretty,
    };
}
/**
 * Maps generic ComponentProps to ImageAtomProps.
 */
export function mapImageProps(props) {
    return {
        src: props.src || 'https://via.placeholder.com/400x300',
        alt: props.alt || 'Image',
        aspectRatio: props.aspectRatio || '16/9',
        objectFit: props.objectFit || 'cover',
        rounded: props.rounded || 'md',
        mediaId: props.mediaId,
    };
}
/**
 * Maps generic ComponentProps to IconAtomProps.
 */
export function mapIconProps(props) {
    return {
        name: props.iconName || 'Star',
        size: props.size || 'md',
        color: props.color || 'default',
    };
}
/**
 * Maps generic ComponentProps to DividerAtomProps.
 */
export function mapDividerProps(props) {
    return {
        orientation: props.orientation || 'horizontal',
        variant: props.variant || 'solid',
        color: props.color || 'default',
    };
}
/**
 * Maps ComponentProps to the appropriate atom props based on component type.
 * This is the main entry point for prop mapping.
 */
export function mapPropsToAtom(componentType, props) {
    switch (componentType) {
        case 'button':
            return mapButtonProps(props);
        case 'badge':
            return mapBadgeProps(props);
        case 'link':
            return mapLinkProps(props);
        case 'text':
            return mapTextProps(props);
        case 'image':
            return mapImageProps(props);
        case 'icon':
            return mapIconProps(props);
        case 'divider':
            return mapDividerProps(props);
        default:
            // Fallback - return props as-is
            return props;
    }
}
/**
 * Registry of prop mappers by component type.
 */
export const PROP_MAPPERS = {
    button: mapButtonProps,
    badge: mapBadgeProps,
    link: mapLinkProps,
    text: mapTextProps,
    image: mapImageProps,
    icon: mapIconProps,
    divider: mapDividerProps,
};
