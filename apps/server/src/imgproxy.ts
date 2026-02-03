/**
 * imgproxy URL Generation Utilities
 * 
 * Re-exports from @sme-suite/media package.
 * This file is kept for backwards compatibility with existing imports.
 * 
 * @see https://docs.imgproxy.net/signing_the_url
 */

// Re-export everything from the shared media package
export {
  // Types
  type ImageResizeOptions,
  type ImagePreset,
  
  // Constants
  IMAGE_PRESETS,
  
  // Configuration
  isImgproxyConfigured,
  getImgproxyBaseUrl,
  getS3Bucket,
  
  // URL generation
  getOptimizedImageUrl,
  getThumbnailUrl,
  getPreviewUrl,
  getFullUrl,
  getPresetUrl,
  getResponsiveSrcset,
} from '@sme-suite/media';
