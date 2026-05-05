import { describe, expect, test } from "bun:test";

import { installTestEnvDefaults } from "../test/env";

installTestEnvDefaults();

describe("S3 helpers", () => {
    test("validates allowed MIME types and size limits", async () => {
        const { validateFile } = await import("./s3");

        expect(validateFile("image/png", 10 * 1024 * 1024)).toEqual({ valid: true });
        expect(validateFile("application/x-msdownload", 1)).toMatchObject({
            valid: false,
            error: expect.stringContaining("type"),
        });
        expect(validateFile("video/mp4", 101 * 1024 * 1024)).toMatchObject({
            valid: false,
            error: expect.stringContaining("100 MB"),
        });
    });

    test("classifies media types from MIME types", async () => {
        const { getMediaType } = await import("./s3");

        expect(getMediaType("image/webp")).toBe("image");
        expect(getMediaType("video/mp4")).toBe("video");
        expect(getMediaType("application/pdf")).toBe("document");
        expect(getMediaType("text/plain")).toBe("other");
    });

    test("generates project-scoped keys with sanitized filenames", async () => {
        const { generateS3Key } = await import("./s3");

        const key = generateS3Key("project-1", "team photo (final).png");

        expect(key.startsWith("projects/project-1/media/")).toBe(true);
        expect(key.endsWith("-team_photo__final_.png")).toBe(true);
        expect(key).not.toContain(" ");
    });

    test("builds public URLs from configured S3 settings", async () => {
        const { getPublicUrl } = await import("./s3");

        expect(getPublicUrl("projects/project-1/media/image.png")).toBe(
            "https://sme-suite-test.s3.us-east-1.amazonaws.com/projects/project-1/media/image.png",
        );
    });
});
