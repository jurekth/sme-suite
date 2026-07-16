import { cn } from '../utils/cn';
import type {
  DividerColor,
  DividerLength,
  DividerOrientation,
  DividerSpacing,
  DividerThickness,
  DividerVariant,
} from './options';

export interface DividerAtomProps {
  orientation?: DividerOrientation;
  variant?: DividerVariant;
  thickness?: DividerThickness;
  color?: DividerColor;
  length?: DividerLength;
  spacing?: DividerSpacing;
  className?: string;
}

const THICKNESS_CLASSES = {
  thin: 'border-[1px]',
  medium: 'border-2',
  thick: 'border-[3px]',
} satisfies Record<DividerThickness, string>;

const STYLE_CLASSES = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
} satisfies Record<DividerVariant, string>;

const COLOR_CLASSES = {
  default: 'border-theme-border',
  muted: 'border-theme-border/60',
  primary: 'border-theme-primary/25',
  accent: 'border-theme-accent/25',
} satisfies Record<DividerColor, string>;

const LENGTH_CLASSES = {
  full: 'w-full',
  '3/4': 'mx-auto w-3/4',
  '1/2': 'mx-auto w-1/2',
  '1/4': 'mx-auto w-1/4',
} satisfies Record<DividerLength, string>;

const SPACING_CLASSES = {
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-8',
} satisfies Record<DividerSpacing, string>;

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
