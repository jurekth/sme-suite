/**
 * imgproxy URL Generation Utilities
 *
 * Generates signed URLs for imgproxy image resizing service.
 * Uses HMAC-SHA256 for URL signing to prevent abuse and obscure original paths.
 *
 * This is a shared package that can be used by:
 * - apps/server: For API routes
 * - apps/renderer: For SSR page rendering
 *
 * @see https://docs.imgproxy.net/signing_the_url
 */
import { createHmac } from "crypto";
import { env } from "@sme-suite/env/server";
/**
 * Preset sizes for common use cases
 */
export const IMAGE_PRESETS = {
    /** Thumbnail for media library grid (480px) */
    thumbnail: { width: 480, height: 0, resizeType: "fit" },
    /** Preview for editor (800px) */
    preview: { width: 800, height: 0, resizeType: "fit" },
    /** Full size with reasonable limit (1920px) */
    full: { width: 1920, height: 0, resizeType: "fit" },
};
// =============================================================================
// CONFIGURATION
// =============================================================================
// Track if we've logged the configuration status (to avoid spam)
let hasLoggedConfigStatus = false;
/**
 * Check if imgproxy is configured
 */
export function isImgproxyConfigured() {
    const hasUrl = !!env.IMGPROXY_URL;
    const hasKey = !!env.IMGPROXY_KEY;
    const hasSalt = !!env.IMGPROXY_SALT;
    const isConfigured = hasUrl && hasKey && hasSalt;
    // Log configuration status once on first check
    if (!hasLoggedConfigStatus) {
        hasLoggedConfigStatus = true;
        if (isConfigured) {
            console.log("[media] imgproxy configured", { url: env.IMGPROXY_URL });
        }
        else {
            console.warn("[media] imgproxy NOT configured - using presigned S3 URLs as fallback", {
                hasUrl,
                hasKey,
                hasSalt,
                hint: "Set IMGPROXY_URL, IMGPROXY_KEY, and IMGPROXY_SALT in your .env file",
            });
        }
    }
    return isConfigured;
}
/**
 * Get the imgproxy base URL
 */
export function getImgproxyBaseUrl() {
    return env.IMGPROXY_URL ?? null;
}
/**
 * Get the S3 bucket name
 */
export function getS3Bucket() {
    return env.S3_BUCKET;
}
// =============================================================================
// URL SIGNING
// =============================================================================
/**
 * Sign a URL path using HMAC-SHA256
 *
 * @param path - The full path after the signature (e.g., /rs:fit:300:0/plain/s3://bucket/key)
 * @returns Base64URL encoded signature
 */
function signPath(path) {
    if (!env.IMGPROXY_KEY || !env.IMGPROXY_SALT) {
        throw new Error("IMGPROXY_KEY and IMGPROXY_SALT must be configured");
    }
    // Decode hex-encoded key and salt to binary
    const key = Buffer.from(env.IMGPROXY_KEY, "hex");
    const salt = Buffer.from(env.IMGPROXY_SALT, "hex");
    // Create HMAC-SHA256 with salt prepended to path
    const hmac = createHmac("sha256", key);
    hmac.update(salt);
    hmac.update(path);
    // Return base64url encoded signature
    return hmac.digest("base64url");
}
/**
 * Build the processing options string for imgproxy URL
 *
 * @param options - Image resize options
 * @returns Processing options string (e.g., "rs:fit:300:200/q:80")
 */
function buildProcessingOptions(options) {
    const parts = [];
    // Resize: rs:{type}:{width}:{height}
    const width = options.width ?? 0;
    const height = options.height ?? 0;
    const resizeType = options.resizeType ?? "fit";
    parts.push(`rs:${resizeType}:${width}:${height}`);
    // Gravity (only if specified)
    if (options.gravity) {
        parts.push(`g:${options.gravity}`);
    }
    // Quality (only if specified)
    if (options.quality) {
        parts.push(`q:${options.quality}`);
    }
    // Format: use @format suffix or let imgproxy auto-detect
    // For auto format detection, we rely on Accept header + imgproxy config
    return parts.join("/");
}
// =============================================================================
// URL GENERATION
// =============================================================================
/**
 * Generate a signed imgproxy URL for an S3 object
 *
 * @param s3Key - The S3 object key (e.g., "projects/abc/media/123-image.jpg")
 * @param options - Image resize options
 * @returns Signed imgproxy URL or null if imgproxy not configured
 *
 * @example
 * ```ts
 * const url = getOptimizedImageUrl("projects/abc/media/image.jpg", { width: 300 });
 * // Returns: https://imgproxy.example.com/{signature}/rs:fit:300:0/plain/s3://bucket/projects/abc/media/image.jpg
 * ```
 */
export function getOptimizedImageUrl(s3Key, options = {}) {
    if (!isImgproxyConfigured()) {
        return null;
    }
    const baseUrl = env.IMGPROXY_URL;
    const bucket = env.S3_BUCKET;
    // Build the source URL (s3://bucket/key)
    const sourceUrl = `s3://${bucket}/${s3Key}`;
    // Build processing options
    const processingOptions = buildProcessingOptions(options);
    // Build the full path (everything after the signature)
    // Format: /{processing_options}/plain/{source_url}
    const path = `/${processingOptions}/plain/${sourceUrl}`;
    // Sign the path
    const signature = signPath(path);
    // Build final URL
    return `${baseUrl}/${signature}${path}`;
}
/**
 * Generate a thumbnail URL using the thumbnail preset
 *
 * @param s3Key - The S3 object key
 * @returns Signed imgproxy URL for thumbnail or null if not configured
 */
export function getThumbnailUrl(s3Key) {
    return getOptimizedImageUrl(s3Key, IMAGE_PRESETS.thumbnail);
}
/**
 * Generate a preview URL using the preview preset
 *
 * @param s3Key - The S3 object key
 * @returns Signed imgproxy URL for preview or null if not configured
 */
export function getPreviewUrl(s3Key) {
    return getOptimizedImageUrl(s3Key, IMAGE_PRESETS.preview);
}
/**
 * Generate a full-size URL using the full preset
 *
 * @param s3Key - The S3 object key
 * @returns Signed imgproxy URL for full size or null if not configured
 */
export function getFullUrl(s3Key) {
    return getOptimizedImageUrl(s3Key, IMAGE_PRESETS.full);
}
/**
 * Generate a URL using a named preset
 *
 * @param s3Key - The S3 object key
 * @param preset - Preset name (thumbnail, preview, full)
 * @returns Signed imgproxy URL or null if not configured
 */
export function getPresetUrl(s3Key, preset) {
    return getOptimizedImageUrl(s3Key, IMAGE_PRESETS[preset]);
}
/**
 * Generate responsive srcset for an image
 *
 * @param s3Key - The S3 object key
 * @param widths - Array of widths for srcset (e.g., [320, 640, 1024, 1920])
 * @returns srcset string or null if imgproxy not configured
 *
 * @example
 * ```ts
 * const srcset = getResponsiveSrcset("projects/abc/image.jpg", [320, 640, 1280]);
 * // Returns: "https://.../rs:fit:320:0/... 320w, https://.../rs:fit:640:0/... 640w, ..."
 * ```
 */
export function getResponsiveSrcset(s3Key, widths = [320, 640, 1024, 1920]) {
    if (!isImgproxyConfigured()) {
        return null;
    }
    const srcsetParts = widths.map((width) => {
        const url = getOptimizedImageUrl(s3Key, { width, height: 0, resizeType: "fit" });
        return `${url} ${width}w`;
    });
    return srcsetParts.join(", ");
}
