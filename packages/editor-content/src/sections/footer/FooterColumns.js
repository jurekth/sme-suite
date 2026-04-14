import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * FooterColumns - Multi-Column Footer Section
 *
 * A comprehensive footer with logo, link groups, and social icons.
 * Clean grid layout with proper hierarchy.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │  ┌────────┐  ┌────────┐  ┌────────┐  ┌──────────┐ │
 * │  │ Logo   │  │Product │  │Company │  │Newsletter│ │
 * │  │        │  │ Link   │  │ Link   │  │          │ │
 * │  │ Tagline│  │ Link   │  │ Link   │  │ [Email]  │ │
 * │  │        │  │ Link   │  │ Link   │  │[Subscribe│ │
 * │  └────────┘  └────────┘  └────────┘  └──────────┘ │
 * ├────────────────────────────────────────────────────┤
 * │   © 2024 Company         [Social Icons]            │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const FooterColumns = ({ bodySlot, linksSlot, socialSlot, actionsSlot, className, }) => {
    return (_jsx("footer", { className: cn('py-16 lg:py-20 px-5 lg:px-8', 
        // Slightly different from main bg for visual separation
        'bg-theme-muted/20 text-theme-muted-foreground', 'border-t border-theme-border/60', className), "data-section": "footer", "data-variant": "columns", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12", children: [bodySlot && (_jsx("div", { className: "flex flex-col gap-4", "data-slot": "body", children: bodySlot })), linksSlot && (_jsx("div", { className: "lg:col-span-2 flex flex-wrap gap-10", "data-slot": "links", children: linksSlot })), actionsSlot && (_jsx("div", { className: "flex flex-col gap-4", "data-slot": "actions", children: actionsSlot }))] }), _jsx("div", { className: "border-t border-theme-border/60 pt-8", children: _jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-4 text-sm", children: [_jsxs("p", { children: ["\u00A9 ", new Date().getFullYear(), " All rights reserved."] }), socialSlot && (_jsx("div", { className: "flex items-center gap-3", "data-slot": "social", children: socialSlot }))] }) })] }) }));
};
export default FooterColumns;
