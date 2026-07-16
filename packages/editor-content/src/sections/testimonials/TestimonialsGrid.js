import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { resolveTestimonialsGridOwnedPropsForRender, } from './testimonials-content';
import { TestimonialsList } from './TestimonialsList';
import { SectionSurface, } from '../shared';
export const TestimonialsGrid = ({ sectionSpacingTop, sectionSpacingBottom, content, contentSlot, renderField, selectedField, onFieldSelect, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const owned = resolveTestimonialsGridOwnedPropsForRender({
        variantId: 'testimonials-grid',
        props: { content, sectionSpacingTop, sectionSpacingBottom },
    });
    return (_jsxs(SectionSurface, { ...baseProps, className: "overflow-hidden", children: [_jsx("div", { className: "mx-auto max-w-2xl text-center", children: contentSlot ?? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-sm/6 font-semibold text-theme-primary", children: "Testimonials" }), _jsx("h2", { className: "text-4xl font-semibold tracking-tight text-balance text-theme-foreground sm:text-5xl", children: "Trusted by teams that need a site that actually converts" }), _jsx("p", { className: "text-lg text-pretty text-theme-muted-foreground sm:text-xl/8", children: "A clean, credible presence helps small businesses turn attention into enquiries, bookings, and repeat customers." })] })) }), _jsx("div", { className: "mt-16", children: _jsx(TestimonialsList, { ...owned.content, renderField: renderField, selectedField: selectedField, onFieldSelect: onFieldSelect }) })] }));
};
export default TestimonialsGrid;
