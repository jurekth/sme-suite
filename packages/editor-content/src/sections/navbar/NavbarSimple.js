import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * NavbarSimple - Simple Navigation Bar Section
 *
 * A clean, minimal navbar with logo, navigation links, and optional CTA.
 * Sticky by default with a glass-morphism blur effect.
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
    return (_jsx("header", { className: cn('w-full', sticky && 'sticky top-0 z-50', 
        // Glassmorphism background
        'bg-theme-background/80 backdrop-blur-md backdrop-saturate-150', 
        // Subtle bottom border
        'border-b border-theme-border/50', 
        // Smooth shadow on scroll (CSS only — shadow on the element itself)
        'shadow-sm shadow-black/[0.04]', className), "data-section": "header", "data-variant": "navbar-simple", children: _jsxs("nav", { className: "flex items-center justify-between h-[3.75rem] px-5 lg:px-8 max-w-7xl mx-auto", children: [logoSlot && (_jsx("div", { className: "flex-shrink-0", "data-slot": "logo", children: logoSlot })), linksSlot && (_jsx("div", { className: "hidden md:flex items-center gap-1", "data-slot": "links", children: linksSlot })), actionsSlot && (_jsx("div", { className: "flex items-center gap-2", "data-slot": "actions", children: actionsSlot }))] }) }));
};
export default NavbarSimple;
