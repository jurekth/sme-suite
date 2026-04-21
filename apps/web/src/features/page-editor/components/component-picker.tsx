/**
 * ComponentPicker - Add component button with popover menu
 *
 * Shows a plus button that opens a popover with available components
 * for the given slot. Used in empty slots to add new content.
 *
 * Component options and defaults are now derived from ATOM_DEFINITIONS.
 */

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useBuilderStore } from '@f/page-editor/lib/store';
import { ATOM_DEFINITIONS, getAtomDefinition } from '@sme-suite/editor-content';
import type { ComponentNode, ComponentVariant } from '@f/page-editor/lib/types';

/**
 * Slots that restrict which component types can be added.
 * Derived from SLOT_ALLOWED_COMPONENTS in editor-content.
 */
const SLOT_COMPONENTS: Record<string, string[] | 'all'> = {
  body: ['text', 'badge', 'text-block'],
  header: ['text', 'badge', 'text-block'],
  actions: ['button', 'link'],
  cta: ['button', 'link'],
  media: ['image', 'video', 'icon'],
  video: ['video', 'image'],
  logo: ['image', 'icon', 'text'],
  links: ['link'],
  navigation: ['link'],
  social: ['link', 'icon'],
  items: 'all',
  testimonial: 'all',
  stats: 'all',
  features: 'all',
};

interface ComponentOption {
  type: ComponentVariant;
  label: string;
  icon: React.ReactNode;
  description: string;
  defaultProps: Record<string, unknown>;
}

function getComponentsForSlot(slotName: string): ComponentOption[] {
  const allowed = SLOT_COMPONENTS[slotName];
  const allDefinitions = Object.values(ATOM_DEFINITIONS);

  const eligible = !allowed || allowed === 'all'
    ? allDefinitions
    : allDefinitions.filter(def => allowed.includes(def.type));

  return eligible.map(def => ({
    type: def.type as ComponentVariant,
    label: def.label,
    icon: React.createElement(def.icon, { className: 'h-4 w-4' }),
    description: def.description,
    defaultProps: { ...def.defaults },
  }));
}

interface ComponentPickerProps {
  parentId: string;
  slotName: string;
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
    const id = `${option.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const newNode: ComponentNode = {
      id,
      type: 'COMPONENT',
      parentId,
      slotName,
      componentType: option.type,
      props: { ...option.defaultProps },
    };

    addNode(parentId, slotName, newNode);
    selectNode(id);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'inline-flex items-center justify-center',
            'w-7 h-7 rounded-full',
            'bg-blue-500 hover:bg-blue-600',
            'text-white',
            'shadow-sm',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2',
            className
          )}
          aria-label={`Add component to ${slotName}`}
        >
          <Plus className="h-3.5 w-3.5" />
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