import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../utils/cn';
const ASPECT_CLASSES = {
    auto: '',
    square: 'aspect-square',
    '16/9': 'aspect-video',
    '4/3': 'aspect-[4/3]',
    '3/2': 'aspect-[3/2]',
    '21/9': 'aspect-[21/9]',
};
const FIT_CLASSES = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
};
const ROUNDED_CLASSES = {
    none: 'rounded-none',
    sm: 'rounded-xl',
    md: 'rounded-2xl',
    lg: 'rounded-3xl',
    full: 'rounded-full',
};
export const ImageAtom = ({ mediaId, mediaUrl, alt, aspectRatio = '4/3', objectFit = 'cover', objectPosition, rounded = 'lg', caption, width = 'full', className, }) => {
    const widthClass = width === 'full' ? 'w-full' : width === 'auto' ? 'w-auto' : '';
    const widthStyle = !['full', 'auto'].includes(width) ? { width } : undefined;
    return (_jsxs("figure", { className: cn('m-0', widthClass, className), style: widthStyle, "data-atom": "image", "data-media-id": mediaId, "data-aspect": aspectRatio, "data-rounded": rounded, children: [mediaUrl ? (_jsx("img", { src: mediaUrl, alt: alt, loading: "lazy", style: objectPosition ? { objectPosition } : undefined, className: cn('block w-full bg-theme-muted ring-1 ring-theme-border', ASPECT_CLASSES[aspectRatio], FIT_CLASSES[objectFit], ROUNDED_CLASSES[rounded]) })) : (_jsx("div", { "aria-label": alt, className: cn('flex w-full items-center justify-center bg-theme-muted text-sm font-medium text-theme-muted-foreground ring-1 ring-theme-border', ASPECT_CLASSES[aspectRatio], ROUNDED_CLASSES[rounded]), children: "Image" })), caption ? (_jsx("figcaption", { className: "mt-3 text-sm text-theme-muted-foreground", children: caption })) : null] }));
};
export default ImageAtom;
