import { BooleanInput } from "../prop-editor/boolean-input";
import { DebouncedInput } from "../prop-editor/debounced-input";
import { SelectInput } from "../prop-editor/select-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { orpc, queryClient } from "@/utils/orpc";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { FormId, ProjectId } from "@sme-suite/domain";
import {
    BLOG_SECTION_MAX_POSTS,
    getSectionBaseProps,
    HERO_HEADING_SIZE_OPTIONS,
    isSectionNode,
    normalizeBlogSectionSource,
    SECTION_SPACING_PRESET_OPTIONS,
    type BlogSectionSource,
    type HeroHeadingSize,
    type SectionBasePropKey,
    type SectionBaseProps,
    type SectionImageArrayItem,
    type SectionNode,
    type SectionSpacingPreset,
} from "@sme-suite/editor-content";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuilderStore, useNode } from "../../lib/store";

const EMPTY_PROJECT_ID = "00000000-0000-0000-0000-000000000000" as ProjectId;

const ContactFormSectionEditor = ({ section }: { section: SectionNode }) => {
    const { projectId } = useParams({ strict: false });
    const typedProjectId = (projectId ?? EMPTY_PROJECT_ID) as ProjectId;
    const updateSettings = useBuilderStore((state) => state.updateSettings);
    const formId = (section.props as Record<string, unknown>).formId;

    const formsQuery = useQuery({
        ...orpc.form.getAll.queryOptions({
            input: { projectId: typedProjectId },
        }),
        enabled: !!projectId,
    });

    const ensureDefault = useMutation(orpc.form.ensureDefault.mutationOptions({
        onSuccess: (form) => {
            updateSettings(section.id, { formId: form.id } as Record<string, unknown>);
            queryClient.invalidateQueries({
                queryKey: orpc.form.getAll.key({ input: { projectId: typedProjectId } }),
            });
            toast.success("Contact form connected");
        },
        onError: (error) => toast.error(error.message),
    }));

    if (section.variantId !== "contact-form") {
        return null;
    }

    const forms = formsQuery.data ?? [];
    const selectedFormId = typeof formId === "string" ? formId : "";

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div>
                <h3 className="text-sm font-medium">Reusable form</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    Select which project form this section embeds. Edit fields from the Forms page.
                </p>
            </div>

            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Form</Label>
                <Select
                    value={selectedFormId}
                    onValueChange={(value) => updateSettings(section.id, { formId: value as FormId } as Record<string, unknown>)}
                    disabled={forms.length === 0}
                >
                    <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder={formsQuery.isLoading ? "Loading forms..." : "Select a form"} />
                    </SelectTrigger>
                    <SelectContent>
                        {forms.map((form) => (
                            <SelectItem key={form.id} value={form.id} className="text-xs">
                                {form.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!projectId || ensureDefault.isPending}
                    onClick={() => ensureDefault.mutate({ projectId: typedProjectId })}
                >
                    {selectedFormId ? "Reconnect default" : "Create default form"}
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={!projectId}
                    onClick={() => {
                        if (projectId) {
                            window.location.assign(`/project/${projectId}/forms`);
                        }
                    }}
                >
                    Manage forms
                </Button>
            </div>
        </div>
    );
};

const BlogPostsSectionEditor = ({ section }: { section: SectionNode }) => {
    const { projectId } = useParams({ strict: false });
    const typedProjectId = (projectId ?? EMPTY_PROJECT_ID) as ProjectId;
    const updateSettings = useBuilderStore((state) => state.updateSettings);

    const postsQuery = useQuery({
        ...orpc.blog.getAll.queryOptions({
            input: { projectId: typedProjectId },
        }),
        enabled: !!projectId && section.variantId === "blog-posts",
    });

    if (section.variantId !== "blog-posts") {
        return null;
    }

    const source = normalizeBlogSectionSource((section.props as Record<string, unknown>).source);
    const posts = postsQuery.data ?? [];

    const setSource = (nextSource: BlogSectionSource) => {
        updateSettings(section.id, { source: nextSource } as Record<string, unknown>);
    };

    const togglePost = (postId: string) => {
        if (source.mode !== "selected") return;

        const postIds = source.postIds.includes(postId)
            ? source.postIds.filter((id) => id !== postId)
            : [...source.postIds, postId].slice(0, BLOG_SECTION_MAX_POSTS);

        setSource({ mode: "selected", postIds });
    };

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div>
                <h3 className="text-sm font-medium">Posts</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    Choose which published posts this section shows. Manage posts from the Blog page.
                </p>
            </div>

            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Show</Label>
                <Select
                    value={source.mode}
                    onValueChange={(mode) =>
                        setSource(
                            mode === "selected"
                                ? { mode: "selected", postIds: [] }
                                : { mode: "latest", count: 3 },
                        )
                    }
                >
                    <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="latest" className="text-xs">Latest posts</SelectItem>
                        <SelectItem value="selected" className="text-xs">Hand-picked posts</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {source.mode === "latest" ? (
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Number of posts</Label>
                    <Select
                        value={String(source.count)}
                        onValueChange={(value) => setSource({ mode: "latest", count: Number(value) })}
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Array.from({ length: BLOG_SECTION_MAX_POSTS }, (_, index) => index + 1).map((count) => (
                                <SelectItem key={count} value={String(count)} className="text-xs">
                                    {count}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            ) : (
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                        Posts ({source.postIds.length} of {BLOG_SECTION_MAX_POSTS})
                    </Label>
                    {postsQuery.isLoading ? (
                        <p className="text-xs text-muted-foreground">Loading posts...</p>
                    ) : posts.length === 0 ? (
                        <p className="rounded-lg border border-dashed px-2.5 py-3 text-center text-xs text-muted-foreground">
                            No posts yet. Create one from the Blog page.
                        </p>
                    ) : (
                        <div className="space-y-1.5">
                            {posts.map((post) => {
                                const isDraft = post.status !== "published";
                                const selectedIndex = source.postIds.indexOf(post.id);
                                const isSelected = selectedIndex !== -1;
                                const isFull =
                                    !isSelected && source.postIds.length >= BLOG_SECTION_MAX_POSTS;

                                return (
                                    <button
                                        key={post.id}
                                        type="button"
                                        disabled={isDraft || isFull}
                                        onClick={() => togglePost(post.id)}
                                        className={cn(
                                            "flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors",
                                            isSelected ? "border-foreground/30 bg-white" : "bg-white/50",
                                            isDraft || isFull
                                                ? "cursor-not-allowed opacity-50"
                                                : "hover:bg-white",
                                        )}
                                    >
                                        <span className="truncate">{post.title}</span>
                                        {isDraft ? (
                                            <span className="shrink-0 text-muted-foreground">Draft</span>
                                        ) : isSelected ? (
                                            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-medium">
                                                {selectedIndex + 1}
                                            </span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                        Draft posts cannot be picked; they never appear on the live site.
                    </p>
                </div>
            )}
        </div>
    );
};

const SectionBasePropsEditor = ({ section }: { section: SectionNode }) => {
    const updateSettings = useBuilderStore((state) => state.updateSettings);
    const basePropKeys = getSectionBaseProps(section.variantId);
    const baseProps = section.props as Partial<SectionBaseProps>;

    const updateBaseProp = <TKey extends SectionBasePropKey>(
        key: TKey,
        value: SectionBaseProps[TKey],
    ) => {
        updateSettings(section.id, { [key]: value } as Partial<SectionBaseProps>);
    };

    if (basePropKeys.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">
                This layout does not expose shared section props.
            </p>
        );
    }

    return (
        <div className="space-y-3">


            <div>
                {basePropKeys.map((key) => {
                    switch (key) {
                        case "fullHeight":
                            return (
                                <BooleanInput
                                    key={key}
                                    label="Full height"
                                    value={baseProps.fullHeight ?? false}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "backgroundImage":
                            return (
                                <DebouncedInput
                                    key={key}
                                    label="Background image"
                                    value={baseProps.backgroundImage ?? ""}
                                    placeholder="https://example.com/hero.jpg"
                                    onChange={(value) =>
                                        updateBaseProp(key, value.trim() ? value.trim() : undefined)
                                    }
                                />
                            );

                        case "sectionSpacingTop":
                            return (
                                <SelectInput<SectionSpacingPreset>
                                    key={key}
                                    label="Top spacing"
                                    value={baseProps.sectionSpacingTop ?? ""}
                                    options={SECTION_SPACING_PRESET_OPTIONS}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "sectionSpacingBottom":
                            return (
                                <SelectInput<SectionSpacingPreset>
                                    key={key}
                                    label="Bottom spacing"
                                    value={baseProps.sectionSpacingBottom ?? ""}
                                    options={SECTION_SPACING_PRESET_OPTIONS}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        default:
                            return null;
                    }
                })}
            </div>
        </div>
    );
};

const HeroSectionEditor = ({ section }: { section: SectionNode }) => {
    const updateSectionSettings = useBuilderStore((state) => state.updateSectionSettings);

    if (!section.variantId.startsWith("hero-")) {
        return null;
    }

    const settings = (section.props as Record<string, unknown>).settings as
        | Partial<{ headingSize: HeroHeadingSize }>
        | undefined;

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div>
                <h3 className="text-sm font-medium">Hero design</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    Adjust constrained Hero design settings without changing the section structure.
                </p>
            </div>
            <SelectInput<HeroHeadingSize>
                label="Heading size"
                value={settings?.headingSize ?? "statement"}
                options={HERO_HEADING_SIZE_OPTIONS}
                onChange={(headingSize) => updateSectionSettings(section.id, { headingSize })}
            />
        </div>
    );
};

const GallerySectionEditor = ({ section }: { section: SectionNode }) => {
    const addSectionContentImage = useBuilderStore((state) => state.addSectionContentImage);
    const removeSectionContentImage = useBuilderStore((state) => state.removeSectionContentImage);

    if (!section.variantId.startsWith('gallery-')) {
        return null;
    }

    const content = (section.props as Record<string, unknown>).content as
        | { images?: SectionImageArrayItem[] }
        | undefined;
    const images = content?.images ?? [];
    const maxItems = section.variantId === 'gallery-grid' ? 6 : 8;

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-medium">Images</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {images.length} of {maxItems} images
                    </p>
                </div>
                {images.length < maxItems ? (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 text-xs"
                        onClick={() => addSectionContentImage(section.id, 'images')}
                    >
                        <Plus className="h-3 w-3" />
                        Add
                    </Button>
                ) : null}
            </div>
            {images.length > 0 ? (
                <div className="space-y-1.5">
                    {images.map((image, index) => (
                        <div
                            key={image.id}
                            className="flex items-center justify-between gap-2 rounded-lg border bg-white px-2.5 py-2 text-xs"
                        >
                            <span className="truncate text-muted-foreground">
                                {image.mediaId ? `Image ${index + 1}` : image.alt || `Image ${index + 1}`}
                            </span>
                            <button
                                type="button"
                                className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                onClick={() => removeSectionContentImage(section.id, 'images', image.id)}
                            >
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed py-6 text-center">
                    <p className="text-xs text-muted-foreground">No images yet</p>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="mt-2 h-7 gap-1 text-xs"
                        onClick={() => addSectionContentImage(section.id, 'images')}
                    >
                        <Plus className="h-3 w-3" />
                        Add image
                    </Button>
                </div>
            )}
        </div>
    );
};

export const SectionPropsEditor = () => {
    const nodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const node = useNode(nodeId);

    if (!node || !isSectionNode(node)) return null;

    return (
        <div className="space-y-4">
            <BlogPostsSectionEditor section={node} />
            <ContactFormSectionEditor section={node} />
            <HeroSectionEditor section={node} />
            <GallerySectionEditor section={node} />
            <SectionBasePropsEditor section={node} />
        </div>
    );
};
