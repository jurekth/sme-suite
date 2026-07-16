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
  objectPosition?: string;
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
  objectPosition,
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
          style={objectPosition ? { objectPosition } : undefined}
          className={cn(
            'block w-full bg-theme-muted ring-1 ring-theme-border',
            ASPECT_CLASSES[aspectRatio],
            FIT_CLASSES[objectFit],
            ROUNDED_CLASSES[rounded]
          )}
        />
      ) : (
        <div
          aria-label={alt}
          className={cn(
            'flex w-full items-center justify-center bg-theme-muted text-sm font-medium text-theme-muted-foreground ring-1 ring-theme-border',
            ASPECT_CLASSES[aspectRatio],
            ROUNDED_CLASSES[rounded]
          )}
        >
          Image
        </div>
      )}

      {caption ? (
        <figcaption className="mt-3 text-sm text-theme-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

export default ImageAtom;
