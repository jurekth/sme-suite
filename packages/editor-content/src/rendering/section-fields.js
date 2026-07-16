import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from 'react';
import { ImageAtom } from '../atoms/ImageAtom';
import { TextAtom } from '../atoms/TextAtom';
const SectionFieldScopeContext = createContext(null);
export function getSectionImageObjectPosition(focalPoint) {
    if (!focalPoint) {
        return undefined;
    }
    const x = Math.max(0, Math.min(1, focalPoint.x));
    const y = Math.max(0, Math.min(1, focalPoint.y));
    return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}
export function SectionInstanceScope({ sectionId, variantId, context, adapter, children, }) {
    return (_jsx(SectionFieldScopeContext.Provider, { value: {
            sectionId,
            variantId,
            context,
            adapter: adapter,
        }, children: children }));
}
function useSectionFieldScope() {
    return useContext(SectionFieldScopeContext);
}
export function SectionText({ field, value, placeholder, ...textProps }) {
    const scope = useSectionFieldScope();
    const resolvedTextProps = {
        ...textProps,
        content: value,
    };
    const rendered = scope?.adapter?.text?.({
        sectionId: scope.sectionId,
        variantId: scope.variantId,
        context: scope.context,
        field,
        value,
        textProps: resolvedTextProps,
        placeholder,
    });
    if (rendered !== undefined) {
        return _jsx(_Fragment, { children: rendered });
    }
    return _jsx(TextAtom, { ...resolvedTextProps });
}
export function SectionImage({ field, value, ...imageProps }) {
    const scope = useSectionFieldScope();
    const rendered = scope?.adapter?.image?.({
        sectionId: scope.sectionId,
        variantId: scope.variantId,
        context: scope.context,
        field,
        value,
        imageProps,
    });
    if (rendered !== undefined) {
        return _jsx(_Fragment, { children: rendered });
    }
    return (_jsx(ImageAtom, { ...imageProps, mediaId: value?.mediaId, mediaUrl: value?.mediaUrl, alt: value?.alt ?? '', caption: value?.caption, objectFit: value?.fit ?? imageProps.objectFit, objectPosition: getSectionImageObjectPosition(value?.focalPoint) }));
}
export function SectionImageArray({ field, items, ...imageProps }) {
    const scope = useSectionFieldScope();
    if (items.length === 0) {
        return null;
    }
    const rendered = scope?.adapter?.imageArray?.({
        sectionId: scope.sectionId,
        variantId: scope.variantId,
        context: scope.context,
        field,
        items,
        imageProps,
    });
    if (rendered !== undefined) {
        return _jsx(_Fragment, { children: rendered });
    }
    const basePath = typeof field === 'string' ? [field] : [...field];
    return (_jsx(_Fragment, { children: items.map((item) => (_jsx(SectionImage, { field: [...basePath, item.id], value: item, ...imageProps }, item.id))) }));
}
