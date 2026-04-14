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
    ArrowLeft,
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
import { MiddleToolbar, RightToolbar, Toolbar } from "./toolbar";
import { Link } from "@tanstack/react-router";
import { useProject } from "@/hooks/use-project";
import { getProjectContentLocales } from "../lib/localized-page-content";
import { ContentLocaleProvider } from "../lib/content-locale-context";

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
    const { data: project } = useProject();
    const { defaultLocale, locales } = getProjectContentLocales(project.settings);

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
        <ContentLocaleProvider defaultLocale={defaultLocale} locales={locales}>
            <SiteHeader title="Page Editor" middle={<MiddleToolbar />} right={<RightToolbar />} />

            <SidebarNavProvider>
                <div className="flex flex-col h-screen overflow-hidden bg-background">
                    {/* Main Workspace */}
                    <div className='flex flex-1 h-full overflow-hidden'>

                        {/* Left Sidebar: Settings & Pages */}
                        <PageEditorSidebar />

                        {/* The Actual Canvas Scroller */}
                        <div
                            className="flex-1 overflow-auto  flex justify-center canvas-background rounded-2xl"
                            onClick={() => selectNode(null)}
                        >
                            {/* The "Page" Frame - now with dynamic viewport width */}
                            <div
                                className="rounded-2xl bg-background  shadow-sm  min-h-[800px] relative transition-all"
                                style={{
                                    width: VIEWPORT_WIDTHS[viewportMode],
                                    maxWidth: '100%',
                                }}
                            >
                                {/* Content Overlay/Helper */}
                                <div className="absolute inset-0 pointer-events-none  transition-colors" />

                                {/* Viewport indicator */}
                                {viewportMode !== 'desktop' && (
                                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-muted-foreground bg-background/80 px-2 py-0.5 rounded-sm">
                                        {VIEWPORT_WIDTHS[viewportMode]}
                                    </div>
                                )}

                                {/* PageCanvas applies brand CSS variables and base theme */}
                                <PageCanvas viewportMode={viewportMode}>
                                    <PageRenderer />
                                </PageCanvas>
                            </div>
                        </div>


                        {/* Right Sidebar: Properties - Hidden for now, using FloatingMenu instead */}
                        {/* <RightSidebar /> */}
                    </div>

                    {/* Floating context menu for selected elements */}
                    <FloatingMenu />
                </div>
            </SidebarNavProvider>
        </ContentLocaleProvider>
    );
}


export const OSXWindow = ({ children, width }: { children: React.ReactNode, width?: number }) => {
    const page = usePagePersistence();

    return (
        <div className="flex flex-col rounded-lg shadow-xl border border-gray-300 w-full overflow-hidden h-full" style={{ width }}>

            <div className="h-8 bg-gradient-to-b bg-neutral-100 border-b border-neutral-300 flex items-center px-3">

                <div className="flex space-x-2">
                    <div
                        className="w-3 h-3 rounded-full bg-neutral-300 flex items-center justify-center"
                    >

                    </div>
                    <div
                        className="w-3 h-3 rounded-full bg-neutral-300 flex items-center justify-center"
                    >

                    </div>
                    <div
                        className="w-3 h-3 rounded-full bg-neutral-300 flex items-center justify-center"
                    >

                    </div>

                </div>

                {/* Window Title */}
                <div className="flex-grow text-center py-0.5 text-sm font-medium text-gray-700 select-none">{page.pageData?.name}</div>

                {/* Placeholder for right side controls */}
                <div className="w-12"></div>
            </div>

            {/* Window Content */}
            <div className={`overflow-y-scroll flex-grow`} id="x-viewport">
                {children}
            </div>
        </div>
    );
}
