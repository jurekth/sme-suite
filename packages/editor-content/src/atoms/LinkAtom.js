import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../utils/cn';
import { resolveLinkTarget } from './link-target';
const SIZE_CLASSES = {
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base',
};
const VARIANT_CLASSES = {
    default: 'font-semibold text-theme-foreground hover:text-theme-primary',
    muted: 'font-medium text-theme-muted-foreground hover:text-theme-foreground',
    primary: 'font-semibold text-theme-primary hover:opacity-80',
    underline: 'font-semibold text-theme-foreground underline decoration-theme-border underline-offset-4 hover:text-theme-primary',
};
export const LinkAtom = ({ label, href, variant = 'default', size = 'md', openInNewTab = false, linkType = 'url', pageSlug, icon, className, }) => {
    const target = resolveLinkTarget({ linkType, href, pageSlug, openInNewTab });
    return (_jsxs("a", { href: target.href ?? '#', target: target.target, rel: target.rel, className: cn('inline-flex items-center gap-1.5 transition-colors', SIZE_CLASSES[size], VARIANT_CLASSES[variant], className), "data-atom": "link", "data-variant": variant, "data-size": size, children: [_jsx("span", { children: label }), icon ? _jsx("span", { className: "opacity-70", children: icon }) : null] }));
};
export default LinkAtom;
