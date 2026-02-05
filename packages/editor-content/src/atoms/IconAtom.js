import { jsx as _jsx } from "react/jsx-runtime";
/**
 * IconAtom - Themed Icon Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */
import { cn } from '../utils/cn';
import { lazy, Suspense } from 'react';
/**
 * Size mappings in pixels
 */
const SIZE_VALUES = {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
};
/**
 * Color class mappings using theme-* theme colors
 */
const COLOR_CLASSES = {
    default: 'text-theme-foreground',
    muted: 'text-theme-muted-foreground',
    primary: 'text-theme-primary',
    secondary: 'text-theme-secondary',
    accent: 'text-theme-accent',
};
/**
 * Icon cache to avoid repeated dynamic imports
 */
const iconCache = new Map();
/**
 * Get Lucide icon component by name using dynamic import
 * Returns a fallback icon if not found
 */
async function loadIconComponent(name) {
    try {
        const iconModule = await import('lucide-react');
        // Convert common formats to PascalCase
        const pascalName = name
            .replace(/-./g, (match) => match[1]?.toUpperCase() ?? '')
            .replace(/^./, (match) => match.toUpperCase());
        const IconComponent = iconModule[pascalName];
        if (typeof IconComponent === 'function') {
            return {
                default: IconComponent
            };
        }
        throw new Error(`Icon not found: ${pascalName}`);
    }
    catch (error) {
        console.warn(`Failed to load icon "${name}":`, error);
        const { HelpCircle } = await import('lucide-react');
        return {
            default: HelpCircle
        };
    }
}
/**
 * Get Lucide icon component by name (synchronous cache lookup)
 */
function getIconComponent(name) {
    if (iconCache.has(name)) {
        return iconCache.get(name);
    }
    const LazyIcon = lazy(() => loadIconComponent(name));
    iconCache.set(name, LazyIcon);
    return LazyIcon;
}
/**
 * IconAtom Component
 */
export const IconAtom = ({ name, size = 'md', color = 'default', strokeWidth = 2, className, }) => {
    const IconComponent = getIconComponent(name);
    const pixelSize = SIZE_VALUES[size];
    return (_jsx("span", { className: cn('inline-flex items-center justify-center', COLOR_CLASSES[color], className), "data-atom": "icon", "data-icon": name, "data-size": size, children: _jsx(IconComponent, { size: pixelSize, strokeWidth: strokeWidth }) }));
};
export default IconAtom;
