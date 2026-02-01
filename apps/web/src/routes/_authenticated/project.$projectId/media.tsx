import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import { useQuery, useMutation } from '@tanstack/react-query'
import { orpc, queryClient } from '@/utils/orpc'
import { useMediaUpload } from '@/hooks/use-media-upload'
import type { ProjectId } from '@sme-suite/domain'
import { 
  Upload, 
  Search, 
  MoreHorizontal, 
  Trash2, 
  Copy, 
  Download, 
  Image as ImageIcon, 
  FileText, 
  File, 
  Music, 
  Video,
  Loader2,
  X,
  CheckCircle2
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { SiteWrapper } from '@/components/site-wrapper'
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

export const Route = createFileRoute('/_authenticated/project/$projectId/media')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'document'>('all')
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  
  // Fetch media from API
  const { data, isLoading, error } = useQuery(orpc.media.getAll.queryOptions({
    input: { 
      projectId: projectId as ProjectId,
      type: filterType === 'all' ? undefined : filterType,
    }
  }))

  // Filter by search query (client-side)
  const filteredMedia = data?.items.filter(item => 
    item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase())
  ) ?? []

  if (error) {
    return (
      <SiteWrapper title="Media Library">
        <div className="p-8 text-center text-destructive">
          Error loading media: {error.message}
        </div>
      </SiteWrapper>
    )
  }

  return (
    <SiteWrapper title="Media Library">
      <div className="min-h-screen p-8 w-full">
        <div className="max-w-[1800px] mx-auto space-y-8">
        
          {/* --- Header Section --- */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Left: Title and Tabs */}
              <div className="flex items-center gap-6">
                  <h1 className="text-2xl font-bold tracking-tight">Media Library</h1>
                  
                  {/* Filter Tabs */}
                  <div className="flex items-center gap-2">
                      <Button 
                        variant={filterType === 'all' ? 'outline' : 'ghost'} 
                        size="sm"
                        onClick={() => setFilterType('all')}
                        className={`h-8 rounded-full px-4 border ${filterType === 'all' ? 'bg-background border-border font-medium' : 'border-transparent text-muted-foreground'}`}
                      >
                          All Files
                      </Button>
                      <Button 
                        variant={filterType === 'image' ? 'outline' : 'ghost'} 
                        size="sm"
                        onClick={() => setFilterType('image')}
                        className={`h-8 rounded-full px-4 border ${filterType === 'image' ? 'bg-background border-border font-medium' : 'border-transparent text-muted-foreground'}`}
                      >
                          Images
                      </Button>
                      <Button 
                        variant={filterType === 'video' ? 'outline' : 'ghost'} 
                        size="sm"
                        onClick={() => setFilterType('video')}
                        className={`h-8 rounded-full px-4 border ${filterType === 'video' ? 'bg-background border-border font-medium' : 'border-transparent text-muted-foreground'}`}
                      >
                          Videos
                      </Button>
                      <Button 
                        variant={filterType === 'document' ? 'outline' : 'ghost'} 
                        size="sm"
                        onClick={() => setFilterType('document')}
                        className={`h-8 rounded-full px-4 border ${filterType === 'document' ? 'bg-background border-border font-medium' : 'border-transparent text-muted-foreground'}`}
                      >
                          Documents
                      </Button>
                  </div>
              </div>
              
              {/* Right: Actions Toolbar */}
              <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 mr-2 relative">
                       <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                       <Input 
                          placeholder="Search files..." 
                          className="pl-8 w-[200px] bg-secondary border-none h-9 text-sm" 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                       />
                  </div>

                  <Button onClick={() => setIsUploadOpen(true)} className="h-9">
                      <Upload className="mr-2 h-4 w-4" /> Upload File
                  </Button>
              </div>
          </div>

          <Separator />

          {/* Loading State */}
          {isLoading && (
            <div className="py-20 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* --- The Grid --- */}
          {!isLoading && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                
                {/* Upload Placeholder */}
                <button 
                    onClick={() => setIsUploadOpen(true)}
                    className="group flex flex-col items-center justify-center aspect-square rounded-xl border border-dashed hover:border-primary/50 hover:bg-muted/40 transition-all cursor-pointer bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <div className="h-10 w-10 rounded-full bg-secondary group-hover:bg-background flex items-center justify-center transition-colors mb-3 border shadow-sm">
                        <Upload className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Upload New</span>
                </button>

                {/* Media Items */}
                {filteredMedia.map((item) => (
                    <MediaCard key={item.id} item={item} projectId={projectId as ProjectId} />
                ))}
            </div>
          )}
          
          {/* Empty State */}
          {!isLoading && filteredMedia.length === 0 && (
             <div className="py-20 text-center text-muted-foreground">
                <p>No files found.</p>
             </div>
          )}

        </div>

        {/* --- Upload Dialog --- */}
        <UploadDialog 
          open={isUploadOpen} 
          onOpenChange={setIsUploadOpen} 
          projectId={projectId as ProjectId}
        />
      </div>
    </SiteWrapper>
  )
}

// --- Types for Media Item ---
interface MediaItem {
  id: string;
  url: string;
  originalFilename: string;
  filename: string;
  mimeType: string;
  size: number;
  type: 'image' | 'video' | 'document' | 'other';
  width: number | null;
  height: number | null;
  createdAt: Date;
}

// --- Component: Media Card ---
function MediaCard({ item, projectId }: { item: MediaItem, projectId: ProjectId }) {
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [imageUrl, setImageUrl] = useState<string | null>(null)

    // Fetch presigned URL for viewing
    const { data: viewUrlData } = useQuery({
        ...orpc.media.getDownloadUrl.queryOptions({
            input: { id: item.id as any, forceDownload: false }
        }),
        staleTime: 1000 * 60 * 30, // Cache for 30 minutes (URLs expire in 1 hour)
        gcTime: 1000 * 60 * 35, // Keep in cache for 35 minutes
    })

    // Update image URL when presigned URL is fetched
    useState(() => {
        if (viewUrlData?.url) {
            setImageUrl(viewUrlData.url)
        }
    })

    const downloadUrlMutation = useMutation(orpc.media.getDownloadUrl.mutationOptions({
        onSuccess: (data) => {
            // Open the presigned download URL
            window.open(data.url, '_blank')
        },
        onError: (err) => {
            toast.error(err.message)
        }
    }))

    const deleteMutation = useMutation(orpc.media.delete.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.media.getAll.key({ input: { projectId } }) })
            toast.success("File deleted")
            setDeleteOpen(false)
        },
        onError: (err) => {
            toast.error(err.message)
        }
    }))

    // Format file size
    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    // Determine Icon based on type
    const FileIcon = () => {
        switch(item.type) {
            case 'document': return <FileText className="h-8 w-8 text-orange-500" strokeWidth={1.5} />
            case 'video': return <Video className="h-8 w-8 text-purple-500" strokeWidth={1.5} />
            default: return <File className="h-8 w-8 text-gray-400" strokeWidth={1.5} />
        }
    }

    const handleCopyLink = async () => {
        try {
            // Get a fresh presigned URL for sharing
            const result = await orpc.media.getDownloadUrl.call({ 
                id: item.id as any, 
                forceDownload: false 
            })
            navigator.clipboard.writeText(result.url)
            toast.success("Link copied to clipboard (expires in 1 hour)")
        } catch {
            toast.error("Failed to get link")
        }
    }

    const handleDownload = () => {
        downloadUrlMutation.mutate({ id: item.id as any, forceDownload: true })
    }

    return (
        <>
        <div className="group flex flex-col gap-2">
            {/* 1. Thumbnail Area */}
            <div className="relative aspect-square bg-background rounded-xl overflow-hidden border group-hover:border-foreground/20 transition-all duration-300">
                
                {/* Visual Content */}
                <div className="w-full h-full bg-muted/5 flex items-center justify-center relative">
                   {item.type === 'image' ? (
                       <img 
                        src={viewUrlData?.url ?? ''} 
                        alt={item.originalFilename} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        onError={(e) => {
                            // Hide broken images
                            e.currentTarget.style.display = 'none'
                        }}
                       />
                   ) : (
                       <div className="flex flex-col items-center gap-2">
                           <div className="p-3 bg-background rounded-xl border shadow-sm">
                                <FileIcon />
                           </div>
                           <Badge variant="secondary" className="uppercase text-[10px] font-mono">
                                {item.originalFilename.split('.').pop()}
                           </Badge>
                       </div>
                   )}
                </div>

                {/* Overlay on Hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/[0.02] transition-colors pointer-events-none" />
            </div>

            {/* 2. Footer Area (Info + Actions) */}
            <div className="flex items-center justify-between pl-1">
                <div className="flex flex-col min-w-0 gap-0.5">
                    <h3 className="font-medium text-sm leading-none truncate pr-2 text-foreground" title={item.originalFilename}>
                        {item.originalFilename}
                    </h3>
                    <div className="flex items-center gap-2">
                         <span className="text-xs text-muted-foreground truncate font-mono">
                            {formatSize(item.size)}
                         </span>
                    </div>
                </div>

                {/* Dropdown Menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={handleCopyLink}>
                            <Copy className="mr-2 h-4 w-4" /> Copy Link
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleDownload} disabled={downloadUrlMutation.isPending}>
                            <Download className="mr-2 h-4 w-4" /> 
                            {downloadUrlMutation.isPending ? 'Loading...' : 'Download'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                            className="text-destructive focus:text-destructive focus:bg-destructive/10"
                            onClick={() => setDeleteOpen(true)}
                        >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete File</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete <span className="font-medium text-foreground">"{item.originalFilename}"</span>? 
                        This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                        onClick={(e) => { 
                            e.preventDefault()
                            deleteMutation.mutate({ id: item.id as any })
                        }}
                        disabled={deleteMutation.isPending}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {deleteMutation.isPending ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    )
}

// --- Upload Dialog with real S3 upload ---
interface UploadDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  projectId: ProjectId
}

interface UploadingFile {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'success' | 'error'
  progress: number
  error?: string
}

function UploadDialog({ open, onOpenChange, projectId }: UploadDialogProps) {
    const [isDragOver, setIsDragOver] = useState(false)
    const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)
    
    const { upload, progress, status } = useMediaUpload({
        projectId,
        onSuccess: () => {
            // Will be handled per-file
        },
        onError: () => {
            // Will be handled per-file
        }
    })

    const handleFiles = useCallback(async (files: FileList | File[]) => {
        const fileArray = Array.from(files)
        
        // Add files to uploading state
        const newUploadingFiles: UploadingFile[] = fileArray.map(file => ({
            id: crypto.randomUUID(),
            file,
            status: 'pending' as const,
            progress: 0,
        }))
        
        setUploadingFiles(prev => [...prev, ...newUploadingFiles])

        // Upload files sequentially
        for (const uploadingFile of newUploadingFiles) {
            setUploadingFiles(prev => 
                prev.map(f => f.id === uploadingFile.id 
                    ? { ...f, status: 'uploading' as const } 
                    : f
                )
            )

            try {
                await upload(uploadingFile.file)
                setUploadingFiles(prev => 
                    prev.map(f => f.id === uploadingFile.id 
                        ? { ...f, status: 'success' as const, progress: 100 } 
                        : f
                    )
                )
            } catch (err) {
                setUploadingFiles(prev => 
                    prev.map(f => f.id === uploadingFile.id 
                        ? { ...f, status: 'error' as const, error: (err as Error).message } 
                        : f
                    )
                )
            }
        }
    }, [upload])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
        if (e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files)
        }
    }, [handleFiles])

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files)
        }
    }, [handleFiles])

    const handleClose = () => {
        setUploadingFiles([])
        onOpenChange(false)
    }

    const removeFile = (id: string) => {
        setUploadingFiles(prev => prev.filter(f => f.id !== id))
    }

    const allComplete = uploadingFiles.length > 0 && 
        uploadingFiles.every(f => f.status === 'success' || f.status === 'error')

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Upload Media</DialogTitle>
                    <DialogDescription>Drag and drop files here or click to browse.</DialogDescription>
                </DialogHeader>
                
                {/* Hidden file input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*,application/pdf"
                    className="hidden"
                    onChange={handleFileSelect}
                />

                {/* Dropzone */}
                <div 
                    className={`
                        mt-4 border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-4 text-center cursor-pointer transition-colors
                        ${isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:bg-muted/30'}
                    `}
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-medium">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted-foreground">Images, videos, or PDFs (max. 100MB)</p>
                    </div>
                </div>

                {/* Upload Progress List */}
                {uploadingFiles.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-[200px] overflow-auto">
                        {uploadingFiles.map(file => (
                            <div key={file.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                                {/* Status Icon */}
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

                                {/* File Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{file.file.name}</p>
                                    {file.status === 'uploading' && (
                                        <Progress value={progress.percentage} className="h-1 mt-1" />
                                    )}
                                    {file.status === 'error' && (
                                        <p className="text-xs text-destructive">{file.error}</p>
                                    )}
                                </div>

                                {/* Remove button */}
                                {(file.status === 'success' || file.status === 'error') && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 shrink-0"
                                        onClick={() => removeFile(file.id)}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Done button when all complete */}
                {allComplete && (
                    <div className="mt-4 flex justify-end">
                        <Button onClick={handleClose}>Done</Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
