import { BooleanInput } from "../prop-editor/boolean-input";
import { DebouncedInput } from "../prop-editor/debounced-input";
import { SelectInput } from "../prop-editor/select-input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { ProjectId } from "@sme-suite/domain";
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
    type SectionNode,
    type SectionSpacingPreset,
} from "@sme-suite/editor-content";
import { cn } from "@/lib/utils";
import { useBuilderStore, useNode } from "../../lib/store";
import { useLingui } from "@lingui/react/macro";

const EMPTY_PROJECT_ID = "00000000-0000-0000-0000-000000000000" as ProjectId;

const BlogPostsSectionEditor = ({ section }: { section: SectionNode }) => {
    const { t } = useLingui();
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
                <h3 className="text-sm font-medium">{t`Posts`}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    {t`Choose which published posts this section shows. Manage posts from the Blog page.`}
                </p>
            </div>

            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t`Show`}</Label>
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
                        <SelectItem value="latest" className="text-xs">{t`Latest posts`}</SelectItem>
                        <SelectItem value="selected" className="text-xs">{t`Hand-picked posts`}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {source.mode === "latest" ? (
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">{t`Number of posts`}</Label>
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
                        {t`Posts (${source.postIds.length} of ${BLOG_SECTION_MAX_POSTS})`}
                    </Label>
                    {postsQuery.isLoading ? (
                        <p className="text-xs text-muted-foreground">{t`Loading posts...`}</p>
                    ) : posts.length === 0 ? (
                        <p className="rounded-lg border border-dashed px-2.5 py-3 text-center text-xs text-muted-foreground">
                            {t`No posts yet. Create one from the Blog page.`}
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
                                            <span className="shrink-0 text-muted-foreground">{t`Draft`}</span>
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
                        {t`Draft posts cannot be picked; they never appear on the live site.`}
                    </p>
                </div>
            )}
        </div>
    );
};

const SectionBasePropsEditor = ({ section }: { section: SectionNode }) => {
    const { t } = useLingui();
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
                {t`This layout does not expose shared section props.`}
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
                                    label={t`Full height`}
                                    value={baseProps.fullHeight ?? false}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "backgroundImage":
                            return (
                                <DebouncedInput
                                    key={key}
                                    label={t`Background image`}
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
                                    label={t`Top spacing`}
                                    value={baseProps.sectionSpacingTop ?? ""}
                                    options={SECTION_SPACING_PRESET_OPTIONS}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "sectionSpacingBottom":
                            return (
                                <SelectInput<SectionSpacingPreset>
                                    key={key}
                                    label={t`Bottom spacing`}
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
    const { t } = useLingui();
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
                <h3 className="text-sm font-medium">{t`Hero design`}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    {t`Adjust constrained Hero design settings without changing the section structure.`}
                </p>
            </div>
            <SelectInput<HeroHeadingSize>
                label={t`Heading size`}
                value={settings?.headingSize ?? "statement"}
                options={HERO_HEADING_SIZE_OPTIONS}
                onChange={(headingSize) => updateSectionSettings(section.id, { headingSize })}
            />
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
            <HeroSectionEditor section={node} />
            <SectionBasePropsEditor section={node} />
        </div>
    );
};
