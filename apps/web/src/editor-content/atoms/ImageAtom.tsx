/**
 * ImageAtom - Themed Image Component
 *
 * Uses Tailwind classes with theme-* color utilities for captions.
 * Border radius uses CSS variable.
 */

import { cn } from '@/lib/utils';

export interface ImageAtomProps {
  /** Image source URL */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** Aspect ratio */
  aspectRatio?: 'auto' | 'square' | '16/9' | '4/3' | '3/2' | '21/9';
  /** Object fit behavior */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none';
  /** Border radius variant */
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  /** Optional caption */
  caption?: string;
  /** Width constraint */
  width?: 'auto' | 'full' | string;
  /** Additional className */
  className?: string;
}

/**
 * Aspect ratio class mappings
 */
const ASPECT_CLASSES = {
  auto: '',
  square: 'aspect-square',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '21/9': 'aspect-[21/9]',
} as const;

/**
 * Object fit class mappings
 */
const FIT_CLASSES = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  none: 'object-none',
} as const;

/**
 * Border radius class mappings (uses CSS variable for consistency)
 */
const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-[var(--radius-theme)]',
  lg: 'rounded-lg',
  full: 'rounded-full',
} as const;

/**
 * ImageAtom Component
 */
export const ImageAtom: React.FC<ImageAtomProps> = ({
  src,
  alt,
  aspectRatio = 'auto',
  objectFit = 'cover',
  rounded = 'md',
  caption,
  width = 'full',
  className,
}) => {
  const widthClass = width === 'full' ? 'w-full' : width === 'auto' ? 'w-auto' : '';
  const widthStyle = !['full', 'auto'].includes(width) ? { width } : undefined;

  return (
    <figure
      className={cn('flex flex-col m-0', widthClass, className)}
      style={widthStyle}
      data-atom="image"
      data-aspect={aspectRatio}
      data-rounded={rounded}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          'w-full block',
          aspectRatio !== 'auto' && 'h-auto',
          ASPECT_CLASSES[aspectRatio],
          FIT_CLASSES[objectFit],
          ROUNDED_CLASSES[rounded]
        )}
      />
      {caption && (
        <figcaption
          className="text-sm text-theme-muted-foreground mt-2 text-center"
          style={{ fontFamily: 'var(--font-theme-body)' }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

export default ImageAtom;
