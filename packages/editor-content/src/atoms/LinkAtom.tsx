import { cn } from '../utils/cn';
import { resolveLinkTarget, type LinkTargetProps } from './link-target';
import type { LinkSize, LinkVariant } from './options';

export interface LinkAtomProps extends LinkTargetProps {
  label: string;
  variant?: LinkVariant;
  size?: LinkSize;
  icon?: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
} satisfies Record<LinkSize, string>;

const VARIANT_CLASSES = {
  default: 'font-semibold text-neutral-950 hover:text-indigo-600',
  muted: 'font-medium text-neutral-500 hover:text-neutral-900',
  primary: 'font-semibold text-indigo-600 hover:text-indigo-500',
  underline: 'font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-4 hover:text-indigo-600',
} satisfies Record<LinkVariant, string>;

export const LinkAtom: React.FC<LinkAtomProps> = ({
  label,
  href,
  variant = 'default',
  size = 'md',
  openInNewTab = false,
  linkType = 'url',
  pageSlug,
  icon,
  className,
}) => {
  const target = resolveLinkTarget({ linkType, href, pageSlug, openInNewTab });

  return (
    <a
      href={target.href ?? '#'}
      target={target.target}
      rel={target.rel}
      className={cn(
        'inline-flex items-center gap-1.5 transition-colors',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className
      )}
      data-atom="link"
      data-variant={variant}
      data-size={size}
    >
      <span>{label}</span>
      {icon ? <span className="opacity-70">{icon}</span> : null}
    </a>
  );
};

export default LinkAtom;
