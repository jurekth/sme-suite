import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import Loader from "@/components/loader";
import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { orpc, queryClient } from "@/utils/orpc";
import type { FormId, ProjectId } from "@sme-suite/domain";

export const Route = createFileRoute("/_authenticated/project/$projectId/forms")({
  component: RouteComponent,
});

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

function createField(type: FormFieldType): FormField {
  return {
    id: crypto.randomUUID(),
    type,
    label: type === "textarea" ? "Message" : type.charAt(0).toUpperCase() + type.slice(1),
    required: type === "email" || type === "textarea",
    options: type === "select"
      ? [
        { id: crypto.randomUUID(), label: "General inquiry", value: "general" },
        { id: crypto.randomUUID(), label: "Quote request", value: "quote" },
      ]
      : undefined,
  };
}

function createClientDefaultSchema(): FormSchema {
  return {
    version: 1,
    fields: [
      { ...createField("text"), label: "Name", required: true },
      { ...createField("email"), label: "Email", required: true },
      { ...createField("phone"), label: "Phone", required: false },
      { ...createField("textarea"), label: "Message", required: true },
      { ...createField("checkbox"), label: "I agree to be contacted", required: true },
    ],
  };
}

function createBlankDraft(projectId: ProjectId): FormRecord {
  return {
    id: crypto.randomUUID() as FormId,
    projectId,
    name: "Contact form",
    schema: createClientDefaultSchema(),
    settings: {
      successMessage: "Thanks, your message was sent.",
      submitLabel: "Send message",
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function RouteComponent() {
  const { projectId } = Route.useParams();
  const typedProjectId = projectId as ProjectId;
  const [selectedFormId, setSelectedFormId] = useState<FormId | null>(null);
  const [editingForm, setEditingForm] = useState<FormRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const formsQuery = useQuery(orpc.form.getAll.queryOptions({
    input: { projectId: typedProjectId },
  }));

  const forms = formsQuery.data ?? [];
  const selectedForm = forms.find((item) => item.id === selectedFormId) ?? forms[0] ?? null;

  useEffect(() => {
    if (!selectedFormId && forms[0]) {
      setSelectedFormId(forms[0].id);
    }
  }, [forms, selectedFormId]);

  const submissionsQuery = useQuery({
    ...orpc.form.getSubmissions.queryOptions({
      input: {
        projectId: typedProjectId,
        formId: selectedForm?.id ?? (crypto.randomUUID() as FormId),
      },
    }),
    enabled: !!selectedForm,
  });

  const ensureDefault = useMutation(orpc.form.ensureDefault.mutationOptions({
    onSuccess: (createdForm) => {
      queryClient.invalidateQueries({ queryKey: orpc.form.getAll.key({ input: { projectId: typedProjectId } }) });
      setSelectedFormId(createdForm.id);
      toast.success("Default contact form created");
    },
    onError: (error) => toast.error(error.message),
  }));

  if (formsQuery.isLoading) {
    return (
      <SiteWrapper title="Forms">
        <div className="flex h-[80vh] items-center justify-center">
          <Loader message="Loading forms..." />
        </div>
      </SiteWrapper>
    );
  }

  if (formsQuery.error) {
    return (
      <SiteWrapper title="Forms">
        <div className="flex h-[80vh] items-center justify-center p-6 text-destructive">
          Error loading forms.
        </div>
      </SiteWrapper>
    );
  }

  return (
    <SiteWrapper title="Forms">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Forms</h1>
            <p className="text-muted-foreground">
              Manage reusable contact forms and review submissions.
            </p>
          </div>
          <div className="flex gap-2">
            {forms.length === 0 && (
              <Button
                variant="outline"
                onClick={() => ensureDefault.mutate({ projectId: typedProjectId })}
                disabled={ensureDefault.isPending}
              >
                {ensureDefault.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Inbox className="h-4 w-4" />}
                Create Default
              </Button>
            )}
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingForm(createBlankDraft(typedProjectId));
              }}
            >
              <Plus className="h-4 w-4" />
              New Form
            </Button>
          </div>
        </div>

        <Separator />

        {forms.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex min-h-[320px] flex-col items-center justify-center gap-4 text-center">
              <div className="rounded-full bg-muted p-3">
                <Inbox className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">No forms yet</h2>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  Create a contact form to start collecting customer inquiries from your website.
                </p>
              </div>
              <Button onClick={() => ensureDefault.mutate({ projectId: typedProjectId })}>
                <Plus className="h-4 w-4" />
                Create Contact Form
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>Your Forms</CardTitle>
                <CardDescription>Select a form to view submissions.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="w-16 text-right">Fields</TableHead>
                      <TableHead className="w-20 text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {forms.map((item) => (
                      <TableRow
                        key={item.id}
                        data-selected={selectedForm?.id === item.id}
                        className="cursor-pointer data-[selected=true]:bg-muted"
                        onClick={() => setSelectedFormId(item.id)}
                      >
                        <TableCell>
                          <span className="block truncate text-sm font-medium">{item.name}</span>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {item.schema.fields.length}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={item.status === "active" ? "default" : "secondary"}>
                            {item.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{selectedForm?.name ?? "Submissions"}</CardTitle>
                  <CardDescription>
                    {selectedForm ? "Submission values are shown using the current form schema." : "Select a form to continue."}
                  </CardDescription>
                </div>
                {selectedForm && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      setEditingForm(selectedForm);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <SubmissionsTable
                  form={selectedForm}
                  submissions={submissionsQuery.data ?? []}
                  isLoading={submissionsQuery.isLoading}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <FormEditorDialog
        open={!!editingForm}
        onOpenChange={(open) => {
          if (!open) setEditingForm(null);
        }}
        form={editingForm}
        isCreating={isCreating}
        onSaved={(savedForm) => {
          setSelectedFormId(savedForm.id);
          setEditingForm(null);
          setIsCreating(false);
        }}
      />
    </SiteWrapper>
  );
}

function SubmissionsTable({
  form,
  submissions,
  isLoading,
}: {
  form: FormRecord | null;
  submissions: FormSubmission[];
  isLoading: boolean;
}) {
  if (!form) return null;

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader message="Loading submissions..." />
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed text-center">
        <Inbox className="mb-3 h-6 w-6 text-muted-foreground" />
        <p className="font-medium">No submissions yet</p>
        <p className="text-sm text-muted-foreground">New customer inquiries will appear here.</p>
      </div>
    );
  }

  const visibleFields = form.schema.fields.slice(0, 4);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Submitted</TableHead>
          {visibleFields.map((field) => (
            <TableHead key={field.id}>{field.label}</TableHead>
          ))}
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {submissions.map((submission) => (
          <TableRow key={submission.id}>
            <TableCell>{new Date(submission.submittedAt).toLocaleString()}</TableCell>
            {visibleFields.map((field) => (
              <TableCell key={field.id} className="max-w-[220px] truncate">
                {formatSubmissionValue(field, submission.values[field.id])}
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

function formatSubmissionValue(field: FormField, value: unknown) {
  if (field.type === "checkbox") {
    return value === true ? "Yes" : "No";
  }

  return typeof value === "string" && value.length > 0 ? value : "-";
}

function FormEditorDialog({
  open,
  onOpenChange,
  form,
  isCreating,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: FormRecord | null;
  isCreating: boolean;
  onSaved: (form: FormRecord) => void;
}) {
  const [draft, setDraft] = useState<FormRecord | null>(form);
  const projectId = form?.projectId;

  useEffect(() => {
    setDraft(form);
  }, [form]);

  const invalidateForms = () => {
    if (!projectId) return;
    queryClient.invalidateQueries({ queryKey: orpc.form.getAll.key({ input: { projectId } }) });
  };

  const createMutation = useMutation(orpc.form.create.mutationOptions({
    onSuccess: (savedForm) => {
      invalidateForms();
      toast.success("Form created");
      onSaved(savedForm);
    },
    onError: (error) => toast.error(error.message),
  }));

  const updateMutation = useMutation(orpc.form.update.mutationOptions({
    onSuccess: (savedForm) => {
      invalidateForms();
      queryClient.invalidateQueries({ queryKey: orpc.form.getSubmissions.key({ input: { projectId: savedForm.projectId, formId: savedForm.id } }) });
      toast.success("Form saved");
      onSaved(savedForm);
    },
    onError: (error) => toast.error(error.message),
  }));

  const isPending = createMutation.isPending || updateMutation.isPending;

  const updateField = (fieldId: string, patch: Partial<FormField>) => {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        schema: {
          ...current.schema,
          fields: current.schema.fields.map((field) =>
            field.id === fieldId ? { ...field, ...patch } : field,
          ),
        },
      };
    });
  };

  const moveField = (fieldId: string, direction: -1 | 1) => {
    setDraft((current) => {
      if (!current) return current;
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
    if (!window.confirm("Delete this field? Old submission values for this field may no longer be shown.")) {
      return;
    }

    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        schema: {
          ...current.schema,
          fields: current.schema.fields.filter((field) => field.id !== fieldId),
        },
      };
    });
  };

  const addField = (type: FormFieldType) => {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        schema: {
          ...current.schema,
          fields: [...current.schema.fields, createField(type)],
        },
      };
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;

    if (draft.schema.fields.length === 0) {
      toast.error("Add at least one field");
      return;
    }

    const input = {
      projectId: draft.projectId,
      name: draft.name,
      schema: draft.schema,
      settings: draft.settings,
      status: draft.status,
    };

    if (isCreating) {
      createMutation.mutate(input);
      return;
    }

    updateMutation.mutate({
      ...input,
      id: draft.id,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle>{isCreating ? "Create form" : "Edit form"}</DialogTitle>
            <DialogDescription>
              Add, reorder, and edit the fields visitors fill out on your website.
            </DialogDescription>
          </DialogHeader>

          {draft && (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="form-name">Name</Label>
                  <Input
                    id="form-name"
                    value={draft.name}
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={draft.status} onValueChange={(value: FormStatus) => setDraft({ ...draft, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="submit-label">Submit button</Label>
                  <Input
                    id="submit-label"
                    value={draft.settings.submitLabel ?? ""}
                    onChange={(event) => setDraft({
                      ...draft,
                      settings: { ...draft.settings, submitLabel: event.target.value },
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notification-email">Notification email</Label>
                  <Input
                    id="notification-email"
                    type="email"
                    value={draft.settings.notificationEmail ?? ""}
                    onChange={(event) => setDraft({
                      ...draft,
                      settings: { ...draft.settings, notificationEmail: event.target.value },
                    })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="success-message">Success message</Label>
                  <Textarea
                    id="success-message"
                    value={draft.settings.successMessage ?? ""}
                    onChange={(event) => setDraft({
                      ...draft,
                      settings: { ...draft.settings, successMessage: event.target.value },
                    })}
                  />
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Fields</h3>
                  <p className="text-sm text-muted-foreground">
                    Changing a field type should be handled by deleting and adding a new field.
                  </p>
                </div>
                <Select onValueChange={(value: FormFieldType) => addField(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Add field" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="textarea">Textarea</SelectItem>
                    <SelectItem value="select">Select</SelectItem>
                    <SelectItem value="checkbox">Checkbox</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                {draft.schema.fields.map((field, index) => (
                  <div key={field.id} className="rounded-xl border p-4">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <Badge variant="secondary">{field.type}</Badge>
                      <div className="flex items-center gap-1">
                        <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => moveField(field.id, -1)}>
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" disabled={index === draft.schema.fields.length - 1} onClick={() => moveField(field.id, 1)}>
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeField(field.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Label</Label>
                        <Input value={field.label} onChange={(event) => updateField(field.id, { label: event.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Placeholder</Label>
                        <Input value={field.placeholder ?? ""} onChange={(event) => updateField(field.id, { placeholder: event.target.value })} />
                      </div>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(event) => updateField(field.id, { required: event.target.checked })}
                        />
                        Required
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !draft?.name.trim()}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Form
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
