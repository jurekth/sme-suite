import { Video as VideoIcon } from 'lucide-react';
import { ATOM_DEFINITIONS, VideoAtom } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import { useNode } from '../store';
import { isComponentNode } from '@sme-suite/editor-content';
import { useProject } from '@/hooks/use-project';
import { useMediaUrl } from '@f/media/hooks/use-media';

const def = ATOM_DEFINITIONS.video;

const EditorVideoAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);
  if (!node || !isComponentNode(node)) return null;
  const props = def.mapProps(node.props);
  const { projectId } = useProject();
  const { data: mediaUrlData } = useMediaUrl({ projectId, mediaId: 'mediaId' in props ? (props.mediaId as string | undefined) : undefined });
  const { data: posterUrlData } = useMediaUrl({ projectId, mediaId: 'posterMediaId' in props ? (props.posterMediaId as string | undefined) : undefined });
  const mediaUrl = mediaUrlData?.url ?? props.mediaUrl;
  const posterUrl = posterUrlData?.url ?? props.posterUrl;
  return <VideoAtom {...props} mediaUrl={mediaUrl} posterUrl={posterUrl} />;
};

export const videoStrategy: AtomStrategy<any> = {
  type: 'video',
  label: def.label,
  icon: VideoIcon,
  description: def.description,
  defaultProps: { ...def.defaults },
  mapProps: (props) => def.mapProps(props),
  EditorComponent: EditorVideoAtom,
};
