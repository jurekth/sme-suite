import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { ButtonAtom } from '../../atoms/ButtonAtom';
import { LinkAtom } from '../../atoms/LinkAtom';
import { SectionText } from '../../rendering/section-fields';
import { SectionSurface, } from '../shared';
import { getHeroActionButtonVariant, getHeroHeadingTextSize, resolveHeroSectionOwnedProps, } from './hero-content';
export const HeroTextSplit = ({ fullHeight, sectionSpacingTop, sectionSpacingBottom, content: rawContent, settings: rawSettings, contentSlot, actionsSlot, }) => {
    const baseProps = {
        fullHeight,
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const hasOwnedContent = rawContent !== undefined;
    const { content, settings } = resolveHeroSectionOwnedProps('hero-text-split', {
        content: rawContent,
        settings: rawSettings,
    });
    return (_jsxs(SectionSurface, { as: "div", ...baseProps, className: "overflow-hidden", contentClassName: "grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.78fr)] lg:items-start", children: [_jsxs("div", { className: "flex max-w-3xl flex-col items-start gap-8", children: [hasOwnedContent ? (_jsxs(_Fragment, { children: [_jsx(SectionText, { field: "heading", value: content.heading, as: "heading", size: getHeroHeadingTextSize(settings.headingSize), pretty: true, placeholder: "Hero heading" }), content.body ? (_jsx(SectionText, { field: "body", value: content.body, as: "paragraph", size: "LG", pretty: true, placeholder: "Hero body" })) : null] })) : contentSlot ?? (_jsxs(_Fragment, { children: [_jsx("h1", { className: "text-5xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-7xl", children: "Build a website that turns visitors into customers" }), _jsx("p", { className: "text-lg text-pretty text-theme-muted-foreground sm:text-xl/8", children: "Bring your services, proof points, and next steps into one clear presence that helps customers understand what you do and why they should get in touch." })] })), _jsx("div", { className: "flex flex-wrap items-center gap-x-6 gap-y-3", children: hasOwnedContent ? (content.actions.map((action) => action.style === 'link' ? (_jsx(LinkAtom, { label: action.label, href: action.href, openInNewTab: action.openInNewTab }, action.id)) : (_jsx(ButtonAtom, { label: action.label, href: action.href, openInNewTab: action.openInNewTab, variant: getHeroActionButtonVariant(action.style) }, action.id)))) : actionsSlot ?? (_jsxs(_Fragment, { children: [_jsx("a", { href: "#", className: "rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary", children: "Get started" }), _jsx("a", { href: "#", className: "text-sm/6 font-semibold text-theme-foreground", children: "Learn more" })] })) })] }), _jsx("div", { className: "max-w-2xl lg:justify-self-end", children: hasOwnedContent && content.secondaryBody ? (_jsx(SectionText, { field: "secondaryBody", value: content.secondaryBody, as: "paragraph", size: "LG", pretty: true, placeholder: "Secondary hero body" })) : contentSlot ? null : (_jsx("p", { className: "text-lg text-pretty text-theme-muted-foreground sm:text-xl/8", children: "Use a clean split layout when the page needs a focused introduction with a secondary message alongside it." })) })] }));
};
export default HeroTextSplit;
