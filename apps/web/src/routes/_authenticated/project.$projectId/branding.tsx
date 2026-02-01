import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { 
  ArrowLeft, 
  ChevronRight, 
  ChevronLeft,
  Check, 
  Palette, 
  Type, 
  MousePointerClick, 
  FormInput,
  Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet'
import { SiteWrapper } from '@/components/site-wrapper'
import { cn } from '@/lib/utils'

// --- Types & Mock Data ---

type ThemeColors = {
  background: string
  foreground: string // text color
  primary: string    // button/accent color
  primaryFg: string  // text on primary button
  secondary: string
}

type Theme = {
  id: string
  name: string
  font: string
  radius: string // CSS value
  colors: ThemeColors
}

// Mock Themes matching the visual reference (Light, Dark, Colorful)
const THEMES: Theme[] = [
  {
    id: '1',
    name: 'Modern Purple',
    font: 'Satoshi',
    radius: '2rem', // High rounding
    colors: { background: '#ffffff', foreground: '#0f172a', primary: '#7c3aed', primaryFg: '#fff', secondary: '#f3f4f6' }
  },
  {
    id: '2',
    name: 'Classic Red',
    font: 'Inter',
    radius: '0.5rem',
    colors: { background: '#ffffff', foreground: '#1c1917', primary: '#ef4444', primaryFg: '#fff', secondary: '#fee2e2' }
  },
  {
    id: '3',
    name: 'Ocean Blue',
    font: 'DM Sans',
    radius: '0.3rem',
    colors: { background: '#ffffff', foreground: '#0f172a', primary: '#0ea5e9', primaryFg: '#fff', secondary: '#e0f2fe' }
  },
  {
    id: '4',
    name: 'Teal Dark',
    font: 'Outfit',
    radius: '0px',
    colors: { background: '#ffffff', foreground: '#0f172a', primary: '#0d9488', primaryFg: '#fff', secondary: '#ccfbf1' }
  },
  {
    id: '5',
    name: 'Elegant Serif',
    font: 'Playfair Display',
    radius: '0.25rem',
    colors: { background: '#ffffff', foreground: '#292524', primary: '#ca8a04', primaryFg: '#fff', secondary: '#fef9c3' }
  },
  {
    id: '6',
    name: 'Salmon',
    font: 'Lato',
    radius: '0.75rem',
    colors: { background: '#ffffff', foreground: '#1e293b', primary: '#f43f5e', primaryFg: '#fff', secondary: '#ffe4e6' }
  },
  {
    id: '7',
    name: 'Midnight Bold',
    font: 'Oswald',
    radius: '0px',
    colors: { background: '#0f172a', foreground: '#f8fafc', primary: '#38bdf8', primaryFg: '#000', secondary: '#1e293b' }
  },
  {
    id: '8',
    name: 'Vibrant Dark',
    font: 'Poppins',
    radius: '1.5rem',
    colors: { background: '#020617', foreground: '#fff', primary: '#db2777', primaryFg: '#fff', secondary: '#334155' }
  },
  {
    id: '9',
    name: 'Forest',
    font: 'Satoshi',
    radius: '0.5rem',
    colors: { background: '#ffffff', foreground: '#052e16', primary: '#16a34a', primaryFg: '#fff', secondary: '#dcfce7' }
  },
  {
    id: '10',
    name: 'Deep Blue',
    font: 'Inter',
    radius: '999px', // Pill
    colors: { background: '#172554', foreground: '#eff6ff', primary: '#60a5fa', primaryFg: '#000', secondary: '#1e3a8a' }
  },
  {
    id: '11',
    name: 'Sunset Dark',
    font: 'DM Sans',
    radius: '0.5rem',
    colors: { background: '#18181b', foreground: '#fafafa', primary: '#f97316', primaryFg: '#fff', secondary: '#3f3f46' }
  },
  {
    id: '12',
    name: 'Neon Night',
    font: 'Courier Prime',
    radius: '0px',
    colors: { background: '#09090b', foreground: '#22c55e', primary: '#f59e0b', primaryFg: '#000', secondary: '#27272a' }
  },
]

// --- Route Configuration ---

export const Route = createFileRoute('/_authenticated/project/$projectId/branding')({
  component: BrandingComponent,
})

// --- Reusable Components (Mimicking Shadcn/UI) ---

// --- Design Tokens & Constants ---
// In a real app, these might come from a CMS or a global constant file.
// We normalize the data structure so the UI doesn't care if it's "dark" or "light".

const PRESET_THEMES = [
  // ... Light Themes
  { id: 'blue-std', fontSample: 'Aa', fontFamily: 'font-sans', btnColor: '#3b82f6', palette: ['#111827', '#3b82f6', '#f3f4f6'], isDark: false },
  { id: 'orange-warm', fontSample: 'Aa', fontFamily: 'font-sans', btnColor: '#f97316', palette: ['#0f172a', '#f97316', '#fef3c7'], isDark: false },
  { id: 'pink-bold', fontSample: 'Aa', fontFamily: 'font-sans font-bold', btnColor: '#ec4899', palette: ['#0f172a', '#db2777', '#facc15'], isDark: false },
  { id: 'serif-teal', fontSample: 'Aa', fontFamily: 'font-serif font-black', btnColor: '#0f766e', palette: ['#270000', '#0f766e', '#ffedd5'], isDark: false },
  { id: 'mono-green', fontSample: 'Aa', fontFamily: 'font-mono font-bold', btnColor: '#10b981', palette: ['#000000', '#34d399', '#818cf8'], isDark: false },
  
  // ... Dark Themes (Normalized to match the schema)
  { id: 'dark-magenta', fontSample: 'Aa', fontFamily: 'font-serif', btnColor: '#d946ef', palette: ['#fff', '#d946ef', '#10b981'], isDark: true, bgClass: 'bg-blue-900' },
  { id: 'dark-rose', fontSample: 'Aa', fontFamily: 'font-sans font-black', btnColor: '#f43f5e', palette: ['#fff', '#fda4af', '#fecdd3'], isDark: true, bgClass: 'bg-red-900' },
  { id: 'dark-slate', fontSample: 'Aa', fontFamily: 'font-sans', btnColor: '#8b5cf6', palette: ['#fff', '#a78bfa', '#10b981'], isDark: true, bgClass: 'bg-slate-900' },
];

// --- Atoms (The building blocks) ---

/**
 * Surface: A consistent container for UI elements.
 * Centralizes border radii, border colors, and background styles.
 */
interface SurfaceProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}

const Surface = ({ children, className = "", as: Component = "div", ...props }: SurfaceProps) => (
  <Component 
    className={`rounded-3xl border border-gray-100 bg-gray-50/50 p-5 overflow-hidden relative ${className}`}
    {...props}
  >
    {children}
  </Component>
);

/**
 * ColorStack: Visual representation of a palette.
 */
interface ColorStackProps {
  colors: string[];
}

const ColorStack = ({ colors }: ColorStackProps) => (
  <div className="flex -space-x-3 isolate">
    {colors.map((color, i) => (
      <div 
        key={i} 
        className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800 ring-1 ring-black/5" 
        style={{ backgroundColor: color, zIndex: colors.length - i }}
      />
    ))}
  </div>
);

// --- Molecules (Composable UI units) ---

/**
 * ActionRow: A standard navigational list item.
 * Uses <button> for accessibility instead of <div>.
 */
interface ActionRowProps {
  title: string;
  onClick?: () => void;
  className?: string;
}

const ActionRow = ({ title, onClick, className = "" }: ActionRowProps) => (
  <button 
    onClick={onClick}
    className={`flex items-center justify-between w-full mb-2 group text-left ${className}`}
  >
    <h3 className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">
      {title}
    </h3>
    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
  </button>
);

/**
 * ThemePreviewCard: Handles both Light and Dark variations dynamically.
 * Removed inline logic in the main file in favor of props.
 */
interface ThemePreviewCardProps {
  theme: {
    id: string;
    fontSample: string;
    fontFamily: string;
    btnColor: string;
    palette: string[];
    isDark: boolean;
    bgClass?: string;
  };
}

const ThemePreviewCard = ({ theme }: ThemePreviewCardProps) => {
  // Base classes for the card container
  const baseClasses = "flex items-center justify-between p-4 rounded-2xl border transition-transform active:scale-95 cursor-pointer";
  
  // Dynamic variant styles
  const variantClasses = theme.isDark
    ? `${theme.bgClass || 'bg-slate-900'} border-transparent text-white`
    : "bg-white border-gray-100 text-gray-900 shadow-sm hover:border-gray-200";

  return (
    <div className={`${baseClasses} ${variantClasses}`}>
      
      {/* 1. Typography Sample */}
      <span className={`text-2xl w-8 shrink-0 ${theme.fontFamily}`}>
        {theme.fontSample}
      </span>

      {/* 2. Button Sample */}
      <div 
        className="px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-sm mx-2"
        style={{ backgroundColor: theme.btnColor }}
      >
        Button
      </div>

      {/* 3. Palette Sample */}
      <ColorStack colors={theme.palette} />
    </div>
  );
};

// --- Organisms (Complex Sections) ---

const CategoryGrid = () => (
  <div className="grid grid-cols-2 gap-4 mb-8">
    
    {/* Colors */}
    <Surface className="flex flex-col h-40 group hover:bg-gray-100/80 transition-colors cursor-pointer">
      <ActionRow title="Colors" />
      <div className="flex-1 flex items-center justify-center">
        <div className="flex -space-x-4 isolate scale-110">
           {['#0f172a', '#7c3aed', '#f3f4f6', '#ffffff'].map((c, i) => (
             <div key={c} className="w-10 h-10 rounded-full border border-gray-100 shadow-sm" style={{ backgroundColor: c, zIndex: 4-i }} />
           ))}
        </div>
      </div>
    </Surface>

    {/* Fonts */}
    <Surface className="flex flex-col h-40 group hover:bg-gray-100/80 transition-colors cursor-pointer">
      <ActionRow title="Fonts" />
      <div className="flex-1 flex flex-col justify-center gap-0.5">
        <span className="text-2xl font-bold text-gray-900">Satoshi</span>
        <span className="text-sm text-gray-500">Regular</span>
      </div>
    </Surface>

    {/* Buttons */}
    <Surface className="flex flex-col h-40 group hover:bg-gray-100/80 transition-colors cursor-pointer">
      <ActionRow title="Buttons" />
      <div className="flex-1 flex items-center justify-center">
        <button className="bg-violet-600 text-white font-bold py-2 px-6 rounded-full shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all text-sm">
          Button
        </button>
      </div>
    </Surface>

    {/* Forms */}
    <Surface className="flex flex-col h-40 group hover:bg-gray-100/80 transition-colors cursor-pointer">
      <ActionRow title="Forms" />
      <div className="flex-1 flex items-center justify-center w-full px-2">
        <div className="w-full border border-gray-200 rounded-lg p-2.5 bg-white shadow-sm text-sm text-gray-300 select-none">
           Input...
        </div>
      </div>
    </Surface>
  </div>
);

// --- Main Page Component ---

export default function DesignSettings() {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-gray-100">
      <div className="max-w-xl mx-auto p-6 md:p-8">
        
        
        

        {/* Top-Level Categories */}
        <CategoryGrid />

        {/* Theme Gallery */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-medium">Themes</h2>
            <span className="text-sm text-gray-400">{PRESET_THEMES.length} presets</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-12">
            {PRESET_THEMES.map((theme) => (
              <ThemePreviewCard key={theme.id} theme={theme} />
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}

function BrandingComponent() {
  const { projectId } = Route.useParams()
  // const { data: project } = useProject() // Hook integration
  
  // State
  const [activeTheme, setActiveTheme] = useState<Theme>(THEMES[0])
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => setIsSaving(false), 1000)
  }



  return (
    <SiteWrapper title="Design">
      <div className="flex flex-col gap-8 p-6 max-w-5xl mx-auto w-full animate-in fade-in duration-500">
        
      <DesignSettings/>

      </div>
    </SiteWrapper>
  )
}