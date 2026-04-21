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

  if (itemType === 'stat') {
    return (
      <div className={cn('flex flex-col items-center gap-1', className)}>
        {children}
      </div>
    );
  }

  if (itemType === 'logo') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        {children}
      </div>
    );
  }

  if (itemType === 'team-member') {
    return (
      <article
        className={cn(
          'flex flex-col items-center gap-4 rounded-[calc(var(--radius-theme)*3)] border border-theme-border/60 bg-theme-background/80 p-6 shadow-sm',
          className,
        )}
      >
        {children}
      </article>
    );
  }

  if (itemType === 'pricing-tier') {
    return (
      <article
        className={cn(
          'flex h-full flex-col gap-5 rounded-[calc(var(--radius-theme)*3)] border border-theme-border/60 bg-theme-background p-6 shadow-sm',
          className,
        )}
      >
        {children}
      </article>
    );
  }

  if (itemType === 'faq-item') {
    return (
      <div className={cn('py-5', className)}>
        {children}
      </div>
    );
  }

  if (itemType === 'timeline-step') {
    return (
      <div className={cn('relative flex flex-col gap-1 py-4', className)}>
        {children}
      </div>
    );
  }

  if (itemType === 'gallery-item') {
    return (
      <div className={cn('overflow-hidden', className)}>
        {children}
      </div>
    );
  }

  if (itemType === 'blog-post') {
    return (
      <article className={cn('min-w-0', className)}>
        {children}
      </article>
    );
  }

  return <div className={className}>{children}</div>;
};