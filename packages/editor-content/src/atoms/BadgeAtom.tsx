import { cn } from '../utils/cn';

export interface BadgeAtomProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'px-2.5 py-1 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
} as const;

const VARIANT_CLASSES = {
  primary: 'bg-indigo-600 text-white',
  secondary: 'bg-gray-100 text-gray-900',
  accent: 'bg-indigo-50 text-indigo-700',
  outline: 'bg-white text-gray-900 ring-1 ring-gray-900/10',
} as const;

export const BadgeAtom: React.FC<BadgeAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className
      )}
      data-atom="badge"
      data-variant={variant}
      data-size={size}
    >
      {label}
    </span>
  );
};

export default BadgeAtom;
