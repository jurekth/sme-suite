import React from 'react';
import { cn } from '../../utils/cn';

export interface BlogFeaturedProps {
  headerSlot?: React.ReactNode;
  featuredSlot?: React.ReactNode;
  itemsSlot?: React.ReactNode;
  className?: string;
}

export const BlogFeatured: React.FC<BlogFeaturedProps> = ({
  headerSlot,
  featuredSlot,
  itemsSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'bg-theme-background px-5 py-20 text-theme-foreground lg:px-8 lg:py-28',
        className
      )}
      data-section="blog"
      data-variant="featured"
    >
      <div className="mx-auto max-w-6xl">
        {headerSlot ? (
          <div className="mb-12 flex max-w-2xl flex-col gap-4" data-slot="header">
            {headerSlot}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
          {featuredSlot ? (
            <div className="min-w-0" data-slot="featured">
              {featuredSlot}
            </div>
          ) : null}

          {itemsSlot ? (
            <div className="flex min-w-0 flex-col gap-4" data-slot="items">
              {itemsSlot}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default BlogFeatured;
