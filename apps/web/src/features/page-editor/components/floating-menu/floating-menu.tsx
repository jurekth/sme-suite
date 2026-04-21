/**
 * FloatingMenu - Draggable context menu for selected elements
 * 
 * Design based on modern editor patterns:
 * - Header: Element type dropdown + action icons
 * - Body: Property controls (Align, Size, etc.)
 * - Advanced: Collapsible section for less common options
 */

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from '@tanstack/react-router';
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
  Video,
  Play,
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
import type { MediaImage } from '@f/media';
import { VideoQuickSelect, type VideoPickerResult } from '@f/media';
import type { ProjectId, MediaId } from '@sme-suite/domain';
import { useBuilderStore, useSelectedNode } from '@f/page-editor/lib/store';
import {
  isSectionNode,
  isComponentNode,
  type ComponentNode,
} from '@f/page-editor/lib/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ImageQuickSelect } from '@/features/media/components/image-quick-select';
import { IconSearchInput } from '../prop-editor/icon-search-input';
import { useFloatingWindowController } from '@f/page-editor/hooks/use-floating-window';
import { Input } from '@/components/ui/input';
import { useMediaUrl } from '@f/media/hooks/use-media';
import { useProjectPages } from '@f/page-editor/hooks/use-page';
import { TextInput } from '../prop-editor/text-input';

// =============================================================================
// TYPES
// =============================================================================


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



export const PageEditorFloatingMenu: React.FC = () => {
  const selectedNode = useSelectedNode();
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const removeNode = useBuilderStore((state) => state.removeNode);
  const addNode = useBuilderStore((state) => state.addNode);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const selectedComponent =
    selectedNode && isComponentNode(selectedNode) ? selectedNode : null;

  // Actions
  const handleDelete = useCallback(() => {
    if (selectedNodeId) removeNode(selectedNodeId);
  }, [removeNode, selectedNodeId]);

  const handleDuplicate = useCallback(() => {
    if (!selectedComponent || !selectedNodeId) return;

    const newNode: ComponentNode = {
      ...selectedComponent,
      id: `${selectedComponent.componentType}-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    };

    if (selectedComponent.parentId && selectedComponent.slotName) {
      const parent = nodes[selectedComponent.parentId];
      if (parent && isSectionNode(parent)) {
        const slot = parent.slots[selectedComponent.slotName];
        const currentIndex = slot?.indexOf(selectedNodeId) ?? -1;
        addNode(
          selectedComponent.parentId,
          selectedComponent.slotName,
          newNode,
          currentIndex + 1,
        );
        selectNode(newNode.id);
      }
    }
  }, [addNode, nodes, selectNode, selectedComponent, selectedNodeId]);

  const handleUpdateProp = useCallback((key: string, value: unknown) => {
    if (selectedNodeId) updateSettings(selectedNodeId, { [key]: value });
  }, [selectedNodeId, updateSettings]);

  const getAnchorElement = useCallback(() => {
    if (!selectedNodeId) return null;
    return document.querySelector(`[data-node-id="${selectedNodeId}"]`);
  }, [selectedNodeId]);

  useEffect(() => {
    setAdvancedOpen(false);
  }, [selectedNodeId]);

  const title = useMemo(() => {
    if (!selectedComponent) {
      return null;
    }

    return selectedComponent.componentType === 'text' ? (
      <Select
        value={selectedComponent.props.as as string || 'paragraph'}
        onValueChange={(value) => handleUpdateProp('as', value)}
      >
        <SelectTrigger className="h-8 w-auto gap-1 border-0 bg-transparent px-0 text-sm font-medium hover:bg-transparent focus:ring-0">
          <SelectValue />
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="heading">Heading</SelectItem>
          <SelectItem value="paragraph">Paragraph</SelectItem>
          <SelectItem value="eyebrow">Eyebrow</SelectItem>
        </SelectContent>
      </Select>
    ) : (
      <span className="text-sm font-medium capitalize">
        {selectedComponent.componentType}
      </span>
    );
  }, [handleUpdateProp, selectedComponent]);

  const actions = useMemo(() => {
    if (!selectedComponent) {
      return null;
    }

    return (
      <>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={(event) => {
            event.stopPropagation();
            handleDuplicate();
          }}
        >
          <Copy className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
          onClick={(event) => {
            event.stopPropagation();
            handleDelete();
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </>
    );
  }, [handleDelete, handleDuplicate, selectedComponent]);

  const body = useMemo(() => {
    if (!selectedComponent) {
      return null;
    }

    return (
      <div className='p-3'>
        <ComponentControls
          component={selectedComponent}
          onUpdate={handleUpdateProp}
          advancedOpen={advancedOpen}
          setAdvancedOpen={setAdvancedOpen}
        />
      </div>
    );
  }, [advancedOpen, handleUpdateProp, selectedComponent]);

  useFloatingWindowController({
    owner: 'page-editor:component-menu',
    isOpen: Boolean(selectedComponent),
    getAnchorElement,
    title,
    actions,
    body,
    estimatedHeight: 420,
  });

  return null;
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
    case 'icon':
      return <IconControls component={component} onUpdate={onUpdate} />;
    case 'image':
      return <ImageControls component={component} onUpdate={onUpdate} />;
    case 'video':
      return <VideoControls component={component} onUpdate={onUpdate} />;
    case 'link':
      return <LinkControls component={component} onUpdate={onUpdate} />;
    case 'logo':
      return <LogoControls component={component} onUpdate={onUpdate} />;
    case 'text-block':
      return <TextBlockControls component={component} onUpdate={onUpdate} />;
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

interface LogoControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const LogoControls: React.FC<LogoControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;

  return (
    <div className="space-y-4">
      <TextInput
        label="Logo"
        value={props.text as string || ''}
        onChange={(v) => onUpdate('text', v)}
      />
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
// ICON CONTROLS
// =============================================================================

interface IconControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const IconControls: React.FC<IconControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;

  return (
    <div className="space-y-4">
      <IconSearchInput
        label="Icon"
        value={(props.iconName as string) || ''}
        onChange={(value) => onUpdate('iconName', value)}
      />

      <ToggleButtonGroup
        label="Size"
        value={(props.size as string) || 'md'}
        options={[
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
          { value: 'xl', label: 'XL' },
        ]}
        onChange={(value) => onUpdate('size', value)}
      />

      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Color</Label>
        <Select
          value={(props.color as string) || 'default'}
          onValueChange={(value) => onUpdate('color', value)}
        >
          <SelectTrigger className="h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default" className="text-xs">Default</SelectItem>
            <SelectItem value="muted" className="text-xs">Muted</SelectItem>
            <SelectItem value="primary" className="text-xs">Primary</SelectItem>
            <SelectItem value="secondary" className="text-xs">Secondary</SelectItem>
            <SelectItem value="accent" className="text-xs">Accent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Stroke Width</Label>
        <Input
          type="number"
          min={1}
          max={4}
          step={0.5}
          value={String((props.strokeWidth as number) ?? 2)}
          onChange={(event) => onUpdate('strokeWidth', Number(event.target.value))}
          className="h-9 text-xs"
        />
      </div>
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

  // Fetch signed URL for displaying the current image
  const { data: urlData, isLoading: isLoadingUrl } = useMediaUrl({
    projectId,
    mediaId,
    options: { width: 400, resizeType: 'fit' },
  });

  const handleImageSelect = (image: MediaImage) => {
    // Update mediaId - the URL will be fetched by the query when rendered
    onUpdate('mediaId', image.id);
    onUpdate('src', undefined);
    onUpdate('alt', image.originalFilename);
  };

  const imageUrl = urlData?.url ?? (props.src as string);

  return (
    <div className="space-y-4">
      {/* Image Preview with Select Button */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Image</Label>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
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
          </PopoverTrigger>
          <PopoverContent side='left' sideOffset={16} className='z-[300]' align='start'>

            <ImageQuickSelect
              projectId={projectId as ProjectId}
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              onSelect={handleImageSelect}
              selectedId={mediaId as MediaId | undefined}
            />

          </PopoverContent>
        </Popover>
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

    </div>
  );
};

// =============================================================================
// VIDEO CONTROLS
// =============================================================================

interface VideoControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const VideoControls: React.FC<VideoControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;
  const [pickerOpen, setPickerOpen] = useState(false);

  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' });

  const mediaId = props.mediaId as string | undefined;

  const { data: urlData, isLoading: isLoadingUrl } = useMediaUrl({
    projectId,
    mediaId,
  });

  const handleVideoSelect = (video: VideoPickerResult) => {
    onUpdate('mediaId', video.id);
    onUpdate('videoSrc', undefined);
    onUpdate('videoId', undefined);
  };

  const hasVideo = mediaId || (props.videoId as string) || (props.videoSrc as string);
  const isYouTubeOrVimeo = props.videoProvider === 'youtube' || props.videoProvider === 'vimeo';

  return (
    <div className="space-y-4">
      {/* Video source tabs (self-hosted vs embed) */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Source</Label>
        <div className="grid grid-cols-3 gap-1">
          {(['self-hosted', 'youtube', 'vimeo'] as const).map((provider) => (
            <button
              key={provider}
              type="button"
              className={cn(
                'px-2 py-1.5 text-xs rounded-md border transition-colors',
                (props.videoProvider as string || 'self-hosted') === provider
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted border-input'
              )}
              onClick={() => {
                onUpdate('videoProvider', provider);
                if (provider === 'self-hosted') {
                  onUpdate('videoId', undefined);
                } else {
                  onUpdate('mediaId', undefined);
                  onUpdate('videoSrc', undefined);
                }
              }}
            >
              {provider === 'self-hosted' ? 'Upload' : provider === 'youtube' ? 'YouTube' : 'Vimeo'}
            </button>
          ))}
        </div>
      </div>

      {/* Self-hosted: media picker */}
      {!isYouTubeOrVimeo && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Video</Label>
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted border group cursor-pointer"
              >
                {hasVideo ? (
                  isLoadingUrl && mediaId ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : urlData?.url ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                      <Play className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                  )
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Video className="h-6 w-6 mx-auto mb-1 opacity-50" />
                      <p className="text-[10px]">No video</p>
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border shadow-sm text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Select
                  </span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent side='left' sideOffset={16} className='z-[300]' align='start'>
              <VideoQuickSelect
                projectId={projectId as ProjectId}
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                onSelect={handleVideoSelect}
                selectedId={mediaId as MediaId | undefined}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      {/* YouTube / Vimeo: video ID input */}
      {isYouTubeOrVimeo && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            {props.videoProvider === 'youtube' ? 'YouTube Video ID or URL' : 'Vimeo Video ID or URL'}
          </Label>
          <input
            type="text"
            value={(props.videoId as string) || ''}
            onChange={(e) => {
              const val = e.target.value;
              let id = val;
              if (props.videoProvider === 'youtube') {
                const match = val.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
                if (match) id = match[1];
              } else if (props.videoProvider === 'vimeo') {
                const match = val.match(/vimeo\.com\/(\d+)/);
                if (match) id = match[1];
              }
              onUpdate('videoId', id);
            }}
            placeholder={props.videoProvider === 'youtube' ? 'dQw4w9WgXcQ' : '123456789'}
            className="w-full px-3 py-2 text-xs border rounded-md bg-background"
          />
        </div>
      )}

      {/* Autoplay / Muted / Loop toggles */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Playback</Label>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <Switch
              checked={(props.autoplay as boolean) || false}
              onCheckedChange={(v) => onUpdate('autoplay', v)}
            />
            Autoplay
          </label>
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <Switch
              checked={(props.muted as boolean) || false}
              onCheckedChange={(v) => onUpdate('muted', v)}
            />
            Muted
          </label>
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <Switch
              checked={(props.loop as boolean) || false}
              onCheckedChange={(v) => onUpdate('loop', v)}
            />
            Loop
          </label>
        </div>
      </div>

      {/* Aspect Ratio */}
      <ToggleButtonGroup
        label="Aspect"
        value={props.aspectRatio as string || '16/9'}
        options={[
          { value: 'auto', label: 'Auto' },
          { value: '16/9', label: '16:9' },
          { value: '4/3', label: '4:3' },
          { value: '1/1', label: '1:1' },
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
    </div>
  );
};

export default PageEditorFloatingMenu;

// =============================================================================
// LINK CONTROLS
// =============================================================================

interface LinkControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const LinkControls: React.FC<LinkControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;
  const linkType = (props.linkType as string) || 'url';
  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' });
  const { data: pages = [] } = useProjectPages(projectId);

  const handleLinkTypeChange = (type: string) => {
    if (type === 'page') {
      onUpdate('linkType', 'page');
    } else {
      onUpdate('linkType', 'url');
      onUpdate('pageId', undefined);
      onUpdate('pageSlug', undefined);
    }
  };

  const handlePageSelect = (pageId: string) => {
    const page = pages.find((p) => p.id === pageId);
    if (page) {
      onUpdate('pageId', page.id);
      onUpdate('pageSlug', page.slug ?? '');
      onUpdate('href', page.slug === '' ? '/' : `/${page.slug}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Link Type Toggle */}
      <ToggleButtonGroup
        label="Link To"
        value={linkType}
        options={[
          { value: 'url', label: 'URL' },
          { value: 'page', label: 'Page' },
        ]}
        onChange={handleLinkTypeChange}
      />

      {/* URL or Page selector */}
      {linkType === 'page' ? (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Select Page</Label>
          <Select
            value={(props.pageId as string) || ''}
            onValueChange={handlePageSelect}
          >
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="Choose a page..." />
            </SelectTrigger>
            <SelectContent>
              {pages.map((page) => (
                <SelectItem key={page.id} value={page.id} className="text-xs">
                  {page.name}
                  <span className="ml-2 text-muted-foreground">
                    /{page.slug || ''}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">URL</Label>
          <input
            type="text"
            value={(props.href as string) || ''}
            onChange={(e) => onUpdate('href', e.target.value)}
            placeholder="https://example.com"
            className="w-full px-3 py-2 text-xs border rounded-md bg-background"
          />
        </div>
      )}

      {/* Variant */}
      <ToggleButtonGroup
        label="Style"
        value={props.variant as string || 'default'}
        options={[
          { value: 'default', label: 'Default' },
          { value: 'primary', label: 'Primary' },
          { value: 'muted', label: 'Muted' },
          { value: 'underline', label: 'Underline' },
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

      {/* Open in new tab */}
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">Open in new tab</Label>
        <Switch
          checked={!!props.openInNewTab}
          onCheckedChange={(checked) => onUpdate('openInNewTab', checked)}
        />
      </div>
    </div>
  );
};

// =============================================================================
// TEXT BLOCK CONTROLS
// =============================================================================

interface TextBlockControlsProps {
  component: ComponentNode;
  onUpdate: (key: string, value: unknown) => void;
}

const TextBlockControls: React.FC<TextBlockControlsProps> = ({ component, onUpdate }) => {
  const props = component.props;

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Double-click to edit rich text content.
      </p>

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
    </div>
  );
};
