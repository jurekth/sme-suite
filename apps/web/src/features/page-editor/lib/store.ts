/**
 * Page Editor - Zustand Store
 * 
 * Architecture: Normalized State + Immer + Zundo
 * - Immer: Enables mutable-style updates that produce immutable state
 * - Zundo: Provides undo/redo temporal history
 * - Flat storage: O(1) node lookups via Record<id, Node>
 */

import { create, useStore } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { temporal, type TemporalState } from 'zundo';
import {
  type BuilderState,
  type BuilderNode,
  type ContainerNode,
  type SectionNode,
  type ComponentNode,
  type SlotItemNode,
  type Branding,
  type SectionSettings,
  type ComponentProps,
  type MoveNodePayload,
  isContainerNode,
  isComponentNode,
  isSectionNode,
  isSlotItemNode,
} from './types';
import {
  createDefaultComponents,
  createStructuredSlotTemplateNodes,
  createStructuredItemFromTemplate,
  getStructuredSlotDefinition,
  getVariantById,
} from './section-catalog';

function cloneSlots(slots: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(slots).map(([slotName, childIds]) => [slotName, [...childIds]])
  );
}

// =============================================================================
// 1. ACTION TYPES
// =============================================================================

interface BuilderActions {
  // --- Selection ---
  selectNode: (nodeId: string | null) => void;
  setHoveredNode: (nodeId: string | null) => void;

  // --- Content Updates ---
  /**
   * Generic update for node settings (sections) or props (components).
   * Highly optimized for inline editing.
   * 
   * @param nodeId - ID of the node to update
   * @param data - Partial settings/props to merge
   */
  updateSettings: (nodeId: string, data: Partial<SectionSettings> | Partial<ComponentProps>) => void;

  // --- Section Variant Swapping ---
  /**
   * Swaps a section's visual variant while preserving content and slots.
   * 
   * CRUCIAL LOGIC:
   * 1. Only changes the `variantId` field
   * 2. Preserves ALL content fields (even hidden ones for future swaps)
   * 3. Preserves ALL slot children (drop zones and their contents)
   * 
   * This enables users to switch from "Hero A" to "Hero B" without
   * losing their text, images, or the buttons they've added.
   * 
   * @param sectionId - ID of the section to update
   * @param newVariantId - New variant identifier to apply
   */
  swapSectionVariant: (sectionId: string, newVariantId: string) => void;

  // --- Node Movement (Drag & Drop) ---
  /**
   * Moves a node from one parent's slot to another (or reorders within same slot).
   * 
   * FLAT STATE LOGIC:
   * 1. Find the source parent and slot containing the node
   * 2. Remove the nodeId from the source slot array
   * 3. Insert the nodeId into the target slot array at the specified index
   * 4. Update the node's parentId and slotName references
   * 
   * @param payload - Movement specification
   */
  moveNode: (payload: MoveNodePayload) => void;

  // --- Node CRUD ---
  addNode: (parentId: string, slotName: string, node: BuilderNode, index?: number) => void;
  removeNode: (nodeId: string) => void;
  addStructuredSlotItem: (sectionId: string, slotName: string, index?: number) => void;
  syncStructuredSlot: (sectionId: string, slotName: string) => void;

  // --- Bulk Operations ---
  setPage: (nodes: Record<string, BuilderNode>, rootOrder: string[]) => void;
  setBranding: (branding: Partial<Branding>) => void;
  resetToDefault: () => void;

  // --- Root Order ---
  reorderRootSections: (newOrder: string[]) => void;

  // --- Section Duplication ---
  /**
   * Creates a deep copy of a section including all its child nodes.
   * The duplicated section is inserted immediately after the original.
   * 
   * @param sectionId - ID of the section to duplicate
   */
  duplicateSection: (sectionId: string) => void;

  // --- Section Reset ---
  /**
   * Resets a section to its default content and settings.
   * Uses the section's variantId to determine defaults.
   * 
   * @param sectionId - ID of the section to reset
   */
  resetSection: (sectionId: string) => void;
}

// =============================================================================
// 2. INITIAL STATE
// =============================================================================

const defaultBranding: Branding = {
  colors: {
    primary: '#3b82f6',
    secondary: '#64748b',
    accent: '#f59e0b',
    background: '#ffffff',
    foreground: '#0f172a',
  },
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
    baseSize: 16,
    typeScale: 'classic',
  },
  borderRadius: '0.5rem',
  buttonStyle: 'gradient',
  spacing: {
    containerPadding: '2rem',
    sectionGap: '4rem',
  },
};

/**
 * Mock initial state with a sample hero section and components.
 * Demonstrates the normalized flat structure with slot-based content.
 * 
 * Slot names:
 * - body: Text content (headings, paragraphs)
 * - actions: Call-to-action buttons
 * - media: Optional image/icon content
 */
const createMockInitialState = (): BuilderState => {
  const heroSectionId = 'section-hero-1';
  const textSubtitleId = 'text-subtitle-1';
  const textTitleId = 'text-title-1';
  const textDescId = 'text-desc-1';
  const buttonPrimaryId = 'btn-cta-1';
  const buttonSecondaryId = 'btn-cta-2';

  return {
    branding: defaultBranding,
    page: {
      rootOrder: [heroSectionId],
      selectedNodeId: null,
      hoveredNodeId: null,
      nodes: {
        // Root section - using 'hero-centered' which maps to HeroCentered component
        [heroSectionId]: {
          id: heroSectionId,
          type: 'SECTION',
          parentId: null,
          slotName: null,
          sectionType: 'hero',
          variantId: 'hero-centered',
          settings: {
            alignment: 'center',
          },
          slots: {
            body: [textSubtitleId, textTitleId, textDescId],
            actions: [buttonPrimaryId, buttonSecondaryId],
            media: [],
          },
        } satisfies SectionNode,

        // Subtitle text component
        [textSubtitleId]: {
          id: textSubtitleId,
          type: 'COMPONENT',
          parentId: heroSectionId,
          slotName: 'body',
          componentType: 'text',
          props: {
            content: 'No coding required',
            as: 'eyebrow',
            size: 'SM',
          },
        } satisfies ComponentNode,

        // Title text component
        [textTitleId]: {
          id: textTitleId,
          type: 'COMPONENT',
          parentId: heroSectionId,
          slotName: 'body',
          componentType: 'text',
          props: {
            content: 'Build Your Website',
            as: 'heading',
            size: '2XL',
          },
        } satisfies ComponentNode,

        // Description text component
        [textDescId]: {
          id: textDescId,
          type: 'COMPONENT',
          parentId: heroSectionId,
          slotName: 'body',
          componentType: 'text',
          props: {
            content: 'The easiest way to build a professional website for your small business. Get started in minutes.',
            as: 'paragraph',
            size: 'LG',
          },
        } satisfies ComponentNode,

        // Primary CTA Button component
        [buttonPrimaryId]: {
          id: buttonPrimaryId,
          type: 'COMPONENT',
          parentId: heroSectionId,
          slotName: 'actions',
          componentType: 'button',
          props: {
            label: 'Get Started',
            variant: 'primary',
            size: 'lg',
          },
        } satisfies ComponentNode,

        // Secondary Button component
        [buttonSecondaryId]: {
          id: buttonSecondaryId,
          type: 'COMPONENT',
          parentId: heroSectionId,
          slotName: 'actions',
          componentType: 'button',
          props: {
            label: 'Learn More',
            variant: 'outline',
            size: 'lg',
          },
        } satisfies ComponentNode,
      },
    },
  };
};

// =============================================================================
// 3. HELPER FUNCTIONS
// =============================================================================

/**
 * Finds the parent section and slot name for a given node.
 * Used during move operations to locate the source position.
 */
function findNodeLocation(
  nodes: Record<string, BuilderNode>,
  nodeId: string
): { parentId: string; slotName: string } | null {
  const node = nodes[nodeId];
  if (!node || !node.parentId || !node.slotName) return null;
  return { parentId: node.parentId, slotName: node.slotName };
}

function getContainerNode(
  nodes: Record<string, BuilderNode>,
  nodeId: string
): ContainerNode | null {
  const node = nodes[nodeId];
  return node && isContainerNode(node) ? node : null;
}

/**
 * Recursively collects all descendant node IDs for deletion.
 */
function collectDescendantIds(
  nodes: Record<string, BuilderNode>,
  nodeId: string
): string[] {
  const node = nodes[nodeId];
  if (!node) return [];

  const ids: string[] = [nodeId];

  if (isContainerNode(node)) {
    // Collect all children from all slots
    for (const slotChildren of Object.values(node.slots)) {
      for (const childId of slotChildren) {
        ids.push(...collectDescendantIds(nodes, childId));
      }
    }
  }

  return ids;
}

function syncStructuredSlotItems(
  nodes: Record<string, BuilderNode>,
  section: SectionNode,
  slotName: string
) {
  const structuredState = section.structuredSlots?.[slotName];
  if (!structuredState) {
    return;
  }

  const templateNode = nodes[structuredState.templateItemId];
  if (!templateNode || !isSlotItemNode(templateNode)) {
    return;
  }

  const templateChildren = (templateNode.slots.content ?? [])
    .map((childId) => nodes[childId])
    .filter((node): node is ComponentNode => Boolean(node) && isComponentNode(node));

  for (const itemId of section.slots[slotName] ?? []) {
    const itemNode = nodes[itemId];
    if (!itemNode || !isSlotItemNode(itemNode)) {
      continue;
    }

    const existingChildren = (itemNode.slots.content ?? [])
      .map((childId) => nodes[childId])
      .filter((node): node is ComponentNode => Boolean(node) && isComponentNode(node));
    const existingByKey = new Map(
      existingChildren
        .filter((child) => child.templateKey)
        .map((child) => [child.templateKey as string, child])
    );
    const nextContentIds: string[] = [];
    const retainedIds = new Set<string>();

    for (const templateChild of templateChildren) {
      const templateKey = templateChild.templateKey;
      const existingChild = templateKey ? existingByKey.get(templateKey) : undefined;

      if (
        existingChild &&
        existingChild.componentType === templateChild.componentType
      ) {
        existingChild.parentId = itemNode.id;
        existingChild.slotName = 'content';
        nextContentIds.push(existingChild.id);
        retainedIds.add(existingChild.id);
        continue;
      }

      const newChildId = `${templateChild.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      nodes[newChildId] = {
        id: newChildId,
        type: 'COMPONENT',
        parentId: itemNode.id,
        slotName: 'content',
        templateKey: templateKey ?? null,
        componentType: templateChild.componentType,
        props: { ...templateChild.props },
      } satisfies ComponentNode;
      nextContentIds.push(newChildId);
      retainedIds.add(newChildId);
    }

    for (const existingChild of existingChildren) {
      if (!retainedIds.has(existingChild.id)) {
        delete nodes[existingChild.id];
      }
    }

    itemNode.slots = {
      content: nextContentIds,
    };
  }
}

function ensureStructuredSlotState(
  nodes: Record<string, BuilderNode>,
  section: SectionNode,
  slotName: string
) {
  const existingState = section.structuredSlots?.[slotName];
  const existingTemplate = existingState ? nodes[existingState.templateItemId] : null;
  if (existingState && existingTemplate && isSlotItemNode(existingTemplate)) {
    return existingState;
  }

  const definition = getStructuredSlotDefinition(section.variantId, slotName);
  if (!definition) {
    return null;
  }

  const templateNodes = createStructuredSlotTemplateNodes(
    section.id,
    definition.itemType,
    definition.template
  );
  nodes[templateNodes.itemNode.id] = templateNodes.itemNode;
  for (const childNode of templateNodes.childNodes) {
    nodes[childNode.id] = childNode;
  }

  section.structuredSlots = {
    ...(section.structuredSlots ?? {}),
    [slotName]: {
      templateItemId: templateNodes.itemNode.id,
      itemType: definition.itemType,
    },
  };

  return section.structuredSlots[slotName];
}

// =============================================================================
// 4. STORE CREATION
// =============================================================================

type BuilderStore = BuilderState & BuilderActions;

export const useBuilderStore = create<BuilderStore>()(
  temporal(
    immer((set, get) => ({
      // --- Initial State ---
      ...createMockInitialState(),

      // =========================================================================
      // SELECTION ACTIONS
      // =========================================================================

      selectNode: (nodeId) =>
        set((state) => {
          state.page.selectedNodeId = nodeId;
        }),

      setHoveredNode: (nodeId) =>
        set((state) => {
          state.page.hoveredNodeId = nodeId;
        }),

      // =========================================================================
      // UPDATE SETTINGS/PROPS ACTION
      // =========================================================================

      updateSettings: (nodeId, data) =>
        set((state) => {
          const node = state.page.nodes[nodeId];
          if (!node) {
            console.warn(`[updateSettings] Node not found: ${nodeId}`);
            return;
          }

          /**
           * LOGIC:
           * - For SECTION nodes: merge into `settings` object
           * - For COMPONENT nodes: merge into `props` object
           * 
           * We use Object.assign for shallow merge, preserving other fields.
           * Immer handles the immutability under the hood.
           */
          if (isSectionNode(node)) {
            Object.assign(node.settings, data);
          } else if (isComponentNode(node)) {
            Object.assign(node.props, data);
          }
        }),

      // =========================================================================
      // SWAP SECTION VARIANT ACTION
      // =========================================================================

      swapSectionVariant: (sectionId, newVariantId) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          // Validate node exists and is a section
          if (!node) {
            console.warn(`[swapSectionVariant] Node not found: ${sectionId}`);
            return;
          }

          if (!isSectionNode(node)) {
            console.warn(`[swapSectionVariant] Node is not a section: ${sectionId}`);
            return;
          }

          /**
           * CRUCIAL NON-DESTRUCTIVE LOGIC:
           * 
           * 1. We ONLY change the `variantId` field
           * 2. The `content` object is PRESERVED completely
           *    - Even fields not used by the new variant stay in storage
           *    - If user swaps back, their data reappears
           * 3. The `slots` object is PRESERVED completely
           *    - All child components remain in their slots
           *    - New variant may display slots differently or hide some
           *    - But the data stays intact for potential swap-back
           * 
           * This is the key UX feature: users can experiment with
           * different looks without losing their work.
           */
          node.variantId = newVariantId;

          // Optional: You could add variant migration logic here
          // For example, if new variant has additional required fields,
          // you could set sensible defaults:
          // 
          // const variantDef = getVariantDefinition(newVariantId);
          // if (variantDef.requiredFields) {
          //   for (const field of variantDef.requiredFields) {
          //     if (node.content[field] === undefined) {
          //       node.content[field] = variantDef.defaults[field];
          //     }
          //   }
          // }
        }),

      // =========================================================================
      // MOVE NODE ACTION (Drag & Drop)
      // =========================================================================

      moveNode: (payload) =>
        set((state) => {
          const { nodeId, targetParentId, targetSlotName, targetIndex } = payload;
          const node = state.page.nodes[nodeId];

          // Validate the node being moved exists
          if (!node) {
            console.warn(`[moveNode] Node not found: ${nodeId}`);
            return;
          }

          // Validate target parent exists and is a section
          const targetParent = getContainerNode(state.page.nodes, targetParentId);
          if (!targetParent) {
            console.warn(`[moveNode] Invalid target parent: ${targetParentId}`);
            return;
          }

          /**
           * FLAT STATE DRAG & DROP LOGIC:
           * 
           * Step 1: Remove from source location
           * Step 2: Insert into target location
           * Step 3: Update node's parent/slot references
           */

          // --- Step 1: Remove from source ---
          const sourceLocation = findNodeLocation(state.page.nodes, nodeId);
          if (sourceLocation) {
            const sourceParent = getContainerNode(state.page.nodes, sourceLocation.parentId);
            if (sourceParent) {
              const sourceSlot = sourceParent.slots[sourceLocation.slotName];
              if (sourceSlot) {
                // Remove the nodeId from the source slot array
                const sourceIndex = sourceSlot.indexOf(nodeId);
                if (sourceIndex !== -1) {
                  sourceSlot.splice(sourceIndex, 1);
                }
              }
            }
          }

          // --- Step 2: Insert into target ---
          // Ensure the target slot exists
          if (!targetParent.slots[targetSlotName]) {
            targetParent.slots[targetSlotName] = [];
          }

          const targetSlot = targetParent.slots[targetSlotName];
          
          // Clamp the index to valid bounds
          const insertIndex = Math.max(0, Math.min(targetIndex, targetSlot.length));
          
          // Insert at the specified index
          targetSlot.splice(insertIndex, 0, nodeId);

          // --- Step 3: Update node references ---
          node.parentId = targetParentId;
          node.slotName = targetSlotName;
        }),

      // =========================================================================
      // ADD NODE ACTION
      // =========================================================================

      addNode: (parentId, slotName, node, index) =>
        set((state) => {
          const parent = getContainerNode(state.page.nodes, parentId);

          // Validate parent exists and is a container
          if (!parent) {
            console.warn(`[addNode] Invalid parent: ${parentId}`);
            return;
          }

          // Set parent references on the new node
          node.parentId = parentId;
          node.slotName = slotName;

          // Add to nodes lookup
          state.page.nodes[node.id] = node;

          // Ensure slot exists
          if (!parent.slots[slotName]) {
            parent.slots[slotName] = [];
          }

          // Add to slot at specified index or end
          const slot = parent.slots[slotName];
          if (index !== undefined && index >= 0 && index <= slot.length) {
            slot.splice(index, 0, node.id);
          } else {
            slot.push(node.id);
          }
        }),

      // =========================================================================
      // REMOVE NODE ACTION
      // =========================================================================

      removeNode: (nodeId) =>
        set((state) => {
          const node = state.page.nodes[nodeId];
          if (!node) {
            console.warn(`[removeNode] Node not found: ${nodeId}`);
            return;
          }

          // Collect all descendant IDs for recursive deletion
          const idsToDelete = collectDescendantIds(state.page.nodes, nodeId);

          // Remove from parent's slot
          if (node.parentId && node.slotName) {
            const parent = getContainerNode(state.page.nodes, node.parentId);
            if (parent) {
              const slot = parent.slots[node.slotName];
              if (slot) {
                const index = slot.indexOf(nodeId);
                if (index !== -1) {
                  slot.splice(index, 1);
                }
              }
            }
          }

          // Remove from rootOrder if it's a root section
          if (!node.parentId) {
            const rootIndex = state.page.rootOrder.indexOf(nodeId);
            if (rootIndex !== -1) {
              state.page.rootOrder.splice(rootIndex, 1);
            }
          }

          // Delete all collected nodes
          for (const id of idsToDelete) {
            delete state.page.nodes[id];
          }

          // Clear selection if deleted node was selected
          if (state.page.selectedNodeId && idsToDelete.includes(state.page.selectedNodeId)) {
            state.page.selectedNodeId = null;
          }
        }),

      addStructuredSlotItem: (sectionId, slotName, index) =>
        set((state) => {
          const node = state.page.nodes[sectionId];
          if (!node || !isSectionNode(node)) {
            console.warn(`[addStructuredSlotItem] Invalid section: ${sectionId}`);
            return;
          }

          const structuredState = ensureStructuredSlotState(state.page.nodes, node, slotName);
          const templateNode = structuredState
            ? state.page.nodes[structuredState.templateItemId]
            : null;

          if (!structuredState || !templateNode || !isSlotItemNode(templateNode)) {
            console.warn(`[addStructuredSlotItem] Missing structured slot template: ${sectionId}:${slotName}`);
            return;
          }

          const itemNodes = createStructuredItemFromTemplate(
            sectionId,
            slotName,
            structuredState.itemType,
            templateNode,
            state.page.nodes
          );

          for (const itemNode of itemNodes) {
            state.page.nodes[itemNode.id] = itemNode;
          }

          const itemId = itemNodes[0]?.id;
          if (!itemId) return;

          const slot = node.slots[slotName] ?? [];
          const insertIndex =
            index !== undefined
              ? Math.max(0, Math.min(index, slot.length))
              : slot.length;
          slot.splice(insertIndex, 0, itemId);
          node.slots[slotName] = slot;
        }),

      syncStructuredSlot: (sectionId, slotName) =>
        set((state) => {
          const node = state.page.nodes[sectionId];
          if (!node || !isSectionNode(node)) {
            console.warn(`[syncStructuredSlot] Invalid section: ${sectionId}`);
            return;
          }

          ensureStructuredSlotState(state.page.nodes, node, slotName);
          syncStructuredSlotItems(state.page.nodes, node, slotName);
        }),

      // =========================================================================
      // BULK OPERATIONS
      // =========================================================================

      setPage: (nodes, rootOrder) =>
        set((state) => {
          state.page.nodes = nodes;
          state.page.rootOrder = rootOrder;
          state.page.selectedNodeId = null;
          state.page.hoveredNodeId = null;
        }),

      setBranding: (branding) =>
        set((state) => {
          Object.assign(state.branding, branding);
        }),

      resetToDefault: () =>
        set((state) => {
          const defaultState = createMockInitialState();
          state.page.nodes = defaultState.page.nodes;
          state.page.rootOrder = defaultState.page.rootOrder;
          state.page.selectedNodeId = null;
          state.page.hoveredNodeId = null;
          state.branding = defaultState.branding;
        }),

      reorderRootSections: (newOrder) =>
        set((state) => {
          state.page.rootOrder = newOrder;
        }),

      // =========================================================================
      // DUPLICATE SECTION ACTION
      // =========================================================================

      duplicateSection: (sectionId) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          // Validate node exists and is a section
          if (!node || !isSectionNode(node)) {
            console.warn(`[duplicateSection] Invalid section: ${sectionId}`);
            return;
          }

          /**
           * DEEP DUPLICATION LOGIC:
           * 
           * 1. Generate new IDs for the section and all its children
           * 2. Create deep copies of all nodes with updated references
           * 3. Insert the new section after the original in rootOrder
           * 4. Add all new nodes to the nodes map
           */

          // Generate a new unique ID
          const generateId = (prefix: string) =>
            `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

          // Map of old ID -> new ID for updating references
          const idMap: Record<string, string> = {};
          
          // Generate new IDs for all nodes to be duplicated
          const idsToClone = collectDescendantIds(state.page.nodes, sectionId);
          for (const id of idsToClone) {
            idMap[id] = generateId(id.split('-')[0] || 'node');
          }

          // Clone all nodes with new IDs and updated references
          for (const oldId of idsToClone) {
            const originalNode = state.page.nodes[oldId];
            const newId = idMap[oldId];

            if (isSectionNode(originalNode)) {
              // Clone section with updated slot references
              const newSlots: Record<string, string[]> = {};
              for (const [slotName, childIds] of Object.entries(originalNode.slots)) {
                newSlots[slotName] = childIds.map((childId) => idMap[childId] || childId);
              }

              const newStructuredSlots = originalNode.structuredSlots
                ? Object.fromEntries(
                    Object.entries(originalNode.structuredSlots).map(([slotName, slotState]) => [
                      slotName,
                      {
                        ...slotState,
                        templateItemId: idMap[slotState.templateItemId] || slotState.templateItemId,
                      },
                    ])
                  )
                : undefined;

              state.page.nodes[newId] = {
                ...originalNode,
                id: newId,
                parentId: originalNode.parentId ? idMap[originalNode.parentId] || null : null,
                slots: newSlots,
                settings: { ...originalNode.settings },
                structuredSlots: newStructuredSlots,
              };
            } else if (isSlotItemNode(originalNode)) {
              const newSlots: Record<string, string[]> = {};
              for (const [slotName, childIds] of Object.entries(originalNode.slots)) {
                newSlots[slotName] = childIds.map((childId) => idMap[childId] || childId);
              }

              state.page.nodes[newId] = {
                ...originalNode,
                id: newId,
                parentId: originalNode.parentId ? idMap[originalNode.parentId] || originalNode.parentId : null,
                slots: newSlots,
              };
            } else if (isComponentNode(originalNode)) {
              // Clone component with updated parent reference
              state.page.nodes[newId] = {
                ...originalNode,
                id: newId,
                parentId: idMap[originalNode.parentId!] || originalNode.parentId,
                props: { ...originalNode.props },
              };
            }
          }

          // Insert new section after the original in rootOrder
          const originalIndex = state.page.rootOrder.indexOf(sectionId);
          if (originalIndex !== -1) {
            const newSectionId = idMap[sectionId];
            state.page.rootOrder.splice(originalIndex + 1, 0, newSectionId);
            
            // Select the newly created section
            state.page.selectedNodeId = newSectionId;
          }
        }),

      // =========================================================================
      // RESET SECTION ACTION
      // =========================================================================

      resetSection: (sectionId) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          // Validate node exists and is a section
          if (!node || !isSectionNode(node)) {
            console.warn(`[resetSection] Invalid section: ${sectionId}`);
            return;
          }

          /**
           * RESET LOGIC:
           * 
           * 1. Remove all existing child nodes from the section
           * 2. Reset the section's settings to defaults (keeping variantId)
           * 3. Clear all slots
           * 
           * Note: Default components are NOT recreated here - that should be
           * handled by the UI layer if desired, similar to how new sections
           * are populated via createDefaultComponents().
           */

          for (const slotChildren of Object.values(node.slots)) {
            for (const childId of slotChildren) {
              for (const id of collectDescendantIds(state.page.nodes, childId)) {
                delete state.page.nodes[id];
              }
            }
          }

          if (node.structuredSlots) {
            for (const slotState of Object.values(node.structuredSlots)) {
              for (const id of collectDescendantIds(state.page.nodes, slotState.templateItemId)) {
                delete state.page.nodes[id];
              }
            }
          }

          const variant = getVariantById(node.variantId);
          node.settings = variant ? { ...variant.defaultSettings } : {};
          node.slots = variant ? cloneSlots(variant.defaultSlots) : {};
          node.structuredSlots = variant?.structuredSlots ? {} : undefined;

          const defaultNodes = createDefaultComponents(node);
          for (const defaultNode of defaultNodes) {
            state.page.nodes[defaultNode.id] = defaultNode;
          }
        }),
    })),

    // =========================================================================
    // ZUNDO CONFIGURATION (Undo/Redo)
    // =========================================================================
    {
      // Only track page changes, not UI state like selection
      partialize: (state) => ({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
        branding: state.branding,
      }),

      // Only create history entry if actual data changed
      equality: (past, present) => {
        return (
          past.page.nodes === present.page.nodes &&
          past.page.rootOrder === present.page.rootOrder &&
          past.branding === present.branding
        );
      },

      // Limit history to prevent memory bloat
      limit: 100,

      // Optional: Debounce rapid changes (e.g., typing)
      // handleSet: (handleSet) => debounce(handleSet, 500),
    }
  )
);

// =============================================================================
// 5. TEMPORAL STORE HOOK (for Undo/Redo UI)
// =============================================================================

/**
 * Type for the partialized state tracked by temporal history.
 */
type PartializedState = {
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
};

/**
 * Hook to access the temporal (undo/redo) state.
 * Use this for undo/redo buttons and history display.
 */
export const useTemporalStore = <T>(
  selector: (state: TemporalState<PartializedState>) => T
) => useStore(useBuilderStore.temporal, selector);

// =============================================================================
// 6. SELECTOR HOOKS (Optimized for React renders)
// =============================================================================

/**
 * Select a specific node by ID.
 * Returns undefined if node doesn't exist.
 */
export const useNode = (nodeId: string | null) =>
  useBuilderStore((state) => (nodeId ? state.page.nodes[nodeId] : undefined));

/**
 * Select the currently selected node.
 */
export const useSelectedNode = () =>
  useBuilderStore((state) =>
    state.page.selectedNodeId
      ? state.page.nodes[state.page.selectedNodeId]
      : undefined
  );

/**
 * Select the root section IDs in order.
 */
export const useRootOrder = () =>
  useBuilderStore((state) => state.page.rootOrder);

/**
 * Select branding settings.
 */
export const useBranding = () =>
  useBuilderStore((state) => state.branding);

/**
 * Select child IDs of a slot (returns stable array reference).
 * Use this instead of useSlotChildren to avoid infinite loops.
 */
export const useSlotChildIds = (parentId: string, slotName: string): readonly string[] =>
  useBuilderStore((state) => {
    const parent = state.page.nodes[parentId];
    if (!parent || !isContainerNode(parent)) return EMPTY_ARRAY;
    return parent.slots[slotName] || EMPTY_ARRAY;
  });

// Stable empty array reference to prevent unnecessary re-renders
const EMPTY_ARRAY: readonly string[] = [];
