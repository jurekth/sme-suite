import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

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
import { type SectionNode } from "@sme-suite/editor-content";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
    AlignLeft,
    CheckSquare,
    ChevronDown,
    ChevronRight,
    List,
    Mail,
    MoreHorizontal,
    Phone,
    Plus,
    Trash2,
    Type,
    ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Trans, useLingui } from "@lingui/react/macro";

import { useBuilderStore } from "../../lib/store";

const EMPTY_PROJECT_ID = "00000000-0000-0000-0000-000000000000" as ProjectId;

type FormFieldType = "text" | "email" | "phone" | "textarea" | "select" | "checkbox";
type FormStatus = "active" | "archived";

interface FormFieldOption {
    id: string;
    label: string;
    value: string;
}

interface FormField {
    id: string;
    type: FormFieldType;
    label: string;
    placeholder?: string;
    helpText?: string;
    required: boolean;
    options?: FormFieldOption[];
}

interface FormSchema {
    version: 1;
    fields: FormField[];
}

interface FormSettings {
    successMessage?: string;
    submitLabel?: string;
    notificationEmail?: string;
}

interface FormRecord {
    id: FormId;
    projectId: ProjectId;
    name: string;
    schema: FormSchema;
    settings: FormSettings;
    status: FormStatus;
    createdAt: Date;
    updatedAt: Date;
}

const FIELD_TYPE_ICON: Record<FormFieldType, typeof Type> = {
    text: Type,
    email: Mail,
    phone: Phone,
    textarea: AlignLeft,
    select: List,
    checkbox: CheckSquare,
};

const FIELD_TYPE_ORDER: FormFieldType[] = [
    "text",
    "email",
    "phone",
    "textarea",
    "select",
    "checkbox",
];

function createField(
    type: FormFieldType,
    labels: { message: string; generalInquiry: string; quoteRequest: string },
): FormField {
    return {
        id: crypto.randomUUID(),
        type,
        label: type === "textarea" ? labels.message : type.charAt(0).toUpperCase() + type.slice(1),
        required: type === "email" || type === "textarea",
        options:
            type === "select"
                ? [
                    { id: crypto.randomUUID(), label: labels.generalInquiry, value: "general" },
                    { id: crypto.randomUUID(), label: labels.quoteRequest, value: "quote" },
                ]
                : undefined,
    };
}

function slugifyOptionLabel(label: string): string {
    return label
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function formsEqual(a: FormRecord, b: FormRecord): boolean {
    return JSON.stringify({
        name: a.name,
        schema: a.schema,
        settings: a.settings,
        status: a.status,
    }) === JSON.stringify({
        name: b.name,
        schema: b.schema,
        settings: b.settings,
        status: b.status,
    });
}

export function ContactFormContentEditor({ section }: { section: SectionNode }) {
    const { t } = useLingui();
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

    const ensureDefault = useMutation(
        orpc.form.ensureDefault.mutationOptions({
            onSuccess: (form) => {
                updateSettings(section.id, { formId: form.id } as Record<string, unknown>);
                queryClient.invalidateQueries({
                    queryKey: orpc.form.getAll.key({ input: { projectId: typedProjectId } }),
                });
                toast.success(t`Contact form connected`);
            },
            onError: (error) => toast.error(error.message),
        }),
    );

    if (section.variantId !== "contact-form") {
        return null;
    }

    const forms = formsQuery.data ?? [];
    const selectedFormId = typeof formId === "string" ? formId : "";

    return (
        <div className="space-y-3">
            <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
                <div>
                    <h3 className="text-sm font-medium">{t`Reusable form`}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {t`Select which project form this section embeds. Edit the form fields inline below.`}
                    </p>
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">{t`Form`}</Label>
                    <Select
                        value={selectedFormId}
                        onValueChange={(value) =>
                            updateSettings(section.id, { formId: value as FormId } as Record<string, unknown>)
                        }
                        disabled={forms.length === 0}
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder={formsQuery.isLoading ? t`Loading forms...` : t`Select a form`} />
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
                        {selectedFormId ? t`Reconnect default` : t`Create default form`}
                    </Button>
                    {selectedFormId && projectId ? (
                        <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                                window.location.assign(`/project/${projectId}/forms/${selectedFormId}`);
                            }}
                        >
                            <Trans>Open Forms page</Trans>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                    ) : null}
                </div>
            </div>

            {selectedFormId && projectId ? (
                <InlineFormEditor
                    key={selectedFormId}
                    projectId={typedProjectId}
                    formId={selectedFormId as FormId}
                />
            ) : null}
        </div>
    );
}

function InlineFormEditor({ projectId, formId }: { projectId: ProjectId; formId: FormId }) {
    const { t } = useLingui();
    const formQuery = useQuery({
        ...orpc.form.getOne.queryOptions({
            input: { projectId, id: formId },
        }),
    });

    if (formQuery.isLoading) {
        return (
            <div className="rounded-xl border bg-muted/20 p-3 text-xs text-muted-foreground">
                {t`Loading form...`}
            </div>
        );
    }

    if (formQuery.error || !formQuery.data) {
        return (
            <div className="rounded-xl border bg-muted/20 p-3 text-xs text-muted-foreground">
                {t`Form not found.`}
            </div>
        );
    }

    return <InlineFormEditorBody key={formQuery.data.id} form={formQuery.data} projectId={projectId} />;
}

function InlineFormEditorBody({ form, projectId }: { form: FormRecord; projectId: ProjectId }) {
    const { t } = useLingui();
    const [draft, setDraft] = useState<FormRecord>(form);
    const [expandedFieldId, setExpandedFieldId] = useState<string | null>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty" | "error">("saved");
    const lastSavedRef = useRef<FormRecord>(form);
    const draftRef = useRef<FormRecord>(form);

    useEffect(() => {
        draftRef.current = draft;
    }, [draft]);

    const updateMutation = useMutation(
        orpc.form.update.mutationOptions({
            onSuccess: (savedForm) => {
                setSaveState("saved");
                lastSavedRef.current = savedForm;
                setDraft((current) => ({ ...current, ...savedForm }));
                queryClient.invalidateQueries({
                    queryKey: orpc.form.getAll.key({ input: { projectId } }),
                });
                queryClient.invalidateQueries({
                    queryKey: orpc.form.getOne.key({ input: { projectId, id: form.id } }),
                });
            },
            onError: () => {
                setSaveState("error");
                toast.error(t`Failed to save form`);
            },
        }),
    );

    const mutateRef = useRef(updateMutation.mutate);
    useEffect(() => {
        mutateRef.current = updateMutation.mutate;
    }, [updateMutation.mutate]);

    const isDirty = useMemo(() => !formsEqual(draft, lastSavedRef.current), [draft]);

    useEffect(() => {
        if (!isDirty) return;
        setSaveState("dirty");
        const timeoutId = window.setTimeout(() => {
            setSaveState("saving");
            const current = draftRef.current;
            mutateRef.current({
                projectId: current.projectId,
                id: current.id,
                name: current.name,
                schema: current.schema,
                settings: current.settings,
                status: current.status,
            });
        }, 800);
        return () => window.clearTimeout(timeoutId);
    }, [draft, isDirty]);

    const updateField = (fieldId: string, patch: Partial<FormField>) => {
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: current.schema.fields.map((field) =>
                    field.id === fieldId ? { ...field, ...patch } : field,
                ),
            },
        }));
    };

    const moveField = (fieldId: string, direction: -1 | 1) => {
        setDraft((current) => {
            const fields = [...current.schema.fields];
            const index = fields.findIndex((field) => field.id === fieldId);
            const nextIndex = index + direction;
            if (index < 0 || nextIndex < 0 || nextIndex >= fields.length) return current;
            const [field] = fields.splice(index, 1);
            if (!field) return current;
            fields.splice(nextIndex, 0, field);
            return { ...current, schema: { ...current.schema, fields } };
        });
    };

    const removeField = (fieldId: string) => {
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: current.schema.fields.filter((field) => field.id !== fieldId),
            },
        }));
        if (expandedFieldId === fieldId) setExpandedFieldId(null);
    };

    const duplicateField = (fieldId: string) => {
        setDraft((current) => {
            const fields = [...current.schema.fields];
            const index = fields.findIndex((field) => field.id === fieldId);
            if (index < 0) return current;
            const source = fields[index];
            if (!source) return current;
            const copy: FormField = {
                ...source,
                id: crypto.randomUUID(),
                label: t`${source.label} copy`,
                options: source.options?.map((option) => ({ ...option, id: crypto.randomUUID() })),
            };
            fields.splice(index + 1, 0, copy);
            return { ...current, schema: { ...current.schema, fields } };
        });
    };

    const addField = (type: FormFieldType) => {
        const field = createField(type, {
            message: t`Message`,
            generalInquiry: t`General inquiry`,
            quoteRequest: t`Quote request`,
        });
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: [...current.schema.fields, field],
            },
        }));
        setExpandedFieldId(field.id);
    };

    const updateOption = (fieldId: string, optionId: string, label: string) => {
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: current.schema.fields.map((field) =>
                    field.id === fieldId
                        ? {
                            ...field,
                            options: field.options?.map((option) =>
                                option.id === optionId
                                    ? { ...option, label, value: slugifyOptionLabel(label) || option.value }
                                    : option,
                            ),
                        }
                        : field,
                ),
            },
        }));
    };

    const addOption = (fieldId: string) => {
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: current.schema.fields.map((field) =>
                    field.id === fieldId
                        ? {
                            ...field,
                            options: [
                                ...(field.options ?? []),
                                { id: crypto.randomUUID(), label: t`New option`, value: crypto.randomUUID() },
                            ],
                        }
                        : field,
                ),
            },
        }));
    };

    const removeOption = (fieldId: string, optionId: string) => {
        setDraft((current) => ({
            ...current,
            schema: {
                ...current.schema,
                fields: current.schema.fields.map((field) =>
                    field.id === fieldId
                        ? { ...field, options: field.options?.filter((option) => option.id !== optionId) }
                        : field,
                ),
            },
        }));
    };

    function handleFieldKeydown(event: KeyboardEvent<HTMLDivElement>, fieldId: string) {
        if (event.altKey && event.key === "ArrowUp") {
            event.preventDefault();
            moveField(fieldId, -1);
            return;
        }
        if (event.altKey && event.key === "ArrowDown") {
            event.preventDefault();
            moveField(fieldId, 1);
            return;
        }
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            setExpandedFieldId((current) => (current === fieldId ? null : fieldId));
        }
    }

    const saveLabel =
        saveState === "saving"
            ? t`Saving...`
            : saveState === "dirty"
                ? t`Unsaved`
                : saveState === "error"
                    ? t`Save failed`
                    : t`Saved`;

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div className="flex items-center justify-between gap-2">
                <input
                    aria-label={t`Form name`}
                    value={draft.name}
                    placeholder={t`Untitled form`}
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                    className="min-w-0 flex-1 rounded-md bg-transparent px-1.5 -mx-1.5 text-sm font-semibold text-neutral-900 outline-none transition-colors hover:bg-white focus:bg-white placeholder:text-neutral-400"
                />
                <span
                    className={cn(
                        "shrink-0 text-[11px]",
                        saveState === "error" ? "text-destructive" : "text-muted-foreground",
                    )}
                >
                    {saveLabel}
                </span>
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t`Fields (${draft.schema.fields.length})`}
                    </Label>
                    <FieldAddControl onAdd={addField} />
                </div>

                <div className="flex flex-col rounded-lg border bg-white">
                    {draft.schema.fields.length === 0 ? (
                        <button
                            type="button"
                            onClick={() => addField("text")}
                            className="flex items-center gap-2 px-2.5 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/40"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <Trans>No fields yet — add one</Trans>
                        </button>
                    ) : (
                        draft.schema.fields.map((field, index) => (
                            <FieldRow
                                key={field.id}
                                field={field}
                                index={index}
                                total={draft.schema.fields.length}
                                expanded={expandedFieldId === field.id}
                                onToggleExpand={() =>
                                    setExpandedFieldId((current) => (current === field.id ? null : field.id))
                                }
                                onUpdate={(patch) => updateField(field.id, patch)}
                                onMove={(direction) => moveField(field.id, direction)}
                                onRemove={() => removeField(field.id)}
                                onDuplicate={() => duplicateField(field.id)}
                                onKeydown={(event) => handleFieldKeydown(event, field.id)}
                                onUpdateOption={(optionId, label) => updateOption(field.id, optionId, label)}
                                onAddOption={() => addOption(field.id)}
                                onRemoveOption={(optionId) => removeOption(field.id, optionId)}
                            />
                        ))
                    )}
                </div>
            </div>

            <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
                <CollapsibleTrigger asChild>
                    <button
                        type="button"
                        className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1.5 text-left text-xs font-medium text-neutral-700 transition-colors hover:bg-muted/40"
                    >
                        {settingsOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        <Trans>Settings</Trans>
                    </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="space-y-3 rounded-lg border bg-white p-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground">{t`Submit button`}</Label>
                            <Input
                                value={draft.settings.submitLabel ?? ""}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        settings: { ...draft.settings, submitLabel: event.target.value },
                                    })
                                }
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground">{t`Notification email`}</Label>
                            <Input
                                type="email"
                                value={draft.settings.notificationEmail ?? ""}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        settings: { ...draft.settings, notificationEmail: event.target.value },
                                    })
                                }
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground">{t`Success message`}</Label>
                            <Textarea
                                value={draft.settings.successMessage ?? ""}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        settings: { ...draft.settings, successMessage: event.target.value },
                                    })
                                }
                                className="min-h-16 text-xs"
                            />
                        </div>
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </div>
    );
}

function FieldRow({
    field,
    index,
    total,
    expanded,
    onToggleExpand,
    onUpdate,
    onMove,
    onRemove,
    onDuplicate,
    onKeydown,
    onUpdateOption,
    onAddOption,
    onRemoveOption,
}: {
    field: FormField;
    index: number;
    total: number;
    expanded: boolean;
    onToggleExpand: () => void;
    onUpdate: (patch: Partial<FormField>) => void;
    onMove: (direction: -1 | 1) => void;
    onRemove: () => void;
    onDuplicate: () => void;
    onKeydown: (event: KeyboardEvent<HTMLDivElement>) => void;
    onUpdateOption: (optionId: string, label: string) => void;
    onAddOption: () => void;
    onRemoveOption: (optionId: string) => void;
}) {
    const { t } = useLingui();
    const Icon = FIELD_TYPE_ICON[field.type];
    const typeLabelMap: Record<FormFieldType, string> = {
        text: t`Text`,
        email: t`Email`,
        phone: t`Phone`,
        textarea: t`Textarea`,
        select: t`Select`,
        checkbox: t`Checkbox`,
    };
    const typeLabel = typeLabelMap[field.type];

    return (
        <div
            tabIndex={0}
            onKeyDown={onKeydown}
            className={cn(
                "group outline-none",
                index > 0 && "border-t border-[#eef0f3]",
            )}
        >
            <div className="flex items-center gap-1.5 px-2 py-1.5">
                <button
                    type="button"
                    onClick={onToggleExpand}
                    className="flex size-5 shrink-0 items-center justify-center rounded text-neutral-500 transition-colors hover:bg-muted"
                    aria-label={typeLabel}
                    title={typeLabel}
                >
                    <Icon className="h-3.5 w-3.5" />
                </button>

                <input
                    aria-label={t`Field label`}
                    value={field.label}
                    placeholder={t`Field label`}
                    onChange={(event) => onUpdate({ label: event.target.value })}
                    onFocus={() => onToggleExpand()}
                    className="min-w-0 flex-1 rounded bg-transparent px-1 -mx-1 text-xs font-medium text-neutral-800 outline-none transition-colors hover:bg-muted/60 focus:bg-muted/60 placeholder:text-neutral-400"
                />

                {field.required ? (
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                        <Trans>Required</Trans>
                    </Badge>
                ) : null}

                <label className="flex shrink-0 items-center">
                    <Switch
                        checked={field.required}
                        onCheckedChange={(checked) => onUpdate({ required: checked })}
                        aria-label={t`Required`}
                    />
                </label>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="shrink-0 text-muted-foreground"
                            aria-label={t`Field actions`}
                        >
                            <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={onToggleExpand}>
                            <Trans>Edit options</Trans>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onMove(-1)} disabled={index === 0}>
                            <Trans>Move up</Trans>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onMove(1)} disabled={index === total - 1}>
                            <Trans>Move down</Trans>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={onDuplicate}>
                            <Trans>Duplicate</Trans>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={onRemove}>
                            <Trans>Delete</Trans>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {expanded && (
                <div className="space-y-2.5 px-2 pb-2 pl-8 pr-2">
                    <div className="grid gap-2">
                        <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">{t`Placeholder`}</Label>
                            <Input
                                value={field.placeholder ?? ""}
                                placeholder={t`Placeholder text`}
                                onChange={(event) => onUpdate({ placeholder: event.target.value })}
                                className="h-7 text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">{t`Help text`}</Label>
                            <Input
                                value={field.helpText ?? ""}
                                placeholder={t`Shown under the field`}
                                onChange={(event) => onUpdate({ helpText: event.target.value })}
                                className="h-7 text-xs"
                            />
                        </div>
                    </div>

                    {field.type === "select" && (
                        <div className="space-y-1.5">
                            <Label className="text-[10px] text-muted-foreground">{t`Options`}</Label>
                            <div className="flex flex-col gap-1.5">
                                {field.options?.map((option) => (
                                    <div key={option.id} className="group/option flex items-center gap-1.5">
                                        <Input
                                            value={option.label}
                                            onChange={(event) => onUpdateOption(option.id, event.target.value)}
                                            className="h-7 flex-1 text-xs"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() => onRemoveOption(option.id)}
                                            className="shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/option:opacity-100"
                                            aria-label={t`Remove option`}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={onAddOption}
                                    className="flex w-fit items-center gap-1 rounded px-1 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-neutral-800"
                                >
                                    <Plus className="h-3 w-3" />
                                    <Trans>Add option</Trans>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function FieldAddControl({ onAdd }: { onAdd: (type: FormFieldType) => void }) {
    const { t } = useLingui();
    const typeLabels: Record<FormFieldType, string> = {
        text: t`Text`,
        email: t`Email`,
        phone: t`Phone`,
        textarea: t`Textarea`,
        select: t`Select`,
        checkbox: t`Checkbox`,
    };
    return (
        <Select onValueChange={(value: FormFieldType) => onAdd(value)}>
            <SelectTrigger size="sm" className="h-7 w-fit text-xs text-muted-foreground">
                <Plus className="h-3 w-3" />
                <Trans>Add field</Trans>
            </SelectTrigger>
            <SelectContent>
                {FIELD_TYPE_ORDER.map((type) => (
                    <SelectItem key={type} value={type}>
                        {typeLabels[type]}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export default ContactFormContentEditor;