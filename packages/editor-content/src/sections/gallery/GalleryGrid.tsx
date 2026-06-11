import React from 'react';

import { SectionImageArray, type SectionImageArrayItem } from '../../rendering/section-fields';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface GalleryGridSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface GalleryGridProps extends GalleryGridSectionProps {
  content?: { images: SectionImageArrayItem[] };
  imagesSlot?: React.ReactNode;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  content,
  imagesSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      {...baseProps}
      contentWidth="6xl"
      contentClassName="grid grid-cols-3 gap-2 sm:gap-3"
      className="overflow-hidden"
    >
      {content ? (
        <SectionImageArray
          field="images"
          items={content.images}
          aspectRatio="square"
          objectFit="cover"
          rounded="none"
          width="full"
        />
      ) : imagesSlot ?? null}
    </SectionSurface>
  );
};

export default GalleryGrid;