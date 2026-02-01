/**
 * S3 Client Configuration and Utilities
 * 
 * Provides presigned URL generation for secure client-side uploads.
 * Compatible with AWS S3 and S3-compatible services (R2, MinIO, Backblaze B2, etc.)
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@sme-suite/env/server";

// Initialize S3 client
// For Backblaze B2, set:
//   S3_ENDPOINT=https://s3.{region}.backblazeb2.com
//   S3_REGION={region} (e.g., us-west-004)
//   S3_PUBLIC_URL=https://f{bucketId}.backblazeb2.com/file/{bucketName} (optional, for friendly URLs)
export const s3Client = new S3Client({
    region: env.S3_REGION,
    credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
    // Support for S3-compatible services (Cloudflare R2, MinIO, Backblaze B2, etc.)
    ...(env.S3_ENDPOINT && { 
        endpoint: env.S3_ENDPOINT,
        forcePathStyle: true, // Required for B2 and some other S3-compatible services
    }),
});

// Default presigned URL expiration (15 minutes)
const DEFAULT_EXPIRATION = 15 * 60;

/**
 * Allowed MIME types for uploads
 */
export const ALLOWED_MIME_TYPES = [
    // Images
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "image/avif",
    // Videos
    "video/mp4",
    "video/webm",
    "video/quicktime",
    // Documents
    "application/pdf",
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

/**
 * Maximum file sizes by type (in bytes)
 */
export const MAX_FILE_SIZES: Record<string, number> = {
    image: 10 * 1024 * 1024,      // 10 MB
    video: 100 * 1024 * 1024,     // 100 MB
    document: 25 * 1024 * 1024,   // 25 MB
    other: 10 * 1024 * 1024,      // 10 MB
};

/**
 * Determine media type from MIME type
 */
export function getMediaType(mimeType: string): "image" | "video" | "document" | "other" {
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.startsWith("video/")) return "video";
    if (mimeType === "application/pdf") return "document";
    return "other";
}

/**
 * Generate a unique S3 key for a file
 */
export function generateS3Key(projectId: string, filename: string): string {
    const timestamp = Date.now();
    const randomId = crypto.randomUUID().slice(0, 8);
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
    return `projects/${projectId}/media/${timestamp}-${randomId}-${sanitizedFilename}`;
}

/**
 * Get the public URL for an S3 object
 * 
 * For Backblaze B2 with public buckets, set S3_PUBLIC_URL to:
 *   https://f{bucketId}.backblazeb2.com/file/{bucketName}
 * Or use the "friendly" URL if configured:
 *   https://{bucketName}.s3.{region}.backblazeb2.com
 */
export function getPublicUrl(s3Key: string): string {
    if (env.S3_PUBLIC_URL) {
        // Use custom public URL (recommended for B2, R2, etc.)
        const baseUrl = env.S3_PUBLIC_URL.endsWith('/') 
            ? env.S3_PUBLIC_URL.slice(0, -1) 
            : env.S3_PUBLIC_URL;
        return `${baseUrl}/${s3Key}`;
    }
    
    // Fallback: construct URL from endpoint or default AWS format
    if (env.S3_ENDPOINT) {
        // For S3-compatible services with custom endpoint
        return `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${s3Key}`;
    }
    
    // Default AWS S3 URL format
    return `https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com/${s3Key}`;
}

interface GeneratePresignedUploadUrlParams {
    s3Key: string;
    contentType: string;
    contentLength: number;
    expiresIn?: number;
}

/**
 * Generate a presigned URL for uploading a file to S3
 */
export async function generatePresignedUploadUrl({
    s3Key,
    contentType,
    contentLength,
    expiresIn = DEFAULT_EXPIRATION,
}: GeneratePresignedUploadUrlParams): Promise<string> {
    const command = new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: s3Key,
        ContentType: contentType,
        ContentLength: contentLength,
    });

    return getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Check if a file exists in S3
 */
export async function checkFileExists(s3Key: string): Promise<boolean> {
    try {
        await s3Client.send(
            new HeadObjectCommand({
                Bucket: env.S3_BUCKET,
                Key: s3Key,
            })
        );
        return true;
    } catch {
        return false;
    }
}

/**
 * Delete a file from S3
 */
export async function deleteFile(s3Key: string): Promise<void> {
    await s3Client.send(
        new DeleteObjectCommand({
            Bucket: env.S3_BUCKET,
            Key: s3Key,
        })
    );
}

/**
 * Validate file for upload
 */
export function validateFile(
    mimeType: string,
    size: number
): { valid: true } | { valid: false; error: string } {
    // Check MIME type
    if (!ALLOWED_MIME_TYPES.includes(mimeType as AllowedMimeType)) {
        return { valid: false, error: `File type "${mimeType}" is not allowed` };
    }

    // Check file size
    const mediaType = getMediaType(mimeType);
    const maxSize = MAX_FILE_SIZES[mediaType] ?? MAX_FILE_SIZES.other!;
    
    if (size > maxSize) {
        const maxSizeMB = Math.round(maxSize / (1024 * 1024));
        return { valid: false, error: `File size exceeds maximum of ${maxSizeMB} MB` };
    }

    return { valid: true };
}

// Default download URL expiration (1 hour)
const DEFAULT_DOWNLOAD_EXPIRATION = 60 * 60;

interface GeneratePresignedDownloadUrlParams {
    s3Key: string;
    expiresIn?: number;
    /** Optional filename for Content-Disposition header (forces download) */
    downloadFilename?: string;
}

/**
 * Generate a presigned URL for downloading/viewing a file from S3
 */
export async function generatePresignedDownloadUrl({
    s3Key,
    expiresIn = DEFAULT_DOWNLOAD_EXPIRATION,
    downloadFilename,
}: GeneratePresignedDownloadUrlParams): Promise<string> {
    const command = new GetObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: s3Key,
        // If downloadFilename is provided, set Content-Disposition to force download
        ...(downloadFilename && {
            ResponseContentDisposition: `attachment; filename="${downloadFilename}"`,
        }),
    });

    return getSignedUrl(s3Client, command, { expiresIn });
}
