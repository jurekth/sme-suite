import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * FooterSimple - Minimal Footer Section
 *
 * A clean, minimal footer with copyright and links.
 * Elegant single-row layout with a top border accent.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │ ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ──   │
 * │                                                    │
 * │   © 2024 Company Name     Privacy | Terms | Contact│
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const FooterSimple = ({ bodySlot, linksSlot, className, }) => {
    return (_jsx("footer", { className: cn('py-8 lg:py-10 px-5 lg:px-8', 'bg-theme-background text-theme-muted-foreground', 
        // Top border
        'border-t border-theme-border/60', className), "data-section": "footer", "data-variant": "simple", children: _jsx("div", { className: "max-w-6xl mx-auto", children: _jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-5", children: [bodySlot && (_jsx("div", { className: "flex items-center gap-2 text-sm", "data-slot": "body", children: bodySlot })), linksSlot && (_jsx("nav", { className: "flex flex-wrap items-center gap-5 text-sm", "data-slot": "links", children: linksSlot }))] }) }) }));
};
export default FooterSimple;
