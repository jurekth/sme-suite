import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { ButtonAtom } from '../../atoms/ButtonAtom';
import { LinkAtom } from '../../atoms/LinkAtom';
import { SectionText } from '../../rendering/section-fields';
import { SectionSurface, } from '../shared';
import { getHeroActionButtonVariant, getHeroHeadingTextSize, resolveHeroSectionOwnedProps, } from './hero-content';
export const HeroCentered = ({ fullHeight, sectionSpacingTop, sectionSpacingBottom, content: rawContent, settings: rawSettings, contentSlot, actionsSlot, }) => {
    const baseProps = {
        fullHeight,
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const hasOwnedContent = rawContent !== undefined;
    const { content, settings } = resolveHeroSectionOwnedProps('hero-centered', {
        content: rawContent,
        settings: rawSettings,
    });
    return (_jsx(SectionSurface, { as: "div", ...baseProps, contentWidth: "2xl", className: "overflow-hidden", children: _jsx("div", { className: "text-center", children: _jsxs("div", { className: "flex flex-col items-center gap-8", children: [hasOwnedContent ? (_jsxs(_Fragment, { children: [content.eyebrow ? (_jsx(SectionText, { field: "eyebrow", value: content.eyebrow, as: "eyebrow", size: "Base", align: "center", className: "text-theme-primary", placeholder: "Eyebrow" })) : null, _jsx(SectionText, { field: "heading", value: content.heading, as: "heading", size: getHeroHeadingTextSize(settings.headingSize), align: "center", pretty: true, placeholder: "Hero heading" }), content.body ? (_jsx(SectionText, { field: "body", value: content.body, as: "paragraph", size: "LG", align: "center", pretty: true, placeholder: "Hero body" })) : null] })) : contentSlot ?? (_jsxs(_Fragment, { children: [_jsxs("p", { className: "hidden sm:flex sm:justify-center relative rounded-full px-3 py-1 text-sm/6 text-theme-muted-foreground ring-1 ring-theme-foreground/10 hover:ring-theme-foreground/20", children: ["Announcing our next round of funding.", ' ', _jsxs("a", { href: "#", className: "font-semibold text-theme-primary", children: [_jsx("span", { "aria-hidden": "true", className: "absolute inset-0" }), "Read more ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] }), _jsx("h1", { className: "text-5xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-7xl", children: "Data to enrich your online business" }), _jsx("p", { className: "text-lg text-pretty text-theme-muted-foreground sm:text-xl/8", children: "Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet fugiat veniam occaecat." })] })), _jsx("div", { className: "flex flex-wrap items-center justify-center gap-x-6 gap-y-3", children: hasOwnedContent ? (content.actions.map((action) => action.style === 'link' ? (_jsx(LinkAtom, { label: action.label, href: action.href, openInNewTab: action.openInNewTab }, action.id)) : (_jsx(ButtonAtom, { label: action.label, href: action.href, openInNewTab: action.openInNewTab, variant: getHeroActionButtonVariant(action.style) }, action.id)))) : actionsSlot ?? (_jsxs(_Fragment, { children: [_jsx("a", { href: "#", className: "rounded-md bg-theme-primary px-3.5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary", children: "Get started" }), _jsxs("a", { href: "#", className: "text-sm/6 font-semibold text-theme-foreground", children: ["Learn more ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] })) })] }) }) }));
};
export default HeroCentered;
