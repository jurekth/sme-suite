import React from 'react';

import { SectionImage, type SectionImageValue } from '../../rendering/section-fields';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface MediaImageSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface MediaImageProps extends MediaImageSectionProps {
  content?: { media?: SectionImageValue | null };
  mediaSlot?: React.ReactNode;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  content,
  mediaSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      {...baseProps}
      contentWidth="7xl"
      className="overflow-hidden"
    >
      {content ? (
        <SectionImage
          field="media"
          value={content.media}
          aspectRatio="16/9"
          objectFit="cover"
          rounded="none"
          width="full"
        />
      ) : mediaSlot ?? null}
    </SectionSurface>
  );
};

export default MediaImage;