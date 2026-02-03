/**
 * Image Atom Strategy
 * 
 * Handles image components in the editor.
 * Uses useOptimizedImage hook for imgproxy-powered image optimization.
 */

import { ImageIcon } from 'lucide-react';
import { ImageAtom, type ImageAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';
import { useOptimizedImage } from '@/hooks/use-optimized-image';

/**
 * Maps store ComponentProps to ImageAtomProps.
 */
function mapImageProps(props: ComponentProps): ImageAtomProps & { mediaId?: string } {
  return {
    src: (props.src as string) || 'https://via.placeholder.com/400x300',
    alt: (props.alt as string) || 'Image',
    aspectRatio: (props.aspectRatio as ImageAtomProps['aspectRatio']) || '16/9',
    objectFit: (props.objectFit as ImageAtomProps['objectFit']) || 'cover',
    rounded: (props.rounded as ImageAtomProps['rounded']) || 'md',
    mediaId: props.mediaId as string | undefined,
  };
}

/**
 * Editor wrapper for image components.
 * Fetches optimized URLs for images stored in the media library.
 */
const EditorImageAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapImageProps(node.props);
  
  // Fetch optimized URL (preview size for editor) if mediaId is provided
  const { url: optimizedUrl } = useOptimizedImage({
    mediaId: props.mediaId,
    preset: 'preview', // 800px for editor view
  });

  // Use optimized URL if available, otherwise fall back to static src
  const imageSrc = optimizedUrl ?? props.src;

  return <ImageAtom {...props} src={imageSrc} />;
};

/**
 * Image atom strategy definition.
 */
export const imageStrategy: AtomStrategy<ImageAtomProps> = {
  type: 'image',
  label: 'Image',
  icon: ImageIcon,
  description: 'Image with aspect ratio control',
  defaultProps: {
    src: '',
    alt: 'Image',
    aspectRatio: 'auto',
    objectFit: 'cover',
    rounded: 'md',
  },
  mapProps: mapImageProps,
  EditorComponent: EditorImageAtom,
};
