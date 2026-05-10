import React from 'react';
import {
  SectionSurface,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface HeroSplitSectionProps {
  fullHeight?: boolean;
}

export interface HeroSplitProps extends HeroSplitSectionProps {
  contentSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
  mediaSlot?: React.ReactNode;
}

export const HeroSplit: React.FC<HeroSplitProps> = ({
  fullHeight,
  contentSlot,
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
        <div className="flex flex-col items-start gap-8">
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
                Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet
                fugiat veniam occaecat.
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
                Learn more <span aria-hidden="true">→</span>
              </a>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="lg:w-1/2 flex items-center justify-center py-16 lg:py-56">
        {mediaSlot ?? (
          <div className="w-full max-w-lg aspect-[4/3] rounded-2xl bg-theme-muted ring-1 ring-theme-border" />
        )}
      </div>
    </SectionSurface>
  );
};

export default HeroSplit;
