import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * FeaturesList - Vertical List Features Section
 *
 * A modern features section with vertical stacking.
 * Each feature can have detailed content with generous spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              [Eyebrow]                             │
 * │           Section Headline                         │
 * │                                                    │
 * │  ┌──────────────────────────────────────────────┐  │
 * │  │  Feature 1                                   │  │
 * │  └──────────────────────────────────────────────┘  │
 * │                                                    │
 * │  ┌──────────────────────────────────────────────┐  │
 * │  │  Feature 2                                   │  │
 * │  └──────────────────────────────────────────────┘  │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const FeaturesList = ({ headerSlot, itemsSlot, className, }) => {
    return (_jsx("section", { className: cn(
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', className), "data-section": "features", "data-variant": "list", children: _jsxs("div", { className: "max-w-4xl mx-auto", children: [headerSlot && (_jsx("div", { className: "flex flex-col items-center text-center gap-4 mb-16", "data-slot": "header", children: headerSlot })), itemsSlot && (_jsx("div", { className: "flex flex-col gap-16 lg:gap-20", "data-slot": "items", children: itemsSlot }))] }) }));
};
export default FeaturesList;
