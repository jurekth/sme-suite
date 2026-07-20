import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef, useCallback, useEffect } from 'react'
import { toast } from "@/components/ui/toast"
import { useMutation } from '@tanstack/react-query'
import { orpc, queryClient } from '@/utils/orpc'
import { useMediaUpload } from '@f/media/hooks/use-media-upload'
import { useMediaUrl, useProjectMedia } from '@f/media/hooks/use-media'
import type { ProjectId } from '@sme-suite/domain'
import {
    Upload,
    Search,
    MoreHorizontal,
    FileText,
    File,
    Video,
    Loader2,
    X,
    CheckCircle2,
    Sparkles,
    ImagePlus,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    Maximize2,
    Minimize2
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { SiteWrapper } from '@/components/site-wrapper'
import Loader from '@/components/loader'
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Trans, useLingui } from '@lingui/react/macro'

export const Route = createFileRoute('/_authenticated/project/$projectId/media')({
    component: RouteComponent,
})

type MediaFilterType = 'all' | 'image' | 'video' | 'document'

const MEDIA_FILTER_TYPES = ['all', 'image', 'video', 'document'] as const satisfies readonly MediaFilterType[]

function MediaFilterLabel({ value }: { value: MediaFilterType }) {
    switch (value) {
        case 'all':
            return <Trans>All Files</Trans>
        case 'image':
            return <Trans>Images</Trans>
        case 'video':
            return <Trans>Videos</Trans>
        case 'document':
            return <Trans>Documents</Trans>
    }
}

function RouteComponent() {
    const { projectId } = Route.useParams()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState<MediaFilterType>('all')
    const [pendingFilterType, setPendingFilterType] = useState<MediaFilterType | null>(null)
    const [showPendingFilterSpinner, setShowPendingFilterSpinner] = useState(false)
    const [displayMediaItems, setDisplayMediaItems] = useState<MediaItem[] | null>(null)
    const [isUploadOpen, setIsUploadOpen] = useState(false)
    const [isGenerateOpen, setIsGenerateOpen] = useState(false)
    const [isFindMediaOpen, setIsFindMediaOpen] = useState(false)
    const selectedFilterType = pendingFilterType ?? filterType
    const { t } = useLingui()

    // Fetch media from API
    const { data, isLoading, isFetching, error } = useProjectMedia({
        projectId: projectId as ProjectId,
        type: selectedFilterType === 'all' ? undefined : selectedFilterType,
    })

    useEffect(() => {
        setDisplayMediaItems(null)
        setPendingFilterType(null)
        setShowPendingFilterSpinner(false)
    }, [projectId])

    useEffect(() => {
        setShowPendingFilterSpinner(false)

        if (!pendingFilterType) {
            return
        }

        const timeoutId = window.setTimeout(() => {
            setShowPendingFilterSpinner(true)
        }, 400)

        return () => window.clearTimeout(timeoutId)
    }, [pendingFilterType])

    useEffect(() => {
        if (!data || isFetching) {
            return
        }

        setDisplayMediaItems(data.items)

        if (pendingFilterType) {
            setFilterType(selectedFilterType)
            setPendingFilterType(null)
        }
    }, [data, isFetching, pendingFilterType, selectedFilterType])

    useEffect(() => {
        if (!error || !pendingFilterType) {
            return
        }

        setPendingFilterType(null)
        setShowPendingFilterSpinner(false)
        toast.error(error.message)
    }, [error, pendingFilterType])

    const handleFilterTypeChange = (value: string) => {
        const nextFilterType = value as MediaFilterType

        if (nextFilterType === filterType) {
            setPendingFilterType(null)
            return
        }

        setPendingFilterType(nextFilterType)
    }

    const mediaItems = displayMediaItems ?? data?.items ?? []
    const isInitialLoading = displayMediaItems === null && isLoading

    // Filter by search query (client-side)
    const filteredMedia = mediaItems.filter(item =>
        item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (error && displayMediaItems === null) {
        return (
            <SiteWrapper title={t`Media Library`}>
                <div className="p-8 text-center text-destructive">
                    <Trans>Error loading media: {error.message}</Trans>
                </div>
            </SiteWrapper>
        )
    }

    return (
        <SiteWrapper title={t`Media Library`}>
            <div className="min-h-screen p-8 w-full">
                <div className="max-w-[1800px] mx-auto space-y-8">

                    {/* --- Header Section --- */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                        {/* Left: Title and Tabs */}
                        <div className="flex items-center gap-6">

                            <Tabs value={selectedFilterType} onValueChange={handleFilterTypeChange}>
                                <TabsList>
                                    {MEDIA_FILTER_TYPES.map((tab) => (
                                        <TabsTrigger key={tab} value={tab}>
                                            <span className="inline-flex items-center gap-1.5">
                                                {pendingFilterType === tab && showPendingFilterSpinner ? (
                                                    <Loader2 className="size-3 animate-spin" />
                                                ) : null}
                                                <MediaFilterLabel value={tab} />
                                            </span>
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        </div>

                        {/* Right: Actions Toolbar */}
                        <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
                            <div className="relative mr-0 flex w-full items-center gap-1 sm:mr-2 sm:w-auto">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder={t`Search files...`}
                                    className="h-9 w-full border-none bg-secondary pl-8 text-sm sm:w-[200px]"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <Button
                                onClick={() => setIsFindMediaOpen((current) => !current)}
                                variant={isFindMediaOpen ? "outline" : "secondary"}
                                className="h-9 flex-1 sm:flex-none"
                            >
                                <ImagePlus className="mr-2 h-4 w-4" /> <Trans>Find Media</Trans>
                            </Button>
                            <Button onClick={() => setIsGenerateOpen(true)} variant="secondary" className="h-9 flex-1 sm:flex-none">
                                <Sparkles className="mr-2 h-4 w-4" /> <Trans>Generate Image</Trans>
                            </Button>
                            <Button onClick={() => setIsUploadOpen(true)} className="h-9 flex-1 sm:flex-none">
                                <Upload className="mr-2 h-4 w-4" /> <Trans>Upload File</Trans>
                            </Button>
                        </div>
                    </div>

                    {isFindMediaOpen && (
                        <FindMediaPanel
                            projectId={projectId as ProjectId}
                            onClose={() => setIsFindMediaOpen(false)}
                        />
                    )}

                    {/* Loading State */}
                    {isInitialLoading && (
                        <div className="py-20 flex justify-center">
                            <Loader message={t`Loading media...`} />
                        </div>
                    )}

                    {/* --- The Masonry Board --- */}
                    {!isInitialLoading && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold tracking-tight"><Trans>Latest creations</Trans></h2>

                            <div className="[column-gap:1rem] [column-width:11rem] sm:[column-gap:1.25rem] sm:[column-width:14rem] lg:[column-gap:1.5rem] lg:[column-width:16rem] 2xl:[column-width:18rem]">
                                {/* Media Items */}
                                {filteredMedia.map((item) => (
                                    <MediaCard key={item.id} item={item} projectId={projectId as ProjectId} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!isInitialLoading && filteredMedia.length === 0 && (
                        <div className="py-20 text-center text-muted-foreground">
                            <p><Trans>No files found.</Trans></p>
                        </div>
                    )}

                </div>

                {/* --- Upload Dialog --- */}
                <UploadDialog
                    open={isUploadOpen}
                    onOpenChange={setIsUploadOpen}
                    projectId={projectId as ProjectId}
                />
                <GenerateImageDialog
                    open={isGenerateOpen}
                    onOpenChange={setIsGenerateOpen}
                    projectId={projectId as ProjectId}
                />
            </div>
        </SiteWrapper>
    )
}

// --- Types for Media Item ---
interface MediaItem {
    id: string;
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
    const hasImageDimensions = item.type === 'image' && item.width !== null && item.height !== null
    const placeholderStyle = hasImageDimensions
        ? { aspectRatio: `${item.width} / ${item.height}` }
        : undefined
    const { t } = useLingui()

    // Fetch signed URL for viewing (using preview preset for grid)
    const { data: viewUrlData } = useMediaUrl({
        projectId,
        mediaId: item.id,
        options: { width: 640, resizeType: 'fit' },
    })

    const handleCopyLink = async () => {
        try {
            // Get a fresh full-size URL for sharing
            const result = await orpc.media.requestMediaUrl.call({
                projectId,
                id: item.id as any,
                options: { width: 1920 }
            })
            navigator.clipboard.writeText(result.url)
            toast.success(t`Link copied to clipboard`)
        } catch {
            toast.error(t`Failed to get link`)
        }
    }

    const handleDownload = async () => {
        try {
            // Get full size URL for download
            const result = await orpc.media.requestMediaUrl.call({
                projectId,
                id: item.id as any,
                options: { width: 0, resizeType: 'force' } // Original size
            })
            window.open(result.url, '_blank')
        } catch {
            toast.error(t`Failed to get download link`)
        }
    }

    const deleteMutation = useMutation(orpc.media.delete.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.media.getAll.key({ input: { projectId } }) })
            toast.success(t`File deleted`)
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
        switch (item.type) {
            case 'document': return <FileText className="h-8 w-8 text-orange-500" strokeWidth={1.5} />
            case 'video': return <Video className="h-8 w-8 text-purple-500" strokeWidth={1.5} />
            default: return <File className="h-8 w-8 text-gray-400" strokeWidth={1.5} />
        }
    }

    return (
        <>
            <div className="group relative mb-4 w-full break-inside-avoid overflow-hidden rounded-xl bg-background shadow-sm ring-1 ring-border/80 transition-shadow duration-300 hover:shadow-md sm:mb-5 lg:mb-6">
                {item.type === 'image' ? (
                    <div className="relative w-full overflow-hidden bg-muted/30">
                        {viewUrlData?.url ? (
                            <img
                                src={viewUrlData.url}
                                alt={item.originalFilename}
                                width={item.width ?? undefined}
                                height={item.height ?? undefined}
                                loading="lazy"
                                decoding="async"
                                className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                                onError={(e) => {
                                    // Hide broken images
                                    e.currentTarget.style.display = 'none'
                                }}
                            />
                        ) : (
                            <div
                                className="min-h-40 w-full animate-pulse bg-muted"
                                style={placeholderStyle}
                            />
                        )}
                    </div>
                ) : (
                    <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-muted/40">
                        <div className="rounded-xl border bg-background p-3 shadow-sm">
                            <FileIcon />
                        </div>
                        <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                            {item.originalFilename.split('.').pop()}
                        </Badge>
                    </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 pt-12 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                    <div className="min-w-0 space-y-1">
                        <h3 className="truncate text-sm font-medium leading-none text-white" title={item.originalFilename}>
                            {item.originalFilename}
                        </h3>
                        <p className="truncate font-mono text-xs text-white/75">
                            {formatSize(item.size)}
                        </p>
                    </div>
                </div>

                {/* Dropdown Menu */}
                <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="icon" className="h-8 w-8 bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-background">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={handleCopyLink}>
                                <Trans>Copy Link</Trans>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleDownload}>
                                <Trans>Download</Trans>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => setDeleteOpen(true)}
                            >
                                <Trans>Delete</Trans>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Delete Confirmation */}
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle><Trans>Delete File</Trans></DialogTitle>
                        <DialogDescription>
                            <Trans>Are you sure you want to delete "{item.originalFilename}"? This action cannot be undone.</Trans>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="secondary"><Trans>Cancel</Trans></Button>
                        </DialogClose>
                        <Button
                            onClick={() => {
                                deleteMutation.mutate({ projectId, id: item.id as any })
                            }}
                            disabled={deleteMutation.isPending}
                            variant="destructive"
                        >
                            {deleteMutation.isPending ? <Trans>Deleting...</Trans> : <Trans>Delete</Trans>}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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

type PexelsOrientation = 'any' | 'landscape' | 'portrait' | 'square'

interface PexelsSearchPhoto {
    id: number
    width: number
    height: number
    url: string
    photographer: string
    photographerUrl: string
    alt: string | null
    src: {
        original: string
        large2x: string
        large: string
        medium: string
        small: string
        portrait: string
        landscape: string
        tiny: string
    }
}

interface PexelsSearchResult {
    photos: PexelsSearchPhoto[]
    page: number
    perPage: number
    totalResults: number
    nextPage: string | null
}

type GeneratedImageAspectRatio =
    | '1:1'
    | '2:3'
    | '3:2'
    | '3:4'
    | '4:3'
    | '4:5'
    | '5:4'
    | '9:16'
    | '16:9'
    | '21:9'
    | '1:4'
    | '4:1'
    | '1:8'
    | '8:1'

type GeneratedImageSize = '0.5K' | '1K' | '2K' | '4K'

const IMAGE_SIZE_OPTIONS: Array<{ value: GeneratedImageSize; label: string }> = [
    { value: '0.5K', label: '0.5K' },
    { value: '1K', label: '1K' },
    { value: '2K', label: '2K' },
    { value: '4K', label: '4K' },
]

const PEXELS_PER_PAGE = 18

function generateUUID() {
    return crypto.randomUUID();
}

function FindMediaPanel({ projectId, onClose }: { projectId: ProjectId; onClose: () => void }) {
    const [pexelsQuery, setPexelsQuery] = useState('')
    const [orientation, setOrientation] = useState<PexelsOrientation>('any')
    const [isExpanded, setIsExpanded] = useState(false)
    const [page, setPage] = useState(1)
    const [pendingPage, setPendingPage] = useState<number | null>(null)
    const [lastSearchQuery, setLastSearchQuery] = useState('')
    const [searchResult, setSearchResult] = useState<PexelsSearchResult | null>(null)
    const [importingPhotoIds, setImportingPhotoIds] = useState<Set<number>>(() => new Set())
    const [addedPhotoIds, setAddedPhotoIds] = useState<Set<number>>(() => new Set())
    const { t } = useLingui()
    const pexelsOrientationOptions: Array<{ value: PexelsOrientation; label: string }> = [
        { value: 'any', label: t`Any orientation` },
        { value: 'landscape', label: t`Landscape` },
        { value: 'portrait', label: t`Portrait` },
        { value: 'square', label: t`Square` },
    ]
    const quickSearches = [
        { label: t`Restaurants`, query: 'restaurant interior' },
        { label: t`Salons`, query: 'beauty salon' },
        { label: t`Auto Shop`, query: 'auto repair shop' },
        { label: t`Law Firms`, query: 'modern law office' },
        { label: t`Retail Stores`, query: 'retail store' },
    ]

    const trimmedQuery = pexelsQuery.trim()

    useEffect(() => {
        if (!isExpanded) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [isExpanded])

    const searchMutation = useMutation({
        mutationFn: (input: { query: string; orientation: PexelsOrientation; page: number }) =>
            orpc.media.searchPexelsImages.call({
                projectId,
                query: input.query,
                orientation: input.orientation === 'any' ? undefined : input.orientation,
                page: input.page,
                perPage: PEXELS_PER_PAGE,
            }),
        onSuccess: (result, input) => {
            setSearchResult(result as PexelsSearchResult)
            setPage(input.page)
            setLastSearchQuery(input.query)
        },
        onError: (error) => {
            toast.error(error.message)
        },
        onSettled: () => {
            setPendingPage(null)
        },
    })

    const importMutation = useMutation({
        mutationFn: (photoId: number) =>
            orpc.media.importPexelsImage.call({
                projectId,
                photoId,
            }),
        onMutate: (photoId) => {
            setImportingPhotoIds((current) => new Set(current).add(photoId))
        },
        onSuccess: async (_, photoId) => {
            setAddedPhotoIds((current) => new Set(current).add(photoId))
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: orpc.media.getAll.key({ input: { projectId } }),
                }),
                queryClient.invalidateQueries({
                    queryKey: orpc.media.getAll.key({ input: { projectId, type: 'image' } }),
                }),
            ])
            toast.success(t`Image added to media library`)
        },
        onError: (error) => {
            toast.error(error.message)
        },
        onSettled: (_, __, photoId) => {
            setImportingPhotoIds((current) => {
                const next = new Set(current)
                next.delete(photoId)
                return next
            })
        },
    })

    const runSearch = (
        nextPage = 1,
        nextOrientation = orientation,
        nextQuery = trimmedQuery,
    ) => {
        const query = nextQuery.trim()
        if (!query) return

        if (nextPage === 1) {
            setSearchResult(null)
        }
        setPendingPage(nextPage)
        setLastSearchQuery(query)
        searchMutation.mutate({ query, orientation: nextOrientation, page: nextPage })
    }

    const clearSearch = () => {
        setPexelsQuery('')
        setLastSearchQuery('')
        setSearchResult(null)
        setPage(1)
        setPendingPage(null)
        searchMutation.reset()
    }

    const photos = searchResult?.photos ?? []
    const totalPages = searchResult
        ? Math.max(1, Math.ceil(searchResult.totalResults / searchResult.perPage))
        : 1
    const isInitialSearch = searchMutation.isPending && searchResult === null
    const isChangingPage = searchMutation.isPending && searchResult !== null

    return (
        <section
            className={isExpanded
                ? "fixed inset-0 z-500 flex h-dvh flex-col overflow-hidden bg-background"
                : "relative flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-background shadow-[0_8px_30px_rgba(15,23,42,0.05)]"
            }
        >
                <header className="flex items-start justify-between gap-4 border-b px-5 py-5 sm:px-7">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-layer-2">
                            <ImagePlus className="size-5 text-foreground" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold"><Trans>Find Media</Trans></h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                <Trans>Search free stock photos and add them directly to your media library.</Trans>
                            </p>
                            <a
                                href="https://www.pexels.com"
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <Trans>Photos provided by Pexels</Trans>
                                <ExternalLink className="size-3" />
                            </a>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={onClose}
                        disabled={importingPhotoIds.size > 0}
                        aria-label={t`Close`}
                    >
                        <X className="size-4" />
                    </Button>
                </header>

                <div className="border-b bg-layer-1 px-5 py-4 sm:px-7">
                    <form
                        className="flex flex-col gap-2 sm:flex-row"
                        onSubmit={(event) => {
                            event.preventDefault()
                            runSearch(1)
                        }}
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={pexelsQuery}
                                onChange={(event) => {
                                    setPexelsQuery(event.target.value)
                                    if (searchMutation.isError) searchMutation.reset()
                                }}
                                placeholder={t`Bakery, salon, repair shop...`}
                                className="h-11 rounded-xl border-neutral-200 bg-background pl-10 pr-10 text-sm shadow-sm"
                                autoFocus
                            />
                            {pexelsQuery && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-layer-2 hover:text-foreground"
                                    aria-label={t`Clear search`}
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>
                        <Select
                            value={orientation}
                            onValueChange={(value) => {
                                const nextOrientation = value as PexelsOrientation
                                setOrientation(nextOrientation)
                                if (searchResult && trimmedQuery) {
                                    runSearch(1, nextOrientation)
                                }
                            }}
                            disabled={searchMutation.isPending}
                        >
                            <SelectTrigger className="h-11 w-full rounded-xl border-neutral-200 bg-background shadow-sm sm:w-[180px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pexelsOrientationOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button type="submit" className="h-11 px-5" disabled={!trimmedQuery || searchMutation.isPending}>
                            {searchMutation.isPending && pendingPage === 1 ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <Search className="size-4" />
                            )}
                            <Trans>Search</Trans>
                        </Button>
                    </form>

                    {!searchResult && !searchMutation.isPending && (
                        <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5">
                            {quickSearches.map((suggestion) => (
                                <button
                                    key={suggestion.query}
                                    type="button"
                                    onClick={() => {
                                        setPexelsQuery(suggestion.query)
                                        runSearch(1, orientation, suggestion.query)
                                    }}
                                    className="shrink-0 rounded-full border border-neutral-200 bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-neutral-300 hover:bg-layer-2 hover:text-foreground"
                                >
                                    {suggestion.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className={isExpanded
                    ? "relative min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7"
                    : "relative px-5 py-5 sm:px-7"
                }>
                    {isInitialSearch ? (
                        <div
                            className={isExpanded
                                ? "grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                                : "flex gap-4 overflow-hidden"
                            }
                            aria-label={t`Searching Pexels...`}
                        >
                            {Array.from({ length: isExpanded ? 12 : 5 }, (_, index) => (
                                <div key={index} className={`${isExpanded ? '' : 'w-[260px] shrink-0'} overflow-hidden rounded-2xl border border-neutral-200 bg-background`}>
                                    <Skeleton className="aspect-[4/3] w-full rounded-none" />
                                    <div className="space-y-2 p-3">
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-3 w-1/2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : searchMutation.isError && !searchResult ? (
                        <div className={`flex flex-col items-center justify-center px-6 text-center ${isExpanded ? 'min-h-full py-16' : 'min-h-52 py-8'}`}>
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-layer-2">
                                <Search className="size-5 text-muted-foreground" />
                            </div>
                            <p className="mt-4 max-w-sm text-sm text-muted-foreground">{searchMutation.error.message}</p>
                            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={() => runSearch(1)}>
                                <Trans>Try again</Trans>
                            </Button>
                        </div>
                    ) : photos.length > 0 ? (
                        <>
                            <div className="mb-4 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold">
                                        {searchResult?.totalResults.toLocaleString()} <Trans>Images</Trans>
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">“{lastSearchQuery}”</p>
                                </div>
                                {isChangingPage && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
                            </div>
                            <div className={`${isExpanded
                                ? 'grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                                : 'flex gap-4 overflow-x-auto pb-2'
                            } transition-opacity ${isChangingPage ? 'pointer-events-none opacity-55' : ''}`}>
                                {photos.map((photo) => {
                                    const isImporting = importingPhotoIds.has(photo.id)
                                    const isAdded = addedPhotoIds.has(photo.id)

                                    return (
                                        <article key={photo.id} className={`${isExpanded ? '' : 'w-[260px] shrink-0'} group overflow-hidden rounded-2xl border border-neutral-200 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]`}>
                                            <div className="relative aspect-[4/3] overflow-hidden bg-layer-1">
                                                <img
                                                    src={photo.src.medium}
                                                    alt={photo.alt ?? `Photo by ${photo.photographer}`}
                                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                                    loading="lazy"
                                                />
                                                <Button variant="overlay" size="icon-sm" className="absolute right-2.5 top-2.5 rounded-xl bg-white/90 shadow-sm backdrop-blur-sm" asChild>
                                                    <a href={photo.url} target="_blank" rel="noreferrer" aria-label={t`Open on Pexels`}>
                                                        <ExternalLink className="size-3.5" />
                                                    </a>
                                                </Button>
                                            </div>
                                            <div className="flex items-center gap-3 p-3">
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium" title={photo.alt ?? undefined}>
                                                        {photo.alt || <Trans>Pexels photo</Trans>}
                                                    </p>
                                                    <a
                                                        href={photo.photographerUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="block truncate text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline"
                                                    >
                                                        {photo.photographer}
                                                    </a>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={isAdded ? 'secondary' : 'default'}
                                                    className="min-w-[82px]"
                                                    onClick={() => importMutation.mutate(photo.id)}
                                                    disabled={isImporting || isAdded}
                                                >
                                                    {isImporting ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : isAdded ? (
                                                        <CheckCircle2 className="size-4 text-green-600" />
                                                    ) : (
                                                        <ImagePlus className="size-4" />
                                                    )}
                                                    {isAdded ? <Trans>Added</Trans> : <Trans>Add</Trans>}
                                                </Button>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        </>
                    ) : searchResult ? (
                        <div className={`flex flex-col items-center justify-center px-6 text-center ${isExpanded ? 'min-h-full py-16' : 'min-h-52 py-8'}`}>
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-layer-2">
                                <Search className="size-5 text-muted-foreground" />
                            </div>
                            <p className="mt-4 text-sm font-medium"><Trans>No images found.</Trans></p>
                            <p className="mt-1 max-w-sm text-xs text-muted-foreground"><Trans>Try a broader search or choose another orientation.</Trans></p>
                        </div>
                    ) : (
                        <div className={`flex flex-col items-center justify-center px-6 text-center ${isExpanded ? 'min-h-full py-16' : 'min-h-52 py-8'}`}>
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-layer-2">
                                <ImagePlus className="size-6 text-muted-foreground" />
                            </div>
                            <p className="mt-4 text-sm font-medium"><Trans>Search Pexels to find photos.</Trans></p>
                            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                                <Trans>Try an industry, service, mood, or color.</Trans>
                            </p>
                        </div>
                    )}
                </div>

                <footer className="relative flex min-h-16 items-center justify-between gap-3 border-t bg-background px-5 py-3 sm:px-7">
                    {searchResult ? (
                        <p className="text-xs text-muted-foreground">
                            <Trans>Page {page} of {totalPages}</Trans>
                        </p>
                    ) : <span />}

                    <Button
                        type="button"
                        variant="overlay"
                        size="sm"
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-[0_8px_24px_rgba(15,23,42,0.14)]"
                        onClick={() => setIsExpanded((current) => !current)}
                        aria-pressed={isExpanded}
                    >
                        {isExpanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                        <span className="hidden sm:inline">
                            {isExpanded ? <Trans>Collapse</Trans> : <Trans>Expand</Trans>}
                        </span>
                    </Button>

                    {searchResult ? (
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => runSearch(page - 1)}
                                disabled={page <= 1 || searchMutation.isPending}
                            >
                                <ChevronLeft className="size-4" />
                                <span className="hidden sm:inline"><Trans>Previous</Trans></span>
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => runSearch(page + 1)}
                                disabled={!searchResult.nextPage || searchMutation.isPending}
                            >
                                <span className="hidden sm:inline"><Trans>Next</Trans></span>
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    ) : <span />}
                </footer>
        </section>
    )
}

function GenerateImageDialog({ open, onOpenChange, projectId }: UploadDialogProps) {
    const [prompt, setPrompt] = useState('')
    const [aspectRatio, setAspectRatio] = useState<GeneratedImageAspectRatio>('1:1')
    const [imageSize, setImageSize] = useState<GeneratedImageSize>('1K')
    const { t } = useLingui()
    const aspectRatioOptions: Array<{ value: GeneratedImageAspectRatio; label: string }> = [
        { value: '1:1', label: t`Square 1:1` },
        { value: '4:3', label: t`Landscape 4:3` },
        { value: '16:9', label: t`Wide 16:9` },
        { value: '3:4', label: t`Portrait 3:4` },
        { value: '9:16', label: t`Story 9:16` },
        { value: '21:9', label: t`Hero 21:9` },
        { value: '4:1', label: t`Banner 4:1` },
        { value: '8:1', label: t`Panorama 8:1` },
        { value: '1:4', label: t`Tall 1:4` },
        { value: '1:8', label: t`Skyscraper 1:8` },
        { value: '2:3', label: t`Portrait 2:3` },
        { value: '3:2', label: t`Landscape 3:2` },
        { value: '4:5', label: t`Portrait 4:5` },
        { value: '5:4', label: t`Landscape 5:4` },
    ]

    const trimmedPrompt = prompt.trim()

    const generateMutation = useMutation({
        mutationFn: () =>
            orpc.media.generateImage.call({
                projectId,
                prompt: trimmedPrompt,
                aspectRatio,
                imageSize,
            }),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: orpc.media.getAll.key({ input: { projectId } }),
                }),
                queryClient.invalidateQueries({
                    queryKey: orpc.media.getAll.key({ input: { projectId, type: 'image' } }),
                }),
            ])
            toast.success(t`Image generated`)
            setPrompt('')
            setAspectRatio('1:1')
            setImageSize('1K')
            onOpenChange(false)
        },
        onError: (error) => {
            toast.error(error.message)
        },
    })

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen && !generateMutation.isPending) {
            setPrompt('')
            setAspectRatio('1:1')
            setImageSize('1K')
        }

        onOpenChange(nextOpen)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[560px]">
                <form
                    className="space-y-5"
                    onSubmit={(event) => {
                        event.preventDefault()
                        if (trimmedPrompt.length >= 10) {
                            generateMutation.mutate()
                        }
                    }}
                >
                    <DialogHeader>
                        <DialogTitle><Trans>Generate Image</Trans></DialogTitle>
                        <DialogDescription>
                            <Trans>Create an image with Gemini 3.1 Flash Image and save it to this media library.</Trans>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2">
                        <Label htmlFor="ai-image-prompt"><Trans>Prompt</Trans></Label>
                        <Textarea
                            id="ai-image-prompt"
                            value={prompt}
                            onChange={(event) => setPrompt(event.target.value)}
                            placeholder={t`A warm, modern bakery storefront with fresh pastries in the window`}
                            className="min-h-32 rounded-xl bg-secondary"
                            disabled={generateMutation.isPending}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label><Trans>Aspect ratio</Trans></Label>
                            <Select
                                value={aspectRatio}
                                onValueChange={(value) => setAspectRatio(value as GeneratedImageAspectRatio)}
                                disabled={generateMutation.isPending}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {aspectRatioOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label><Trans>Image size</Trans></Label>
                            <Select
                                value={imageSize}
                                onValueChange={(value) => setImageSize(value as GeneratedImageSize)}
                                disabled={generateMutation.isPending}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {IMAGE_SIZE_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary" disabled={generateMutation.isPending}>
                                <Trans>Cancel</Trans>
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={trimmedPrompt.length < 10 || generateMutation.isPending}>
                            {generateMutation.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <Trans>Generating</Trans>
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-4 w-4" />
                                    <Trans>Generate</Trans>
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function UploadDialog({ open, onOpenChange, projectId }: UploadDialogProps) {
    const [isDragOver, setIsDragOver] = useState(false)
    const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    const { upload, progress } = useMediaUpload({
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
            id: generateUUID(),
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
                    <DialogTitle><Trans>Upload Media</Trans></DialogTitle>
                    <DialogDescription><Trans>Drag and drop files here or click to browse.</Trans></DialogDescription>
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
                        <p className="text-sm font-medium"><Trans>Click to upload or drag and drop</Trans></p>
                        <p className="text-xs text-muted-foreground"><Trans>Images, videos, or PDFs (max. 100MB)</Trans></p>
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
                        <Button onClick={handleClose}><Trans>Done</Trans></Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
