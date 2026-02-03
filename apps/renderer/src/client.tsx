/**
 * Client-side Hydration Entry Point
 * 
 * This script hydrates the server-rendered HTML with React,
 * enabling interactivity for components like forms, accordions, etc.
 * 
 * The page data is embedded in the HTML as a JSON script tag:
 * <script id="__PAGE_DATA__" type="application/json">...</script>
 */

import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import {
  type BuilderNode,
  type Branding,
  isSectionNode,
  isComponentNode,
  ATOM_REGISTRY,
  SECTION_REGISTRY,
  mapPropsToAtom,
  getSlotPropName,
} from '@sme-suite/editor-content';

type SectionVariantId = keyof typeof SECTION_REGISTRY;

interface PageContent {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

type MediaUrlMap = Record<string, string>;

interface PageData {
  content: PageContent;
  mediaUrls: MediaUrlMap;
  branding?: Branding;
}

/**
 * Renders a single atom/component to React element
 */
function renderAtom(
  node: ReturnType<typeof isComponentNode extends (n: any) => n is infer T ? () => T : never>,
  mediaUrls: MediaUrlMap
): React.ReactElement | null {
  if (!isComponentNode(node)) return null;
  
  const AtomComponent = ATOM_REGISTRY[node.componentType];
  
  if (!AtomComponent) {
    console.warn(`Unknown atom type: ${node.componentType}`);
    return null;
  }
  
  const props = mapPropsToAtom(node.componentType, node.props);
  
  // Resolve image URLs for image components
  if (node.componentType === 'image') {
    const mediaId = node.props.mediaId as string | undefined;
    if (mediaId && mediaUrls[mediaId]) {
      (props as Record<string, unknown>).src = mediaUrls[mediaId];
    }
  }
  
  return React.createElement(AtomComponent as React.ComponentType<Record<string, unknown>>, { ...props, key: node.id });
}

/**
 * Renders all components in a slot to React elements
 */
function renderSlotComponents(
  slotNodeIds: string[],
  nodes: Record<string, BuilderNode>,
  mediaUrls: MediaUrlMap
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  
  for (const nodeId of slotNodeIds) {
    const node = nodes[nodeId];
    if (node && isComponentNode(node)) {
      const rendered = renderAtom(node, mediaUrls);
      if (rendered) {
        elements.push(rendered);
      }
    }
  }
  
  return elements;
}

/**
 * Renders a section with its slot components
 */
function renderSection(
  node: BuilderNode,
  nodes: Record<string, BuilderNode>,
  mediaUrls: MediaUrlMap
): React.ReactElement | null {
  if (!isSectionNode(node)) return null;
  
  const SectionComponent = SECTION_REGISTRY[node.variantId as SectionVariantId];
  
  if (!SectionComponent) {
    console.warn(`Unknown section variant: ${node.variantId}`);
    return null;
  }
  
  const slotProps: Record<string, React.ReactNode> = {};
  
  for (const [slotName, nodeIds] of Object.entries(node.slots)) {
    const slotElements = renderSlotComponents(nodeIds, nodes, mediaUrls);
    if (slotElements.length > 0) {
      const propName = getSlotPropName(slotName);
      slotProps[propName] = React.createElement(React.Fragment, { key: slotName }, ...slotElements);
    }
  }
  
  const props = {
    key: node.id,
    ...node.settings,
    ...slotProps,
  };
  
  return React.createElement(SectionComponent as React.ComponentType<Record<string, unknown>>, props);
}

/**
 * Main page content component
 */
function PageContent({ content, mediaUrls }: { content: PageContent; mediaUrls: MediaUrlMap }) {
  const { rootOrder, nodes } = content;
  
  const sections = rootOrder
    .map((sectionId) => {
      const node = nodes[sectionId];
      if (node && isSectionNode(node)) {
        return renderSection(node, nodes, mediaUrls);
      }
      return null;
    })
    .filter((el): el is React.ReactElement => el !== null);
  
  return React.createElement(React.Fragment, null, ...sections);
}

/**
 * Hydrate the page when DOM is ready
 */
function hydrate() {
  // Get page data from embedded JSON
  const dataScript = document.getElementById('__PAGE_DATA__');
  if (!dataScript) {
    console.error('Page data not found. Hydration skipped.');
    return;
  }
  
  try {
    const pageData: PageData = JSON.parse(dataScript.textContent || '{}');
    
    // Find the hydration root
    const root = document.getElementById('__APP__');
    if (!root) {
      console.error('Hydration root #__APP__ not found.');
      return;
    }
    
    // Hydrate the React tree
    hydrateRoot(
      root,
      React.createElement(PageContent, {
        content: pageData.content,
        mediaUrls: pageData.mediaUrls || {},
      })
    );
    
    console.log('Hydration complete');
  } catch (error) {
    console.error('Hydration failed:', error);
  }
}

// Run hydration when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', hydrate);
} else {
  hydrate();
}
