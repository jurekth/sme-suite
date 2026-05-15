import type { AssistantStreamEvent } from "@sme-suite/api/routers/assistant";
import type { AssistantMessageId, AssistantThreadId, ProjectId } from "@sme-suite/domain";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { client, orpc, queryClient } from "@/utils/orpc";

type AssistantThread = {
  id: AssistantThreadId;
  projectId: ProjectId;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

type AssistantMessage = {
  id: AssistantMessageId;
  threadId: AssistantThreadId;
  role: "user" | "assistant";
  content: string;
  finishReason?: string | null;
  errorCode?: string | null;
  errorMessage?: string | null;
  createdAt: Date;
};

const MAX_MESSAGE_LENGTH = 4000;
const STREAM_BASE_CHARS_PER_SECOND = 72;
const STREAM_FAST_CHARS_PER_SECOND = 150;
const STREAM_CATCH_UP_CHARS_PER_SECOND = 260;
const STREAM_RUSH_CHARS_PER_SECOND = 420;
const STREAM_FRAME_FALLBACK_MS = 16;
const STREAM_MAX_ELAPSED_MS = 80;
const STREAM_CATCH_UP_THRESHOLD = 120;

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }

  return "The assistant could not complete the response.";
}

function formatThreadTime(value: Date) {
  return formatDistanceToNow(value, { addSuffix: true });
}

function normalizeEventDate<T extends { createdAt?: Date | string; updatedAt?: Date | string }>(value: T): T {
  return {
    ...value,
    ...(value.createdAt ? { createdAt: new Date(value.createdAt) } : {}),
    ...(value.updatedAt ? { updatedAt: new Date(value.updatedAt) } : {}),
  };
}

function getStreamCharsPerSecond(pendingLength: number) {
  if (pendingLength > 800) return STREAM_RUSH_CHARS_PER_SECOND;
  if (pendingLength > 360) return STREAM_CATCH_UP_CHARS_PER_SECOND;
  if (pendingLength > STREAM_CATCH_UP_THRESHOLD) return STREAM_FAST_CHARS_PER_SECOND;
  return STREAM_BASE_CHARS_PER_SECOND;
}

function getStreamPauseMs(character: string | undefined, pendingLength: number) {
  if (!character || pendingLength > STREAM_CATCH_UP_THRESHOLD) return 0;
  if (character === "\n") return 80;
  if (/[.!?]/.test(character)) return 120;
  if (/[,;:]/.test(character)) return 55;
  return 0;
}

function AssistantMarkdown({ children, isStreaming }: { children: string; isStreaming?: boolean }) {
  return (
    <div
      className={cn(
        isStreaming &&
          "[&>:last-child:after]:ml-1 [&>:last-child:after]:inline-block [&>:last-child:after]:h-4 [&>:last-child:after]:w-[2px] [&>:last-child:after]:animate-pulse [&>:last-child:after]:rounded-full [&>:last-child:after]:bg-neutral-400 [&>:last-child:after]:align-[-2px] [&>:last-child:after]:content-['']",
      )}
    >
      <ReactMarkdown
        components={{
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-4">
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
              {children}
            </code>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground" role="status" aria-live="polite">
      <span>Thinking</span>
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-160ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-80ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
      </span>
    </div>
  );
}

function MessageBubble({ message, isStreaming }: { message: AssistantMessage; isStreaming?: boolean }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[min(720px,85%)] text-sm leading-6",
          isUser
            ? "rounded-lg bg-primary px-4 py-3 text-primary-foreground"
            : "px-1 py-1 text-card-foreground",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : message.content ? (
          <AssistantMarkdown isStreaming={isStreaming}>{message.content}</AssistantMarkdown>
        ) : (
          isStreaming ? <ThinkingIndicator /> : <div className="text-muted-foreground">No response</div>
        )}
        {message.finishReason === "aborted" && (
          <p className="mt-2 text-xs text-muted-foreground">Stopped</p>
        )}
      </div>
    </div>
  );
}

function ThreadButton({
  thread,
  active,
  onClick,
}: {
  thread: AssistantThread;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "block w-full rounded-[14px] border px-3 py-3 text-left transition-colors",
        active
          ? "border-[#dbe7ff] bg-[#f5f9ff] text-foreground"
          : "border-transparent text-neutral-500 hover:border-[#eef0f3] hover:bg-[#f8f9fb] hover:text-foreground",
      )}
    >
      <span className="block min-w-0">
        <span className="block truncate text-sm font-semibold">{thread.title}</span>
        <span className="mt-1 block truncate text-xs text-neutral-500">{formatThreadTime(new Date(thread.updatedAt))}</span>
      </span>
    </button>
  );
}

export function AssistantScreen({ projectId }: { projectId: ProjectId }) {
  const [activeThreadId, setActiveThreadId] = useState<AssistantThreadId | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [streamingMessageId, setStreamingMessageId] = useState<AssistantMessageId | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const streamingMessageIdRef = useRef<AssistantMessageId | null>(null);
  const streamTargetContentRef = useRef("");
  const streamVisibleContentRef = useRef("");
  const streamFinalMessageRef = useRef<AssistantMessage | null>(null);
  const streamAnimationFrameRef = useRef<number | null>(null);
  const streamLastFrameAtRef = useRef<number | null>(null);
  const streamCarryRef = useRef(0);
  const streamPauseUntilRef = useRef(0);
  const didAutoSelectThreadRef = useRef(false);
  const justFinishedStreamingRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const threadsQuery = useQuery(
    orpc.assistant.listThreads.queryOptions({
      input: { projectId },
    }),
  );

  const threadQuery = useQuery({
    ...orpc.assistant.getThread.queryOptions({
      input: {
        projectId,
        threadId: activeThreadId as AssistantThreadId,
      },
    }),
    enabled: Boolean(activeThreadId),
  });

  const threads = useMemo(
    () => (threadsQuery.data ?? []).map((thread) => normalizeEventDate(thread) as AssistantThread),
    [threadsQuery.data],
  );

  const isStreaming = Boolean(abortControllerRef.current);
  const remainingChars = MAX_MESSAGE_LENGTH - input.length;

  function updateStreamingMessageContent(messageId: AssistantMessageId, content: string) {
    streamVisibleContentRef.current = content;
    setMessages((current) =>
      current.map((message) => message.id === messageId ? { ...message, content } : message),
    );
  }

  function cancelStreamAnimation() {
    if (streamAnimationFrameRef.current !== null) {
      window.cancelAnimationFrame(streamAnimationFrameRef.current);
      streamAnimationFrameRef.current = null;
    }

    streamLastFrameAtRef.current = null;
    streamCarryRef.current = 0;
    streamPauseUntilRef.current = 0;
  }

  function resetStreamRenderer() {
    cancelStreamAnimation();
    streamTargetContentRef.current = "";
    streamVisibleContentRef.current = "";
    streamFinalMessageRef.current = null;
  }

  function clearStreamingMessage(messageId?: AssistantMessageId | null) {
    const activeMessageId = messageId ?? streamingMessageIdRef.current;
    streamingMessageIdRef.current = null;
    setStreamingMessageId((current) => !activeMessageId || current === activeMessageId ? null : current);
  }

  function settleFinalStreamMessage() {
    const finalMessage = streamFinalMessageRef.current;
    if (!finalMessage || streamVisibleContentRef.current !== streamTargetContentRef.current) return false;

    setMessages((current) =>
      current.map((message) => message.id === finalMessage.id ? finalMessage : message),
    );
    streamFinalMessageRef.current = null;
    clearStreamingMessage(finalMessage.id);
    resetStreamRenderer();
    return true;
  }

  function renderStreamFrame(timestamp: number) {
    streamAnimationFrameRef.current = null;

    const messageId = streamingMessageIdRef.current;
    if (!messageId) return;

    if (timestamp < streamPauseUntilRef.current) {
      streamLastFrameAtRef.current = timestamp;
      scheduleStreamAnimation();
      return;
    }

    const targetContent = streamTargetContentRef.current;
    const visibleContent = streamVisibleContentRef.current;

    if (visibleContent.length >= targetContent.length) {
      streamCarryRef.current = 0;
      streamLastFrameAtRef.current = timestamp;
      settleFinalStreamMessage();
      return;
    }

    const elapsedMs =
      streamLastFrameAtRef.current === null
        ? STREAM_FRAME_FALLBACK_MS
        : Math.min(timestamp - streamLastFrameAtRef.current, STREAM_MAX_ELAPSED_MS);
    streamLastFrameAtRef.current = timestamp;

    const pendingContent = targetContent.slice(visibleContent.length);
    const charsPerSecond = getStreamCharsPerSecond(pendingContent.length);
    streamCarryRef.current += (elapsedMs / 1000) * charsPerSecond;

    const revealCount = Math.min(
      pendingContent.length,
      Math.max(1, Math.floor(streamCarryRef.current)),
    );
    streamCarryRef.current = Math.max(0, streamCarryRef.current - revealCount);

    const nextContent = `${visibleContent}${pendingContent.slice(0, revealCount)}`;
    updateStreamingMessageContent(messageId, nextContent);

    const remainingLength = targetContent.length - nextContent.length;
    const pauseMs = getStreamPauseMs(nextContent.at(-1), remainingLength);
    if (pauseMs > 0) {
      streamPauseUntilRef.current = timestamp + pauseMs;
    }

    if (remainingLength > 0 || streamFinalMessageRef.current) {
      scheduleStreamAnimation();
    }
  }

  function scheduleStreamAnimation() {
    if (streamAnimationFrameRef.current !== null) return;
    streamAnimationFrameRef.current = window.requestAnimationFrame(renderStreamFrame);
  }

  function finishActiveStreamAnimation() {
    const messageId = streamingMessageIdRef.current;
    if (!messageId) return;

    const finalMessage = streamFinalMessageRef.current;
    cancelStreamAnimation();

    if (finalMessage) {
      setMessages((current) =>
        current.map((message) => message.id === finalMessage.id ? finalMessage : message),
      );
    } else if (streamTargetContentRef.current) {
      updateStreamingMessageContent(messageId, streamTargetContentRef.current);
    }

    clearStreamingMessage(messageId);
    resetStreamRenderer();
  }

  function appendStreamDelta(delta: string) {
    if (!streamingMessageIdRef.current) return;
    streamTargetContentRef.current = `${streamTargetContentRef.current}${delta}`;
    scheduleStreamAnimation();
  }

  function queueFinalStreamMessage(message: AssistantMessage) {
    const visibleContent = streamVisibleContentRef.current;

    if (!message.content.startsWith(visibleContent)) {
      setMessages((current) =>
        current.map((item) => item.id === message.id ? message : item),
      );
      clearStreamingMessage(message.id);
      resetStreamRenderer();
      return;
    }

    streamTargetContentRef.current = message.content;
    streamFinalMessageRef.current = message;
    scheduleStreamAnimation();
  }

  useEffect(() => {
    abortControllerRef.current?.abort();
    finishActiveStreamAnimation();
    didAutoSelectThreadRef.current = false;
    setActiveThreadId(null);
    setMessages([]);
    setStreamError(null);
  }, [projectId]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      streamingMessageIdRef.current = null;
      resetStreamRenderer();
    };
  }, []);

  useEffect(() => {
    const firstThread = threads[0];
    if (didAutoSelectThreadRef.current || activeThreadId || !firstThread) return;
    didAutoSelectThreadRef.current = true;
    setActiveThreadId(firstThread.id);
  }, [activeThreadId, threads]);

  useEffect(() => {
    if (!threadQuery.data || isStreaming) return;
    if (justFinishedStreamingRef.current) {
      justFinishedStreamingRef.current = false;
      return;
    }
    setMessages(threadQuery.data.messages.map((message) => normalizeEventDate(message) as AssistantMessage));
  }, [threadQuery.data, isStreaming]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages, streamingMessageId]);

  async function invalidateAssistantQueries(threadId?: AssistantThreadId | null) {
    await queryClient.invalidateQueries({
      queryKey: orpc.assistant.listThreads.key({ input: { projectId } }),
    });

    if (threadId) {
      await queryClient.invalidateQueries({
        queryKey: orpc.assistant.getThread.key({
          input: { projectId, threadId },
        }),
      });
    }
  }

  function applyStreamEvent(event: AssistantStreamEvent) {
    if (event.type === "thread") {
      const thread = normalizeEventDate(event.thread) as AssistantThread;
      setActiveThreadId(thread.id);
      return;
    }

    if (event.type === "user_message") {
      const message = normalizeEventDate(event.message) as AssistantMessage;
      setMessages((current) => [...current, message]);
      return;
    }

    if (event.type === "assistant_message_started") {
      resetStreamRenderer();
      const message: AssistantMessage = {
        id: event.messageId,
        threadId: event.threadId,
        role: "assistant",
        content: "",
        createdAt: new Date(event.createdAt),
      };
      streamingMessageIdRef.current = event.messageId;
      setStreamingMessageId(event.messageId);
      setMessages((current) => [...current, message]);
      return;
    }

    if (event.type === "delta") {
      appendStreamDelta(event.delta);
      return;
    }

    if (event.type === "done") {
      const message = normalizeEventDate(event.message) as AssistantMessage;
      queueFinalStreamMessage(message);
      return;
    }

    if (event.type === "error") {
      setStreamError(event.message);
      toast.error(event.message);
    }
  }

  async function sendMessage() {
    const content = input.trim();
    if (!content || isStreaming) return;
    finishActiveStreamAnimation();

    if (content.length > MAX_MESSAGE_LENGTH) {
      toast.error(`Messages must be ${MAX_MESSAGE_LENGTH.toLocaleString()} characters or less.`);
      return;
    }

    setInput("");
    setStreamError(null);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let currentThreadId = activeThreadId;

    try {
      const iterator = await client.assistant.sendMessage(
        {
          projectId,
          threadId: currentThreadId ?? undefined,
          content,
        },
        { signal: controller.signal },
      );

      for await (const event of iterator) {
        if (event.type === "thread") {
          currentThreadId = event.thread.id;
        }
        applyStreamEvent(event);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = getErrorMessage(error);
        setStreamError(message);
        toast.error(message);
      }
    } finally {
      abortControllerRef.current = null;
      if (controller.signal.aborted) {
        clearStreamingMessage();
        resetStreamRenderer();
      } else if (!streamFinalMessageRef.current) {
        finishActiveStreamAnimation();
      }
      justFinishedStreamingRef.current = true;
      await invalidateAssistantQueries(currentThreadId);
      inputRef.current?.focus();
    }
  }

  function stopStreaming() {
    abortControllerRef.current?.abort();
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void sendMessage();
  }

  const threadCountLabel = threads.length === 1 ? "1 chat" : `${threads.length} chats`;

  return (
    <div className="flex h-full gap-6"
    >
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#eef0f3] px-3 py-2 md:hidden">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              finishActiveStreamAnimation();
              didAutoSelectThreadRef.current = true;
              setActiveThreadId(null);
              setMessages([]);
              setStreamError(null);
            }}
            disabled={isStreaming}
          >
            New
          </Button>
          <select
            className="min-w-0 flex-1 rounded-[12px] border border-[#eef0f3] bg-white px-2 py-2 text-sm text-neutral-700"
            value={activeThreadId ?? ""}
            onChange={(event) => {
              finishActiveStreamAnimation();
              didAutoSelectThreadRef.current = true;
              setActiveThreadId((event.target.value || null) as AssistantThreadId | null);
              setStreamError(null);
            }}
            disabled={isStreaming}
          >
            <option value="">New chat</option>
            {threads.map((thread) => (
              <option key={thread.id} value={thread.id}>
                {thread.title}
              </option>
            ))}
          </select>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-6">
            {threadQuery.isLoading && activeThreadId ? (
              <div className="flex items-center justify-center py-16 text-neutral-500">
                Loading
              </div>
            ) : messages.length === 0 ? (
              <div className="flex min-h-[45vh] flex-col items-center justify-center text-center">
                <h2 className="text-lg font-semibold text-neutral-800">Assistant</h2>
              </div>
            ) : (
              messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isStreaming={message.id === streamingMessageId}
                />
              ))
            )}
            <div ref={messageEndRef} />
          </div>
        </ScrollArea>

        <div className="p-3">
          <div className="mx-auto flex max-w-4xl flex-col gap-2">
            {streamError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {streamError}
              </div>
            )}
            <div className="flex items-end gap-2">
              <Textarea
                ref={inputRef}
                autoResize
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask about this project"
                rows={1}
                className="max-h-48 min-h-12 leading-5"
                disabled={isStreaming}
              />
              {isStreaming ? (
                <Button type="button" variant="secondary" onClick={stopStreaming}>
                  Stop
                </Button>
              ) : (
                <Button type="button" onClick={() => void sendMessage()} disabled={!input.trim()}>
                  Send
                </Button>
              )}
            </div>
            <div className={cn("text-right text-xs", remainingChars < 0 ? "text-destructive" : "text-muted-foreground")}>
              {remainingChars.toLocaleString()}
            </div>
          </div>
        </div>
      </main>

      <aside className="hidden min-h-0 w-80 shrink-0 md:flex">
        <section className="flex min-h-0 w-full flex-col rounded-[18px] border border-[#eef0f3] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.03)]">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold leading-5 text-neutral-800">Threads</div>
              <div className="text-xs leading-5 text-neutral-500">{threadCountLabel}</div>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (isStreaming) return;
                finishActiveStreamAnimation();
                didAutoSelectThreadRef.current = true;
                setActiveThreadId(null);
                setMessages([]);
                setStreamError(null);
              }}
              disabled={isStreaming}
              title="New chat"
            >
              New
            </Button>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-1 pr-2">
              {threadsQuery.isLoading ? (
                <div className="rounded-[14px] px-3 py-3 text-sm text-neutral-500">Loading chats</div>
              ) : threads.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[#e5e7eb] px-3 py-4 text-sm text-neutral-500">
                  No chats yet
                </div>
              ) : (
                threads.map((thread) => (
                  <ThreadButton
                    key={thread.id}
                    thread={thread}
                    active={thread.id === activeThreadId}
                    onClick={() => {
                      if (isStreaming) return;
                      finishActiveStreamAnimation();
                      setActiveThreadId(thread.id);
                      setStreamError(null);
                    }}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </section>
      </aside>
    </div>
  );
}
