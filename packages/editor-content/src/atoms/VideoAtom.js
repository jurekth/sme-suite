import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../utils/cn';
const ASPECT_CLASSES = {
    auto: '',
    '16/9': 'aspect-video',
    '4/3': 'aspect-[4/3]',
    '1/1': 'aspect-square',
    '21/9': 'aspect-[21/9]',
};
const ROUNDED_CLASSES = {
    none: 'rounded-none',
    sm: 'rounded-xl',
    md: 'rounded-2xl',
    lg: 'rounded-3xl',
    full: 'rounded-full',
};
function buildEmbedUrl(provider, videoId, autoplay, muted, loop) {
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
export const VideoAtom = ({ videoSrc, videoProvider = 'self-hosted', videoId, poster, mediaId, mediaUrl, posterMediaId, posterUrl, autoplay = false, muted = false, loop = false, aspectRatio = '16/9', rounded = 'lg', showControls = true, className, }) => {
    const isEmbed = videoProvider === 'youtube' || videoProvider === 'vimeo';
    const resolvedSrc = isEmbed && videoId
        ? buildEmbedUrl(videoProvider, videoId, autoplay, muted, loop)
        : (mediaUrl ?? videoSrc ?? '');
    const resolvedPoster = posterUrl ?? poster;
    return (_jsx("div", { className: cn('w-full overflow-hidden bg-theme-foreground ring-1 ring-theme-border', ASPECT_CLASSES[aspectRatio], ROUNDED_CLASSES[rounded], className), "data-atom": "video", "data-provider": videoProvider, "data-media-id": mediaId, "data-poster-media-id": posterMediaId, children: isEmbed ? (_jsx("iframe", { src: resolvedSrc, className: "h-full w-full", allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture", allowFullScreen: true, title: "Embedded video", style: { border: 0 } })) : resolvedSrc ? (_jsx("video", { src: resolvedSrc, poster: resolvedPoster || undefined, autoPlay: autoplay, muted: muted, loop: loop, controls: showControls, className: "h-full w-full object-cover", children: "Your browser does not support the video tag." })) : (_jsx("div", { className: "flex h-full min-h-32 w-full items-center justify-center bg-theme-muted text-sm font-medium text-theme-muted-foreground", children: "No video selected" })) }));
};
export default VideoAtom;
