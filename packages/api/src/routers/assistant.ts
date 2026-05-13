import { eventIterator } from "@orpc/contract";
import {
    AssistantMessageIdSchema,
    AssistantThreadIdSchema,
    ProjectIdSchema,
    UserIdSchema,
} from "@sme-suite/domain";
import z from "zod";

import { authorizedContractBase } from "./base";

export const ASSISTANT_MAX_MESSAGE_LENGTH = 4000;

const assistantFinishReasonSchema = z.enum([
    "stop",
    "length",
    "content_filter",
    "tool_calls",
    "error",
    "aborted",
    "unknown",
]);

const assistantThreadSchema = z.object({
    id: AssistantThreadIdSchema,
    projectId: ProjectIdSchema,
    userId: UserIdSchema,
    title: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

const assistantMessageSchema = z.object({
    id: AssistantMessageIdSchema,
    threadId: AssistantThreadIdSchema,
    role: z.enum(["user", "assistant"]),
    content: z.string(),
    finishReason: assistantFinishReasonSchema.nullable().optional(),
    errorCode: z.string().nullable().optional(),
    errorMessage: z.string().nullable().optional(),
    createdAt: z.date(),
});

const assistantThreadWithMessagesSchema = assistantThreadSchema.extend({
    messages: z.array(assistantMessageSchema),
});

const assistantStreamEventSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("thread"),
        thread: assistantThreadSchema,
    }),
    z.object({
        type: z.literal("user_message"),
        message: assistantMessageSchema,
    }),
    z.object({
        type: z.literal("assistant_message_started"),
        messageId: AssistantMessageIdSchema,
        threadId: AssistantThreadIdSchema,
        createdAt: z.date(),
    }),
    z.object({
        type: z.literal("delta"),
        delta: z.string(),
    }),
    z.object({
        type: z.literal("done"),
        message: assistantMessageSchema,
    }),
    z.object({
        type: z.literal("error"),
        message: z.string(),
        code: z.string().optional(),
    }),
]);

const listThreads = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(z.array(assistantThreadSchema));

const getThread = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Assistant thread not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        threadId: AssistantThreadIdSchema,
    }))
    .output(assistantThreadWithMessagesSchema);

const createThread = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create assistant thread",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(assistantThreadSchema);

const sendMessage = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Assistant thread not found",
        },
        MESSAGE_TOO_LONG: {
            message: `Assistant messages must be ${ASSISTANT_MAX_MESSAGE_LENGTH} characters or less`,
        },
        CONTEXT_TOO_LARGE: {
            message: "This chat is too large to send. Start a new chat to continue.",
        },
        AI_NOT_CONFIGURED: {
            message: "AI assistant is not configured",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        threadId: AssistantThreadIdSchema.optional(),
        content: z.string().min(1),
    }))
    .output(eventIterator(assistantStreamEventSchema));

export const assistantContract = {
    listThreads,
    getThread,
    createThread,
    sendMessage,
};

export type AssistantStreamEvent = z.infer<typeof assistantStreamEventSchema>;
