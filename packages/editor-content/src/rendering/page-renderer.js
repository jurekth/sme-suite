import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, {} from 'react';
import { getAtomEntry, } from '../types/atom';
import { getRegistryEntry, getSlotDefinitions, } from '../types/section';
import { resolveHeroSectionOwnedPropsForRender } from '../sections/hero/hero-content';
import { resolveGalleryGridOwnedPropsForRender } from '../sections/gallery/gallery-content';
import { resolveGallerySliderOwnedPropsForRender } from '../sections/gallery/gallery-content';
import { resolveMediaImageOwnedPropsForRender } from '../sections/media/media-content';
import { resolveFeaturesCardsOwnedPropsForRender } from '../sections/features/cards-content';
import { resolveTestimonialsGridOwnedPropsForRender } from '../sections/testimonials/testimonials-content';
import { isAtomNode, isSectionNode, } from '../types/nodes';
import { SectionInstanceScope, } from './section-fields';
import { getSlotPropName } from './slots';
export function definePageRenderAdapter(adapter) {
    return adapter;
}
export function PageNodeTree({ document, context, adapter, }) {
    if (!document || document.rootOrder.length === 0) {
        return null;
    }
    return (_jsx(_Fragment, { children: document.rootOrder.map((nodeId, index) => (_jsx(PageRenderNode, { nodeId: nodeId, nodes: document.nodes, context: context, adapter: adapter, rootIndex: index, totalRootNodes: document.rootOrder.length }, nodeId))) }));
}
export function PageRenderNode({ nodeId, nodes, context, adapter, rootIndex, totalRootNodes, }) {
    const node = nodes[nodeId];
    if (!node) {
        return _jsx(_Fragment, { children: adapter.renderMissingNode?.(nodeId) ?? null });
    }
    if (isSectionNode(node)) {
        return (_jsx(PageRenderSection, { node: node, nodes: nodes, context: context, adapter: adapter, rootIndex: rootIndex, totalRootNodes: totalRootNodes }));
    }
    if (isAtomNode(node)) {
        return (_jsx(PageRenderAtom, { node: node, context: context, adapter: adapter }));
    }
    return null;
}
export function PageRenderAtom({ node, context, adapter, }) {
    const entry = getAtomEntry(node.atomType);
    if (!entry) {
        return _jsx(_Fragment, { children: adapter.renderUnknownAtom?.(node) ?? null });
    }
    const AtomComponent = entry.component;
    const renderDefault = (propsPatch) => React.createElement(AtomComponent, {
        ...entry.defaultProps,
        ...node.props,
        ...(propsPatch ?? {}),
    });
    const Renderer = adapter.atomRenderers?.[node.atomType];
    const rendered = Renderer
        ? _jsx(Renderer, { node: node, context: context, renderDefault: renderDefault })
        : renderDefault();
    const AtomWrapper = adapter.AtomWrapper;
    if (!AtomWrapper) {
        return _jsx(_Fragment, { children: rendered });
    }
    return (_jsx(AtomWrapper, { node: node, context: context, renderDefault: renderDefault, children: rendered }));
}
export function PageRenderSection({ node, nodes, context, adapter, rootIndex, totalRootNodes, }) {
    const entry = getRegistryEntry(node.variantId);
    if (!entry) {
        return _jsx(_Fragment, { children: adapter.renderUnknownSection?.(node) ?? null });
    }
    const SectionComponent = entry.component;
    const sectionOwnedProps = getSectionOwnedRenderProps(node, nodes);
    const slotNames = Array.from(new Set([
        ...(entry.slots ?? []).map((slot) => slot.name),
        ...Object.keys(node.slots),
    ]));
    const slotPropEntries = [];
    for (const slotName of slotNames) {
        const hasStoredSlot = Object.prototype.hasOwnProperty.call(node.slots, slotName);
        if (!hasStoredSlot && !adapter.EmptySlot) {
            continue;
        }
        slotPropEntries.push([
            getSlotPropName(slotName),
            (_jsx(PageRenderSlot, { section: node, slotName: slotName, nodes: nodes, context: context, adapter: adapter }, slotName)),
        ]);
    }
    const slotProps = Object.fromEntries(slotPropEntries);
    const renderDefault = (propsPatch) => React.createElement(SectionComponent, {
        ...entry.defaultProps,
        ...node.props,
        ...sectionOwnedProps,
        ...(propsPatch ?? {}),
        ...slotProps,
    });
    const Renderer = adapter.sectionRenderers?.[node.variantId];
    const rendered = Renderer
        ? _jsx(Renderer, { node: node, context: context, renderDefault: renderDefault })
        : renderDefault();
    const renderedWithFieldScope = (_jsx(SectionInstanceScope, { sectionId: node.id, variantId: node.variantId, context: context, adapter: adapter.fieldAdapter, children: rendered }));
    const SectionWrapper = adapter.SectionWrapper;
    if (!SectionWrapper) {
        return _jsx(_Fragment, { children: renderedWithFieldScope });
    }
    return (_jsx(SectionWrapper, { node: node, context: context, renderDefault: renderDefault, rootIndex: rootIndex, totalRootNodes: totalRootNodes, children: renderedWithFieldScope }));
}
function getSectionOwnedRenderProps(node, nodes) {
    const legacyNodes = nodes;
    const props = node.props;
    const args = {
        variantId: node.variantId,
        props,
        slots: node.slots,
        nodes: legacyNodes,
    };
    if (node.variantId.startsWith('hero-')) {
        return resolveHeroSectionOwnedPropsForRender(args);
    }
    if (node.variantId === 'gallery-grid') {
        return resolveGalleryGridOwnedPropsForRender(args);
    }
    if (node.variantId === 'gallery-slider') {
        return resolveGallerySliderOwnedPropsForRender(args);
    }
    if (node.variantId === 'media-image') {
        return resolveMediaImageOwnedPropsForRender(args);
    }
    if (node.variantId === 'features-cards') {
        return resolveFeaturesCardsOwnedPropsForRender(args);
    }
    if (node.variantId === 'testimonials-grid') {
        return resolveTestimonialsGridOwnedPropsForRender(args);
    }
    return {};
}
function PageRenderSlot({ section, slotName, nodes, context, adapter, }) {
    const childIds = section.slots[slotName] ?? [];
    const slotDefinition = getSlotDefinitions(section.variantId).find((slot) => slot.name === slotName) ?? null;
    if (childIds.length === 0) {
        const EmptySlot = adapter.EmptySlot;
        return EmptySlot ? (_jsx(EmptySlot, { section: section, slotName: slotName, slotDefinition: slotDefinition, childCount: 0, context: context })) : null;
    }
    const AppendSlot = adapter.AppendSlot;
    return (_jsxs(_Fragment, { children: [childIds.map((childId) => (_jsx(PageRenderNode, { nodeId: childId, nodes: nodes, context: context, adapter: adapter }, childId))), AppendSlot ? (_jsx(AppendSlot, { section: section, slotName: slotName, slotDefinition: slotDefinition, childCount: childIds.length, context: context })) : null] }));
}
