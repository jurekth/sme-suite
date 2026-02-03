import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * ImageAtom - Themed Image Component
 *
 * Uses Tailwind classes with theme-* color utilities for captions.
 * Border radius uses CSS variable.
 */
import { cn } from '../utils/cn';
/**
 * Aspect ratio class mappings
 */
const ASPECT_CLASSES = {
    auto: '',
    square: 'aspect-square',
    '16/9': 'aspect-video',
    '4/3': 'aspect-[4/3]',
    '3/2': 'aspect-[3/2]',
    '21/9': 'aspect-[21/9]',
};
/**
 * Object fit class mappings
 */
const FIT_CLASSES = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
};
/**
 * Border radius class mappings (uses CSS variable for consistency)
 */
const ROUNDED_CLASSES = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-[var(--radius-theme)]',
    lg: 'rounded-lg',
    full: 'rounded-full',
};
/**
 * ImageAtom Component
 */
export const ImageAtom = ({ src, alt, aspectRatio = 'auto', objectFit = 'cover', rounded = 'md', caption, width = 'full', className, }) => {
    const widthClass = width === 'full' ? 'w-full' : width === 'auto' ? 'w-auto' : '';
    const widthStyle = !['full', 'auto'].includes(width) ? { width } : undefined;
    return (_jsxs("figure", { className: cn('flex flex-col m-0', widthClass, className), style: widthStyle, "data-atom": "image", "data-aspect": aspectRatio, "data-rounded": rounded, children: [_jsx("img", { src: src, alt: alt, loading: "lazy", className: cn('w-full block', aspectRatio !== 'auto' && 'h-auto', ASPECT_CLASSES[aspectRatio], FIT_CLASSES[objectFit], ROUNDED_CLASSES[rounded]) }), caption && (_jsx("figcaption", { className: "text-sm text-theme-muted-foreground mt-2 text-center", style: { fontFamily: 'var(--font-theme-body)' }, children: caption }))] }));
};
export default ImageAtom;
