/**
 * VideoSection - Video Embed Section
 *
 * A dedicated section for showcasing a hero video or demo.
 * Features a large video player area with a centered heading.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │       ┌────────────────────────────────────┐       │
 * │       │                                    │       │
 * │       │              [► Play]              │       │
 * │       │                                    │       │
 * │       └────────────────────────────────────┘       │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */

import React from 'react';
import { cn } from '../../utils/cn';

export interface VideoSectionProps {
  /** Pre-rendered header content (eyebrow, title, description) */
  headerSlot?: React.ReactNode;
  /** Pre-rendered video player/embed content */
  videoSlot?: React.ReactNode;
  /** Additional className */
  className?: string;
}

export const VideoSection: React.FC<VideoSectionProps> = ({
  headerSlot,
  videoSlot,
  className,
}) => {
  return (
    <section
      className={cn(
        'py-20 lg:py-28 px-5 lg:px-8',
        'bg-theme-background text-theme-foreground',
        className
      )}
      data-section="video"
      data-variant="section"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        {headerSlot && (
          <div
            className="flex flex-col items-center text-center gap-4 mb-14 lg:mb-16 max-w-2xl mx-auto"
            data-slot="header"
          >
            {headerSlot}
          </div>
        )}

        {/* Video container */}
        {videoSlot && (
          <div
            className={cn(
              'relative w-full aspect-[16/9] bg-theme-muted/30',
              'rounded-2xl overflow-hidden ring-1 ring-theme-border/40 text-center',
              'shadow-2xl shadow-black/[0.05]'
            )}
            data-slot="video"
          >
            {videoSlot}
          </div>
        )}
      </div>
    </section>
  );
};

export default VideoSection;
