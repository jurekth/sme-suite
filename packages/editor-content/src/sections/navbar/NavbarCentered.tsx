import React from 'react';
import { SectionSurface } from '../shared';

export interface NavbarCenteredSectionProps {
}

export interface NavbarCenteredProps extends NavbarCenteredSectionProps {
  logoSlot?: React.ReactNode;
  linksSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
}

export const NavbarCentered: React.FC<NavbarCenteredProps> = ({
  logoSlot,
  linksSlot,
  actionsSlot,
}) => {
  return (
    <SectionSurface
      as="header"
      contentAs="nav"
      className="border-b border-theme-foreground/10 bg-theme-background/90 backdrop-blur-sm"
      contentClassName="flex min-h-16 items-center gap-3 py-3 sm:min-h-20 sm:gap-4 sm:py-0"
    >
      <div className="flex min-w-0 flex-1 items-center">
        <div className="inline-flex min-w-0 items-center gap-3 [&_[data-atom='logo']]:min-w-0 [&_[data-atom='logo']>span:last-child]:truncate">
          {logoSlot ?? (
            <a href="#" className="inline-flex min-w-0 items-center gap-3 text-sm font-semibold tracking-tight text-theme-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-theme-primary text-sm font-semibold text-theme-primary-foreground">
                S
              </span>
              <span className="truncate">Studio North</span>
            </a>
          )}
        </div>
      </div>

      <div className="hidden min-w-0 flex-1 items-center justify-center md:flex">
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {linksSlot ?? (
            <>
              <a href="#" className="text-sm/6 font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Services
              </a>
              <a href="#" className="text-sm/6 font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Work
              </a>
              <a href="#" className="text-sm/6 font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Pricing
              </a>
            </>
          )}
        </div>
      </div>

      <div className="hidden min-w-0 flex-1 items-center justify-end sm:flex">
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
          {actionsSlot ?? (
            <a
              href="#"
              className="rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
            >
              Start project
            </a>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-full border border-theme-foreground/10 text-theme-foreground md:hidden"
      >
        <span className="flex w-4 flex-col gap-1">
          <span className="h-0.5 rounded-full bg-current" />
          <span className="h-0.5 rounded-full bg-current" />
          <span className="h-0.5 rounded-full bg-current" />
        </span>
      </div>
    </SectionSurface>
  );
};

export default NavbarCentered;
