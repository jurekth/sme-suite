import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * TestimonialsGrid - Testimonial Cards Grid
 *
 * A modern testimonials section with clean card layout.
 * Elegant typography for quotes and attribution.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
 * │  │ "Quote..."  │  │ "Quote..."  │  │ "Quote..."  │ │
 * │  │  - Name     │  │  - Name     │  │  - Name     │ │
 * │  │    Title    │  │    Title    │  │    Title    │ │
 * │  └─────────────┘  └─────────────┘  └─────────────┘ │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
const GRID_COLS = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
};
export const TestimonialsGrid = ({ headerSlot, itemsSlot, columns = 3, className, }) => {
    return (_jsx("section", { className: cn('py-20 lg:py-28 px-5 lg:px-8', 'bg-theme-muted/20 text-theme-foreground', className), "data-section": "testimonials", "data-variant": "grid", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [headerSlot && (_jsx("div", { className: "flex flex-col items-center text-center gap-4 mb-14 lg:mb-18 max-w-2xl mx-auto", "data-slot": "header", children: headerSlot })), itemsSlot && (_jsx("div", { className: cn('grid grid-cols-1 gap-5', GRID_COLS[columns]), "data-slot": "items", children: itemsSlot }))] }) }));
};
export default TestimonialsGrid;
