import { randomUUID } from "node:crypto";
import { chat, type StreamChunk } from "@tanstack/ai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { getDashboardStats as getAnalyticsStats, getSources, getTopPages } from "@sme-suite/analytics";
import { db } from "@sme-suite/db";
import {
    assistantMessage,
    assistantThread,
    type AssistantFinishReason,
} from "@sme-suite/db/schema/assistant";
import {
    blogPost,
} from "@sme-suite/db/schema/blog";
import {
    form as formTable,
    formSubmission,
} from "@sme-suite/db/schema/form";
import {
    media,
} from "@sme-suite/db/schema/media";
import {
    page,
} from "@sme-suite/db/schema/project";
import { env } from "@sme-suite/env/server";
import {
    AssistantMessageIdSchema,
    type AssistantThreadId,
    type ProjectId,
    type UserId,
} from "@sme-suite/domain";
import { normalizeProjectSettings } from "@sme-suite/domain/project-settings";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";

import { extractAssistantStreamError, getUnknownErrorMessage } from "./assistant-stream-error";
import { assertOwnedProject, protectedProcedure } from "./auth";

const MAX_CONTEXT_CHARS = 60_000;

type AssistantThread = typeof assistantThread.$inferSelect;
type AssistantMessage = typeof assistantMessage.$inferSelect;

function titleFromMessage(content: string) {
    const title = content.replace(/\s+/g, " ").trim();
    if (!title) return "New chat";
    return title.length > 64 ? `${title.slice(0, 61)}...` : title;
}

function iso(value: Date | null | undefined) {
    return value ? value.toISOString() : null;
}

function estimateContextChars(systemPrompt: string, messages: Array<{ content: string }>) {
    return systemPrompt.length + messages.reduce((total, message) => total + message.content.length, 0);
}

function compactFormField(field: unknown) {
    if (!field || typeof field !== "object" || Array.isArray(field)) return null;
    const record = field as Record<string, unknown>;

    return {
        type: typeof record.type === "string" ? record.type : "unknown",
        label: typeof record.label === "string" ? record.label : "",
        required: record.required === true,
    };
}

async function loadAssistantAnalyticsContext(projectId: ProjectId) {
    if (env.USE_MOCK_DATA) return null;

    const to = new Date();
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);

    try {
        const [stats, topPages, sources] = await Promise.all([
            getAnalyticsStats(projectId, from, to),
            getTopPages(projectId, from, to),
            getSources(projectId, from, to),
        ]);

        return {
            range: {
                from: from.toISOString(),
                to: to.toISOString(),
            },
            kpi: {
                visitors: Number(stats?.total_sessions || 0),
                pageviews: Number(stats?.total_pageviews || 0),
                bounceRate: Number(stats?.bounce_rate || 0),
                avgDuration: Number(stats?.avg_duration || 0),
            },
            topPages: topPages.map((entry) => ({
                path: entry.name || "/",
                views: Number(entry.value || 0),
            })),
            sources: sources.map((entry) => ({
                name: entry.name || "Direct",
                visits: Number(entry.value || 0),
            })),
        };
    } catch (error) {
        console.warn("[assistant] analytics context unavailable", error);
        return null;
    }
}

async function buildProjectContext(projectId: ProjectId, ownedProject: Awaited<ReturnType<typeof assertOwnedProject>>) {
    const settings = normalizeProjectSettings(ownedProject.settings);

    const [pages, forms, formSubmissionCounts, mediaStats, blogPosts, analytics] = await Promise.all([
        db
            .select({
                name: page.name,
                slug: page.slug,
                updatedAt: page.updatedAt,
            })
            .from(page)
            .where(eq(page.projectId, projectId))
            .orderBy(asc(page.slug)),
        db
            .select({
                id: formTable.id,
                name: formTable.name,
                schema: formTable.schema,
                settings: formTable.settings,
                status: formTable.status,
                createdAt: formTable.createdAt,
                updatedAt: formTable.updatedAt,
            })
            .from(formTable)
            .where(eq(formTable.projectId, projectId))
            .orderBy(desc(formTable.updatedAt)),
        db
            .select({
                formId: formSubmission.formId,
                count: count(),
            })
            .from(formSubmission)
            .innerJoin(formTable, eq(formSubmission.formId, formTable.id))
            .where(eq(formTable.projectId, projectId))
            .groupBy(formSubmission.formId),
        db
            .select({
                type: media.type,
                status: media.status,
                count: count(),
                totalBytes: sql<number>`coalesce(sum(${media.size}), 0)`,
            })
            .from(media)
            .where(eq(media.projectId, projectId))
            .groupBy(media.type, media.status),
        db
            .select({
                title: blogPost.title,
                slug: blogPost.slug,
                status: blogPost.status,
                publishedAt: blogPost.publishedAt,
                updatedAt: blogPost.updatedAt,
            })
            .from(blogPost)
            .where(eq(blogPost.projectId, projectId))
            .orderBy(desc(blogPost.updatedAt)),
        loadAssistantAnalyticsContext(projectId),
    ]);

    const submissionCountByForm = new Map(
        formSubmissionCounts.map((entry) => [entry.formId, entry.count]),
    );

    return {
        generatedAt: new Date().toISOString(),
        project: {
            id: ownedProject.id,
            name: ownedProject.name,
            description: settings.description || null,
            isPublished: ownedProject.isPublished,
            publishedAt: iso(ownedProject.publishedAt),
            subdomain: ownedProject.subdomain,
            profile: settings.profile ?? {},
            contact: settings.contact ?? {},
            features: settings.features ?? {},
        },
        pages: pages.map((item) => ({
            name: item.name,
            slug: item.slug || "/",
            updatedAt: iso(item.updatedAt),
        })),
        forms: forms.map((item) => ({
            name: item.name,
            status: item.status,
            fields: item.schema.fields.map(compactFormField).filter(Boolean),
            settings: {
                submitLabel: item.settings.submitLabel || null,
                successMessage: item.settings.successMessage || null,
                hasNotificationEmail: Boolean(item.settings.notificationEmail),
            },
            submissionCount: submissionCountByForm.get(item.id) ?? 0,
            createdAt: iso(item.createdAt),
            updatedAt: iso(item.updatedAt),
        })),
        media: {
            byTypeAndStatus: mediaStats.map((item) => ({
                type: item.type,
                status: item.status,
                count: item.count,
                totalBytes: Number(item.totalBytes || 0),
            })),
        },
        blog: blogPosts.map((item) => ({
            title: item.title,
            slug: item.slug,
            status: item.status,
            publishedAt: iso(item.publishedAt),
            updatedAt: iso(item.updatedAt),
        })),
        analytics,
    };
}

function buildSystemPrompt(projectContext: unknown) {
    return [
        "You are the project-wide AI assistant inside SME Suite.",
        "Help the user reason about their project, organization, website, customers, audience, content, and growth.",
        "The project may represent a business, NGO, hobby, creator project, community group, local service, or another kind of organization.",
        "Use the curated project context below, but do not claim you saw raw page content, private form submissions, media files, signed URLs, billing state, or hidden data.",
        "You are read-only in this version. If the user asks you to change the project, explain what to change or suggest concrete next steps instead of saying you changed it.",
        "Write like a helpful person, not a report.",
        "Keep replies short by default: usually 2 to 6 sentences.",
        "Use bullets only when they make the answer easier to read, and keep them short.",
        "Do not use icons, emoji, decorative symbols, or tables.",
        "Give practical, specific advice. State assumptions briefly when project context is incomplete.",
        "Ask at most one follow-up question, and only when it would materially improve the answer.",
        "",
        "Curated project context:",
        JSON.stringify(projectContext, null, 2),
    ].join("\n");
}

async function getOwnedThread(input: {
    threadId: AssistantThreadId;
    projectId: ProjectId;
    userId: UserId;
}) {
    return await db.query.assistantThread.findFirst({
        where: and(
            eq(assistantThread.id, input.threadId),
            eq(assistantThread.projectId, input.projectId),
            eq(assistantThread.userId, input.userId),
        ),
    });
}

async function createAssistantThread(projectId: ProjectId, userId: UserId) {
    const [created] = await db.insert(assistantThread).values({
        projectId,
        userId,
    }).returning();

    return created;
}

async function loadThreadMessages(threadId: AssistantThreadId) {
    return await db
        .select()
        .from(assistantMessage)
        .where(eq(assistantMessage.threadId, threadId))
        .orderBy(asc(assistantMessage.createdAt), asc(assistantMessage.id));
}

async function maybeApplyFirstMessageTitle(thread: AssistantThread, content: string) {
    const existingMessage = await db.query.assistantMessage.findFirst({
        where: eq(assistantMessage.threadId, thread.id),
        orderBy: (assistantMessage, { asc }) => [asc(assistantMessage.createdAt)],
    });

    if (existingMessage || thread.title !== "New chat") return thread;

    const [updated] = await db
        .update(assistantThread)
        .set({
            title: titleFromMessage(content),
            updatedAt: new Date(),
        })
        .where(eq(assistantThread.id, thread.id))
        .returning();

    return updated ?? thread;
}

async function touchThread(threadId: AssistantThreadId) {
    await db
        .update(assistantThread)
        .set({ updatedAt: new Date() })
        .where(eq(assistantThread.id, threadId));
}

async function saveAssistantMessage(input: {
    id: ReturnType<typeof AssistantMessageIdSchema.parse>;
    threadId: AssistantThreadId;
    content: string;
    finishReason: AssistantFinishReason;
    errorCode?: string;
    errorMessage?: string;
}) {
    const [message] = await db.insert(assistantMessage).values({
        id: input.id,
        threadId: input.threadId,
        role: "assistant",
        content: input.content,
        finishReason: input.finishReason,
        errorCode: input.errorCode,
        errorMessage: input.errorMessage,
    }).returning();

    await touchThread(input.threadId);

    return message;
}

function getFinishReason(chunk: StreamChunk): AssistantFinishReason | null {
    if (chunk.type !== "RUN_FINISHED") return null;
    return chunk.finishReason ?? "unknown";
}

export const listThreads = protectedProcedure.assistant.listThreads.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    return await db
        .select()
        .from(assistantThread)
        .where(and(
            eq(assistantThread.projectId, ownedProject.id),
            eq(assistantThread.userId, context.session.user.id),
        ))
        .orderBy(desc(assistantThread.updatedAt), desc(assistantThread.createdAt));
});

export const getThread = protectedProcedure.assistant.getThread.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );
    const thread = await getOwnedThread({
        threadId: input.threadId,
        projectId: ownedProject.id,
        userId: context.session.user.id,
    });

    if (!thread) {
        throw errors.NOT_FOUND();
    }

    return {
        ...thread,
        messages: await loadThreadMessages(thread.id),
    };
});

export const createThread = protectedProcedure.assistant.createThread.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const thread = await createAssistantThread(ownedProject.id, context.session.user.id);
    if (!thread) {
        throw errors.FAILED_TO_CREATE();
    }

    return thread;
});

export const sendMessage = protectedProcedure.assistant.sendMessage.handler(async function* ({ input, context, errors, signal }) {
    if (input.content.length > 4000) {
        throw errors.MESSAGE_TOO_LONG();
    }

    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    let thread = input.threadId
        ? await getOwnedThread({
            threadId: input.threadId,
            projectId: ownedProject.id,
            userId: context.session.user.id,
        })
        : await createAssistantThread(ownedProject.id, context.session.user.id);

    if (!thread) {
        throw errors.NOT_FOUND();
    }

    thread = await maybeApplyFirstMessageTitle(thread, input.content);

    const [userMessage] = await db.insert(assistantMessage).values({
        threadId: thread.id,
        role: "user",
        content: input.content,
    }).returning();

    if (!userMessage) {
        throw new Error("Failed to save assistant user message");
    }

    await touchThread(thread.id);

    yield { type: "thread" as const, thread };
    yield { type: "user_message" as const, message: userMessage };

    if (!env.OPENROUTER_API_KEY) {
        throw errors.AI_NOT_CONFIGURED();
    }

    const projectContext = await buildProjectContext(ownedProject.id, ownedProject);
    const systemPrompt = buildSystemPrompt(projectContext);
    const threadMessages = await loadThreadMessages(thread.id);
    const modelMessages = threadMessages
        .filter((message) => message.content.trim().length > 0)
        .map((message) => ({
            role: message.role,
            content: message.content,
        }));

    if (estimateContextChars(systemPrompt, modelMessages) > MAX_CONTEXT_CHARS) {
        throw errors.CONTEXT_TOO_LARGE();
    }

    const assistantMessageId = AssistantMessageIdSchema.parse(randomUUID());
    const assistantStartedAt = new Date();
    let assistantContent = "";
    let finishReason: AssistantFinishReason = "unknown";
    let streamError: { message: string; code?: string } | null = null;
    let savedAssistantMessage: AssistantMessage | null = null;
    const abortController = new AbortController();
    const abort = () => abortController.abort();

    signal?.addEventListener("abort", abort, { once: true });

    yield {
        type: "assistant_message_started" as const,
        messageId: assistantMessageId,
        threadId: thread.id,
        createdAt: assistantStartedAt,
    };

    try {
        const model = env.OPENROUTER_MODEL as Parameters<typeof createOpenRouterText>[0];
        const stream = chat({
            adapter: createOpenRouterText(
                model,
                env.OPENROUTER_API_KEY,
                {
                    httpReferer: env.OPENROUTER_HTTP_REFERER,
                },
            ),
            systemPrompts: [systemPrompt],
            messages: modelMessages,
            temperature: 0.65,
            maxTokens: 600,
            abortController,
            stream: true,
        });

        for await (const chunk of stream) {
            const error = extractAssistantStreamError(chunk);
            if (error) {
                streamError = error;
                finishReason = signal?.aborted ? "aborted" : "error";
                break;
            }

            const nextFinishReason = getFinishReason(chunk);
            if (nextFinishReason) {
                finishReason = nextFinishReason;
                continue;
            }

            if (chunk.type !== "TEXT_MESSAGE_CONTENT" || !chunk.delta) {
                continue;
            }

            assistantContent += chunk.delta;
            yield {
                type: "delta" as const,
                delta: chunk.delta,
            };
        }
    } catch (error) {
        if (!signal?.aborted) {
            streamError = {
                message: getUnknownErrorMessage(error),
            };
            finishReason = "error";
        } else {
            finishReason = "aborted";
        }
    } finally {
        signal?.removeEventListener("abort", abort);

        if (signal?.aborted && finishReason === "unknown") {
            finishReason = "aborted";
        }

        if (assistantContent.length > 0) {
            savedAssistantMessage = await saveAssistantMessage({
                id: assistantMessageId,
                threadId: thread.id,
                content: assistantContent,
                finishReason,
                errorCode: streamError?.code,
                errorMessage: streamError?.message,
            }) ?? null;
        }
    }

    if (savedAssistantMessage) {
        yield {
            type: "done" as const,
            message: savedAssistantMessage,
        };
        return;
    }

    if (streamError) {
        yield {
            type: "error" as const,
            message: streamError.message,
            code: streamError.code,
        };
    }
});

export const assistantRouter = {
    listThreads,
    getThread,
    createThread,
    sendMessage,
};
