import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../utils/cn';
const SIZE_CLASSES = {
    sm: 'px-2.5 py-1 text-[11px]',
    md: 'px-3 py-1.5 text-xs',
    lg: 'px-4 py-2 text-sm',
};
const VARIANT_CLASSES = {
    primary: 'bg-theme-foreground text-theme-background',
    secondary: 'bg-theme-muted text-theme-muted-foreground',
    accent: 'bg-theme-accent text-theme-accent-foreground ring-1 ring-theme-border',
    outline: 'bg-theme-background text-theme-muted-foreground ring-1 ring-theme-border',
};
export const BadgeAtom = ({ label, variant = 'accent', size = 'md', className, }) => {
    return (_jsx("span", { className: cn('inline-flex items-center justify-center rounded-full font-semibold uppercase tracking-[0.14em]', SIZE_CLASSES[size], VARIANT_CLASSES[variant], className), "data-atom": "badge", "data-variant": variant, "data-size": size, children: label }));
};
export default BadgeAtom;
