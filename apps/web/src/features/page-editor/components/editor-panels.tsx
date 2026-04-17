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
import { resolveLocale, type LocalizedPropValue } from '@sme-suite/editor-content';
import { useContentLocale } from '../lib/content-locale-context';

// =============================================================================
// PROPERTY FIELD TYPES
// =============================================================================

type PropFieldType = 'text' | 'number' | 'boolean' | 'select' | 'button-group' | 'color' | 'slider' | 'link-type' | 'page-select';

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

interface LinkTypePropField extends BasePropField {
  type: 'link-type';
}

interface PageSelectPropField extends BasePropField {
  type: 'page-select';
}

type PropField = TextPropField | NumberPropField | BooleanPropField | SelectPropField | ButtonGroupPropField | ColorPropField | SliderPropField | LinkTypePropField | PageSelectPropField;

// =============================================================================
// SECTION PROP SCHEMAS (keyed by variantId)
// =============================================================================

interface SectionFieldGroup {
  id: string;
  title: string;
  description: string;
  fields: PropField[];
}

const ALIGNMENT_FIELD: ButtonGroupPropField = {
  key: 'alignment',
  label: 'Alignment',
  type: 'button-group',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
  ],
};

const SIDE_POSITION_FIELD: ButtonGroupPropField = {
  key: 'mediaPosition',
  label: 'Media Position',
  type: 'button-group',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ],
};

const IMAGE_POSITION_FIELD: ButtonGroupPropField = {
  key: 'imagePosition',
  label: 'Image Position',
  type: 'button-group',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ],
};

const FORM_POSITION_FIELD: ButtonGroupPropField = {
  key: 'formPosition',
  label: 'Form Position',
  type: 'button-group',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ],
};

const COLUMNS_2_3_FIELD: ButtonGroupPropField = {
  key: 'columns',
  label: 'Columns',
  type: 'button-group',
  options: [
    { value: '2', label: '2' },
    { value: '3', label: '3' },
  ],
};

const COLUMNS_2_3_4_FIELD: ButtonGroupPropField = {
  key: 'columns',
  label: 'Columns',
  type: 'button-group',
  options: [
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
  ],
};

const BACKGROUND_FIELDS: PropField[] = [
  { key: 'backgroundColor', label: 'Background Color', type: 'color' },
  { key: 'backgroundImage', label: 'Background Image', type: 'text', placeholder: 'https://...' },
];

const ADVANCED_FIELDS: PropField[] = [
  { key: 'htmlId', label: 'Anchor ID', type: 'text', placeholder: 'about-us' },
];

const COMMON_SECTION_GROUPS: SectionFieldGroup[] = [
  {
    id: 'background',
    title: 'Background',
    description: 'Use a color or image when the section needs stronger visual separation.',
    fields: BACKGROUND_FIELDS,
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Use an anchor ID if you want buttons or menus to scroll directly to this section.',
    fields: ADVANCED_FIELDS,
  },
];

const SECTION_VARIANT_GROUPS: Record<string, SectionFieldGroup[]> = {
  'navbar-simple': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Keep the navigation pinned when the page scrolls.',
      fields: [{ key: 'sticky', label: 'Sticky header', type: 'boolean', description: 'Keep the navbar visible while scrolling' }],
    },
  ],
  'hero-background': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Set the text alignment and section height before adjusting visuals.',
      fields: [
        ALIGNMENT_FIELD,
        {
          key: 'minHeight',
          label: 'Height',
          type: 'select',
          options: [
            { value: 'screen', label: 'Full Screen' },
            { value: 'large', label: 'Large (85vh)' },
            { value: 'medium', label: 'Medium (65vh)' },
          ],
        },
      ],
    },
    {
      id: 'overlay',
      title: 'Overlay',
      description: 'Improve contrast so text stays readable over the background media.',
      fields: [
        {
          key: 'overlayColor',
          label: 'Overlay Color',
          type: 'select',
          options: [
            { value: 'dark', label: 'Dark' },
            { value: 'light', label: 'Light' },
            { value: 'primary', label: 'Primary' },
          ],
        },
        {
          key: 'overlayOpacity',
          label: 'Overlay Opacity',
          type: 'slider',
          min: 0,
          max: 100,
          step: 10,
        },
      ],
    },
  ],
  'hero-centered': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Centered heroes usually need only alignment control.',
      fields: [ALIGNMENT_FIELD],
    },
  ],
  'hero-split': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Swap the content and media sides without changing the section template.',
      fields: [SIDE_POSITION_FIELD],
    },
  ],
  'features-grid': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Control the density of the feature cards grid.',
      fields: [COLUMNS_2_3_4_FIELD],
    },
  ],
  'cta-banner': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Use an accent background when this section should feel more promotional.',
      fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
    },
  ],
  'content-text': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Keep text-heavy sections readable by controlling the reading width.',
      fields: [
        {
          key: 'maxWidth',
          label: 'Content Width',
          type: 'select',
          options: [
            { value: 'sm', label: 'Narrow' },
            { value: 'md', label: 'Comfortable' },
            { value: 'lg', label: 'Wide' },
            { value: 'full', label: 'Full Width' },
          ],
        },
      ],
    },
  ],
  'content-with-image': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Swap which side the image sits on.',
      fields: [IMAGE_POSITION_FIELD],
    },
  ],
  'testimonials-grid': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Reduce columns when each testimonial needs more breathing room.',
      fields: [COLUMNS_2_3_FIELD],
    },
  ],
  'stats-row': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Use the accent background when this strip should stand out between sections.',
      fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
    },
  ],
  'pricing-cards': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Choose how many pricing tiers should sit in one row.',
      fields: [COLUMNS_2_3_4_FIELD],
    },
  ],
  'faq-accordion': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Switch to two columns when the FAQ list becomes long.',
      fields: [{ key: 'twoColumn', label: 'Two-column layout', type: 'boolean', description: 'Display the questions in two columns on larger screens' }],
    },
  ],
  'team-grid': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Adjust the number of team cards shown per row.',
      fields: [COLUMNS_2_3_4_FIELD],
    },
  ],
  'gallery-grid': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Control how dense the gallery feels.',
      fields: [
        COLUMNS_2_3_4_FIELD,
        {
          key: 'gap',
          label: 'Gap',
          type: 'button-group',
          options: [
            { value: 'none', label: 'None' },
            { value: 'sm', label: 'S' },
            { value: 'md', label: 'M' },
          ],
        },
      ],
    },
  ],
  'contact-split': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Choose which side the form appears on.',
      fields: [FORM_POSITION_FIELD],
    },
  ],
  'timeline-list': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Left-aligned is simpler; alternating adds more motion.',
      fields: [
        {
          key: 'layout',
          label: 'Timeline Layout',
          type: 'button-group',
          options: [
            { value: 'left', label: 'Left' },
            { value: 'alternating', label: 'Alternating' },
          ],
        },
      ],
    },
  ],
  'newsletter-section': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Turn on the accent background if this signup should read like a strong callout.',
      fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
    },
  ],
  'blog-grid': [
    {
      id: 'layout',
      title: 'Layout',
      description: 'Set how many stories appear across each row.',
      fields: [COLUMNS_2_3_FIELD],
    },
  ],
};

function getSectionFieldGroups(variantId: string): SectionFieldGroup[] {
  return [...(SECTION_VARIANT_GROUPS[variantId] || []), ...COMMON_SECTION_GROUPS]
    .filter((group) => group.fields.length > 0);
}

// =============================================================================
// PROP SCHEMAS FOR EACH COMPONENT TYPE
// =============================================================================

const COMPONENT_PROP_SCHEMAS: Partial<Record<ComponentVariant, PropField[]>> = {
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
    { key: 'linkType', label: 'Link Type', type: 'link-type' },
    { key: 'href', label: 'URL', type: 'text', placeholder: 'https://...' },
    { key: 'pageId', label: 'Page', type: 'page-select' },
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

  video: [
    { key: 'videoSrc', label: 'Video URL', type: 'text', placeholder: 'https://...' },
    {
      key: 'videoProvider',
      label: 'Provider',
      type: 'button-group',
      options: [
        { value: 'self-hosted', label: 'Self-hosted' },
        { value: 'youtube', label: 'YouTube' },
        { value: 'vimeo', label: 'Vimeo' },
      ]
    },
    { key: 'videoId', label: 'Video ID', type: 'text', placeholder: 'YouTube/Vimeo video ID...' },
    { key: 'poster', label: 'Poster Image', type: 'text', placeholder: 'https://...' },
    { key: 'autoplay', label: 'Autoplay', type: 'boolean', description: 'Auto-play video on load' },
    { key: 'muted', label: 'Muted', type: 'boolean', description: 'Mute audio' },
    { key: 'loop', label: 'Loop', type: 'boolean', description: 'Loop playback' },
    { key: 'controls', label: 'Show Controls', type: 'boolean', description: 'Show player controls' },
    {
      key: 'aspectRatio',
      label: 'Aspect Ratio',
      type: 'select',
      options: [
        { value: 'auto', label: 'Auto' },
        { value: '16/9', label: 'Widescreen (16:9)' },
        { value: '4/3', label: 'Standard (4:3)' },
        { value: '1/1', label: 'Square (1:1)' },
        { value: '21/9', label: 'Ultrawide (21:9)' },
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

interface LinkTypeSwitcherProps {
  value: string;
  onChange: (val: string) => void;
}

const LinkTypeSwitcher: React.FC<LinkTypeSwitcherProps> = ({ value, onChange }) => {
  const current = value === 'page' ? 'page' : 'url';
  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">Link Type</Label>
      <div className="flex gap-1">
        <Button
          variant={current === 'url' ? 'default' : 'outline'}
          size="sm"
          className="h-7 text-xs flex-1 px-2"
          onClick={() => onChange('url')}
        >
          URL
        </Button>
        <Button
          variant={current === 'page' ? 'default' : 'outline'}
          size="sm"
          className="h-7 text-xs flex-1 px-2"
          onClick={() => onChange('page')}
        >
          Page
        </Button>
      </div>
    </div>
  );
};

interface PageSelectInputProps {
  value: string;
  onChange: (pageId: string, pageSlug: string, pageName: string) => void;
  label: string;
}

const PageSelectInput: React.FC<PageSelectInputProps> = ({ value, onChange, label }) => {
  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' });
  const { data: pages = [], isLoading } = useQuery(
    orpc.page.getAll.queryOptions({ input: { projectId } })
  );
  const [selectedPageId, setSelectedPageId] = useState(value || '');

  useEffect(() => {
    setSelectedPageId(value || '');
  }, [value]);

  const handleChange = (pageId: string) => {
    setSelectedPageId(pageId);
    const page = pages.find((p) => p.id === pageId);
    if (page) {
      onChange(page.id, page.slug, page.name);
    }
  };

  return (
    <div className="space-y-1.5 mb-3">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Select value={selectedPageId} onValueChange={handleChange}>
        <SelectTrigger className="h-8 text-xs bg-background">
          <SelectValue placeholder={isLoading ? 'Loading pages...' : 'Select a page...'} />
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
        <LinkTypeSwitcher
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

interface SectionInspectorCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

const SectionInspectorCard: React.FC<SectionInspectorCardProps> = ({
  title,
  description,
  children,
  className,
}) => (
  <div className={cn('rounded-[1.25rem] border bg-background/80 p-4', className)}>
    <div className="mb-3 space-y-1">
      <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </Label>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
    {children}
  </div>
);

const QUICK_ADD_BY_SLOT: Record<string, ComponentVariant[]> = {
  body: ['text', 'divider', 'badge'],
  header: ['text', 'badge'],
  actions: ['button', 'link', 'badge'],
  media: ['image', 'video', 'icon'],
  video: ['video', 'image'],
  links: ['link'],
  logo: ['image', 'icon', 'text'],
  social: ['link', 'icon'],
  info: ['text', 'link', 'badge'],
  form: ['text', 'button'],
  default: ['text', 'button', 'image'],
};

function formatSlotLabel(slotName: string): string {
  return slotName
    .split(/[-_]/g)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getLocalizedPreview(
  value: unknown,
  currentLocale: string,
  fallbackLocale: string,
): string {
  const resolved = resolveLocale(
    value as LocalizedPropValue | undefined,
    currentLocale,
    fallbackLocale,
  ).trim();

  return resolved;
}

function getComponentTypeLabel(componentType: ComponentVariant): string {
  switch (componentType) {
    case 'blog-post-card':
      return 'Blog Card';
    case 'blog-post-meta':
      return 'Blog Meta';
    case 'text':
      return 'Text';
    case 'button':
      return 'Button';
    case 'link':
      return 'Link';
    case 'badge':
      return 'Badge';
    case 'image':
      return 'Image';
    case 'video':
      return 'Video';
    case 'icon':
      return 'Icon';
    case 'divider':
      return 'Divider';
    default:
      return componentType;
  }
}

function getNodeChipLabel(
  node: BuilderNode,
  currentLocale: string,
  fallbackLocale: string,
): string {
  if (!isComponentNode(node)) {
    return 'Section';
  }

  const content =
    getLocalizedPreview(node.props.content, currentLocale, fallbackLocale) ||
    getLocalizedPreview(node.props.label, currentLocale, fallbackLocale) ||
    getLocalizedPreview(node.props.title, currentLocale, fallbackLocale) ||
    getLocalizedPreview(node.props.excerpt, currentLocale, fallbackLocale) ||
    getLocalizedPreview(node.props.alt, currentLocale, fallbackLocale) ||
    (typeof node.props.href === 'string' ? node.props.href : '');

  if (!content) {
    return getComponentTypeLabel(node.componentType);
  }

  return content.length > 36 ? `${content.slice(0, 33)}...` : content;
}

function getQuickAddOptions(sectionType: string, slotName: string): ComponentVariant[] {
  if (sectionType === 'blog' && (slotName === 'items' || slotName === 'featured')) {
    return ['blog-post-card', 'blog-post-meta'];
  }

  return QUICK_ADD_BY_SLOT[slotName] || QUICK_ADD_BY_SLOT.default;
}

function getSlotInspectorHint(slotName: string): string {
  if (slotName === 'items' || slotName === 'featured') {
    return 'Drag to define the repeating content order for this pattern.';
  }

  return 'Drag to reorder this slot and select an item to edit its content.';
}

function SortableSlotItem({
  node,
  index,
  currentLocale,
  defaultLocale,
  isSelected,
  onSelect,
  onDelete,
}: {
  node: BuilderNode;
  index: number;
  currentLocale: string;
  defaultLocale: string;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const itemLabel = isComponentNode(node)
    ? getComponentTypeLabel(node.componentType)
    : 'Section';
  const preview = getNodeChipLabel(node, currentLocale, defaultLocale);

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        'group flex items-center gap-2 rounded-xl border bg-background p-2 text-left transition-colors',
        'hover:border-primary/30 hover:bg-primary/5',
        isSelected && 'border-primary/40 bg-primary/5',
        isDragging && 'shadow-md',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="text-muted-foreground/50 hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
        onClick={(event) => event.stopPropagation()}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground">
        {index + 1}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium">{itemLabel}</div>
        <div className="truncate text-xs text-muted-foreground">{preview}</div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
        onClick={onDelete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

function SlotInspectorList({
  sectionId,
  slotName,
  slotNodes,
}: {
  sectionId: string;
  slotName: string;
  slotNodes: BuilderNode[];
}) {
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const moveNode = useBuilderStore((state) => state.moveNode);
  const removeNode = useBuilderStore((state) => state.removeNode);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const { currentLocale, defaultLocale } = useContentLocale();
  const itemIds = slotNodes.map((slotNode) => slotNode.id);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = itemIds.indexOf(String(active.id));
      const newIndex = itemIds.indexOf(String(over.id));
      if (oldIndex === -1 || newIndex === -1) return;

      moveNode({
        nodeId: String(active.id),
        targetParentId: sectionId,
        targetSlotName: slotName,
        targetIndex: newIndex,
      });
    },
    [itemIds, moveNode, sectionId, slotName],
  );

  if (slotNodes.length === 0) {
    return (
      <p className="mt-3 text-xs italic text-muted-foreground">
        No content in this slot yet.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <p className="text-[11px] text-muted-foreground">
        {getSlotInspectorHint(slotName)}
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {slotNodes.map((slotNode, index) => (
              <SortableSlotItem
                key={slotNode.id}
                node={slotNode}
                index={index}
                currentLocale={currentLocale}
                defaultLocale={defaultLocale}
                isSelected={selectedNodeId === slotNode.id}
                onSelect={() => selectNode(slotNode.id)}
                onDelete={(event) => {
                  event.stopPropagation();
                  removeNode(slotNode.id);
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

export const SectionPropertiesPanel: React.FC<SectionPropertiesPanelProps> = ({
  node,
  onUpdateSettings,
  onSwapVariant,
  onAddNode,
}) => {
  if (!isSectionNode(node)) return null;

  const variantOptions = getVariantsForSectionType(node.sectionType);
  const variantMeta = getVariantById(node.variantId);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const fieldGroups = getSectionFieldGroups(node.variantId);
  const primaryGroups = fieldGroups.filter(
    (group) => group.id !== 'background' && group.id !== 'advanced'
  );
  const backgroundGroup = fieldGroups.find((group) => group.id === 'background');
  const advancedGroup = fieldGroups.find((group) => group.id === 'advanced');
  const slotEntries = Object.entries(node.slots);
  const itemCount = slotEntries.reduce((count, [, ids]) => count + ids.length, 0);

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-[1.5rem] border bg-muted/20 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Section Inspector
            </p>
            <h3 className="text-base font-semibold">
              {variantMeta?.name || formatSlotLabel(node.sectionType)}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {variantMeta?.description || 'Adjust the layout, background, and content structure for this section.'}
            </p>
          </div>
          <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            {itemCount} item{itemCount === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            {formatSlotLabel(node.sectionType)}
          </span>
          <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            {slotEntries.length} slot{slotEntries.length === 1 ? '' : 's'}
          </span>
          <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            {variantOptions.length} layout{variantOptions.length === 1 ? '' : 's'}
          </span>
          {typeof node.settings.htmlId === 'string' && node.settings.htmlId.length > 0 && (
            <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] font-mono text-muted-foreground">
              #{node.settings.htmlId}
            </span>
          )}
        </div>
      </div>

      <SectionInspectorCard
        title="Layout"
        description="Popular builders keep section-level controls focused on layout first. Switch the section template here, then tune only the structural options that matter."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {variantOptions.map((variant) => (
              <Button
                key={variant.id}
                variant={node.variantId === variant.id ? 'default' : 'outline'}
                size="sm"
                className="h-auto justify-start rounded-xl px-3 py-2 text-left"
                onClick={() => onSwapVariant(variant.id)}
              >
                <div className="flex items-start gap-2">
                  <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-60" />
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium">{variant.name}</div>
                    <div className="text-[10px] text-current/70">{variant.id}</div>
                  </div>
                </div>
              </Button>
            ))}
          </div>

          {primaryGroups.length > 0 ? (
            primaryGroups.map((group) => (
              <div key={group.id} className="rounded-xl border bg-muted/20 p-3">
                <div className="mb-3 space-y-1">
                  <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {group.title}
                  </Label>
                  <p className="text-xs text-muted-foreground">{group.description}</p>
                </div>

                {group.fields.map((field) => (
                  <PropertyFieldRenderer
                    key={field.key}
                    field={field}
                    value={node.settings[field.key]}
                    onChange={(val) => onUpdateSettings({ [field.key]: val })}
                  />
                ))}
              </div>
            ))
          ) : (
            <p className="text-xs italic text-muted-foreground">
              This section layout does not need any extra structural controls.
            </p>
          )}
        </div>
      </SectionInspectorCard>

      {backgroundGroup && (
        <SectionInspectorCard
          title={backgroundGroup.title}
          description={backgroundGroup.description}
        >
          <div className="space-y-1">
            {backgroundGroup.fields.map((field) => (
              <PropertyFieldRenderer
                key={field.key}
                field={field}
                value={node.settings[field.key]}
                onChange={(val) => onUpdateSettings({ [field.key]: val })}
              />
            ))}
          </div>
        </SectionInspectorCard>
      )}

      <SectionInspectorCard
        title="Content Structure"
        description="Sections should expose structure, not full content editing. Jump into a slot item or add the next obvious piece of content."
      >
        <div className="space-y-3">
          {slotEntries.map(([slotName, ids]) => {
            const slotNodes = ids
              .map((id) => nodes[id])
              .filter((slotNode): slotNode is BuilderNode => Boolean(slotNode));
            const quickAddOptions = getQuickAddOptions(node.sectionType, slotName);

            return (
              <div key={slotName} className="rounded-xl border bg-muted/20 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {formatSlotLabel(slotName)}
                    </Label>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ids.length} item{ids.length === 1 ? '' : 's'} in this slot
                    </p>
                  </div>
                  <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    {ids.length}
                  </span>
                </div>

                <SlotInspectorList
                  sectionId={node.id}
                  slotName={slotName}
                  slotNodes={slotNodes}
                />

                <div className="mt-3 flex flex-wrap gap-2">
                  {quickAddOptions.map((componentType) => (
                    <Button
                      key={componentType}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg text-xs"
                      onClick={() => {
                        const newNode: BuilderNode = {
                          id: crypto.randomUUID(),
                          type: 'COMPONENT',
                          parentId: node.id,
                          slotName,
                          componentType,
                          props: getDefaultPropsForComponent(componentType),
                        };

                        onAddNode(slotName, newNode);
                        selectNode(newNode.id);
                      }}
                    >
                      <Plus className="mr-1.5 h-3 w-3 opacity-60" />
                      {getComponentTypeLabel(componentType)}
                    </Button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </SectionInspectorCard>

      {advancedGroup && (
        <SectionInspectorCard
          title={advancedGroup.title}
          description={advancedGroup.description}
        >
          <div className="space-y-1">
            {advancedGroup.fields.map((field) => (
              <PropertyFieldRenderer
                key={field.key}
                field={field}
                value={node.settings[field.key]}
                onChange={(val) => onUpdateSettings({ [field.key]: val })}
              />
            ))}
          </div>
        </SectionInspectorCard>
      )}
    </div>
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
function getDefaultPropsForComponent(componentType: ComponentVariant): Record<string, unknown> {
  const defaults: Partial<Record<ComponentVariant, Record<string, unknown>>> = {
    button: { label: 'Click me', variant: 'primary', size: 'md', disabled: false },
    badge: { label: 'New', variant: 'primary', size: 'md' },
    link: { label: 'Learn more', href: '#', linkType: 'url', variant: 'default', size: 'md', openInNewTab: false },
    icon: { name: 'Star', size: 'md', color: 'default', strokeWidth: 2 },
    image: { src: '', alt: 'Image', aspectRatio: 'auto', objectFit: 'cover', rounded: 'md' },
    video: { videoSrc: '', videoProvider: 'self-hosted', videoId: '', poster: '', autoplay: false, muted: false, loop: false, controls: true, aspectRatio: '16/9', rounded: 'md' },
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
