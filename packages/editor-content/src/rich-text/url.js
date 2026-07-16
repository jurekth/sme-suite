const SAFE_URL_PATTERN = /^(https?:\/\/|mailto:|tel:|\/|#)/i;
const SAFE_MEDIA_URL_PATTERN = /^(https?:\/\/|\/)/i;
/**
 * Only allow link destinations a site visitor can safely follow. Anything
 * else (javascript:, data:, vbscript:, ...) is rejected.
 */
export function sanitizeRichTextUrl(url) {
    const trimmed = url.trim();
    return SAFE_URL_PATTERN.test(trimmed) ? trimmed : null;
}
export function sanitizeRichTextMediaUrl(url) {
    const trimmed = url.trim();
    return SAFE_MEDIA_URL_PATTERN.test(trimmed) ? trimmed : null;
}
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export function parseYouTubeVideoId(value) {
    const trimmed = value.trim();
    if (!trimmed)
        return null;
    if (YOUTUBE_ID_PATTERN.test(trimmed)) {
        return trimmed;
    }
    let url;
    try {
        url = new URL(trimmed);
    }
    catch {
        return null;
    }
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
        const id = url.pathname.split('/').filter(Boolean)[0];
        return id && YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
        const watchId = url.searchParams.get('v');
        if (watchId && YOUTUBE_ID_PATTERN.test(watchId)) {
            return watchId;
        }
        const [firstSegment, secondSegment] = url.pathname.split('/').filter(Boolean);
        if ((firstSegment === 'embed' || firstSegment === 'shorts' || firstSegment === 'live') &&
            secondSegment &&
            YOUTUBE_ID_PATTERN.test(secondSegment)) {
            return secondSegment;
        }
    }
    return null;
}
export function getYouTubeEmbedUrl(videoId) {
    const trimmed = videoId.trim();
    if (!YOUTUBE_ID_PATTERN.test(trimmed))
        return null;
    return `https://www.youtube-nocookie.com/embed/${trimmed}`;
}
