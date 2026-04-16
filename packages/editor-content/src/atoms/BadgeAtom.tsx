/**
 * BadgeAtom - Themed Badge Component
 *
 * Uses theme CSS variables for a polished, brand-driven surface treatment.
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

function getVariantStyle(variant: NonNullable<BadgeAtomProps['variant']>): React.CSSProperties {
  switch (variant) {
    case 'secondary':
      return {
        background: 'var(--color-theme-secondary-raw)',
        color: 'var(--color-theme-secondary-foreground-raw)',
      };
    case 'accent':
      return {
        background: 'var(--color-theme-accent-raw)',
        color: 'var(--color-theme-accent-foreground-raw)',
      };
    case 'outline':
      return {
        background: 'transparent',
        borderColor: 'var(--color-theme-border-raw)',
        color: 'var(--color-theme-foreground-raw)',
      };
    case 'primary':
    default:
      return {
        background: 'var(--color-theme-primary-raw)',
        color: 'var(--color-theme-primary-foreground-raw)',
      };
  }
}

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
        'inline-flex items-center justify-center',
        'font-medium leading-tight',
        'rounded-[var(--radius-theme)]',
        'whitespace-nowrap select-none',
        variant === 'outline' && 'border',
        SIZE_CLASSES[size],
        className
      )}
      style={{
        fontFamily: 'var(--font-theme-body)',
        ...getVariantStyle(variant),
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
