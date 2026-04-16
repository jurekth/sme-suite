import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { orpc } from "@/utils/orpc"
import type { MediaId, ProjectId } from "@sme-suite/domain"
import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, ImageIcon, Loader2 } from "lucide-react"
import { useRef, useState } from "react"
import ImagePickerPopover from "./image-picker-popover"

export interface ImagePickerPopoverProps {
    projectId: ProjectId
    open: boolean
    onOpenChange: (open: boolean) => void
    onSelect: (image: MediaImage) => void
    /** Currently selected image ID */
    selectedId?: MediaId
}

export interface MediaImage {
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

export const ImageQuickSelect = ({ projectId,
    open,
    onOpenChange,
    onSelect,
    selectedId,
}: ImagePickerPopoverProps) => {
    const [searchQuery, setSearchQuery] = useState('')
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

    // Filter by search query
    const filteredImages =
        data?.items.filter((item) =>
            item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase())
        ) ?? []

    const handleSelectImage = (item: MediaListItem) => {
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


    return <div className="flex flex-col h-full gap-3">
        <h3 className="text-sm font-medium">Select Image</h3>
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
                <div className="grid sm:grid-cols-2 gap-3 pb-4">
                    {filteredImages.map((item: any) => (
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
        <ImagePickerPopover
            projectId={projectId}
            open={open}
            onOpenChange={onOpenChange}
            onSelect={onSelect}
            selectedId={selectedId}
        />
    </div>
}

interface ImageGridItemProps {
    item: {
        id: string
        originalFilename: string
        width: number | null
        height: number | null
    }
    isSelected: boolean
    onSelect: () => void
}

function ImageGridItem({ item, isSelected, onSelect }: ImageGridItemProps) {
    // Fetch signed URL for viewing (using thumbnail preset)
    const { data: viewUrlData } = useQuery({
        ...orpc.media.requestMediaUrl.queryOptions({
            input: {
                id: item.id as any,
                options: { width: 300, resizeType: 'fit' }
            },
        }),
        staleTime: 1000 * 60 * 60, // 1 hour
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