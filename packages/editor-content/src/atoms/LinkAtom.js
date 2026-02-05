import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * LinkAtom - Themed Link Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */
import { cn } from '../utils/cn';
/**
 * Size class mappings
 */
const SIZE_CLASSES = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
};
/**
 * Variant class mappings using theme-* theme colors
 */
const VARIANT_CLASSES = {
    default: 'text-theme-foreground hover:underline hover:opacity-80',
    muted: 'text-theme-muted-foreground hover:underline hover:opacity-80',
    primary: 'text-theme-primary hover:underline hover:opacity-80',
    underline: 'text-theme-foreground underline underline-offset-2 hover:opacity-80',
};
/**
 * LinkAtom Component
 */
export const LinkAtom = ({ label, href, variant = 'default', size = 'md', openInNewTab = false, icon, className, }) => {
    return (_jsxs("a", { href: href, target: openInNewTab ? '_blank' : undefined, rel: openInNewTab ? 'noopener noreferrer' : undefined, className: cn(
        // Base styles
        'inline-flex items-center gap-1', 'font-medium', 'transition-all duration-150', 'cursor-pointer', 
        // Size classes
        SIZE_CLASSES[size], 
        // Variant classes
        VARIANT_CLASSES[variant], className), style: {
            fontFamily: 'var(--font-theme-body)',
        }, "data-atom": "link", "data-variant": variant, "data-size": size, children: [_jsx("span", { children: label }), icon && _jsx("span", { className: "link-icon", children: icon })] }));
};
export default LinkAtom;
