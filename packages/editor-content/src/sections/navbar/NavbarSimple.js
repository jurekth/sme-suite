import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * NavbarSimple - Simple Navigation Bar Section
 *
 * A clean, minimal navbar with logo, navigation links, and optional CTA.
 * Sticky by default with a subtle border bottom.
 *
 * Layout:
 * ┌─────────────────────────────────────────────────────────────┐
 * │  [Logo]         [Link] [Link] [Link]           [CTA Button] │
 * └─────────────────────────────────────────────────────────────┘
 *
 * Slots:
 * - logo: Company logo or brand text
 * - links: Navigation links
 * - actions: CTA button(s)
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const NavbarSimple = ({ logoSlot, linksSlot, actionsSlot, sticky = true, className, }) => {
    return (_jsx("header", { className: cn(
        // Layout
        'w-full', 
        // Sticky behavior
        sticky && 'sticky top-0 z-50', 
        // Colors from theme
        'bg-theme-background/95 backdrop-blur-sm', 
        // Border
        'border-b border-theme-border', className), "data-section": "header", "data-variant": "navbar-simple", children: _jsxs("nav", { className: "flex items-center justify-between h-16 px-6 lg:px-8 max-w-7xl mx-auto", children: [logoSlot && (_jsx("div", { className: "flex-shrink-0", "data-slot": "logo", children: logoSlot })), linksSlot && (_jsx("div", { className: "hidden md:flex items-center gap-6", "data-slot": "links", children: linksSlot })), actionsSlot && (_jsx("div", { className: "flex items-center gap-3", "data-slot": "actions", children: actionsSlot }))] }) }));
};
export default NavbarSimple;
