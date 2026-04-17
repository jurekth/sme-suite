/**
 * BadgeAtom - Themed Badge Component
 *
 * Surface treatment follows [data-button-style] CSS rules for
 * consistency with the button system.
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

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
} as const;

export const BadgeAtom: React.FC<BadgeAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  className,
}) => {
  const style: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
    background: variant === 'primary' ? 'var(--btn-primary-bg)' : variant === 'secondary' ? 'var(--btn-secondary-bg)' : variant === 'accent' ? 'var(--color-theme-accent-raw)' : 'var(--btn-outline-bg)',
    color: variant === 'primary' ? 'var(--btn-primary-text)' : variant === 'secondary' ? 'var(--btn-secondary-text)' : variant === 'accent' ? 'var(--color-theme-accent-foreground-raw)' : 'var(--btn-outline-text)',
    borderColor: variant === 'primary' ? 'var(--btn-primary-border)' : variant === 'secondary' ? 'var(--btn-secondary-border)' : variant === 'accent' ? 'transparent' : 'var(--btn-outline-border)',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center',
        'font-medium leading-tight',
        'rounded-btn',
        'whitespace-nowrap select-none border-2 border-solid',
        SIZE_CLASSES[size],
        className
      )}
      style={style}
      data-atom="badge"
      data-variant={variant}
      data-size={size}
    >
      {label}
    </span>
  );
};

export default BadgeAtom;