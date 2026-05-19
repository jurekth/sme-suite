import React from 'react';

import { GalleryAtom, createGalleryAtomItem, type GalleryAtomProps } from '../../atoms/GalleryAtom';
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
  contentSlot?: React.ReactNode;
  gallerySlot?: React.ReactNode;
}

const FALLBACK_GALLERY: GalleryAtomProps['items'] = [
  createGalleryAtomItem({
    image: { alt: 'Gallery image 1' },
    caption: { content: 'Project detail' },
  }, 'gallery-1'),
  createGalleryAtomItem({
    image: { alt: 'Gallery image 2' },
    caption: { content: 'Customer experience' },
  }, 'gallery-2'),
  createGalleryAtomItem({
    image: { alt: 'Gallery image 3' },
    caption: { content: 'Finished result' },
  }, 'gallery-3'),
  createGalleryAtomItem({
    image: { alt: 'Gallery image 4' },
    caption: { content: 'Behind the scenes' },
  }, 'gallery-4'),
];

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
  gallerySlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      {...baseProps}
      contentClassName="flex flex-col gap-12"
      className="overflow-hidden"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4 text-center">
        {contentSlot ?? (
          <>
            <p className="text-sm/6 font-semibold text-theme-primary">Gallery</p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl">
              Show the work customers want to inspect
            </h2>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              A structured image gallery for recent projects, locations, team moments, or product details.
            </p>
          </>
        )}
      </div>

      {gallerySlot ?? (
        <GalleryAtom
          items={FALLBACK_GALLERY}
          columns="4"
          gap="md"
          variant="clean"
        />
      )}
    </SectionSurface>
  );
};

export default GalleryGrid;
