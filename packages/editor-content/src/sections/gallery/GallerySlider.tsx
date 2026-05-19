import React from 'react';

import { ImageAtom } from '../../atoms/ImageAtom';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface GallerySliderSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface GallerySliderProps extends GallerySliderSectionProps {
  imagesSlot?: React.ReactNode;
}

export const GallerySlider: React.FC<GallerySliderProps> = ({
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
      contentWidth="none"
      horizontalPadding={false}
      className="overflow-hidden"
    >
      <div
        className={[
          'flex w-full gap-1.5 overflow-x-auto px-1 py-1',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          '[&>[data-atom=image]]:w-[220px] [&>[data-atom=image]]:shrink-0',
          '[&>[data-node-type=atom]]:w-[220px] [&>[data-node-type=atom]]:shrink-0',
          'sm:[&>[data-atom=image]]:w-[260px] sm:[&>[data-node-type=atom]]:w-[260px]',
          'lg:[&>[data-atom=image]]:w-[300px] lg:[&>[data-node-type=atom]]:w-[300px]',
        ].join(' ')}
      >
        {imagesSlot ?? (
          <>
            <ImageAtom
              alt="Gallery image 1"
              aspectRatio="4/3"
              objectFit="cover"
              rounded="none"
              width="260px"
            />
            <ImageAtom
              alt="Gallery image 2"
              aspectRatio="4/3"
              objectFit="cover"
              rounded="none"
              width="260px"
            />
            <ImageAtom
              alt="Gallery image 3"
              aspectRatio="4/3"
              objectFit="cover"
              rounded="none"
              width="260px"
            />
            <ImageAtom
              alt="Gallery image 4"
              aspectRatio="4/3"
              objectFit="cover"
              rounded="none"
              width="260px"
            />
          </>
        )}
      </div>
    </SectionSurface>
  );
};

export default GallerySlider;
