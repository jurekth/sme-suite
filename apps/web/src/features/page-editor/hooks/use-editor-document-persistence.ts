import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { toast } from "sonner";

import { orpc, queryClient } from "@/utils/orpc";
import { useBuilderStore } from "@f/page-editor/lib/store";
import {
  parseBuilderDocument,
  parsePageContent,
  serializePageContent,
  type BuilderDocumentContent,
  type PageContent,
} from "../lib/page-content";
import { usePage } from "./use-page";
import type { ProjectId } from "@sme-suite/domain";

export type EditorDocumentScope = "header" | "page" | "footer";
export type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

const DOCUMENT_DRAFT_VERSION = 1;

interface StoredDocumentDraft {
  version: typeof DOCUMENT_DRAFT_VERSION;
  updatedAt: number;
  content: BuilderDocumentContent;
}

interface SavePayload {
  scope: EditorDocumentScope;
  content: BuilderDocumentContent;
}

interface PendingSave {
  scope: EditorDocumentScope;
  contentString: string;
  documentKey: string;
  storageKey: string;
}

interface UseEditorDocumentPersistenceOptions {
  scope: EditorDocumentScope;
  autoSaveDelay?: number;
  autoSave?: boolean;
}

function getDocumentDraftStorageKey(
  projectId: string,
  pageId: string,
  scope: EditorDocumentScope,
) {
  return `sme-suite:page-editor:${projectId}:${pageId}:${scope}:draft`;
}

function readDocumentDraft(storageKey: string): StoredDocumentDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredDocumentDraft>;
    if (
      parsed.version !== DOCUMENT_DRAFT_VERSION ||
      !parsed.content ||
      !Array.isArray(parsed.content.rootOrder)
    ) {
      window.localStorage.removeItem(storageKey);
      return null;
    }

    return parsed as StoredDocumentDraft;
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

function writeDocumentDraft(storageKey: string, content: BuilderDocumentContent) {
  if (typeof window === "undefined") return;

  try {
    const draft: StoredDocumentDraft = {
      version: DOCUMENT_DRAFT_VERSION,
      updatedAt: Date.now(),
      content,
    };

    window.localStorage.setItem(storageKey, JSON.stringify(draft));
  } catch {
    // Server save still runs; local draft persistence is best-effort.
  }
}

function removeDocumentDraft(storageKey: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage cleanup failures.
  }
}

function getStoreDocument(): BuilderDocumentContent {
  const state = useBuilderStore.getState();

  return {
    rootOrder: state.page.rootOrder,
    nodes: state.page.nodes,
  };
}

function toPageContent(content: BuilderDocumentContent): PageContent {
  return {
    page: {
      rootOrder: content.rootOrder,
      nodes: content.nodes,
    },
  };
}

export function useEditorDocumentPersistence({
  scope,
  autoSaveDelay = 2000,
  autoSave = true,
}: UseEditorDocumentPersistenceOptions) {
  const { projectId, pageId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });
  const { data: pageData } = usePage();
  const { data: siteLayoutData, isLoading: isSiteLayoutLoading } = useQuery(
    orpc.siteLayout.getAll.queryOptions({
      input: { projectId: projectId as ProjectId },
    }),
  );

  const setPage = useBuilderStore((state) => state.setPage);
  const resetToDefault = useBuilderStore((state) => state.resetToDefault);

  const [isInitialized, setIsInitialized] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string | null>(null);
  const pendingSaveRef = useRef<PendingSave | null>(null);
  const previousStateRef = useRef<string | null>(null);
  const initializedDocumentKeyRef = useRef<string | null>(null);
  const loadedScopeRef = useRef<EditorDocumentScope | null>(null);
  const loadedStorageKeyRef = useRef<string | null>(null);
  const scopeRef = useRef(scope);
  const pageIdRef = useRef(pageId);
  const projectIdRef = useRef(projectId);

  scopeRef.current = scope;
  pageIdRef.current = pageId;
  projectIdRef.current = projectId;

  const documentKey = `${pageId}:${scope}`;
  const storageKey = getDocumentDraftStorageKey(projectId, pageId, scope);
  const storageKeyRef = useRef(storageKey);
  storageKeyRef.current = storageKey;

  const saveMutation = useMutation({
    mutationFn: async ({ scope: saveScope, content }: SavePayload) => {
      if (saveScope === "page") {
        return await orpc.page.update.call({
          id: pageIdRef.current,
          projectId: projectIdRef.current,
          content: serializePageContent(toPageContent(content)),
        });
      }

      return await orpc.siteLayout.upsert.call({
        projectId: projectIdRef.current as ProjectId,
        slot: saveScope,
        content,
      });
    },
    onSuccess: (data) => {
      const pendingSave = pendingSaveRef.current;
      const saveMatchesActiveDocument =
        !!pendingSave && pendingSave.documentKey === initializedDocumentKeyRef.current;

      if (pendingSave && saveMatchesActiveDocument) {
        lastSavedContentRef.current = pendingSave.contentString;
      }
      pendingSaveRef.current = null;

      const currentContent = getStoreDocument();
      const currentString = JSON.stringify(currentContent);

      if (
        pendingSave &&
        saveMatchesActiveDocument &&
        currentString === pendingSave.contentString
      ) {
        removeDocumentDraft(pendingSave.storageKey);
        setSaveStatus("saved");
        window.setTimeout(() => setSaveStatus("idle"), 2000);
      } else if (pendingSave && !saveMatchesActiveDocument) {
        removeDocumentDraft(pendingSave.storageKey);
      } else {
        if (pendingSave) {
          writeDocumentDraft(pendingSave.storageKey, currentContent);
        }
        if (saveMatchesActiveDocument) {
          setSaveStatus("unsaved");
        }
      }

      if (pendingSave?.scope === "page") {
        queryClient.setQueryData(
          orpc.page.getOne.key({
            input: { projectId: projectIdRef.current, id: pageIdRef.current },
          }),
          data,
        );
      } else {
        queryClient.invalidateQueries({
          queryKey: orpc.siteLayout.getAll.key({
            input: { projectId: projectIdRef.current as ProjectId },
          }),
        });
      }
    },
    onError: (error) => {
      pendingSaveRef.current = null;
      setSaveStatus("error");
      toast.error(`Failed to save: ${error.message}`);
    },
  });

  const mutateRef = useRef(saveMutation.mutate);
  mutateRef.current = saveMutation.mutate;

  const saveRef = useRef(() => {
    const content = getStoreDocument();
    const contentString = JSON.stringify(content);
    const saveStorageKey = loadedStorageKeyRef.current ?? storageKeyRef.current;

    if (contentString === lastSavedContentRef.current) {
      removeDocumentDraft(saveStorageKey);
      return;
    }

    const saveScope = loadedScopeRef.current ?? scopeRef.current;
    pendingSaveRef.current = {
      scope: saveScope,
      contentString,
      documentKey: initializedDocumentKeyRef.current ?? documentKey,
      storageKey: saveStorageKey,
    };
    setSaveStatus("saving");
    mutateRef.current({ scope: saveScope, content });
  });

  saveRef.current = () => {
    const content = getStoreDocument();
    const contentString = JSON.stringify(content);
    const saveStorageKey = loadedStorageKeyRef.current ?? storageKeyRef.current;

    if (contentString === lastSavedContentRef.current) {
      removeDocumentDraft(saveStorageKey);
      return;
    }

    const saveScope = loadedScopeRef.current ?? scopeRef.current;
    pendingSaveRef.current = {
      scope: saveScope,
      contentString,
      documentKey: initializedDocumentKeyRef.current ?? documentKey,
      storageKey: saveStorageKey,
    };
    setSaveStatus("saving");
    mutateRef.current({ scope: saveScope, content });
  };

  const saveNow = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    saveRef.current();
  }, []);

  useEffect(() => {
    if (initializedDocumentKeyRef.current === documentKey) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
      saveRef.current();
    }

    setIsInitialized(false);
    setSaveStatus("idle");
    lastSavedContentRef.current = null;
    previousStateRef.current = null;
    loadedScopeRef.current = null;
    loadedStorageKeyRef.current = null;
    useBuilderStore.temporal.getState().clear();
  }, [documentKey]);

  useEffect(() => {
    if (!pageData || initializedDocumentKeyRef.current === documentKey) return;
    if (scope !== "page" && isSiteLayoutLoading) return;

    const serverContent =
      scope === "page"
        ? parsePageContent(pageData.content)?.page ?? null
        : parseBuilderDocument(siteLayoutData?.[scope]?.content);
    const serverContentString = serverContent ? JSON.stringify(serverContent) : null;
    const localDraft = readDocumentDraft(storageKey);
    const localDraftContent = localDraft?.content ?? null;
    const localDraftString = localDraftContent ? JSON.stringify(localDraftContent) : null;
    const loadedLocalDraft = !!localDraftContent && localDraftString !== serverContentString;
    const content = loadedLocalDraft ? localDraftContent : serverContent;

    if (content) {
      setPage(content.nodes, content.rootOrder);
      const contentString = JSON.stringify(content);
      lastSavedContentRef.current = loadedLocalDraft ? serverContentString : contentString;
      previousStateRef.current = contentString;
    } else if (scope === "page") {
      resetToDefault();
      const initialContent = getStoreDocument();
      const initialString = JSON.stringify(initialContent);
      lastSavedContentRef.current = initialString;
      previousStateRef.current = initialString;
    } else {
      setPage({}, []);
      const emptyString = JSON.stringify({ rootOrder: [], nodes: {} });
      lastSavedContentRef.current = serverContentString ?? emptyString;
      previousStateRef.current = emptyString;
    }

    initializedDocumentKeyRef.current = documentKey;
    loadedScopeRef.current = scope;
    loadedStorageKeyRef.current = storageKey;
    setIsInitialized(true);

    if (loadedLocalDraft) {
      setSaveStatus("unsaved");
      if (autoSave) {
        saveTimeoutRef.current = setTimeout(() => {
          saveRef.current();
        }, autoSaveDelay);
      }
    } else {
      removeDocumentDraft(storageKey);
    }
  }, [
    autoSave,
    autoSaveDelay,
    documentKey,
    isSiteLayoutLoading,
    pageData,
    resetToDefault,
    scope,
    setPage,
    siteLayoutData,
    storageKey,
  ]);

  useEffect(() => {
    if (!autoSave) return;

    const unsubscribe = useBuilderStore.subscribe((state) => {
      if (initializedDocumentKeyRef.current !== documentKey) return;

      const currentContent: BuilderDocumentContent = {
        rootOrder: state.page.rootOrder,
        nodes: state.page.nodes,
      };
      const currentString = JSON.stringify(currentContent);

      if (currentString !== previousStateRef.current) {
        previousStateRef.current = currentString;
        writeDocumentDraft(storageKeyRef.current, currentContent);

        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        setSaveStatus("unsaved");
        saveTimeoutRef.current = setTimeout(() => {
          saveRef.current();
        }, autoSaveDelay);
      }
    });

    return () => {
      unsubscribe();
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveRef.current();
      }
    };
  }, [autoSave, autoSaveDelay, documentKey]);

  const isActiveDocumentInitialized =
    isInitialized && initializedDocumentKeyRef.current === documentKey;

  return {
    isInitialized: isActiveDocumentInitialized,
    saveStatus,
    saveNow,
    isSaving: saveMutation.isPending,
    pageData,
    siteLayoutData,
  };
}
