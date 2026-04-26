/**
 * usePagePersistence - Load and auto-save page content
 *
 * This hook:
 * 1. Loads page content from the server on mount
 * 2. Initializes the builder store with the loaded content
 * 3. Auto-saves changes with debouncing
 * 4. Provides save status for UI feedback
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { toast } from 'sonner';
import { usePage } from './use-page';
import { orpc, queryClient } from '@/utils/orpc';
import { useBuilderStore } from '@f/page-editor/lib/store';
import { parsePageContent, serializePageContent, type PageContent } from '../lib/page-content';

// =============================================================================
// TYPES
// =============================================================================

export type SaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';

const PAGE_DRAFT_VERSION = 1;

interface StoredPageDraft {
  version: typeof PAGE_DRAFT_VERSION;
  updatedAt: number;
  content: PageContent;
}

function getPageDraftStorageKey(projectId: string, pageId: string) {
  return `sme-suite:page-editor:${projectId}:${pageId}:draft`;
}

function readPageDraft(storageKey: string): StoredPageDraft | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredPageDraft>;
    if (parsed.version !== PAGE_DRAFT_VERSION || !parsed.content?.page) {
      window.localStorage.removeItem(storageKey);
      return null;
    }

    return parsed as StoredPageDraft;
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

function writePageDraft(storageKey: string, content: PageContent) {
  if (typeof window === 'undefined') return;

  try {
    const draft: StoredPageDraft = {
      version: PAGE_DRAFT_VERSION,
      updatedAt: Date.now(),
      content,
    };

    window.localStorage.setItem(storageKey, JSON.stringify(draft));
  } catch {
    // Server save still runs; local draft persistence is best-effort.
  }
}

function removePageDraft(storageKey: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage cleanup failures.
  }
}

// =============================================================================
// HOOK
// =============================================================================

interface UsePagePersistenceOptions {
  /** Auto-save debounce delay in milliseconds (default: 2000) */
  autoSaveDelay?: number;
  /** Enable auto-save (default: true) */
  autoSave?: boolean;
}

export function usePagePersistence(options: UsePagePersistenceOptions = {}) {
  const { autoSaveDelay = 2000, autoSave = true } = options;

  // Get route params
  const { projectId, pageId } = useParams({
    from: '/_authenticated/project/$projectId/page/$pageId',
  });

  // Get page data from the loader/cache
  const { data: pageData } = usePage();

  // Store actions - these are stable references from zustand
  const setPage = useBuilderStore((state) => state.setPage);
  const resetToDefault = useBuilderStore((state) => state.resetToDefault);

  // Track initialization - include which page was loaded
  const [isInitialized, setIsInitialized] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  // Refs for auto-save - use refs to avoid dependency issues
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string | null>(null);
  const pendingSaveContentRef = useRef<string | null>(null);
  const previousStateRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);
  // Track which page was initialized to detect page switches
  const initializedPageIdRef = useRef<string | null>(null);

  // Store pageId and projectId in refs to use in callbacks without dependencies
  const pageIdRef = useRef(pageId);
  const projectIdRef = useRef(projectId);
  pageIdRef.current = pageId;
  projectIdRef.current = projectId;

  const storageKeyRef = useRef(getPageDraftStorageKey(projectId, pageId));
  storageKeyRef.current = getPageDraftStorageKey(projectId, pageId);

  // =============================================================================
  // RESET STATE WHEN PAGE CHANGES
  // =============================================================================

  // Detect page change and reset initialization state
  if (initializedPageIdRef.current !== null && initializedPageIdRef.current !== pageId) {
    // Page changed - reset all state
    isInitializedRef.current = false;
    initializedPageIdRef.current = null;
    lastSavedContentRef.current = null;
    pendingSaveContentRef.current = null;
    previousStateRef.current = null;

    // Clear any pending save timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    // Clear undo/redo history from the previous page
    useBuilderStore.temporal.getState().clear();

    // Reset React state synchronously to trigger loading UI
    if (isInitialized) {
      setIsInitialized(false);
      setSaveStatus('idle');
    }
  }

  // =============================================================================
  // SAVE MUTATION
  // =============================================================================

  const saveMutation = useMutation({
    mutationFn: async (content: PageContent) => {
      return await orpc.page.update.call({
        id: pageIdRef.current,
        projectId: projectIdRef.current,
        content: serializePageContent(content),
      });
    },
    onSuccess: (data) => {
      const savedString = pendingSaveContentRef.current;
      if (savedString) {
        lastSavedContentRef.current = savedString;
      }
      pendingSaveContentRef.current = null;

      const state = useBuilderStore.getState();
      const currentContent = serializePageContent({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
      });
      const currentString = JSON.stringify(currentContent);

      if (savedString && currentString === savedString) {
        removePageDraft(storageKeyRef.current);
        setSaveStatus('saved');
        window.setTimeout(() => setSaveStatus('idle'), 2000);
      } else {
        writePageDraft(storageKeyRef.current, currentContent);
        setSaveStatus('unsaved');
      }

      // Update the query cache with new data
      queryClient.setQueryData(
        orpc.page.getOne.key({ input: { projectId: projectIdRef.current, id: pageIdRef.current } }),
        data
      );
    },
    onError: (error) => {
      pendingSaveContentRef.current = null;
      setSaveStatus('error');
      toast.error(`Failed to save: ${error.message}`);
    },
  });

  // Store mutate function in ref to avoid dependency issues
  const mutateRef = useRef(saveMutation.mutate);
  mutateRef.current = saveMutation.mutate;

  // =============================================================================
  // SAVE FUNCTION (stable reference via ref)
  // =============================================================================

  const saveRef = useRef(() => {
    const state = useBuilderStore.getState();

    const content: PageContent = {
      page: {
        rootOrder: state.page.rootOrder,
        nodes: state.page.nodes,
      },
    };

    // Only save if content has changed
    const contentString = JSON.stringify(content);
    if (contentString === lastSavedContentRef.current) {
      removePageDraft(storageKeyRef.current);
      return;
    }

    pendingSaveContentRef.current = contentString;
    setSaveStatus('saving');
    mutateRef.current(content);
  });

  // Keep save function updated
  saveRef.current = () => {
    const state = useBuilderStore.getState();

    const content: PageContent = {
      page: {
        rootOrder: state.page.rootOrder,
        nodes: state.page.nodes,
      },
    };

    // Only save if content has changed
    const contentString = JSON.stringify(content);
    if (contentString === lastSavedContentRef.current) {
      removePageDraft(storageKeyRef.current);
      return;
    }

    pendingSaveContentRef.current = contentString;
    setSaveStatus('saving');
    mutateRef.current(content);
  };

  // =============================================================================
  // MANUAL SAVE (for save button)
  // =============================================================================

  const saveNow = useCallback(() => {
    // Clear any pending auto-save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    saveRef.current();
  }, []);

  // =============================================================================
  // LOAD CONTENT ON MOUNT
  // =============================================================================

  useEffect(() => {
    // Skip if already initialized for this page
    if (!pageData || isInitializedRef.current) return;

    const serverContent = parsePageContent(pageData.content);
    const serverContentString = serverContent ? JSON.stringify(serverContent) : null;
    const localDraft = readPageDraft(storageKeyRef.current);
    const localDraftContent = localDraft?.content ?? null;
    const localDraftString = localDraftContent ? JSON.stringify(localDraftContent) : null;
    const loadedLocalDraft = !!localDraftContent && localDraftString !== serverContentString;
    const content = loadedLocalDraft ? localDraftContent : serverContent;

    if (content?.page) {
      // Load existing content
      setPage(content.page.nodes, content.page.rootOrder);
      // Store initial content for change detection
      const contentString = JSON.stringify(content);
      lastSavedContentRef.current = loadedLocalDraft ? serverContentString : contentString;
      previousStateRef.current = contentString;
    } else {
      // No content yet - reset store to default state
      // This prevents stale content from a previously edited page from persisting
      resetToDefault();

      // Store the default state as baseline for change detection
      const state = useBuilderStore.getState();
      const initialContent = JSON.stringify(serializePageContent({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
      }));
      lastSavedContentRef.current = initialContent;
      previousStateRef.current = initialContent;
    }

    // Mark as initialized AFTER setting up refs, and track which page
    isInitializedRef.current = true;
    initializedPageIdRef.current = pageId;
    setIsInitialized(true);

    if (loadedLocalDraft) {
      setSaveStatus('unsaved');
      if (autoSave) {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        saveTimeoutRef.current = setTimeout(() => {
          saveRef.current();
        }, autoSaveDelay);
      }
    } else if (!loadedLocalDraft) {
      removePageDraft(storageKeyRef.current);
    }
  }, [pageData, pageId, setPage, resetToDefault, autoSave, autoSaveDelay]);

  // =============================================================================
  // AUTO-SAVE ON STORE CHANGES
  // =============================================================================

  useEffect(() => {
    if (!autoSave) return;

    // Subscribe to store changes (zustand v4+ simple subscribe API)
    const unsubscribe = useBuilderStore.subscribe((state) => {
      // Don't process changes until initialized
      if (!isInitializedRef.current) return;

      // Extract only the content we care about (not selection/hover state)
      const currentContent = serializePageContent({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
      });
      const currentString = JSON.stringify(currentContent);

      // Check if content actually changed
      if (currentString !== previousStateRef.current) {
        previousStateRef.current = currentString;
        writePageDraft(storageKeyRef.current, currentContent);

        // Clear existing timeout
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        // Set new debounced save
        setSaveStatus('unsaved');
        saveTimeoutRef.current = setTimeout(() => {
          saveRef.current();
        }, autoSaveDelay);
      }
    });

    return () => {
      unsubscribe();
      // Save on unmount if there are pending changes
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveRef.current();
      }
    };
  }, [autoSave, autoSaveDelay]); // Stable dependencies only

  return {
    /** Whether the store has been initialized with loaded content */
    isInitialized,
    /** Current save status for UI feedback */
    saveStatus,
    /** Manually trigger a save (bypasses debounce) */
    saveNow,
    /** Whether a save is currently in progress */
    isSaving: saveMutation.isPending,
    /** The page data from the server */
    pageData,
  };
}

export default usePagePersistence;
