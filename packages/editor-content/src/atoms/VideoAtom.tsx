import { cn } from '../utils/cn';
import type {
  VideoAspectRatio,
  VideoProvider,
  VideoRounded,
} from './options';

export interface VideoAtomProps {
  videoSrc?: string;
  videoProvider?: VideoProvider;
  videoId?: string;
  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  showControls?: boolean;
  aspectRatio?: VideoAspectRatio;
  rounded?: VideoRounded;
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
} satisfies Record<VideoAspectRatio, string>;

const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
  full: 'rounded-full',
} satisfies Record<VideoRounded, string>;

function buildEmbedUrl(
  provider: VideoProvider,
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
  rounded = 'lg',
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
        'w-full overflow-hidden bg-neutral-950 ring-1 ring-neutral-950/10 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_18px_48px_rgba(15,23,42,0.08)]',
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
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Embedded video"
          style={{ border: 0 }}
        />
      ) : resolvedSrc ? (
        <video
          src={resolvedSrc}
          poster={resolvedPoster || undefined}
          autoPlay={autoplay}
          muted={muted}
          loop={loop}
          controls={showControls}
          className="h-full w-full object-cover"
        >
          Your browser does not support the video tag.
        </video>
      ) : (
        <div className="flex h-full min-h-32 w-full items-center justify-center bg-gradient-to-br from-neutral-900 to-neutral-800 text-sm font-medium text-white/60">
          No video selected
        </div>
      )}
    </div>
  );
};

export default VideoAtom;
