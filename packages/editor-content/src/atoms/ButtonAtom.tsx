/**
 * ButtonAtom - Themed Button Component
 *
 * Uses Tailwind classes for layout + CSS variable references in style
 * for the variant-specific colors/effects. Visual style (gradient, flat,
 * skeuomorphic, outline, pill) is driven by [data-button-style] CSS rules
 * on the canvas container, which set --btn-* CSS variables.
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

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
} as const;

export const ButtonAtom: React.FC<ButtonAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  onClick,
  className,
  disabled = false,
}) => {
  const v = variant;
  const style: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
    background: v === 'primary' ? 'var(--btn-primary-bg)' : v === 'secondary' ? 'var(--btn-secondary-bg)' : v === 'outline' ? 'var(--btn-outline-bg)' : 'var(--btn-ghost-bg)',
    color: v === 'primary' ? 'var(--btn-primary-text)' : v === 'secondary' ? 'var(--btn-secondary-text)' : v === 'outline' ? 'var(--btn-outline-text)' : 'var(--btn-ghost-text)',
    borderColor: v === 'primary' ? 'var(--btn-primary-border)' : v === 'secondary' ? 'var(--btn-secondary-border)' : v === 'outline' ? 'var(--btn-outline-border)' : 'var(--btn-ghost-border)',
    boxShadow: v === 'primary' ? 'var(--btn-primary-shadow)' : v === 'secondary' ? 'var(--btn-secondary-shadow)' : v === 'outline' ? 'var(--btn-outline-shadow)' : 'var(--btn-ghost-shadow)',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'leading-none border-2 border-solid',
        'rounded-btn',
        'transition-all duration-150',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-theme-primary',
        'active:scale-[0.98]',
        'select-none',
        !disabled && 'cursor-pointer',
        disabled && 'opacity-50 cursor-not-allowed',
        SIZE_CLASSES[size],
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