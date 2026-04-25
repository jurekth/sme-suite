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
      className="border-b border-gray-900/10 bg-white/90 backdrop-blur-sm"
      contentClassName="flex min-h-20 items-center gap-4"
    >
        <div className="flex flex-1 items-center">
          <div className="inline-flex items-center gap-3">
            {logoSlot ?? (
              <a href="#" className="inline-flex items-center gap-3 text-sm font-semibold tracking-tight text-gray-900">
                <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-sm">
                  S
                </span>
                <span>Studio North</span>
              </a>
            )}
          </div>
        </div>

        <div className="hidden flex-1 items-center justify-center md:flex">
          <div className="flex items-center gap-8">
            {linksSlot ?? (
              <>
                <a href="#" className="text-sm/6 font-medium text-gray-600 transition-colors hover:text-gray-900">
                  Services
                </a>
                <a href="#" className="text-sm/6 font-medium text-gray-600 transition-colors hover:text-gray-900">
                  Work
                </a>
                <a href="#" className="text-sm/6 font-medium text-gray-600 transition-colors hover:text-gray-900">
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
                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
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
