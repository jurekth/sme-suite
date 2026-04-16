/**
 * LinkAtom - Themed Link Component
 *
 * Uses theme CSS variables for richer states while staying brand-driven.
 */

import { cn } from '../utils/cn';

export interface LinkAtomProps {
  /** Link text */
  label: string;
  /** Target URL */
  href: string;
  /** Visual variant */
  variant?: 'default' | 'muted' | 'primary' | 'underline';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Open in new tab */
  openInNewTab?: boolean;
  /** Optional icon (renders after label) */
  icon?: React.ReactNode;
  /** Additional className */
  className?: string;
}

/**
 * Size class mappings
 */
const SIZE_CLASSES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
} as const;

function getVariantStyle(variant: NonNullable<LinkAtomProps['variant']>): React.CSSProperties {
  switch (variant) {
    case 'muted':
      return {
        background: 'transparent',
        color: 'var(--color-theme-muted-foreground-raw)',
      };
    case 'primary':
      return {
        color: 'var(--color-theme-primary-raw)',
      };
    case 'underline':
      return {
        background: 'transparent',
        color: 'var(--color-theme-foreground-raw)',
      };
    case 'default':
    default:
      return {
        background: 'transparent',
        color: 'var(--color-theme-foreground-raw)',
      };
  }
}

/**
 * LinkAtom Component
 */
export const LinkAtom: React.FC<LinkAtomProps> = ({
  label,
  href,
  variant = 'default',
  size = 'md',
  openInNewTab = false,
  icon,
  className,
}) => {
  return (
    <a
      href={href}
      target={openInNewTab ? '_blank' : undefined}
      rel={openInNewTab ? 'noopener noreferrer' : undefined}
      className={cn(
        'inline-flex items-center gap-1',
        'font-medium',
        'transition-all duration-150',
        'cursor-pointer',
        variant === 'underline'
          ? 'underline underline-offset-2 hover:opacity-80'
          : 'hover:underline hover:opacity-80',
        SIZE_CLASSES[size],
        className
      )}
      style={{
        fontFamily: 'var(--font-theme-body)',
        ...getVariantStyle(variant),
      }}
      data-atom="link"
      data-variant={variant}
      data-size={size}
    >
      <span>{label}</span>
      {icon && <span className="link-icon">{icon}</span>}
    </a>
  );
};

export default LinkAtom;
