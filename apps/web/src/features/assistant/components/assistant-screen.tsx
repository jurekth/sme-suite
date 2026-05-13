import type { AssistantStreamEvent } from "@sme-suite/api/routers/assistant";
import type { AssistantMessageId, AssistantThreadId, ProjectId } from "@sme-suite/domain";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Loader2, MessageSquare, Plus, Send, Square } from "lucide-react";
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

function AssistantMarkdown({ children }: { children: string }) {
  return (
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
  );
}

function MessageBubble({ message, isStreaming }: { message: AssistantMessage; isStreaming?: boolean }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[min(720px,85%)] rounded-lg px-4 py-3 text-sm leading-6",
          isUser
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-card text-card-foreground",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : message.content ? (
          <AssistantMarkdown>{message.content}</AssistantMarkdown>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{isStreaming ? "Thinking" : "No response"}</span>
          </div>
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
        "flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors",
        active ? "bg-layer-3 text-foreground" : "text-muted-foreground hover:bg-layer-2 hover:text-foreground",
      )}
    >
      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{thread.title}</span>
        <span className="block truncate text-xs">{formatThreadTime(new Date(thread.updatedAt))}</span>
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
  const didAutoSelectThreadRef = useRef(false);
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

  useEffect(() => {
    didAutoSelectThreadRef.current = false;
    setActiveThreadId(null);
    setMessages([]);
    setStreamError(null);
  }, [projectId]);

  useEffect(() => {
    const firstThread = threads[0];
    if (didAutoSelectThreadRef.current || activeThreadId || !firstThread) return;
    didAutoSelectThreadRef.current = true;
    setActiveThreadId(firstThread.id);
  }, [activeThreadId, threads]);

  useEffect(() => {
    if (!threadQuery.data || isStreaming) return;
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
      const messageId = streamingMessageIdRef.current;
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId
            ? { ...message, content: `${message.content}${event.delta}` }
            : message,
        ),
      );
      return;
    }

    if (event.type === "done") {
      const message = normalizeEventDate(event.message) as AssistantMessage;
      setMessages((current) =>
        current.map((item) => item.id === message.id ? message : item),
      );
      streamingMessageIdRef.current = null;
      setStreamingMessageId(null);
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
      streamingMessageIdRef.current = null;
      setStreamingMessageId(null);
      await invalidateAssistantQueries(currentThreadId);
    }
  }

  function stopStreaming() {
    abortControllerRef.current?.abort();
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    void sendMessage();
  }

  return (
    <div className="flex h-full min-h-0 bg-background">
      <aside className="hidden w-72 shrink-0 border-r border-border bg-sidebar p-3 md:flex md:flex-col">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="text-sm font-semibold">Threads</div>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            onClick={() => {
              didAutoSelectThreadRef.current = true;
              setActiveThreadId(null);
              setMessages([]);
              setStreamError(null);
            }}
            title="New chat"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-1 pr-2">
            {threads.map((thread) => (
              <ThreadButton
                key={thread.id}
                thread={thread}
                active={thread.id === activeThreadId}
                onClick={() => {
                  if (isStreaming) return;
                  setActiveThreadId(thread.id);
                  setStreamError(null);
                }}
              />
            ))}
          </div>
        </ScrollArea>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 md:hidden">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              didAutoSelectThreadRef.current = true;
              setActiveThreadId(null);
              setMessages([]);
              setStreamError(null);
            }}
            disabled={isStreaming}
          >
            <Plus className="h-4 w-4" />
            New
          </Button>
          <select
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-2 text-sm"
            value={activeThreadId ?? ""}
            onChange={(event) => {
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
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading
              </div>
            ) : messages.length === 0 ? (
              <div className="flex min-h-[45vh] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                </div>
                <h2 className="text-lg font-semibold">Assistant</h2>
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

        <div className="border-t border-border bg-background p-3">
          <div className="mx-auto flex max-w-4xl flex-col gap-2">
            {streamError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {streamError}
              </div>
            )}
            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask about this project"
                className="min-h-20 resize-none"
                disabled={isStreaming}
              />
              {isStreaming ? (
                <Button type="button" variant="secondary" size="icon" onClick={stopStreaming} title="Stop">
                  <Square className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" size="icon" onClick={() => void sendMessage()} disabled={!input.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className={cn("text-right text-xs", remainingChars < 0 ? "text-destructive" : "text-muted-foreground")}>
              {remainingChars.toLocaleString()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
