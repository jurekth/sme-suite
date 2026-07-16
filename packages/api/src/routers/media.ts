import z from "zod";
import { authorizedContractBase } from "./base";
import { MediaIdSchema, ProjectIdSchema } from "@sme-suite/domain";

// =============================================================================
// SCHEMAS
// =============================================================================

const mediaTypeSchema = z.enum(["image", "video", "document", "other"]);
const mediaStatusSchema = z.enum(["pending", "uploaded", "failed"]);
const generatedImageAspectRatioSchema = z.enum([
    "1:1",
    "2:3",
    "3:2",
    "3:4",
    "4:3",
    "4:5",
    "5:4",
    "9:16",
    "16:9",
    "21:9",
    "1:4",
    "4:1",
    "1:8",
    "8:1",
]);
const generatedImageSizeSchema = z.enum(["0.5K", "1K", "2K", "4K"]);
const pexelsOrientationSchema = z.enum(["landscape", "portrait", "square"]);

const pexelsPhotoSchema = z.object({
    id: z.number().int(),
    width: z.number().int(),
    height: z.number().int(),
    url: z.string().url(),
    photographer: z.string(),
    photographerUrl: z.string().url(),
    alt: z.string().nullable(),
    src: z.object({
        original: z.string().url(),
        large2x: z.string().url(),
        large: z.string().url(),
        medium: z.string().url(),
        small: z.string().url(),
        portrait: z.string().url(),
        landscape: z.string().url(),
        tiny: z.string().url(),
    }),
});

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
        },
        STORAGE_LIMIT_EXCEEDED: {
            message: "Project storage limit exceeded"
        },
        RATE_LIMITED: {
            message: "Too many uploads. Please slow down."
        },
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

/**
 * Generate an image with AI and save it to the media library
 */
const generateImage = authorizedContractBase
    .errors({
        AI_NOT_CONFIGURED: {
            message: "AI image generation is not configured"
        },
        GENERATION_FAILED: {
            message: "Failed to generate image"
        },
        STORAGE_FAILED: {
            message: "Failed to save generated image"
        },
        STORAGE_LIMIT_EXCEEDED: {
            message: "Project storage limit exceeded"
        },
        RATE_LIMITED: {
            message: "Too many image generation requests. Please slow down."
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        prompt: z.string().min(10).max(2000),
        aspectRatio: generatedImageAspectRatioSchema.default("1:1"),
        imageSize: generatedImageSizeSchema.default("1K"),
    }))
    .output(mediaSelectSchema);

/**
 * Search Pexels for stock photos
 */
const searchPexelsImages = authorizedContractBase
    .errors({
        PEXELS_NOT_CONFIGURED: {
            message: "Pexels is not configured"
        },
        PEXELS_SEARCH_FAILED: {
            message: "Failed to search Pexels"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        query: z.string().min(1).max(200),
        orientation: pexelsOrientationSchema.optional(),
        page: z.number().int().min(1).default(1),
        perPage: z.number().int().min(1).max(40).default(24),
    }))
    .output(z.object({
        photos: z.array(pexelsPhotoSchema),
        page: z.number().int(),
        perPage: z.number().int(),
        totalResults: z.number().int(),
        nextPage: z.string().url().nullable(),
        rateLimit: z.object({
            limit: z.number().nullable(),
            remaining: z.number().nullable(),
            reset: z.number().nullable(),
        }),
    }));

/**
 * Import a Pexels photo into the media library
 */
const importPexelsImage = authorizedContractBase
    .errors({
        PEXELS_NOT_CONFIGURED: {
            message: "Pexels is not configured"
        },
        NOT_FOUND: {
            message: "Pexels photo not found"
        },
        PEXELS_IMPORT_FAILED: {
            message: "Failed to import Pexels photo"
        },
        STORAGE_LIMIT_EXCEEDED: {
            message: "Project storage limit exceeded"
        },
        RATE_LIMITED: {
            message: "Too many import requests. Please slow down."
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        photoId: z.number().int().positive(),
    }))
    .output(mediaSelectSchema);

export const mediaContract = {
    requestUploadUrl,
    confirmUpload,
    getAll,
    getOne,
    update,
    delete: deleteMedia,
    requestMediaUrl,
    generateImage,
    searchPexelsImages,
    importPexelsImage,
};
