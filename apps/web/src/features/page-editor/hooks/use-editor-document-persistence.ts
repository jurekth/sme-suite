import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
export type EditorSiteLayoutSlot = Extract<EditorDocumentScope, "header" | "footer">;
export type EditorDocumentRef =
  | { kind: "page"; pageId: string }
  | { kind: "siteLayout"; slot: EditorSiteLayoutSlot };
export type EditorDocumentKey = `page:${string}` | `site-layout:${EditorSiteLayoutSlot}`;
export type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

const DOCUMENT_DRAFT_VERSION = 1;

interface StoredDocumentDraft {
  version: typeof DOCUMENT_DRAFT_VERSION;
  updatedAt: number;
  content: BuilderDocumentContent;
}

interface SavePayload {
  ref: EditorDocumentRef;
  content: BuilderDocumentContent;
  contentString: string;
  storageKey: string;
}

interface UseEditorDocumentPersistenceOptions {
  autoSaveDelay?: number;
  autoSave?: boolean;
}

type DocumentMap = Record<EditorDocumentScope, BuilderDocumentContent>;
type StringMap = Record<EditorDocumentScope, string | null>;
type DirtyMap = Record<EditorDocumentScope, boolean>;

export function createEditorDocumentRef(
  scope: EditorDocumentScope,
  pageId: string,
): EditorDocumentRef {
  return scope === "page"
    ? { kind: "page", pageId }
    : { kind: "siteLayout", slot: scope };
}

export function getEditorDocumentScope(ref: EditorDocumentRef): EditorDocumentScope {
  return ref.kind === "page" ? "page" : ref.slot;
}

export function getEditorDocumentKey(ref: EditorDocumentRef): EditorDocumentKey {
  return ref.kind === "page"
    ? `page:${ref.pageId}`
    : `site-layout:${ref.slot}`;
}

export function getEditorDocumentLabel(ref: EditorDocumentRef): string {
  if (ref.kind === "page") return "page";
  return `shared ${ref.slot}`;
}

function createEmptyDocument(): BuilderDocumentContent {
  return {
    rootOrder: [],
    nodes: {},
  };
}

function createDocumentMap(): DocumentMap {
  return {
    header: createEmptyDocument(),
    page: createEmptyDocument(),
    footer: createEmptyDocument(),
  };
}

function createStringMap(): StringMap {
  return {
    header: null,
    page: null,
    footer: null,
  };
}

function createDirtyMap(): DirtyMap {
  return {
    header: false,
    page: false,
    footer: false,
  };
}

function cloneDocument(document: BuilderDocumentContent): BuilderDocumentContent {
  return {
    rootOrder: [...document.rootOrder],
    nodes: JSON.parse(JSON.stringify(document.nodes)) as BuilderDocumentContent["nodes"],
  };
}

function cloneDocumentMap(documents: DocumentMap): DocumentMap {
  return {
    header: cloneDocument(documents.header),
    page: cloneDocument(documents.page),
    footer: cloneDocument(documents.footer),
  };
}

function documentToString(document: BuilderDocumentContent): string {
  return JSON.stringify(document);
}

function getDocumentDraftStorageKey(
  projectId: string,
  ref: EditorDocumentRef,
) {
  return `sme-suite:page-editor:${projectId}:${getEditorDocumentKey(ref)}:draft`;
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

function resolveDocumentWithDraft({
  projectId,
  pageId,
  scope,
  serverDocument,
}: {
  projectId: string;
  pageId: string;
  scope: EditorDocumentScope;
  serverDocument: BuilderDocumentContent | null;
}) {
  const ref = createEditorDocumentRef(scope, pageId);
  const storageKey = getDocumentDraftStorageKey(projectId, ref);
  const serverString = serverDocument ? documentToString(serverDocument) : null;
  const draft = readDocumentDraft(storageKey);
  const draftDocument = draft?.content ?? null;
  const draftString = draftDocument ? documentToString(draftDocument) : null;
  const usesDraft = !!draftDocument && draftString !== serverString;
  const document = usesDraft
    ? draftDocument
    : serverDocument ?? createEmptyDocument();

  return {
    document: cloneDocument(document),
    savedString: usesDraft ? serverString : documentToString(document),
    previousString: documentToString(document),
    usesDraft,
    storageKey,
  };
}

export function useEditorDocumentPersistence({
  autoSaveDelay = 2000,
  autoSave = true,
}: UseEditorDocumentPersistenceOptions = {}) {
  const { projectId, pageId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });
  const { data: pageData } = usePage();
  const { data: siteLayoutData } = useQuery(
    orpc.siteLayout.getAll.queryOptions({
      input: { projectId: projectId as ProjectId },
    }),
  );

  const setPage = useBuilderStore((state) => state.setPage);
  const resetToDefault = useBuilderStore((state) => state.resetToDefault);

  const [isInitialized, setIsInitialized] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [activeDocumentRef, setActiveDocumentRef] = useState<EditorDocumentRef>(() =>
    createEditorDocumentRef("page", pageId),
  );
  const [documents, setDocuments] = useState<DocumentMap>(() => cloneDocumentMap(createDocumentMap()));

  const documentsRef = useRef<DocumentMap>(createDocumentMap());
  const savedStringsRef = useRef<StringMap>(createStringMap());
  const previousStringsRef = useRef<StringMap>(createStringMap());
  const dirtyRef = useRef<DirtyMap>(createDirtyMap());
  const activeScopeRef = useRef<EditorDocumentScope>("page");
  const initializedPageKeyRef = useRef<string | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHydratingRef = useRef(false);
  const hasAppliedSiteLayoutRef = useRef(false);
  const pageIdRef = useRef(pageId);
  const projectIdRef = useRef(projectId);

  pageIdRef.current = pageId;
  projectIdRef.current = projectId;

  const pageKey = `${projectId}:${pageId}`;

  const publishDocuments = useCallback(() => {
    setDocuments(cloneDocumentMap(documentsRef.current));
  }, []);

  const flushActiveStoreDocument = useCallback(() => {
    const activeScope = activeScopeRef.current;
    const content = cloneDocument(getStoreDocument());
    documentsRef.current[activeScope] = content;
    previousStringsRef.current[activeScope] = documentToString(content);
    dirtyRef.current[activeScope] = documentToString(content) !== savedStringsRef.current[activeScope];
    return content;
  }, []);

  const hydrateScope = useCallback((nextScope: EditorDocumentScope) => {
    isHydratingRef.current = true;

    if (
      nextScope === "page" &&
      documentsRef.current.page.rootOrder.length === 0 &&
      Object.keys(documentsRef.current.page.nodes).length === 0 &&
      savedStringsRef.current.page === null
    ) {
      resetToDefault();
      const defaultDocument = cloneDocument(getStoreDocument());
      documentsRef.current.page = defaultDocument;
      savedStringsRef.current.page = documentToString(defaultDocument);
      previousStringsRef.current.page = documentToString(defaultDocument);
      dirtyRef.current.page = false;
    } else {
      const document = cloneDocument(documentsRef.current[nextScope]);
      setPage(document.nodes, document.rootOrder);
      previousStringsRef.current[nextScope] = documentToString(document);
    }

    useBuilderStore.temporal.getState().clear();
    isHydratingRef.current = false;
  }, [resetToDefault, setPage]);

  const saveMutation = useMutation({
    mutationFn: async ({ ref, content }: SavePayload) => {
      if (ref.kind === "page") {
        return await orpc.page.update.call({
          id: ref.pageId,
          projectId: projectIdRef.current,
          content: serializePageContent(toPageContent(content)),
        });
      }

      return await orpc.siteLayout.upsert.call({
        projectId: projectIdRef.current as ProjectId,
        slot: ref.slot,
        content,
      });
    },
    onSuccess: (data, savedDocument) => {
      const savedScope = getEditorDocumentScope(savedDocument.ref);
      savedStringsRef.current[savedScope] = savedDocument.contentString;
      const currentString = documentToString(documentsRef.current[savedScope]);
      const isStillDirty = currentString !== savedDocument.contentString;
      dirtyRef.current[savedScope] = isStillDirty;

      if (isStillDirty) {
        writeDocumentDraft(savedDocument.storageKey, documentsRef.current[savedScope]);
      } else {
        removeDocumentDraft(savedDocument.storageKey);
      }

      if (savedDocument.ref.kind === "page") {
        queryClient.setQueryData(
          orpc.page.getOne.key({
            input: { projectId: projectIdRef.current, id: savedDocument.ref.pageId },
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
      publishDocuments();

      if (activeScopeRef.current === savedScope) {
        if (isStillDirty) {
          setSaveStatus("unsaved");
        } else {
          setSaveStatus("saved");
          window.setTimeout(() => {
            if (activeScopeRef.current === savedScope) {
              setSaveStatus("idle");
            }
          }, 2000);
        }
      }
    },
    onError: (error, failedDocument) => {
      if (activeScopeRef.current === getEditorDocumentScope(failedDocument.ref)) {
        setSaveStatus("error");
      }
      toast.error(`Failed to save: ${error.message}`);
    },
  });

  const mutateRef = useRef(saveMutation.mutate);
  mutateRef.current = saveMutation.mutate;

  const saveScope = useCallback((saveScopeValue: EditorDocumentScope) => {
    const ref = createEditorDocumentRef(saveScopeValue, pageIdRef.current);
    const content = cloneDocument(
      saveScopeValue === activeScopeRef.current
        ? getStoreDocument()
        : documentsRef.current[saveScopeValue],
    );
    documentsRef.current[saveScopeValue] = content;
    const contentString = documentToString(content);
    const storageKey = getDocumentDraftStorageKey(
      projectIdRef.current,
      ref,
    );

    if (contentString === savedStringsRef.current[saveScopeValue]) {
      dirtyRef.current[saveScopeValue] = false;
      removeDocumentDraft(storageKey);
      publishDocuments();
      if (activeScopeRef.current === saveScopeValue) {
        setSaveStatus("idle");
      }
      return;
    }

    setSaveStatus("saving");
    mutateRef.current({
      ref,
      content,
      contentString,
      storageKey,
    });
  }, [publishDocuments]);

  const saveNow = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    saveScope(activeScopeRef.current);
  }, [saveScope]);

  useEffect(() => {
    if (!pageData || initializedPageKeyRef.current === pageKey) return;

    documentsRef.current = createDocumentMap();
    savedStringsRef.current = createStringMap();
    previousStringsRef.current = createStringMap();
    dirtyRef.current = createDirtyMap();
    hasAppliedSiteLayoutRef.current = false;

    const pageDocument = parsePageContent(pageData.content)?.page ?? null;
    const resolvedPage = resolveDocumentWithDraft({
      projectId,
      pageId,
      scope: "page",
      serverDocument: pageDocument,
    });

    documentsRef.current.page = resolvedPage.document;
    savedStringsRef.current.page = pageDocument || resolvedPage.usesDraft
      ? resolvedPage.savedString
      : null;
    previousStringsRef.current.page = pageDocument || resolvedPage.usesDraft
      ? resolvedPage.previousString
      : null;
    dirtyRef.current.page = resolvedPage.usesDraft;

    for (const layoutScope of ["header", "footer"] as const) {
      const resolvedLayout = resolveDocumentWithDraft({
        projectId,
        pageId,
        scope: layoutScope,
        serverDocument: parseBuilderDocument(siteLayoutData?.[layoutScope]?.content),
      });

      documentsRef.current[layoutScope] = resolvedLayout.document;
      savedStringsRef.current[layoutScope] = resolvedLayout.savedString;
      previousStringsRef.current[layoutScope] = resolvedLayout.previousString;
      dirtyRef.current[layoutScope] = resolvedLayout.usesDraft;
    }

    const initialScope: EditorDocumentScope = "page";
    const initialRef = createEditorDocumentRef(initialScope, pageId);
    initializedPageKeyRef.current = pageKey;
    activeScopeRef.current = initialScope;
    setActiveDocumentRef(initialRef);
    hydrateScope(initialScope);
    publishDocuments();
    setSaveStatus(dirtyRef.current[initialScope] ? "unsaved" : "idle");
    setIsInitialized(true);
  }, [hydrateScope, pageData, pageId, pageKey, projectId, publishDocuments, siteLayoutData]);

  useEffect(() => {
    if (!isInitialized || !siteLayoutData || hasAppliedSiteLayoutRef.current) return;

    for (const layoutScope of ["header", "footer"] as const) {
      if (dirtyRef.current[layoutScope]) continue;

      const serverDocument = parseBuilderDocument(siteLayoutData[layoutScope]?.content);
      if (!serverDocument) continue;

      const document = cloneDocument(serverDocument);
      const documentString = documentToString(document);
      documentsRef.current[layoutScope] = document;
      savedStringsRef.current[layoutScope] = documentString;
      previousStringsRef.current[layoutScope] = documentString;

      if (activeScopeRef.current === layoutScope) {
        hydrateScope(layoutScope);
      }
    }

    hasAppliedSiteLayoutRef.current = true;
    publishDocuments();
  }, [hydrateScope, isInitialized, publishDocuments, siteLayoutData]);

  const enterDocument = useCallback((nextRef: EditorDocumentRef) => {
    if (!isInitialized) return;

    const nextScope = getEditorDocumentScope(nextRef);
    if (activeScopeRef.current === nextScope) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    const previousScope = activeScopeRef.current;
    flushActiveStoreDocument();
    saveScope(previousScope);

    useBuilderStore.getState().selectNode(null);
    hydrateScope(nextScope);
    activeScopeRef.current = nextScope;
    setActiveDocumentRef(nextRef);
    publishDocuments();
    setSaveStatus(dirtyRef.current[nextScope] ? "unsaved" : "idle");
  }, [
    flushActiveStoreDocument,
    hydrateScope,
    isInitialized,
    publishDocuments,
    saveScope,
  ]);

  const enterScope = useCallback((nextScope: EditorDocumentScope) => {
    enterDocument(createEditorDocumentRef(nextScope, pageIdRef.current));
  }, [enterDocument]);

  const exitToPage = useCallback(() => {
    enterScope("page");
  }, [enterScope]);

  useLayoutEffect(() => {
    const currentScope = getEditorDocumentScope(activeDocumentRef);
    if (activeScopeRef.current !== currentScope) {
      activeScopeRef.current = currentScope;
    }
  }, [activeDocumentRef]);

  useEffect(() => {
    if (!autoSave || !isInitialized) return;

    const unsubscribe = useBuilderStore.subscribe((state) => {
      if (isHydratingRef.current) return;

      const currentScope = activeScopeRef.current;
      const currentContent: BuilderDocumentContent = {
        rootOrder: state.page.rootOrder,
        nodes: state.page.nodes,
      };
      const currentString = documentToString(currentContent);

      if (currentString === previousStringsRef.current[currentScope]) {
        return;
      }

      documentsRef.current[currentScope] = cloneDocument(currentContent);
      previousStringsRef.current[currentScope] = currentString;
      dirtyRef.current[currentScope] = currentString !== savedStringsRef.current[currentScope];

      const storageKey = getDocumentDraftStorageKey(
        projectId,
        createEditorDocumentRef(currentScope, pageId),
      );

      if (dirtyRef.current[currentScope]) {
        writeDocumentDraft(storageKey, currentContent);
        setSaveStatus("unsaved");

        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(() => {
          saveScope(currentScope);
        }, autoSaveDelay);
      } else {
        removeDocumentDraft(storageKey);
        setSaveStatus("idle");
      }
    });

    return () => {
      unsubscribe();
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
        saveScope(activeScopeRef.current);
      }
    };
  }, [autoSave, autoSaveDelay, isInitialized, pageId, projectId, saveScope]);

  return {
    isInitialized,
    activeDocumentRef,
    activeScope: getEditorDocumentScope(activeDocumentRef),
    activeDocumentLabel: getEditorDocumentLabel(activeDocumentRef),
    documents,
    enterDocument,
    enterScope,
    exitToPage,
    saveStatus,
    saveNow,
    isSaving: saveMutation.isPending,
    pageData,
  };
}
