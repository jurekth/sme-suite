/**
 * BrandingPanel - Sidebar panel for editing brand settings
 * 
 * Modern bento grid design with visual previews.
 * Uses sidebar navigation context for nested views.
 */

import React, { memo, useSyncExternalStore, useCallback } from 'react';
import { useBuilderStore } from '@f/page-editor/lib/store';
import type { Branding, TypeScaleRatio, ButtonStyle } from '@f/page-editor/lib/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSidebarNav } from '@f/page-editor/lib/sidebar-nav-context';
import { ThemeWrapper } from './theme-wrapper';
import { ScrollArea } from '@/components/ui/scroll-area';


// =============================================================================
// PREDEFINED THEMES
// =============================================================================

interface PresetTheme {
  id: string;
  name: string;
  branding: Branding;
}

const PRESET_THEMES: PresetTheme[] = [
  {
    id: 'clean',
    name: 'Clean',
    branding: {
      colors: { primary: '#000000', secondary: '#000000', accent: '#000000', background: '#ffffff', foreground: '#000000' },
      typography: { headingFont: 'Inter', bodyFont: 'Inter', baseSize: 16, typeScale: 'classic' },
      borderRadius: '0.5rem',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'classic-blue',
    name: 'Classic Blue',
    branding: {
      colors: { primary: '#3b82f6', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff', foreground: '#0f172a' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter', baseSize: 16, typeScale: 'distinct' },
      borderRadius: '0.5rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    branding: {
      colors: { primary: '#0d9488', secondary: '#64748b', accent: '#f97316', background: '#ffffff', foreground: '#0f172a' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'DM Sans', baseSize: 16, typeScale: 'balanced' },
      borderRadius: '0.75rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'warm-orange',
    name: 'Warm Orange',
    branding: {
      colors: { primary: '#f97316', secondary: '#78716c', accent: '#eab308', background: '#ffffff', foreground: '#1c1917' },
      typography: { headingFont: 'Syne', bodyFont: 'Poppins', baseSize: 16, typeScale: 'bold' },
      borderRadius: '1rem',
      buttonStyle: 'pill',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'rose-pink',
    name: 'Rose Pink',
    branding: {
      colors: { primary: '#f43f5e', secondary: '#64748b', accent: '#a855f7', background: '#ffffff', foreground: '#0f172a' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Outfit', baseSize: 16, typeScale: 'classic' },
      borderRadius: '0.75rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    branding: {
      colors: { primary: '#16a34a', secondary: '#64748b', accent: '#eab308', background: '#ffffff', foreground: '#052e16' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Lato', baseSize: 16, typeScale: 'compact' },
      borderRadius: '0.5rem',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'midnight-dark',
    name: 'Midnight',
    branding: {
      colors: { primary: '#38bdf8', secondary: '#475569', accent: '#f59e0b', background: '#0f172a', foreground: '#f8fafc' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter', baseSize: 16, typeScale: 'distinct' },
      borderRadius: '0.5rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'vibrant-dark',
    name: 'Vibrant Dark',
    branding: {
      colors: { primary: '#db2777', secondary: '#475569', accent: '#a855f7', background: '#020617', foreground: '#ffffff' },
      typography: { headingFont: 'Syne', bodyFont: 'Plus Jakarta Sans', baseSize: 16, typeScale: 'bold' },
      borderRadius: '1rem',
      buttonStyle: 'pill',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'sunset-dark',
    name: 'Sunset Dark',
    branding: {
      colors: { primary: '#f97316', secondary: '#525252', accent: '#facc15', background: '#18181b', foreground: '#f2f2f2' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'DM Sans', baseSize: 16, typeScale: 'distinct' },
      borderRadius: '0.5rem',
      buttonStyle: 'skeuomorphic',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'elegant-serif',
    name: 'Elegant Serif',
    branding: {
      colors: { primary: '#ca8a04', secondary: '#78716c', accent: '#b45309', background: '#ffffff', foreground: '#292524' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'Lato', baseSize: 16, typeScale: 'bold' },
      borderRadius: '0.25rem',
      buttonStyle: 'outline',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'deep-blue',
    name: 'Deep Blue',
    branding: {
      colors: { primary: '#60a5fa', secondary: '#475569', accent: '#fbbf24', background: '#172554', foreground: '#eff6ff' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter', baseSize: 16, typeScale: 'distinct' },
      borderRadius: '2rem',
      buttonStyle: 'pill',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'neon-night',
    name: 'Neon Night',
    branding: {
      colors: { primary: '#22c55e', secondary: '#52525b', accent: '#f59e0b', background: '#09090b', foreground: '#22c55e' },
      typography: { headingFont: 'Oswald', bodyFont: 'Source Sans 3', baseSize: 16, typeScale: 'bold' },
      borderRadius: '0',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'lavender-cream',
    name: 'Lavender Cream',
    branding: {
      colors: { primary: '#7c3aed', secondary: '#a78bfa', accent: '#f59e0b', background: '#faf5ff', foreground: '#2e1065' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'Nunito Sans', baseSize: 16, typeScale: 'balanced' },
      borderRadius: '1rem',
      buttonStyle: 'pill',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'rustic-earth',
    name: 'Rustic Earth',
    branding: {
      colors: { primary: '#92400e', secondary: '#78716c', accent: '#b45309', background: '#fffbeb', foreground: '#422006' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Lato', baseSize: 16, typeScale: 'classic' },
      borderRadius: '0.25rem',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'arctic-blue',
    name: 'Arctic Blue',
    branding: {
      colors: { primary: '#0284c7', secondary: '#7dd3fc', accent: '#f43f5e', background: '#f0f9ff', foreground: '#0c4a6e' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'DM Sans', baseSize: 16, typeScale: 'distinct' },
      borderRadius: '0.75rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'charcoal-mint',
    name: 'Charcoal Mint',
    branding: {
      colors: { primary: '#10b981', secondary: '#374151', accent: '#fbbf24', background: '#f9fafb', foreground: '#111827' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter', baseSize: 16, typeScale: 'compact' },
      borderRadius: '0.5rem',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'wine-dark',
    name: 'Wine Dark',
    branding: {
      colors: { primary: '#e11d48', secondary: '#475569', accent: '#fbbf24', background: '#1c1917', foreground: '#fce7f3' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'Lato', baseSize: 16, typeScale: 'bold' },
      borderRadius: '0.5rem',
      buttonStyle: 'skeuomorphic',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'sage-natural',
    name: 'Sage Natural',
    branding: {
      colors: { primary: '#4d7c0f', secondary: '#a3a3a3', accent: '#ca8a04', background: '#fefce8', foreground: '#1a2e05' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Source Sans 3', baseSize: 16, typeScale: 'classic' },
      borderRadius: '0.5rem',
      buttonStyle: 'outline',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    branding: {
      colors: { primary: '#f43f5e', secondary: '#52525b', accent: '#06b6d4', background: '#09090b', foreground: '#f9fafb' },
      typography: { headingFont: 'Oswald', bodyFont: 'Plus Jakarta Sans', baseSize: 16, typeScale: 'bold' },
      borderRadius: '0.25rem',
      buttonStyle: 'flat',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'coral-breeze',
    name: 'Coral Breeze',
    branding: {
      colors: { primary: '#fb7185', secondary: '#64748b', accent: '#0ea5e9', background: '#fff1f2', foreground: '#4c0519' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'Outfit', baseSize: 16, typeScale: 'balanced' },
      borderRadius: '1rem',
      buttonStyle: 'pill',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
  {
    id: 'slate-modern',
    name: 'Slate Modern',
    branding: {
      colors: { primary: '#475569', secondary: '#94a3b8', accent: '#6366f1', background: '#ffffff', foreground: '#0f172a' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter', baseSize: 16, typeScale: 'compact' },
      borderRadius: '0.5rem',
      buttonStyle: 'gradient',
      spacing: { containerPadding: '2rem', sectionGap: '4rem' },
    },
  },
];

// =============================================================================
// FONT & RADIUS OPTIONS
// =============================================================================

const DISPLAY_FONT_OPTIONS = [
  { value: 'Instrument Sans', label: 'Instrument Sans' },
  { value: 'Bricolage Grotesque', label: 'Bricolage Grotesque' },
  { value: 'Space Grotesk', label: 'Space Grotesk' },
  { value: 'Syne', label: 'Syne' },
  { value: 'Oswald', label: 'Oswald' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Instrument Serif', label: 'Instrument Serif' }
] as const;

const BODY_FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'DM Sans', label: 'DM Sans' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
  { value: 'Nunito Sans', label: 'Nunito Sans' },
  { value: 'Source Sans 3', label: 'Source Sans 3' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Outfit', label: 'Outfit' },
  { value: 'Merriweather', label: 'Merriweather' }
] as const;

const RADIUS_OPTIONS = [
  { value: '0', label: 'None', preview: '0' },
  { value: '0.25rem', label: 'SM', preview: '4px' },
  { value: '0.5rem', label: 'MD', preview: '8px' },
  { value: '0.75rem', label: 'LG', preview: '12px' },
  { value: '1rem', label: 'XL', preview: '16px' },
  { value: '1.5rem', label: '2XL', preview: '24px' },
  { value: '2rem', label: 'Full', preview: '32px' },
] as const;

const TYPE_SCALE_OPTIONS: { value: TypeScaleRatio; label: string; ratio: string }[] = [
  { value: 'compact', label: 'Compact', ratio: '1.125' },
  { value: 'balanced', label: 'Balanced', ratio: '1.200' },
  { value: 'classic', label: 'Classic', ratio: '1.250' },
  { value: 'distinct', label: 'Distinct', ratio: '1.270' },
  { value: 'bold', label: 'Bold', ratio: '1.3' },
] as const;

// =============================================================================
// STORE HELPERS
// =============================================================================

const getBranding = () => useBuilderStore.getState().branding;
const setBranding = (partial: Partial<Branding>) => useBuilderStore.getState().setBranding(partial);

// =============================================================================
// BENTO CARD - Clickable card that navigates to sub-view
// =============================================================================

interface BentoCardProps {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

const BentoCard = memo<BentoCardProps>(({ title, onClick, children, className }) => (
  <button
    onClick={onClick}
    className={cn(
      'group relative flex flex-col rounded-2xl p-4 bg-muted',
      'hover:bg-muted/80 transition-colors',
      className
    )}
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm font-medium text-muted-foreground">{title}</span>
      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
    </div>
    <div className="flex-1 flex items-center justify-center">
      {children}
    </div>
  </button>
));

BentoCard.displayName = 'BentoCard';

// =============================================================================
// COLORS BENTO CARD - Shows color palette preview
// =============================================================================

const ColorsBentoCard = memo<{ onClick: () => void }>(({ onClick }) => {
  const primary = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.primary
  );
  const secondary = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.secondary
  );
  const accent = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.accent
  );

  return (
    <BentoCard title="Colors" onClick={onClick}>
      <div className="flex -space-x-3">
        <div
          className="w-12 h-12 rounded-full border-4 border-background"
          style={{ backgroundColor: primary }}
        />
        <div
          className="w-12 h-12 rounded-full border-4 border-background"
          style={{ backgroundColor: secondary }}
        />
        <div
          className="w-12 h-12 rounded-full border-4 border-background"
          style={{ backgroundColor: accent }}
        />
      </div>
    </BentoCard>
  );
});

ColorsBentoCard.displayName = 'ColorsBentoCard';

// =============================================================================
// TEXT BENTO CARD - Shows font preview
// =============================================================================

const TextBentoCard = memo<{ onClick: () => void }>(({ onClick }) => {
  const headingFont = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().typography.headingFont
  );
  const bodyFont = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().typography.bodyFont
  );

  return (
    <BentoCard title="Text" onClick={onClick}>
      <div className="flex flex-col items-center gap-0.5">
        <span
          className="text-lg font-semibold text-foreground"
          style={{ fontFamily: headingFont }}
        >
          {headingFont.split(' ')[0]}
        </span>
        <span
          className="text-sm text-muted-foreground"
          style={{ fontFamily: bodyFont }}
        >
          {bodyFont}
        </span>
      </div>
    </BentoCard>
  );
});

TextBentoCard.displayName = 'TextBentoCard';

// =============================================================================
// BUTTONS BENTO CARD - Shows button preview
// =============================================================================

const ButtonsBentoCard = memo<{ onClick: () => void }>(({ onClick }) => {
  const primary = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.primary
  );
  const borderRadius = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().borderRadius
  );
  const buttonStyle = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().buttonStyle
  );

  const previewStyle: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
  };

  if (buttonStyle === 'outline') {
    Object.assign(previewStyle, {
      background: 'transparent',
      borderColor: primary,
      color: primary,
      borderWidth: '2px',
      borderStyle: 'solid',
      borderRadius: borderRadius,
    });
  } else if (buttonStyle === 'skeuomorphic') {
    Object.assign(previewStyle, {
      background: primary,
      color: '#fff',
      borderTop: '1px solid oklch(from ' + primary + ' calc(l + 0.15) c h)',
      borderBottom: '2px solid oklch(from ' + primary + ' calc(l - 0.10) c h)',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)',
      borderRadius: borderRadius,
    });
  } else if (buttonStyle === 'pill') {
    Object.assign(previewStyle, {
      background: primary,
      color: '#fff',
      borderRadius: '9999px',
    });
  } else if (buttonStyle === 'flat') {
    Object.assign(previewStyle, {
      background: primary,
      color: '#fff',
      borderRadius: borderRadius,
    });
  } else {
    Object.assign(previewStyle, {
      background: `linear-gradient(to bottom, oklch(from ${primary} calc(l + 0.08) c h), ${primary})`,
      color: '#fff',
      borderRadius: borderRadius,
      boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
    });
  }

  return (
    <BentoCard title="Buttons" onClick={onClick}>
      <div className="flex flex-col items-center gap-1.5">
        <div
          className="px-5 py-2 text-sm font-medium shadow-sm"
          style={previewStyle}
        >
          Button
        </div>
      </div>
    </BentoCard>
  );
});

ButtonsBentoCard.displayName = 'ButtonsBentoCard';

// =============================================================================
// SPACING BENTO CARD - Shows spacing preview
// =============================================================================

const SpacingBentoCard = memo<{ onClick: () => void }>(({ onClick }) => {
  const borderRadius = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().borderRadius
  );

  return (
    <BentoCard title="Spacing" onClick={onClick}>
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 border-2 border-muted-foreground/30 bg-muted"
          style={{ borderRadius }}
        />
        <div
          className="w-6 h-6 border-2 border-muted-foreground/30 bg-muted"
          style={{ borderRadius }}
        />
        <div
          className="w-4 h-4 border-2 border-muted-foreground/30 bg-muted"
          style={{ borderRadius }}
        />
      </div>
    </BentoCard>
  );
});

SpacingBentoCard.displayName = 'SpacingBentoCard';

// =============================================================================
// COLOR PALETTE EDITOR - Sub-view panel
// =============================================================================

interface ColorChipProps {
  label: string;
  colorKey: keyof Branding['colors'];
}

const ColorChip = memo<ColorChipProps>(({ label, colorKey }) => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors[colorKey]
  );

  const handleChange = useCallback((newValue: string) => {
    const current = getBranding();
    setBranding({
      colors: { ...current.colors, [colorKey]: newValue },
    });
  }, [colorKey]);

  // Determine if the background is light or dark to pick contrasting text
  const isLightColor = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
  };

  const textColor = isLightColor(value) ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)';
  const mutedTextColor = isLightColor(value) ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)';

  return (
    <div
      className="relative rounded-xl p-3 transition-all cursor-pointer overflow-hidden"
      style={{ backgroundColor: value }}
    >
      <input
        type="color"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        title={`Select ${label.toLowerCase()} color`}
      />
      <div className="text-xs font-medium" style={{ color: mutedTextColor }}>
        {label}
      </div>
      <div className="text-xs font-mono mt-1" style={{ color: textColor }}>
        {value}
      </div>
    </div>
  );
});

ColorChip.displayName = 'ColorChip';

// =============================================================================
// COLOR PALETTE PRESETS
// =============================================================================

interface ColorPalettePreset {
  id: string;
  colors: Branding['colors'];
}

const COLOR_PALETTE_PRESETS: ColorPalettePreset[] = [
  // ===== LIGHT MODE PALETTES =====
  // Classic & Professional (neutral backgrounds)
  { id: 'slate-coral', colors: { primary: '#1e293b', secondary: '#f43f5e', accent: '#06b6d4', background: '#ffffff', foreground: '#0f172a' } },
  { id: 'navy-gold', colors: { primary: '#1e3a8a', secondary: '#eab308', accent: '#ec4899', background: '#ffffff', foreground: '#1e3a8a' } },
  { id: 'charcoal-lime', colors: { primary: '#374151', secondary: '#84cc16', accent: '#f97316', background: '#fafafa', foreground: '#111827' } },
  { id: 'indigo-amber', colors: { primary: '#4f46e5', secondary: '#f59e0b', accent: '#10b981', background: '#ffffff', foreground: '#1e1b4b' } },

  // Bold Contrasts (neutral backgrounds)
  { id: 'purple-orange', colors: { primary: '#7c3aed', secondary: '#f97316', accent: '#22d3ee', background: '#ffffff', foreground: '#4c1d95' } },
  { id: 'teal-pink', colors: { primary: '#0d9488', secondary: '#ec4899', accent: '#fbbf24', background: '#fafafa', foreground: '#134e4a' } },
  { id: 'blue-red', colors: { primary: '#2563eb', secondary: '#dc2626', accent: '#facc15', background: '#ffffff', foreground: '#1e3a8a' } },
  { id: 'green-purple', colors: { primary: '#16a34a', secondary: '#a855f7', accent: '#f43f5e', background: '#ffffff', foreground: '#14532d' } },

  // Warm & Vibrant (some with tinted backgrounds)
  { id: 'sunset-ocean', colors: { primary: '#ea580c', secondary: '#0ea5e9', accent: '#fbbf24', background: '#ffffff', foreground: '#9a3412' } },
  { id: 'coral-teal', colors: { primary: '#f43f5e', secondary: '#14b8a6', accent: '#8b5cf6', background: '#fffbeb', foreground: '#881337' } },
  { id: 'magenta-cyan', colors: { primary: '#db2777', secondary: '#06b6d4', accent: '#84cc16', background: '#ffffff', foreground: '#831843' } },
  { id: 'amber-violet', colors: { primary: '#d97706', secondary: '#7c3aed', accent: '#10b981', background: '#fefce8', foreground: '#78350f' } },

  // Cool & Fresh (neutral backgrounds)
  { id: 'ocean-fire', colors: { primary: '#0369a1', secondary: '#ef4444', accent: '#22c55e', background: '#ffffff', foreground: '#0c4a6e' } },
  { id: 'mint-berry', colors: { primary: '#059669', secondary: '#be185d', accent: '#fbbf24', background: '#fafafa', foreground: '#064e3b' } },
  { id: 'sky-rust', colors: { primary: '#0284c7', secondary: '#c2410c', accent: '#a855f7', background: '#ffffff', foreground: '#075985' } },
  { id: 'emerald-rose', colors: { primary: '#10b981', secondary: '#f43f5e', accent: '#3b82f6', background: '#ffffff', foreground: '#064e3b' } },

  // Playful & Creative (some with tinted backgrounds)
  { id: 'candy-mix', colors: { primary: '#e11d48', secondary: '#8b5cf6', accent: '#06b6d4', background: '#ffffff', foreground: '#881337' } },
  { id: 'tropical', colors: { primary: '#0891b2', secondary: '#f97316', accent: '#22c55e', background: '#ecfdf5', foreground: '#164e63' } },
  { id: 'berry-lime', colors: { primary: '#a21caf', secondary: '#65a30d', accent: '#f59e0b', background: '#ffffff', foreground: '#701a75' } },
  { id: 'peach-ocean', colors: { primary: '#fb923c', secondary: '#0ea5e9', accent: '#c026d3', background: '#fff7ed', foreground: '#9a3412' } },

  // ===== DARK MODE PALETTES =====
  // Deep Contrast (dark backgrounds)
  { id: 'midnight-fire', colors: { primary: '#3b82f6', secondary: '#ef4444', accent: '#22c55e', background: '#0f172a', foreground: '#f1f5f9' } },
  { id: 'obsidian-gold', colors: { primary: '#8b5cf6', secondary: '#eab308', accent: '#ec4899', background: '#09090b', foreground: '#fafafa' } },
  { id: 'void-coral', colors: { primary: '#06b6d4', secondary: '#f43f5e', accent: '#a3e635', background: '#0a0a0a', foreground: '#e2e8f0' } },
  { id: 'shadow-sun', colors: { primary: '#a855f7', secondary: '#f97316', accent: '#22d3ee', background: '#0f0f0f', foreground: '#f5f3ff' } },

  // Neon & Cyber (pure dark backgrounds)
  { id: 'neon-split', colors: { primary: '#22c55e', secondary: '#f43f5e', accent: '#3b82f6', background: '#0a0a0a', foreground: '#f0fdf4' } },
  { id: 'cyber-clash', colors: { primary: '#f43f5e', secondary: '#06b6d4', accent: '#fbbf24', background: '#0f0f0f', foreground: '#f9fafb' } },
  { id: 'electric-duo', colors: { primary: '#3b82f6', secondary: '#f59e0b', accent: '#ec4899', background: '#020617', foreground: '#e0f2fe' } },
  { id: 'aurora-mix', colors: { primary: '#14b8a6', secondary: '#c026d3', accent: '#facc15', background: '#0f172a', foreground: '#ccfbf1' } },

  // Warm Dark (some with tinted dark backgrounds)
  { id: 'ember-ice', colors: { primary: '#f97316', secondary: '#38bdf8', accent: '#a855f7', background: '#0c0a09', foreground: '#fff7ed' } },
  { id: 'crimson-teal', colors: { primary: '#ef4444', secondary: '#2dd4bf', accent: '#fbbf24', background: '#0f172a', foreground: '#fef2f2' } },
  { id: 'copper-violet', colors: { primary: '#ea580c', secondary: '#8b5cf6', accent: '#22c55e', background: '#1c1917', foreground: '#ffedd5' } },
  { id: 'wine-gold', colors: { primary: '#be123c', secondary: '#eab308', accent: '#06b6d4', background: '#18181b', foreground: '#ffe4e6' } },

  // Cool Dark (standard dark backgrounds)
  { id: 'arctic-ember', colors: { primary: '#0ea5e9', secondary: '#f97316', accent: '#a855f7', background: '#0f172a', foreground: '#e0f2fe' } },
  { id: 'forest-coral', colors: { primary: '#10b981', secondary: '#f43f5e', accent: '#fbbf24', background: '#0a0a0a', foreground: '#d1fae5' } },
  { id: 'sapphire-gold', colors: { primary: '#2563eb', secondary: '#eab308', accent: '#ec4899', background: '#09090b', foreground: '#dbeafe' } },
  { id: 'teal-magenta', colors: { primary: '#14b8a6', secondary: '#db2777', accent: '#84cc16', background: '#0f172a', foreground: '#ccfbf1' } },

  // High Impact (dark backgrounds)
  { id: 'mono-pop', colors: { primary: '#f8fafc', secondary: '#f43f5e', accent: '#22c55e', background: '#0f172a', foreground: '#f8fafc' } },
  { id: 'gold-electric', colors: { primary: '#fbbf24', secondary: '#3b82f6', accent: '#ec4899', background: '#0a0a0a', foreground: '#fef3c7' } },
  { id: 'ice-fire', colors: { primary: '#38bdf8', secondary: '#ef4444', accent: '#a3e635', background: '#0f172a', foreground: '#f0f9ff' } },
  { id: 'violet-sun', colors: { primary: '#c084fc', secondary: '#f97316', accent: '#22d3ee', background: '#0c0a09', foreground: '#f5f3ff' } },
];

interface PalettePresetCardProps {
  preset: ColorPalettePreset;
}

const PalettePresetCard = memo<PalettePresetCardProps>(({ preset }) => {
  const { colors } = preset;

  const isActive = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => {
      const current = getBranding();
      return (
        current.colors.primary === colors.primary &&
        current.colors.secondary === colors.secondary &&
        current.colors.accent === colors.accent &&
        current.colors.background === colors.background &&
        current.colors.foreground === colors.foreground
      );
    }
  );

  const handleSelect = useCallback(() => {
    const current = getBranding();
    setBranding({
      colors: { ...current.colors, ...colors },
    });
  }, [colors]);

  return (
    <button
      onClick={handleSelect}
      className={cn(
        'relative flex items-center justify-center p-4 rounded-xl border-2 transition-all',
        'hover:scale-[1.02] active:scale-[0.98]',
        isActive
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border hover:border-primary/50'
      )}
      style={{ backgroundColor: colors.background }}
    >
      <div className="flex -space-x-2.5">
        {[colors.primary, colors.secondary, colors.accent].map((color, i) => (
          <div
            key={i}
            className="w-8 h-8 rounded-full border-2 shadow-sm"
            style={{
              backgroundColor: color,
              zIndex: 3 - i,
              borderColor: colors.background
            }}
          />
        ))}
      </div>
    </button>
  );
});

PalettePresetCard.displayName = 'PalettePresetCard';

export const ColorPaletteEditor = memo(() => (
  <div className="space-y-4">
    {/* Background and Text Row */}
    <div className="grid grid-cols-2 gap-2">
      <ColorChip label="Background" colorKey="background" />
      <ColorChip label="Text" colorKey="foreground" />
    </div>
    {/* Primary, Secondary, Accent Row */}
    <div className="grid grid-cols-3 gap-2">
      <ColorChip label="Primary" colorKey="primary" />
      <ColorChip label="Secondary" colorKey="secondary" />
      <ColorChip label="Accent" colorKey="accent" />
    </div>

    {/* Palette Presets */}
    <div>
      <h4 className="text-sm font-medium text-foreground mb-3">Palettes</h4>
      <div className="grid grid-cols-3 gap-2">
        {COLOR_PALETTE_PRESETS.map((preset) => (
          <PalettePresetCard key={preset.id} preset={preset} />
        ))}
      </div>
    </div>
  </div>
));

ColorPaletteEditor.displayName = 'ColorPaletteEditor';

// =============================================================================
// FONTS EDITOR - Sub-view panel
// =============================================================================

interface FontSelectProps {
  label: string;
  fontKey: 'headingFont' | 'bodyFont';
  options: readonly { value: string; label: string }[];
}

const FontSelect = memo<FontSelectProps>(({ label, fontKey, options }) => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().typography[fontKey]
  );

  const handleChange = useCallback((newValue: string) => {
    const current = getBranding();
    setBranding({
      typography: { ...current.typography, [fontKey]: newValue },
    });
  }, [fontKey]);

  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={handleChange}>
        <SelectTrigger className="h-10">
          <SelectValue>
            <span style={{ fontFamily: value }} className="text-base">{value}</span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((font) => (
            <SelectItem key={font.value} value={font.value}>
              <span style={{ fontFamily: font.value }} className="text-base">{font.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
});

FontSelect.displayName = 'FontSelect';

// =============================================================================
// TYPE SCALE SELECT
// =============================================================================

const TypeScaleSlider = memo(() => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().typography.typeScale
  );

  const handleChange = useCallback((index: number) => {
    const current = getBranding();
    const newValue = TYPE_SCALE_OPTIONS[index].value;
    setBranding({
      typography: { ...current.typography, typeScale: newValue },
    });
  }, []);

  const currentIndex = TYPE_SCALE_OPTIONS.findIndex(opt => opt.value === value);
  const selectedOption = TYPE_SCALE_OPTIONS[currentIndex];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">Type Scale</Label>
        <span className="text-xs font-medium">
          {selectedOption?.label} ({selectedOption?.ratio})
        </span>
      </div>
      <Slider
        value={[currentIndex]}
        onValueChange={([val]) => handleChange(val)}
        min={0}
        max={TYPE_SCALE_OPTIONS.length - 1}
        step={1}

      />
      <div className="relative w-full h-4 overflow-visible">
        {TYPE_SCALE_OPTIONS.map((opt, index) => {
          // Calculate position: 0%, 25%, 50%, 75%, 100% for 5 items (indices 0-4)
          const position = (index / (TYPE_SCALE_OPTIONS.length - 1)) * 100;
          return (
            <span
              key={opt.value}
              className="absolute text-[10px] text-muted-foreground -translate-x-1/2 whitespace-nowrap"
              style={{ left: `${position}%` }}
            >
              {opt.label}
            </span>
          );
        })}
      </div>
    </div>
  );
});

TypeScaleSlider.displayName = 'TypeScaleSlider';

// =============================================================================
// FONT PAIRING PRESETS
// =============================================================================

interface FontPairingPreset {
  id: string;
  headingFont: string;
  bodyFont: string;
}

const FONT_PAIRING_PRESETS: FontPairingPreset[] = [
  // Modern Sans Pairs
  { id: 'modern-clean', headingFont: 'Instrument Sans', bodyFont: 'Inter' },
  { id: 'geometric-duo', headingFont: 'Space Grotesk', bodyFont: 'DM Sans' },
  { id: 'bold-minimal', headingFont: 'Syne', bodyFont: 'Inter' },
  { id: 'tech-forward', headingFont: 'Space Grotesk', bodyFont: 'Plus Jakarta Sans' },

  // Display + Clean Body
  { id: 'expressive-calm', headingFont: 'Bricolage Grotesque', bodyFont: 'Inter' },
  { id: 'dynamic-steady', headingFont: 'Oswald', bodyFont: 'Source Sans 3' },
  { id: 'striking-readable', headingFont: 'Syne', bodyFont: 'Nunito Sans' },
  { id: 'bold-soft', headingFont: 'Bricolage Grotesque', bodyFont: 'Outfit' },

  // Elegant Serif Pairs
  { id: 'classic-elegance', headingFont: 'Playfair Display', bodyFont: 'Lato' },
  { id: 'editorial-style', headingFont: 'Playfair Display', bodyFont: 'Source Sans 3' },
  { id: 'refined-modern', headingFont: 'Instrument Serif', bodyFont: 'Inter' },
  { id: 'literary-clean', headingFont: 'Instrument Serif', bodyFont: 'DM Sans' },

  // Friendly & Approachable
  { id: 'warm-friendly', headingFont: 'Instrument Sans', bodyFont: 'Poppins' },
  { id: 'playful-clear', headingFont: 'Bricolage Grotesque', bodyFont: 'Nunito Sans' },
  { id: 'casual-modern', headingFont: 'Space Grotesk', bodyFont: 'Outfit' },
  { id: 'inviting-open', headingFont: 'Syne', bodyFont: 'Poppins' },
];

interface FontPairingCardProps {
  preset: FontPairingPreset;
}

const FontPairingCard = memo<FontPairingCardProps>(({ preset }) => {
  const { headingFont, bodyFont } = preset;

  const isActive = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => {
      const current = getBranding();
      return (
        current.typography.headingFont === headingFont &&
        current.typography.bodyFont === bodyFont
      );
    }
  );

  const handleSelect = useCallback(() => {
    const current = getBranding();
    setBranding({
      typography: { ...current.typography, headingFont, bodyFont },
    });
  }, [headingFont, bodyFont]);

  return (
    <button
      onClick={handleSelect}
      className={cn(
        'relative flex flex-col border border-transparent items-center bg-muted/40 justify-center p-4 rounded-2xl transition-all text-center',

        isActive
          ? 'bg-muted/50  border-neutral-200'
          : 'hover:bg-muted/70'
      )}
    >
      <span
        className="text-base font-semibold text-foreground truncate w-full"
        style={{ fontFamily: headingFont }}
      >
        {headingFont.split(' ')[0]}
      </span>
      <span
        className="text-xs text-muted-foreground truncate w-full"
        style={{ fontFamily: bodyFont }}
      >
        {bodyFont}
      </span>
    </button>
  );
});

FontPairingCard.displayName = 'FontPairingCard';

export const TextEditor = memo(() => (
  <div className="space-y-4">
    {/* Font Selectors */}
    <div className="grid grid-cols-2 gap-2">
      <FontSelect label="Display" fontKey="headingFont" options={DISPLAY_FONT_OPTIONS} />
      <FontSelect label="Body" fontKey="bodyFont" options={BODY_FONT_OPTIONS} />
    </div>

    {/* Type Scale Slider */}
    <TypeScaleSlider />

    {/* Font Pairing Presets */}
    <div>
      <h4 className="text-sm font-medium text-foreground mb-3">Pairings</h4>
      <div className="grid grid-cols-2 gap-2">
        {FONT_PAIRING_PRESETS.map((preset) => (
          <FontPairingCard key={preset.id} preset={preset} />
        ))}
      </div>
    </div>
  </div>
));

TextEditor.displayName = 'TextEditor';

// =============================================================================
// BUTTONS/RADIUS EDITOR - Sub-view panel
// =============================================================================

const RadiusButtonGroup = memo(() => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().borderRadius
  );

  const handleChange = useCallback((newValue: string) => {
    setBranding({ borderRadius: newValue });
  }, []);

  return (
    <div className="space-y-3">
      <Label className="text-xs text-muted-foreground">Corner Radius</Label>
      <div className="grid grid-cols-4 gap-2">
        {RADIUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleChange(opt.value)}
            className={cn(
              'h-12 flex flex-col items-center justify-center border-2 transition-all gap-1',
              value === opt.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
            )}
            style={{ borderRadius: opt.value }}
          >
            <div
              className="w-4 h-4 bg-current opacity-50"
              style={{ borderRadius: opt.value }}
            />
            <span className="text-[10px] font-medium">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

RadiusButtonGroup.displayName = 'RadiusButtonGroup';

const BUTTON_STYLE_OPTIONS: { value: ButtonStyle; label: string; description: string }[] = [
  { value: 'gradient', label: 'Gradient', description: 'OKLCH gradient with subtle depth' },
  { value: 'flat', label: 'Flat', description: 'Clean solid fill, no effects' },
  { value: 'skeuomorphic', label: 'Skeuomorphic', description: '3D beveled with highlight & shadow' },
  { value: 'outline', label: 'Outline', description: 'Border only, transparent fill' },
  { value: 'pill', label: 'Pill', description: 'Full-width rounded capsule' },
];

const ButtonStyleGroup = memo(() => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().buttonStyle
  );

  const handleChange = useCallback((newValue: ButtonStyle) => {
    setBranding({ buttonStyle: newValue });
  }, []);

  return (
    <div className="space-y-3">
      <Label className="text-xs text-muted-foreground">Button Style</Label>
      <div className="grid grid-cols-5 gap-2">
        {BUTTON_STYLE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleChange(opt.value)}
            className={cn(
              'flex flex-col items-center justify-center gap-2 p-3 border-2 transition-all rounded-lg',
              value === opt.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
            )}
          >
            <span className="text-[10px] font-medium leading-tight text-center">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

ButtonStyleGroup.displayName = 'ButtonStyleGroup';

export const ButtonsEditor = memo(() => {
  const primary = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.primary
  );
  const foreground = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.foreground
  );
  const borderRadius = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().borderRadius
  );
  const buttonStyle = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().buttonStyle
  );

  const previewStyle: React.CSSProperties = {
    fontFamily: 'var(--font-theme-body)',
  };

  const isLight = (() => {
    try {
      const hex = primary.startsWith('#') ? primary.slice(1) : primary;
      const rgb = parseInt(hex, 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = rgb & 0xff;
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5;
    } catch { return true; }
  })();
  const previewTextColor = isLight ? '#0f172a' : '#ffffff';

  if (buttonStyle === 'outline') {
    Object.assign(previewStyle, {
      background: 'transparent',
      borderColor: primary,
      color: primary,
      borderWidth: '2px',
      borderStyle: 'solid',
      borderRadius: borderRadius,
    });
  } else if (buttonStyle === 'skeuomorphic') {
    Object.assign(previewStyle, {
      background: primary,
      color: previewTextColor,
      borderTop: '1px solid oklch(from ' + primary + ' calc(l + 0.15) c h)',
      borderBottom: '2px solid oklch(from ' + primary + ' calc(l - 0.10) c h)',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)',
      borderRadius: borderRadius,
    });
  } else if (buttonStyle === 'pill') {
    Object.assign(previewStyle, {
      background: primary,
      color: previewTextColor,
      borderRadius: '9999px',
    });
  } else if (buttonStyle === 'flat') {
    Object.assign(previewStyle, {
      background: primary,
      color: previewTextColor,
      borderRadius: borderRadius,
    });
  } else {
    Object.assign(previewStyle, {
      background: `linear-gradient(to bottom, oklch(from ${primary} calc(l + 0.08) c h), ${primary})`,
      color: previewTextColor,
      borderRadius: borderRadius,
      boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
    });
  }

  return (
    <div className="space-y-6">
      {/* Preview */}
      <div className="flex items-center justify-center py-4">
        <div
          className="px-6 py-3 text-base font-medium"
          style={previewStyle}
        >
          Button Preview
        </div>
      </div>
      <ButtonStyleGroup />
      <RadiusButtonGroup />
    </div>
  );
});

ButtonsEditor.displayName = 'ButtonsEditor';

// =============================================================================
// SPACING EDITOR - Sub-view panel
// =============================================================================

interface SpacingControlProps {
  label: string;
  spacingKey: keyof Branding['spacing'];
  placeholder: string;
}

const SpacingControl = memo<SpacingControlProps>(({ label, spacingKey, placeholder }) => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().spacing[spacingKey]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const current = getBranding();
    setBranding({
      spacing: { ...current.spacing, [spacingKey]: e.target.value },
    });
  }, [spacingKey]);

  return (
    <div className="flex items-center justify-between gap-3">
      <Label className="text-sm text-foreground">{label}</Label>
      <Input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="h-9 w-24 text-sm font-mono text-right"
      />
    </div>
  );
});

SpacingControl.displayName = 'SpacingControl';

export const SpacingEditor = memo(() => (
  <div className="space-y-4">
    <SpacingControl label="Container Padding" spacingKey="containerPadding" placeholder="2rem" />
    <SpacingControl label="Section Gap" spacingKey="sectionGap" placeholder="4rem" />
  </div>
));

SpacingEditor.displayName = 'SpacingEditor';

// =============================================================================
// THEME CARD - For presets
// =============================================================================

interface ThemeCardProps {
  theme: PresetTheme;
}

const ThemeCard = memo<ThemeCardProps>(({ theme }) => {
  const { colors, typography } = theme.branding;
  const isDark = colors.background.toLowerCase() !== '#ffffff';

  const isActive = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => {
      const current = getBranding();
      return current.colors.primary === colors.primary &&
        current.colors.background === colors.background;
    }
  );

  const handleSelect = useCallback(() => {
    setBranding(theme.branding);
  }, [theme.branding]);

  return (
    <ThemeWrapper theme={theme.branding}>
      <button
        onClick={handleSelect}
        className={cn(
          'relative bg-muted flex items-justify justify-center flex-col gap-2 p-4 rounded-2xl w-full shadow-[0_0_10px_-1px_rgba(0,0,0,0.1)]',


        )}

        style={{
          backgroundColor: colors.background
        }}
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex -space-x-1.5">
            {[colors.primary, colors.secondary, colors.accent].map((color, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full border-2 border-white"
                style={{
                  backgroundColor: color,
                  zIndex: 3 - i,
                  borderColor: colors.background,
                }}
              />
            ))}
          </div>
          {isActive && (
            <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-primary-foreground" />
            </div>
          )}
        </div>
        <div className='flex flex-col gap-0'>
          <span className="text-3xl font-medium truncate text-start leading-none" style={{ fontFamily: typography.headingFont, color: colors.primary }}>Aa</span>
          <span className="text-base truncate text-start leading-none" style={{ fontFamily: typography.bodyFont, color: colors.foreground + 'dd' }}>Body</span>
        </div>

        <div className="flex items-baseline gap-1.5 text-xs text-muted-foreground truncate">

        </div>
      </button>
    </ThemeWrapper>
  );
});

ThemeCard.displayName = 'ThemeCard';

// =============================================================================
// BRANDING PANEL - Main Component with Bento Grid
// =============================================================================

export const BrandingPanel: React.FC = memo(() => {
  const { push } = useSidebarNav();

  const handleOpenColors = useCallback(() => {
    push({
      id: 'branding-colors',
      title: 'Colors',
      component: <ColorPaletteEditor />,
    });
  }, [push]);

  const handleOpenText = useCallback(() => {
    push({
      id: 'branding-text',
      title: 'Text',
      component: <TextEditor />,
    });
  }, [push]);

  const handleOpenButtons = useCallback(() => {
    push({
      id: 'branding-buttons',
      title: 'Buttons & Corners',
      component: <ButtonsEditor />,
    });
  }, [push]);

  const handleOpenSpacing = useCallback(() => {
    push({
      id: 'branding-spacing',
      title: 'Spacing',
      component: <SpacingEditor />,
    });
  }, [push]);

  return (
    <div className="flex flex-col gap-3">
      {/* Bento Grid - 2x2 */}
      <div className="grid grid-cols-2 gap-3">
        <ColorsBentoCard onClick={handleOpenColors} />
        <TextBentoCard onClick={handleOpenText} />
        <ButtonsBentoCard onClick={handleOpenButtons} />
        <SpacingBentoCard onClick={handleOpenSpacing} />
      </div>

      {/* Divider */}
      <div className="h-px bg-border my-2" />

      {/* Theme Presets */}
      <div>
        <h4 className="text-sm font-semibold mb-2 text-foreground">Theme Presets</h4>
        <p className="text-xs text-muted-foreground mb-3">
          Quick-apply a complete theme
        </p>
        <div className="grid grid-cols-2 gap-2">
          {PRESET_THEMES.map((theme) => (
            <ThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
      </div>
    </div>
  );
});

BrandingPanel.displayName = 'BrandingPanel';

export default BrandingPanel;
