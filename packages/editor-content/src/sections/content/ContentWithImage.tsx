/**
 * ContentWithImage - Split Content with Image Section
 *
 * A modern two-column layout with text and media.
 * Clean asymmetric design with generous spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  ┌──────────────────┐  ┌──────────────────────┐   │
 * │  │                  │  │  Title               │   │
 * │  │                  │  │                      │   │
 * │  │     Image        │  │  Description text    │   │
 * │  │                  │  │  with details...     │   │
 * │  │                  │  │                      │   │
 * │  │                  │  │  [Optional Button]   │   │
 * │  └──────────────────┘  └──────────────────────┘   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface ContentWithImageProps {
  /** Pre-rendered body content */
  bodySlot?: React.ReactNode;
  /** Pre-rendered media content */
  mediaSlot?: React.ReactNode;
  /** Pre-rendered action buttons */
  actionsSlot?: React.ReactNode;
  /** Image position */
  imagePosition?: 'left' | 'right';
  /** Additional className */
  className?: string;
}

export const ContentWithImage: React.FC<ContentWithImageProps> = ({
  bodySlot,
  mediaSlot,
  actionsSlot,
  imagePosition = 'left',
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="content"
      data-variant="with-image"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Media */}
          <div
            className={cn(
              'flex items-center justify-center',
              // Rounded frame with subtle ring
              '[&>*]:rounded-xl [&>*]:w-full [&>*]:shadow-lg [&>*]:shadow-black/[0.07]',
              'ring-1 ring-theme-border/40 rounded-xl overflow-hidden',
              imagePosition === 'right' ? 'lg:order-2' : 'lg:order-1'
            )}
            data-slot="media"
          >
            {mediaSlot}
          </div>

          {/* Content */}
          <div
            className={cn(
              'flex flex-col gap-7',
              imagePosition === 'right' ? 'lg:order-1' : 'lg:order-2'
            )}
          >
            {bodySlot && (
              <div
                className="flex flex-col gap-4"
                data-slot="body"
              >
                {bodySlot}
              </div>
            )}

            {actionsSlot && (
              <div
                className="flex flex-wrap gap-3"
                data-slot="actions"
              >
                {actionsSlot}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContentWithImage;
