/**
 * IconAtom - Themed Icon Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */

import { cn } from '../utils/cn';
import { lazy, Suspense } from 'react';

export interface IconAtomProps {
  /** Icon name from Lucide icons (e.g., "ArrowRight", "Check", "Star") */
  name: string;
  /** Size in pixels */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Color variant */
  color?: 'default' | 'muted' | 'primary' | 'secondary' | 'accent';
  /** Stroke width */
  strokeWidth?: number;
  /** Additional className */
  className?: string;
}

/**
 * Size mappings in pixels
 */
const SIZE_VALUES = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

/**
 * Color class mappings using theme-* theme colors
 */
const COLOR_CLASSES = {
  default: 'text-theme-foreground',
  muted: 'text-theme-muted-foreground',
  primary: 'text-theme-primary',
  secondary: 'text-theme-secondary',
  accent: 'text-theme-accent',
} as const;

/**
 * Icon cache to avoid repeated dynamic imports
 */
const iconCache = new Map<string, React.LazyExoticComponent<React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>>>();

/**
 * Get Lucide icon component by name using dynamic import
 * Returns a fallback icon if not found
 */
async function loadIconComponent(
  name: string
): Promise<{ default: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> }> {
  try {
    const iconModule = await import('lucide-react');

    // Convert common formats to PascalCase
    const pascalName = name
      .replace(/-./g, (match) => match[1]?.toUpperCase() ?? '')
      .replace(/^./, (match) => match.toUpperCase());

    const IconComponent = (iconModule as Record<string, unknown>)[pascalName];

    if (typeof IconComponent === 'function') {
      return {
        default: IconComponent as React.ComponentType<{
          size?: number;
          strokeWidth?: number;
          className?: string;
        }>
      };
    }

    throw new Error(`Icon not found: ${pascalName}`);
  } catch (error) {
    console.warn(`Failed to load icon "${name}":`, error);
    const { HelpCircle } = await import('lucide-react');
    return {
      default: HelpCircle as React.ComponentType<{
        size?: number;
        strokeWidth?: number;
        className?: string;
      }>
    };
  }
}

/**
 * Get Lucide icon component by name (synchronous cache lookup)
 */
function getIconComponent(
  name: string
): React.LazyExoticComponent<React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> {
  if (iconCache.has(name)) {
    return iconCache.get(name)!;
  }

  const LazyIcon = lazy(() => loadIconComponent(name));
  iconCache.set(name, LazyIcon);
  return LazyIcon;
}

/**
 * IconAtom Component
 */
export const IconAtom: React.FC<IconAtomProps> = ({
  name,
  size = 'md',
  color = 'default',
  strokeWidth = 2,
  className,
}) => {
  const IconComponent = getIconComponent(name);
  const pixelSize = SIZE_VALUES[size];

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center',
        COLOR_CLASSES[color],
        className
      )}
      data-atom="icon"
      data-icon={name}
      data-size={size}
    >
      <IconComponent size={pixelSize} strokeWidth={strokeWidth} />
    </span>
  );
};

export default IconAtom;
