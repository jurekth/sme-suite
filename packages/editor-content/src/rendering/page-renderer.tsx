import React, { type ComponentType, type ReactNode } from 'react';

import {
  getAtomEntry,
  type AtomPropsOf,
  type AtomType,
} from '../types/atom';
import {
  getRegistryEntry,
  getSlotDefinitions,
  type SectionPropsOfVariantId,
  type SectionVariantId,
  type SlotDefinition,
} from '../types/section';
import { resolveHeroSectionOwnedPropsForRender } from '../sections/hero/hero-content';
import { resolveGalleryGridOwnedPropsForRender } from '../sections/gallery/gallery-content';
import { resolveGallerySliderOwnedPropsForRender } from '../sections/gallery/gallery-content';
import { resolveMediaImageOwnedPropsForRender } from '../sections/media/media-content';
import { resolveFeaturesCardsOwnedPropsForRender } from '../sections/features/cards-content';
import { resolveTestimonialsGridOwnedPropsForRender } from '../sections/testimonials/testimonials-content';
import {
  isAtomNode,
  isSectionNode,
  type AtomNode,
  type BuilderNode,
  type SectionNode,
} from '../types/nodes';
import {
  SectionInstanceScope,
  type SectionFieldAdapter,
} from './section-fields';
import { getSlotPropName } from './slots';

export interface PageRenderDocument {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

export type AtomNodeOf<TAtomType extends AtomType> =
  Omit<AtomNode<TAtomType>, 'atomType' | 'props'> & {
    atomType: TAtomType;
    props: AtomPropsOf<TAtomType>;
  };

export type AnyAtomNode = {
  [TAtomType in AtomType]: AtomNodeOf<TAtomType>;
}[AtomType];

export type SectionNodeOf<TVariantId extends SectionVariantId> =
  Omit<SectionNode, 'variantId' | 'props'> & {
    variantId: TVariantId;
    props: SectionPropsOfVariantId<TVariantId>;
  };

export type AnySectionNode = {
  [TVariantId in SectionVariantId]: SectionNodeOf<TVariantId>;
}[SectionVariantId];

export type AtomRenderDefault<TAtomType extends AtomType> = (
  propsPatch?: Partial<AtomPropsOf<TAtomType>>,
) => ReactNode;

export interface AtomRenderArgs<TAtomType extends AtomType, TContext> {
  node: AtomNodeOf<TAtomType>;
  context: TContext;
  renderDefault: AtomRenderDefault<TAtomType>;
}

export type AtomRenderComponent<TAtomType extends AtomType, TContext> =
  ComponentType<AtomRenderArgs<TAtomType, TContext>>;

export type AtomRenderers<TContext> = Partial<{
  [TAtomType in AtomType]: AtomRenderComponent<TAtomType, TContext>;
}>;

export interface AtomWrapperProps<TAtomType extends AtomType, TContext>
  extends AtomRenderArgs<TAtomType, TContext> {
  children: ReactNode;
}

export type AtomWrapperComponent<TContext> =
  <TAtomType extends AtomType>(props: AtomWrapperProps<TAtomType, TContext>) => ReactNode;

export type SectionRenderDefault<TVariantId extends SectionVariantId> = (
  propsPatch?: Partial<SectionPropsOfVariantId<TVariantId>> | Record<string, unknown>,
) => ReactNode;

export interface SectionRenderArgs<TVariantId extends SectionVariantId, TContext> {
  node: SectionNodeOf<TVariantId>;
  context: TContext;
  renderDefault: SectionRenderDefault<TVariantId>;
}

export type SectionRenderComponent<TVariantId extends SectionVariantId, TContext> =
  ComponentType<SectionRenderArgs<TVariantId, TContext>>;

export type SectionRenderers<TContext> = Partial<{
  [TVariantId in SectionVariantId]: SectionRenderComponent<TVariantId, TContext>;
}>;

export interface SectionWrapperProps<TVariantId extends SectionVariantId, TContext>
  extends SectionRenderArgs<TVariantId, TContext> {
  children: ReactNode;
  rootIndex?: number;
  totalRootNodes?: number;
}

export type SectionWrapperComponent<TContext> =
  <TVariantId extends SectionVariantId>(
    props: SectionWrapperProps<TVariantId, TContext>,
  ) => ReactNode;

export interface SlotControlProps<TContext> {
  section: SectionNode;
  slotName: string;
  slotDefinition: SlotDefinition | null;
  childCount: number;
  context: TContext;
}

export interface PageRenderAdapter<TContext> {
  atomRenderers?: AtomRenderers<TContext>;
  sectionRenderers?: SectionRenderers<TContext>;
  fieldAdapter?: SectionFieldAdapter<TContext>;
  AtomWrapper?: AtomWrapperComponent<TContext>;
  SectionWrapper?: SectionWrapperComponent<TContext>;
  EmptySlot?: ComponentType<SlotControlProps<TContext>>;
  AppendSlot?: ComponentType<SlotControlProps<TContext>>;
  renderMissingNode?: (nodeId: string) => ReactNode;
  renderUnknownAtom?: (node: AtomNode) => ReactNode;
  renderUnknownSection?: (node: SectionNode) => ReactNode;
}

export function definePageRenderAdapter<TContext>(
  adapter: PageRenderAdapter<TContext>,
): PageRenderAdapter<TContext> {
  return adapter;
}

interface PageNodeTreeProps<TContext> {
  document: PageRenderDocument | null | undefined;
  context: TContext;
  adapter: PageRenderAdapter<TContext>;
}

interface PageRenderNodeProps<TContext> {
  nodeId: string;
  nodes: Record<string, BuilderNode>;
  context: TContext;
  adapter: PageRenderAdapter<TContext>;
  rootIndex?: number;
  totalRootNodes?: number;
}

interface PageRenderSlotProps<TContext> {
  section: SectionNode;
  slotName: string;
  nodes: Record<string, BuilderNode>;
  context: TContext;
  adapter: PageRenderAdapter<TContext>;
}

export function PageNodeTree<TContext>({
  document,
  context,
  adapter,
}: PageNodeTreeProps<TContext>) {
  if (!document || document.rootOrder.length === 0) {
    return null;
  }

  return (
    <>
      {document.rootOrder.map((nodeId, index) => (
        <PageRenderNode
          key={nodeId}
          nodeId={nodeId}
          nodes={document.nodes}
          context={context}
          adapter={adapter}
          rootIndex={index}
          totalRootNodes={document.rootOrder.length}
        />
      ))}
    </>
  );
}

export function PageRenderNode<TContext>({
  nodeId,
  nodes,
  context,
  adapter,
  rootIndex,
  totalRootNodes,
}: PageRenderNodeProps<TContext>) {
  const node = nodes[nodeId];

  if (!node) {
    return <>{adapter.renderMissingNode?.(nodeId) ?? null}</>;
  }

  if (isSectionNode(node)) {
    return (
      <PageRenderSection
        node={node as AnySectionNode}
        nodes={nodes}
        context={context}
        adapter={adapter}
        rootIndex={rootIndex}
        totalRootNodes={totalRootNodes}
      />
    );
  }

  if (isAtomNode(node)) {
    return (
      <PageRenderAtom
        node={node as AnyAtomNode}
        context={context}
        adapter={adapter}
      />
    );
  }

  return null;
}

export function PageRenderAtom<TContext, TAtomType extends AtomType>({
  node,
  context,
  adapter,
}: {
  node: AtomNodeOf<TAtomType>;
  context: TContext;
  adapter: PageRenderAdapter<TContext>;
}) {
  const entry = getAtomEntry(node.atomType);

  if (!entry) {
    return <>{adapter.renderUnknownAtom?.(node) ?? null}</>;
  }

  const AtomComponent = entry.component as ComponentType<AtomPropsOf<TAtomType>>;
  const renderDefault: AtomRenderDefault<TAtomType> = (propsPatch) =>
    React.createElement(AtomComponent, {
      ...entry.defaultProps,
      ...node.props,
      ...(propsPatch ?? {}),
    } as AtomPropsOf<TAtomType>);

  const Renderer = adapter.atomRenderers?.[node.atomType] as
    | AtomRenderComponent<TAtomType, TContext>
    | undefined;
  const rendered = Renderer
    ? <Renderer node={node} context={context} renderDefault={renderDefault} />
    : renderDefault();

  const AtomWrapper = adapter.AtomWrapper;

  if (!AtomWrapper) {
    return <>{rendered}</>;
  }

  return (
    <AtomWrapper node={node} context={context} renderDefault={renderDefault}>
      {rendered}
    </AtomWrapper>
  );
}

export function PageRenderSection<TContext, TVariantId extends SectionVariantId>({
  node,
  nodes,
  context,
  adapter,
  rootIndex,
  totalRootNodes,
}: {
  node: SectionNodeOf<TVariantId>;
  nodes: Record<string, BuilderNode>;
  context: TContext;
  adapter: PageRenderAdapter<TContext>;
  rootIndex?: number;
  totalRootNodes?: number;
}) {
  const entry = getRegistryEntry(node.variantId);

  if (!entry) {
    return <>{adapter.renderUnknownSection?.(node) ?? null}</>;
  }

  const SectionComponent = entry.component as ComponentType<Record<string, unknown>>;
  const sectionOwnedProps = getSectionOwnedRenderProps(node, nodes);
  const slotNames = Array.from(
    new Set([
      ...(entry.slots ?? []).map((slot) => slot.name),
      ...Object.keys(node.slots),
    ]),
  );
  const slotPropEntries: Array<[string, ReactNode]> = [];

  for (const slotName of slotNames) {
    const hasStoredSlot = Object.prototype.hasOwnProperty.call(node.slots, slotName);

    if (!hasStoredSlot && !adapter.EmptySlot) {
      continue;
    }

    slotPropEntries.push([
      getSlotPropName(slotName),
      (
        <PageRenderSlot
          key={slotName}
          section={node}
          slotName={slotName}
          nodes={nodes}
          context={context}
          adapter={adapter}
        />
      ),
    ]);
  }

  const slotProps = Object.fromEntries(slotPropEntries);

  const renderDefault: SectionRenderDefault<TVariantId> = (propsPatch) =>
    React.createElement(SectionComponent, {
      ...(entry.defaultProps as Record<string, unknown>),
      ...(node.props as Record<string, unknown>),
      ...sectionOwnedProps,
      ...(propsPatch ?? {}),
      ...slotProps,
    });

  const Renderer = adapter.sectionRenderers?.[node.variantId] as
    | SectionRenderComponent<TVariantId, TContext>
    | undefined;
  const rendered = Renderer
    ? <Renderer node={node} context={context} renderDefault={renderDefault} />
    : renderDefault();
  const renderedWithFieldScope = (
    <SectionInstanceScope
      sectionId={node.id}
      variantId={node.variantId}
      context={context}
      adapter={adapter.fieldAdapter}
    >
      {rendered}
    </SectionInstanceScope>
  );

  const SectionWrapper = adapter.SectionWrapper;

  if (!SectionWrapper) {
    return <>{renderedWithFieldScope}</>;
  }

  return (
    <SectionWrapper
      node={node}
      context={context}
      renderDefault={renderDefault}
      rootIndex={rootIndex}
      totalRootNodes={totalRootNodes}
    >
      {renderedWithFieldScope}
    </SectionWrapper>
  );
}

function getSectionOwnedRenderProps(
  node: SectionNode,
  nodes: Record<string, BuilderNode>,
): Record<string, unknown> {
  const legacyNodes = nodes as unknown as Record<string, {
    type?: string;
    atomType?: string;
    props?: Record<string, unknown>;
  }>;
  const props = node.props as Record<string, unknown>;
  const args = {
    variantId: node.variantId,
    props,
    slots: node.slots,
    nodes: legacyNodes,
  };

  if (node.variantId.startsWith('hero-')) {
    return resolveHeroSectionOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  if (node.variantId === 'gallery-grid') {
    return resolveGalleryGridOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  if (node.variantId === 'gallery-slider') {
    return resolveGallerySliderOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  if (node.variantId === 'media-image') {
    return resolveMediaImageOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  if (node.variantId === 'features-cards') {
    return resolveFeaturesCardsOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  if (node.variantId === 'testimonials-grid') {
    return resolveTestimonialsGridOwnedPropsForRender(args) as unknown as Record<string, unknown>;
  }

  return {};
}

function PageRenderSlot<TContext>({
  section,
  slotName,
  nodes,
  context,
  adapter,
}: PageRenderSlotProps<TContext>) {
  const childIds = section.slots[slotName] ?? [];
  const slotDefinition =
    getSlotDefinitions(section.variantId).find((slot) => slot.name === slotName) ?? null;

  if (childIds.length === 0) {
    const EmptySlot = adapter.EmptySlot;

    return EmptySlot ? (
      <EmptySlot
        section={section}
        slotName={slotName}
        slotDefinition={slotDefinition}
        childCount={0}
        context={context}
      />
    ) : null;
  }

  const AppendSlot = adapter.AppendSlot;

  return (
    <>
      {childIds.map((childId) => (
        <PageRenderNode
          key={childId}
          nodeId={childId}
          nodes={nodes}
          context={context}
          adapter={adapter}
        />
      ))}
      {AppendSlot ? (
        <AppendSlot
          section={section}
          slotName={slotName}
          slotDefinition={slotDefinition}
          childCount={childIds.length}
          context={context}
        />
      ) : null}
    </>
  );
}
