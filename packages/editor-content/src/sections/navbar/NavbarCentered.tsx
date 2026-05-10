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
      contentClassName="flex min-h-20 items-center gap-4"
    >
      <div className="flex flex-1 items-center">
        <div className="inline-flex items-center gap-3">
          {logoSlot ?? (
            <a href="#" className="inline-flex items-center gap-3 text-sm font-semibold tracking-tight text-theme-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-theme-primary text-sm font-semibold text-theme-primary-foreground">
                S
              </span>
              <span>Studio North</span>
            </a>
          )}
        </div>
      </div>

      <div className="hidden items-center justify-center md:flex">
        <div className="flex items-center gap-8">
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

      <div className="flex flex-1 items-center justify-end">
        <div className="flex items-center gap-3">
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
    </SectionSurface>
  );
};

export default NavbarCentered;
