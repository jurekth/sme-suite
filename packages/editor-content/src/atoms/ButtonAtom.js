import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../utils/cn';
import { resolveLinkTarget } from './link-target';
const SIZE_CLASSES = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-11 px-5 text-sm',
    lg: 'h-12 px-6 text-base',
};
const VARIANT_CLASSES = {
    primary: 'bg-theme-primary text-theme-primary-foreground hover:opacity-90',
    secondary: 'bg-theme-background text-theme-foreground ring-1 ring-theme-border hover:bg-theme-muted',
    outline: 'bg-transparent text-theme-foreground ring-1 ring-theme-border hover:bg-theme-muted',
    ghost: 'bg-transparent text-theme-muted-foreground hover:bg-theme-muted hover:text-theme-foreground',
};
export const ButtonAtom = ({ label, variant = 'primary', size = 'md', icon, onClick, className, disabled = false, linkType = 'url', href, pageSlug, openInNewTab = false, }) => {
    const target = resolveLinkTarget({ linkType, href, pageSlug, openInNewTab });
    const classes = cn('inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-200', SIZE_CLASSES[size], VARIANT_CLASSES[variant], disabled && 'cursor-not-allowed opacity-50', !disabled && variant !== 'ghost' && 'hover:-translate-y-0.5', className);
    const content = (_jsxs(_Fragment, { children: [icon ? _jsx("span", { className: "opacity-80", children: icon }) : null, _jsx("span", { children: label })] }));
    if (target.href && !disabled) {
        return (_jsx("a", { href: target.href, target: target.target, rel: target.rel, onClick: onClick, className: classes, "data-atom": "button", "data-variant": variant, "data-size": size, children: content }));
    }
    return (_jsx("button", { type: "button", onClick: onClick, disabled: disabled, className: classes, "data-atom": "button", "data-variant": variant, "data-size": size, children: content }));
};
export default ButtonAtom;
