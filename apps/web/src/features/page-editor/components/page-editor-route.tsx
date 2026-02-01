import { useState } from "react";
import { useBuilderStore } from "../lib/store";
import { PageRenderer } from "./SectionRenderer";
import { SiteHeader } from "@/components/site-header";
import {
    Monitor,
    Smartphone,
    Tablet,
    ZoomIn,
    ZoomOut,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PageEditorSidebar } from "./page-editor-sidebar";
import { PropertiesPanel } from "./editor-panels";
import { PageCanvas } from "./PageCanvas";
import { FloatingMenu } from "./FloatingMenu";
import { usePagePersistence } from "../hooks/usePagePersistence";
import { SidebarNavProvider } from "../lib/sidebar-nav-context";
import { Toolbar } from "./toolbar";

// Viewport mode type
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

// Viewport width mappings for the frame
const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
};

export const PageEditorRoute = () => {
    const selectNode = useBuilderStore((state) => state.selectNode);
    const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');

    // Initialize persistence - loads content and enables auto-save
    const { isInitialized, saveStatus } = usePagePersistence();

    // Show loading state until store is initialized with server data
    if (!isInitialized) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Loading page...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <SiteHeader title="Page Editor">
                <Toolbar saveStatus={saveStatus} />
            </SiteHeader>

            <SidebarNavProvider>
                <div className="flex flex-col h-screen overflow-hidden bg-background">
                    {/* Main Workspace */}
                    <div className='flex flex-1 h-full overflow-hidden'>

                        {/* Left Sidebar: Settings & Pages */}
                        <PageEditorSidebar />

                        {/* Center: Canvas Area */}
                        <div className="flex-1 flex flex-col min-w-0 bg-muted/30 relative">



                            {/* The Actual Canvas Scroller */}
                            <div
                                className="flex-1 overflow-auto p-8 pt-20 flex justify-center canvas-background"
                                onClick={() => selectNode(null)}
                            >
                                {/* The "Page" Frame - now with dynamic viewport width */}
                                <div
                                    className="bg-background shadow-sm border min-h-[800px] relative animate-in fade-in duration-300 ring-1 ring-border/50 transition-all duration-300 overflow-visible"
                                    style={{
                                        width: VIEWPORT_WIDTHS[viewportMode],
                                        maxWidth: '100%',
                                    }}
                                >
                                    {/* Content Overlay/Helper */}
                                    <div className="absolute inset-0 pointer-events-none border-2 border-primary/0 hover:border-primary/10 transition-colors" />

                                    {/* Viewport indicator */}
                                    {viewportMode !== 'desktop' && (
                                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-muted-foreground bg-background/80 px-2 py-0.5 rounded-sm border">
                                            {VIEWPORT_WIDTHS[viewportMode]}
                                        </div>
                                    )}

                                    {/* PageCanvas applies brand CSS variables and base theme */}
                                    <PageCanvas viewportMode={viewportMode}>
                                        <PageRenderer />
                                    </PageCanvas>
                                </div>
                            </div>
                        </div>

                        {/* Right Sidebar: Properties - Hidden for now, using FloatingMenu instead */}
                        {/* <RightSidebar /> */}
                    </div>

                    {/* Floating context menu for selected elements */}
                    <FloatingMenu />
                </div>
            </SidebarNavProvider>
        </>
    );
}

// ------------------------------------------------------------------
// Sub-Components
// ------------------------------------------------------------------

interface CanvasToolbarProps {
    viewportMode: ViewportMode;
    onViewportChange: (mode: ViewportMode) => void;
}

function CanvasToolbar({ viewportMode, onViewportChange }: CanvasToolbarProps) {
    return (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-background/90 backdrop-blur-md border shadow-sm px-3 py-1.5 rounded-full transition-all hover:shadow-md hover:bg-background">
            {/* Viewport Toggles */}
            <ToggleGroup
                type="single"
                value={viewportMode}
                onValueChange={(value) => value && onViewportChange(value as ViewportMode)}
                className="gap-1"
            >
                <ToggleGroupItem value="desktop" size="sm" className="h-7 w-7 rounded-full data-[state=on]:bg-muted data-[state=on]:text-foreground">
                    <Monitor className="h-3.5 w-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem value="tablet" size="sm" className="h-7 w-7 rounded-full data-[state=on]:bg-muted data-[state=on]:text-foreground">
                    <Tablet className="h-3.5 w-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem value="mobile" size="sm" className="h-7 w-7 rounded-full data-[state=on]:bg-muted data-[state=on]:text-foreground">
                    <Smartphone className="h-3.5 w-3.5" />
                </ToggleGroupItem>
            </ToggleGroup>

            {/* Separator */}
            <div className="w-px h-4 bg-border" />

            {/* Zoom Controls */}
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground">
                    <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <span className="text-xs font-medium w-9 text-center tabular-nums">100%</span>
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground">
                    <ZoomIn className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    )
}

function RightSidebar() {
    return (
        <div className="w-72 border-l bg-background flex flex-col h-full z-10">
            <div className="h-12 border-b flex items-center px-4 font-semibold text-sm">
                Properties
            </div>

            <ScrollArea className="flex-1">
                <div className="p-4">
                    <PropertiesPanel />
                </div>
            </ScrollArea>
        </div>
    )
}
