import React from 'react';

import { GalleryAtom, createGalleryAtomItem, type GalleryAtomProps } from '../../atoms/GalleryAtom';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface GalleryFeaturedSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface GalleryFeaturedProps extends GalleryFeaturedSectionProps {
  contentSlot?: React.ReactNode;
  gallerySlot?: React.ReactNode;
}

const FALLBACK_GALLERY: GalleryAtomProps['items'] = [
  createGalleryAtomItem({
    image: { alt: 'Featured gallery image 1' },
    caption: { content: 'Signature project' },
  }, 'gallery-1'),
  createGalleryAtomItem({
    image: { alt: 'Featured gallery image 2' },
    caption: { content: 'Client-ready detail' },
  }, 'gallery-2'),
  createGalleryAtomItem({
    image: { alt: 'Featured gallery image 3' },
    caption: { content: 'Process highlight' },
  }, 'gallery-3'),
];

export const GalleryFeatured: React.FC<GalleryFeaturedProps> = ({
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
      contentClassName="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]"
      className="overflow-hidden"
    >
      <div className="flex max-w-xl flex-col gap-4">
        {contentSlot ?? (
          <>
            <p className="text-sm/6 font-semibold text-theme-primary">Featured Work</p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl">
              Put your strongest proof in context
            </h2>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              Pair a concise story with a focused gallery so visitors can quickly see the quality and range of your work.
            </p>
          </>
        )}
      </div>

      {gallerySlot ?? (
        <GalleryAtom
          items={FALLBACK_GALLERY}
          columns="2"
          gap="md"
          variant="framed"
        />
      )}
    </SectionSurface>
  );
};

export default GalleryFeatured;
