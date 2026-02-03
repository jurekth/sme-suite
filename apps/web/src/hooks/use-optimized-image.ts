/**
 * useOptimizedImage - Hook for fetching optimized image URLs via imgproxy
 * 
 * Fetches resized/optimized image URLs from the server using imgproxy.
 * Note: imgproxy must be configured on the server (IMGPROXY_URL, IMGPROXY_KEY, IMGPROXY_SALT).
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/utils/orpc';
import type { MediaId } from '@sme-suite/domain';

// =============================================================================
// TYPES
// =============================================================================

export type ImagePreset = 'thumbnail' | 'preview' | 'full';

export interface UseOptimizedImageOptions {
    /** Media ID to fetch */
    mediaId: MediaId | string | undefined;
    /** Target width in pixels (ignored if preset is specified) */
    width?: number;
    /** Target height in pixels (ignored if preset is specified) */
    height?: number;
    /** Preset size (overrides width/height) */
    preset?: ImagePreset;
    /** Whether to enable the query (default: true) */
    enabled?: boolean;
}

export interface UseOptimizedImageResult {
    /** The optimized image URL (or undefined if loading/error) */
    url: string | undefined;
    /** Loading state */
    isLoading: boolean;
    /** Error state */
    isError: boolean;
    /** Error object if any */
    error: Error | null;
}

// Preset configurations matching server-side imgproxy presets
const PRESET_CONFIGS: Record<ImagePreset, { width: number; height: number }> = {
    thumbnail: { width: 480, height: 0 },
    preview: { width: 800, height: 0 },
    full: { width: 1920, height: 0 },
};

// =============================================================================
// HOOK
// =============================================================================

/**
 * Hook to get an optimized image URL via imgproxy
 * 
 * @example
 * ```tsx
 * // Get a thumbnail
 * const { url, isLoading } = useOptimizedImage({
 *     mediaId: 'abc-123',
 *     preset: 'thumbnail',
 * });
 * 
 * // Get a custom size
 * const { url } = useOptimizedImage({
 *     mediaId: 'abc-123',
 *     width: 800,
 * });
 * 
 * // Use in an image
 * if (url) {
 *     return <img src={url} alt="..." />;
 * }
 * ```
 */
export function useOptimizedImage({
    mediaId,
    width,
    height,
    preset,
    enabled = true,
}: UseOptimizedImageOptions): UseOptimizedImageResult {
    // Build options based on preset or custom dimensions
    const options = useMemo(() => {
        if (preset) {
            const config = PRESET_CONFIGS[preset];
            return {
                width: config.width,
                height: config.height,
                resizeType: 'fit' as const,
            };
        }
        return {
            width,
            height,
            resizeType: 'fit' as const,
        };
    }, [preset, width, height]);

    const { data, isLoading, isError, error } = useQuery({
        ...orpc.media.requestMediaUrl.queryOptions({
            input: {
                id: mediaId as MediaId,
                options,
            },
        }),
        enabled: enabled && !!mediaId,
        // Cache imgproxy URLs for 1 hour (they don't expire)
        staleTime: 1000 * 60 * 60,
        gcTime: 1000 * 60 * 65,
    });

    return {
        url: data?.url,
        isLoading,
        isError,
        error: error as Error | null,
    };
}

/**
 * Convenience hook for getting a thumbnail URL
 */
export function useThumbnail(mediaId: MediaId | string | undefined) {
    return useOptimizedImage({
        mediaId,
        preset: 'thumbnail',
    });
}

/**
 * Convenience hook for getting a preview URL
 */
export function usePreview(mediaId: MediaId | string | undefined) {
    return useOptimizedImage({
        mediaId,
        preset: 'preview',
    });
}

export default useOptimizedImage;
