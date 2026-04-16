/**
 * ComponentPicker - Add component button with popover menu
 *
 * Shows a plus button that opens a popover with available components
 * for the given slot. Used in empty slots to add new content.
 */

import React, { useState } from 'react';
import { Plus, Type, MousePointer2, Image, Video, Minus, Newspaper, Rows3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useBuilderStore } from '@f/page-editor/lib/store';
import type { ComponentNode, ComponentVariant } from '@f/page-editor/lib/types';

// =============================================================================
// COMPONENT OPTIONS
// =============================================================================

interface ComponentOption {
  type: ComponentVariant;
  label: string;
  icon: React.ReactNode;
  description: string;
  defaultProps: Record<string, unknown>;
}

/**
 * Available components for each slot type
 */
const SLOT_COMPONENTS: Record<string, ComponentOption[]> = {
  body: [
    {
      type: 'text',
      label: 'Text',
      icon: <Type className="h-4 w-4" />,
      description: 'Heading or paragraph',
      defaultProps: { content: 'New text', as: 'paragraph', size: 'Base', align: 'left' },
    },
    {
      type: 'divider',
      label: 'Divider',
      icon: <Minus className="h-4 w-4" />,
      description: 'Horizontal separator',
      defaultProps: { orientation: 'horizontal', variant: 'solid' },
    },
  ],
  header: [
    {
      type: 'text',
      label: 'Text',
      icon: <Type className="h-4 w-4" />,
      description: 'Heading or paragraph',
      defaultProps: { content: 'New text', as: 'paragraph', size: 'Base', align: 'left' },
    },
  ],
  actions: [
    {
      type: 'button',
      label: 'Button',
      icon: <MousePointer2 className="h-4 w-4" />,
      description: 'Call to action button',
      defaultProps: { label: 'Click me', variant: 'primary', size: 'md' },
    },
  ],
  media: [
    {
      type: 'image',
      label: 'Image',
      icon: <Image className="h-4 w-4" />,
      description: 'Photo or graphic',
      defaultProps: { src: 'https://via.placeholder.com/400x300', alt: 'Image', aspectRatio: '16/9', rounded: 'md' },
    },
    {
      type: 'video',
      label: 'Video',
      icon: <Video className="h-4 w-4" />,
      description: 'YouTube, Vimeo, or self-hosted video',
      defaultProps: { videoSrc: '', videoProvider: 'self-hosted', autoplay: false, muted: false, loop: false, controls: true, aspectRatio: '16/9', rounded: 'md' },
    },
  ],
  video: [
    {
      type: 'video',
      label: 'Video',
      icon: <Video className="h-4 w-4" />,
      description: 'YouTube, Vimeo, or self-hosted video',
      defaultProps: { videoSrc: '', videoProvider: 'self-hosted', autoplay: false, muted: false, loop: false, controls: true, aspectRatio: '16/9', rounded: 'md' },
    },
    {
      type: 'image',
      label: 'Image',
      icon: <Image className="h-4 w-4" />,
      description: 'Photo or graphic',
      defaultProps: { src: 'https://via.placeholder.com/400x300', alt: 'Image', aspectRatio: '16/9', rounded: 'md' },
    },
  ],
  items: [
    {
      type: 'text',
      label: 'Text',
      icon: <Type className="h-4 w-4" />,
      description: 'Heading or paragraph',
      defaultProps: { content: 'New text', as: 'paragraph', size: 'Base', align: 'left' },
    },
    {
      type: 'image',
      label: 'Image',
      icon: <Image className="h-4 w-4" />,
      description: 'Photo or graphic',
      defaultProps: { src: 'https://via.placeholder.com/400x300', alt: 'Image', aspectRatio: '16/9', rounded: 'md' },
    },
    {
      type: 'blog-post-card',
      label: 'Blog Card',
      icon: <Newspaper className="h-4 w-4" />,
      description: 'Article card preview',
      defaultProps: {
        title: 'Blog post title',
        excerpt: 'Short article summary.',
        category: 'News',
        date: 'Apr 14, 2026',
        readTime: '5 min read',
        author: 'Editorial Team',
        href: '#',
      },
    },
    {
      type: 'blog-post-meta',
      label: 'Blog Meta',
      icon: <Rows3 className="h-4 w-4" />,
      description: 'Compact article metadata',
      defaultProps: {
        category: 'News',
        date: 'Apr 14, 2026',
        readTime: '5 min read',
        author: 'Editorial Team',
      },
    },
  ],
  // Default for any other slot
  default: [
    {
      type: 'text',
      label: 'Text',
      icon: <Type className="h-4 w-4" />,
      description: 'Heading or paragraph',
      defaultProps: { content: 'New text', as: 'paragraph', size: 'Base', align: 'left' },
    },
    {
      type: 'button',
      label: 'Button',
      icon: <MousePointer2 className="h-4 w-4" />,
      description: 'Call to action button',
      defaultProps: { label: 'Click me', variant: 'primary', size: 'md' },
    },
    {
      type: 'image',
      label: 'Image',
      icon: <Image className="h-4 w-4" />,
      description: 'Photo or graphic',
      defaultProps: { src: 'https://via.placeholder.com/400x300', alt: 'Image', aspectRatio: '16/9', rounded: 'md' },
    },
    {
      type: 'video',
      label: 'Video',
      icon: <Video className="h-4 w-4" />,
      description: 'YouTube, Vimeo, or self-hosted video',
      defaultProps: { videoSrc: '', videoProvider: 'self-hosted', autoplay: false, muted: false, loop: false, controls: true, aspectRatio: '16/9', rounded: 'md' },
    },
    {
      type: 'blog-post-card',
      label: 'Blog Card',
      icon: <Newspaper className="h-4 w-4" />,
      description: 'Article card preview',
      defaultProps: {
        title: 'Blog post title',
        excerpt: 'Short article summary.',
        category: 'News',
        date: 'Apr 14, 2026',
        readTime: '5 min read',
        author: 'Editorial Team',
        href: '#',
      },
    },
    {
      type: 'blog-post-meta',
      label: 'Blog Meta',
      icon: <Rows3 className="h-4 w-4" />,
      description: 'Compact article metadata',
      defaultProps: {
        category: 'News',
        date: 'Apr 14, 2026',
        readTime: '5 min read',
        author: 'Editorial Team',
      },
    },
  ],
};

/**
 * Get available components for a slot
 */
function getComponentsForSlot(slotName: string): ComponentOption[] {
  return SLOT_COMPONENTS[slotName] || SLOT_COMPONENTS.default;
}

// =============================================================================
// COMPONENT PICKER
// =============================================================================

interface ComponentPickerProps {
  /** Parent section ID */
  parentId: string;
  /** Slot name to add to */
  slotName: string;
  /** Optional class name */
  className?: string;
}

export const ComponentPicker: React.FC<ComponentPickerProps> = ({
  parentId,
  slotName,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const addNode = useBuilderStore((state) => state.addNode);
  const selectNode = useBuilderStore((state) => state.selectNode);

  const components = getComponentsForSlot(slotName);

  const handleAddComponent = (option: ComponentOption) => {
    // Generate unique ID
    const id = `${option.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create the new component node
    const newNode: ComponentNode = {
      id,
      type: 'COMPONENT',
      parentId,
      slotName,
      componentType: option.type,
      props: { ...option.defaultProps },
    };

    // Add to store
    addNode(parentId, slotName, newNode);

    // Select the new node
    selectNode(id);

    // Close popover
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'inline-flex items-center justify-center',
            'w-8 h-8 rounded-full',
            'bg-muted/50 hover:bg-muted',
            'text-muted-foreground hover:text-foreground',
            'border border-dashed border-muted-foreground/30 hover:border-muted-foreground/50',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            className
          )}
          aria-label={`Add component to ${slotName}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-48 p-1"
        align="center"
        sideOffset={8}
      >
        <div className="space-y-0.5">
          {components.map((option) => (
            <button
              key={option.type}
              onClick={() => handleAddComponent(option)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-md',
                'text-sm text-left',
                'hover:bg-accent hover:text-accent-foreground',
                'transition-colors',
                'focus:outline-none focus:bg-accent focus:text-accent-foreground'
              )}
            >
              <span className="text-muted-foreground">{option.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{option.label}</div>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ComponentPicker;
