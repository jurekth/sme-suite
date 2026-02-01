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

import React, { type ReactNode, useMemo, useState, useCallback, createContext, useContext } from 'react';
import { Plus, Settings, Trash2, ArrowUp, ArrowDown, Copy, RotateCcw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/utils/orpc';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useBuilderStore, useNode, useSlotChildIds, useBranding } from '@f/page-editor/lib/store';
import {
  type SectionNode,
  type ComponentNode,
  isSectionNode,
  isComponentNode,
} from '@f/page-editor/lib/types';

// Import the component registries from editor-content
import {
  ATOM_REGISTRY,
  SECTION_REGISTRY,
  type ButtonAtomProps,
  type BadgeAtomProps,
  type LinkAtomProps,
  type TextAtomProps,
  type ImageAtomProps,
  type IconAtomProps,
  type DividerAtomProps,
} from '@/editor-content';

import { SectionPickerDialog } from './SectionPickerDialog';
import { EditableText } from './EditableText';
import { ComponentPicker } from './ComponentPicker';
import { SectionPropertiesPanel } from './editor-panels';
import { AtomRenderer } from './AtomRenderer';
import { Dialog, DialogTitle, DialogContent, DialogTrigger, DialogHeader, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

// =============================================================================
// HELPERS
// =============================================================================

/** Determine if a hex color is light (for choosing contrasting text) */
function isLightColor(hex: string): boolean {
  if (!hex || hex.length < 7) return true;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
}

// =============================================================================
// SECTION SETTINGS CONTEXT
// =============================================================================

interface SectionSettingsContextValue {
  openSettings: (nodeId: string) => void;
  closeSettings: () => void;
  openNodeId: string | null;
}

const SectionSettingsContext = createContext<SectionSettingsContextValue | null>(null);

export function useSectionSettings() {
  return useContext(SectionSettingsContext);
}

export { SectionSettingsContext };

// =============================================================================
// IMAGE WITH PRESIGNED URL
// =============================================================================

/**
 * Wrapper component that fetches presigned URLs for images stored in the media library.
 * Falls back to the static src prop if no mediaId is provided.
 */
interface ImageWithPresignedUrlProps extends ImageAtomProps {
  mediaId?: string;
}

const ImageWithPresignedUrl: React.FC<ImageWithPresignedUrlProps> = ({
  mediaId,
  src,
  ...rest
}) => {
  // Fetch presigned URL if mediaId is provided
  const { data: urlData } = useQuery({
    ...orpc.media.getDownloadUrl.queryOptions({
      input: { id: mediaId as any, forceDownload: false },
    }),
    enabled: !!mediaId,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (URLs expire in 1 hour)
    gcTime: 1000 * 60 * 35, // Keep in cache for 35 minutes
  });

  // Use presigned URL if available, otherwise fall back to static src
  const imageSrc = urlData?.url ?? src;

  const ImageAtom = ATOM_REGISTRY.image;
  return <ImageAtom src={imageSrc} {...rest} />;
};






// =============================================================================
// 2. SLOT RENDERER
// =============================================================================

/** Slot orientation type - vertical slots stack content, horizontal slots lay out side by side */
type SlotOrientation = 'vertical' | 'horizontal';

/** 
 * Mapping of slot names to their default orientation.
 * - Vertical: body, header (stacked text content)
 * - Horizontal: actions, social, items, links, media (side-by-side elements)
 */
const SLOT_ORIENTATIONS: Record<string, SlotOrientation> = {
  body: 'vertical',
  header: 'vertical',
  actions: 'horizontal',
  social: 'horizontal',
  items: 'horizontal',
  links: 'horizontal',
  media: 'horizontal',
};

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
  const slotOrientation = SLOT_ORIENTATIONS[slotName] || 'vertical';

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

  if (isComponentNode(node)) {
    return <AtomRenderer nodeId={nodeId} slotOrientation={slotOrientation} />;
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
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const reorderRootSections = useBuilderStore((state) => state.reorderRootSections);
  const swapSectionVariant = useBuilderStore((state) => state.swapSectionVariant);
  const addNode = useBuilderStore((state) => state.addNode);
  const branding = useBranding();

  // Hover state for visual feedback
  const [isHovered, setIsHovered] = useState(false);
  // Settings popover state
  const [settingsOpen, setSettingsOpen] = useState(false);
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

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    removeNode(nodeId);
    setShowDeleteConfirm(false);
  };

  const handleMoveUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (index > 0) {
      const newOrder = [...rootOrder];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      reorderRootSections(newOrder);
    }
  };

  const handleMoveDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (index < totalSections - 1) {
      const newOrder = [...rootOrder];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      reorderRootSections(newOrder);
    }
  };

  const duplicateSection = useBuilderStore((state) => state.duplicateSection);
  const resetSection = useBuilderStore((state) => state.resetSection);

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    duplicateSection(nodeId);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    resetSection(nodeId);
  };

  const handleSettingChange = (key: string, value: unknown) => {
    updateSettings(nodeId, { [key]: value });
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
  const SectionComponent = SECTION_REGISTRY[section.variantId as keyof typeof SECTION_REGISTRY];

  // Color options for section
  const colorOptions = [
    { value: 'none', color: '#ffffff', label: 'A' },
    { value: 'foreground', color: branding.colors.foreground, label: 'A' },
    { value: 'primary', color: branding.colors.primary, label: 'A' },
    { value: 'secondary', color: branding.colors.secondary, label: 'A' },
    { value: 'accent', color: branding.colors.accent, label: 'A' },
  ];

  return (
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
        isSelected && 'outline outline-2 outline-blue-500 -outline-offset-1',
        !isSelected && isHovered && 'outline outline-1 outline-blue-300 -outline-offset-1'
      )}
    >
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
          {/* Settings with Popover */}
          <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                title="Section settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-4"
              align="end"
              sideOffset={8}
              onClick={(e) => e.stopPropagation()}
            >
              <SectionPropertiesPanel
                node={section}
                onUpdateSettings={(data) => updateSettings(nodeId, data)}
                onSwapVariant={(variantId) => swapSectionVariant(nodeId, variantId)}
                onAddNode={(slotName, n) => addNode(nodeId, slotName, n)}
              />
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleMoveUp}
            disabled={isFirst}
            title="Move up"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleMoveDown}
            disabled={isLast}
            title="Move down"
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleDuplicate}
            title="Duplicate section"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleReset}
            title="Reset section"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          {/* Delete confirmation dialog */}
          <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                title="Delete section"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Delete section?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. The section and all its content will be permanently removed.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete(e as any);
                  }}
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Render using the registered section component */}
      {SectionComponent ? (
        <SectionComponent
          // Common slots (hero, cta, content)
          bodySlot={resolvedSlots.body}
          actionsSlot={resolvedSlots.actions}
          mediaSlot={resolvedSlots.media}
          // Features, testimonials, logos, stats slots
          headerSlot={resolvedSlots.header}
          itemsSlot={resolvedSlots.items}
          // Footer slots
          linksSlot={resolvedSlots.links}
          socialSlot={resolvedSlots.social}
          // Navbar slots
          logoSlot={resolvedSlots.logo}
          // Section-specific settings
          backgroundImage={section.settings.backgroundImage}
          // For HeroSplit and ContentWithImage - media/image position
          {...((section.variantId === 'hero-split' || section.variantId === 'content-with-image') && {
            mediaPosition: (section.settings.mediaPosition as 'left' | 'right') || 'right',
            imagePosition: (section.settings.mediaPosition as 'left' | 'right') || 'left',
          })}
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
                {Object.entries(resolvedSlots).map(([name, slot]) => (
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

      {/* Bottom Add Section Button - positioned outside section bounds for visibility */}
      {(isSelected || isHovered) && (
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-[60]">
          <AddSectionButton insertIndex={index + 1} />
        </div>
      )}
    </div>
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
    <SectionPickerDialog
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
