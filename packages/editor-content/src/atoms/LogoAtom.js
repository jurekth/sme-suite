import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../utils/cn';
const MARK_SIZE_CLASSES = {
    SM: 'size-8 text-xs',
    Base: 'size-9 text-sm',
    LG: 'size-10 text-base',
};
const TEXT_SIZE_CLASSES = {
    SM: 'text-sm',
    Base: 'text-base',
    LG: 'text-lg',
};
export const LogoAtom = ({ text = 'Studio North', type = 'Text', size = 'Base', showMark = true, }) => {
    const mark = text.trim().charAt(0).toUpperCase() || 'S';
    return (_jsxs("span", { className: "inline-flex items-center gap-3", "data-atom": "logo", "data-logo-type": type, "data-logo-size": size, "data-logo-show-mark": showMark, children: [showMark ? (_jsx("span", { className: cn('flex items-center justify-center rounded-2xl bg-theme-foreground font-semibold text-theme-background', MARK_SIZE_CLASSES[size]), children: mark })) : null, _jsx("span", { className: cn('font-semibold tracking-tight text-theme-foreground', TEXT_SIZE_CLASSES[size]), children: text })] }));
};
export default LogoAtom;
