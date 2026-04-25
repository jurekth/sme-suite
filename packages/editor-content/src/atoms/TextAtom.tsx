import { cn } from '../utils/cn';
import {
  getDefaultTextSize,
  type EyebrowSize,
  type HeadingSize,
  type ParagraphSize,
  type TextAlign,
} from './options';

interface TextAtomBaseProps {
  content: string;
  align?: TextAlign;
  pretty?: boolean;
  className?: string;
}

export type TextAtomProps =
  | (TextAtomBaseProps & {
    as: 'heading';
    size?: HeadingSize;
  })
  | (TextAtomBaseProps & {
    as?: 'paragraph';
    size?: ParagraphSize;
  })
  | (TextAtomBaseProps & {
    as: 'eyebrow';
    size?: EyebrowSize;
  });

const HEADING_SIZE_CLASSES = {
  lg: 'text-theme-heading-3 tracking-tight leading-[1.05] font-medium font-theme-body',
  xl: 'text-theme-heading-2 tracking-tight leading-[1.05] font-medium font-theme-body',
  '2xl': 'text-theme-heading-1 tracking-tight leading-[1.05] font-medium font-theme-display',
} satisfies Record<HeadingSize, string>;

const PARAGRAPH_SIZE_CLASSES = {
  SM: 'text-[length:var(--text-theme-sm)]',
  Base: 'text-[length:var(--text-theme-base)]',
  LG: 'text-[length:var(--text-theme-lg)]',
} satisfies Record<ParagraphSize, string>;

const EYEBROW_SIZE_CLASSES = {
  SM: 'text-[length:var(--text-theme-sm)]',
  Base: 'text-[length:var(--text-theme-base)]',
} satisfies Record<EyebrowSize, string>;

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} satisfies Record<TextAlign, string>;

export interface TextAtomRenderSpec {
  element: 'h2' | 'p';
  className: string;
  textType: 'heading' | 'paragraph' | 'eyebrow';
  textSize: HeadingSize | ParagraphSize | EyebrowSize;
}

export function getTextAtomRenderSpec(props: TextAtomProps): TextAtomRenderSpec {
  const { align, pretty = false, className } = props;

  if (props.as === 'heading') {
    const resolvedSize = props.size ?? getDefaultTextSize('heading');

    return {
      element: 'h2',
      className: cn(
        HEADING_SIZE_CLASSES[resolvedSize],
        align && ALIGN_CLASSES[align],
        pretty && 'text-balance',
        className,
      ),
      textType: 'heading',
      textSize: resolvedSize,
    };
  }

  if (props.as === 'eyebrow') {
    const resolvedSize = props.size ?? getDefaultTextSize('eyebrow');

    return {
      element: 'p',
      className: cn(
        'm-0 font-semibold uppercase tracking-[0.18em]',
        EYEBROW_SIZE_CLASSES[resolvedSize],
        align && ALIGN_CLASSES[align],
        className,
      ),
      textType: 'eyebrow',
      textSize: resolvedSize,
    };
  }

  const resolvedSize = props.size ?? getDefaultTextSize('paragraph');

  return {
    element: 'p',
    className: cn(
      'm-0 text-neutral-600',
      PARAGRAPH_SIZE_CLASSES[resolvedSize],
      align && ALIGN_CLASSES[align],
      pretty && 'text-pretty',
      className,
    ),
    textType: 'paragraph',
    textSize: resolvedSize,
  };
}

export const TextAtom: React.FC<TextAtomProps> = (props) => {
  const spec = getTextAtomRenderSpec(props);
  const Element = spec.element;

  return (
    <Element
      className={spec.className}
      data-atom="text"
      data-text-type={spec.textType}
      data-text-size={spec.textSize}
    >
      {props.content}
    </Element>
  );
};

export type { EyebrowSize, HeadingSize, ParagraphSize, TextAlign } from './options';
export default TextAtom;
