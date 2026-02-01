/**
 * ImageField - A complete image selection and configuration field
 * 
 * Matches the reference UI with:
 * - Image preview with "Select" button overlay
 * - Object fit dropdown (Cover/Contain/Fill/None)
 * - Opacity control
 * - Dimensions (width/height with unit toggle)
 * - Border settings
 * - Action buttons (delete, duplicate, reorder)
 * 
 * Usage:
 * <ImageField
 *   projectId={projectId}
 *   value={imageValue}
 *   onChange={(value) => setImageValue(value)}
 *   onDelete={() => handleDelete()}
 * />
 */

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { orpc } from '@/utils/orpc'
import type { ProjectId, MediaId } from '@sme-suite/domain'
import {
  Trash2,
  Copy,
  GripVertical,
  Maximize2,
  Eye,
  Pencil,
  LayoutGrid,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

import { ImagePickerDialog, type MediaImage } from './image-picker-dialog'

// =============================================================================
// TYPES
// =============================================================================

export type ObjectFit = 'cover' | 'contain' | 'fill' | 'none'
export type DimensionUnit = 'px' | '%' | 'auto'

export interface ImageDimension {
  value: number
  unit: DimensionUnit
}

export interface ImageBorder {
  style: 'none' | 'solid' | 'dashed' | 'dotted'
  width: number
  color: string
  radius: number
}

export interface ImageFieldValue {
  /** Selected media ID */
  mediaId: MediaId | null
  /** Media URL (for display) */
  url?: string
  /** Alt text */
  alt?: string
  /** Object fit mode */
  objectFit: ObjectFit
  /** Opacity (0-100) */
  opacity: number
  /** Width dimension */
  width: ImageDimension
  /** Height dimension */
  height: ImageDimension
  /** Border settings */
  border: ImageBorder
}

export interface ImageFieldProps {
  /** Project ID for fetching media */
  projectId: ProjectId
  /** Current value */
  value: ImageFieldValue
  /** Change handler */
  onChange: (value: ImageFieldValue) => void
  /** Delete handler */
  onDelete?: () => void
  /** Duplicate handler */
  onDuplicate?: () => void
  /** Title displayed in header */
  title?: string
  /** Whether to show close button */
  showClose?: boolean
  /** Close handler */
  onClose?: () => void
  /** Class name for the container */
  className?: string
}

// =============================================================================
// DEFAULT VALUE
// =============================================================================

export const defaultImageFieldValue: ImageFieldValue = {
  mediaId: null,
  objectFit: 'cover',
  opacity: 100,
  width: { value: 100, unit: '%' },
  height: { value: 0, unit: 'auto' },
  border: {
    style: 'none',
    width: 0,
    color: '#000000',
    radius: 0,
  },
}

// =============================================================================
// COMPONENT
// =============================================================================

export function ImageField({
  projectId,
  value,
  onChange,
  onDelete,
  onDuplicate,
  title = 'Image',
  showClose = true,
  onClose,
  className,
}: ImageFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  // Fetch presigned URL for the selected image
  const { data: urlData } = useQuery({
    ...orpc.media.getDownloadUrl.queryOptions({
      input: { id: value.mediaId as any, forceDownload: false },
    }),
    enabled: !!value.mediaId,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (URLs expire in 1 hour)
    gcTime: 1000 * 60 * 35, // Keep in cache for 35 minutes
  })

  const imageUrl = urlData?.url ?? value.url

  const handleImageSelect = (image: MediaImage) => {
    onChange({
      ...value,
      mediaId: image.id,
      url: image.url,
      alt: value.alt || image.originalFilename,
    })
  }

  const handleClearImage = () => {
    onChange({
      ...value,
      mediaId: null,
      url: undefined,
    })
  }

  const updateValue = <K extends keyof ImageFieldValue>(
    key: K,
    val: ImageFieldValue[K]
  ) => {
    onChange({ ...value, [key]: val })
  }

  return (
    <div className={cn('w-full max-w-sm bg-background rounded-xl border shadow-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="font-medium text-sm">{title}</h3>
        {showClose && onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 -mr-1"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* Image Preview */}
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="relative aspect-video rounded-lg overflow-hidden bg-muted border w-full group cursor-pointer"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={value.alt || 'Selected image'}
              className="w-full h-full"
              style={{ 
                objectFit: value.objectFit,
                opacity: value.opacity / 100,
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <LayoutGrid className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No image selected</p>
              </div>
            </div>
          )}

          {/* Hover overlay with Select button */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
            <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border shadow-sm text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <LayoutGrid className="h-4 w-4" />
              Select
            </span>
          </div>
        </button>

        {/* Object Fit & Opacity Row */}
        <div className="grid grid-cols-2 gap-2">
          {/* Object Fit */}
          <Select
            value={value.objectFit}
            onValueChange={(v) => updateValue('objectFit', v as ObjectFit)}
          >
            <SelectTrigger className="h-9">
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cover">Cover</SelectItem>
              <SelectItem value="contain">Contain</SelectItem>
              <SelectItem value="fill">Fill</SelectItem>
              <SelectItem value="none">None</SelectItem>
            </SelectContent>
          </Select>

          {/* Opacity */}
          <div className="flex items-center gap-2 px-3 border rounded-md h-9">
            <Eye className="h-4 w-4 text-muted-foreground shrink-0" />
            <Input
              type="number"
              min={0}
              max={100}
              value={value.opacity}
              onChange={(e) => updateValue('opacity', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
              className="border-0 p-0 h-auto text-sm w-12 focus-visible:ring-0"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        </div>

        {/* Dimensions */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Dimensions</label>
          <div className="grid grid-cols-2 gap-2">
            {/* Height */}
            <DimensionInput
              icon="↕"
              value={value.height}
              onChange={(dim) => updateValue('height', dim)}
            />
            {/* Width */}
            <DimensionInput
              icon="↔"
              value={value.width}
              onChange={(dim) => updateValue('width', dim)}
            />
          </div>
        </div>

        {/* Border */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Border</label>
          <div className="flex items-center gap-2">
            <Select
              value={value.border.style}
              onValueChange={(v) => updateValue('border', { ...value.border, style: v as ImageBorder['style'] })}
            >
              <SelectTrigger className="flex-1 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="solid">Solid</SelectItem>
                <SelectItem value="dashed">Dashed</SelectItem>
                <SelectItem value="dotted">Dotted</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0"
              disabled={value.border.style === 'none'}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={onDelete}
            disabled={!onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={onDuplicate}
            disabled={!onDuplicate}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            disabled
          >
            <GripVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Image Picker Dialog */}
      <ImagePickerDialog
        projectId={projectId}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handleImageSelect}
        selectedId={value.mediaId ?? undefined}
      />
    </div>
  )
}

// =============================================================================
// SUBCOMPONENTS
// =============================================================================

interface DimensionInputProps {
  icon: string
  value: ImageDimension
  onChange: (value: ImageDimension) => void
}

function DimensionInput({ icon, value, onChange }: DimensionInputProps) {
  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseInt(e.target.value) || 0
    onChange({ ...value, value: numValue })
  }

  const cycleUnit = () => {
    const units: DimensionUnit[] = ['px', '%', 'auto']
    const currentIndex = units.indexOf(value.unit)
    const nextUnit = units[(currentIndex + 1) % units.length]
    onChange({ ...value, unit: nextUnit })
  }

  return (
    <div className="flex items-center border rounded-md h-9 overflow-hidden">
      <span className="px-2 text-muted-foreground text-sm shrink-0">{icon}</span>
      {value.unit === 'auto' ? (
        <span className="flex-1 text-sm text-muted-foreground px-1">auto</span>
      ) : (
        <Input
          type="number"
          min={0}
          value={value.value}
          onChange={handleValueChange}
          className="border-0 rounded-none h-auto p-0 text-sm flex-1 focus-visible:ring-0"
        />
      )}
      <button
        type="button"
        onClick={cycleUnit}
        className="px-2 h-full bg-muted text-xs font-medium hover:bg-muted/80 transition-colors"
      >
        {value.unit}
      </button>
    </div>
  )
}

export default ImageField
