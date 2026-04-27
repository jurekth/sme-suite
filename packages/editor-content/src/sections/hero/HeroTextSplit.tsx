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
  headingSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
}

export const HeroTextSplit: React.FC<HeroTextSplitProps> = ({
  fullHeight,
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
  headingSlot,
  actionsSlot,
  bodySlot,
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
      className="overflow-hidden bg-white"
      contentClassName="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.78fr)] lg:items-start"
    >
      <div className="flex max-w-3xl flex-col items-start gap-8">
        {headingSlot ?? contentSlot ?? (
          <h1 className="text-5xl font-semibold tracking-tight text-balance text-gray-900 sm:text-7xl">
            Build a website that turns visitors into customers
          </h1>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {actionsSlot ?? (
            <>
              <a
                href="#"
                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Get started
              </a>
              <a href="#" className="text-sm/6 font-semibold text-gray-900">
                Learn more
              </a>
            </>
          )}
        </div>
      </div>

      <div className="max-w-2xl lg:justify-self-end">
        {bodySlot ?? (contentSlot ? null : (
          <p className="text-lg text-pretty text-gray-500 sm:text-xl/8">
            Bring your services, proof points, and next steps into one clear presence that helps customers understand
            what you do and why they should get in touch.
          </p>
        ))}
      </div>
    </SectionSurface>
  );
};

export default HeroTextSplit;
