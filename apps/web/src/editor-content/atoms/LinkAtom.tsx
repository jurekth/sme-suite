/**
 * LinkAtom - Themed Link Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */

import { cn } from '@/lib/utils';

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

/**
 * Variant class mappings using theme-* theme colors
 */
const VARIANT_CLASSES = {
  default: 'text-theme-foreground hover:underline hover:opacity-80',
  muted: 'text-theme-muted-foreground hover:underline hover:opacity-80',
  primary: 'text-theme-primary hover:underline hover:opacity-80',
  underline: 'text-theme-foreground underline underline-offset-2 hover:opacity-80',
} as const;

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
        // Base styles
        'inline-flex items-center gap-1',
        'font-medium',
        'transition-all duration-150',
        'cursor-pointer',
        // Size classes
        SIZE_CLASSES[size],
        // Variant classes
        VARIANT_CLASSES[variant],
        className
      )}
      style={{
        fontFamily: 'var(--font-theme-body)',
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
