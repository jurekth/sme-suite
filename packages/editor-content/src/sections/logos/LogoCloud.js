import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * LogoCloud - Partner/Client Logos Display
 *
 * A clean section for displaying partner or client logos.
 * Subtle presentation with faded edges for a modern marquee feel.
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
    return (_jsx("section", { className: cn('py-14 lg:py-20 px-5 lg:px-8', 'bg-theme-background text-theme-foreground', 
        // Top hairline
        'border-t border-theme-border/50', className), "data-section": "logos", "data-variant": "cloud", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [headerSlot && (_jsx("div", { className: "flex flex-col items-center text-center gap-2 mb-10", "data-slot": "header", children: headerSlot })), itemsSlot && (_jsxs("div", { className: "relative", "aria-hidden": false, children: [_jsx("div", { className: "absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-theme-background to-transparent z-10 pointer-events-none", "aria-hidden": "true" }), _jsx("div", { className: "absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-theme-background to-transparent z-10 pointer-events-none", "aria-hidden": "true" }), _jsx("div", { className: "flex flex-wrap items-center justify-center gap-8 lg:gap-14 opacity-50 hover:opacity-60 transition-opacity duration-300", "data-slot": "items", children: itemsSlot })] }))] }) }));
};
export default LogoCloud;
