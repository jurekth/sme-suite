/**
 * Media API Handlers
 * 
 * Implements presigned URL upload flow:
 * 1. Client requests upload URL with file metadata
 * 2. Server validates, creates pending media record, returns presigned URL
 * 3. Client uploads directly to S3 using presigned URL
 * 4. Client confirms upload, server verifies and marks as uploaded
 */

import { db } from "@sme-suite/db";
import { media } from "@sme-suite/db/schema/media";
import { eq, and, desc, count } from "drizzle-orm";
import { protectedProcedure } from "./auth";
import { env } from "@sme-suite/env/server";
import { MediaIdSchema, ProjectIdSchema } from "@sme-suite/domain";
import {
    generateS3Key,
    generatePresignedUploadUrl,
    generatePresignedDownloadUrl,
    validateFile,
    getMediaType,
    checkFileExists,
    deleteFile,
} from "./s3";
import { getOptimizedImageUrl } from "./imgproxy";

// =============================================================================
// HELPER: Transform database media record to API response format
// =============================================================================

function transformMediaResponse<T extends { id: string; projectId: string }>(
    record: T
): T {
    return {
        ...record,
        id: MediaIdSchema.parse(record.id),
        projectId: ProjectIdSchema.parse(record.projectId),
    };
}

// =============================================================================
// REQUEST MEDIA URL
// =============================================================================

export const requestMediaUrl = protectedProcedure.media.requestMediaUrl
    .handler(async ({ input, errors }) => {
        const { id, options } = input;

        // Find the media record
        const existingMedia = await db.query.media.findFirst({
            where: eq(media.id, id),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        // Non-image types (video, document, other) go directly to S3
        if (existingMedia.type !== 'image') {
            const url = await generatePresignedDownloadUrl({ s3Key: existingMedia.s3Key });
            return { url };
        }

        // Images go through imgproxy for optimization
        const url = getOptimizedImageUrl(existingMedia.s3Key, options);
        
        if (!url) {
            throw new Error("imgproxy is not configured. Please set IMGPROXY_URL, IMGPROXY_KEY, and IMGPROXY_SALT environment variables.");
        }

        return { url };
    });

// =============================================================================
// REQUEST UPLOAD URL
// =============================================================================

export const requestUploadUrl = protectedProcedure.media.requestUploadUrl
    .handler(async ({ input, errors }) => {
        const { projectId, filename, mimeType, size } = input;

        // Validate file
        const validation = validateFile(mimeType, size);
        if (!validation.valid) {
            if (validation.error.includes("type")) {
                throw errors.INVALID_FILE_TYPE();
            }
            throw errors.FILE_TOO_LARGE();
        }

        // Generate S3 key
        const s3Key = generateS3Key(projectId, filename);
        const mediaType = getMediaType(mimeType);

        // Create pending media record
        const [newMedia] = await db.insert(media).values({
            projectId,
            filename: s3Key.split("/").pop()!,
            originalFilename: filename,
            mimeType,
            size,
            s3Key,
            s3Bucket: env.S3_BUCKET,
            type: mediaType,
            status: "pending",
        }).returning();

        if (!newMedia) {
            throw new Error("Failed to create media record");
        }

        // Generate presigned upload URL (15 minutes expiry)
        const expiresIn = 15 * 60;
        const uploadUrl = await generatePresignedUploadUrl({
            s3Key,
            contentType: mimeType,
            contentLength: size,
            expiresIn,
        });

        return {
            uploadUrl,
            mediaId: newMedia.id,
            s3Key,
            expiresAt: new Date(Date.now() + expiresIn * 1000),
        };
    });

// =============================================================================
// CONFIRM UPLOAD
// =============================================================================

export const confirmUpload = protectedProcedure.media.confirmUpload
    .handler(async ({ input, errors }) => {
        const { mediaId, width, height, alt } = input;

        // Find the pending media record
        const existingMedia = await db.query.media.findFirst({
            where: eq(media.id, mediaId),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        // Verify file exists in S3
        const fileExists = await checkFileExists(existingMedia.s3Key);
        if (!fileExists) {
            // Mark as failed
            await db.update(media)
                .set({ status: "failed", updatedAt: new Date() })
                .where(eq(media.id, mediaId));
            throw errors.UPLOAD_NOT_FOUND();
        }

        // Update media record to uploaded
        const [updatedMedia] = await db.update(media)
            .set({
                status: "uploaded",
                width: width ?? null,
                height: height ?? null,
                alt: alt ?? null,
                updatedAt: new Date(),
            })
            .where(eq(media.id, mediaId))
            .returning();

        if (!updatedMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(updatedMedia);
    });

// =============================================================================
// GET ALL MEDIA
// =============================================================================

export const getAllMedia = protectedProcedure.media.getAll
    .handler(async ({ input }) => {
        const { projectId, type, limit, offset } = input;

        // Build where conditions
        const conditions = [
            eq(media.projectId, projectId),
            eq(media.status, "uploaded"), // Only return uploaded files
        ];

        if (type) {
            conditions.push(eq(media.type, type));
        }

        // Get items
        const items = await db.query.media.findMany({
            where: and(...conditions),
            orderBy: [desc(media.createdAt)],
            limit,
            offset,
        });

        // Get total count
        const [countResult] = await db
            .select({ count: count() })
            .from(media)
            .where(and(...conditions));

        return {
            items: items.map(transformMediaResponse),
            total: countResult?.count ?? 0,
        };
    });

// =============================================================================
// GET ONE MEDIA
// =============================================================================

export const getOneMedia = protectedProcedure.media.getOne
    .handler(async ({ input, errors }) => {
        const { id } = input;

        const foundMedia = await db.query.media.findFirst({
            where: eq(media.id, id),
        });

        if (!foundMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(foundMedia);
    });

// =============================================================================
// UPDATE MEDIA
// =============================================================================

export const updateMedia = protectedProcedure.media.update
    .handler(async ({ input, errors }) => {
        const { id, alt } = input;

        const [updatedMedia] = await db.update(media)
            .set({
                alt: alt ?? null,
                updatedAt: new Date(),
            })
            .where(eq(media.id, id))
            .returning();

        if (!updatedMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(updatedMedia);
    });

// =============================================================================
// DELETE MEDIA
// =============================================================================

export const deleteMedia = protectedProcedure.media.delete
    .handler(async ({ input, errors }) => {
        const { id } = input;

        // Find the media record
        const existingMedia = await db.query.media.findFirst({
            where: eq(media.id, id),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        // Delete from S3
        try {
            await deleteFile(existingMedia.s3Key);
        } catch (error) {
            console.error("Failed to delete file from S3:", error);
            // Continue with database deletion even if S3 fails
        }

        // Delete from database
        await db.delete(media).where(eq(media.id, id));

        return { success: true };
    });
