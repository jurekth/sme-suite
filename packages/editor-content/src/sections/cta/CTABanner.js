import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * CTABanner - Full-Width Call to Action Banner
 *
 * A clean, prominent CTA section with optional accent background.
 * Centered layout with elegant spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │              Section Headline                      │
 * │        Supporting description text                 │
 * │                                                    │
 * │           [Button 1]  [Button 2]                   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const CTABanner = ({ bodySlot, actionsSlot, accentBackground = false, className, }) => {
    return (_jsx("section", { className: cn(
        // Layout
        'flex flex-col items-center justify-center text-center', 
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8', 
        // Colors - accent or muted background
        accentBackground
            ? 'bg-theme-primary text-theme-primary-foreground'
            : 'bg-theme-muted text-theme-foreground', className), "data-section": "cta", "data-variant": "banner", children: _jsxs("div", { className: "max-w-3xl mx-auto flex flex-col items-center gap-8", children: [bodySlot && (_jsx("div", { className: "flex flex-col items-center gap-4", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap items-center justify-center gap-4 pt-2", "data-slot": "actions", children: actionsSlot }))] }) }));
};
export default CTABanner;
