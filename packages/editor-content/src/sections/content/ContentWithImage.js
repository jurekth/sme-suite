import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * ContentWithImage - Split Content with Image Section
 *
 * A modern two-column layout with text and media.
 * Clean asymmetric design with generous spacing.
 *
 * Layout:
 * ┌────────────────────────────────────────────────────┐
 * │                                                    │
 * │  ┌──────────────────┐  ┌──────────────────────┐   │
 * │  │                  │  │  Title               │   │
 * │  │                  │  │                      │   │
 * │  │     Image        │  │  Description text    │   │
 * │  │                  │  │  with details...     │   │
 * │  │                  │  │                      │   │
 * │  │                  │  │  [Optional Button]   │   │
 * │  └──────────────────┘  └──────────────────────┘   │
 * │                                                    │
 * └────────────────────────────────────────────────────┘
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const ContentWithImage = ({ bodySlot, mediaSlot, actionsSlot, imagePosition = 'left', className, }) => {
    return (_jsx("section", { className: cn(
        // Padding
        'py-20 lg:py-28 px-6 lg:px-8', 
        // Colors from theme
        'bg-theme-background text-theme-foreground', className), "data-section": "content", "data-variant": "with-image", children: _jsx("div", { className: "max-w-6xl mx-auto", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center", children: [_jsx("div", { className: cn('flex items-center justify-center', imagePosition === 'right' ? 'lg:order-2' : 'lg:order-1'), "data-slot": "media", children: mediaSlot }), _jsxs("div", { className: cn('flex flex-col gap-6', imagePosition === 'right' ? 'lg:order-1' : 'lg:order-2'), children: [bodySlot && (_jsx("div", { className: "flex flex-col gap-4", "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: "flex flex-wrap gap-4 pt-2", "data-slot": "actions", children: actionsSlot }))] })] }) }) }));
};
export default ContentWithImage;
