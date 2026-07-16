import React from 'react';
import { ButtonAtom } from '../../atoms/ButtonAtom';
import { LinkAtom } from '../../atoms/LinkAtom';
import { SectionText } from '../../rendering/section-fields';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';
import {
  getHeroActionButtonVariant,
  getHeroHeadingTextSize,
  resolveHeroSectionOwnedProps,
  type HeroSectionOwnedPropsInput,
} from './hero-content';

export interface HeroTextSplitSectionProps extends HeroSectionOwnedPropsInput {
  fullHeight?: boolean;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface HeroTextSplitProps extends HeroTextSplitSectionProps {
  contentSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
}

export const HeroTextSplit: React.FC<HeroTextSplitProps> = ({
  fullHeight,
  sectionSpacingTop,
  sectionSpacingBottom,
  content: rawContent,
  settings: rawSettings,
  contentSlot,
  actionsSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    fullHeight,
    sectionSpacingTop,
    sectionSpacingBottom,
  };
  const hasOwnedContent = rawContent !== undefined;
  const { content, settings } = resolveHeroSectionOwnedProps('hero-text-split', {
    content: rawContent,
    settings: rawSettings,
  });

  return (
    <SectionSurface
      as="div"
      {...baseProps}
      className="overflow-hidden"
      contentClassName="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.78fr)] lg:items-start"
    >
      <div className="flex max-w-3xl flex-col items-start gap-8">
        {hasOwnedContent ? (
          <>
            <SectionText
              field="heading"
              value={content.heading}
              as="heading"
              size={getHeroHeadingTextSize(settings.headingSize)}
              pretty
              placeholder="Hero heading"
            />
            {content.body ? (
              <SectionText
                field="body"
                value={content.body}
                as="paragraph"
                size="LG"
                pretty
                placeholder="Hero body"
              />
            ) : null}
          </>
        ) : contentSlot ?? (
          <>
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-7xl">
              Build a website that turns visitors into customers
            </h1>
            <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
              Bring your services, proof points, and next steps into one clear presence that helps customers understand
              what you do and why they should get in touch.
            </p>
          </>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {hasOwnedContent ? (
            content.actions.map((action) =>
              action.style === 'link' ? (
                <LinkAtom
                  key={action.id}
                  label={action.label}
                  href={action.href}
                  openInNewTab={action.openInNewTab}
                />
              ) : (
                <ButtonAtom
                  key={action.id}
                  label={action.label}
                  href={action.href}
                  openInNewTab={action.openInNewTab}
                  variant={getHeroActionButtonVariant(action.style)}
                />
              ),
            )
          ) : actionsSlot ?? (
            <>
              <a
                href="#"
                className="rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
              >
                Get started
              </a>
              <a href="#" className="text-sm/6 font-semibold text-theme-foreground">
                Learn more
              </a>
            </>
          )}
        </div>
      </div>

      <div className="max-w-2xl lg:justify-self-end">
        {hasOwnedContent && content.secondaryBody ? (
          <SectionText
            field="secondaryBody"
            value={content.secondaryBody}
            as="paragraph"
            size="LG"
            pretty
            placeholder="Secondary hero body"
          />
        ) : contentSlot ? null : (
          <p className="text-lg text-pretty text-theme-muted-foreground sm:text-xl/8">
            Use a clean split layout when the page needs a focused introduction with a secondary message alongside it.
          </p>
        )}
      </div>
    </SectionSurface>
  );
};

export default HeroTextSplit;
