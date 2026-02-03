import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * LogoCloud - Partner/Client Logos Display
 *
 * A clean section for displaying partner or client logos.
 * Subtle presentation with optional header.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │          Trusted by leading companies              │
 * │                                                    │
 * │   [Logo]  [Logo]  [Logo]  [Logo]  [Logo]  [Logo]   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const LogoCloud = ({ headerSlot, itemsSlot, className, }) => {
    return (_jsx("section", { className: cn(
        // Padding
        'py-16 lg:py-20 px-6 lg:px-8', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', className), "data-section": "logos", "data-variant": "cloud", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [headerSlot && (_jsx("div", { className: "flex flex-col items-center text-center gap-2 mb-10", "data-slot": "header", children: headerSlot })), itemsSlot && (_jsx("div", { className: "flex flex-wrap items-center justify-center gap-10 lg:gap-16 opacity-60", "data-slot": "items", children: itemsSlot }))] }) }));
};
export default LogoCloud;
