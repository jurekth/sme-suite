import React from 'react';
import { cn } from '@/lib/utils';
import type { StructuredItemType } from '../lib/types';

interface StructuredSlotItemProps {
  itemType: StructuredItemType;
  sectionVariantId: string;
  children: React.ReactNode;
  className?: string;
}

export const StructuredSlotItem: React.FC<StructuredSlotItemProps> = ({
  itemType,
  sectionVariantId,
  children,
  className,
}) => {
  if (itemType === 'feature') {
    return (
      <article
        className={cn(
          sectionVariantId === 'features-list'
            ? 'grid gap-4 border-t border-theme-border/60 py-6 first:border-t-0 lg:grid-cols-[auto,1fr]'
            : 'flex h-full flex-col gap-4 rounded-[calc(var(--radius-theme)*3)] border border-theme-border/60 bg-theme-background/80 p-6 shadow-sm',
          className,
        )}
      >
        {children}
      </article>
    );
  }

  if (itemType === 'testimonial') {
    return (
      <figure
        className={cn(
          'flex h-full flex-col gap-4 rounded-[calc(var(--radius-theme)*3)] border border-theme-border/60 bg-theme-background p-6 shadow-sm',
          className,
        )}
      >
        {children}
      </figure>
    );
  }

  return <div className={className}>{children}</div>;
};
