import { cn } from '../utils/cn';

export interface ButtonAtomProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

const SIZE_CLASSES = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-3.5 py-2.5 text-sm',
  lg: 'px-4 py-3 text-base',
} as const;

const VARIANT_CLASSES = {
  primary: 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-500',
  secondary: 'bg-white text-gray-900 ring-1 ring-gray-900/10 hover:bg-gray-50',
  outline: 'bg-white text-gray-900 ring-1 ring-gray-900/10 hover:bg-gray-50',
  ghost: 'bg-transparent text-gray-900 hover:text-indigo-600',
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
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      data-atom="button"
      data-variant={variant}
      data-size={size}
    >
      {icon ? <span>{icon}</span> : null}
      <span>{label}</span>
    </button>
  );
};

export default ButtonAtom;
