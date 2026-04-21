import { cn } from '../utils/cn';

export interface VideoAtomProps {
  videoSrc?: string;
  videoProvider?: 'youtube' | 'vimeo' | 'self-hosted';
  videoId?: string;
  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  showControls?: boolean;
  aspectRatio?: 'auto' | '16/9' | '4/3' | '1/1' | '21/9';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  mediaId?: string;
  mediaUrl?: string;
  posterMediaId?: string;
  posterUrl?: string;
  className?: string;
}

const ASPECT_CLASSES = {
  auto: '',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '21/9': 'aspect-[21/9]',
} as const;

const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-[var(--radius-theme)]',
  lg: 'rounded-lg',
  full: 'rounded-full',
} as const;

function buildEmbedUrl(
  provider: NonNullable<VideoAtomProps['videoProvider']>,
  videoId: string,
  autoplay: boolean,
  muted: boolean,
  loop: boolean
): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    muted: muted ? '1' : '0',
    loop: loop ? '1' : '0',
    rel: '0',
  });

  switch (provider) {
    case 'youtube':
      return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
    default:
      return videoId;
  }
}

export const VideoAtom: React.FC<VideoAtomProps> = ({
  videoSrc,
  videoProvider = 'self-hosted',
  videoId,
  poster,
  mediaId,
  mediaUrl,
  posterMediaId,
  posterUrl,
  autoplay = false,
  muted = false,
  loop = false,
  aspectRatio = '16/9',
  rounded = 'md',
  showControls = true,
  className,
}) => {
  const isEmbed = videoProvider === 'youtube' || videoProvider === 'vimeo';
  const resolvedSrc = isEmbed && videoId
    ? buildEmbedUrl(videoProvider, videoId, autoplay, muted, loop)
    : (mediaUrl ?? videoSrc ?? '');
  const resolvedPoster = posterUrl ?? poster;

  return (
    <div
      className={cn(
        'overflow-hidden w-full',
        ASPECT_CLASSES[aspectRatio],
        ROUNDED_CLASSES[rounded],
        className
      )}
      data-atom="video"
      data-provider={videoProvider}
      data-media-id={mediaId}
      data-poster-media-id={posterMediaId}
    >
      {isEmbed ? (
        <iframe
          src={resolvedSrc}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Embedded video"
          style={{ border: 0 }}
        />
      ) : (
        resolvedSrc ? (
          <video
            src={resolvedSrc}
            poster={resolvedPoster || undefined}
            autoPlay={autoplay}
            muted={muted}
            loop={loop}
            controls={showControls}
            className="w-full h-full object-cover"
          >
            Your browser does not support the video tag.
          </video>
        ) : (
          <div className="flex h-full min-h-32 w-full items-center justify-center bg-black/5 text-sm text-black/45">
            No video selected
          </div>
        )
      )}
    </div>
  );
};

export default VideoAtom;
