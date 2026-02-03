/**
 * BadgeAtom - Themed Badge Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */

import { cn } from '../utils/cn';

export interface BadgeAtomProps {
  /** Badge text */
  label: string;
  /** Visual variant */
  variant?: 'primary' | 'secondary' | 'accent' | 'outline';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Additional className */
  className?: string;
}

/**
 * Size class mappings
 */
const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
} as const;

/**
 * Variant class mappings using theme-* theme colors
 */
const VARIANT_CLASSES = {
  primary: 'bg-theme-primary text-theme-primary-foreground',
  secondary: 'bg-theme-secondary text-theme-secondary-foreground',
  accent: 'bg-theme-accent text-theme-accent-foreground',
  outline: 'bg-transparent text-theme-foreground border border-theme-border',
} as const;

/**
 * BadgeAtom Component
 */
export const BadgeAtom: React.FC<BadgeAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  className,
}) => {
  return (
    <span
      className={cn(
        // Base styles
        'inline-flex items-center justify-center',
        'font-medium leading-tight',
        'rounded-[var(--radius-theme)]',
        'whitespace-nowrap select-none',
        // Size classes
        SIZE_CLASSES[size],
        // Variant classes
        VARIANT_CLASSES[variant],
        className
      )}
      style={{
        fontFamily: 'var(--font-theme-body)',
      }}
      data-atom="badge"
      data-variant={variant}
      data-size={size}
    >
      {label}
    </span>
  );
};

export default BadgeAtom;
