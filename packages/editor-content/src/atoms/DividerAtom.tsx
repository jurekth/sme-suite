/**
 * DividerAtom - Themed Divider Component
 *
 * Uses Tailwind classes with theme-* color utilities.
 * NO inline styles for colors - everything via CSS variables.
 */

import { cn } from '../utils/cn';

export interface DividerAtomProps {
  /** Orientation of the divider */
  orientation?: 'horizontal' | 'vertical';
  /** Visual variant */
  variant?: 'solid' | 'dashed' | 'dotted';
  /** Thickness */
  thickness?: 'thin' | 'medium' | 'thick';
  /** Color variant */
  color?: 'default' | 'muted' | 'primary' | 'accent';
  /** Length (width for horizontal, height for vertical) */
  length?: 'full' | '3/4' | '1/2' | '1/4';
  /** Spacing around the divider */
  spacing?: 'sm' | 'md' | 'lg';
  /** Additional className */
  className?: string;
}

/**
 * Thickness class mappings
 */
const THICKNESS_CLASSES = {
  thin: 'border-[1px]',
  medium: 'border-2',
  thick: 'border-4',
} as const;

/**
 * Border style class mappings
 */
const STYLE_CLASSES = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
} as const;

/**
 * Color class mappings using theme-* theme colors
 */
const COLOR_CLASSES = {
  default: 'border-theme-border',
  muted: 'border-theme-muted',
  primary: 'border-theme-primary',
  accent: 'border-theme-accent',
} as const;

/**
 * Length class mappings
 */
const LENGTH_CLASSES = {
  full: 'w-full',
  '3/4': 'w-3/4 mx-auto',
  '1/2': 'w-1/2 mx-auto',
  '1/4': 'w-1/4 mx-auto',
} as const;

/**
 * Spacing class mappings
 */
const SPACING_CLASSES = {
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-8',
} as const;

/**
 * DividerAtom Component
 */
export const DividerAtom: React.FC<DividerAtomProps> = ({
  orientation = 'horizontal',
  variant = 'solid',
  thickness = 'thin',
  color = 'default',
  length = 'full',
  spacing = 'md',
  className,
}) => {
  const isHorizontal = orientation === 'horizontal';

  if (!isHorizontal) {
    // Vertical divider
    return (
      <hr
        className={cn(
          'h-full border-l border-t-0 self-stretch',
          THICKNESS_CLASSES[thickness],
          STYLE_CLASSES[variant],
          COLOR_CLASSES[color],
          'mx-2',
          className
        )}
        aria-orientation="vertical"
        data-atom="divider"
        data-orientation="vertical"
      />
    );
  }

  // Horizontal divider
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
