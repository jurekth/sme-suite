export interface AssistantStreamError {
    message: string;
    code?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown) {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function extractAssistantStreamError(
    chunk: unknown,
    fallbackMessage = "The assistant could not complete the response.",
): AssistantStreamError | null {
    if (!isRecord(chunk) || chunk.type !== "RUN_ERROR") return null;

    const nestedError = isRecord(chunk.error) ? chunk.error : null;
    const message =
        stringValue(nestedError?.message)
        ?? stringValue(chunk.message)
        ?? stringValue(chunk.error)
        ?? fallbackMessage;
    const code =
        stringValue(nestedError?.code)
        ?? stringValue(chunk.code);

    return {
        message,
        ...(code ? { code } : {}),
    };
}

export function getUnknownErrorMessage(
    error: unknown,
    fallbackMessage = "The assistant could not complete the response.",
) {
    if (error instanceof Error && error.message.trim()) return error.message;
    if (typeof error === "string" && error.trim()) return error.trim();

    if (isRecord(error)) {
        const message = stringValue(error.message);
        if (message) return message;
    }

    return fallbackMessage;
}
