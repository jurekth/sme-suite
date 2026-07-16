import React from 'react';
import { SectionSurface } from '../shared';

const NAVBAR_CENTERED_STYLES = `
.sme-navbar-centered__content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  min-height: 4rem;
  gap: 0.75rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.sme-navbar-centered__logo,
.sme-navbar-centered__logo > *,
.sme-navbar-centered__logo [data-atom='logo'] {
  min-width: 0;
  max-width: 100%;
}

.sme-navbar-centered__logo [data-atom='logo'] > span:last-child,
.sme-navbar-centered__brand-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sme-navbar-centered__links,
.sme-navbar-centered__actions {
  display: none;
}

.sme-navbar-centered__menu {
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 900px) {
  .sme-navbar-centered__content {
    grid-template-columns: minmax(0, 1fr) minmax(0, auto) minmax(0, 1fr);
    min-height: 5rem;
    gap: 1rem;
    padding-top: 0;
    padding-bottom: 0;
  }

  .sme-navbar-centered__links,
  .sme-navbar-centered__actions {
    display: flex;
  }

  .sme-navbar-centered__menu {
    display: none;
  }
}

.sme-navbar-centered__logo-content {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  gap: 0.75rem;
}

.sme-navbar-centered__links-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  min-width: 0;
  column-gap: 2rem;
  row-gap: 0.5rem;
}

.sme-navbar-centered__actions-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  gap: 0.75rem;
}
`;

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
      className="sme-navbar-centered border-b border-theme-foreground/10 bg-theme-background/90 backdrop-blur-sm"
      contentClassName="sme-navbar-centered__content"
    >
      <style>{NAVBAR_CENTERED_STYLES}</style>

      <div className="sme-navbar-centered__logo flex items-center">
        <div className="sme-navbar-centered__logo-content">
          {logoSlot ?? (
            <a href="#" className="inline-flex min-w-0 items-center gap-3 text-sm font-semibold tracking-tight text-theme-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-theme-primary text-sm font-semibold text-theme-primary-foreground">
                S
              </span>
              <span className="sme-navbar-centered__brand-text">Studio North</span>
            </a>
          )}
        </div>
      </div>

      <div className="sme-navbar-centered__links min-w-0 items-center justify-center">
        <div className="sme-navbar-centered__links-inner">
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

      <div className="sme-navbar-centered__actions min-w-0 items-center justify-end">
        <div className="sme-navbar-centered__actions-inner">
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
        className="sme-navbar-centered__menu ml-auto size-10 shrink-0 items-center justify-center rounded-full border border-theme-foreground/10 text-theme-foreground"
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
