import React from 'react';
import { ImageAtom } from '../../atoms/ImageAtom';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface MediaImageSectionProps {
  sectionSpacing?: SectionSpacingPreset;
}

export interface MediaImageProps extends MediaImageSectionProps {
  mediaSlot?: React.ReactNode;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  sectionSpacing = 'large',
  mediaSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacing,
  };

  return (
    <SectionSurface
      {...baseProps}
      contentWidth="7xl"
      className="overflow-hidden bg-white"
    >
      {mediaSlot ?? (
        <ImageAtom
          alt="Placeholder media image"
          aspectRatio="16/9"
          objectFit="cover"
          rounded="none"
          width="full"
        />
      )}
    </SectionSurface>
  );
};

export default MediaImage;
