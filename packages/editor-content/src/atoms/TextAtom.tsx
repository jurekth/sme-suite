import { cn } from '../utils/cn';

export type HeadingSize = 'L' | 'XL' | '2XL' | '3XL';
export type ParagraphSize = 'SM' | 'Base' | 'LG';
export type EyebrowSize = 'SM' | 'Base';

export interface TextAtomProps {
  content: string;
  as?: 'heading' | 'paragraph' | 'eyebrow';
  size?: HeadingSize | ParagraphSize | EyebrowSize;
  align?: 'left' | 'center' | 'right';
  pretty?: boolean;
  className?: string;
}

const HEADING_SIZE_CLASSES = {
  L: 'text-3xl sm:text-4xl',
  XL: 'text-4xl sm:text-5xl',
  '2XL': 'text-5xl sm:text-6xl',
  '3XL': 'text-6xl sm:text-7xl',
} as const;

const PARAGRAPH_SIZE_CLASSES = {
  SM: 'text-sm leading-6',
  Base: 'text-base leading-7',
  LG: 'text-lg leading-8 sm:text-xl',
} as const;

const EYEBROW_SIZE_CLASSES = {
  SM: 'text-xs',
  Base: 'text-sm',
} as const;

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export const TextAtom: React.FC<TextAtomProps> = ({
  content,
  as = 'paragraph',
  size = as === 'heading' ? 'XL' : as === 'eyebrow' ? 'SM' : 'Base',
  align,
  pretty = false,
  className,
}) => {
  if (as === 'heading') {
    return (
      <h2
        className={cn(
          'm-0 font-semibold leading-[0.95] tracking-tight text-neutral-950',
          HEADING_SIZE_CLASSES[size as HeadingSize],
          align && ALIGN_CLASSES[align],
          pretty && 'text-balance',
          className
        )}
        data-atom="text"
        data-text-type={as}
        data-text-size={size}
      >
        {content}
      </h2>
    );
  }

  if (as === 'eyebrow') {
    return (
      <p
        className={cn(
          'm-0 font-semibold uppercase tracking-[0.18em] text-indigo-600',
          EYEBROW_SIZE_CLASSES[size as EyebrowSize],
          align && ALIGN_CLASSES[align],
          className
        )}
        data-atom="text"
        data-text-type={as}
        data-text-size={size}
      >
        {content}
      </p>
    );
  }

  return (
    <p
      className={cn(
        'm-0 text-neutral-600',
        PARAGRAPH_SIZE_CLASSES[size as ParagraphSize],
        align && ALIGN_CLASSES[align],
        pretty && 'text-pretty',
        className
      )}
      data-atom="text"
      data-text-type={as}
      data-text-size={size}
    >
      {content}
    </p>
  );
};

export default TextAtom;
