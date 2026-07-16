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
  type AtomNode,
  type Branding,
  type SectionSettings,
  type ComponentProps,
  type MoveNodePayload,
  isContainerNode,
  isSectionNode,
} from './types';
import {
  canAcceptAtomInSlot,
  createSection,
  getSlotDefinition,
  isAtomNode,
  type SectionFieldPath,
  type SectionImageArrayItem,
  type SectionVariantId,
} from '@sme-suite/editor-content';
import { DEFAULT_BRANDING, normalizeBranding } from '@sme-suite/domain/branding';


function cloneSlots(slots: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(slots).map(([slotName, childIds]) => [slotName, [...childIds]])
  );
}

function applyNodePropsUpdate(
  state: BuilderState,
  nodeId: string,
  data: Partial<SectionSettings> | Partial<ComponentProps>,
  actionName: string,
) {
  const node = state.page.nodes[nodeId];
  if (!node) {
    console.warn(`[${actionName}] Node not found: ${nodeId}`);
    return;
  }

  if (isSectionNode(node) || isAtomNode(node)) {
    Object.assign(node.props, data);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function toFieldPathArray(path: SectionFieldPath): string[] {
  return typeof path === "string" ? [path] : [...path];
}

function writeFieldPathValue(
  target: Record<string, unknown>,
  path: SectionFieldPath,
  value: unknown,
) {
  const segments = toFieldPathArray(path);
  if (segments.length === 0) return;

  let current: unknown = target;

  for (const segment of segments.slice(0, -1)) {
    if (Array.isArray(current)) {
      let item = current.find((candidate) => isRecord(candidate) && candidate.id === segment);

      if (!item) {
        item = { id: segment };
        current.push(item);
      }

      current = item;
      continue;
    }

    if (!isRecord(current)) {
      return;
    }

    if (!isRecord(current[segment]) && !Array.isArray(current[segment])) {
      current[segment] = {};
    }

    current = current[segment];
  }

  const lastSegment = segments[segments.length - 1];
  if (!lastSegment) return;

  if (Array.isArray(current)) {
    const item = current.find((candidate) => isRecord(candidate) && candidate.id === lastSegment);
    if (item && isRecord(item)) {
      Object.assign(item, value);
    }
    return;
  }

  if (isRecord(current)) {
    current[lastSegment] = value;
  }
}

function ensureNodeRecordProp(
  node: SectionNode,
  propName: string,
): Record<string, unknown> {
  const props = node.props as Record<string, unknown>;

  if (!isRecord(props[propName])) {
    props[propName] = {};
  }

  return props[propName] as Record<string, unknown>;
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
   * Generic update for node props.
   * Highly optimized for inline editing.
   * 
   * @param nodeId - ID of the node to update
   * @param data - Partial props to merge
   */
  updateProps: (nodeId: string, data: Partial<SectionSettings> | Partial<ComponentProps>) => void;

  /**
   * @deprecated Use updateProps.
   */
  updateSettings: (nodeId: string, data: Partial<SectionSettings> | Partial<ComponentProps>) => void;

  updateSectionContent: (sectionId: string, path: SectionFieldPath, value: unknown) => void;
  updateSectionSettings: (sectionId: string, data: Record<string, unknown>) => void;
  addSectionContentImage: (sectionId: string, field: string, index?: number) => void;
  removeSectionContentImage: (sectionId: string, field: string, itemId: string) => void;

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

  // --- Bulk Operations ---
  setPage: (nodes: Record<string, BuilderNode>, rootOrder: string[]) => void;
  setBranding: (branding: Branding) => void;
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
  addSectionToPage: (
    createdSection: { section: SectionNode; atoms: AtomNode[] },
    insertIndex?: number,
  ) => void;
}

// =============================================================================
// 2. INITIAL STATE
// =============================================================================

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
  const createdSection = createSection('hero-centered');

  if (!createdSection) {
    throw new Error('Failed to create initial hero section');
  }

  const { section, atoms } = createdSection;
  const nodes: Record<string, BuilderNode> = {
    [section.id]: section,
  };

  for (const atom of atoms) {
    nodes[atom.id] = atom;
  }

  return {
    branding: DEFAULT_BRANDING,
    page: {
      rootOrder: [section.id],
      selectedNodeId: null,
      hoveredNodeId: null,
      nodes,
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



// =============================================================================
// 4. STORE CREATION
// =============================================================================

type BuilderStore = BuilderState & BuilderActions;

export const useBuilderStore = create<BuilderStore>()(
  temporal(
    immer((set, _get) => ({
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
      // UPDATE NODE PROPS ACTIONS
      // =========================================================================

      updateProps: (nodeId, data) =>
        set((state) => {
          applyNodePropsUpdate(state, nodeId, data, "updateProps");
        }),

      updateSettings: (nodeId, data) =>
        set((state) => {
          applyNodePropsUpdate(state, nodeId, data, "updateSettings");
        }),

      updateSectionContent: (sectionId, path, value) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          if (!node || !isSectionNode(node)) {
            console.warn(`[updateSectionContent] Invalid section: ${sectionId}`);
            return;
          }

          writeFieldPathValue(ensureNodeRecordProp(node, "content"), path, value);
        }),

      updateSectionSettings: (sectionId, data) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          if (!node || !isSectionNode(node)) {
            console.warn(`[updateSectionSettings] Invalid section: ${sectionId}`);
            return;
          }

          Object.assign(ensureNodeRecordProp(node, "settings"), data);
        }),

      addSectionContentImage: (sectionId, field, index) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          if (!node || !isSectionNode(node)) {
            console.warn(`[addSectionContentImage] Invalid section: ${sectionId}`);
            return;
          }

          const content = ensureNodeRecordProp(node, "content");

          if (!Array.isArray(content[field])) {
            content[field] = [];
          }

          const items = content[field] as SectionImageArrayItem[];
          const newItem: SectionImageArrayItem = {
            id: `img-${crypto.randomUUID()}`,
            alt: "",
          };

          if (index !== undefined && index >= 0 && index <= items.length) {
            items.splice(index, 0, newItem);
          } else {
            items.push(newItem);
          }
        }),

      removeSectionContentImage: (sectionId, field, itemId) =>
        set((state) => {
          const node = state.page.nodes[sectionId];

          if (!node || !isSectionNode(node)) {
            console.warn(`[removeSectionContentImage] Invalid section: ${sectionId}`);
            return;
          }

          const content = ensureNodeRecordProp(node, "content");

          if (!Array.isArray(content[field])) {
            return;
          }

          const items = content[field] as SectionImageArrayItem[];
          const itemIndex = items.findIndex((item) => item.id === itemId);

          if (itemIndex !== -1) {
            items.splice(itemIndex, 1);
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
           * Variant swaps are intentionally non-destructive. We only change the
           * variant id; matching slot names are reused by the new layout, stored
           * slots stay intact for swap-back, and render-time defaults cover
           * target props or slots that were never present on the original layout.
           */
          node.variantId = newVariantId as SectionVariantId;
        }),

      addSectionToPage: (createdSection, insertIndex) =>
        set((state) => {
          const { section, atoms } = createdSection;
          const currentNodes = state.page.nodes;
          const nodes = { ...currentNodes, [section.id]: section } as Record<string, BuilderNode>;
          for (const atom of atoms) {
            nodes[atom.id] = atom;
          }
          const rootOrder = [...state.page.rootOrder];

          if (insertIndex === undefined || insertIndex > rootOrder.length) {
            rootOrder.push(section.id);
          } else {
            rootOrder.splice(insertIndex, 0, section.id);
          }

          state.page = {
            ...state.page,
            nodes,
            rootOrder
          };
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

          if (!isAtomNode(node)) {
            console.warn(`[moveNode] Only atom nodes can be moved into slots: ${nodeId}`);
            return;
          }

          const targetSlotDefinition = getSlotDefinition(targetParent.variantId, targetSlotName);
          if (!targetSlotDefinition || !canAcceptAtomInSlot(targetParent.variantId, targetSlotName, node.atomType)) {
            console.warn(`[moveNode] Atom type "${node.atomType}" is not allowed in slot "${targetSlotName}"`);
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
          const targetCount = targetSlot.filter((id) => id !== nodeId).length;
          if (
            targetSlotDefinition.maxItems !== undefined &&
            targetCount >= targetSlotDefinition.maxItems
          ) {
            console.warn(`[moveNode] Slot "${targetSlotName}" is full`);
            return;
          }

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

          if (!isAtomNode(node)) {
            console.warn(`[addNode] Only atom nodes can be added to slots: ${node.id}`);
            return;
          }

          const slotDefinition = getSlotDefinition(parent.variantId, slotName);
          if (!slotDefinition || !canAcceptAtomInSlot(parent.variantId, slotName, node.atomType)) {
            console.warn(`[addNode] Atom type "${node.atomType}" is not allowed in slot "${slotName}"`);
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
          if (
            slotDefinition.maxItems !== undefined &&
            slot.length >= slotDefinition.maxItems
          ) {
            console.warn(`[addNode] Slot "${slotName}" is full`);
            delete state.page.nodes[node.id];
            return;
          }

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
          state.branding = normalizeBranding(branding);
        }),

      resetToDefault: () =>
        set((state) => {
          const defaultState = createMockInitialState();
          state.page.nodes = defaultState.page.nodes;
          state.page.rootOrder = defaultState.page.rootOrder;
          state.page.selectedNodeId = null;
          state.page.hoveredNodeId = null;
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
            `${prefix}-${crypto.randomUUID()}`;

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
            if (!originalNode) continue;
            const newId = idMap[oldId];
            if (!newId) continue;

            if (isSectionNode(originalNode)) {
              // Clone section with updated slot references
              const newSlots: Record<string, string[]> = {};
              for (const [slotName, childIds] of Object.entries(originalNode.slots)) {
                newSlots[slotName] = childIds.map((childId) => idMap[childId] || childId);
              }



              state.page.nodes[newId] = {
                ...originalNode,
                id: newId,
                parentId: originalNode.parentId ? idMap[originalNode.parentId] || null : null,
                slots: newSlots,
                props: { ...originalNode.props },
              };
            }
            else if (isAtomNode(originalNode)) {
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
            if (newSectionId) {
              state.page.rootOrder.splice(originalIndex + 1, 0, newSectionId);
              state.page.selectedNodeId = newSectionId;
            }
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

          const resetSection = createSection(node.variantId);
          if (!resetSection) {
            return;
          }

          node.props = { ...resetSection.section.props };
          node.slots = cloneSlots(resetSection.section.slots);

          for (const atom of resetSection.atoms) {
            state.page.nodes[atom.id] = {
              ...atom,
              parentId: node.id,
            };
          }
        }),
    })),

    // =========================================================================
    // ZUNDO CONFIGURATION (Undo/Redo)
    // =========================================================================
    {
      partialize: (state) => ({
        page: {
          rootOrder: state.page.rootOrder,
          nodes: state.page.nodes,
        },
      }),

      equality: (past, present) => {
        return (
          past.page.nodes === present.page.nodes &&
          past.page.rootOrder === present.page.rootOrder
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
