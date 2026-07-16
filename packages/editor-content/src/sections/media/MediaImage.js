import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { SectionImage } from '../../rendering/section-fields';
import { SectionSurface, } from '../shared';
export const MediaImage = ({ sectionSpacingTop, sectionSpacingBottom, content, mediaSlot, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    return (_jsx(SectionSurface, { ...baseProps, contentWidth: "7xl", className: "overflow-hidden", children: content ? (_jsx(SectionImage, { field: "media", value: content.media, aspectRatio: "16/9", objectFit: "cover", rounded: "none", width: "full" })) : mediaSlot ?? null }));
};
export default MediaImage;
