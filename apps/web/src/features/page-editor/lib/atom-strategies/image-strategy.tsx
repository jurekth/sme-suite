import { ImageIcon } from 'lucide-react';
import { ATOM_DEFINITIONS, ImageAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';
import { useOptimizedImage } from '@f/media/hooks/use-optimized-image';

const def = ATOM_DEFINITIONS.image;

const EditorImageAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  const { url: optimizedUrl } = useOptimizedImage({
    mediaId: 'mediaId' in props ? (props.mediaId as string | undefined) : undefined,
    preset: 'preview',
  });
  const mediaUrl = optimizedUrl ?? props.mediaUrl;
  return <ImageAtom {...props} mediaUrl={mediaUrl} />;
};

export const imageStrategy: AtomStrategy<any> = {
  type: 'image',
  label: def.label,
  icon: ImageIcon,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorImageAtom,
};
