import React from 'react';

import { ImageAtom } from '../../atoms/ImageAtom';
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
  imagesSlot?: React.ReactNode;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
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
      contentClassName={[
        'grid grid-cols-3 gap-2 sm:gap-3',
        '[&>[data-atom=image]]:min-w-0',
        '[&>[data-node-type=atom]]:min-w-0',
      ].join(' ')}
      className="overflow-hidden"
    >
      {imagesSlot ?? (
        <>
          <ImageAtom alt="Gallery image 1" aspectRatio="square" objectFit="cover" rounded="none" />
          <ImageAtom alt="Gallery image 2" aspectRatio="square" objectFit="cover" rounded="none" />
          <ImageAtom alt="Gallery image 3" aspectRatio="square" objectFit="cover" rounded="none" />
          <ImageAtom alt="Gallery image 4" aspectRatio="square" objectFit="cover" rounded="none" />
          <ImageAtom alt="Gallery image 5" aspectRatio="square" objectFit="cover" rounded="none" />
          <ImageAtom alt="Gallery image 6" aspectRatio="square" objectFit="cover" rounded="none" />
        </>
      )}
    </SectionSurface>
  );
};

export default GalleryGrid;
