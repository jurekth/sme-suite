import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useBuilderStore, useSelectedNode } from '@f/page-editor/lib/store';
import {
  type BuilderNode,
  type ComponentVariant,
  isSectionNode,
  isComponentNode,
  type PropField,
  type ButtonGroupPropField
} from '@f/page-editor/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { GripVertical, Plus, RefreshCw, MoreHorizontal, AlignLeft, AlignCenter, AlignRight, Trash2 } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { getVariantById, getVariantsForSectionType } from '../lib/section-catalog';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/utils/orpc';
import { useParams } from '@tanstack/react-router';
import { SectionPropertiesPanel } from './section-inspector';
import { COMPONENT_PROP_SCHEMAS } from '../lib/prop-schemas';
import { NumberInput } from './prop-editor/number-input';
import { BooleanInput } from './prop-editor/boolean-input';
import { SelectInput } from './prop-editor/select-input';
import { ButtonGroupInput } from './prop-editor/button-group-input';
import { ColorInput } from './prop-editor/color-input';
import { IconSearchInput } from './prop-editor/icon-search-input';
import { PageSelectInput } from './prop-editor/page-select-input';
import { SliderInput } from './prop-editor/slider-input';
import { LinkTypeSwitcherInput } from './prop-editor/link-type-switcher-input';

interface DebouncedInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
  placeholder?: string;
}

const DebouncedInput: React.FC<DebouncedInputProps> = ({
  value,
  onChange,
  label,
  placeholder
}) => {
  const [localValue, setLocalValue] = useState(value || '');

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleBlur = () => {
    if (localValue !== value) onChange(localValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onChange(localValue);
    }
  };

  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Input
        className="h-8 text-xs bg-background"
        value={localValue}
        placeholder={placeholder}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};











// =============================================================================
// TEXT SIZE SELECTOR - Tabbed size selector with [...] more options
// =============================================================================

interface TextSizeSelectorProps {
  textType: 'heading' | 'paragraph' | 'eyebrow';
  value: string;
  onChange: (val: string) => void;
}

const HEADING_SIZES = [
  { value: 'L', label: 'L' },
  { value: 'XL', label: 'XL' },
  { value: '2XL', label: '2XL' },
  { value: '3XL', label: '3XL' },
];

const PARAGRAPH_SIZES = [
  { value: 'SM', label: 'SM' },
  { value: 'Base', label: 'Base' },
  { value: 'LG', label: 'LG' },
];

const EYEBROW_SIZES = [
  { value: 'SM', label: 'SM' },
  { value: 'Base', label: 'Base' },
];

const TextSizeSelector: React.FC<TextSizeSelectorProps> = ({ textType, value, onChange }) => {
  const sizes = textType === 'heading'
    ? HEADING_SIZES
    : textType === 'eyebrow'
      ? EYEBROW_SIZES
      : PARAGRAPH_SIZES;

  // Show first 3 sizes in tabs, rest in popover
  const visibleSizes = sizes.slice(0, 3);
  const hiddenSizes = sizes.slice(3);

  const defaultSize = textType === 'heading' ? 'XL' : textType === 'eyebrow' ? 'SM' : 'Base';
  const currentValue = value || defaultSize;

  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">Size</Label>
      <div className="flex gap-1">
        <Tabs value={currentValue} onValueChange={onChange} className="flex-1">
          <TabsList className="grid w-full h-8" style={{ gridTemplateColumns: `repeat(${visibleSizes.length}, 1fr)` }}>
            {visibleSizes.map((size) => (
              <TabsTrigger
                key={size.value}
                value={size.value}
                className="text-xs h-7 px-2"
              >
                {size.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {hiddenSizes.length > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={hiddenSizes.some(s => s.value === currentValue) ? 'default' : 'outline'}
                size="sm"
                className="h-8 w-8 p-0"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-32 p-2" align="end">
              <div className="flex flex-col gap-1">
                {hiddenSizes.map((size) => (
                  <Button
                    key={size.value}
                    variant={currentValue === size.value ? 'default' : 'ghost'}
                    size="sm"
                    className="h-8 text-xs justify-start"
                    onClick={() => onChange(size.value)}
                  >
                    {size.label}
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// DYNAMIC PROPERTY RENDERER
// =============================================================================

interface PropertyFieldRendererProps {
  field: PropField;
  value: unknown;
  onChange: (val: unknown) => void;
  onMultiChange?: (data: Record<string, unknown>) => void;
}

const PropertyFieldRenderer: React.FC<PropertyFieldRendererProps> = ({
  field,
  value,
  onChange,
  onMultiChange,
}) => {
  switch (field.type) {
    case 'text':
      return (
        <DebouncedInput
          label={field.label}
          value={(value as string) || ''}
          onChange={onChange}
          placeholder={field.placeholder}
        />
      );

    case 'number':
      return (
        <NumberInput
          label={field.label}
          value={(value as number) ?? 0}
          onChange={onChange}
          min={field.min}
          max={field.max}
          step={field.step}
        />
      );

    case 'boolean':
      return (
        <BooleanInput
          label={field.label}
          value={(value as boolean) || false}
          onChange={onChange}
          description={field.description}
        />
      );

    case 'select':
      return (
        <SelectInput
          label={field.label}
          value={(value as string) || field.options[0]?.value || ''}
          onChange={onChange}
          options={field.options}
        />
      );

    case 'button-group':
      return (
        <ButtonGroupInput
          label={field.label}
          value={(value as string) || field.options[0]?.value || ''}
          onChange={onChange}
          options={field.options}
        />
      );

    case 'color':
      return (
        <ColorInput
          label={field.label}
          value={(value as string) || ''}
          onChange={onChange}
        />
      );

    case 'slider':
      return (
        <SliderInput
          label={field.label}
          value={(value as number) ?? field.min}
          onChange={onChange}
          min={field.min}
          max={field.max}
          step={field.step}
        />
      );

    case 'link-type':
      return (
        <LinkTypeSwitcherInput
          value={(value as string) || 'url'}
          onChange={(val) => {
            onChange(val);
            if (val === 'page' && onMultiChange) {
              onMultiChange({ linkType: 'page' });
            } else if (val === 'url' && onMultiChange) {
              onMultiChange({ linkType: 'url', pageId: undefined, pageSlug: undefined });
            }
          }}
        />
      );

    case 'page-select':
      return (
        <PageSelectInput
          label={field.label}
          value={(value as string) || ''}
          onChange={(pageId, pageSlug, _pageName) => {
            if (onMultiChange) {
              onMultiChange({ pageId, pageSlug, href: pageSlug === '' ? '/' : `/${pageSlug}` });
            }
          }}
        />
      );

    case 'icon-search':
      return (
        <IconSearchInput
          label={field.label}
          value={(value as string) || ''}
          onChange={onChange}
        />
      );

    default:
      return null;
  }
};

// =============================================================================
// PROPERTIES PANEL - Main Component
// =============================================================================

export const PropertiesPanel: React.FC = () => {
  const selectedNode = useSelectedNode();
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const addNode = useBuilderStore((state) => state.addNode);
  const swapSectionVariant = useBuilderStore((state) => state.swapSectionVariant);

  // No selection state
  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
        <p className="text-xs">Select an element to edit properties</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b">
        <h3 className="font-semibold text-sm">
          {selectedNode.type === 'SECTION' ? 'Section' : 'Component'}
          <span className="text-xs font-normal text-muted-foreground ml-1">
            Properties
          </span>
        </h3>
        <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono">
          #{selectedNode.id.slice(0, 8)}
        </span>
      </div>

      {/* Render appropriate panel based on node type */}
      {isSectionNode(selectedNode) && (
        <SectionPropertiesPanel
          node={selectedNode}
          onUpdateSettings={(data) => updateSettings(selectedNode.id, data)}
          onSwapVariant={(variantId) => swapSectionVariant(selectedNode.id, variantId)}
          onAddNode={(slotName, node) => addNode(selectedNode.id, slotName, node)}
        />
      )}

      {isComponentNode(selectedNode) && (
        <ComponentPropertiesPanel
          node={selectedNode}
          onUpdateProps={(data) => updateSettings(selectedNode.id, data)}
        />
      )}
    </div>
  );
};

// =============================================================================
// SECTION PROPERTIES PANEL
// =============================================================================















// =============================================================================
// COMPONENT PROPERTIES PANEL
// =============================================================================

interface ComponentPropertiesPanelProps {
  node: BuilderNode;
  onUpdateProps: (data: Record<string, unknown>) => void;
}

const ComponentPropertiesPanel: React.FC<ComponentPropertiesPanelProps> = ({
  node,
  onUpdateProps,
}) => {
  if (!isComponentNode(node)) return null;

  const schema = COMPONENT_PROP_SCHEMAS[node.componentType] || [];
  const isTextComponent = node.componentType === 'text';
  const textType = (node.props.as as 'heading' | 'paragraph' | 'eyebrow') || 'paragraph';
  const isLinkComponent = node.componentType === 'link';
  const linkType = (node.props.linkType as string) || 'url';

  const filteredSchema = isLinkComponent
    ? schema.filter((field) => {
      if (field.key === 'href' && linkType === 'page') return false;
      if (field.key === 'pageId' && linkType === 'url') return false;
      return true;
    })
    : schema;

  const handleMultiChange = (data: Record<string, unknown>) => {
    onUpdateProps(data);
  };

  return (
    <>
      {/* Component Type */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase">
          Component Type
        </Label>
        <span className="text-sm font-medium capitalize">{node.componentType}</span>
      </div>

      <Separator className="my-4" />

      {/* Dynamic Props based on schema */}
      <div className="space-y-1">
        <Label className="text-xs font-semibold text-muted-foreground uppercase">
          Properties
        </Label>

        {filteredSchema.map((field) => (
          <PropertyFieldRenderer
            key={field.key}
            field={field}
            value={node.props[field.key]}
            onChange={(val) => onUpdateProps({ [field.key]: val })}
            onMultiChange={isLinkComponent ? handleMultiChange : undefined}
          />
        ))}

        {/* Custom size selector for text components */}
        {isTextComponent && (
          <TextSizeSelector
            textType={textType}
            value={(node.props.size as string) || ''}
            onChange={(val) => onUpdateProps({ size: val })}
          />
        )}

        {filteredSchema.length === 0 && (
          <p className="text-xs text-muted-foreground italic">
            No editable properties
          </p>
        )}
      </div>
    </>
  );
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Returns default props for a component type.
 */
