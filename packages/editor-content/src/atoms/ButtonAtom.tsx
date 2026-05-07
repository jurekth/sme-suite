import { cn } from '../utils/cn';
import { resolveLinkTarget, type LinkTargetProps } from './link-target';
import type { ButtonSize, ButtonVariant } from './options';

export interface ButtonAtomProps extends LinkTargetProps {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

const SIZE_CLASSES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
} satisfies Record<ButtonSize, string>;

const VARIANT_CLASSES = {
  primary:
    'bg-theme-primary text-theme-primary-foreground shadow-[0_1px_1px_rgba(15,23,42,0.06),0_14px_32px_rgba(15,23,42,0.14)] hover:bg-neutral-800',
  secondary:
    'bg-white text-neutral-950 ring-1 ring-neutral-200 shadow-sm hover:bg-neutral-50',
  outline:
    'bg-transparent text-neutral-950 ring-1 ring-neutral-200 hover:bg-neutral-50',
  ghost:
    'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950',
} satisfies Record<ButtonVariant, string>;

export const ButtonAtom: React.FC<ButtonAtomProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  onClick,
  className,
  disabled = false,
  linkType = 'url',
  href,
  pageSlug,
  openInNewTab = false,
}) => {
  const target = resolveLinkTarget({ linkType, href, pageSlug, openInNewTab });
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-200',
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    disabled && 'cursor-not-allowed opacity-50',
    !disabled && variant !== 'ghost' && 'hover:-translate-y-0.5',
    className
  );
  const content = (
    <>
      {icon ? <span className="opacity-80">{icon}</span> : null}
      <span>{label}</span>
    </>
  );

  if (target.href && !disabled) {
    return (
      <a
        href={target.href}
        target={target.target}
        rel={target.rel}
        onClick={onClick}
        className={classes}
        data-atom="button"
        data-variant={variant}
        data-size={size}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classes}
      data-atom="button"
      data-variant={variant}
      data-size={size}
    >
      {content}
    </button>
  );
};

export default ButtonAtom;
