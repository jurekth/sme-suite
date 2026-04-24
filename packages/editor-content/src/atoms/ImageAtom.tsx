import { cn } from '../utils/cn';

export interface ImageAtomProps {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  aspectRatio?: 'auto' | 'square' | '16/9' | '4/3' | '3/2' | '21/9';
  objectFit?: 'cover' | 'contain' | 'fill' | 'none';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  caption?: string;
  width?: 'auto' | 'full' | string;
  className?: string;
}

const ASPECT_CLASSES = {
  auto: '',
  square: 'aspect-square',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '21/9': 'aspect-[21/9]',
} as const;

const FIT_CLASSES = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  none: 'object-none',
} as const;

const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
  full: 'rounded-full',
} as const;

export const ImageAtom: React.FC<ImageAtomProps> = ({
  mediaId,
  mediaUrl,
  alt,
  aspectRatio = '4/3',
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
      className={cn('m-0', widthClass, className)}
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
            'block w-full bg-gray-50 ring-1 ring-gray-900/10',
            ASPECT_CLASSES[aspectRatio],
            FIT_CLASSES[objectFit],
            ROUNDED_CLASSES[rounded]
          )}
        />
      ) : (
        <div
          aria-label={alt}
          className={cn(
            'flex w-full items-center justify-center bg-gray-100 text-sm text-gray-400 ring-1 ring-gray-900/10',
            ASPECT_CLASSES[aspectRatio],
            ROUNDED_CLASSES[rounded]
          )}
        >
          Image
        </div>
      )}

      {caption ? (
        <figcaption className="mt-2 text-sm text-gray-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

export default ImageAtom;
