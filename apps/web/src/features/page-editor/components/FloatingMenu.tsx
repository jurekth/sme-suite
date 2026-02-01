/**
 * FloatingMenu - Draggable context menu for selected elements
 * 
 * Design based on modern editor patterns:
 * - Header: Element type dropdown + action icons
 * - Body: Property controls (Align, Size, etc.)
 * - Advanced: Collapsible section for less common options
 */

import React, { useEffect, useState, useCallback, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/utils/orpc';
import {
  Trash2,
  Copy,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronDown,
  ChevronsUpDown,
  LayoutGrid,
  Maximize2,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ImagePickerDialog, type MediaImage } from '@f/media';
import type { ProjectId, MediaId } from '@sme-suite/domain';
import { useBuilderStore, useSelectedNode } from '@f/page-editor/lib/store';
import {
  isSectionNode,
  isComponentNode,
  type SectionNode,
  type ComponentNode,
} from '@f/page-editor/lib/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'motion/react';
import { Switch } from '@/components/ui/switch';

// =============================================================================
// TYPES
// =============================================================================

interface MenuPosition {
  top: number;
  left: number;
}

interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  startTop: number;
  startLeft: number;
}

// =============================================================================
// TOGGLE BUTTON GROUP COMPONENT
// =============================================================================

interface ToggleOption {
  value: string;
  label: React.ReactNode;
}

interface ToggleButtonGroupProps {
  label: string;
  value: string;
  options: ToggleOption[];
  onChange: (value: string) => void;
}


const ToggleButtonGroup: React.FC<ToggleButtonGroupProps> = ({
  label,
  value,
  options,
  onChange,
}) => {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>

      <Tabs
        value={value}
        onValueChange={onChange}
        className="w-full"
      >
        <TabsList className="w-full h-auto flex">
          {options.map((opt) => (
            <TabsTrigger
              key={opt.value}
              value={opt.value}
              className="h-8 text-xs flex-1 leading-none" // Customizing the shared trigger for this specific use case
            >
              {opt.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
// =============================================================================
// FLOATING MENU COMPONENT
// =============================================================================

export const FloatingMenu: React.FC = () => {
  const selectedNode = useSelectedNode();
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const prevSelectedNodeId = useRef<string | null>(null);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const removeNode = useBuilderStore((state) => state.removeNode);
  const addNode = useBuilderStore((state) => state.addNode);
  const nodes = useBuilderStore((state) => state.page.nodes);

  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenDragged, setHasBeenDragged] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Refs for direct DOM manipulation during drag
  const menuRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    startTop: 0,
    startLeft: 0,
  });
  const positionRef = useRef<{ top: number; left: number }>({ top: 0, left: 0 });

  // Calculate initial position based on selected element
  const calculateInitialPosition = useCallback(() => {
    if (!selectedNodeId) {
      setPosition(null);
      setIsVisible(false);
      return;
    }

    const element = document.querySelector(`[data-node-id="${selectedNodeId}"]`);
    if (!element) {
      setPosition(null);
      setIsVisible(false);
      return;
    }

    const rect = element.getBoundingClientRect();
    const menuWidth = 240;
    const menuHeight = 240;
    const gap = 12;

    // Position to the right of the component
    let top = rect.top;
    let left = rect.right + gap;

    // If off-screen to the right, flip to left side
    if (left + menuWidth > window.innerWidth - gap) {
      left = rect.left - menuWidth - gap;
    }

    // If off-screen at bottom, adjust up
    if (top + menuHeight > window.innerHeight - gap) {
      top = window.innerHeight - menuHeight - gap;
    }

    left = Math.max(gap, Math.min(left, window.innerWidth - menuWidth - gap));
    top = Math.max(gap, top);

    positionRef.current = { top, left };
    setPosition({ top, left });
    setIsVisible(true);
  }, [selectedNodeId, selectedNode]);

  // Reset and recalculate on selection change
  useEffect(() => {
    if (selectedNodeId !== prevSelectedNodeId.current) {
      prevSelectedNodeId.current = selectedNodeId;
      setHasBeenDragged(false);
      setAdvancedOpen(false);
      calculateInitialPosition();
    }
  }, [selectedNodeId, calculateInitialPosition]);

  // Auto-update position if not dragged
  useEffect(() => {
    if (hasBeenDragged) return;

    const handleUpdate = () => requestAnimationFrame(calculateInitialPosition);

    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);

    return () => {
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [calculateInitialPosition, hasBeenDragged]);

  // Drag handlers
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (!menuRef.current) return;

    const rect = menuRef.current.getBoundingClientRect();
    positionRef.current = { top: rect.top, left: rect.left };

    dragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startTop: rect.top,
      startLeft: rect.left,
    };

    menuRef.current.style.willChange = 'transform';
    menuRef.current.style.transition = 'none';

    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
  }, []);

  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!dragRef.current.isDragging || !menuRef.current) return;

    const deltaX = e.clientX - dragRef.current.startX;
    const deltaY = e.clientY - dragRef.current.startY;
    const menuWidth = 240;
    const gap = 8;

    let newLeft = dragRef.current.startLeft + deltaX;
    let newTop = dragRef.current.startTop + deltaY;

    newLeft = Math.max(gap, Math.min(newLeft, window.innerWidth - menuWidth - gap));
    newTop = Math.max(gap, newTop);

    positionRef.current = { top: newTop, left: newLeft };
    menuRef.current.style.top = `${newTop}px`;
    menuRef.current.style.left = `${newLeft}px`;
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!menuRef.current) return;

    dragRef.current.isDragging = false;
    menuRef.current.style.willChange = 'auto';

    setPosition({
      top: positionRef.current.top,
      left: positionRef.current.left
    });
    setHasBeenDragged(true);

    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
  }, [handleDragMove]);

  // Actions
  const handleDelete = () => {
    if (selectedNodeId) removeNode(selectedNodeId);
  };

  const handleDuplicate = () => {
    if (!selectedNode || !selectedNodeId || !isComponentNode(selectedNode)) return;

    const newNode: ComponentNode = {
      ...selectedNode,
      id: `${selectedNode.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    if (selectedNode.parentId && selectedNode.slotName) {
      const parent = nodes[selectedNode.parentId];
      if (parent && isSectionNode(parent)) {
        const slot = parent.slots[selectedNode.slotName];
        const currentIndex = slot?.indexOf(selectedNodeId) ?? -1;
        addNode(selectedNode.parentId, selectedNode.slotName, newNode, currentIndex + 1);
        selectNode(newNode.id);
      }
    }
  };

  const handleUpdateProp = (key: string, value: unknown) => {
    if (selectedNodeId) updateSettings(selectedNodeId, { [key]: value });
  };

  // Don't render if no selection or if a section is selected
  // (Sections use the dedicated Add Section buttons at canvas edges instead)
  if (!selectedNode || !position || !isVisible || isSectionNode(selectedNode)) return null;

  const menuContent = (
    <div
      ref={menuRef}
      className={cn(
        'fixed z-[100] bg-popover border rounded-xl shadow-lg',
        //'animate-in fade-in-0 zoom-in-95 duration-150',
        'w-[240px]'
      )}
      style={{ top: position.top, left: position.left }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header - Draggable */}
      <div
        className="flex items-center justify-between px-3 py-2.5 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleDragStart}
      >
        {/* Element Type Selector */}
        {isComponentNode(selectedNode) && selectedNode.componentType === 'text' ? (
          <Select
            value={selectedNode.props.as as string || 'paragraph'}
            onValueChange={(v) => handleUpdateProp('as', v)}
          >
            <SelectTrigger className="h-8 w-auto gap-1 border-0 bg-transparent px-0 text-sm font-medium hover:bg-transparent focus:ring-0">
              <SelectValue />
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            </SelectTrigger>
            <SelectContent className="z-[200]">
              <SelectItem value="heading">Heading</SelectItem>
              <SelectItem value="paragraph">Paragraph</SelectItem>
              <SelectItem value="eyebrow">Eyebrow</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <span className="text-sm font-medium capitalize">
            {selectedNode.componentType}
          </span>
        )}

        {/* Action Icons */}
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={(e) => { e.stopPropagation(); handleDuplicate(); }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={(e) => { e.stopPropagation(); handleDelete(); }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-border mx-3" />

      {/* Content */}
      <div className="p-3 space-y-4">
        <ComponentControls
          component={selectedNode}
          onUpdate={handleUpdateProp}
          advancedOpen={advancedOpen}
          setAdvancedOpen={setAdvancedOpen}
        />
      </div>
    </div>
  );

  return createPortal(menuContent, document.body);
};

// =============================================================================
// COMPONENT CONTROLS
// =============================================================================

interface ComponentControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
  advancedOpen: boolean;
  setAdvancedOpen: (open: boolean) => void;
}

const ComponentControls: React.FC<ComponentControlsProps> = ({
  component,
  onUpdate,
  advancedOpen,
  setAdvancedOpen,
}) => {
  switch (component.componentType) {
    case 'text':
      return <TextControls component={component} onUpdate={onUpdate} />;
    case 'button':
      return <ButtonControls component={component} onUpdate={onUpdate} advancedOpen={advancedOpen} setAdvancedOpen={setAdvancedOpen} />;
    case 'badge':
      return <BadgeControls component={component} onUpdate={onUpdate} />;
    case 'image':
      return <ImageControls component={component} onUpdate={onUpdate} />;
    default:
      return (
        <p className="text-xs text-muted-foreground italic">
          No controls available
        </p>
      );
  }
};

// =============================================================================
// TEXT CONTROLS
// =============================================================================

interface TextControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const TextControls: React.FC<TextControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;
  const textType = (props.as as 'heading' | 'paragraph' | 'eyebrow') || 'paragraph';
  
  // Get available sizes based on text type
  const getSizes = () => {
    if (textType === 'heading') return ['L', 'XL', '2XL', '3XL'];
    if (textType === 'eyebrow') return ['SM', 'Base'];
    return ['SM', 'Base', 'LG'];
  };
  
  const sizes = getSizes();
  const defaultSize = textType === 'heading' ? 'XL' : textType === 'eyebrow' ? 'SM' : 'Base';
  const currentSize = (props.size as string) || defaultSize;

  return (
    <div className="space-y-4">
      {/* Size */}
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Size</Label>
        <Tabs value={currentSize} onValueChange={(v) => onUpdate('size', v)}>
          <TabsList className="grid w-full h-8" style={{ gridTemplateColumns: `repeat(${sizes.length}, 1fr)` }}>
            {sizes.map((size) => (
              <TabsTrigger key={size} value={size} className="text-xs h-7 px-2">
                {size}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Align */}
      <ToggleButtonGroup
        label="Align"
        value={props.align as string || 'left'}
        options={[
          { value: 'left', label: <AlignLeft className="h-4 w-4" /> },
          { value: 'center', label: <AlignCenter className="h-4 w-4" /> },
          { value: 'right', label: <AlignRight className="h-4 w-4" /> },
        ]}
        onChange={(v) => onUpdate('align', v)}
      />

      {/* Text Pretty Toggle */}
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">Balance text wrapping</Label>
        <Switch
          checked={!!props.pretty}
          onCheckedChange={(checked) => onUpdate('pretty', checked)}
        />
      </div>
    </div>
    
  );
};

// =============================================================================
// BUTTON CONTROLS
// =============================================================================

interface ButtonControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
  advancedOpen: boolean;
  setAdvancedOpen: (open: boolean) => void;
}

const ButtonControls: React.FC<ButtonControlsProps> = ({ component, onUpdate, advancedOpen, setAdvancedOpen }) => {
  const props = component.props;

  return (
    <div className="space-y-4">
      {/* Style */}
      <ToggleButtonGroup
        label="Style"
        value={props.variant as string || 'primary'}
        options={[
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'outline', label: 'Outline' },
        ]}
        onChange={(v) => onUpdate('variant', v)}
      />

      {/* Size */}
      <ToggleButtonGroup
        label="Size"
        value={props.size as string || 'md'}
        options={[
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ]}
        onChange={(v) => onUpdate('size', v)}
      />

      {/* Advanced */}
      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full py-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <span>Advanced</span>
          <ChevronDown className={cn("h-4 w-4 transition-transform", advancedOpen && "rotate-180")} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-4">
          <ToggleButtonGroup
            label="Ghost Style"
            value={props.variant === 'ghost' ? 'ghost' : 'none'}
            options={[
              { value: 'none', label: 'Off' },
              { value: 'ghost', label: 'Ghost' },
            ]}
            onChange={(v) => v === 'ghost' && onUpdate('variant', 'ghost')}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

// =============================================================================
// BADGE CONTROLS
// =============================================================================

interface BadgeControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const BadgeControls: React.FC<BadgeControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;

  return (
    <div className="space-y-4">
      <ToggleButtonGroup
        label="Style"
        value={props.variant as string || 'primary'}
        options={[
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'outline', label: 'Outline' },
        ]}
        onChange={(v) => onUpdate('variant', v)}
      />

      <ToggleButtonGroup
        label="Size"
        value={props.size as string || 'md'}
        options={[
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ]}
        onChange={(v) => onUpdate('size', v)}
      />
    </div>
  );
};

// =============================================================================
// IMAGE CONTROLS
// =============================================================================

interface ImageControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const ImageControls: React.FC<ImageControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;
  const [pickerOpen, setPickerOpen] = useState(false);

  // Get projectId from route params
  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' });

  // Get the media ID from props (if set)
  const mediaId = props.mediaId as string | undefined;

  // Fetch presigned URL for displaying the current image
  const { data: urlData, isLoading: isLoadingUrl } = useQuery({
    ...orpc.media.getDownloadUrl.queryOptions({
      input: { id: mediaId as any, forceDownload: false },
    }),
    enabled: !!mediaId,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (URLs expire in 1 hour)
    gcTime: 1000 * 60 * 35, // Keep in cache for 35 minutes
  });

  const handleImageSelect = (image: MediaImage) => {
    // Update both mediaId (for persistence) and src (for runtime display)
    onUpdate('mediaId', image.id);
    onUpdate('src', image.url);
    onUpdate('alt', image.originalFilename);
  };

  const imageUrl = urlData?.url ?? props.src as string;

  return (
    <div className="space-y-4">
      {/* Image Preview with Select Button */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Image</Label>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted border group cursor-pointer"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={props.alt as string || 'Selected image'}
              className="w-full h-full object-cover"
            />
          ) : isLoadingUrl && mediaId ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <LayoutGrid className="h-6 w-6 mx-auto mb-1 opacity-50" />
                <p className="text-[10px]">No image</p>
              </div>
            </div>
          )}

          {/* Hover overlay with Select button */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border shadow-sm text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <LayoutGrid className="h-3.5 w-3.5" />
              Select
            </span>
          </div>
        </button>
      </div>

      {/* Object Fit */}
      <ToggleButtonGroup
        label="Fit"
        value={props.objectFit as string || 'cover'}
        options={[
          { value: 'cover', label: <Maximize2 className="h-3.5 w-3.5" /> },
          { value: 'contain', label: 'Contain' },
          { value: 'fill', label: 'Fill' },
        ]}
        onChange={(v) => onUpdate('objectFit', v)}
      />

      {/* Aspect Ratio */}
      <ToggleButtonGroup
        label="Aspect"
        value={props.aspectRatio as string || 'auto'}
        options={[
          { value: 'auto', label: 'Auto' },
          { value: 'square', label: '1:1' },
          { value: '16/9', label: '16:9' },
          { value: '4/3', label: '4:3' },
        ]}
        onChange={(v) => onUpdate('aspectRatio', v)}
      />

      {/* Corners */}
      <ToggleButtonGroup
        label="Corners"
        value={props.rounded as string || 'md'}
        options={[
          { value: 'none', label: 'None' },
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ]}
        onChange={(v) => onUpdate('rounded', v)}
      />

      {/* Image Picker Dialog */}
      <ImagePickerDialog
        projectId={projectId as ProjectId}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handleImageSelect}
        selectedId={mediaId as MediaId | undefined}
      />
    </div>
  );
};

export default FloatingMenu;
