import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { ArrowLeft, Palette } from "lucide-react";
import { useBuilderStore } from "../lib/store";
import { SiteHeader } from "@/components/site-header";
import Loader from "@/components/loader";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageCanvas } from "./page-canvas";
import { PageEditorAtomEditorWindow } from "./atom";
import {
    useEditorDocumentPersistence,
} from "../hooks/use-editor-document-persistence";
import { useBrandingPersistence } from "../hooks/use-branding-persistence";
import { SidebarNavProvider, useSidebarNav } from "../lib/sidebar-nav-context";
import { MiddleToolbar, RightToolbar } from "./toolbar";
import { SingletonFloatingWindow } from "./floating-menu/singleton-floating-window";
import { ContextualSiteCanvas } from "./contextual-site-canvas";
import { BrandingPanel } from "./branding-panel";
import { Trans, useLingui } from "@lingui/react/macro";

// Viewport mode type
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

const BRANDING_SIDEBAR_WIDTH = 320;

function BrandingSidebarBody() {
    const { t } = useLingui();
    const { stack, pop } = useSidebarNav();
    const currentItem = stack[stack.length - 1] ?? null;
    const isRoot = stack.length === 0;

    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 border-b px-4 py-3">
                {isRoot ? (
                    <h2 className="text-sm font-semibold text-neutral-950"><Trans>Branding</Trans></h2>
                ) : (
                    <div className="flex items-center gap-1.5">
                        <Button variant="ghost" size="icon-sm" onClick={pop} aria-label={t`Back`}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm font-semibold text-neutral-950">{currentItem?.title}</span>
                    </div>
                )}
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
                {isRoot ? <BrandingPanel /> : currentItem?.component}
            </div>
        </div>
    );
}

export const PageEditorRoute = () => {
    const { t } = useLingui();
    const { projectId } = useParams({
        from: "/_authenticated/project/$projectId/page/$pageId",
    });
    const selectNode = useBuilderStore((state) => state.selectNode);
    const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
    const [brandingOpen, setBrandingOpen] = useState(true);

    // Initialize persistence - loads the active document and enables auto-save.
    const {
        activeScope,
        documents,
        enterScope,
        exitToPage,
        isInitialized,
        saveStatus,
        isSaving,
        saveNow,
    } = useEditorDocumentPersistence();
    useBrandingPersistence();

    // Show loading state until store is initialized with server data
    if (!isInitialized) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <Loader message={t`Loading page...`} />
            </div>
        );
    }

    return (
        <>
            <SiteHeader
                title={t`Page Editor`}
                left={
                    <Button
                        variant={brandingOpen ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setBrandingOpen((open) => !open)}
                        className="-ml-2 gap-1.5 px-2 text-base font-medium"
                        aria-pressed={brandingOpen}
                    >
                        <Palette className="h-4 w-4" />
                        <Trans>Branding</Trans>
                    </Button>
                }
                middle={
                    <MiddleToolbar
                        viewportMode={viewportMode}
                        onViewportChange={setViewportMode}
                    />
                }
                right={
                    <RightToolbar
                        saveStatus={saveStatus}
                        isSaving={isSaving}
                        onSave={saveNow}
                        documentScope={activeScope}
                    />
                }
            />

            <SidebarNavProvider>
                <div className="flex flex-col h-screen overflow-hidden bg-background">
                    {/* Main Workspace */}
                    <div className='flex flex-1 h-full overflow-hidden'>
                        {/* Branding sidebar - second sidebar, to the right of app nav, left of canvas */}
                        {brandingOpen ? (
                            <aside
                                className="flex shrink-0 flex-col border-r border-neutral-200 bg-background"
                                style={{ width: BRANDING_SIDEBAR_WIDTH }}
                            >
                                <SidebarNavProvider>
                                    <BrandingSidebarBody />
                                </SidebarNavProvider>
                            </aside>
                        ) : null}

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
                                <ContextualSiteCanvas
                                    projectId={projectId}
                                    activeScope={activeScope}
                                    documents={documents}
                                    onEnterScope={enterScope}
                                    onExitToPage={exitToPage}
                                />
                            </PageCanvas>
                        </ScrollArea>
                    </div>

                    {/* Floating context menu for selected elements */}
                    <PageEditorAtomEditorWindow />
                    <SingletonFloatingWindow />
                </div>
            </SidebarNavProvider>
        </>
    );
}