import React from 'react';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

export interface FooterSimpleSectionProps {
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface FooterSimpleProps extends FooterSimpleSectionProps {
  brandSlot?: React.ReactNode;
  descriptionSlot?: React.ReactNode;
  linksSlot?: React.ReactNode;
  legalSlot?: React.ReactNode;
  utilityLinksSlot?: React.ReactNode;
}

export const FooterSimple: React.FC<FooterSimpleProps> = ({
  sectionSpacingTop,
  sectionSpacingBottom,
  brandSlot,
  descriptionSlot,
  linksSlot,
  legalSlot,
  utilityLinksSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };

  return (
    <SectionSurface
      as="footer"
      {...baseProps}
      className="border-t border-theme-border bg-theme-background"
      contentClassName="flex flex-col gap-10"
    >
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm space-y-4">
          <div>
            {brandSlot ?? (
              <span className="inline-flex items-center gap-3 text-base font-semibold tracking-tight text-theme-foreground">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-theme-foreground text-sm font-semibold text-theme-background">
                  S
                </span>
                <span>Studio North</span>
              </span>
            )}
          </div>
          <div>
            {descriptionSlot ?? (
              <p className="m-0 max-w-md text-sm leading-6 text-theme-muted-foreground">
                A simpler way for small businesses to build a clear, credible online presence that turns attention
                into enquiries.
              </p>
            )}
          </div>
        </div>

        <div className="flex max-w-2xl flex-wrap items-center gap-x-8 gap-y-3 lg:justify-end">
          {linksSlot ?? (
            <>
              <a href="#" className="text-sm font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Services
              </a>
              <a href="#" className="text-sm font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Work
              </a>
              <a href="#" className="text-sm font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Pricing
              </a>
              <a href="#" className="text-sm font-medium text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Contact
              </a>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-theme-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {legalSlot ?? (
            <p className="m-0 text-sm text-theme-muted-foreground">© 2026 Studio North. All rights reserved.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {utilityLinksSlot ?? (
            <>
              <a href="#" className="text-sm text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Privacy
              </a>
              <a href="#" className="text-sm text-theme-muted-foreground transition-colors hover:text-theme-foreground">
                Terms
              </a>
            </>
          )}
        </div>
      </div>
    </SectionSurface>
  );
};

export default FooterSimple;
