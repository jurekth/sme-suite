import { cn } from '../utils/cn';
import type {
  ImageAspectRatio,
  ImageObjectFit,
  ImageRounded,
} from './options';

export interface ImageAtomProps {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  aspectRatio?: ImageAspectRatio;
  objectFit?: ImageObjectFit;
  rounded?: ImageRounded;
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
} satisfies Record<ImageAspectRatio, string>;

const FIT_CLASSES = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  none: 'object-none',
} satisfies Record<ImageObjectFit, string>;

const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
  full: 'rounded-full',
} satisfies Record<ImageRounded, string>;

export const ImageAtom: React.FC<ImageAtomProps> = ({
  mediaId,
  mediaUrl,
  alt,
  aspectRatio = '4/3',
  objectFit = 'cover',
  rounded = 'lg',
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
            'block w-full bg-neutral-100 ring-1 ring-neutral-950/10 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_18px_48px_rgba(15,23,42,0.08)]',
            ASPECT_CLASSES[aspectRatio],
            FIT_CLASSES[objectFit],
            ROUNDED_CLASSES[rounded]
          )}
        />
      ) : (
        <div
          aria-label={alt}
          className={cn(
            'flex w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-medium text-neutral-400 ring-1 ring-neutral-950/10',
            ASPECT_CLASSES[aspectRatio],
            ROUNDED_CLASSES[rounded]
          )}
        >
          Image
        </div>
      )}

      {caption ? (
        <figcaption className="mt-3 text-sm text-neutral-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

export default ImageAtom;
