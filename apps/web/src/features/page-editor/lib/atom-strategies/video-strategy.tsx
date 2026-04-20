import { VideoIcon } from 'lucide-react';
import { VideoAtom, type VideoAtomProps } from '@sme-suite/editor-content';
import type { AtomStrategy, EditorAtomProps } from './types';
import type { ComponentProps } from '../types';
import { useNode } from '../store';
import { isComponentNode } from '../types';
import { useProject } from '@/hooks/use-project';
import { useMediaUrl } from '@/hooks/use-media';

function mapVideoProps(props: ComponentProps): VideoAtomProps & { mediaId?: string } {
  return {
    videoSrc: (props.videoSrc as string) || '',
    videoProvider: (props.videoProvider as VideoAtomProps['videoProvider']) || 'self-hosted',
    videoId: (props.videoId as string) || undefined,
    poster: (props.poster as string) || undefined,
    autoplay: (props.autoplay as boolean) || false,
    muted: (props.muted as boolean) || false,
    loop: (props.loop as boolean) || false,
    showControls: (props.controls as boolean) ?? true,
    aspectRatio: (props.aspectRatio as VideoAtomProps['aspectRatio']) || '16/9',
    rounded: (props.rounded as VideoAtomProps['rounded']) || 'md',
    mediaId: props.mediaId as string | undefined,
  };
}

const EditorVideoAtom: React.FC<EditorAtomProps> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node || !isComponentNode(node)) {
    return null;
  }

  const props = mapVideoProps(node.props);
  const { projectId } = useProject();

  const { data: urlData } = useMediaUrl({
    projectId,
    mediaId: props.mediaId,
  });

  const videoSrc = urlData?.url ?? props.videoSrc;

  return <VideoAtom {...props} videoSrc={videoSrc} />;
};

export const videoStrategy: AtomStrategy<VideoAtomProps> = {
  type: 'video',
  label: 'Video',
  icon: VideoIcon,
  description: 'Embed YouTube, Vimeo, or self-hosted videos',
  defaultProps: {
    videoSrc: '',
    videoProvider: 'self-hosted',
    autoplay: false,
    muted: false,
    loop: false,
    showControls: true,
    aspectRatio: '16/9',
    rounded: 'md',
  },
  mapProps: mapVideoProps,
  EditorComponent: EditorVideoAtom,
};
