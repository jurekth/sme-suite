/**
 * GalleryGrid - Image Gallery Section
 *
 * A masonry-style or uniform grid image gallery.
 * Clean presentation with optional header.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │           Gallery Title                            │
 * │                                                    │
 * │  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
 * │  │ Image 1 │  │ Image 2 │  │ Image 3 │            │
 * │  └─────────┘  └─────────┘  └─────────┘            │
 * │  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
 * │  │ Image 4 │  │ Image 5 │  │ Image 6 │            │
 * │  └─────────┘  └─────────┘  └─────────┘            │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface GalleryGridProps {
  /** Pre-rendered header content (title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered gallery image items */
  itemsSlot?: React.ReactNode;
  /** Number of columns */
  columns?: 2 | 3 | 4;
  /** Gap between items */
  gap?: 'none' | 'sm' | 'md';
  /** Additional className */
  className?: string;
}

const GRID_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

const GAP_CLASSES = {
  none: 'gap-0',
  sm: 'gap-2',
  md: 'gap-4 lg:gap-5',
} as const;

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  headerSlot,
  itemsSlot,
  columns = 3,
  gap = 'md',
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="gallery"
      data-variant="grid"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-10 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Gallery grid */}
        {itemsSlot && (
          <div
            className={cn(
              'grid grid-cols-1',
              GRID_COLS[columns],
              GAP_CLASSES[gap],
              // Round the outer corners to contain the grid cleanly
              gap === 'none' && 'overflow-hidden rounded-xl'
            )}
            data-slot="items"
          >
            {itemsSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default GalleryGrid;
