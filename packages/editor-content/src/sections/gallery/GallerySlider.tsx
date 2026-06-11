import React from 'react';

import { SectionImageArray, type SectionImageArrayItem } from '../../rendering/section-fields';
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
  content?: { images: SectionImageArrayItem[] };
  imagesSlot?: React.ReactNode;
}

export const GallerySlider: React.FC<GallerySliderProps> = ({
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
          '[&_[data-atom=image]]:w-full',
        ].join(' ')}
      >
        {content ? (
          <SectionImageArray
            field="images"
            items={content.images}
            aspectRatio="4/3"
            objectFit="cover"
            rounded="none"
            width="full"
          />
        ) : imagesSlot ?? null}
      </div>
    </SectionSurface>
  );
};

export default GallerySlider;