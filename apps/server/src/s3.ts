/**
 * S3 Client Configuration and Utilities
 *
 * Provides presigned URL generation for secure client-side uploads.
 * Compatible with AWS S3 and S3-compatible services (R2, MinIO, Backblaze B2, etc.)
 */

import { env } from "@sme-suite/env/server";
import { S3Client } from "bun";

// Bun reads these credentials from env automatically, but we pass them
// explicitly to keep the server isolated from process-global configuration.
const s3Credentials = {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    ...(env.S3_ENDPOINT && { endpoint: env.S3_ENDPOINT }),
} as const;

// Shared Bun S3 client for object existence/deletion and presigning.
export const s3Client = new S3Client(s3Credentials);

interface S3Storage {
    generatePresignedUploadUrl(params: Required<GeneratePresignedUploadUrlParams>): Promise<string>;
    generatePresignedDownloadUrl(params: Required<Omit<GeneratePresignedDownloadUrlParams, "downloadFilename">> & {
        downloadFilename?: string;
    }): Promise<string>;
    checkFileExists(s3Key: string): Promise<boolean>;
    deleteFile(s3Key: string): Promise<void>;
}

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
    expiresIn?: number;
}

interface GeneratePresignedDownloadUrlParams {
    s3Key: string;
    expiresIn?: number;
    /** Optional filename for Content-Disposition header (forces download) */
    downloadFilename?: string;
}

const defaultS3Storage: S3Storage = {
    async generatePresignedUploadUrl({ s3Key, contentType, expiresIn }) {
        return S3Client.presign(s3Key, {
            ...s3Credentials,
            expiresIn,
            method: "PUT",
            type: contentType,
        });
    },
    async generatePresignedDownloadUrl({ s3Key, expiresIn, downloadFilename }) {
        return S3Client.presign(s3Key, {
            ...s3Credentials,
            expiresIn,
            method: "GET",
            ...(downloadFilename && {
                contentDisposition: `attachment; filename="${downloadFilename}"`,
            }),
        });
    },
    async checkFileExists(s3Key) {
        return await S3Client.exists(s3Key, s3Credentials);
    },
    async deleteFile(s3Key) {
        await S3Client.delete(s3Key, s3Credentials);
    },
};

let s3Storage = defaultS3Storage;

export function setS3StorageForTesting(testStorage: Partial<S3Storage>) {
    if (env.NODE_ENV !== "test") {
        throw new Error("setS3StorageForTesting can only be used when NODE_ENV is test");
    }

    s3Storage = { ...defaultS3Storage, ...testStorage };
}

export function resetS3StorageForTesting() {
    if (env.NODE_ENV !== "test") {
        throw new Error("resetS3StorageForTesting can only be used when NODE_ENV is test");
    }

    s3Storage = defaultS3Storage;
}

/**
 * Generate a presigned URL for uploading a file to S3
 */
export async function generatePresignedUploadUrl({
    s3Key,
    contentType,
    expiresIn = DEFAULT_EXPIRATION,
}: GeneratePresignedUploadUrlParams): Promise<string> {
    return s3Storage.generatePresignedUploadUrl({ s3Key, contentType, expiresIn });
}

/**
 * Check if a file exists in S3
 */
export async function checkFileExists(s3Key: string): Promise<boolean> {
    try {
        return await s3Storage.checkFileExists(s3Key);
    } catch {
        return false;
    }
}

/**
 * Delete a file from S3
 */
export async function deleteFile(s3Key: string): Promise<void> {
    await s3Storage.deleteFile(s3Key);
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

/**
 * Generate a presigned URL for downloading/viewing a file from S3
 */
export async function generatePresignedDownloadUrl({
    s3Key,
    expiresIn = DEFAULT_DOWNLOAD_EXPIRATION,
    downloadFilename,
}: GeneratePresignedDownloadUrlParams): Promise<string> {
    return s3Storage.generatePresignedDownloadUrl({ s3Key, expiresIn, downloadFilename });
}
