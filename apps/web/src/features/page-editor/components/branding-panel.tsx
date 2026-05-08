/**
 * BrandingPanel - Sidebar panel for editing brand settings
 *
 * Modern bento grid design with visual previews.
 * Uses sidebar navigation context for nested views.
 */

import React, { memo, useSyncExternalStore, useCallback } from 'react';
import { useBuilderStore } from '@f/page-editor/lib/store';
import type { Branding } from '@f/page-editor/lib/types';
import { Label } from '@/components/ui/label';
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
import { deriveBrandingValues } from '@sme-suite/domain/branding';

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
      colors: { primary: '#000000', background: '#ffffff' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter' },
    },
  },
  {
    id: 'classic-blue',
    name: 'Classic Blue',
    branding: {
      colors: { primary: '#3b82f6', background: '#ffffff' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter' },
    },
  },
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    branding: {
      colors: { primary: '#0d9488', background: '#ffffff' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'DM Sans' },
    },
  },
  {
    id: 'warm-orange',
    name: 'Warm Orange',
    branding: {
      colors: { primary: '#f97316', background: '#ffffff' },
      typography: { headingFont: 'Syne', bodyFont: 'Poppins' },
    },
  },
  {
    id: 'rose-pink',
    name: 'Rose Pink',
    branding: {
      colors: { primary: '#f43f5e', background: '#ffffff' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Outfit' },
    },
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    branding: {
      colors: { primary: '#16a34a', background: '#ffffff' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Lato' },
    },
  },
  {
    id: 'midnight-dark',
    name: 'Midnight',
    branding: {
      colors: { primary: '#38bdf8', background: '#0f172a' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter' },
    },
  },
  {
    id: 'vibrant-dark',
    name: 'Vibrant Dark',
    branding: {
      colors: { primary: '#db2777', background: '#020617' },
      typography: { headingFont: 'Syne', bodyFont: 'Plus Jakarta Sans' },
    },
  },
  {
    id: 'sunset-dark',
    name: 'Sunset Dark',
    branding: {
      colors: { primary: '#f97316', background: '#18181b' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'DM Sans' },
    },
  },
  {
    id: 'elegant-serif',
    name: 'Elegant Serif',
    branding: {
      colors: { primary: '#ca8a04', background: '#ffffff' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'Lato' },
    },
  },
  {
    id: 'deep-blue',
    name: 'Deep Blue',
    branding: {
      colors: { primary: '#60a5fa', background: '#172554' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter' },
    },
  },
  {
    id: 'neon-night',
    name: 'Neon Night',
    branding: {
      colors: { primary: '#22c55e', background: '#09090b' },
      typography: { headingFont: 'Oswald', bodyFont: 'Source Sans 3' },
    },
  },
  {
    id: 'lavender-cream',
    name: 'Lavender Cream',
    branding: {
      colors: { primary: '#7c3aed', background: '#faf5ff' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'Nunito Sans' },
    },
  },
  {
    id: 'rustic-earth',
    name: 'Rustic Earth',
    branding: {
      colors: { primary: '#92400e', background: '#fffbeb' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Lato' },
    },
  },
  {
    id: 'arctic-blue',
    name: 'Arctic Blue',
    branding: {
      colors: { primary: '#0284c7', background: '#f0f9ff' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'DM Sans' },
    },
  },
  {
    id: 'charcoal-mint',
    name: 'Charcoal Mint',
    branding: {
      colors: { primary: '#10b981', background: '#f9fafb' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter' },
    },
  },
  {
    id: 'wine-dark',
    name: 'Wine Dark',
    branding: {
      colors: { primary: '#e11d48', background: '#1c1917' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'Lato' },
    },
  },
  {
    id: 'sage-natural',
    name: 'Sage Natural',
    branding: {
      colors: { primary: '#4d7c0f', background: '#fefce8' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Source Sans 3' },
    },
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    branding: {
      colors: { primary: '#f43f5e', background: '#09090b' },
      typography: { headingFont: 'Oswald', bodyFont: 'Plus Jakarta Sans' },
    },
  },
  {
    id: 'coral-breeze',
    name: 'Coral Breeze',
    branding: {
      colors: { primary: '#fb7185', background: '#fff1f2' },
      typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'Outfit' },
    },
  },
  {
    id: 'slate-modern',
    name: 'Slate Modern',
    branding: {
      colors: { primary: '#475569', background: '#ffffff' },
      typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter' },
    },
  },
];

// =============================================================================
// STORE HELPERS
// =============================================================================

const getBranding = () => useBuilderStore.getState().branding;
const setBranding = (branding: Branding) => useBuilderStore.getState().setBranding(branding);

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
  const background = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().colors.background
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
          style={{ backgroundColor: background, outline: '1px solid #e4e4e7' }}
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
      ...current,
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
  { id: 'slate-coral', colors: { primary: '#1e293b', background: '#ffffff' } },
  { id: 'navy-gold', colors: { primary: '#1e3a8a', background: '#ffffff' } },
  { id: 'charcoal-lime', colors: { primary: '#374151', background: '#fafafa' } },
  { id: 'indigo-amber', colors: { primary: '#4f46e5', background: '#ffffff' } },
  { id: 'purple-orange', colors: { primary: '#7c3aed', background: '#ffffff' } },
  { id: 'teal-pink', colors: { primary: '#0d9488', background: '#fafafa' } },
  { id: 'blue-red', colors: { primary: '#2563eb', background: '#ffffff' } },
  { id: 'green-purple', colors: { primary: '#16a34a', background: '#ffffff' } },
  { id: 'sunset-ocean', colors: { primary: '#ea580c', background: '#ffffff' } },
  { id: 'coral-teal', colors: { primary: '#f43f5e', background: '#fffbeb' } },
  { id: 'magenta-cyan', colors: { primary: '#db2777', background: '#ffffff' } },
  { id: 'amber-violet', colors: { primary: '#d97706', background: '#fefce8' } },
  { id: 'ocean-fire', colors: { primary: '#0369a1', background: '#ffffff' } },
  { id: 'mint-berry', colors: { primary: '#059669', background: '#fafafa' } },
  { id: 'sky-rust', colors: { primary: '#0284c7', background: '#ffffff' } },
  { id: 'emerald-rose', colors: { primary: '#10b981', background: '#ffffff' } },
  { id: 'midnight-fire', colors: { primary: '#3b82f6', background: '#0f172a' } },
  { id: 'obsidian-gold', colors: { primary: '#8b5cf6', background: '#09090b' } },
  { id: 'void-coral', colors: { primary: '#06b6d4', background: '#0a0a0a' } },
  { id: 'shadow-sun', colors: { primary: '#a855f7', background: '#0f0f0f' } },
  { id: 'neon-split', colors: { primary: '#22c55e', background: '#0a0a0a' } },
  { id: 'cyber-clash', colors: { primary: '#f43f5e', background: '#0f0f0f' } },
  { id: 'electric-duo', colors: { primary: '#3b82f6', background: '#020617' } },
  { id: 'aurora-mix', colors: { primary: '#14b8a6', background: '#0f172a' } },
  { id: 'ember-ice', colors: { primary: '#f97316', background: '#0c0a09' } },
  { id: 'crimson-teal', colors: { primary: '#ef4444', background: '#0f172a' } },
  { id: 'copper-violet', colors: { primary: '#ea580c', background: '#1c1917' } },
  { id: 'wine-gold', colors: { primary: '#be123c', background: '#18181b' } },
  { id: 'arctic-ember', colors: { primary: '#0ea5e9', background: '#0f172a' } },
  { id: 'forest-coral', colors: { primary: '#10b981', background: '#0a0a0a' } },
  { id: 'sapphire-gold', colors: { primary: '#2563eb', background: '#09090b' } },
  { id: 'teal-magenta', colors: { primary: '#14b8a6', background: '#0f172a' } },
  { id: 'mono-pop', colors: { primary: '#f8fafc', background: '#0f172a' } },
  { id: 'gold-electric', colors: { primary: '#fbbf24', background: '#0a0a0a' } },
  { id: 'ice-fire', colors: { primary: '#38bdf8', background: '#0f172a' } },
  { id: 'violet-sun', colors: { primary: '#c084fc', background: '#0c0a09' } },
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
        current.colors.background === colors.background
      );
    }
  );

  const handleSelect = useCallback(() => {
    const current = getBranding();
    setBranding({
      ...current,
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
        <div
          key={0}
          className="w-8 h-8 rounded-full border-2 shadow-sm"
          style={{
            backgroundColor: colors.primary,
            borderColor: colors.background
          }}
        />
      </div>
    </button>
  );
});

PalettePresetCard.displayName = 'PalettePresetCard';

export const ColorPaletteEditor = memo(() => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-2">
      <ColorChip label="Background" colorKey="background" />
      <ColorChip label="Primary" colorKey="primary" />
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

const FontSelect = memo<FontSelectProps>(({ label, fontKey, options }) => {
  const value = useSyncExternalStore(
    useBuilderStore.subscribe,
    () => getBranding().typography[fontKey]
  );

  const handleChange = useCallback((newValue: string) => {
    const current = getBranding();
    setBranding({
      ...current,
      typography: {
        ...current.typography,
        [fontKey]: newValue as Branding['typography'][typeof fontKey],
      },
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
// FONT PAIRING PRESETS
// =============================================================================

interface FontPairingPreset {
  id: string;
  headingFont: Branding['typography']['headingFont'];
  bodyFont: Branding['typography']['bodyFont'];
}

const FONT_PAIRING_PRESETS: FontPairingPreset[] = [
  { id: 'modern-clean', headingFont: 'Instrument Sans', bodyFont: 'Inter' },
  { id: 'geometric-duo', headingFont: 'Space Grotesk', bodyFont: 'DM Sans' },
  { id: 'bold-minimal', headingFont: 'Syne', bodyFont: 'Inter' },
  { id: 'tech-forward', headingFont: 'Space Grotesk', bodyFont: 'Plus Jakarta Sans' },
  { id: 'expressive-calm', headingFont: 'Bricolage Grotesque', bodyFont: 'Inter' },
  { id: 'dynamic-steady', headingFont: 'Oswald', bodyFont: 'Source Sans 3' },
  { id: 'striking-readable', headingFont: 'Syne', bodyFont: 'Nunito Sans' },
  { id: 'bold-soft', headingFont: 'Bricolage Grotesque', bodyFont: 'Outfit' },
  { id: 'classic-elegance', headingFont: 'Playfair Display', bodyFont: 'Lato' },
  { id: 'editorial-style', headingFont: 'Playfair Display', bodyFont: 'Source Sans 3' },
  { id: 'refined-modern', headingFont: 'Instrument Serif', bodyFont: 'Inter' },
  { id: 'literary-clean', headingFont: 'Instrument Serif', bodyFont: 'DM Sans' },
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
      ...current,
      typography: { ...current.typography, headingFont, bodyFont },
    });
  }, [headingFont, bodyFont]);

  return (
    <button
      onClick={handleSelect}
      className={cn(
        'relative flex flex-col border border-transparent items-center bg-muted/40 justify-center p-4 rounded-2xl transition-all text-center',
        isActive
          ? 'bg-muted/50 border-neutral-200'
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
// THEME CARD - For presets
// =============================================================================

interface ThemeCardProps {
  theme: PresetTheme;
}

const ThemeCard = memo<ThemeCardProps>(({ theme }) => {
  const { colors, typography } = theme.branding;
  const derived = deriveBrandingValues(theme.branding);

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
          'relative flex items-justify justify-center flex-col gap-2 p-4 rounded-2xl w-full shadow-[0_0_10px_-1px_rgba(0,0,0,0.1)]'
        )}
        style={{
          backgroundColor: colors.background
        }}
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex -space-x-1.5">
            <div
              className="w-7 h-7 rounded-full border-2 border-white"
              style={{
                backgroundColor: colors.primary,
                borderColor: colors.background,
              }}
            />
          </div>
          {isActive && (
            <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-primary-foreground" />
            </div>
          )}
        </div>
        <div className='flex flex-col gap-0'>
          <span className="text-3xl font-medium truncate text-start leading-none" style={{ fontFamily: typography.headingFont, color: colors.primary }}>Aa</span>
          <span className="text-base truncate text-start leading-none" style={{ fontFamily: typography.bodyFont, color: derived.colors.foreground }}>Body</span>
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

  return (
    <div className="flex flex-col gap-3">
      {/* Bento Grid - 2 columns */}
      <div className="grid grid-cols-2 gap-3">
        <ColorsBentoCard onClick={handleOpenColors} />
        <TextBentoCard onClick={handleOpenText} />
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
