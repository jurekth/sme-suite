/**
 * @sme-suite/media - Media utilities package
 * 
 * Provides shared media handling utilities for the SME Suite monorepo:
 * - imgproxy URL generation for image optimization
 * - Image presets (thumbnail, preview, full)
 * - Responsive srcset generation
 */

// Re-export all imgproxy utilities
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
} from './imgproxy';
