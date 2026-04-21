/**
 * SectionRenderer - Container Component for Sections
 * 
 * Architecture:
 * - Receives a nodeId and looks up the section from the normalized store
 * - Resolves variantId to a React component via the SECTION_REGISTRY
 * - Resolves componentType to a React component via the ATOM_REGISTRY
 * - Maps slot arrays (e.g., ['btn-1', 'btn-2']) into rendered React children
 * - Passes resolved slots as props to the variant component
 */

import React, { type ReactNode, useMemo, useState, createContext, useContext, useRef, useLayoutEffect, useCallback } from 'react';
import { Plus, Settings, Trash2, ArrowUp, ArrowDown, Copy, RotateCcw } from 'lucide-react';
import { useParams } from '@tanstack/react-router';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useBuilderStore, useNode, useSlotChildIds } from '@f/page-editor/lib/store';
import {
  type SectionNode,
  isSlotItemNode,
  isSectionNode,
  isComponentNode,
} from '@f/page-editor/lib/types';

// Import the component registries from editor-content
import {
  SECTION_REGISTRY,
  getSlotOrientation,
  getSlotPropName,
  BlogPostCardAtom,
  type SlotOrientation,
} from '@sme-suite/editor-content';

import { SectionPickerPopover } from './section-picker-popover';
import { ComponentPicker } from './component-picker';
import { AtomRenderer } from './atom-renderer';
import { buildBlogSectionCards, type BlogSectionPost } from '../lib/blog-section-data';
import { StructuredSlotItem } from './structured-slot-item';
import { useProjectBlogPosts } from '@f/blog/hooks/use-blog';

// =============================================================================
// SECTION SETTINGS CONTEXT
// =============================================================================

interface SectionSettingsContextValue {
  openSettings: (nodeId: string) => void;
  closeSettings: () => void;
  openNodeId: string | null;
}

const SectionSettingsContext = createContext<SectionSettingsContextValue | null>(null);
const BlogPostsContext = createContext<BlogSectionPost[]>([]);

export function useSectionSettings() {
  return useContext(SectionSettingsContext);
}

export { SectionSettingsContext };

function useBlogSectionPosts() {
  return useContext(BlogPostsContext);
}

function BlogSectionEmptyState({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-[calc(var(--radius-theme)*2)] border border-dashed border-theme-border/60 bg-theme-muted/20 px-5 py-6 text-theme-muted-foreground',
        compact ? 'text-sm' : 'min-h-40 text-sm'
      )}
    >
      No blog posts yet.
    </div>
  );
}

// =============================================================================
// 2. SLOT RENDERER
// =============================================================================

/**
 * Renders all children within a named slot.
 * Maps the flat array of node IDs into rendered AtomRenderer elements.
 * Shows a ComponentPicker when the slot is empty.
 */
interface SlotRendererProps {
  parentId: string;
  slotName: string;
  className?: string;
}

export const SlotRenderer: React.FC<SlotRendererProps> = ({
  parentId,
  slotName,
  className = '',
}) => {
  const childIds = useSlotChildIds(parentId, slotName);
  const slotOrientation = getSlotOrientation(slotName);

  // Empty slot - show component picker with plus button
  if (childIds.length === 0) {
    return (
      <div
        data-slot={slotName}
        data-parent-id={parentId}
        data-empty="true"
        className={`flex items-center justify-center ${className}`}
      >
        <ComponentPicker parentId={parentId} slotName={slotName} />
      </div>
    );
  }

  // Render children directly as a fragment - the parent section component
  // handles the layout via its own slot wrapper (flex-col for body, flex-row for actions, etc.)
  return (
    <>
      {childIds.map((childId) => (
        <SlotChildRenderer key={childId} nodeId={childId} slotOrientation={slotOrientation} />
      ))}
    </>
  );
};

/**
 * Renders a single child within a slot.
 * Subscribes to its own node updates independently.
 */
const SlotChildRenderer: React.FC<{ nodeId: string; slotOrientation: SlotOrientation }> = ({ nodeId, slotOrientation }) => {
  const node = useNode(nodeId);

  if (!node) return null;

  if (isSectionNode(node)) {
    return <SectionRenderer nodeId={nodeId} />;
  }

  if (isSlotItemNode(node)) {
    return <SlotItemRenderer nodeId={nodeId} />;
  }

  if (isComponentNode(node)) {
    return <AtomRenderer nodeId={nodeId} slotOrientation={slotOrientation} />;
  }

  return null;
};

const SlotItemRenderer: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const node = useNode(nodeId);
  const parentNode = useNode(node?.parentId ?? null);

  if (!node || !isSlotItemNode(node) || !parentNode || !isSectionNode(parentNode)) {
    return null;
  }

  const childIds = node.slots.content ?? [];

  return (
    <StructuredSlotItem itemType={node.itemType} sectionVariantId={parentNode.variantId}>
      {childIds.map((childId) => (
        <SlotChildRenderer
          key={childId}
          nodeId={childId}
          slotOrientation="vertical"
        />
      ))}
    </StructuredSlotItem>
  );
};

// =============================================================================
// 3. SECTION RENDERER (Main Export)
// =============================================================================

/**
 * SectionRenderer: The primary container component for page sections.
 * 
 * Responsibilities:
 * 1. Look up the section node from the normalized store
 * 2. Resolve the variantId to a React component from SECTION_REGISTRY
 * 3. Render slot contents as children
 * 4. Handle selection/hover states
 * 5. Show add section button on hover (fused to outline)
 */
interface SectionRendererProps {
  nodeId: string;
  /** Index in the rootOrder array */
  index?: number;
  /** Total number of sections */
  totalSections?: number;
}

function useVerticalResize(initialHeight = 200) {
  const resizeRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    startY.current = e.clientY;
    startHeight.current = resizeRef.current?.offsetHeight ?? 0;

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !resizeRef.current) return;
      const delta = e.clientY - startY.current;
      resizeRef.current.style.height = `${startHeight.current + delta}px`;
    };

    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }, []);

  return { resizeRef, onMouseDown, initialHeight };
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({
  nodeId,
  index = 0,
  totalSections = 1,
}) => {
  const node = useNode(nodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const removeNode = useBuilderStore((state) => state.removeNode);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const reorderRootSections = useBuilderStore((state) => state.reorderRootSections);
  const blogPosts = useBlogSectionPosts();

  // Hover state for visual feedback
  const [isHovered, setIsHovered] = useState(false);
  // Delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Early return if node doesn't exist or isn't a section
  if (!node || !isSectionNode(node)) {
    return (
      <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
        <p className="text-red-600 text-sm">Invalid section node: {nodeId}</p>
      </div>
    );
  }

  const isSelected = selectedNodeId === nodeId;
  const section = node as SectionNode;
  const isFirst = index === 0;
  const isLast = index === totalSections - 1;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectNode(nodeId);
  };

  const duplicateSection = useBuilderStore((state) => state.duplicateSection);
  const resetSection = useBuilderStore((state) => state.resetSection);

  // Get slot names for this section
  const slotNames = Object.keys(section.slots);

  // Pre-resolve slots for injection into variant component
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const resolvedSlots = useMemo(() => {
    const slots: Record<string, ReactNode> = {};
    for (const slotName of slotNames) {
      slots[slotName] = (
        <SlotRenderer
          key={slotName}
          parentId={nodeId}
          slotName={slotName}
        />
      );
    }
    return slots;
  }, [nodeId, slotNames.join(',')]);

  const sectionSlots = useMemo(() => {
    if (section.sectionType !== 'blog') {
      return resolvedSlots;
    }

    const cards = buildBlogSectionCards(blogPosts, {
      includeDrafts: true,
      showStatus: true,
      variantId: section.variantId,
    });

    const nextSlots = { ...resolvedSlots };

    if (section.variantId === 'blog-featured') {
      nextSlots.featured = cards.featured ? (
        <div className="w-full">
          <BlogPostCardAtom {...cards.featured} />
        </div>
      ) : (
        <BlogSectionEmptyState />
      );
    }

    nextSlots.items =
      cards.items.length > 0 ? (
        <>
          {cards.items.map((card, index) => (
            <div key={`${card.href ?? card.title}-${index}`} className="w-full">
              <BlogPostCardAtom {...card} />
            </div>
          ))}
        </>
      ) : section.variantId === 'blog-featured' && cards.featured ? null : (
        <BlogSectionEmptyState compact={section.variantId === 'blog-featured'} />
      );

    return nextSlots;
  }, [blogPosts, resolvedSlots, section.sectionType, section.variantId]);

  // Try to get the section variant from the registry
  const SectionComponent = SECTION_REGISTRY[section.variantId as keyof typeof SECTION_REGISTRY];

  let offset = section.sectionType == 'footer' || section.sectionType == 'header' ? 0 : 100;

  const { resizeRef: topResizeRef, onMouseDown: topOnMouseDown, initialHeight: topInitialHeight } = useVerticalResize(offset);
  const { resizeRef: bottomResizeRef, onMouseDown: bottomOnMouseDown, initialHeight: bottomInitialHeight } = useVerticalResize(offset);

  return (
    <>
      <div
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        data-node-id={nodeId}
        data-node-type="section"
        data-section-type={section.sectionType}
        data-variant-id={section.variantId}
        className={cn(
          'relative',
          isSelected && 'ring-2 ring-blue-500',
          !isSelected && isHovered && 'ring-1 ring-blue-300'
        )}
      >
        <div className="relative hover:cursor-ns-resize hover:bg-[repeating-linear-gradient(60deg,rgba(0,0,0,0.1)_4px,rgba(0,0,0,0.1)_5px,transparent_5px,transparent_9px)]" onMouseDown={topOnMouseDown} ref={topResizeRef} style={{ height: topInitialHeight }}>

        </div>
        {/* Top Add Section Button - only for first section, inside with padding */}
        {isFirst && (isSelected || isHovered) && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60]">
            <AddSectionButton insertIndex={0} />
          </div>
        )}

        {/* Selection indicator label - top left */}
        {isSelected && (
          <Button variant={"secondary"} className="absolute top-2 left-2 z-[60] flex items-center gap-2 pointer-events-none">
            <span className="font-medium">{section.sectionType}</span>
            <span className="opacity-70">({section.variantId})</span>
          </Button>
        )}

        {/* Section Toolbar - top right */}
        {(isSelected || isHovered) && (
          <div className="absolute top-2 right-2 z-[60] flex items-center gap-0.5 bg-background border rounded-lg shadow-sm p-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              title="Section settings"
              onClick={(e) => {
                e.stopPropagation();
                selectNode(nodeId);
              }}
            >
              <Settings className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                if (!isFirst) {
                  const newOrder = [...rootOrder];
                  [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                  reorderRootSections(newOrder);
                }
              }}
              disabled={isFirst}
              title="Move up"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                if (!isLast) {
                  const newOrder = [...rootOrder];
                  [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                  reorderRootSections(newOrder);
                }
              }}
              disabled={isLast}
              title="Move down"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                duplicateSection(nodeId);
              }}
              title="Duplicate section"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                resetSection(nodeId);
              }}
              title="Reset section"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>

            <Popover open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  title="Delete section"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={8}
                className="w-64 p-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="space-y-3">
                  <p className="text-sm font-medium">Delete section?</p>
                  <p className="text-xs text-muted-foreground">
                    This removes the section and its content.
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeNode(nodeId);
                        setShowDeleteConfirm(false);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}

        {/* Render using the registered section component */}
        {SectionComponent ? (
          <SectionComponent
            {...Object.fromEntries(
              Object.entries(sectionSlots).map(([slotName, slot]) => [getSlotPropName(slotName), slot])
            )}
            {...section.settings}
          />
        ) : (
          // Fallback for unknown variants
          <section className="py-12 px-6">
            <div className="max-w-4xl mx-auto">
              <div className="p-4 border border-dashed border-muted-foreground/40 rounded-lg">
                <p className="text-sm text-muted-foreground mb-4">
                  Unknown variant: <code>{section.variantId}</code>
                </p>
                {/* Render all slots */}
                <div className="mt-6 space-y-4">
                  {Object.entries(sectionSlots).map(([name, slot]) => (
                    <div key={name}>
                      <p className="text-xs text-muted-foreground mb-1">Slot: {name}</p>
                      {slot}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="relative hover:cursor-ns-resize hover:bg-[repeating-linear-gradient(60deg,rgba(0,0,0,0.1)_4px,rgba(0,0,0,0.1)_5px,transparent_5px,transparent_9px)]" onMouseDown={bottomOnMouseDown} ref={bottomResizeRef} style={{ height: bottomInitialHeight }}>

        </div>

        {/* Bottom Add Section Button - positioned outside section bounds for visibility */}
        {(isSelected || isHovered) && (
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-[60]">
            <AddSectionButton insertIndex={index + 1} />
          </div>
        )}
      </div>
    </>
  );
};

// =============================================================================
// 4. ADD SECTION BUTTON
// =============================================================================

interface AddSectionButtonProps {
  insertIndex?: number;
}

/**
 * Add Section Button - compact button for adding sections.
 * Positioning is handled by the parent component.
 */


const AddSectionButton: React.FC<AddSectionButtonProps> = ({ insertIndex }) => {
  return (
    <SectionPickerPopover
      insertIndex={insertIndex}
      trigger={
        <button
          className={cn(
            'inline-flex items-center gap-2 px-3 py-1.5',
            'text-xs font-medium',
            'bg-background text-foreground',
            'border border-border rounded-md shadow-sm',
            'hover:bg-accent hover:text-accent-foreground',
            'transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
          )}
        >
          <Plus className="h-3 w-3" />
          <span>Add section</span>
        </button>
      }
    />
  );
};

// =============================================================================
// 5. PAGE RENDERER (Root Component)
// =============================================================================

/**
 * Renders the entire page by iterating through rootOrder.
 * This is the top-level component that renders all sections.
 * 
 * Add section buttons are now rendered inside each SectionRenderer:
 * - First section: has top add button
 * - All sections: have bottom add button (between sections or at end)
 */
export const PageRenderer: React.FC = () => {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const projectId = useParams({
    from: '/_authenticated/project/$projectId/page/$pageId',
    select: (params) => params.projectId,
  });
  const { data: blogPosts = [] } = useProjectBlogPosts(projectId);

  const handleCanvasClick = () => {
    selectNode(null);
  };

  // Empty state - just show a single add section button
  if (rootOrder.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground text-sm">No sections yet</p>
        <AddSectionButton insertIndex={0} />
      </div>
    );
  }

  return (
    <BlogPostsContext.Provider value={blogPosts}>
      <div onClick={handleCanvasClick} className="min-h-full pb-8">
        {rootOrder.map((sectionId, index) => (
          <SectionRenderer
            key={sectionId}
            nodeId={sectionId}
            index={index}
            totalSections={rootOrder.length}
          />
        ))}
      </div>
    </BlogPostsContext.Provider>
  );
};

export default SectionRenderer;
