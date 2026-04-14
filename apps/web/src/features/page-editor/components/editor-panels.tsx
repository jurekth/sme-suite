import React, { useState, useEffect } from 'react';
import { useBuilderStore, useSelectedNode } from '@f/page-editor/lib/store';
import { 
  type BuilderNode, 
  type ComponentVariant,
  isSectionNode,
  isComponentNode 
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Plus, RefreshCw, MoreHorizontal, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { getVariantsForSectionType } from '../lib/section-catalog';

// =============================================================================
// PROPERTY FIELD TYPES
// =============================================================================

type PropFieldType = 'text' | 'number' | 'boolean' | 'select' | 'button-group' | 'color' | 'slider';

interface BasePropField {
  key: string;
  label: string;
  type: PropFieldType;
  placeholder?: string;
}

interface TextPropField extends BasePropField {
  type: 'text';
}

interface NumberPropField extends BasePropField {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

interface BooleanPropField extends BasePropField {
  type: 'boolean';
  description?: string;
}

interface SelectPropField extends BasePropField {
  type: 'select';
  options: Array<{ value: string; label: string }>;
}

interface ButtonGroupPropField extends BasePropField {
  type: 'button-group';
  options: Array<{ value: string; label: string }>;
}

interface ColorPropField extends BasePropField {
  type: 'color';
}

interface SliderPropField extends BasePropField {
  type: 'slider';
  min: number;
  max: number;
  step?: number;
}

type PropField = TextPropField | NumberPropField | BooleanPropField | SelectPropField | ButtonGroupPropField | ColorPropField | SliderPropField;

// =============================================================================
// SECTION PROP SCHEMAS (keyed by variantId)
// =============================================================================

/**
 * Common settings fields shared by all sections.
 * These are layout/configuration settings, NOT content.
 * Text content is now slot-based and edited inline.
 */
const COMMON_SECTION_FIELDS: PropField[] = [
  { key: 'htmlId', label: 'HTML ID', type: 'text', placeholder: 'section-id' },
  { key: 'backgroundImage', label: 'Background Image', type: 'text', placeholder: 'https://...' },
  { key: 'backgroundColor', label: 'Background Color', type: 'color' },
];

/**
 * Variant-specific fields for sections.
 * These are layout/configuration settings unique to each variant.
 * 
 * Architecture Note:
 * - Keyed by variantId (e.g., 'hero-split') not sectionType (e.g., 'hero')
 * - This allows different variants of the same type to have different settings
 * - Empty array means no variant-specific settings
 */
const SECTION_VARIANT_FIELDS: Record<string, PropField[]> = {
  // Hero variants
  'hero-background': [
    { 
      key: 'alignment', 
      label: 'Alignment', 
      type: 'button-group',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'center', label: 'Center' },
        { value: 'right', label: 'Right' },
      ]
    },
    { 
      key: 'minHeight', 
      label: 'Height', 
      type: 'select',
      options: [
        { value: 'screen', label: 'Full Screen' },
        { value: 'large', label: 'Large (85vh)' },
        { value: 'medium', label: 'Medium (65vh)' },
      ]
    },
    { 
      key: 'overlayColor', 
      label: 'Overlay Color', 
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
        { value: 'primary', label: 'Primary' },
      ]
    },
    { 
      key: 'overlayOpacity', 
      label: 'Overlay Opacity', 
      type: 'slider',
      min: 0,
      max: 100,
      step: 10
    },
  ],
  'hero-centered': [
    { 
      key: 'alignment', 
      label: 'Alignment', 
      type: 'button-group',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'center', label: 'Center' },
        { value: 'right', label: 'Right' },
      ]
    },
  ],
  'hero-split': [
    { 
      key: 'mediaPosition', 
      label: 'Media Position', 
      type: 'button-group',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
      ]
    },
  ],

  // Features variants
  'features-grid': [],
  'features-list': [],

  // CTA variants
  'cta-banner': [],
  'cta-card': [],

  // Footer variants
  'footer-simple': [],
  'footer-columns': [],

  // Content variants
  'content-text': [],
  'content-with-image': [
    { 
      key: 'mediaPosition', 
      label: 'Image Position', 
      type: 'button-group',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
      ]
    },
  ],

  // Testimonials variants
  'testimonials-grid': [],

  // Stats variants
  'stats-row': [],

  // Logos variants
  'logos-cloud': [],

  // Blog variants
  'blog-grid': [
    {
      key: 'columns',
      label: 'Columns',
      type: 'button-group',
      options: [
        { value: '2', label: '2' },
        { value: '3', label: '3' },
      ]
    },
  ],
  'blog-featured': [],
};

/**
 * Gets the full schema for a section variant.
 * Combines common fields with variant-specific fields.
 */
function getSectionSchema(variantId: string): PropField[] {
  const variantFields = SECTION_VARIANT_FIELDS[variantId] || [];
  return [...COMMON_SECTION_FIELDS, ...variantFields];
}

// =============================================================================
// PROP SCHEMAS FOR EACH COMPONENT TYPE
// =============================================================================

const COMPONENT_PROP_SCHEMAS: Record<ComponentVariant, PropField[]> = {
  button: [
    { key: 'label', label: 'Label', type: 'text', placeholder: 'Button text...' },
    { 
      key: 'variant', 
      label: 'Variant', 
      type: 'button-group',
      options: [
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' },
        { value: 'outline', label: 'Outline' },
        { value: 'ghost', label: 'Ghost' },
      ]
    },
    { 
      key: 'size', 
      label: 'Size', 
      type: 'button-group',
      options: [
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
      ]
    },
    { key: 'disabled', label: 'Disabled', type: 'boolean', description: 'Make button non-interactive' },
  ],

  badge: [
    { key: 'label', label: 'Label', type: 'text', placeholder: 'Badge text...' },
    { 
      key: 'variant', 
      label: 'Variant', 
      type: 'button-group',
      options: [
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' },
        { value: 'accent', label: 'Accent' },
        { value: 'outline', label: 'Outline' },
      ]
    },
    { 
      key: 'size', 
      label: 'Size', 
      type: 'button-group',
      options: [
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
      ]
    },
  ],

  link: [
    { key: 'label', label: 'Label', type: 'text', placeholder: 'Link text...' },
    { key: 'href', label: 'URL', type: 'text', placeholder: 'https://...' },
    { 
      key: 'variant', 
      label: 'Variant', 
      type: 'select',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'muted', label: 'Muted' },
        { value: 'primary', label: 'Primary' },
        { value: 'underline', label: 'Underline' },
      ]
    },
    { 
      key: 'size', 
      label: 'Size', 
      type: 'button-group',
      options: [
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
      ]
    },
    { key: 'openInNewTab', label: 'Open in new tab', type: 'boolean' },
  ],

  text: [
    { key: 'content', label: 'Content', type: 'text', placeholder: 'Enter text...' },
    { 
      key: 'as', 
      label: 'Type', 
      type: 'button-group',
      options: [
        { value: 'heading', label: 'Heading' },
        { value: 'paragraph', label: 'Paragraph' },
        { value: 'eyebrow', label: 'Eyebrow' },
      ]
    },
    // Size is handled by custom TextSizeSelector component
    { 
      key: 'align', 
      label: 'Alignment', 
      type: 'button-group',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'center', label: 'Center' },
        { value: 'right', label: 'Right' },
      ]
    },
  ],

  image: [
    { key: 'src', label: 'Source URL', type: 'text', placeholder: 'https://...' },
    { key: 'alt', label: 'Alt Text', type: 'text', placeholder: 'Image description...' },
    { key: 'caption', label: 'Caption', type: 'text', placeholder: 'Optional caption...' },
    { 
      key: 'aspectRatio', 
      label: 'Aspect Ratio', 
      type: 'select',
      options: [
        { value: 'auto', label: 'Auto' },
        { value: 'square', label: 'Square (1:1)' },
        { value: '16/9', label: 'Widescreen (16:9)' },
        { value: '4/3', label: 'Standard (4:3)' },
        { value: '3/2', label: 'Photo (3:2)' },
        { value: '21/9', label: 'Ultrawide (21:9)' },
      ]
    },
    { 
      key: 'objectFit', 
      label: 'Object Fit', 
      type: 'select',
      options: [
        { value: 'cover', label: 'Cover' },
        { value: 'contain', label: 'Contain' },
        { value: 'fill', label: 'Fill' },
        { value: 'none', label: 'None' },
      ]
    },
    { 
      key: 'rounded', 
      label: 'Rounded', 
      type: 'button-group',
      options: [
        { value: 'none', label: 'None' },
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
        { value: 'full', label: 'Full' },
      ]
    },
  ],

  icon: [
    { key: 'name', label: 'Icon Name', type: 'text', placeholder: 'e.g., ArrowRight, Star, Check' },
    { 
      key: 'size', 
      label: 'Size', 
      type: 'button-group',
      options: [
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
        { value: 'xl', label: 'XL' },
      ]
    },
    { 
      key: 'color', 
      label: 'Color', 
      type: 'select',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'muted', label: 'Muted' },
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' },
        { value: 'accent', label: 'Accent' },
      ]
    },
    { key: 'strokeWidth', label: 'Stroke Width', type: 'number', min: 1, max: 4, step: 0.5 },
  ],

  divider: [
    { 
      key: 'orientation', 
      label: 'Orientation', 
      type: 'button-group',
      options: [
        { value: 'horizontal', label: 'Horizontal' },
        { value: 'vertical', label: 'Vertical' },
      ]
    },
    { 
      key: 'variant', 
      label: 'Style', 
      type: 'button-group',
      options: [
        { value: 'solid', label: 'Solid' },
        { value: 'dashed', label: 'Dashed' },
        { value: 'dotted', label: 'Dotted' },
      ]
    },
    { 
      key: 'thickness', 
      label: 'Thickness', 
      type: 'button-group',
      options: [
        { value: 'thin', label: 'Thin' },
        { value: 'medium', label: 'Medium' },
        { value: 'thick', label: 'Thick' },
      ]
    },
    { 
      key: 'color', 
      label: 'Color', 
      type: 'select',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'muted', label: 'Muted' },
        { value: 'primary', label: 'Primary' },
        { value: 'accent', label: 'Accent' },
      ]
    },
    { 
      key: 'length', 
      label: 'Length', 
      type: 'select',
      options: [
        { value: 'full', label: 'Full' },
        { value: '3/4', label: '75%' },
        { value: '1/2', label: '50%' },
        { value: '1/4', label: '25%' },
      ]
    },
    { 
      key: 'spacing', 
      label: 'Spacing', 
      type: 'button-group',
      options: [
        { value: 'sm', label: 'S' },
        { value: 'md', label: 'M' },
        { value: 'lg', label: 'L' },
      ]
    },
  ],

  'blog-post-card': [
    { key: 'title', label: 'Title', type: 'text', placeholder: 'Post title...' },
    { key: 'excerpt', label: 'Excerpt', type: 'text', placeholder: 'Short summary...' },
    { key: 'category', label: 'Category', type: 'text', placeholder: 'News' },
    { key: 'date', label: 'Date', type: 'text', placeholder: 'Apr 14, 2026' },
    { key: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read' },
    { key: 'author', label: 'Author', type: 'text', placeholder: 'Editorial Team' },
    { key: 'href', label: 'URL', type: 'text', placeholder: '/blog/post' },
    { key: 'src', label: 'Image URL', type: 'text', placeholder: 'https://...' },
    { key: 'alt', label: 'Image Alt', type: 'text', placeholder: 'Blog post image' },
  ],

  'blog-post-meta': [
    { key: 'category', label: 'Category', type: 'text', placeholder: 'News' },
    { key: 'date', label: 'Date', type: 'text', placeholder: 'Apr 14, 2026' },
    { key: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read' },
    { key: 'author', label: 'Author', type: 'text', placeholder: 'Editorial Team' },
  ],
};

// =============================================================================
// REUSABLE PROPERTY FIELD COMPONENTS
// =============================================================================

interface ColorInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
}

const ColorInput: React.FC<ColorInputProps> = ({ value, onChange, label }) => {
  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex gap-2">
        <Input
          type="color"
          value={value || '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 p-1 cursor-pointer"
        />
        <Input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#ffffff"
          className="h-8 text-xs flex-1"
        />
      </div>
    </div>
  );
};

interface SliderInputProps {
  value: number;
  onChange: (val: number) => void;
  label: string;
  min: number;
  max: number;
  step?: number;
}

const SliderInput: React.FC<SliderInputProps> = ({ value, onChange, label, min, max, step }) => {
  return (
    <div className="space-y-3 mb-4">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
        <span className="text-xs text-muted-foreground">{value}</span>
      </div>
      <Slider
        value={[typeof value === 'number' ? value : min]}
        onValueChange={([val]) => onChange(val)}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
};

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

interface NumberInputProps {
  value: number;
  onChange: (val: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
}

const NumberInput: React.FC<NumberInputProps> = ({ 
  value, 
  onChange, 
  label,
  min,
  max,
  step = 1,
}) => {
  const [localValue, setLocalValue] = useState(value?.toString() || '');

  useEffect(() => { 
    setLocalValue(value?.toString() || ''); 
  }, [value]);

  const handleBlur = () => {
    const num = parseFloat(localValue);
    if (!isNaN(num) && num !== value) {
      onChange(num);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const num = parseFloat(localValue);
      if (!isNaN(num)) {
        onChange(num);
      }
    }
  };

  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Input
        type="number"
        className="h-8 text-xs bg-background"
        value={localValue}
        min={min}
        max={max}
        step={step}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};

interface BooleanInputProps {
  value: boolean;
  onChange: (val: boolean) => void;
  label: string;
  description?: string;
}

const BooleanInput: React.FC<BooleanInputProps> = ({ 
  value, 
  onChange, 
  label,
  description,
}) => {
  return (
    <div className="flex items-center justify-between mb-3 py-1">
      <div className="space-y-0.5">
        <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
        {description && (
          <p className="text-[10px] text-muted-foreground/70">{description}</p>
        )}
      </div>
      <Switch
        checked={value || false}
        onCheckedChange={onChange}
        className="scale-90"
      />
    </div>
  );
};

interface SelectInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
  options: Array<{ value: string; label: string }>;
}

const SelectInput: React.FC<SelectInputProps> = ({ 
  value, 
  onChange, 
  label,
  options,
}) => {
  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Select value={value || options[0]?.value} onValueChange={onChange}>
        <SelectTrigger className="h-8 text-xs bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className="text-xs">
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

interface ButtonGroupInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
  options: Array<{ value: string; label: string }>;
}

const ButtonGroupInput: React.FC<ButtonGroupInputProps> = ({ 
  value, 
  onChange, 
  label,
  options,
}) => {
  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex gap-1">
        {options.map((opt) => (
          <Button
            key={opt.value}
            variant={value === opt.value ? 'default' : 'outline'}
            size="sm"
            className="h-7 text-xs flex-1 px-2"
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>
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
}

const PropertyFieldRenderer: React.FC<PropertyFieldRendererProps> = ({
  field,
  value,
  onChange,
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

export interface SectionPropertiesPanelProps {
  node: BuilderNode;
  onUpdateSettings: (data: Record<string, unknown>) => void;
  onSwapVariant: (variantId: string) => void;
  onAddNode: (slotName: string, node: BuilderNode) => void;
}

export const SectionPropertiesPanel: React.FC<SectionPropertiesPanelProps> = ({
  node,
  onUpdateSettings,
  onSwapVariant,
  onAddNode,
}) => {
  if (!isSectionNode(node)) return null;

  // Available variants for the current section type
  const variantOptions = getVariantsForSectionType(node.sectionType);
  
  // Get the schema for this specific variant
  const schema = getSectionSchema(node.variantId);

  return (
    <>
      {/* Section Type & Variant */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase">
          Section Type
        </Label>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium capitalize">{node.sectionType}</span>
          <span className="text-xs text-muted-foreground">
            ({node.variantId})
          </span>
        </div>

        {/* Variant Selector */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Swap Variant</Label>
          <div className="grid grid-cols-2 gap-2">
            {variantOptions.map((variant) => (
              <Button
                key={variant.id}
                variant={node.variantId === variant.id ? 'default' : 'outline'}
                size="sm"
                className="h-8 text-xs justify-start"
                onClick={() => onSwapVariant(variant.id)}
              >
                <RefreshCw className="h-3 w-3 mr-1.5 opacity-60" />
                {variant.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Dynamic Settings Fields based on schema */}
      <div className="space-y-1">
        <Label className="text-xs font-semibold text-muted-foreground uppercase">
          Settings
        </Label>

        {schema.map((field) => (
          <PropertyFieldRenderer
            key={field.key}
            field={field}
            value={node.settings[field.key]}
            onChange={(val) => onUpdateSettings({ [field.key]: val })}
          />
        ))}
      </div>

      <Separator className="my-4" />

      {/* Slot Management */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase">
          Add to Slots
        </Label>
        
        {Object.keys(node.slots).map((slotName) => (
          <div key={slotName} className="space-y-2">
            <p className="text-xs text-muted-foreground capitalize">{slotName}</p>
            <div className="grid grid-cols-2 gap-2">
              {(['button', 'badge', 'link'] as ComponentVariant[]).map((componentType) => (
                <Button
                  key={componentType}
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs justify-start"
                  onClick={() => {
                    const newNode: BuilderNode = {
                      id: crypto.randomUUID(),
                      type: 'COMPONENT',
                      parentId: node.id,
                      slotName: slotName,
                      componentType: componentType,
                      props: getDefaultPropsForComponent(componentType),
                    };
                    onAddNode(slotName, newNode);
                  }}
                >
                  <Plus className="h-3 w-3 mr-1.5 opacity-60" />
                  {componentType}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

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

        {schema.map((field) => (
          <PropertyFieldRenderer
            key={field.key}
            field={field}
            value={node.props[field.key]}
            onChange={(val) => onUpdateProps({ [field.key]: val })}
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

        {schema.length === 0 && (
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
function getDefaultPropsForComponent(componentType: ComponentVariant): Record<string, unknown> {
  const defaults: Record<ComponentVariant, Record<string, unknown>> = {
    button: { label: 'Click me', variant: 'primary', size: 'md', disabled: false },
    badge: { label: 'New', variant: 'primary', size: 'md' },
    link: { label: 'Learn more', href: '#', variant: 'default', size: 'md', openInNewTab: false },
    icon: { name: 'Star', size: 'md', color: 'default', strokeWidth: 2 },
    image: { src: '', alt: 'Image', aspectRatio: 'auto', objectFit: 'cover', rounded: 'md' },
    text: { content: 'Text content', as: 'paragraph', size: 'Base', align: 'left' },
    divider: { orientation: 'horizontal', variant: 'solid', thickness: 'thin', color: 'default', length: 'full', spacing: 'md' },
    'blog-post-card': {
      title: 'Blog post title',
      excerpt: 'Short article summary.',
      category: 'News',
      date: 'Apr 14, 2026',
      readTime: '5 min read',
      author: 'Editorial Team',
      href: '#',
      src: '',
      alt: 'Blog post image',
    },
    'blog-post-meta': {
      category: 'News',
      date: 'Apr 14, 2026',
      readTime: '5 min read',
      author: 'Editorial Team',
    },
  };

  return defaults[componentType] || {};
}
