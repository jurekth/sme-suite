import { describe, expect, it } from "bun:test";

import { extractAssistantStreamError, getUnknownErrorMessage } from "./assistant-stream-error";

describe("assistant stream errors", () => {
    it("reads TanStack AI stripped RUN_ERROR chunks", () => {
        expect(extractAssistantStreamError({
            type: "RUN_ERROR",
            message: "Provider rejected the request",
            code: "bad_request",
        })).toEqual({
            message: "Provider rejected the request",
            code: "bad_request",
        });
    });

    it("reads legacy nested RUN_ERROR chunks", () => {
        expect(extractAssistantStreamError({
            type: "RUN_ERROR",
            error: {
                message: "Missing API key",
                code: "unauthorized",
            },
        })).toEqual({
            message: "Missing API key",
            code: "unauthorized",
        });
    });

    it("extracts string messages from unknown thrown values", () => {
        expect(getUnknownErrorMessage("Context too large")).toBe("Context too large");
        expect(getUnknownErrorMessage({ message: "Model unavailable" })).toBe("Model unavailable");
    });
});
