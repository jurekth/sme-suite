import React from 'react';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface HeroTextSplitSectionProps {
  fullHeight?: boolean;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface HeroTextSplitProps extends HeroTextSplitSectionProps {
  contentSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
}

export const HeroTextSplit: React.FC<HeroTextSplitProps> = ({
  fullHeight,
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
  actionsSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    fullHeight,
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      as="div"
      {...baseProps}
      className="overflow-hidden"
      contentClassName="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.78fr)] lg:items-start"
    >
      <div className="flex max-w-3xl flex-col items-start gap-8">
        {contentSlot ?? (
          <>
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-7xl">
              Build a website that turns visitors into customers
            </h1>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              Bring your services, proof points, and next steps into one clear presence that helps customers understand
              what you do and why they should get in touch.
            </p>
          </>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {actionsSlot ?? (
            <>
              <a
                href="#"
                className="rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
              >
                Get started
              </a>
              <a href="#" className="text-sm/6 font-semibold text-theme-foreground">
                Learn more
              </a>
            </>
          )}
        </div>
      </div>

      <div className="max-w-2xl lg:justify-self-end">
        {contentSlot ? null : (
          <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
            Use a clean split layout when the page needs a focused introduction with a secondary message alongside it.
          </p>
        )}
      </div>
    </SectionSurface>
  );
};

export default HeroTextSplit;
