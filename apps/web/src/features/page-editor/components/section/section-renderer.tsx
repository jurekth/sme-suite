import React, { type ReactNode, useMemo, useState, useEffect, createContext, useContext, useRef, useLayoutEffect, useCallback } from 'react';
import { Plus, Settings, Trash2, ArrowUp, ArrowDown, Copy, RotateCcw, ChevronDown, Settings2, Loader, ChevronLeft, Trash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useBuilderStore, useNode, useSlotChildIds } from '@f/page-editor/lib/store';


// Import the component registries from editor-content
import {
  BlogPostCardAtom,
  sectionRegistry,
  type SectionNode,
  isSectionNode,
  isAtomNode,
  getRegistryEntry,
  getSlotPropName,
  createSection,
  toVariantId,
} from '@sme-suite/editor-content';

import { useProjectBlogPosts } from '@f/blog/hooks/use-blog';
import { useProject } from '@/hooks/use-project';
import { AtomRenderer } from '../atom-renderer';
import { AnimatePresence, motion } from 'motion/react';
import { ButtonBarIconTextButton } from './button-bar';
import { SectionPropsEditor } from './section-props-editor';
import { SidebarDialog, type SidebarDialogItem } from '@/components/sidebar-dialog';
import { createSectionCatalogItems } from '../../lib/section-catalog';
import { SectionDesignEditor } from './section-design-editor';

// =============================================================================
// SECTION SETTINGS CONTEXT
// =============================================================================

interface SectionSettingsContextValue {
  openSettings: (nodeId: string) => void;
  closeSettings: () => void;
  openNodeId: string | null;
}

const SectionSettingsContext = createContext<SectionSettingsContextValue | null>(null);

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

  // Empty slot - show component picker with plus button
  if (childIds.length === 0) {
    return (
      <div
        data-slot={slotName}
        data-parent-id={parentId}
        data-empty="true"
        className={`flex items-center justify-center ${className}`}
      >
        <p>Empty: {slotName}</p>
        {/*<ComponentPicker parentId={parentId} slotName={slotName} />*/}
      </div>
    );
  }

  // Render children directly as a fragment - the parent section component
  // handles the layout via its own slot wrapper (flex-col for body, flex-row for actions, etc.)
  return (
    <>
      {childIds.map((childId) => (
        <SlotChildRenderer key={childId} nodeId={childId} />
      ))}
    </>
  );
};

/**
 * Renders a single child within a slot.
 * Subscribes to its own node updates independently.
 */
const SlotChildRenderer: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const node = useNode(nodeId);

  if (!node) return null;

  if (isSectionNode(node)) {
    return <SectionRenderer nodeId={nodeId} />;
  }

  if (isAtomNode(node)) {
    return <AtomRenderer nodeId={nodeId} />;
  }

  return null;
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

  const [sectionMenuState, setSectionMenuState] = useState<'design' | 'content' | false>(false);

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
  const showSectionToolbar = isSelected || (!selectedNodeId && isHovered);
  const section = node as SectionNode;
  const isFirst = index === 0;
  const isLast = index === totalSections - 1;

  useEffect(() => {
    if (!isSelected) {
      setSectionMenuState(false);
      setShowDeleteConfirm(false);
    }
  }, [isSelected]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectNode(nodeId);
  };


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

  // Try to get the section variant from the registry
  console.debug("Available Sections: ", sectionRegistry);
  console.debug("Section: ", section);
  console.debug("Section Variant: ", section.variantId);

  const entry = getRegistryEntry(section.variantId);
  const SectionComponent = entry!.component;

  console.debug("Section Component: ", SectionComponent);

  return (
    <>
      <div
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        data-node-id={nodeId}
        data-node-type="section"
        data-variant-id={section.variantId}
        className={cn(
          'relative border border-transparent',
          isSelected && 'border-page-editor-accent',
          !isSelected && isHovered && ' border-page-editor-accent/50'
        )}
      >
        {/*<SectionInspector />*/}

        {/* Top Add Section Button - only for first section, inside with padding */}
        {isFirst && (isSelected || isHovered) && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60]">
            <AddSectionButton insertIndex={0} />
          </div>
        )}

        {/* Selection indicator label - top left */}
        {isSelected && (

          <Button variant={"secondary"} className="absolute top-2 left-2 h-12 z-[60] flex items-center gap-2 pointer-events-none">
            <span className="font-medium">{section.variantId}</span>
          </Button>
        )}

        {/* Section Toolbar - top right */}
        {showSectionToolbar && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1 }}
            className="absolute top-2 right-2 z-[60]">
            <div className="relative">
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="absolute inset-0 rounded-2xl bg-white shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),inset_0_1px_0_0_white] outline-1 outline-neutral-200 pointer-events-none"
              />
              <AnimatePresence mode="popLayout">
                {sectionMenuState === false ? (
                  <motion.div
                    key="collapsed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.0 }}
                    className="relative z-10 flex h-12 items-center justify-center p-1 text-neutral-600"
                  >
                    <ButtonBarIconTextButton
                      icon={Loader}
                      onClick={() => setSectionMenuState('design')}
                    >
                      Design
                    </ButtonBarIconTextButton>
                    <ButtonBarIconTextButton
                      icon={Settings2}
                      onClick={() => setSectionMenuState('content')}
                    >
                      Edit
                    </ButtonBarIconTextButton>
                  </motion.div>
                ) : (
                  <motion.div
                    key="expanded"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: 0.1 }}

                    className="relative z-10 flex min-w-72 min-h-72 flex-col items-start gap-2 p-2 text-neutral-600"
                  >
                    <div className='flex gap-2 justify-between w-full'>
                      <button
                        className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-neutral-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSectionMenuState(false)
                        }}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </button>
                      <button
                        className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-neutral-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeNode(nodeId)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                    <div className='px-4 w-full'>
                      {sectionMenuState === 'design' && <SectionDesignEditor />}
                      {sectionMenuState === 'content' && <SectionPropsEditor />}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
          /*<div className="absolute top-2 right-2 z-[60] flex items-center gap-0.5 bg-background border rounded-lg shadow-sm p-1">
            {
              

            /*<Button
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
            </Popover>}
          </div>
          */
        )}

        {SectionComponent ? (
          <SectionComponent
            {...Object.fromEntries(
              Object.entries(resolvedSlots).map(([slotName, slot]) => [getSlotPropName(slotName), slot])
            )}
            {...section.props}
          />
        ) : (
          <p>unknown variant {section.variantId}</p>
        )}




        {
          (isSelected || isHovered) && (
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-[60]">
              <AddSectionButton insertIndex={index + 1} />
            </div>
          )
        }
      </div>
    </>
  );
};

const AddSectionButton = ({ insertIndex }: { insertIndex: number }) => {
  const [open, setOpen] = React.useState(false);
  const addSectionToPage = useBuilderStore((state) => state.addSectionToPage);

  const items: SidebarDialogItem[] = createSectionCatalogItems(sectionRegistry, (variantId) => {
    setOpen(false);
    const section = createSection(variantId, {

    });
    if (section) {
      addSectionToPage(section, insertIndex);
    }
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center gap-1 pl-2 pr-3.5 py-1.5',
          'text-xs font-medium',
          'text-white bg-page-editor-accent',
          "rounded-lg",
          'transition-colors',
        )}
      ><Plus className='w-4 h-4' /> Add section</button>
      <SidebarDialog open={open} onOpenChange={setOpen} items={items} title="Add Section" >

      </SidebarDialog>
    </>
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

  const { projectId } = useProject();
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
  );
};

export default SectionRenderer;
