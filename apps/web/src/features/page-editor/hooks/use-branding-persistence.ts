/**
 * useBrandingPersistence - Load and auto-save branding to project settings
 *
 * This hook:
 * 1. Loads branding from the project's settings on mount
 * 2. Auto-saves branding changes to the project via the project update API
 * 3. Provides save status for UI feedback
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { toast } from 'sonner';
import { orpc, queryClient } from '@/utils/orpc';
import { useBuilderStore } from '@f/page-editor/lib/store';
import { DEFAULT_BRANDING, mergeBrandingWithDefaults } from '@sme-suite/editor-content';
import type { Branding } from '@f/page-editor/lib/types';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface UseBrandingPersistenceOptions {
  autoSaveDelay?: number;
  autoSave?: boolean;
}

export function useBrandingPersistence(options: UseBrandingPersistenceOptions = {}) {
  const { autoSaveDelay = 2000, autoSave = true } = options;

  const { projectId } = useParams({
    from: '/_authenticated/project/$projectId/page/$pageId',
  });

  const setBranding = useBuilderStore((state) => state.setBranding);
  const branding = useBuilderStore((state) => state.branding);

  const { data: project } = useQuery(orpc.project.getOne.queryOptions({ input: { id: projectId } }));

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string | null>(null);
  const previousRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);
  const projectIdRef = useRef(projectId);

  projectIdRef.current = projectId;

  const saveMutation = useMutation({
    mutationFn: async (newBranding: Branding) => {
      const currentProject = project ?? queryClient.getQueryData(
        orpc.project.getOne.key({ input: { id: projectIdRef.current } })
      ) as any;
      const currentSettings = currentProject?.settings ?? {};
      const updatedSettings = { ...currentSettings, branding: newBranding };

      return await orpc.project.update.call({
        id: projectIdRef.current,
        settings: updatedSettings as any,
      });
    },
    onSuccess: (data) => {
      setSaveStatus('saved');
      queryClient.setQueryData(
        orpc.project.getOne.key({ input: { id: projectIdRef.current } }),
        data
      );
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: (error) => {
      setSaveStatus('error');
      toast.error(`Failed to save branding: ${error.message}`);
    },
  });

  const mutateRef = useRef(saveMutation.mutate);
  mutateRef.current = saveMutation.mutate;

  const saveBranding = useCallback(() => {
    const state = useBuilderStore.getState();
    const currentBranding = state.branding;
    const serialized = JSON.stringify(currentBranding);

    if (serialized === lastSavedRef.current) return;

    lastSavedRef.current = serialized;
    setSaveStatus('saving');
    mutateRef.current(currentBranding);
  }, []);

  const saveRef = useRef(saveBranding);
  saveRef.current = saveBranding;

  const loadBrandingFromProject = useCallback(() => {
    if (!project) return;

    const projectBranding = project.settings?.branding;
    const brandingToLoad: Branding = projectBranding
      ? mergeBrandingWithDefaults(projectBranding as Record<string, unknown>)
      : DEFAULT_BRANDING;

    setBranding(brandingToLoad);

    const serialized = JSON.stringify(brandingToLoad);
    lastSavedRef.current = serialized;
    previousRef.current = serialized;
    isInitializedRef.current = true;
  }, [setBranding, project]);

  useEffect(() => {
    if (!isInitializedRef.current) {
      loadBrandingFromProject();
    }
  }, [loadBrandingFromProject]);

  useEffect(() => {
    if (!autoSave) return;
    if (!isInitializedRef.current) return;

    const unsubscribe = useBuilderStore.subscribe((state) => {
      const currentSerialized = JSON.stringify(state.branding);
      if (currentSerialized !== previousRef.current) {
        previousRef.current = currentSerialized;

        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        setSaveStatus('saving');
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
  }, [autoSave, autoSaveDelay]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    saveStatus,
    isSaving: saveMutation.isPending,
    saveNow: saveBranding,
  };
}

export default useBrandingPersistence;