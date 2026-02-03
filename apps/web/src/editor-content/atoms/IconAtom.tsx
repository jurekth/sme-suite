/**
 * IconAtom - Themed Icon Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */

import { cn } from '@/lib/utils';
//import * as LucideIcons from 'lucide-react';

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

const LucideIcons: any = {};

/**
 * Get Lucide icon component by name
 * Returns a fallback icon if not found
 */
function getIconComponent(
  name: string
): React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> {
  // Convert common formats to PascalCase
  const pascalName = name
    .replace(/-./g, (match) => match[1].toUpperCase())
    .replace(/^./, (match) => match.toUpperCase());

  const IconComponent = (LucideIcons as Record<string, unknown>)[pascalName];

  if (typeof IconComponent === 'function') {
    return IconComponent as React.ComponentType<{
      size?: number;
      strokeWidth?: number;
      className?: string;
    }>;
  }

  // Fallback to a generic icon
  return LucideIcons.HelpCircle;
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
