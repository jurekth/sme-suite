import { jsx as _jsx } from "react/jsx-runtime";
/**
 * TextAtom - Themed Text Component
 *
 * Modern, elegant typography with explicit size control.
 * Text sizes are computed from the type scale CSS variables.
 * NO inline styles for colors - everything via CSS variables.
 *
 * Architecture:
 * - `as` determines semantic element type (heading or paragraph)
 * - `size` controls the visual size independently
 * - Headings: L, XL, 2XL, 3XL (maps to 3xl, 5xl, 6xl, 7xl type scale)
 * - Paragraphs: SM, Base, LG (maps to sm, base, lg type scale)
 * - Eyebrow: Special style for labels (sm uppercase)
 */
import { cn } from '../utils/cn';
/**
 * Typography styles by element type
 */
const TYPE_STYLES = {
    heading: {
        weight: 'font-medium',
        tracking: 'tracking-tight',
        leading: 'leading-[1.15]',
        color: 'text-theme-foreground',
        tag: 'h2',
    },
    paragraph: {
        weight: 'font-normal',
        tracking: 'tracking-normal',
        leading: 'leading-relaxed',
        color: 'text-theme-muted-foreground',
        tag: 'p',
    },
    eyebrow: {
        weight: 'font-medium',
        tracking: 'tracking-widest',
        leading: 'leading-normal',
        color: 'text-theme-muted-foreground',
        tag: 'p',
    },
};
/**
 * Size to CSS variable mapping
 */
const SIZE_STYLES = {
    // Heading sizes
    'heading-L': { fontSize: 'var(--text-theme-3xl)' },
    'heading-XL': { fontSize: 'var(--text-theme-5xl)' },
    'heading-2XL': { fontSize: 'var(--text-theme-6xl)' },
    'heading-3XL': { fontSize: 'var(--text-theme-7xl)' },
    // Paragraph sizes
    'paragraph-SM': { fontSize: 'var(--text-theme-sm)' },
    'paragraph-Base': { fontSize: 'var(--text-theme-base)' },
    'paragraph-LG': { fontSize: 'var(--text-theme-lg)' },
    // Eyebrow sizes
    'eyebrow-SM': { fontSize: 'var(--text-theme-xs)', textTransform: 'uppercase' },
    'eyebrow-Base': { fontSize: 'var(--text-theme-sm)', textTransform: 'uppercase' },
};
/**
 * Default sizes for each type
 */
const DEFAULT_SIZES = {
    heading: 'XL',
    paragraph: 'Base',
    eyebrow: 'SM',
};
/**
 * Alignment class mappings
 */
const ALIGN_CLASSES = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
};
/**
 * TextAtom Component
 */
export const TextAtom = ({ content, as = 'paragraph', size, align, pretty = false, className, }) => {
    const typeStyles = TYPE_STYLES[as];
    const effectiveSize = size || DEFAULT_SIZES[as];
    const sizeKey = `${as}-${effectiveSize}`;
    const sizeStyles = SIZE_STYLES[sizeKey] || SIZE_STYLES[`${as}-${DEFAULT_SIZES[as]}`];
    const Tag = typeStyles.tag;
    const useHeadingFont = as === 'heading' || as === 'eyebrow';
    return (_jsx(Tag, { className: cn(
        // Reset margins
        'm-0', 
        // Leading (line-height)
        typeStyles.leading, 
        // Letter spacing
        typeStyles.tracking, 
        // Weight from type
        typeStyles.weight, 
        // Color from type
        typeStyles.color, 
        // Alignment classes (only if specified)
        align && ALIGN_CLASSES[align], 
        // Text-pretty for better wrapping
        pretty && 'text-pretty', className), style: {
            fontFamily: useHeadingFont ? 'var(--font-theme-heading)' : 'var(--font-theme-body)',
            ...sizeStyles,
        }, "data-atom": "text", "data-text-type": as, "data-text-size": effectiveSize, children: content }));
};
export default TextAtom;
