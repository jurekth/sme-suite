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
  sm: 'text-sm/6',
  md: 'text-base',
  lg: 'text-lg',
} as const;

const VARIANT_CLASSES = {
  default: 'font-semibold text-gray-900 hover:text-indigo-600',
  muted: 'font-medium text-gray-600 hover:text-gray-900',
  primary: 'font-semibold text-indigo-600 hover:text-indigo-500',
  underline: 'font-semibold text-gray-900 underline underline-offset-4 hover:text-indigo-600',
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
  return (
    <a
      href={href}
      target={openInNewTab ? '_blank' : undefined}
      rel={openInNewTab ? 'noopener noreferrer' : undefined}
      className={cn(
        'inline-flex items-center gap-1 transition-colors',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className
      )}
      data-atom="link"
      data-variant={variant}
      data-size={size}
    >
      <span>{label}</span>
      {icon ? <span>{icon}</span> : null}
    </a>
  );
};

export default LinkAtom;
