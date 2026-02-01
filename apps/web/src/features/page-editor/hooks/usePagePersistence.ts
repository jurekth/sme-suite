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
import { usePage } from '@/hooks/use-page';
import { orpc, queryClient } from '@/utils/orpc';
import { useBuilderStore } from '@f/page-editor/lib/store';
import type { BuilderNode, Branding } from '@f/page-editor/lib/types';

// =============================================================================
// TYPES
// =============================================================================

/**
 * The shape of page content stored in the database.
 * Matches the partialized state from the store.
 */
export interface PageContent {
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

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
  const setBranding = useBuilderStore((state) => state.setBranding);
  const resetToDefault = useBuilderStore((state) => state.resetToDefault);

  // Track initialization - include which page was loaded
  const [isInitialized, setIsInitialized] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  // Refs for auto-save - use refs to avoid dependency issues
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string | null>(null);
  const previousStateRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);
  // Track which page was initialized to detect page switches
  const initializedPageIdRef = useRef<string | null>(null);

  // Store pageId and projectId in refs to use in callbacks without dependencies
  const pageIdRef = useRef(pageId);
  const projectIdRef = useRef(projectId);
  pageIdRef.current = pageId;
  projectIdRef.current = projectId;
  
  // =============================================================================
  // RESET STATE WHEN PAGE CHANGES
  // =============================================================================
  
  // Detect page change and reset initialization state
  if (initializedPageIdRef.current !== null && initializedPageIdRef.current !== pageId) {
    // Page changed - reset all state
    isInitializedRef.current = false;
    initializedPageIdRef.current = null;
    lastSavedContentRef.current = null;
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
        content,
      });
    },
    onSuccess: (data) => {
      setSaveStatus('saved');
      // Update the query cache with new data
      queryClient.setQueryData(
        orpc.page.getOne.key({ input: { id: pageIdRef.current } }),
        data
      );
      // Reset to idle after 2 seconds
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: (error) => {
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
      branding: state.branding,
    };

    // Only save if content has changed
    const contentString = JSON.stringify(content);
    if (contentString === lastSavedContentRef.current) {
      return;
    }

    lastSavedContentRef.current = contentString;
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
      branding: state.branding,
    };

    // Only save if content has changed
    const contentString = JSON.stringify(content);
    if (contentString === lastSavedContentRef.current) {
      return;
    }

    lastSavedContentRef.current = contentString;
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

    const content = pageData.content as PageContent | null;

    if (content?.page) {
      // Load existing content
      setPage(content.page.nodes, content.page.rootOrder);
      if (content.branding) {
        setBranding(content.branding);
      }
      // Store initial content for change detection
      const contentString = JSON.stringify(content);
      lastSavedContentRef.current = contentString;
      previousStateRef.current = contentString;
    } else {
      // No content yet - reset store to default state
      // This prevents stale content from a previously edited page from persisting
      resetToDefault();
      
      // Store the default state as baseline for change detection
      const state = useBuilderStore.getState();
      const initialContent = JSON.stringify({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
        branding: state.branding,
      });
      lastSavedContentRef.current = initialContent;
      previousStateRef.current = initialContent;
    }

    // Mark as initialized AFTER setting up refs, and track which page
    isInitializedRef.current = true;
    initializedPageIdRef.current = pageId;
    setIsInitialized(true);
  }, [pageData, pageId, setPage, setBranding, resetToDefault]);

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
      const currentContent = {
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
        branding: state.branding,
      };
      const currentString = JSON.stringify(currentContent);

      // Check if content actually changed
      if (currentString !== previousStateRef.current) {
        previousStateRef.current = currentString;

        // Clear existing timeout
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        // Set new debounced save
        setSaveStatus('saving');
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

  // =============================================================================
  // CLEANUP
  // =============================================================================

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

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
