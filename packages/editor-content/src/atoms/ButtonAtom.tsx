/**
 * ButtonAtom - Themed Button Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * Primary variant uses OKLCH gradient for a polished look.
 *
 * Key Principle:
 * - The user CANNOT style this button individually
 * - They change the Global Theme, and ALL buttons update
 * - This ensures brand consistency across the entire site
 */

import { cn } from '../utils/cn';

export interface ButtonAtomProps {
  /** Button text */
  label: string;
  /** Visual variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Optional icon (renders before label) */
  icon?: React.ReactNode;
  /** Click handler (for preview mode) */
  onClick?: () => void;
  /** Additional className */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Size class mappings
 */
const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
} as const;

/**
 * Variant class mappings using theme-* theme colors
 * Note: Primary variant background is handled via inline style for OKLCH gradient
 */
const VARIANT_CLASSES = {
  primary: 'text-theme-primary-foreground hover:brightness-105',
  secondary: 'bg-theme-secondary text-theme-secondary-foreground hover:opacity-90',
  outline: 'bg-transparent text-theme-primary border-2 border-theme-primary hover:bg-theme-primary/10',
  ghost: 'bg-transparent text-theme-foreground hover:bg-theme-muted',
} as const;

/**
 * ButtonAtom Component
 *
 * Uses Tailwind classes with theme-* prefixed colors for theming.
 * Primary variant uses OKLCH gradient (lighter at top, primary at bottom).
 */
export const ButtonAtom: React.FC<ButtonAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  onClick,
  className,
  disabled = false,
}) => {
  // Build style object - primary variant gets OKLCH gradient
  const style: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
  };

  if (variant === 'primary') {
    // Use CSS relative color syntax to create gradient
    // Top: primary with +10% lightness, Bottom: primary color
    style.background = `linear-gradient(
      to bottom,
      oklch(from var(--color-theme-primary-raw) calc(l + 0.04) c h),
      var(--color-theme-primary-raw)
    )`;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        // Base styles
        'inline-flex items-center justify-center gap-2',
        'leading-none',
        'rounded-[var(--radius-theme)]',
        'transition-all duration-150',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-theme-primary',
        'active:scale-[0.98]',
        'select-none',
        // Disabled state
        disabled && 'opacity-50 cursor-not-allowed',
        !disabled && 'cursor-pointer',
        // Size classes
        SIZE_CLASSES[size],
        // Variant classes
        VARIANT_CLASSES[variant],
        className
      )}
      style={style}
      data-atom="button"
      data-variant={variant}
      data-size={size}
    >
      {icon && <span className="button-icon">{icon}</span>}
      <span>{label}</span>
    </button>
  );
};

export default ButtonAtom;
