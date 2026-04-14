import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * CTABanner - Full-Width Call to Action Banner
 *
 * A clean, prominent CTA section with optional accent background.
 * Centered layout with elegant spacing and a subtle inner border frame.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │  ┌──────────────────────────────────────────────┐  │
 * │  │                                              │  │
 * │  │           Section Headline                   │  │
 * │  │     Supporting description text              │  │
 * │  │                                              │  │
 * │  │        [Button 1]  [Button 2]                │  │
 * │  │                                              │  │
 * │  └──────────────────────────────────────────────┘  │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const CTABanner = ({ bodySlot, actionsSlot, accentBackground = false, className, }) => {
    return (_jsx("section", { className: cn('py-20 lg:py-28 px-5 lg:px-8', accentBackground
            ? 'bg-theme-primary text-theme-primary-foreground'
            : 'bg-theme-background text-theme-foreground', className), "data-section": "cta", "data-variant": "banner", children: _jsxs("div", { className: cn('max-w-4xl mx-auto rounded-2xl px-8 py-14 lg:px-14 lg:py-20', 'flex flex-col items-center text-center gap-8', accentBackground
                ? 'border border-white/20'
                : 'border border-theme-border/70 bg-theme-muted/30'), children: [bodySlot && (_jsx("div", { className: "flex flex-col items-center gap-4 max-w-2xl", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap items-center justify-center gap-3", "data-slot": "actions", children: actionsSlot }))] }) }));
};
export default CTABanner;
