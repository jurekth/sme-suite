import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * FooterSimple - Minimal Footer Section
 *
 * A clean, minimal footer with copyright and links.
 * Elegant single-row layout.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │   © 2024 Company Name     Privacy | Terms | Contact│
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const FooterSimple = ({ bodySlot, linksSlot, className, }) => {
    return (_jsx("footer", { className: cn(
        // Padding
        'py-8 lg:py-10 px-6 lg:px-8', 
        // Colors
        'bg-theme-muted text-theme-muted-foreground', className), "data-section": "footer", "data-variant": "simple", children: _jsx("div", { className: "max-w-6xl mx-auto", children: _jsxs("div", { className: "flex flex-col md:flex-row items-center justify-between gap-6", children: [bodySlot && (_jsx("div", { className: "flex items-center gap-2", "data-slot": "body", children: bodySlot })), linksSlot && (_jsx("nav", { className: "flex flex-wrap items-center gap-6", "data-slot": "links", children: linksSlot }))] }) }) }));
};
export default FooterSimple;
