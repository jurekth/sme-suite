import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { orpc, queryClient } from "@/utils/orpc"
import type { MediaId, ProjectId } from "@sme-suite/domain"
import { useMediaUpload } from "@/hooks/use-media-upload"
import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, VideoIcon, Loader2, Upload, X } from "lucide-react"
import { useRef, useState, useCallback } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"

export interface VideoPickerPopoverProps {
  projectId: ProjectId
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (video: VideoPickerResult) => void
  selectedId?: MediaId
}

export interface VideoPickerResult {
  id: MediaId
  originalFilename: string
  filename: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
}

interface MediaListItem {
  id: string
  originalFilename: string
  filename: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
}

export const VideoQuickSelect = ({
  projectId,
  open,
  onOpenChange,
  onSelect,
  selectedId,
}: VideoPickerPopoverProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data, isLoading } = useQuery(
    orpc.media.getAll.queryOptions({
      input: {
        projectId,
        type: 'video',
      },
    })
  )

  const { upload, progress } = useMediaUpload({
    projectId,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orpc.media.getAll.key({ input: { projectId, type: 'video' } }),
      })
    },
  })

  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])

  const filteredVideos =
    data?.items ?? []

  const handleSelectVideo = (item: MediaListItem) => {
    onSelect({
      id: item.id as MediaId,
      originalFilename: item.originalFilename,
      filename: item.filename,
      mimeType: item.mimeType,
      size: item.size,
      width: item.width,
      height: item.height,
    })
    onOpenChange(false)
  }

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) =>
        f.type.startsWith('video/')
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

  return (
    <div className="flex flex-col gap-3 w-64">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Select Video</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5 mr-1" />
          Upload
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileSelect}
      />

      {uploadingFiles.length > 0 && (
        <div className="space-y-1">
          {uploadingFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 p-1.5 rounded bg-muted/50 text-xs"
            >
              {file.status === 'uploading' && (
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
              )}
              {file.status === 'success' && (
                <CheckCircle2 className="h-3 w-3 text-green-500" />
              )}
              {file.status === 'error' && (
                <X className="h-3 w-3 text-destructive" />
              )}
              {file.status === 'pending' && (
                <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
              )}
              <span className="flex-1 truncate">{file.file.name}</span>
              {file.status === 'uploading' && (
                <Progress value={progress.percentage} className="h-1 w-16" />
              )}
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="py-8 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="py-6 text-center text-muted-foreground">
          <VideoIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs">No videos yet</p>
          <p className="text-[10px] mt-1">Upload a video to get started</p>
        </div>
      ) : (
        <ScrollArea className="max-h-64">
          <div className="flex flex-col gap-1 pb-1">
            {filteredVideos.map((item: any) => (
              <VideoListItem
                key={item.id}
                item={item}
                isSelected={selectedId === item.id}
                onSelect={() => handleSelectVideo(item)}
              />
            ))}
          </div>
        </ScrollArea>
      )}

      <VideoPickerDialog
        projectId={projectId}
        open={open}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        selectedId={selectedId}
      />
    </div>
  )
}

interface VideoListItemProps {
  item: {
    id: string
    originalFilename: string
    size: number
  }
  isSelected: boolean
  onSelect: () => void
}

function VideoListItem({ item, isSelected, onSelect }: VideoListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group flex items-center gap-3 p-2 rounded-lg border transition-all',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-muted'
      )}
    >
      <div className={cn(
        'shrink-0 h-10 w-14 rounded bg-muted flex items-center justify-center',
        isSelected && 'bg-primary/10'
      )}>
        <VideoIcon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0 text-left">
        <p className="text-xs font-medium truncate">{item.originalFilename}</p>
        <p className="text-[10px] text-muted-foreground">
          {formatFileSize(item.size)}
        </p>
      </div>
      {isSelected && (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
      )}
    </button>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function VideoPickerDialog({
  projectId,
  open,
  onOpenChange,
  onSelect,
  selectedId,
}: VideoPickerPopoverProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data, isLoading } = useQuery(
    orpc.media.getAll.queryOptions({
      input: {
        projectId,
        type: 'video',
      },
    })
  )

  const { upload, progress } = useMediaUpload({
    projectId,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orpc.media.getAll.key({ input: { projectId, type: 'video' } }),
      })
    },
  })

  const filteredVideos =
    data?.items ?? []

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) =>
        f.type.startsWith('video/')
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

  const handleSelectVideo = (item: MediaListItem) => {
    onSelect({
      id: item.id as MediaId,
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
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] flex flex-col z-[200]" overlayClassName="z-[200]">
        <DialogHeader>
          <DialogTitle>Select Video</DialogTitle>
          <DialogDescription>
            Choose a video from your media library or upload a new one.
          </DialogDescription>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="video/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Button>
        </div>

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

        <ScrollArea className="flex-1 -mx-6 px-6">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <VideoIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No videos found.</p>
              <Button
                variant="link"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2"
              >
                Upload your first video
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pb-4">
              {filteredVideos.map((item) => (
                <VideoGridItem
                  key={item.id}
                  item={item}
                  isSelected={selectedId === item.id}
                  onSelect={() => handleSelectVideo(item)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

interface VideoGridItemProps {
  item: {
    id: string
    originalFilename: string
    size: number
  }
  isSelected: boolean
  onSelect: () => void
}

function VideoGridItem({ item, isSelected, onSelect }: VideoGridItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group relative rounded-lg overflow-hidden border-2 transition-all bg-muted p-4',
        isSelected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-transparent hover:border-primary/50'
      )}
    >
      <div className="flex items-center gap-3">
        <VideoIcon className="h-8 w-8 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-medium truncate">{item.originalFilename}</p>
          <p className="text-xs text-muted-foreground">{formatFileSize(item.size)}</p>
        </div>
      </div>

      {isSelected && (
        <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
          <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
        </div>
      )}
    </button>
  )
}

interface UploadingFile {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'success' | 'error'
  progress: number
  error?: string
}