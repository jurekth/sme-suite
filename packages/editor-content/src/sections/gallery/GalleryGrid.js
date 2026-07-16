import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { SectionImageArray } from '../../rendering/section-fields';
import { SectionSurface, } from '../shared';
export const GalleryGrid = ({ sectionSpacingTop, sectionSpacingBottom, content, imagesSlot, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    return (_jsx(SectionSurface, { ...baseProps, contentWidth: "6xl", contentClassName: "grid grid-cols-3 gap-2 sm:gap-3", className: "overflow-hidden", children: content ? (_jsx(SectionImageArray, { field: "images", items: content.images, aspectRatio: "square", objectFit: "cover", rounded: "none", width: "full" })) : imagesSlot ?? null }));
};
export default GalleryGrid;
