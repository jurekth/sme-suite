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
import { env } from "@sme-suite/env/server";
import { MediaIdSchema, ProjectIdSchema } from "@sme-suite/domain";
import { and, count, desc, eq } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";
import { getOptimizedImageUrl } from "./imgproxy";
import {
    checkFileExists,
    deleteFile,
    generatePresignedDownloadUrl,
    generatePresignedUploadUrl,
    generateS3Key,
    getMediaType,
    validateFile,
} from "./s3";

function transformMediaResponse<T extends { id: string; projectId: string }>(
    record: T,
): T {
    return {
        ...record,
        id: MediaIdSchema.parse(record.id),
        projectId: ProjectIdSchema.parse(record.projectId),
    };
}

export const requestMediaUrl = protectedProcedure.media.requestMediaUrl.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const existingMedia = await db.query.media.findFirst({
            where: and(
                eq(media.id, input.id),
                eq(media.projectId, ownedProject.id),
            ),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        if (existingMedia.type !== "image") {
            const url = await generatePresignedDownloadUrl({ s3Key: existingMedia.s3Key });
            return { url };
        }

        const url = getOptimizedImageUrl(existingMedia.s3Key, input.options);

        if (!url) {
            throw new Error("imgproxy is not configured. Please set IMGPROXY_URL, IMGPROXY_KEY, and IMGPROXY_SALT environment variables.");
        }

        return { url };
    });

export const requestUploadUrl = protectedProcedure.media.requestUploadUrl.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const validation = validateFile(input.mimeType, input.size);
        if (!validation.valid) {
            if (validation.error.includes("type")) {
                throw errors.INVALID_FILE_TYPE();
            }

            throw errors.FILE_TOO_LARGE();
        }

        const s3Key = generateS3Key(ownedProject.id, input.filename);
        const mediaType = getMediaType(input.mimeType);

        const [newMedia] = await db.insert(media).values({
            projectId: ownedProject.id,
            filename: s3Key.split("/").pop()!,
            originalFilename: input.filename,
            mimeType: input.mimeType,
            size: input.size,
            s3Key,
            s3Bucket: env.S3_BUCKET,
            type: mediaType,
            status: "pending",
        }).returning();

        if (!newMedia) {
            throw new Error("Failed to create media record");
        }

        const expiresIn = 15 * 60;
        const uploadUrl = await generatePresignedUploadUrl({
            s3Key,
            contentType: input.mimeType,
            contentLength: input.size,
            expiresIn,
        });

        return {
            uploadUrl,
            mediaId: newMedia.id,
            s3Key,
            expiresAt: new Date(Date.now() + expiresIn * 1000),
        };
    });

export const confirmUpload = protectedProcedure.media.confirmUpload.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const existingMedia = await db.query.media.findFirst({
            where: and(
                eq(media.id, input.mediaId),
                eq(media.projectId, ownedProject.id),
            ),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        const fileExists = await checkFileExists(existingMedia.s3Key);
        if (!fileExists) {
            await db.update(media)
                .set({ status: "failed", updatedAt: new Date() })
                .where(
                    and(
                        eq(media.id, input.mediaId),
                        eq(media.projectId, ownedProject.id),
                    ),
                );

            throw errors.UPLOAD_NOT_FOUND();
        }

        const [updatedMedia] = await db.update(media)
            .set({
                status: "uploaded",
                width: input.width ?? null,
                height: input.height ?? null,
                alt: input.alt ?? null,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(media.id, input.mediaId),
                    eq(media.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!updatedMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(updatedMedia);
    });

export const getAllMedia = protectedProcedure.media.getAll.handler(async ({ input, context, errors }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const conditions = [
            eq(media.projectId, ownedProject.id),
            eq(media.status, "uploaded"),
        ];

        if (input.type) {
            conditions.push(eq(media.type, input.type));
        }

        const items = await db.query.media.findMany({
            where: and(...conditions),
            orderBy: [desc(media.createdAt)],
            limit: input.limit,
            offset: input.offset,
        });

        const [countResult] = await db
            .select({ count: count() })
            .from(media)
            .where(and(...conditions));

        return {
            items: items.map(transformMediaResponse),
            total: countResult?.count ?? 0,
        };
    });

export const getOneMedia = protectedProcedure.media.getOne.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const foundMedia = await db.query.media.findFirst({
            where: and(
                eq(media.id, input.id),
                eq(media.projectId, ownedProject.id),
            ),
        });

        if (!foundMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(foundMedia);
    });

export const updateMedia = protectedProcedure.media.update.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const [updatedMedia] = await db.update(media)
            .set({
                alt: input.alt ?? null,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(media.id, input.id),
                    eq(media.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!updatedMedia) {
            throw errors.NOT_FOUND();
        }

        return transformMediaResponse(updatedMedia);
    });

export const deleteMedia = protectedProcedure.media.delete.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const existingMedia = await db.query.media.findFirst({
            where: and(
                eq(media.id, input.id),
                eq(media.projectId, ownedProject.id),
            ),
        });

        if (!existingMedia) {
            throw errors.NOT_FOUND();
        }

        try {
            await deleteFile(existingMedia.s3Key);
        } catch (error) {
            console.error("Failed to delete file from S3:", error);
        }

        await db.delete(media).where(
            and(
                eq(media.id, input.id),
                eq(media.projectId, ownedProject.id),
            ),
        );

        return { success: true };
    });

export const mediaRouter = {
    requestMediaUrl,
    requestUploadUrl,
    confirmUpload,
    getAll: getAllMedia,
    getOne: getOneMedia,
    update: updateMedia,
    delete: deleteMedia,
};
