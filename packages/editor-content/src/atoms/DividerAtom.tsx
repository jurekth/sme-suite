import { cn } from '../utils/cn';

export interface DividerAtomProps {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'solid' | 'dashed' | 'dotted';
  thickness?: 'thin' | 'medium' | 'thick';
  color?: 'default' | 'muted' | 'primary' | 'accent';
  length?: 'full' | '3/4' | '1/2' | '1/4';
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
}

const THICKNESS_CLASSES = {
  thin: 'border-[1px]',
  medium: 'border-2',
  thick: 'border-[3px]',
} as const;

const STYLE_CLASSES = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
} as const;

const COLOR_CLASSES = {
  default: 'border-neutral-200',
  muted: 'border-neutral-100',
  primary: 'border-indigo-200',
  accent: 'border-sky-200',
} as const;

const LENGTH_CLASSES = {
  full: 'w-full',
  '3/4': 'mx-auto w-3/4',
  '1/2': 'mx-auto w-1/2',
  '1/4': 'mx-auto w-1/4',
} as const;

const SPACING_CLASSES = {
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-8',
} as const;

export const DividerAtom: React.FC<DividerAtomProps> = ({
  orientation = 'horizontal',
  variant = 'solid',
  thickness = 'thin',
  color = 'default',
  length = 'full',
  spacing = 'md',
  className,
}) => {
  if (orientation === 'vertical') {
    return (
      <hr
        className={cn(
          'mx-2 h-full self-stretch border-l border-t-0',
          THICKNESS_CLASSES[thickness],
          STYLE_CLASSES[variant],
          COLOR_CLASSES[color],
          className
        )}
        aria-orientation="vertical"
        data-atom="divider"
        data-orientation="vertical"
      />
    );
  }

  return (
    <hr
      className={cn(
        'border-t border-l-0',
        THICKNESS_CLASSES[thickness],
        STYLE_CLASSES[variant],
        COLOR_CLASSES[color],
        LENGTH_CLASSES[length],
        SPACING_CLASSES[spacing],
        className
      )}
      aria-orientation="horizontal"
      data-atom="divider"
      data-orientation="horizontal"
      data-variant={variant}
    />
  );
};

export default DividerAtom;
