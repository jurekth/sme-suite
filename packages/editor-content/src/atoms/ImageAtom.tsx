/**
 * ImageAtom - Themed Image Component
 *
 * Uses Tailwind classes with theme-* color utilities for captions.
 * Border radius uses CSS variable.
 */

import { cn } from '../utils/cn';

export interface ImageAtomProps {
  /** Media library identifier persisted in editor state */
  mediaId?: string;
  /** Resolved image URL used only at render time */
  mediaUrl?: string;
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
  mediaId,
  mediaUrl,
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
      data-media-id={mediaId}
      data-aspect={aspectRatio}
      data-rounded={rounded}
    >
      {mediaUrl ? (
        <img
          src={mediaUrl}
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
      ) : (
        <div
          aria-label={alt}
          className={cn(
            'w-full block bg-black/5 border border-dashed border-black/10',
            ASPECT_CLASSES[aspectRatio],
            ROUNDED_CLASSES[rounded]
          )}
        />
      )}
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
