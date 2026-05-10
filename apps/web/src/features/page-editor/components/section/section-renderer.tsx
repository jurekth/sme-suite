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
  createAtom,
  sectionRegistry,
  type AtomType,
  type SectionNode,
  isSectionNode,
  isAtomNode,
  getAtomEntry,
  getRegistryEntry,
  getSlotDefinition,
  getSlotPropName,
  createSection,
  toVariantId,
} from '@sme-suite/editor-content';
import { AtomRenderer } from '../atom';
import { AnimatePresence, motion } from 'motion/react';
import { ButtonBarIconTextButton } from './button-bar';
import { SectionPropsEditor } from './section-props-editor';
import { SidebarDialog, type SidebarDialogItem } from '@/components/sidebar-dialog';
import { createSectionCatalogItems } from '../../lib/section-catalog';
import { SectionDesignEditor } from './section-design-editor';
import { orpc, queryClient } from '@/utils/orpc';
import { useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import type { FormId, ProjectId } from '@sme-suite/domain';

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
 * Shows an add-atom placeholder when the slot is empty.
 */
interface SlotRendererProps {
  parentId: string;
  slotName: string;
  className?: string;
}

const COMPACT_EMPTY_SLOT_NAMES = new Set([
  'actions',
  'links',
  'utilityLinks',
]);

const isCompactEmptySlot = (slotName: string, atomTypes: readonly AtomType[]) =>
  COMPACT_EMPTY_SLOT_NAMES.has(slotName) ||
  (atomTypes.length > 0 &&
    atomTypes.every((atomType) => atomType === 'button' || atomType === 'link'));

interface SlotAddControlProps {
  parentId: string;
  slotName: string;
  childCount: number;
  mode: 'empty' | 'append';
  className?: string;
}

const SlotAddControl: React.FC<SlotAddControlProps> = ({
  parentId,
  slotName,
  childCount,
  mode,
  className,
}) => {
  const parentNode = useNode(parentId);
  const addNode = useBuilderStore((state) => state.addNode);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const [open, setOpen] = useState(false);

  if (!parentNode || !isSectionNode(parentNode)) {
    return null;
  }

  const slotDefinition = getSlotDefinition(parentNode.variantId, slotName);
  const allowedAtomTypes = slotDefinition?.accepts ?? [];
  const isFull = slotDefinition?.maxItems !== undefined && childCount >= slotDefinition.maxItems;

  if (allowedAtomTypes.length === 0 || isFull) {
    return null;
  }

  const compact = isCompactEmptySlot(slotName, allowedAtomTypes);
  const label = slotDefinition?.label ?? slotName;

  const handleAddAtom = (atomType: AtomType, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const atom = createAtom(atomType, {
      parentId,
      slotName,
    });

    addNode(parentId, slotName, atom, childCount);
    selectNode(atom.id);
    setOpen(false);
  };

  const trigger = mode === 'append' || compact ? (
    <button
      type="button"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-page-editor-accent/50 bg-white/90 text-page-editor-accent shadow-sm transition-colors hover:bg-page-editor-accent hover:text-white"
      aria-label={`Add ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <Plus className="h-4 w-4" />
    </button>
  ) : (
    <button
      type="button"
      className="flex min-h-24 w-full items-center justify-center rounded-lg border border-dashed border-page-editor-accent/45 bg-page-editor-accent/5 text-page-editor-accent transition-colors hover:border-page-editor-accent hover:bg-page-editor-accent/10"
      aria-label={`Add ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-page-editor-accent/20">
        <Plus className="h-5 w-5" />
      </span>
    </button>
  );

  return (
    <div
      data-slot={slotName}
      data-parent-id={parentId}
      data-empty={mode === 'empty' ? 'true' : undefined}
      data-slot-add-control={mode}
      className={cn(
        'absolute z-10',
        className,
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {trigger}
        </PopoverTrigger>
        <PopoverContent
          align="center"
          sideOffset={8}
          className="z-[300] w-56 p-2"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex flex-col gap-1">
            <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              Add atom
            </div>
            {allowedAtomTypes.map((atomType) => {
              const entry = getAtomEntry(atomType);

              return (
                <button
                  key={atomType}
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  onClick={(event) => handleAddAtom(atomType, event)}
                >
                  <Plus className="h-4 w-4 text-muted-foreground" />
                  {entry.label}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export const SlotRenderer: React.FC<SlotRendererProps> = ({
  parentId,
  slotName,
  className = '',
}) => {
  const childIds = useSlotChildIds(parentId, slotName);

  // Empty slot - show add-atom placeholder with plus button
  if (childIds.length === 0) {
    return (
      <SlotAddControl
        parentId={parentId}
        slotName={slotName}
        childCount={0}
        mode="empty"
        className={className}
      />
    );
  }

  // Render children directly as a fragment - the parent section component
  // handles the layout via its own slot wrapper (flex-col for body, flex-row for actions, etc.)
  return (
    <>
      {childIds.map((childId) => (
        <SlotChildRenderer key={childId} nodeId={childId} />
      ))}
      <SlotAddControl
        parentId={parentId}
        slotName={slotName}
        childCount={childIds.length}
        mode="append"
      />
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
  const { projectId } = useParams({ strict: false });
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
  const contactFormId = node && isSectionNode(node) && node.variantId === 'contact-form'
    ? (node.props as Record<string, unknown>).formId
    : null;
  const shouldResolveContactForm = Boolean(projectId && typeof contactFormId === 'string' && contactFormId.length > 0);
  const contactFormQuery = useQuery({
    ...orpc.form.getOne.queryOptions({
      input: {
        projectId: (projectId ?? '00000000-0000-0000-0000-000000000000') as ProjectId,
        id: (typeof contactFormId === 'string' ? contactFormId : '00000000-0000-0000-0000-000000000000') as FormId,
      },
    }),
    enabled: shouldResolveContactForm,
  });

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


  const entry = getRegistryEntry(section.variantId);
  const SectionComponent = entry?.component;
  const sectionProps = section.variantId === 'contact-form' && contactFormQuery.data
    ? {
      ...(section.props as Record<string, unknown>),
      formSchema: contactFormQuery.data.schema,
      formSettings: contactFormQuery.data.settings,
    }
    : section.props;

  // Render registry-defined slots even when older/sparse documents are missing
  // the slot key. Otherwise the section component falls back to static markup
  // and that content cannot be selected or edited.
  const slotNames = Array.from(
    new Set([
      ...(entry?.slots ?? []).map((slot) => slot.name),
      ...Object.keys(section.slots),
    ]),
  );
  const slotNamesKey = slotNames.join(',');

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
  }, [nodeId, slotNamesKey]);

  // Try to get the section variant from the registry
  console.debug("Available Sections: ", sectionRegistry);
  console.debug("Section: ", section);
  console.debug("Section Variant: ", section.variantId);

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

                    className="relative z-10 flex w-96 min-h-72 flex-col items-start gap-2 p-2 text-neutral-600"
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
                      {sectionMenuState === 'content' && (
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
                      )}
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
            {...sectionProps}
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
  const { projectId } = useParams({ strict: false });

  const items: SidebarDialogItem[] = createSectionCatalogItems(sectionRegistry, async (variantId) => {
    setOpen(false);
    const sectionProps: Record<string, unknown> = {};

    if (variantId === 'contact-form' && projectId) {
      try {
        const defaultForm = await orpc.form.ensureDefault.call({
          projectId: projectId as ProjectId,
        });
        sectionProps.formId = defaultForm.id;
        queryClient.invalidateQueries({
          queryKey: orpc.form.getAll.key({ input: { projectId: projectId as ProjectId } }),
        });
      } catch (error) {
        console.error("Failed to create default contact form", error);
      }
    }

    const createdSection = createSection(variantId, sectionProps);

    if (createdSection) {
      addSectionToPage(createdSection, insertIndex);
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
    <div onClick={handleCanvasClick} className="min-h-full">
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
