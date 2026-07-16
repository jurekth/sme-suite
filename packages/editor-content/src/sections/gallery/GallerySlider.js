import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { SectionImageArray } from '../../rendering/section-fields';
import { SectionSurface, } from '../shared';
export const GallerySlider = ({ sectionSpacingTop, sectionSpacingBottom, content, imagesSlot, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    return (_jsx(SectionSurface, { ...baseProps, contentWidth: "none", horizontalPadding: false, className: "overflow-hidden", children: _jsx("div", { className: [
                'flex w-full gap-1.5 overflow-x-auto px-1 py-1',
                '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                '[&>[data-atom=image]]:w-[220px] [&>[data-atom=image]]:shrink-0',
                '[&>[data-node-type=atom]]:w-[220px] [&>[data-node-type=atom]]:shrink-0',
                'sm:[&>[data-atom=image]]:w-[260px] sm:[&>[data-node-type=atom]]:w-[260px]',
                '[&_[data-atom=image]]:w-full',
            ].join(' '), children: content ? (_jsx(SectionImageArray, { field: "images", items: content.images, aspectRatio: "4/3", objectFit: "cover", rounded: "none", width: "full" })) : imagesSlot ?? null }) }));
};
export default GallerySlider;
