/**
 * LinkAtom - Themed Link Component
 *
 * pill/outline styles follow [data-button-style] CSS rules.
 */

import { cn } from '../utils/cn';

export interface LinkAtomProps {
  label: string;
  href: string;
  variant?: 'default' | 'muted' | 'primary' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  openInNewTab?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
} as const;

export const LinkAtom: React.FC<LinkAtomProps> = ({
  label,
  href,
  variant = 'default',
  size = 'md',
  openInNewTab = false,
  icon,
  className,
}) => {
  const style: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
    color: variant === 'muted' ? 'var(--color-theme-muted-foreground-raw)' : variant === 'primary' ? 'var(--color-theme-primary-raw)' : 'var(--color-theme-foreground-raw)',
  };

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
      style={style}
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