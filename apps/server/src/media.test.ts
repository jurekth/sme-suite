import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";
import type { MediaId, ProjectId, UserId } from "@sme-suite/domain";

import { expectOrpcError } from "../test/assertions";
import { setupTestDatabase, resetTestDatabase, teardownTestDatabase } from "../test/db";
import { seedUser } from "../test/fixtures";
import { createTestClient } from "../test/orpc";

const generatePresignedUploadUrl = mock(async () => "https://uploads.example.test/signed");
const generatePresignedDownloadUrl = mock(async () => "https://downloads.example.test/signed");
const checkFileExists = mock(async () => true);
const deleteFile = mock(async () => undefined);

const ownerId = "media-owner" as UserId;
const otherUserId = "media-other" as UserId;

async function createOwnedProject() {
    await seedUser(ownerId);
    const client = await createTestClient(ownerId);
    const project = await client.project.create({ name: "Media Project" });

    if (!project) throw new Error("Expected project to be created");

    return { client, projectId: project.id as ProjectId };
}

describe("media procedures", () => {
    beforeAll(async () => {
        await setupTestDatabase();
    });

    beforeEach(async () => {
        await resetTestDatabase();
        generatePresignedUploadUrl.mockClear();
        generatePresignedDownloadUrl.mockClear();
        checkFileExists.mockClear();
        deleteFile.mockClear();
        checkFileExists.mockImplementation(async () => true);

        const { setS3StorageForTesting } = await import("./s3");
        setS3StorageForTesting({
            generatePresignedUploadUrl,
            generatePresignedDownloadUrl,
            checkFileExists,
            deleteFile,
        });
    });

    afterAll(async () => {
        const { resetS3StorageForTesting } = await import("./s3");
        resetS3StorageForTesting();
        await teardownTestDatabase();
    });

    test("creates pending media, confirms upload, lists, updates, and deletes uploaded media", async () => {
        const { client, projectId } = await createOwnedProject();

        const upload = await client.media.requestUploadUrl({
            projectId,
            filename: "hero image.png",
            mimeType: "image/png",
            size: 2048,
        });

        expect(upload.uploadUrl).toBe("https://uploads.example.test/signed");
        expect(upload.s3Key).toMatch(new RegExp(`^projects/${projectId}/media/\\d+-[a-f0-9-]+-hero_image\\.png$`));
        expect(generatePresignedUploadUrl).toHaveBeenCalledWith({
            s3Key: upload.s3Key,
            contentType: "image/png",
            expiresIn: 15 * 60,
        });

        const mediaId = upload.mediaId as MediaId;
        const confirmed = await client.media.confirmUpload({
            projectId,
            mediaId,
            width: 1200,
            height: 800,
            alt: "Hero image",
        });

        expect(confirmed).toMatchObject({
            id: mediaId,
            projectId,
            status: "uploaded",
            type: "image",
            alt: "Hero image",
            width: 1200,
            height: 800,
        });

        const listed = await client.media.getAll({ projectId, limit: 10, offset: 0 });
        expect(listed.total).toBe(1);
        expect(listed.items[0]?.id).toBe(mediaId);

        const updated = await client.media.update({ projectId, id: mediaId, alt: "Updated alt" });
        expect(updated.alt).toBe("Updated alt");

        expect(await client.media.delete({ projectId, id: mediaId })).toEqual({ success: true });
        expect(deleteFile).toHaveBeenCalledWith(upload.s3Key);
        await expectOrpcError(client.media.getOne({ projectId, id: mediaId }), "NOT_FOUND");
    });

    test("marks media failed when storage confirmation cannot find the file", async () => {
        const { client, projectId } = await createOwnedProject();
        const upload = await client.media.requestUploadUrl({
            projectId,
            filename: "missing.png",
            mimeType: "image/png",
            size: 2048,
        });

        checkFileExists.mockImplementation(async () => false);

        await expectOrpcError(
            client.media.confirmUpload({
                projectId,
                mediaId: upload.mediaId as MediaId,
            }),
            "UPLOAD_NOT_FOUND",
        );
    });

    test("rejects cross-user media access through project ownership", async () => {
        const { client, projectId } = await createOwnedProject();
        const upload = await client.media.requestUploadUrl({
            projectId,
            filename: "hero.png",
            mimeType: "image/png",
            size: 2048,
        });

        await seedUser(otherUserId);
        const otherClient = await createTestClient(otherUserId);

        await expectOrpcError(
            otherClient.media.getOne({ projectId, id: upload.mediaId as MediaId }),
            "FORBIDDEN",
        );
    });
});
