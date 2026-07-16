import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { resolveFeaturesCardsOwnedPropsForRender, } from './cards-content';
import { CardsList } from './CardsList';
import { SectionSurface, } from '../shared';
export const FeaturesCards = ({ sectionSpacingTop, sectionSpacingBottom, content, contentSlot, renderField, selectedField, onFieldSelect, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const owned = resolveFeaturesCardsOwnedPropsForRender({
        variantId: 'features-cards',
        props: { content, sectionSpacingTop, sectionSpacingBottom },
    });
    return (_jsxs(SectionSurface, { ...baseProps, contentClassName: "flex flex-col gap-16", className: "overflow-hidden", children: [_jsx("div", { className: "mx-auto max-w-2xl text-center flex flex-col gap-4", children: contentSlot ?? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-sm/6 font-semibold text-theme-primary", children: "Features" }), _jsx("h2", { className: "text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl", children: "A flexible feature grid powered by one typed cards atom" }), _jsx("p", { className: "text-lg text-pretty text-theme-muted-foreground sm:text-xl/8", children: "Keep the section layout stable while the editor controls the actual card content through structured props." })] })) }), _jsx("div", { children: _jsx(CardsList, { ...owned.content, renderField: renderField, selectedField: selectedField, onFieldSelect: onFieldSelect }) })] }));
};
export default FeaturesCards;
