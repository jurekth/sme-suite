import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * HeroCentered - Centered Hero Section Variant
 *
 * A modern hero section with centered layout and generous whitespace.
 * Features an elegant typographic hierarchy without heavy weights.
 *
 * Layout:
 * ┌─────────────────────────────────────────┐
 * │                                         │
 * │              [Eyebrow]                  │
 * │                                         │
 * │           Main Headline                 │
 * │                                         │
 * │      Supporting description text        │
 * │      with comfortable line length       │
 * │                                         │
 * │        [Button 1]  [Button 2]           │
 * │                                         │
 * │              [Media]                    │
 * │                                         │
 * └─────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const HeroCentered = ({ bodySlot, actionsSlot, mediaSlot, backgroundImage, className, }) => {
    return (_jsxs("section", { className: cn(
        // Layout
        'relative flex flex-col items-center justify-center text-center', 
        // Sizing
        'min-h-[88vh] w-full', 
        // Padding — tighter on mobile, generous on desktop
        'pt-24 pb-16 lg:pt-36 lg:pb-24 px-5 lg:px-8', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', 
        // Background image
        backgroundImage && 'bg-cover bg-center bg-no-repeat', className), style: backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined, "data-section": "hero", "data-variant": "centered", children: [_jsx("div", { className: "absolute top-0 left-1/2 -translate-x-1/2 h-px w-32 bg-gradient-to-r from-transparent via-theme-primary/40 to-transparent", "aria-hidden": "true" }), _jsxs("div", { className: "relative z-10 flex flex-col items-center gap-10 w-full max-w-3xl mx-auto", children: [bodySlot && (_jsx("div", { className: "flex flex-col items-center gap-5 w-full", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap items-center justify-center gap-3", "data-slot": "actions", children: actionsSlot }))] }), mediaSlot && (_jsx("div", { className: cn('relative z-10 w-full max-w-5xl mx-auto', 'mt-16 lg:mt-24', 
                // Subtle shadow to lift it off the page
                '[&>*]:rounded-xl [&>*]:shadow-2xl [&>*]:shadow-black/10'), "data-slot": "media", children: mediaSlot }))] }));
};
export default HeroCentered;
