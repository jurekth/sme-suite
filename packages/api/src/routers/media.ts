import z from "zod";
import { authorizedContractBase } from "./base";
import { MediaIdSchema, ProjectIdSchema } from "@sme-suite/domain";

// =============================================================================
// SCHEMAS
// =============================================================================

const mediaTypeSchema = z.enum(["image", "video", "document", "other"]);
const mediaStatusSchema = z.enum(["pending", "uploaded", "failed"]);

const mediaSelectSchema = z.object({
    id: MediaIdSchema,
    projectId: ProjectIdSchema,
    filename: z.string(),
    originalFilename: z.string(),
    mimeType: z.string(),
    size: z.number(),
    s3Key: z.string(),
    s3Bucket: z.string(),
    type: mediaTypeSchema,
    status: mediaStatusSchema,
    alt: z.string().nullable(),
    width: z.number().nullable(),
    height: z.number().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

/**
 * Request a presigned URL for uploading a file
 */
const requestUploadUrl = authorizedContractBase
    .errors({
        INVALID_FILE_TYPE: {
            message: "File type is not allowed"
        },
        FILE_TOO_LARGE: {
            message: "File size exceeds maximum limit"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        filename: z.string().min(1).max(255),
        mimeType: z.string().min(1),
        size: z.number().positive(),
    }))
    .output(z.object({
        uploadUrl: z.string(),
        mediaId: MediaIdSchema,
        s3Key: z.string(),
        expiresAt: z.date(),
    }));

/**
 * Confirm that an upload has completed successfully
 */
const confirmUpload = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Media not found"
        },
        UPLOAD_NOT_FOUND: {
            message: "File not found in storage"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        mediaId: MediaIdSchema,
        width: z.number().positive().optional(),
        height: z.number().positive().optional(),
        alt: z.string().max(500).optional(),
    }))
    .output(mediaSelectSchema);

/**
 * Get all media for a project
 */
const getAll = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
        type: mediaTypeSchema.optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
    }))
    .output(z.object({
        items: z.array(mediaSelectSchema),
        total: z.number(),
    }));

/**
 * Get a single media item
 */
const getOne = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Media not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: MediaIdSchema,
    }))
    .output(mediaSelectSchema);

/**
 * Update media metadata
 */
const update = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Media not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: MediaIdSchema,
        alt: z.string().max(500).optional(),
    }))
    .output(mediaSelectSchema);

/**
 * Delete a media item
 */
const deleteMedia = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Media not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: MediaIdSchema,
    }))
    .output(z.object({
        success: z.boolean(),
    }));

const imageResizeOptionsSchema = z.object({
    width: z.number().optional(),
    height: z.number().optional(),
    resizeType: z.enum(["fit", "fill", "auto", "force"]).optional(),
    gravity: z.enum(["sm", "ce", "no", "so", "ea", "we", "noea", "nowe", "soea", "sowe"]).optional(),
    format: z.enum(["auto", "webp", "avif", "jpeg", "png"]).optional(),
    quality: z.number().min(1).max(100).optional(),
});

/**
 * Request a signed URL for a media file
 */
const requestMediaUrl = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Media not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: MediaIdSchema,
        options: imageResizeOptionsSchema.optional()
    }))
    .output(z.object({
        url: z.string()
    }));

export const mediaContract = {
    requestUploadUrl,
    confirmUpload,
    getAll,
    getOne,
    update,
    delete: deleteMedia,
    requestMediaUrl,
};
