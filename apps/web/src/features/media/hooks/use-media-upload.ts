/**
 * useMediaUpload - Hook for uploading files using presigned URLs
 * 
 * Handles the complete upload flow:
 * 1. Request presigned URL from server
 * 2. Upload file directly to S3
 * 3. Confirm upload with server
 * 4. Return the uploaded media record
 */

import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { orpc, queryClient } from '@/utils/orpc';
import { toast } from "@/components/ui/toast";
import type { ProjectId } from '@sme-suite/domain';

// =============================================================================
// TYPES
// =============================================================================

export type UploadStatus = 'idle' | 'requesting' | 'uploading' | 'confirming' | 'success' | 'error';

export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}

export interface UploadResult {
    id: string;
    filename: string;
    mimeType: string;
    size: number;
    width: number | null;
    height: number | null;
}

interface UseMediaUploadOptions {
    projectId: ProjectId;
    onSuccess?: (result: UploadResult) => void;
    onError?: (error: Error) => void;
}

// =============================================================================
// HOOK
// =============================================================================

export function useMediaUpload({ projectId, onSuccess, onError }: UseMediaUploadOptions) {
    const [status, setStatus] = useState<UploadStatus>('idle');
    const [progress, setProgress] = useState<UploadProgress>({ loaded: 0, total: 0, percentage: 0 });
    const [error, setError] = useState<Error | null>(null);

    // Request presigned URL mutation
    const requestUrlMutation = useMutation({
        mutationFn: (input: { filename: string; mimeType: string; size: number }) =>
            orpc.media.requestUploadUrl.call({
                projectId,
                ...input,
            }),
    });

    // Confirm upload mutation
    const confirmMutation = useMutation({
        mutationFn: (input: { mediaId: string; width?: number; height?: number }) =>
            orpc.media.confirmUpload.call({
                projectId,
                ...input,
            }),
        onSuccess: () => {
            // Invalidate media list cache
            queryClient.invalidateQueries({ 
                queryKey: orpc.media.getAll.key({ input: { projectId } }) 
            });
        },
    });

    /**
     * Get image dimensions from a file
     */
    const getImageDimensions = useCallback((file: File): Promise<{ width: number; height: number } | null> => {
        return new Promise((resolve) => {
            if (!file.type.startsWith('image/')) {
                resolve(null);
                return;
            }

            const img = new Image();
            img.onload = () => {
                resolve({ width: img.naturalWidth, height: img.naturalHeight });
                URL.revokeObjectURL(img.src);
            };
            img.onerror = () => {
                resolve(null);
                URL.revokeObjectURL(img.src);
            };
            img.src = URL.createObjectURL(file);
        });
    }, []);

    /**
     * Upload a file to S3 using XMLHttpRequest for progress tracking
     */
    const uploadToS3 = useCallback((url: string, file: File): Promise<void> => {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            xhr.upload.addEventListener('progress', (event) => {
                if (event.lengthComputable) {
                    setProgress({
                        loaded: event.loaded,
                        total: event.total,
                        percentage: Math.round((event.loaded / event.total) * 100),
                    });
                }
            });

            xhr.addEventListener('load', () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    resolve();
                } else {
                    reject(new Error(`Upload failed with status ${xhr.status}`));
                }
            });

            xhr.addEventListener('error', () => {
                reject(new Error('Upload failed due to network error'));
            });

            xhr.addEventListener('abort', () => {
                reject(new Error('Upload was aborted'));
            });

            xhr.open('PUT', url);
            xhr.setRequestHeader('Content-Type', file.type);
            xhr.send(file);
        });
    }, []);

    /**
     * Main upload function
     */
    const upload = useCallback(async (file: File): Promise<UploadResult | null> => {
        setStatus('idle');
        setError(null);
        setProgress({ loaded: 0, total: 0, percentage: 0 });

        try {
            // Step 1: Request presigned URL
            setStatus('requesting');
            const { uploadUrl, mediaId } = await requestUrlMutation.mutateAsync({
                filename: file.name,
                mimeType: file.type,
                size: file.size,
            });

            // Step 2: Get image dimensions (if applicable)
            const dimensions = await getImageDimensions(file);

            // Step 3: Upload to S3
            setStatus('uploading');
            await uploadToS3(uploadUrl, file);

            // Step 4: Confirm upload
            setStatus('confirming');
            const result = await confirmMutation.mutateAsync({
                mediaId,
                width: dimensions?.width,
                height: dimensions?.height,
            });

            setStatus('success');
            
            const uploadResult: UploadResult = {
                id: result.id,
                filename: result.originalFilename,
                mimeType: result.mimeType,
                size: result.size,
                width: result.width,
                height: result.height,
            };

            onSuccess?.(uploadResult);
            return uploadResult;

        } catch (err) {
            const error = err instanceof Error ? err : new Error('Upload failed');
            setStatus('error');
            setError(error);
            onError?.(error);
            toast.error(error.message);
            return null;
        }
    }, [requestUrlMutation, confirmMutation, getImageDimensions, uploadToS3, onSuccess, onError]);

    /**
     * Upload multiple files
     */
    const uploadMultiple = useCallback(async (files: File[]): Promise<UploadResult[]> => {
        const results: UploadResult[] = [];
        
        for (const file of files) {
            const result = await upload(file);
            if (result) {
                results.push(result);
            }
        }
        
        return results;
    }, [upload]);

    /**
     * Reset the upload state
     */
    const reset = useCallback(() => {
        setStatus('idle');
        setProgress({ loaded: 0, total: 0, percentage: 0 });
        setError(null);
    }, []);

    return {
        upload,
        uploadMultiple,
        reset,
        status,
        progress,
        error,
        isUploading: status === 'requesting' || status === 'uploading' || status === 'confirming',
        isSuccess: status === 'success',
        isError: status === 'error',
    };
}

export default useMediaUpload;
