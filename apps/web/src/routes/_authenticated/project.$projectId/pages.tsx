import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { orpc, queryClient } from '@/utils/orpc'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import {
    DEFAULT_BRANDING,
    mergeBrandingWithDefaults,
    type Branding,
} from '@sme-suite/editor-content'
import type { PageId, ProjectId } from '@sme-suite/domain'

import Loader from '@/components/loader'
import {
    Loader2,
    Plus,
    Trash2,
    Search,
    MoreHorizontal,
    Pencil,
    Copy,
    Filter,
    Folder,
    ExternalLink,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { SiteWrapper } from '@/components/site-wrapper'
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProjectPages } from '@f/page-editor/hooks/use-page'
import {
    parseBuilderDocument,
    parsePageContent,
    type BuilderDocumentContent,
} from '@f/page-editor/lib/page-content'
import { PublicSiteRenderer } from '@f/page-editor/components/public-page-renderer'

export const Route = createFileRoute('/_authenticated/project/$projectId/pages')({
    component: RouteComponent,
})

type PageCardPage = {
    id: PageId | string
    name: string
    slug: string
    content: unknown | null
}

function RouteComponent() {
    const { projectId } = Route.useParams()
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active')

    const { data: pages, isLoading, error } = useProjectPages(projectId)
    const {
        data: project,
        isLoading: isProjectLoading,
        error: projectError,
    } = useQuery(orpc.project.getOne.queryOptions({
        input: { id: projectId as ProjectId },
    }))
    const {
        data: siteLayout,
        isLoading: isSiteLayoutLoading,
        error: siteLayoutError,
    } = useQuery(orpc.siteLayout.getAll.queryOptions({
        input: { projectId: projectId as ProjectId },
    }))

    if (isLoading || isProjectLoading || isSiteLayoutLoading) return <div className="h-full flex items-center justify-center"><Loader message="Loading..." /></div>
    if (error || projectError || siteLayoutError || !project) return <div className="p-8 text-center text-red-500">Error loading pages</div>

    const branding: Branding = project.settings?.branding
        ? mergeBrandingWithDefaults(project.settings.branding as Record<string, unknown>)
        : DEFAULT_BRANDING
    const header = parseBuilderDocument(siteLayout?.header?.content)
    const footer = parseBuilderDocument(siteLayout?.footer?.content)

    return (
        <SiteWrapper title="Pages">
            <div className="min-h-screen p-8 w-full">
                <div className="max-w-[1800px] mx-auto space-y-8">

                    {/* --- Header Section --- */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                        {/* Left: Title and Tabs */}
                        <div className="flex items-center gap-6">
                            <h1 className="text-2xl font-bold tracking-tight">Pages</h1>

                            {/* Tabs implemented with standard Button variants */}
                            <Tabs>
                                <TabsList className=''>
                                    <TabsTrigger
                                        onClick={() => setActiveTab('active')}
                                        className="h-8 text-xs flex-1 leading-none px-2"
                                        value='active'
                                    >
                                        Active
                                    </TabsTrigger>
                                    <TabsTrigger
                                        onClick={() => setActiveTab('active')}
                                        className="h-8 text-xs flex-1 leading-none px-2"
                                        value='archive'
                                    >
                                        Archive
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>

                        {/* Right: Actions Toolbar */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 mr-2">
                                <Button variant="secondary" size="icon">
                                    <Search className="h-4 w-4" />
                                </Button>
                                <Button variant="secondary" size="icon">
                                    <Filter className="h-4 w-4" />
                                </Button>
                                <Button variant="secondary" size="icon">
                                    <Folder className="h-4 w-4" />
                                </Button>
                            </div>

                            <Button onClick={() => setIsCreateOpen(true)}>
                                <Plus className="h-4 w-4" /> Create Page
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* --- The Grid --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                        {pages?.map((page) => (
                            <PageCard
                                key={page.id}
                                page={page}
                                projectId={projectId}
                                branding={branding}
                                header={header}
                                footer={footer}
                            />
                        ))}

                        {/* "Create" Placeholder Card */}
                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="group flex flex-col items-center justify-center rounded-xl border border-dashed hover:border-primary/50 hover:bg-muted/40 transition-all cursor-pointer bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <div className="h-10 w-10 rounded-full bg-secondary group-hover:bg-background flex items-center justify-center transition-colors mb-3 border">
                                <Plus className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                            </div>
                            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Create New Page</span>
                        </button>
                    </div>

                </div>

                {/* --- Dialogs --- */}
                <CreatePageDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} projectId={projectId} />
            </div>
        </SiteWrapper>
    )
}

// --- Component: Visual Page Card ---
function PageCard({
    page,
    projectId,
    branding,
    header,
    footer,
}: {
    page: PageCardPage
    projectId: string
    branding: Branding
    header: BuilderDocumentContent | null
    footer: BuilderDocumentContent | null
}) {
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [isNavigating, setIsNavigating] = useState(false)
    const navigate = useNavigate()
    const isHome = page.slug === 'home' || page.slug === '';

    const deletePage = useMutation(orpc.page.delete.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.page.getAll.key({ input: { projectId } }) })
            toast.success("Page deleted")
        },
        onError: (err) => {
            toast.error(err.message)
        }
    }))

    const handleCardClick = (e: React.MouseEvent) => {
        e.preventDefault()
        setIsNavigating(true)
        navigate({
            to: '/project/$projectId/page/$pageId',
            params: { projectId, pageId: page.id.toString() }
        })
    }

    return (
        <>
            <div className="group flex flex-col bg-card rounded-2xl">
                {/* 1. Thumbnail Area */}
                <div className="relative aspect-[16/10] bg-background rounded-xl overflow-hidden border transition-all duration-300">


                    {/* Loading overlay */}
                    {isNavigating && (
                        <div className="absolute inset-0 z-20 bg-background/80 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                    )}



                    <button
                        onClick={handleCardClick}
                        disabled={isNavigating}
                        className="absolute inset-0 z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-ring rounded-xl cursor-pointer"
                    />


                    <PageThumbnailPreview
                        page={page}
                        projectId={projectId}
                        branding={branding}
                        header={header}
                        footer={footer}
                    />

                </div>

                {/* 2. Footer Area (Title + Actions) */}
                <div className="flex items-start justify-between py-6 px-4 ">
                    <div className="flex flex-col gap-1 min-w-0">
                        <h3 className="font-semibold text-sm leading-none truncate pr-2 group-hover:text-primary transition-colors">
                            {page.name}
                        </h3>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground font-mono truncate">
                                /{page.slug}
                            </span>
                            {isHome && (
                                <Badge variant="secondary" className="text-[10px] h-4 px-1 py-0 rounded-sm font-normal">
                                    Home
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Dropdown Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-full -mr-2 text-muted-foreground hover:text-foreground">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <Link to={'/project/$projectId/page/$pageId'} params={{ projectId, pageId: page.id.toString() }}>
                                    <Pencil className="mr-2 h-4 w-4" /> Edit Design
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Copy className="mr-2 h-4 w-4" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a href="#" target="_blank">
                                    <ExternalLink className="mr-2 h-4 w-4" /> Open Live
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                onClick={() => setDeleteOpen(true)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div >

            {/* Delete Confirmation */}
            < AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen} >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Page</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-medium text-foreground">"{page.name}"</span>?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => { e.preventDefault(); deletePage.mutate({ projectId: projectId as ProjectId, id: page.id as PageId }) }}
                            disabled={deletePage.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deletePage.isPending ? "Deleting..." : "Delete Page"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog >
        </>
    )
}

function PageThumbnailPreview({
    page,
    projectId,
    branding,
    header,
    footer,
}: {
    page: PageCardPage
    projectId: string
    branding: Branding
    header: BuilderDocumentContent | null
    footer: BuilderDocumentContent | null
}) {
    const content = parsePageContent(page.content)

    if (!content?.page || content.page.rootOrder.length === 0) {
        return (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/30 text-xs font-medium text-muted-foreground">
                No saved content
            </div>
        )
    }

    return (
        <div className="absolute inset-0 overflow-hidden bg-white" aria-hidden="true">
            <div
                className="pointer-events-none origin-top-left"
                style={{
                    width: '400%',
                    minHeight: '400%',
                    transform: 'scale(0.25)',
                }}
            >
                <PublicSiteRenderer
                    projectId={projectId}
                    page={content.page}
                    header={header}
                    footer={footer}
                    branding={branding}
                    className="min-h-0"
                />
            </div>
        </div>
    )
}

// --- Create Dialog ---
function CreatePageDialog({ open, onOpenChange, projectId }: { open: boolean, onOpenChange: (v: boolean) => void, projectId: string }) {
    const [name, setName] = useState('')
    const [slug, setSlug] = useState('')

    const createPage = useMutation(orpc.page.create.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.page.getAll.key({ input: { projectId } }) })
            onOpenChange(false)
            setName('')
            setSlug('')
            toast.success("Page created successfully")
        },
        onError: (err) => {
            toast.error(err.message)
        }
    }))

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setName(val)
        const currentSlugIsAuto = slug === '' || slug === name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        if (currentSlugIsAuto) {
            setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''))
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        createPage.mutate({ projectId, name, slug })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create New Page</DialogTitle>
                    <DialogDescription>Add a new page to your website structure.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Page Name</Label>
                        <Input
                            id="name"
                            placeholder="e.g. Legal Notice"
                            value={name}
                            onChange={handleNameChange}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="slug">URL Slug</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">/</span>
                            <Input
                                id="slug"
                                placeholder="legal-notice"
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                className="pl-6 font-mono text-sm"
                            />
                        </div>
                    </div>
                    <DialogFooter className="mt-4">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={createPage.isPending}>
                            {createPage.isPending ? "Creating..." : "Create Page"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
