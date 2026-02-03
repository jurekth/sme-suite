import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * CTACard - Card Style Call to Action
 *
 * A contained CTA with optional icon/media.
 * Clean card design with rounded corners and subtle background.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │        ┌────────────────────────────────┐          │
 * │        │         [Icon/Media]           │          │
 * │        │                                │          │
 * │        │       Section Headline         │          │
 * │        │     Supporting description     │          │
 * │        │                                │          │
 * │        │    [Button 1]  [Button 2]      │          │
 * │        └────────────────────────────────┘          │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const CTACard = ({ mediaSlot, bodySlot, actionsSlot, className, }) => {
    return (_jsx("section", { className: cn(
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', className), "data-section": "cta", "data-variant": "card", children: _jsx("div", { className: "max-w-2xl mx-auto", children: _jsxs("div", { className: "flex flex-col items-center text-center gap-6 bg-theme-muted rounded-2xl p-10 lg:p-14", children: [mediaSlot && (_jsx("div", { "data-slot": "media", children: mediaSlot })), bodySlot && (_jsx("div", { className: "flex flex-col items-center gap-4", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap items-center justify-center gap-4 pt-2", "data-slot": "actions", children: actionsSlot }))] }) }) }));
};
export default CTACard;
