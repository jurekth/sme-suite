import React from 'react';
import {
  SectionSurface,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface HeroSplitSectionProps {
  fullHeight?: boolean;
}

export interface HeroSplitProps extends HeroSplitSectionProps {
  announcementSlot?: React.ReactNode;
  headingSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
  mediaSlot?: React.ReactNode;
}

export const HeroSplit: React.FC<HeroSplitProps> = ({
  fullHeight,
  announcementSlot,
  headingSlot,
  bodySlot,
  actionsSlot,
  mediaSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    fullHeight,
  };

  return (
    <SectionSurface
      as="div"
      {...baseProps}
      className="overflow-hidden pt-14"
      contentClassName="flex flex-col items-center gap-x-8 gap-y-10 lg:flex-row"
    >
      <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56 lg:w-1/2">
        <div className="hidden sm:mb-8 sm:flex sm:justify-center">
          {announcementSlot ?? (
            <div className="relative rounded-full px-3 py-1 text-sm/6 text-gray-600 ring-1 ring-gray-900/10 hover:ring-gray-900/20">
              Announcing our next round of funding.{' '}
              <a href="#" className="font-semibold text-indigo-600">
                <span aria-hidden="true" className="absolute inset-0" />
                Read more <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          )}
        </div>
        <div className="flex flex-col items-start gap-8">
          {headingSlot ?? (
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-gray-900 sm:text-7xl">
              Data to enrich your online business
            </h1>
          )}
          {bodySlot ?? (
            <p className="text-lg text-pretty text-gray-500 sm:text-xl/8">
              Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet
              fugiat veniam occaecat.
            </p>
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
                  Learn more <span aria-hidden="true">→</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="lg:w-1/2 flex items-center justify-center py-16 lg:py-56">
        {mediaSlot ?? (
          <div className="w-full max-w-lg aspect-[4/3] rounded-2xl bg-gray-900/5 ring-1 ring-gray-900/10" />
        )}
      </div>
    </SectionSurface>
  );
};

export default HeroSplit;
