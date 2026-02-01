/**
 * ImagePickerDialog - Modal dialog for selecting images from the media library
 * 
 * Usage:
 * <ImagePickerDialog
 *   projectId={projectId}
 *   open={open}
 *   onOpenChange={setOpen}
 *   onSelect={(image) => console.log('Selected:', image)}
 * />
 */

import { useState, useRef, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { orpc, queryClient } from '@/utils/orpc'
import { useMediaUpload } from '@/hooks/use-media-upload'
import type { ProjectId, MediaId } from '@sme-suite/domain'
import {
  Search,
  Upload,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

// =============================================================================
// TYPES
// =============================================================================

export interface MediaImage {
  id: MediaId
  url: string
  originalFilename: string
  filename: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
}

interface MediaListItem {
  id: string
  url: string
  originalFilename: string
  filename: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
}

export interface ImagePickerDialogProps {
  projectId: ProjectId
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (image: MediaImage) => void
  /** Currently selected image ID */
  selectedId?: MediaId
}

// =============================================================================
// COMPONENT
// =============================================================================

export function ImagePickerDialog({
  projectId,
  open,
  onOpenChange,
  onSelect,
  selectedId,
}: ImagePickerDialogProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch images from media library
  const { data, isLoading } = useQuery(
    orpc.media.getAll.queryOptions({
      input: {
        projectId,
        type: 'image',
      },
    })
  )

  const { upload, progress } = useMediaUpload({
    projectId,
    onSuccess: () => {
      // Refresh the list after successful upload
      queryClient.invalidateQueries({
        queryKey: orpc.media.getAll.key({ input: { projectId, type: 'image' } }),
      })
    },
  })

  // Filter by search query
  const filteredImages =
    data?.items.filter((item) =>
      item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase())
    ) ?? []

  // Handle file upload
  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) =>
        f.type.startsWith('image/')
      )

      const newUploadingFiles: UploadingFile[] = fileArray.map((file) => ({
        id: crypto.randomUUID(),
        file,
        status: 'pending' as const,
        progress: 0,
      }))

      setUploadingFiles((prev) => [...prev, ...newUploadingFiles])

      for (const uploadingFile of newUploadingFiles) {
        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.id === uploadingFile.id
              ? { ...f, status: 'uploading' as const }
              : f
          )
        )

        try {
          await upload(uploadingFile.file)
          setUploadingFiles((prev) =>
            prev.map((f) =>
              f.id === uploadingFile.id
                ? { ...f, status: 'success' as const, progress: 100 }
                : f
            )
          )
        } catch (err) {
          setUploadingFiles((prev) =>
            prev.map((f) =>
              f.id === uploadingFile.id
                ? { ...f, status: 'error' as const, error: (err as Error).message }
                : f
            )
          )
        }
      }

      // Clear successful uploads after a delay
      setTimeout(() => {
        setUploadingFiles((prev) => prev.filter((f) => f.status !== 'success'))
      }, 2000)
    },
    [upload]
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFiles(e.target.files)
      }
    },
    [handleFiles]
  )

  const handleSelectImage = (item: MediaListItem) => {
    onSelect({
      id: item.id as MediaId,
      url: item.url,
      originalFilename: item.originalFilename,
      filename: item.filename,
      mimeType: item.mimeType,
      size: item.size,
      width: item.width,
      height: item.height,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-[700px] max-h-[85vh] flex flex-col z-[200]"
        overlayClassName="z-[200]"
      >
        <DialogHeader>
          <DialogTitle>Select Image</DialogTitle>
          <DialogDescription>
            Choose an image from your media library or upload a new one.
          </DialogDescription>
        </DialogHeader>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Toolbar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search images..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Button>
        </div>

        {/* Upload Progress */}
        {uploadingFiles.length > 0 && (
          <div className="space-y-2">
            {uploadingFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
              >
                <div className="shrink-0">
                  {file.status === 'uploading' && (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  )}
                  {file.status === 'success' && (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  )}
                  {file.status === 'error' && (
                    <X className="h-4 w-4 text-destructive" />
                  )}
                  {file.status === 'pending' && (
                    <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.file.name}</p>
                  {file.status === 'uploading' && (
                    <Progress value={progress.percentage} className="h-1 mt-1" />
                  )}
                  {file.status === 'error' && (
                    <p className="text-xs text-destructive">{file.error}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Image Grid */}
        <ScrollArea className="flex-1 -mx-6 px-6">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No images found.</p>
              <Button
                variant="link"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2"
              >
                Upload your first image
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pb-4">
              {filteredImages.map((item) => (
                <ImageGridItem
                  key={item.id}
                  item={item}
                  isSelected={selectedId === item.id}
                  onSelect={() => handleSelectImage(item)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

// =============================================================================
// SUBCOMPONENTS
// =============================================================================

interface UploadingFile {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'success' | 'error'
  progress: number
  error?: string
}

interface ImageGridItemProps {
  item: {
    id: string
    url: string
    originalFilename: string
    width: number | null
    height: number | null
  }
  isSelected: boolean
  onSelect: () => void
}

function ImageGridItem({ item, isSelected, onSelect }: ImageGridItemProps) {
  // Fetch presigned URL for viewing
  const { data: viewUrlData } = useQuery({
    ...orpc.media.getDownloadUrl.queryOptions({
      input: { id: item.id as any, forceDownload: false },
    }),
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (URLs expire in 1 hour)
    gcTime: 1000 * 60 * 35, // Keep in cache for 35 minutes
  })

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group relative aspect-square rounded-lg overflow-hidden border-2 transition-all bg-muted',
        isSelected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-transparent hover:border-primary/50'
      )}
    >
      {viewUrlData?.url ? (
        <img
          src={viewUrlData.url}
          alt={item.originalFilename}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
          <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
        </div>
      )}

      {/* Hover overlay */}
      <div
        className={cn(
          'absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors',
          isSelected && 'bg-primary/10'
        )}
      />

      {/* Filename tooltip on hover */}
      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-xs text-white truncate">{item.originalFilename}</p>
        {item.width && item.height && (
          <p className="text-[10px] text-white/70">
            {item.width} x {item.height}
          </p>
        )}
      </div>
    </button>
  )
}

export default ImagePickerDialog
