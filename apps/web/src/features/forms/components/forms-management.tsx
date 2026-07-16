import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlignLeft,
  ArrowLeft,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Inbox,
  List,
  Loader2,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  Trash2,
  Type,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Trans, useLingui } from "@lingui/react/macro";

import Loader from "@/components/loader";
import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Surface } from "@/components/ui/surface";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableHeadRow,
  TableRow,
} from "@/components/ui/table";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { orpc, queryClient } from "@/utils/orpc";
import type { FormId, ProjectId } from "@sme-suite/domain";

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

interface FormSubmission {
  id: string;
  formId: FormId;
  values: Record<string, unknown>;
  status: "new" | "read" | "archived" | "spam";
  pageUrl?: string | null;
  submittedAt: Date;
}

type FieldTypeMeta = { label: string; icon: typeof Type };

function getFieldTypeMeta(
  t: ReturnType<typeof useLingui>["t"],
): Record<FormFieldType, FieldTypeMeta> {
  return {
    text: { label: t`Text`, icon: Type },
    email: { label: t`Email`, icon: Mail },
    phone: { label: t`Phone`, icon: Phone },
    textarea: { label: t`Textarea`, icon: AlignLeft },
    select: { label: t`Select`, icon: List },
    checkbox: { label: t`Checkbox`, icon: CheckSquare },
  };
}

const FIELD_TYPE_ORDER: FormFieldType[] = [
  "text",
  "email",
  "phone",
  "textarea",
  "select",
  "checkbox",
];

const INTER_FONT_STYLE = {
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  letterSpacing: 0,
} as const;

function createField(type: FormFieldType, t: ReturnType<typeof useLingui>["t"]): FormField {
  return {
    id: crypto.randomUUID(),
    type,
    label: type === "textarea" ? t`Message` : type.charAt(0).toUpperCase() + type.slice(1),
    required: type === "email" || type === "textarea",
    options: type === "select"
      ? [
        { id: crypto.randomUUID(), label: t`General inquiry`, value: "general" },
        { id: crypto.randomUUID(), label: t`Quote request`, value: "quote" },
      ]
      : undefined,
  };
}

function createClientDefaultSchema(t: ReturnType<typeof useLingui>["t"]): FormSchema {
  return {
    version: 1,
    fields: [
      { ...createField("text", t), label: t`Name`, required: true },
      { ...createField("email", t), label: t`Email`, required: true },
      { ...createField("phone", t), label: t`Phone`, required: false },
      { ...createField("textarea", t), label: t`Message`, required: true },
      { ...createField("checkbox", t), label: t`I agree to be contacted`, required: true },
    ],
  };
}

function createBlankDraft(projectId: ProjectId, t: ReturnType<typeof useLingui>["t"]): FormRecord {
  return {
    id: crypto.randomUUID() as FormId,
    projectId,
    name: t`Contact form`,
    schema: createClientDefaultSchema(t),
    settings: {
      successMessage: t`Thanks, your message was sent.`,
      submitLabel: t`Send message`,
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function slugifyOptionLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatDateTime(value: Date | string): string {
  return new Date(value).toLocaleString();
}

function formatRelativeDate(value: Date | string, t: ReturnType<typeof useLingui>["t"]): string {
  const date = new Date(value);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return t`just now`;
  if (diffMin < 60) return t`${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return t`${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return t`${diffDay}d ago`;
  return date.toLocaleDateString();
}

function formatSubmissionValue(field: FormField, value: unknown, t: ReturnType<typeof useLingui>["t"]): string {
  if (field.type === "checkbox") {
    return value === true ? t`Yes` : t`No`;
  }
  if (field.type === "select" && typeof value === "string") {
    return field.options?.find((option) => option.value === value)?.label ?? value;
  }
  return typeof value === "string" && value.length > 0 ? value : "-";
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

// ============================================================================
// Forms list page
// ============================================================================

export function FormsListPage({ projectId }: { projectId: string }) {
  const { t } = useLingui();
  const typedProjectId = projectId as ProjectId;
  const navigate = useNavigate();

  const formsQuery = useQuery(
    orpc.form.getAll.queryOptions({
      input: { projectId: typedProjectId },
    }),
  );

  const forms = formsQuery.data ?? [];

  const createMutation = useMutation(
    orpc.form.create.mutationOptions({
      onSuccess: (createdForm) => {
        queryClient.invalidateQueries({
          queryKey: orpc.form.getAll.key({ input: { projectId: typedProjectId } }),
        });
        navigate({
          to: "/project/$projectId/forms/$formId",
          params: { projectId, formId: createdForm.id },
        });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const ensureDefault = useMutation(
    orpc.form.ensureDefault.mutationOptions({
      onSuccess: (createdForm) => {
        queryClient.invalidateQueries({
          queryKey: orpc.form.getAll.key({ input: { projectId: typedProjectId } }),
        });
        toast.success(t`Default contact form created`);
        navigate({
          to: "/project/$projectId/forms/$formId",
          params: { projectId, formId: createdForm.id },
        });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  function handleNewForm() {
    const draft = createBlankDraft(typedProjectId, t);
    createMutation.mutate({
      projectId: draft.projectId,
      name: draft.name,
      schema: draft.schema,
      settings: draft.settings,
      status: draft.status,
    });
  }

  if (formsQuery.isLoading) {
    return (
      <SiteWrapper title={t`Forms`}>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader message={t`Loading forms...`} />
        </div>
      </SiteWrapper>
    );
  }

  if (formsQuery.error) {
    return (
      <SiteWrapper title={t`Forms`}>
        <div className="flex h-[80vh] items-center justify-center p-6 text-destructive">
          <Trans>Error loading forms.</Trans>
        </div>
      </SiteWrapper>
    );
  }

  return (
    <SiteWrapper
      title={t`Forms`}
      right={
        forms.length > 0 ? (
          <Button onClick={handleNewForm} disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <Trans>New Form</Trans>
          </Button>
        ) : null
      }
    >
      <main
        className="min-h-full px-3 pb-3 pt-[14px]"
        style={INTER_FONT_STYLE}
      >
        <div className="mx-auto w-full max-w-[900px]">
          <Text variant="h5" className="mb-[17px] text-neutral-600 font-semibold">
            <Trans>Collect inquiries and leads from your website.</Trans>
          </Text>

          {forms.length === 0 ? (
            <Surface className="flex min-h-[320px] flex-col items-center justify-center gap-4 p-card text-center">
              <div className="rounded-full bg-muted p-3">
                <Inbox className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <Text variant="h5" className="text-neutral-800">
                  <Trans>No forms yet</Trans>
                </Text>
                <Text
                  variant="body-sm"
                  className="mt-1 max-w-md text-muted-foreground"
                >
                  <Trans>Create a contact form to start collecting customer inquiries from your website.</Trans>
                </Text>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => ensureDefault.mutate({ projectId: typedProjectId })}
                  disabled={ensureDefault.isPending}
                >
                  {ensureDefault.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <Trans>Create Contact Form</Trans>
                </Button>
                <Button onClick={handleNewForm} disabled={createMutation.isPending}>
                  {createMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <Trans>New Form</Trans>
                </Button>
              </div>
            </Surface>
          ) : (
            <Surface className="p-card">
              <div className="divide-y divide-[#eef0f3]">
                {forms.map((form) => (
                  <Link
                    key={form.id}
                    to="/project/$projectId/forms/$formId"
                    params={{ projectId, formId: form.id }}
                    className="group flex items-center justify-between gap-4 px-2 py-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <span className="min-w-0">
                      <Text variant="action" className="block truncate text-neutral-800">
                        {form.name}
                      </Text>
                      <Text variant="body-xs" className="text-muted-foreground">
                        {t`${form.schema.fields.length} fields · Updated ${formatRelativeDate(form.updatedAt, t)}`}
                      </Text>
                    </span>
                    <Badge variant={form.status === "active" ? "default" : "secondary"}>
                      {form.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            </Surface>
          )}
        </div>
      </main>
    </SiteWrapper>
  );
}

// ============================================================================
// Form detail / editor page
// ============================================================================

export function FormDetailPage({
  projectId,
  formId,
}: {
  projectId: string;
  formId: string;
}) {
  const { t } = useLingui();
  const typedProjectId = projectId as ProjectId;
  const typedFormId = formId as FormId;

  const formQuery = useQuery(
    orpc.form.getOne.queryOptions({
      input: { projectId: typedProjectId, id: typedFormId },
    }),
  );

  const submissionsQuery = useQuery({
    ...orpc.form.getSubmissions.queryOptions({
      input: { projectId: typedProjectId, formId: typedFormId },
    }),
    enabled: !!formQuery.data,
  });

  if (formQuery.isLoading) {
    return (
      <SiteWrapper title={t`Forms`}>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader message={t`Loading form...`} />
        </div>
      </SiteWrapper>
    );
  }

  if (formQuery.error || !formQuery.data) {
    return (
      <SiteWrapper title={t`Forms`}>
        <main className="min-h-full px-3 pb-3 pt-[14px]" style={INTER_FONT_STYLE}>
          <div className="mx-auto flex h-[80vh] w-full max-w-[900px] flex-col items-center justify-center gap-4 text-center">
            <div className="rounded-full bg-muted p-3">
              <Inbox className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <Text variant="h5" className="text-neutral-800">
                <Trans>Form not found</Trans>
              </Text>
              <Text variant="body-sm" className="mt-1 text-muted-foreground">
                <Trans>This form may have been deleted or moved.</Trans>
              </Text>
            </div>
            <Button asChild variant="outline">
              <Link to="/project/$projectId/forms" params={{ projectId }}>
                <ArrowLeft className="h-4 w-4" />
                <Trans>Back to Forms</Trans>
              </Link>
            </Button>
          </div>
        </main>
      </SiteWrapper>
    );
  }

  return (
    <FormEditor
      projectId={projectId}
      form={formQuery.data}
      submissions={submissionsQuery.data ?? []}
      submissionsLoading={submissionsQuery.isLoading}
    />
  );
}

type SaveState = "saved" | "saving" | "dirty" | "error";

function FormEditor({
  projectId,
  form,
  submissions,
  submissionsLoading,
}: {
  projectId: string;
  form: FormRecord;
  submissions: FormSubmission[];
  submissionsLoading: boolean;
}) {
  const { t } = useLingui();
  const [draft, setDraft] = useState<FormRecord>(form);
  const [expandedFieldId, setExpandedFieldId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");

  const updateMutation = useMutation(
    orpc.form.update.mutationOptions({
      onSuccess: (savedForm) => {
        setSaveState("saved");
        setDraft((current) => ({ ...current, ...savedForm }));
        queryClient.invalidateQueries({
          queryKey: orpc.form.getAll.key({
            input: { projectId: form.projectId },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: orpc.form.getOne.key({
            input: { projectId: form.projectId, id: form.id },
          }),
        });
      },
      onError: () => {
        setSaveState("error");
        toast.error(t`Failed to save form`);
      },
    }),
  );

  const lastSavedRef = useRef<FormRecord>(form);

  const isDirty = useMemo(() => !formsEqual(draft, lastSavedRef.current), [draft]);

  useEffect(() => {
    if (!isDirty) return;
    setSaveState("dirty");
    const timeoutId = window.setTimeout(() => {
      setSaveState("saving");
      const input = {
        projectId: draft.projectId,
        id: draft.id,
        name: draft.name,
        schema: draft.schema,
        settings: draft.settings,
        status: draft.status,
      };
      updateMutation.mutate(input);
    }, 800);
    return () => window.clearTimeout(timeoutId);
  }, [draft, isDirty, updateMutation]);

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
        options: source.options?.map((option) => ({
          ...option,
          id: crypto.randomUUID(),
        })),
      };
      fields.splice(index + 1, 0, copy);
      return { ...current, schema: { ...current.schema, fields } };
    });
  };

  const addField = (type: FormFieldType) => {
    const field = createField(type, t);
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
            ? {
                ...field,
                options: field.options?.filter((option) => option.id !== optionId),
              }
            : field,
        ),
      },
    }));
  };

  function handleFieldKeydown(event: KeyboardEvent<HTMLDivElement>, fieldId: string, index: number) {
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
      return;
    }
    if (index === 0 && event.key === "Backspace" && event.ctrlKey) {
      // reserved; do nothing for now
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
    <SiteWrapper title={form.name}>
      <main className="min-h-full px-3 pb-3 pt-[14px]" style={INTER_FONT_STYLE}>
        <div className="mx-auto w-full max-w-[900px]">
          {/* Inline header */}
          <div className="mb-4 flex flex-col gap-3">
            <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 text-muted-foreground">
              <Link to="/project/$projectId/forms" params={{ projectId }}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <Trans>Forms</Trans>
              </Link>
            </Button>

            <input
              aria-label={t`Form name`}
              value={draft.name}
              placeholder={t`Untitled form`}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              className="w-full rounded-md bg-transparent px-1 -mx-1 text-2xl font-semibold tracking-tight text-neutral-900 outline-none transition-colors hover:bg-muted/40 focus:bg-muted/40 placeholder:text-neutral-400"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Text variant="body-xs" className="text-muted-foreground">
                {t`${draft.schema.fields.length} fields · Updated ${formatRelativeDate(draft.updatedAt, t)}`}
              </Text>
              <div className="flex items-center gap-2">
                <Select
                  value={draft.status}
                  onValueChange={(value: FormStatus) => setDraft({ ...draft, status: value })}
                >
                  <SelectTrigger size="sm" className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active"><Trans>Active</Trans></SelectItem>
                    <SelectItem value="archived"><Trans>Archived</Trans></SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1.5 px-2">
                  {saveState === "saving" && (
                    <Loader2 className="size-3 animate-spin text-muted-foreground" />
                  )}
                  <Text
                    variant="body-xs"
                    className={
                      saveState === "error"
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }
                  >
                    {saveLabel}
                  </Text>
                </div>
              </div>
            </div>
          </div>

          <Separator className="mb-4" />

          {/* Fields block list */}
          <Surface className="p-card">
            <div className="mb-3 flex items-center justify-between">
              <Text variant="subheading"><Trans>Fields</Trans></Text>
              <FieldAddControl onAdd={addField} />
            </div>

            <div className="flex flex-col">
              {draft.schema.fields.length === 0 ? (
                <button
                  type="button"
                  onClick={() => addField("text")}
                  className="flex items-center gap-2 rounded-lg border border-dashed px-3 py-3 text-left text-sm text-muted-foreground transition-colors hover:bg-muted/40"
                >
                  <Plus className="h-4 w-4" />
                  <Text variant="subheading"><Trans>No fields yet — add one</Trans></Text>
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
                      setExpandedFieldId((current) =>
                        current === field.id ? null : field.id,
                      )
                    }
                    onUpdate={(patch) => updateField(field.id, patch)}
                    onMove={(direction) => moveField(field.id, direction)}
                    onRemove={() => removeField(field.id)}
                    onDuplicate={() => duplicateField(field.id)}
                    onKeydown={(event) => handleFieldKeydown(event, field.id, index)}
                    onUpdateOption={(optionId, label) => updateOption(field.id, optionId, label)}
                    onAddOption={() => addOption(field.id)}
                    onRemoveOption={(optionId) => removeOption(field.id, optionId)}
                  />
                ))
              )}
            </div>

            {draft.schema.fields.length > 0 && (
              <div className="mt-2">
                <FieldAddControl onAdd={addField} variant="inline" />
              </div>
            )}
          </Surface>

          {/* Settings collapsible */}
          <div className="mt-4">
            <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="group flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/40"
                >
                  {settingsOpen ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <Text variant="subheading"><Trans>Settings</Trans></Text>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Surface className="mt-2 p-card">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="submit-label"><Trans>Submit button</Trans></Label>
                      <Input
                        id="submit-label"
                        value={draft.settings.submitLabel ?? ""}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            settings: { ...draft.settings, submitLabel: event.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notification-email"><Trans>Notification email</Trans></Label>
                      <Input
                        id="notification-email"
                        type="email"
                        value={draft.settings.notificationEmail ?? ""}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            settings: {
                              ...draft.settings,
                              notificationEmail: event.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="success-message"><Trans>Success message</Trans></Label>
                      <Textarea
                        id="success-message"
                        value={draft.settings.successMessage ?? ""}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            settings: { ...draft.settings, successMessage: event.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                </Surface>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Submissions */}
          <section className="mt-6 space-y-3">
            <div className="flex items-center gap-2">
              <Text variant="subheading"><Trans>Submissions</Trans></Text>
              <div className="flex size-6 items-center justify-center rounded-full bg-neutral-200/70 text-sm font-semibold text-neutral-600">
                {submissions.length}
              </div>
            </div>
            <SubmissionsTable
              form={draft}
              submissions={submissions}
              isLoading={submissionsLoading}
              onSelect={setSelectedSubmission}
            />
          </section>
        </div>
      </main>

      <SubmissionDetailSheet
        submission={selectedSubmission}
        form={draft}
        onOpenChange={(open) => {
          if (!open) setSelectedSubmission(null);
        }}
      />
    </SiteWrapper>
  );
}

// ============================================================================
// Field row (Notion-style block)
// ============================================================================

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
  const meta = getFieldTypeMeta(t)[field.type];
  const Icon = meta.icon;

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeydown}
      className="group -mx-2 rounded-lg px-2 outline-none transition-colors focus-within:bg-muted/30 hover:bg-muted/30"
    >
      <div className="flex items-center gap-2 py-2">
        <GripVertical className="h-4 w-4 shrink-0 text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100" />

        <button
          type="button"
          onClick={onToggleExpand}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-muted"
          aria-label={meta.label}
          title={meta.label}
        >
          <Icon className="h-4 w-4" />
        </button>

        <input
          aria-label={t`Field label`}
          value={field.label}
          placeholder={t`Field label`}
          onChange={(event) => onUpdate({ label: event.target.value })}
          onFocus={() => onToggleExpand()}
          className="min-w-0 flex-1 rounded-md bg-transparent px-1 -mx-1 text-sm font-medium text-neutral-800 outline-none transition-colors hover:bg-muted/60 focus:bg-muted/60 placeholder:text-neutral-400"
        />

        {field.required ? (
          <Badge variant="outline" className="text-[10px]">
            <Trans>Required</Trans>
          </Badge>
        ) : null}

        <label className="flex items-center gap-1.5 px-1 text-muted-foreground">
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
              className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
              aria-label={t`Field actions`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onToggleExpand}>
              <Trans>Edit options</Trans>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onMove(-1)}
              disabled={index === 0}
            >
              <Trans>Move up</Trans>
              <DropdownMenuShortcut>⌥↑</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onMove(1)}
              disabled={index === total - 1}
            >
              <Trans>Move down</Trans>
              <DropdownMenuShortcut>⌥↓</DropdownMenuShortcut>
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
        <div className="ml-8 mr-2 mb-2 rounded-lg border border-[#eef0f3] bg-white p-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground"><Trans>Placeholder</Trans></Label>
              <Input
                value={field.placeholder ?? ""}
                placeholder={t`Placeholder text`}
                onChange={(event) => onUpdate({ placeholder: event.target.value })}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground"><Trans>Help text</Trans></Label>
              <Input
                value={field.helpText ?? ""}
                placeholder={t`Shown under the field`}
                onChange={(event) => onUpdate({ helpText: event.target.value })}
                className="h-8 text-sm"
              />
            </div>
          </div>

          {field.type === "select" && (
            <div className="mt-3">
              <Label className="mb-2 block text-xs text-muted-foreground"><Trans>Options</Trans></Label>
              <div className="flex flex-col gap-1.5">
                {field.options?.map((option) => (
                  <div key={option.id} className="group/option flex items-center gap-2">
                    <Input
                      value={option.label}
                      onChange={(event) => onUpdateOption(option.id, event.target.value)}
                      className="h-8 flex-1 text-sm"
                    />
                    {slugifyOptionLabel(option.label) &&
                      slugifyOptionLabel(option.label) !== option.label && (
                        <Badge variant="outline" className="text-[10px]">
                          {slugifyOptionLabel(option.label)}
                        </Badge>
                      )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onRemoveOption(option.id)}
                      className="text-muted-foreground opacity-0 transition-opacity group-hover/option:opacity-100"
                      aria-label={t`Remove option`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={onAddOption}
                  className="flex w-fit items-center gap-1.5 rounded-md px-1 py-1 text-sm text-muted-foreground transition-colors hover:text-neutral-800"
                >
                  <Plus className="h-3.5 w-3.5" />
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

// ============================================================================
// Field add control
// ============================================================================

function FieldAddControl({
  onAdd,
  variant = "button",
}: {
  onAdd: (type: FormFieldType) => void;
  variant?: "button" | "inline";
}) {
  const { t } = useLingui();
  const fieldTypeMeta = getFieldTypeMeta(t);
  if (variant === "inline") {
    return (
      <Select onValueChange={(value: FormFieldType) => onAdd(value)}>
        <SelectTrigger size="sm" className="h-8 w-fit text-xs text-muted-foreground">
          <Plus className="h-3.5 w-3.5" />
          <SelectValue placeholder={t`Add field`} />
        </SelectTrigger>
        <SelectContent>
          {FIELD_TYPE_ORDER.map((type) => (
            <SelectItem key={type} value={type}>
              {fieldTypeMeta[type].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <Select onValueChange={(value: FormFieldType) => onAdd(value)}>
      <SelectTrigger size="sm" className="h-8 w-fit text-xs">
        <Plus className="h-3.5 w-3.5" />
        <SelectValue placeholder={t`Add field`} />
      </SelectTrigger>
      <SelectContent>
        {FIELD_TYPE_ORDER.map((type) => (
          <SelectItem key={type} value={type}>
            {fieldTypeMeta[type].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ============================================================================
// Submissions
// ============================================================================

function SubmissionsTable({
  form,
  submissions,
  isLoading,
  onSelect,
}: {
  form: FormRecord;
  submissions: FormSubmission[];
  isLoading: boolean;
  onSelect: (submission: FormSubmission) => void;
}) {
  const { t } = useLingui();
  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader message={t`Loading submissions...`} />
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed text-center">
        <Inbox className="mb-3 h-6 w-6 text-muted-foreground" />
        <p className="font-medium"><Trans>No submissions yet</Trans></p>
        <p className="text-sm text-muted-foreground"><Trans>New customer inquiries will appear here.</Trans></p>
      </div>
    );
  }

  const visibleFields = form.schema.fields.slice(0, 4);

  return (
    <Table>
      <TableHeader>
        <TableHeadRow>
          <TableHead><Trans>Submitted</Trans></TableHead>
          {visibleFields.map((field) => (
            <TableHead key={field.id}>{field.label}</TableHead>
          ))}
          <TableHead><Trans>Status</Trans></TableHead>
        </TableHeadRow>
      </TableHeader>
      <TableBody>
        {submissions.map((submission) => (
          <TableRow
            key={submission.id}
            onClick={() => onSelect(submission)}
            className="cursor-pointer"
          >
            <TableCell>{formatDateTime(submission.submittedAt)}</TableCell>
            {visibleFields.map((field) => (
              <TableCell key={field.id} className="max-w-[220px] truncate">
                {formatSubmissionValue(field, submission.values[field.id], t)}
              </TableCell>
            ))}
            <TableCell>
              <Badge variant="secondary">{submission.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function SubmissionDetailSheet({
  submission,
  form,
  onOpenChange,
}: {
  submission: FormSubmission | null;
  form: FormRecord;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLingui();
  return (
    <Sheet open={!!submission} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle><Trans>Submission</Trans></SheetTitle>
          <SheetDescription>
            {submission ? formatDateTime(submission.submittedAt) : ""}
          </SheetDescription>
        </SheetHeader>
        {submission && (
          <div className="flex flex-col gap-3 overflow-y-auto px-4 pb-6">
            {form.schema.fields.map((field) => (
              <div key={field.id} className="rounded-lg border border-[#eef0f3] bg-white p-3">
                <Text variant="body-xs" className="text-muted-foreground">
                  {field.label}
                </Text>
                <Text variant="body-sm" className="mt-1 break-words text-neutral-800">
                  {formatSubmissionValue(field, submission.values[field.id], t)}
                </Text>
              </div>
            ))}
            {submission.pageUrl && (
              <div className="rounded-lg border border-[#eef0f3] bg-white p-3">
                <Text variant="body-xs" className="text-muted-foreground">
                  <Trans>Page</Trans>
                </Text>
                <Text variant="body-sm" className="mt-1 break-words text-neutral-800">
                  {submission.pageUrl}
                </Text>
              </div>
            )}
            <div className="rounded-lg border border-[#eef0f3] bg-white p-3">
              <Text variant="body-xs" className="text-muted-foreground">
                <Trans>Status</Trans>
              </Text>
              <div className="mt-1">
                <Badge variant="secondary">{submission.status}</Badge>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}