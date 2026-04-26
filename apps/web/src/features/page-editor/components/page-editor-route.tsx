import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useBuilderStore } from "../lib/store";
import { PageRenderer } from "./section/section-renderer";
import { SiteHeader } from "@/components/site-header";
import Loader from "@/components/loader";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageEditorSidebar } from "./page-editor-sidebar";
import { PageCanvas } from "./page-canvas";
import { PageEditorAtomEditorWindow } from "./atom";
import {
    useEditorDocumentPersistence,
    type EditorDocumentScope,
} from "../hooks/use-editor-document-persistence";
import { useBrandingPersistence } from "../hooks/use-branding-persistence";
import { SidebarNavProvider } from "../lib/sidebar-nav-context";
import { MiddleToolbar, RightToolbar } from "./toolbar";
import { SingletonFloatingWindow } from "./floating-menu/singleton-floating-window";
import { parseBuilderDocument } from "../lib/page-content";
import { PublicNodeTree } from "./public-page-renderer";

// Viewport mode type
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

// Viewport width mappings for the frame
const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
};

export const PageEditorRoute = () => {
    const { projectId } = useParams({
        from: "/_authenticated/project/$projectId/page/$pageId",
    });
    const selectNode = useBuilderStore((state) => state.selectNode);
    const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
    const [documentScope, setDocumentScope] = useState<EditorDocumentScope>('page');

    // Initialize persistence - loads the active document and enables auto-save.
    const {
        isInitialized,
        saveStatus,
        isSaving,
        saveNow,
        siteLayoutData,
    } = useEditorDocumentPersistence({ scope: documentScope });
    useBrandingPersistence();

    const headerDocument = parseBuilderDocument(siteLayoutData?.header?.content);
    const footerDocument = parseBuilderDocument(siteLayoutData?.footer?.content);

    const handleDocumentScopeChange = (scope: EditorDocumentScope) => {
        if (scope === documentScope) return;

        saveNow();
        selectNode(null);
        setDocumentScope(scope);
    };

    // Show loading state until store is initialized with server data
    if (!isInitialized) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <Loader message="Loading page..." />
            </div>
        );
    }

    return (
        <>
            <SiteHeader
                title="Page Editor"
                middle={
                    <MiddleToolbar
                        viewportMode={viewportMode}
                        onViewportChange={setViewportMode}
                        documentScope={documentScope}
                        onDocumentScopeChange={handleDocumentScopeChange}
                    />
                }
                right={
                    <RightToolbar
                        saveStatus={saveStatus}
                        isSaving={isSaving}
                        onSave={saveNow}
                        documentScope={documentScope}
                    />
                }
            />

            <SidebarNavProvider>
                <div className="flex flex-col h-screen overflow-hidden bg-background">
                    {/* Main Workspace */}
                    <div className='flex flex-1 h-full overflow-hidden'>

                        {/* Left Sidebar: Settings & Pages */}
                        <PageEditorSidebar />

                        {/* The Actual Canvas Scroller */}
                        <ScrollArea
                            className="canvas-scroll-area flex-1 min-h-0 canvas-background"
                            onClick={() => selectNode(null)}
                        >
                            <PageCanvas
                                viewportMode={viewportMode}
                                className={viewportMode === 'desktop'
                                    ? "relative min-h-[800px] transition-all"
                                    : "relative min-h-[800px] shadow-sm transition-all"
                                }
                            >
                                {viewportMode !== 'desktop' && (
                                    <div className="pointer-events-none absolute top-2 left-1/2 z-10 -translate-x-1/2 text-[10px] text-muted-foreground bg-background/80 px-2 py-0.5 rounded-sm">
                                        {VIEWPORT_WIDTHS[viewportMode]}
                                    </div>
                                )}

                                {documentScope === 'page' && (
                                    <div className="pointer-events-none">
                                        <PublicNodeTree
                                            projectId={projectId}
                                            document={headerDocument}
                                        />
                                    </div>
                                )}

                                <PageRenderer />

                                {documentScope === 'page' && (
                                    <div className="pointer-events-none">
                                        <PublicNodeTree
                                            projectId={projectId}
                                            document={footerDocument}
                                        />
                                    </div>
                                )}
                            </PageCanvas>
                        </ScrollArea>


                        {/* Right Sidebar: Properties - Hidden for now, using FloatingMenu instead */}
                        {/* <RightSidebar /> */}
                    </div>

                    {/* Floating context menu for selected elements */}
                    <PageEditorAtomEditorWindow />
                    <SingletonFloatingWindow />
                    {/*<PageEditorSectionInspectorWindow />*/}
                </div>
            </SidebarNavProvider>
        </>
    );
}
