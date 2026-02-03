import { jsx as _jsx } from "react/jsx-runtime";
/**
 * DividerAtom - Themed Divider Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */
import { cn } from '../utils/cn';
/**
 * Thickness class mappings
 */
const THICKNESS_CLASSES = {
    thin: 'border-[1px]',
    medium: 'border-2',
    thick: 'border-4',
};
/**
 * Border style class mappings
 */
const STYLE_CLASSES = {
    solid: 'border-solid',
    dashed: 'border-dashed',
    dotted: 'border-dotted',
};
/**
 * Color class mappings using theme-* theme colors
 */
const COLOR_CLASSES = {
    default: 'border-theme-border',
    muted: 'border-theme-muted',
    primary: 'border-theme-primary',
    accent: 'border-theme-accent',
};
/**
 * Length class mappings
 */
const LENGTH_CLASSES = {
    full: 'w-full',
    '3/4': 'w-3/4 mx-auto',
    '1/2': 'w-1/2 mx-auto',
    '1/4': 'w-1/4 mx-auto',
};
/**
 * Spacing class mappings
 */
const SPACING_CLASSES = {
    sm: 'my-2',
    md: 'my-4',
    lg: 'my-8',
};
/**
 * DividerAtom Component
 */
export const DividerAtom = ({ orientation = 'horizontal', variant = 'solid', thickness = 'thin', color = 'default', length = 'full', spacing = 'md', className, }) => {
    const isHorizontal = orientation === 'horizontal';
    if (!isHorizontal) {
        // Vertical divider
        return (_jsx("hr", { className: cn('h-full border-l border-t-0 self-stretch', THICKNESS_CLASSES[thickness], STYLE_CLASSES[variant], COLOR_CLASSES[color], 'mx-2', className), "aria-orientation": "vertical", "data-atom": "divider", "data-orientation": "vertical" }));
    }
    // Horizontal divider
    return (_jsx("hr", { className: cn('border-t border-l-0', THICKNESS_CLASSES[thickness], STYLE_CLASSES[variant], COLOR_CLASSES[color], LENGTH_CLASSES[length], SPACING_CLASSES[spacing], className), "aria-orientation": "horizontal", "data-atom": "divider", "data-orientation": "horizontal", "data-variant": variant }));
};
export default DividerAtom;
