import React from 'react';
import { cn } from '../../utils/cn';
import { getSectionAxisSpacingStyle, } from './section-spacing';
export const SECTION_CONTENT_WIDTHS = {
    none: '',
    full: 'max-w-none',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
};
export const SectionSurface = ({ as = 'section', contentAs = 'div', contentWidth = '7xl', contentClassName, contentProps, fullHeight, backgroundImage, backgroundImageOverlay, sectionSpacingTop, sectionSpacingBottom, horizontalPadding = true, className, style, children, ...props }) => {
    const backgroundStyle = backgroundImage
        ? {
            backgroundImage: backgroundImageOverlay
                ? `${backgroundImageOverlay}, url(${backgroundImage})`
                : `url(${backgroundImage})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
        }
        : undefined;
    const root = React.createElement(as, {
        ...props,
        className: cn('relative isolate w-full', horizontalPadding && 'px-6 lg:px-8', fullHeight && 'min-h-screen', className),
        style: {
            ...getSectionAxisSpacingStyle(sectionSpacingTop, sectionSpacingBottom),
            ...backgroundStyle,
            ...style,
        },
    }, contentWidth === 'none'
        ? children
        : React.createElement(contentAs, {
            ...contentProps,
            className: cn('mx-auto w-full', SECTION_CONTENT_WIDTHS[contentWidth], contentClassName, contentProps?.className),
        }, children));
    return root;
};
export default SectionSurface;
