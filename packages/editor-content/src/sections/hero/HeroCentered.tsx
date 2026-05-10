import React from 'react';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface HeroCenteredSectionProps {
  fullHeight: boolean;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface HeroCenteredProps extends HeroCenteredSectionProps {
  contentSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
}

export const HeroCentered: React.FC<HeroCenteredProps> = ({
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
      contentWidth="2xl"
      className="overflow-hidden"
    >
      <div className="text-center">
        <div className="flex flex-col items-center gap-8">
          {contentSlot ?? (
            <>
              <p className="hidden sm:flex sm:justify-center relative rounded-full px-3 py-1 text-sm/6 text-theme-muted-foreground ring-1 ring-theme-foreground/10 hover:ring-theme-foreground/20">
                Announcing our next round of funding.{' '}
                <a href="#" className="font-semibold text-theme-primary">
                  <span aria-hidden="true" className="absolute inset-0" />
                  Read more <span aria-hidden="true">&rarr;</span>
                </a>
              </p>
              <h1 className="text-5xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-7xl">
                Data to enrich your online business
              </h1>
              <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
                Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt
                amet fugiat veniam occaecat.
              </p>
            </>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {actionsSlot ?? (
              <>
              <a
                href="#"
                className="rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
              >
                Get started
              </a>
              <a href="#" className="text-sm/6 font-semibold text-theme-foreground">
                Learn more <span aria-hidden="true">→</span>
              </a>
              </>
            )}
          </div>
        </div>
      </div>
    </SectionSurface>
  );
};

export default HeroCentered;
