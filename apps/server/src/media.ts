/**
 * Media API Handlers
 *
 * Implements presigned URL upload flow:
 * 1. Client requests upload URL with file metadata
 * 2. Server validates, creates pending media record, returns presigned URL
 * 3. Client uploads directly to S3 using presigned URL
 * 4. Client confirms upload, server verifies and marks as uploaded
 */

import { Buffer } from "node:buffer";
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

type GeneratedImage = {
    bytes: Buffer;
    mimeType: string;
};

type OpenRouterImage = {
    image_url?: {
        url?: string;
    };
    imageUrl?: {
        url?: string;
    };
};

type OpenRouterImageGenerationResponse = {
    choices?: Array<{
        message?: {
            images?: OpenRouterImage[];
        };
    }>;
    error?: {
        message?: string;
    };
};

type PexelsPhoto = {
    id: number;
    width: number;
    height: number;
    url: string;
    photographer: string;
    photographer_url: string;
    src: {
        original: string;
        large2x: string;
        large: string;
        medium: string;
        small: string;
        portrait: string;
        landscape: string;
        tiny: string;
    };
    alt?: string | null;
};

type PexelsSearchResponse = {
    page: number;
    per_page: number;
    total_results: number;
    next_page?: string;
    photos?: PexelsPhoto[];
};

type MediaRecord = typeof media.$inferSelect;

function transformMediaResponse<T extends { id: string; projectId: string }>(
    record: T,
): T {
    return {
        ...record,
        id: MediaIdSchema.parse(record.id),
        projectId: ProjectIdSchema.parse(record.projectId),
    };
}

function getOpenRouterImageUrl(response: OpenRouterImageGenerationResponse): string | null {
    for (const choice of response.choices ?? []) {
        for (const image of choice.message?.images ?? []) {
            const url = image.image_url?.url ?? image.imageUrl?.url;
            if (url) return url;
        }
    }

    return null;
}

function decodeImageDataUrl(dataUrl: string): GeneratedImage {
    const match = /^data:([^;,]+);base64,(.+)$/s.exec(dataUrl);
    if (!match) {
        throw new Error("OpenRouter returned an unsupported image URL format");
    }

    const mimeType = match[1]!;
    const bytes = Buffer.from(match[2]!.replace(/\s/g, ""), "base64");
    if (!bytes.byteLength || getMediaType(mimeType) !== "image") {
        throw new Error("OpenRouter returned invalid image data");
    }

    const validation = validateFile(mimeType, bytes.byteLength);
    if (!validation.valid) {
        throw new Error(validation.error);
    }

    return { bytes, mimeType };
}

function getImageExtension(mimeType: string) {
    switch (mimeType) {
        case "image/jpeg":
            return "jpg";
        case "image/webp":
            return "webp";
        case "image/png":
            return "png";
        case "image/gif":
            return "gif";
        case "image/avif":
            return "avif";
        case "image/svg+xml":
            return "svg";
        default:
            return "png";
    }
}

function buildGeneratedFilename(prompt: string, extension: string) {
    const slug = prompt
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "image";

    return `ai-${slug}.${extension}`;
}

function getPngDimensions(bytes: Buffer): { width: number; height: number } | null {
    if (
        bytes.byteLength < 24 ||
        bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
        bytes.subarray(12, 16).toString("ascii") !== "IHDR"
    ) {
        return null;
    }

    return {
        width: bytes.readUInt32BE(16),
        height: bytes.readUInt32BE(20),
    };
}

function parseHeaderNumber(headers: Headers, name: string): number | null {
    const value = headers.get(name);
    if (!value) return null;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function normalizePexelsPhoto(photo: PexelsPhoto) {
    return {
        id: photo.id,
        width: photo.width,
        height: photo.height,
        url: photo.url,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
        alt: photo.alt ?? null,
        src: photo.src,
    };
}

function getPexelsApiKey() {
    return env.PEXELS_API_KEY ?? process.env.PEXELS_API_KEY;
}

async function generateImageWithOpenRouter(input: {
    prompt: string;
    aspectRatio: string;
    imageSize: string;
}): Promise<GeneratedImage> {
    const headers = new Headers({
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "SME Suite",
    });

    if (env.OPENROUTER_HTTP_REFERER) {
        headers.set("HTTP-Referer", env.OPENROUTER_HTTP_REFERER);
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers,
        body: JSON.stringify({
            model: env.OPENROUTER_IMAGE_MODEL,
            messages: [
                {
                    role: "user",
                    content: input.prompt,
                },
            ],
            modalities: ["image", "text"],
            image_config: {
                aspect_ratio: input.aspectRatio,
                image_size: input.imageSize,
            },
            stream: false,
        }),
    });

    const rawBody = await response.text();
    let body: OpenRouterImageGenerationResponse;

    try {
        body = JSON.parse(rawBody) as OpenRouterImageGenerationResponse;
    } catch {
        throw new Error(`OpenRouter returned non-JSON response with status ${response.status}`);
    }

    if (!response.ok || body.error) {
        throw new Error(body.error?.message ?? `OpenRouter responded with status ${response.status}`);
    }

    const imageUrl = getOpenRouterImageUrl(body);
    if (!imageUrl) {
        throw new Error("OpenRouter response did not include a generated image");
    }

    return decodeImageDataUrl(imageUrl);
}

async function uploadBufferToStorage(input: {
    s3Key: string;
    mimeType: string;
    bytes: Buffer;
}) {
    const uploadUrl = await generatePresignedUploadUrl({
        s3Key: input.s3Key,
        contentType: input.mimeType,
        expiresIn: 60,
    });

    const response = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
            "Content-Type": input.mimeType,
        },
        body: new Uint8Array(input.bytes),
    });

    if (!response.ok) {
        throw new Error(`Storage upload failed with status ${response.status}`);
    }
}

async function searchPexels(input: {
    apiKey: string;
    query: string;
    orientation?: "landscape" | "portrait" | "square";
    page: number;
    perPage: number;
}) {
    const url = new URL("https://api.pexels.com/v1/search");
    url.searchParams.set("query", input.query);
    url.searchParams.set("page", String(input.page));
    url.searchParams.set("per_page", String(input.perPage));

    if (input.orientation) {
        url.searchParams.set("orientation", input.orientation);
    }

    const response = await fetch(url, {
        headers: {
            Authorization: input.apiKey,
        },
    });

    if (!response.ok) {
        throw new Error(`Pexels responded with status ${response.status}`);
    }

    const body = await response.json() as PexelsSearchResponse;

    return {
        photos: (body.photos ?? []).map(normalizePexelsPhoto),
        page: body.page,
        perPage: body.per_page,
        totalResults: body.total_results,
        nextPage: body.next_page ?? null,
        rateLimit: {
            limit: parseHeaderNumber(response.headers, "X-Ratelimit-Limit"),
            remaining: parseHeaderNumber(response.headers, "X-Ratelimit-Remaining"),
            reset: parseHeaderNumber(response.headers, "X-Ratelimit-Reset"),
        },
    };
}

async function getPexelsPhoto(photoId: number, apiKey: string): Promise<PexelsPhoto | null> {
    const response = await fetch(`https://api.pexels.com/v1/photos/${photoId}`, {
        headers: {
            Authorization: apiKey,
        },
    });

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(`Pexels responded with status ${response.status}`);
    }

    return await response.json() as PexelsPhoto;
}

function getDownloadedImageMimeType(response: Response, fallbackUrl: string) {
    const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    if (contentType?.startsWith("image/")) {
        return contentType;
    }

    const pathname = new URL(fallbackUrl).pathname.toLowerCase();
    if (pathname.endsWith(".png")) return "image/png";
    if (pathname.endsWith(".webp")) return "image/webp";
    if (pathname.endsWith(".gif")) return "image/gif";
    if (pathname.endsWith(".avif")) return "image/avif";
    return "image/jpeg";
}

async function downloadPexelsImage(photo: PexelsPhoto): Promise<GeneratedImage> {
    const imageUrl = photo.src.large2x || photo.src.large || photo.src.original;
    const response = await fetch(imageUrl, {
        headers: {
            Accept: "image/*",
        },
    });

    if (!response.ok) {
        throw new Error(`Pexels image download failed with status ${response.status}`);
    }

    const mimeType = getDownloadedImageMimeType(response, imageUrl);
    const bytes = Buffer.from(await response.arrayBuffer());
    const validation = validateFile(mimeType, bytes.byteLength);

    if (!validation.valid) {
        throw new Error(validation.error);
    }

    return { bytes, mimeType };
}

function buildPexelsFilename(photo: PexelsPhoto, extension: string) {
    const photographer = photo.photographer
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 36) || "photo";

    return `pexels-${photo.id}-${photographer}.${extension}`;
}

function buildPexelsAlt(photo: PexelsPhoto) {
    const description = photo.alt?.trim() || "Pexels photo";
    return `${description}. Photo by ${photo.photographer} on Pexels.`.slice(0, 500);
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

export const generateImage = protectedProcedure.media.generateImage.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        if (!env.OPENROUTER_API_KEY) {
            throw errors.AI_NOT_CONFIGURED();
        }

        const prompt = input.prompt.trim();
        let generatedImage: GeneratedImage;

        try {
            generatedImage = await generateImageWithOpenRouter({
                prompt,
                aspectRatio: input.aspectRatio,
                imageSize: input.imageSize,
            });
        } catch (error) {
            console.error("[media.generateImage]", error);
            throw errors.GENERATION_FAILED();
        }

        const extension = getImageExtension(generatedImage.mimeType);
        const originalFilename = buildGeneratedFilename(prompt, extension);
        const s3Key = generateS3Key(ownedProject.id, originalFilename);
        const dimensions = getPngDimensions(generatedImage.bytes);
        let createdMedia: MediaRecord | undefined;

        try {
            const [pendingMedia] = await db.insert(media).values({
                projectId: ownedProject.id,
                filename: s3Key.split("/").pop()!,
                originalFilename,
                mimeType: generatedImage.mimeType,
                size: generatedImage.bytes.byteLength,
                s3Key,
                s3Bucket: env.S3_BUCKET,
                type: "image",
                status: "pending",
                alt: prompt.slice(0, 500),
                width: dimensions?.width ?? null,
                height: dimensions?.height ?? null,
            }).returning();

            if (!pendingMedia) {
                throw new Error("Failed to create generated media record");
            }

            createdMedia = pendingMedia;

            await uploadBufferToStorage({
                s3Key,
                mimeType: generatedImage.mimeType,
                bytes: generatedImage.bytes,
            });

            const fileExists = await checkFileExists(s3Key);
            if (!fileExists) {
                throw new Error("Generated image was not found after upload");
            }

            const [uploadedMedia] = await db.update(media)
                .set({
                    status: "uploaded",
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(media.id, createdMedia.id),
                        eq(media.projectId, ownedProject.id),
                    ),
                )
                .returning();

            if (!uploadedMedia) {
                throw new Error("Failed to mark generated media as uploaded");
            }

            return transformMediaResponse(uploadedMedia);
        } catch (error) {
            console.error("[media.generateImage.storage]", error);

            if (createdMedia) {
                try {
                    await db.update(media)
                        .set({ status: "failed", updatedAt: new Date() })
                        .where(
                            and(
                                eq(media.id, createdMedia.id),
                                eq(media.projectId, ownedProject.id),
                            ),
                        );
                } catch (updateError) {
                    console.error("[media.generateImage.storage.failedStatus]", updateError);
                }
            }

            await deleteFile(s3Key).catch((deleteError) => {
                console.error("[media.generateImage.storage.cleanup]", deleteError);
            });

            throw errors.STORAGE_FAILED();
        }
    });

export const searchPexelsImages = protectedProcedure.media.searchPexelsImages.handler(async ({ input, errors, context }) => {
        await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const pexelsApiKey = getPexelsApiKey();
        if (!pexelsApiKey) {
            throw errors.PEXELS_NOT_CONFIGURED();
        }

        try {
            return await searchPexels({
                apiKey: pexelsApiKey,
                query: input.query.trim(),
                orientation: input.orientation,
                page: input.page,
                perPage: input.perPage,
            });
        } catch (error) {
            console.error("[media.searchPexelsImages]", error);
            throw errors.PEXELS_SEARCH_FAILED();
        }
    });

export const importPexelsImage = protectedProcedure.media.importPexelsImage.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const pexelsApiKey = getPexelsApiKey();
        if (!pexelsApiKey) {
            throw errors.PEXELS_NOT_CONFIGURED();
        }

        let photo: PexelsPhoto | null;

        try {
            photo = await getPexelsPhoto(input.photoId, pexelsApiKey);
        } catch (error) {
            console.error("[media.importPexelsImage]", error);
            throw errors.PEXELS_IMPORT_FAILED();
        }

        if (!photo) {
            throw errors.NOT_FOUND();
        }

        let downloadedImage: GeneratedImage;

        try {
            downloadedImage = await downloadPexelsImage(photo);
        } catch (error) {
            console.error("[media.importPexelsImage.download]", error);
            throw errors.PEXELS_IMPORT_FAILED();
        }

        const extension = getImageExtension(downloadedImage.mimeType);
        const originalFilename = buildPexelsFilename(photo, extension);
        const s3Key = generateS3Key(ownedProject.id, originalFilename);
        let createdMedia: MediaRecord | undefined;

        try {
            const [pendingMedia] = await db.insert(media).values({
                projectId: ownedProject.id,
                filename: s3Key.split("/").pop()!,
                originalFilename,
                mimeType: downloadedImage.mimeType,
                size: downloadedImage.bytes.byteLength,
                s3Key,
                s3Bucket: env.S3_BUCKET,
                type: "image",
                status: "pending",
                alt: buildPexelsAlt(photo),
                width: photo.width,
                height: photo.height,
            }).returning();

            if (!pendingMedia) {
                throw new Error("Failed to create Pexels media record");
            }

            createdMedia = pendingMedia;

            await uploadBufferToStorage({
                s3Key,
                mimeType: downloadedImage.mimeType,
                bytes: downloadedImage.bytes,
            });

            const fileExists = await checkFileExists(s3Key);
            if (!fileExists) {
                throw new Error("Pexels image was not found after upload");
            }

            const [uploadedMedia] = await db.update(media)
                .set({
                    status: "uploaded",
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(media.id, createdMedia.id),
                        eq(media.projectId, ownedProject.id),
                    ),
                )
                .returning();

            if (!uploadedMedia) {
                throw new Error("Failed to mark Pexels media as uploaded");
            }

            return transformMediaResponse(uploadedMedia);
        } catch (error) {
            console.error("[media.importPexelsImage.storage]", error);

            if (createdMedia) {
                try {
                    await db.update(media)
                        .set({ status: "failed", updatedAt: new Date() })
                        .where(
                            and(
                                eq(media.id, createdMedia.id),
                                eq(media.projectId, ownedProject.id),
                            ),
                        );
                } catch (updateError) {
                    console.error("[media.importPexelsImage.storage.failedStatus]", updateError);
                }
            }

            await deleteFile(s3Key).catch((deleteError) => {
                console.error("[media.importPexelsImage.storage.cleanup]", deleteError);
            });

            throw errors.PEXELS_IMPORT_FAILED();
        }
    });

export const mediaRouter = {
    requestMediaUrl,
    requestUploadUrl,
    confirmUpload,
    getAll: getAllMedia,
    getOne: getOneMedia,
    update: updateMedia,
    delete: deleteMedia,
    generateImage,
    searchPexelsImages,
    importPexelsImage,
};
