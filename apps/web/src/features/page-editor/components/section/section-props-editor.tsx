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
    getSectionBaseProps,
    HERO_HEADING_SIZE_OPTIONS,
    isSectionNode,
    SECTION_SPACING_PRESET_OPTIONS,
    type HeroHeadingSize,
    type SectionBasePropKey,
    type SectionBaseProps,
    type SectionNode,
    type SectionSpacingPreset,
} from "@sme-suite/editor-content";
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

export const SectionPropsEditor = () => {
    const nodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const node = useNode(nodeId);

    if (!node || !isSectionNode(node)) return null;

    return (
        <div className="space-y-4">
            <ContactFormSectionEditor section={node} />
            <HeroSectionEditor section={node} />
            <SectionBasePropsEditor section={node} />
        </div>
    );
};
