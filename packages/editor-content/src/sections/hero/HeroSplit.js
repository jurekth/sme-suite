import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * HeroSplit - Split Layout Hero Section Variant
 *
 * A modern hero with content on one side and media on the other.
 * Clean asymmetric layout with elegant spacing.
 *
 * Layout (mediaPosition: 'right'):
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  [Eyebrow]                                         │
 * │                                                    │
 * │  Main Headline                 ┌────────────────┐  │
 * │  Goes Here                     │                │  │
 * │                                │     Media      │  │
 * │  Supporting description        │                │  │
 * │  with comfortable width        │                │  │
 * │                                └────────────────┘  │
 * │  [Button 1]  [Button 2]                            │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const HeroSplit = ({ bodySlot, actionsSlot, mediaSlot, mediaPosition = 'right', className, }) => {
    return (_jsx("section", { className: cn(
        // Base sizing and positioning
        'relative w-full overflow-hidden', 'min-h-[auto] lg:min-h-[80vh] flex items-center', 
        // Spacing
        'py-16 md:py-20 lg:py-24', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', className), "data-section": "hero", "data-variant": "split", children: _jsx("div", { className: "container mx-auto px-4 md:px-6", children: _jsxs("div", { className: cn("grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-24 items-center", 
                // Animation
                "animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out fill-mode-backwards"), children: [_jsxs("div", { className: cn('flex flex-col items-start gap-6 md:gap-8 max-w-2xl mx-auto lg:mx-0', mediaPosition === 'left' ? 'lg:order-2' : 'lg:order-1'), children: [bodySlot && (_jsx("div", { className: "flex flex-col items-start gap-6 w-full", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap items-center gap-4 pt-2 w-full", "data-slot": "actions", children: actionsSlot }))] }), _jsx("div", { className: cn('relative w-full aspect-video lg:aspect-square rounded-lg overflow-hidden flex items-center justify-center bg-theme-muted/30', mediaPosition === 'left' ? 'lg:order-1' : 'lg:order-2'), "data-slot": "media", children: mediaSlot })] }) }) }));
};
export default HeroSplit;
