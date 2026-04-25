import React from 'react';
import { SectionSurface, type SectionSpacingPreset } from '../shared';

export interface HeroCenteredSectionProps {
  fullHeight?: boolean;
  backgroundImage?: string;
  sectionSpacing?: SectionSpacingPreset;
  /** @deprecated Use `sectionSpacing` instead. */
  paddingTop?: number;
  /** @deprecated Use `sectionSpacing` instead. */
  paddingBottom?: number;
}

export interface HeroCenteredProps extends HeroCenteredSectionProps {
  announcementSlot?: React.ReactNode;
  headingSlot?: React.ReactNode;
  bodySlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
}

export const HeroCentered: React.FC<HeroCenteredProps> = ({
  fullHeight,
  sectionSpacing = 'xl',
  paddingTop,
  paddingBottom,
  backgroundImage,
  announcementSlot,
  headingSlot,
  bodySlot,
  actionsSlot,
}) => {
  const backgroundStyle = backgroundImage
    ? {
      backgroundImage: `linear-gradient(rgba(255,255,255,0.78), rgba(255,255,255,0.78)), url(${backgroundImage})`,
      backgroundPosition: 'center',
      backgroundSize: 'cover',
    }
    : undefined;

  return (
    <SectionSurface
      as="div"
      sectionSpacing={sectionSpacing}
      className={`relative isolate overflow-hidden px-6 lg:px-8 ${fullHeight ? 'min-h-screen' : ''}`}
      style={{
        ...backgroundStyle,
        paddingTop,
        paddingBottom,
      }}
    >
      <div className="mx-auto max-w-2xl">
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
        <div className="text-center">
          <div className="flex flex-col items-center gap-8">
            {headingSlot ?? (
              <h1 className="text-5xl font-semibold tracking-tight text-balance text-gray-900 sm:text-7xl">
                Data to enrich your online business
              </h1>
            )}
            {bodySlot ?? (
              <p className="text-lg text-pretty text-gray-500 sm:text-xl/8">
                Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt
                amet fugiat veniam occaecat.
              </p>
            )}
            <div className="flex items-center justify-center gap-x-6">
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
      </div>
    </SectionSurface>
  );
};

export default HeroCentered;
