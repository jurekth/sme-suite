// Media feature components
export {
  ImagePickerPopover,
  type ImagePickerPopoverProps,
  type MediaImage,
} from './components/image-picker-popover'

export {
  VideoQuickSelect,
  type VideoPickerPopoverProps,
  type VideoPickerResult,
} from './components/video-quick-select'

export {
  ImageField,
  defaultImageFieldValue,
  type ImageFieldProps,
  type ImageFieldValue,
  type ObjectFit,
  type DimensionUnit,
  type ImageDimension,
  type ImageBorder,
} from './components/image-field'

export {
  useMediaUrl,
  useProjectMedia,
} from './hooks/use-media'

export {
  useMediaUpload,
  type UploadStatus,
  type UploadProgress,
  type UploadResult,
} from './hooks/use-media-upload'

export {
  useOptimizedImage,
  useThumbnail,
  usePreview,
  type ImagePreset,
  type UseOptimizedImageOptions,
  type UseOptimizedImageResult,
} from './hooks/use-optimized-image'
