import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { toast } from "@/components/ui/toast";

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

interface SavePayload {
  ref: EditorDocumentRef;
  content: BuilderDocumentContent;
  contentString: string;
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

function resolveServerDocument({
  serverDocument,
}: {
  serverDocument: BuilderDocumentContent | null;
}) {
  const document = serverDocument ?? createEmptyDocument();

  return {
    document: cloneDocument(document),
    savedString: documentToString(document),
    previousString: documentToString(document),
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
  const siteLayoutDataKeyRef = useRef<string | null>(null);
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

    if (contentString === savedStringsRef.current[saveScopeValue]) {
      dirtyRef.current[saveScopeValue] = false;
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
    siteLayoutDataKeyRef.current = null;

    // Editor works on the draft: fall back to published content when no draft.
    const pageDocument = parsePageContent(pageData.draftContent ?? pageData.content)?.page ?? null;
    const resolvedPage = resolveServerDocument({
      serverDocument: pageDocument,
    });

    documentsRef.current.page = resolvedPage.document;
    savedStringsRef.current.page = pageDocument ? resolvedPage.savedString : null;
    previousStringsRef.current.page = pageDocument ? resolvedPage.previousString : null;
    dirtyRef.current.page = false;

    for (const layoutScope of ["header", "footer"] as const) {
      const layoutRow = siteLayoutData?.[layoutScope];
      const resolvedLayout = resolveServerDocument({
        serverDocument: parseBuilderDocument(layoutRow?.draftContent ?? layoutRow?.content),
      });

      documentsRef.current[layoutScope] = resolvedLayout.document;
      savedStringsRef.current[layoutScope] = resolvedLayout.savedString;
      previousStringsRef.current[layoutScope] = resolvedLayout.previousString;
      dirtyRef.current[layoutScope] = false;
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
    if (!isInitialized || !siteLayoutData) return;

    const dataKey = JSON.stringify(siteLayoutData);
    if (dataKey === siteLayoutDataKeyRef.current) return;

    siteLayoutDataKeyRef.current = dataKey;

    for (const layoutScope of ["header", "footer"] as const) {
      if (dirtyRef.current[layoutScope]) continue;

      const layoutRow = siteLayoutData[layoutScope];
      const serverDocument = parseBuilderDocument(layoutRow?.draftContent ?? layoutRow?.content);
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

      if (dirtyRef.current[currentScope]) {
        setSaveStatus("unsaved");

        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(() => {
          saveScope(currentScope);
        }, autoSaveDelay);
      } else {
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
