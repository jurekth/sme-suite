import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { orpc, queryClient } from '@/utils/orpc'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from "@/components/ui/toast"
import {
    DEFAULT_BRANDING,
    normalizeBranding,
    type Branding,
} from '@sme-suite/domain/branding'
import type { PageId, ProjectId } from '@sme-suite/domain'

import Loader from '@/components/loader'
import {
    Loader2,
    Plus,
    MoreHorizontal,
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
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { SiteWrapper } from '@/components/site-wrapper'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProjectPages } from '@f/page-editor/hooks/use-page'
import {
    parseBuilderDocument,
    parsePageContent,
    type BuilderDocumentContent,
} from '@f/page-editor/lib/page-content'
import { PublicSiteRenderer } from '@f/page-editor/components/public-page-renderer'
import { Surface } from '@/components/ui/surface'
import { Trans, useLingui } from '@lingui/react/macro'

export const Route = createFileRoute('/_authenticated/project/$projectId/pages')({
    component: RouteComponent,
})

type PageCardPage = {
    id: PageId | string
    name: string
    slug: string
    content: unknown | null
    isPrivate?: boolean
}

function RouteComponent() {
    const { projectId } = Route.useParams()
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [activeTab, setActiveTab] = useState<'public' | 'private'>('public')
    const { t } = useLingui()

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

    if (isLoading || isProjectLoading || isSiteLayoutLoading) return <div className="h-full flex items-center justify-center"><Loader message={t`Loading...`} /></div>
    if (error || projectError || siteLayoutError || !project) return <div className="p-8 text-center text-red-500"><Trans>Error loading pages</Trans></div>

    const branding: Branding = project.settings?.branding
        ? normalizeBranding(project.settings.branding)
        : DEFAULT_BRANDING
    const header = parseBuilderDocument(siteLayout?.header?.content)
    const footer = parseBuilderDocument(siteLayout?.footer?.content)

    return (
        <SiteWrapper title={t`Pages`}>
            <div className="min-h-screen p-8 w-full">
                <div className="max-w-[1200px] mx-auto space-y-8">
                    <div className='flex justify-between'>
                        <Tabs defaultValue="public" onValueChange={(v) => setActiveTab(v as 'public' | 'private')}>
                            <TabsList>
                                <TabsTrigger value="public"><Trans>Public</Trans></TabsTrigger>
                                <TabsTrigger value="private"><Trans>Private</Trans></TabsTrigger>
                            </TabsList>
                        </Tabs>
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <Plus className="h-4 w-4" /> <Trans>Create Page</Trans>
                        </Button>
                    </div>


                    {/* --- The Grid --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-6">
                        {pages
                            ?.filter((page) => (activeTab === 'private') === !!page.isPrivate)
                            .map((page) => (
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
                        <Surface
                            onClick={() => setIsCreateOpen(true)}
                            className="group flex flex-col items-center justify-center "
                        >
                            <div className="h-10 w-10 rounded-full bg-secondary group-hover:bg-background flex items-center justify-center transition-colors mb-3 border">
                                <Plus className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                            </div>
                            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors"><Trans>Create New Page</Trans></span>
                        </Surface>
                    </div>

                </div>

                {/* --- Dialogs --- */}
                <CreatePageDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} projectId={projectId} />
            </div>
        </SiteWrapper >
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
    const { t } = useLingui()

    const deletePage = useMutation(orpc.page.delete.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.page.getAll.key({ input: { projectId } }) })
            toast.success(t`Page deleted`)
            setDeleteOpen(false)
        },
        onError: (err) => {
            toast.error(err.message)
        }
    }))

    const setVisibility = useMutation(orpc.page.setVisibility.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.page.getAll.key({ input: { projectId } }) })
            toast.success(page.isPrivate ? t`Page moved to Public` : t`Page moved to Private`)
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
            <Surface className="group flex flex-col">
                {/* 1. Thumbnail Area */}
                <div className="relative rounded-t-xl aspect-[16/10] overflow-hidden transition-all duration-300">


                    {/* Loading overlay */}
                    {isNavigating && (
                        <div className="absolute inset-0 z-20 bg-background/80 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                    )}



                    <button
                        onClick={handleCardClick}
                        tabIndex={-1}
                        disabled={isNavigating}
                        className="absolute inset-0 z-10 rounded-xl cursor-pointer"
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
                                    <Trans>Home</Trans>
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
                            <DropdownMenuLabel><Trans>Actions</Trans></DropdownMenuLabel>
                            <DropdownMenuItem
                                onSelect={() =>
                                    navigate({
                                        to: '/project/$projectId/page/$pageId',
                                        params: { projectId, pageId: page.id.toString() },
                                    })
                                }
                            >
                                <Trans>Edit Design</Trans>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Trans>Duplicate</Trans>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Trans>Open Live</Trans>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onSelect={() =>
                                    setVisibility.mutate({
                                        projectId: projectId as ProjectId,
                                        id: page.id as PageId,
                                        isPrivate: !page.isPrivate,
                                    })
                                }
                                disabled={setVisibility.isPending}
                            >
                                {page.isPrivate ? <Trans>Move to Public</Trans> : <Trans>Move to Private</Trans>}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => setDeleteOpen(true)}
                            >
                                <Trans>Delete</Trans>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </Surface >

            {/* Delete Confirmation */}
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle><Trans>Delete Page</Trans></DialogTitle>
                        <DialogDescription>
                            <Trans>Are you sure you want to delete "{page.name}"? This action cannot be undone.</Trans>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="secondary"><Trans>Cancel</Trans></Button>
                        </DialogClose>
                        <Button
                            onClick={() => {
                                deletePage.mutate({
                                    projectId: projectId as ProjectId,
                                    id: page.id as PageId,
                                })
                            }}
                            disabled={deletePage.isPending}
                            variant="destructive"
                        >
                            {deletePage.isPending ? <Trans>Deleting...</Trans> : <Trans>Delete Page</Trans>}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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
            <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-muted-foreground">
                <Trans>No saved content</Trans>
            </div>
        )
    }

    return (
        <div className="absolute inset-0 pt-1 px-1 overflow-hidden bg-white" aria-hidden="true" inert>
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
    const { t } = useLingui()

    const createPage = useMutation(orpc.page.create.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orpc.page.getAll.key({ input: { projectId } }) })
            onOpenChange(false)
            setName('')
            setSlug('')
            toast.success(t`Page created successfully`)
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
                    <DialogTitle><Trans>Create New Page</Trans></DialogTitle>
                    <DialogDescription><Trans>Add a new page to your website structure.</Trans></DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="name"><Trans>Page Name</Trans></Label>
                        <Input
                            id="name"
                            className='w-full'
                            placeholder={t`e.g. Legal Notice`}
                            value={name}
                            onChange={handleNameChange}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="slug"><Trans>URL Slug</Trans></Label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">/</span>
                            <Input
                                id="slug"
                                placeholder="legal-notice"
                                value={slug}
                                className="w-full font-mono pl-6"
                                onChange={(e) => setSlug(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter className="mt-4">
                        <Button className='flex-1' type="button" variant="secondary" onClick={() => onOpenChange(false)}><Trans>Cancel</Trans></Button>
                        <Button className='flex-1' type="submit" disabled={createPage.isPending}>
                            {createPage.isPending ? <Trans>Creating...</Trans> : <Trans>Create Page</Trans>}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
