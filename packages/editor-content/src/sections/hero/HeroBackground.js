import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * HeroBackground - Full-Screen Background Image Hero Section
 *
 * A dramatic hero section with a full-size background image and
 * centered content overlay. Perfect for impactful landing pages.
 *
 * Layout:
 * ┌─────────────────────────────────────────┐
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓[Eyebrow]▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓Main Headline▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓Supporting description text▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓[Button 1]  [Button 2]▓▓▓▓▓▓▓▓▓▓▓▓│
 * │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
 * └─────────────────────────────────────────┘
 *
 * Features:
 * - Full viewport height background image
 * - Gradient overlay for text readability
 * - Centered content with max-width constraint
 * - Customizable overlay opacity
 */
import React from 'react';
import { cn } from '../../utils/cn';
export const HeroBackground = ({ bodySlot, actionsSlot, backgroundImage, overlayOpacity = 50, overlayColor = 'dark', alignment = 'center', minHeight = 'screen', className, }) => {
    // Calculate min-height based on prop
    const heightClasses = {
        screen: 'min-h-screen',
        large: 'min-h-[85vh]',
        medium: 'min-h-[65vh]',
    };
    // Overlay gradient based on color variant
    const overlayGradients = {
        dark: 'from-black/80 via-black/50 to-black/80',
        light: 'from-white/80 via-white/50 to-white/80',
        primary: 'from-theme-primary/80 via-theme-primary/50 to-theme-primary/80',
    };
    // Text color based on overlay
    const textColorClass = overlayColor === 'light' ? 'text-theme-foreground' : 'text-white';
    // Alignment classes
    const alignmentClasses = {
        left: 'items-start text-left',
        center: 'items-center text-center',
        right: 'items-end text-right',
    };
    return (_jsxs("section", { className: cn(
        // Layout
        'relative flex flex-col justify-center w-full', heightClasses[minHeight], 
        // Padding
        'py-20 lg:py-32 px-6 lg:px-8', 
        // Background handling
        'bg-cover bg-center bg-no-repeat', 
        // Fallback background color
        'bg-theme-foreground', className), style: backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined, "data-section": "hero", "data-variant": "background", children: [backgroundImage && (_jsx("div", { className: cn('absolute inset-0 bg-gradient-to-b', overlayGradients[overlayColor]), style: { opacity: overlayOpacity / 100 } })), _jsxs("div", { className: cn('relative z-10 flex flex-col gap-8 max-w-4xl mx-auto w-full', alignmentClasses[alignment]), children: [bodySlot && (_jsx("div", { className: cn('flex flex-col gap-6', textColorClass, alignment === 'center' && 'items-center', alignment === 'right' && 'items-end'), "data-slot": "body", children: bodySlot })), actionsSlot && (_jsx("div", { className: cn('flex flex-wrap gap-4 pt-2', alignment === 'center' && 'justify-center', alignment === 'right' && 'justify-end'), "data-slot": "actions", children: actionsSlot }))] })] }));
};
export default HeroBackground;
