import React from 'react';
import { cn } from '../../utils/cn';

export interface BlogGridProps {
  headerSlot?: React.ReactNode;
  itemsSlot?: React.ReactNode;
  columns?: 2 | 3;
  className?: string;
}

const GRID_COLS = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 xl:grid-cols-3',
} as const;

export const BlogGrid: React.FC<BlogGridProps> = ({
  headerSlot,
  itemsSlot,
  columns = 3,
  className,
}) => {
  return (
    <section
      className={cn(
        'bg-theme-background px-5 py-20 text-theme-foreground lg:px-8 lg:py-28',
        className
      )}
      data-section="blog"
      data-variant="grid"
    >
      <div className="mx-auto max-w-6xl">
        {headerSlot ? (
          <div className="mb-12 flex max-w-2xl flex-col gap-4" data-slot="header">
            {headerSlot}
          </div>
        ) : null}

        {itemsSlot ? (
          <div className={cn('grid grid-cols-1 gap-6', GRID_COLS[columns])} data-slot="items">
            {itemsSlot}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default BlogGrid;
