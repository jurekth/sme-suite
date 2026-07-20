import { useMutation, useQuery } from "@tanstack/react-query";
import { Archive, Building2, Mail, Phone, Plus, Search, Star, Trash2, UserRound, UsersRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { CrmActivityOutput, CrmContactOutput, CrmPipelineStageOutput } from "@sme-suite/api/routers/crm";
import type { ContactId, PipelineStageId, ProjectId, UserId } from "@sme-suite/domain";

import Loader from "@/components/loader";
import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableHeadRow,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { orpc, queryClient } from "@/utils/orpc";

type CrmView = "pipeline" | "contacts";

function useCrmLabels() {
  const { t } = useLingui();
  const stageLabels: Record<string, string> = {
    New: t`New`,
    Contacted: t`Contacted`,
    Qualified: t`Qualified`,
    Customer: t`Customer`,
    "Not a Fit": t`Not a Fit`,
  };

  return {
    t,
    stageLabel: (stage: CrmPipelineStageOutput) => stageLabels[stage.name] ?? stage.name,
    lifecycleLabel: (lifecycle: CrmContactOutput["lifecycle"]) => {
      if (lifecycle === "customer") return t`Customer`;
      if (lifecycle === "inactive") return t`Inactive`;
      return t`Lead`;
    },
  };
}

function formatDate(value: Date | string | null) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

function primaryContactPoint(contact: CrmContactOutput) {
  return contact.contactPoints.find((point) => point.isPrimary) ?? contact.contactPoints[0] ?? null;
}

function invalidateCrm(contactId?: ContactId) {
  const invalidations = [
    queryClient.invalidateQueries({ queryKey: orpc.crm.contact.list.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.crm.activity.list.key() }),
  ];
  if (contactId) invalidations.push(queryClient.invalidateQueries({ queryKey: orpc.crm.contact.get.key() }));
  return Promise.all(invalidations);
}

export function CrmScreen({ projectId }: { projectId: string }) {
  const typedProjectId = projectId as ProjectId;
  const { t, stageLabel } = useCrmLabels();
  const [view, setView] = useState<CrmView>("pipeline");
  const [query, setQuery] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<ContactId | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [mobileStageId, setMobileStageId] = useState<PipelineStageId | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [lifecycleFilter, setLifecycleFilter] = useState<"all" | CrmContactOutput["lifecycle"]>("all");

  const pipelineQuery = useQuery(orpc.crm.pipeline.getDefault.queryOptions({ input: { projectId: typedProjectId } }));
  const contactsQuery = useQuery(orpc.crm.contact.list.queryOptions({
    input: {
      projectId: typedProjectId,
      query: query || undefined,
      lifecycle: view === "contacts" && lifecycleFilter !== "all" ? lifecycleFilter : undefined,
      limit: 100,
      offset: 0,
      archived: view === "contacts" && showArchived,
    },
  }));

  const stages = pipelineQuery.data?.stages ?? [];
  const contacts = contactsQuery.data?.items ?? [];
  const effectiveMobileStage = mobileStageId ?? stages[0]?.id ?? null;

  return (
    <SiteWrapper
      title={t`CRM`}
      right={<Button onClick={() => setCreateOpen(true)}><Plus /><Trans>Add contact</Trans></Button>}
    >
      <main className="mx-auto flex w-full max-w-[1800px] flex-col gap-6 p-4 md:p-8">
        <header className="flex flex-col gap-4 border-b border-neutral-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight"><Trans>Customer relationships</Trans></h1>
            <p className="mt-1 text-sm text-muted-foreground">
              <Trans>Keep every contact and conversation moving in one place.</Trans>
            </p>
          </div>
          <div className="flex w-full gap-2 lg:w-auto">
            <div className="relative min-w-0 flex-1 lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t`Search contacts`}
                className="pl-9"
              />
            </div>
            {view === "contacts" && (
              <>
                <Select value={lifecycleFilter} onValueChange={(value) => setLifecycleFilter(value as typeof lifecycleFilter)}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all"><Trans>All contacts</Trans></SelectItem>
                    <SelectItem value="lead"><Trans>Leads</Trans></SelectItem>
                    <SelectItem value="customer"><Trans>Customers</Trans></SelectItem>
                    <SelectItem value="inactive"><Trans>Inactive</Trans></SelectItem>
                  </SelectContent>
                </Select>
                <Button variant={showArchived ? "secondary" : "outline"} onClick={() => setShowArchived((value) => !value)}>
                  <Archive /><span className="hidden sm:inline"><Trans>Archived</Trans></span>
                </Button>
              </>
            )}
          </div>
        </header>

        <Tabs value={view} onValueChange={(value) => setView(value as CrmView)}>
          <TabsList>
            <TabsTrigger value="pipeline"><Trans>Pipeline</Trans></TabsTrigger>
            <TabsTrigger value="contacts"><Trans>Contacts</Trans></TabsTrigger>
          </TabsList>

          <TabsContent value="pipeline">
            {pipelineQuery.isLoading || contactsQuery.isLoading ? (
              <Loader message={t`Loading CRM...`} />
            ) : stages.length === 0 ? (
              <EmptyCrm onCreate={() => setCreateOpen(true)} />
            ) : (
              <>
                <div className="mb-4 md:hidden">
                  <Label><Trans>Pipeline stage</Trans></Label>
                  <Select value={effectiveMobileStage ?? undefined} onValueChange={(value) => setMobileStageId(value as PipelineStageId)}>
                    <SelectTrigger className="mt-2 w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {stages.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stageLabel(stage)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3 md:hidden">
                  {contacts.filter((contact) => contact.stageId === effectiveMobileStage).map((contact) => (
                    <ContactCard key={contact.id} contact={contact} stages={stages} onOpen={setSelectedContactId} />
                  ))}
                  {contacts.every((contact) => contact.stageId !== effectiveMobileStage) && <StageEmpty />}
                </div>
                <div className="hidden grid-flow-col auto-cols-[minmax(260px,1fr)] gap-4 overflow-x-auto pb-4 md:grid">
                  {stages.map((stage) => {
                    const stageContacts = contacts.filter((contact) => contact.stageId === stage.id);
                    return (
                      <section key={stage.id} className="min-h-[420px] rounded-2xl bg-neutral-200/60 p-3">
                        <div className="mb-3 flex items-center justify-between px-1">
                          <h2 className="text-sm font-semibold">{stageLabel(stage)}</h2>
                          <Badge variant="secondary">{stageContacts.length}</Badge>
                        </div>
                        <div className="space-y-3">
                          {stageContacts.map((contact) => (
                            <ContactCard key={contact.id} contact={contact} stages={stages} onOpen={setSelectedContactId} />
                          ))}
                          {stageContacts.length === 0 && <StageEmpty />}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="contacts">
            {contactsQuery.isLoading ? <Loader message={t`Loading contacts...`} /> : contacts.length === 0 ? (
              <EmptyCrm onCreate={() => setCreateOpen(true)} />
            ) : (
              <ContactsTable contacts={contacts} onOpen={setSelectedContactId} />
            )}
          </TabsContent>
        </Tabs>
      </main>

      <CreateContactDialog projectId={typedProjectId} open={createOpen} onOpenChange={setCreateOpen} onCreated={setSelectedContactId} />
      <ContactDetailSheet projectId={typedProjectId} contactId={selectedContactId} stages={stages} onOpenChange={(open) => !open && setSelectedContactId(null)} />
    </SiteWrapper>
  );
}

function ContactCard({ contact, stages, onOpen }: {
  contact: CrmContactOutput;
  stages: CrmPipelineStageOutput[];
  onOpen: (id: ContactId) => void;
}) {
  const { t, stageLabel } = useCrmLabels();
  const moveMutation = useMutation(orpc.crm.contact.moveToStage.mutationOptions({
    onSuccess: async () => invalidateCrm(contact.id),
    onError: (error) => toast.error(error.message),
  }));
  const point = primaryContactPoint(contact);

  return (
    <Surface className="p-4">
      <button type="button" className="w-full text-left" onClick={() => onOpen(contact.id)}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{contact.displayName}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{contact.companyName || point?.value || t`No contact details`}</p>
          </div>
          {contact.lifecycle === "customer" && <Badge className="bg-green-100 text-green-700" variant="secondary"><Trans>Customer</Trans></Badge>}
        </div>
        <p className="mt-4 text-xs text-muted-foreground"><Trans>Last activity</Trans> · {formatDate(contact.lastActivityAt)}</p>
      </button>
      <Select
        value={contact.stageId}
        onValueChange={(stageId) => moveMutation.mutate({ projectId: contact.projectId, id: contact.id, stageId: stageId as PipelineStageId })}
        disabled={moveMutation.isPending}
      >
        <SelectTrigger className="mt-3 h-8 w-full text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>{stages.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stageLabel(stage)}</SelectItem>)}</SelectContent>
      </Select>
    </Surface>
  );
}

function ContactsTable({ contacts, onOpen }: { contacts: CrmContactOutput[]; onOpen: (id: ContactId) => void }) {
  const { t, stageLabel, lifecycleLabel } = useCrmLabels();
  return (
    <Table>
      <TableHeader><TableHeadRow>
        <TableHead><Trans>Contact</Trans></TableHead>
        <TableHead><Trans>Details</Trans></TableHead>
        <TableHead><Trans>Lifecycle</Trans></TableHead>
        <TableHead><Trans>Stage</Trans></TableHead>
        <TableHead><Trans>Assignee</Trans></TableHead>
        <TableHead><Trans>Last activity</Trans></TableHead>
      </TableHeadRow></TableHeader>
      <TableBody>{contacts.map((contact) => {
        const point = primaryContactPoint(contact);
        return <TableRow key={contact.id}>
          <TableCell><button className="font-semibold hover:underline" onClick={() => onOpen(contact.id)}>{contact.displayName}</button><p className="text-xs text-muted-foreground">{contact.companyName}</p></TableCell>
          <TableCell>{point?.value ?? "—"}</TableCell>
          <TableCell><Badge variant="secondary">{lifecycleLabel(contact.lifecycle)}</Badge></TableCell>
          <TableCell>{stageLabel(contact.stage)}</TableCell>
          <TableCell>{contact.assignee?.name ?? t`Unassigned`}</TableCell>
          <TableCell>{formatDate(contact.lastActivityAt)}</TableCell>
        </TableRow>;
      })}</TableBody>
    </Table>
  );
}

function EmptyCrm({ onCreate }: { onCreate: () => void }) {
  return <Surface className="flex min-h-72 flex-col items-center justify-center border-dashed p-8 text-center">
    <div className="flex size-12 items-center justify-center rounded-2xl bg-layer-2"><UsersRound className="size-6 text-muted-foreground" /></div>
    <h2 className="mt-4 font-semibold"><Trans>No contacts yet</Trans></h2>
    <p className="mt-1 max-w-md text-sm text-muted-foreground"><Trans>Add the first person you want to keep in touch with.</Trans></p>
    <Button className="mt-5" onClick={onCreate}><Plus /><Trans>Add contact</Trans></Button>
  </Surface>;
}

function StageEmpty() {
  return <div className="rounded-xl border border-dashed border-neutral-200 px-4 py-8 text-center text-xs text-muted-foreground"><Trans>No contacts in this stage</Trans></div>;
}

function CreateContactDialog({ projectId, open, onOpenChange, onCreated }: {
  projectId: ProjectId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (id: ContactId) => void;
}) {
  const { t } = useLingui();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const mutation = useMutation(orpc.crm.contact.create.mutationOptions({
    onSuccess: async (contact) => {
      await invalidateCrm(contact.id);
      toast.success(t`Contact created`);
      onOpenChange(false);
      onCreated(contact.id);
      setName(""); setCompany(""); setEmail(""); setPhone("");
    },
    onError: (error) => toast.error(error.message),
  }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const contactPoints = [
      ...(email.trim() ? [{ kind: "email" as const, value: email, isPrimary: true }] : []),
      ...(phone.trim() ? [{ kind: "phone" as const, value: phone, isPrimary: true }] : []),
    ];
    mutation.mutate({ projectId, displayName: name, companyName: company || undefined, contactPoints });
  }

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader><DialogTitle><Trans>Add contact</Trans></DialogTitle><DialogDescription><Trans>Create a contact directly in this project’s CRM.</Trans></DialogDescription></DialogHeader>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div><Label htmlFor="crm-name"><Trans>Name</Trans></Label><Input id="crm-name" value={name} onChange={(event) => setName(event.target.value)} required className="mt-2" /></div>
        <div><Label htmlFor="crm-company"><Trans>Company</Trans></Label><Input id="crm-company" value={company} onChange={(event) => setCompany(event.target.value)} className="mt-2" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="crm-email"><Trans>Email</Trans></Label><Input id="crm-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2" /></div>
          <div><Label htmlFor="crm-phone"><Trans>Phone</Trans></Label><Input id="crm-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2" /></div>
        </div>
        <DialogFooter><Button type="button" variant="secondary" onClick={() => onOpenChange(false)}><Trans>Cancel</Trans></Button><Button type="submit" disabled={mutation.isPending || !name.trim()}>{mutation.isPending ? t`Creating...` : t`Create contact`}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

function ContactDetailSheet({ projectId, contactId, stages, onOpenChange }: {
  projectId: ProjectId;
  contactId: ContactId | null;
  stages: CrmPipelineStageOutput[];
  onOpenChange: (open: boolean) => void;
}) {
  const { t, stageLabel } = useCrmLabels();
  const detailQuery = useQuery({
    ...orpc.crm.contact.get.queryOptions({ input: { projectId, id: contactId ?? ("00000000-0000-0000-0000-000000000000" as ContactId) } }),
    enabled: Boolean(contactId),
  });
  const activitiesQuery = useQuery({
    ...orpc.crm.activity.list.queryOptions({ input: { projectId, contactId: contactId ?? ("00000000-0000-0000-0000-000000000000" as ContactId), limit: 100, offset: 0 } }),
    enabled: Boolean(contactId),
  });
  const membersQuery = useQuery(orpc.projectMember.list.queryOptions({ input: { projectId } }));
  const contact = detailQuery.data;

  const moveMutation = useMutation(orpc.crm.contact.moveToStage.mutationOptions({ onSuccess: async () => invalidateCrm(contactId ?? undefined), onError: (error) => toast.error(error.message) }));
  const assignMutation = useMutation(orpc.crm.contact.assign.mutationOptions({ onSuccess: async () => invalidateCrm(contactId ?? undefined), onError: (error) => toast.error(error.message) }));
  const archiveMutation = useMutation(orpc.crm.contact.archive.mutationOptions({ onSuccess: async () => { await invalidateCrm(contactId ?? undefined); onOpenChange(false); }, onError: (error) => toast.error(error.message) }));

  return <Sheet open={Boolean(contactId)} onOpenChange={onOpenChange}>
    <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
      <SheetHeader className="border-b p-6">
        <SheetTitle className="text-xl">{contact?.displayName ?? t`Contact`}</SheetTitle>
        <SheetDescription>{contact?.companyName || t`Contact details and activity`}</SheetDescription>
      </SheetHeader>
      {!contact || detailQuery.isLoading ? <Loader message={t`Loading contact...`} /> : <div className="space-y-6 p-6">
        <ContactProfileForm key={contact.id} contact={contact} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label><Trans>Stage</Trans></Label><Select value={contact.stageId} onValueChange={(stageId) => moveMutation.mutate({ projectId, id: contact.id, stageId: stageId as PipelineStageId })}><SelectTrigger className="mt-2 w-full"><SelectValue /></SelectTrigger><SelectContent>{stages.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stageLabel(stage)}</SelectItem>)}</SelectContent></Select></div>
          <div><Label><Trans>Assignee</Trans></Label><Select value={contact.assignedToUserId ?? "unassigned"} onValueChange={(userId) => assignMutation.mutate({ projectId, id: contact.id, userId: userId === "unassigned" ? null : userId as UserId })}><SelectTrigger className="mt-2 w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unassigned"><Trans>Unassigned</Trans></SelectItem>{membersQuery.data?.map((member) => <SelectItem key={member.userId} value={member.userId}>{member.name}</SelectItem>)}</SelectContent></Select></div>
        </div>

        <Surface className="p-4">
          <div className="flex items-center gap-2"><UserRound className="size-4 text-muted-foreground" /><h3 className="text-sm font-semibold"><Trans>Contact details</Trans></h3></div>
          <div className="mt-4 space-y-3">
            {contact.companyName && <div className="flex items-center gap-3 text-sm"><Building2 className="size-4 text-muted-foreground" />{contact.companyName}</div>}
            {contact.contactPoints.map((point) => <ContactPointRow key={point.id} point={point} />)}
            {contact.contactPoints.length === 0 && <p className="text-sm text-muted-foreground"><Trans>No email address or phone number yet.</Trans></p>}
          </div>
          <AddContactPoint projectId={projectId} contactId={contact.id} />
        </Surface>

        <div>
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold"><Trans>Activity</Trans></h3><Badge variant="secondary">{activitiesQuery.data?.total ?? 0}</Badge></div>
          <AddNote projectId={projectId} contactId={contact.id} />
          <div className="mt-4 space-y-3">{activitiesQuery.data?.items.map((activity) => <ActivityItem key={activity.id} activity={activity} />)}</div>
        </div>

        <Separator />
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground"><Trans>Added</Trans> {formatDate(contact.createdAt)}</p>
          {contact.archivedAt ? <RestoreContactButton projectId={projectId} contactId={contact.id} onRestored={() => onOpenChange(false)} /> : <Button variant="outline" onClick={() => archiveMutation.mutate({ projectId, id: contact.id })} disabled={archiveMutation.isPending}><Archive /><Trans>Archive</Trans></Button>}
        </div>
      </div>}
    </SheetContent>
  </Sheet>;
}

function ContactProfileForm({ contact }: { contact: CrmContactOutput }) {
  const { t } = useLingui();
  const [displayName, setDisplayName] = useState(contact.displayName);
  const [companyName, setCompanyName] = useState(contact.companyName ?? "");
  const [followUpDate, setFollowUpDate] = useState(contact.nextFollowUpAt ? new Date(contact.nextFollowUpAt).toISOString().slice(0, 10) : "");
  const mutation = useMutation(orpc.crm.contact.update.mutationOptions({
    onSuccess: async () => { await invalidateCrm(contact.id); toast.success(t`Contact updated`); },
    onError: (error) => toast.error(error.message),
  }));
  return <Surface className="p-4">
    <h3 className="text-sm font-semibold"><Trans>Profile</Trans></h3>
    <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={(event) => {
      event.preventDefault();
      mutation.mutate({
        projectId: contact.projectId,
        id: contact.id,
        displayName,
        companyName: companyName || null,
        nextFollowUpAt: followUpDate ? new Date(`${followUpDate}T12:00:00`) : null,
      });
    }}>
      <div><Label htmlFor={`contact-name-${contact.id}`}><Trans>Name</Trans></Label><Input id={`contact-name-${contact.id}`} className="mt-2" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required /></div>
      <div><Label htmlFor={`contact-company-${contact.id}`}><Trans>Company</Trans></Label><Input id={`contact-company-${contact.id}`} className="mt-2" value={companyName} onChange={(event) => setCompanyName(event.target.value)} /></div>
      <div><Label htmlFor={`contact-follow-up-${contact.id}`}><Trans>Follow up</Trans></Label><Input id={`contact-follow-up-${contact.id}`} className="mt-2" type="date" value={followUpDate} onChange={(event) => setFollowUpDate(event.target.value)} /></div>
      <div className="flex items-end justify-end"><Button type="submit" size="sm" disabled={!displayName.trim() || mutation.isPending}>{mutation.isPending ? t`Saving...` : t`Save changes`}</Button></div>
    </form>
  </Surface>;
}

function ContactPointRow({ point }: { point: CrmContactOutput["contactPoints"][number] }) {
  const mutation = useMutation(orpc.crm.contactPoint.setPrimary.mutationOptions({
    onSuccess: async () => invalidateCrm(point.contactId),
    onError: (error) => toast.error(error.message),
  }));
  const removeMutation = useMutation(orpc.crm.contactPoint.remove.mutationOptions({
    onSuccess: async () => invalidateCrm(point.contactId),
    onError: (error) => toast.error(error.message),
  }));
  return <div className="flex items-center justify-between gap-3 text-sm">
    <span className="flex min-w-0 items-center gap-3">{point.kind === "email" ? <Mail className="size-4 shrink-0 text-muted-foreground" /> : <Phone className="size-4 shrink-0 text-muted-foreground" />}<span className="truncate">{point.value}</span></span>
    <span className="flex items-center gap-1">
      {point.isPrimary ? <Badge variant="secondary"><Trans>Primary</Trans></Badge> : <Button type="button" size="icon" variant="ghost" onClick={() => mutation.mutate({ projectId: point.projectId, contactId: point.contactId, id: point.id })}><Star /><span className="sr-only"><Trans>Set as primary</Trans></span></Button>}
      <Button type="button" size="icon" variant="ghost" onClick={() => removeMutation.mutate({ projectId: point.projectId, contactId: point.contactId, id: point.id })}><Trash2 /><span className="sr-only"><Trans>Remove contact detail</Trans></span></Button>
    </span>
  </div>;
}

function RestoreContactButton({ projectId, contactId, onRestored }: { projectId: ProjectId; contactId: ContactId; onRestored: () => void }) {
  const mutation = useMutation(orpc.crm.contact.restore.mutationOptions({
    onSuccess: async () => { await invalidateCrm(contactId); onRestored(); },
    onError: (error) => toast.error(error.message),
  }));
  return <Button onClick={() => mutation.mutate({ projectId, id: contactId })} disabled={mutation.isPending}><Trans>Restore contact</Trans></Button>;
}

function AddContactPoint({ projectId, contactId }: { projectId: ProjectId; contactId: ContactId }) {
  const { t } = useLingui();
  const [kind, setKind] = useState<"email" | "phone">("email");
  const [value, setValue] = useState("");
  const mutation = useMutation(orpc.crm.contactPoint.add.mutationOptions({
    onSuccess: async () => { await invalidateCrm(contactId); setValue(""); },
    onError: (error) => toast.error(error.message),
  }));
  return <form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (value.trim()) mutation.mutate({ projectId, contactId, contactPoint: { kind, value, isPrimary: false } }); }}>
    <Select value={kind} onValueChange={(next) => setKind(next as "email" | "phone")}><SelectTrigger className="w-28"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="email"><Trans>Email</Trans></SelectItem><SelectItem value="phone"><Trans>Phone</Trans></SelectItem></SelectContent></Select>
    <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder={kind === "email" ? t`Email address` : t`Phone number`} />
    <Button type="submit" size="icon" variant="secondary" disabled={!value.trim() || mutation.isPending}><Plus /><span className="sr-only"><Trans>Add contact detail</Trans></span></Button>
  </form>;
}

function AddNote({ projectId, contactId }: { projectId: ProjectId; contactId: ContactId }) {
  const { t } = useLingui();
  const [body, setBody] = useState("");
  const mutation = useMutation(orpc.crm.activity.addNote.mutationOptions({
    onSuccess: async () => { setBody(""); await invalidateCrm(contactId); },
    onError: (error) => toast.error(error.message),
  }));
  return <form onSubmit={(event) => { event.preventDefault(); if (body.trim()) mutation.mutate({ projectId, contactId, body }); }}>
    <Textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder={t`Add a note about this contact`} rows={3} />
    <div className="mt-2 flex justify-end"><Button type="submit" size="sm" disabled={!body.trim() || mutation.isPending}><Trans>Add note</Trans></Button></div>
  </form>;
}

function ActivityItem({ activity }: { activity: CrmActivityOutput }) {
  const { t } = useLingui();
  const payload = activity.payload;
  const type = typeof payload.type === "string" ? payload.type : activity.kind;
  let summary = t`Activity recorded`;
  if (type === "contact_created") summary = t`Contact created`;
  if (type === "note_added" && typeof payload.body === "string") summary = payload.body;
  if (type === "stage_changed") summary = t`Stage changed from ${String(payload.from ?? "—")} to ${String(payload.to ?? "—")}`;
  if (type === "lifecycle_changed") summary = t`Lifecycle changed to ${String(payload.to ?? "")}`;
  if (type === "assigned") summary = t`Assignee updated`;
  if (type === "contact_point_added") summary = t`Contact detail added`;
  if (type === "contact_point_removed") summary = t`Contact detail removed`;
  if (type === "contact_archived") summary = t`Contact archived`;
  if (type === "contact_restored") summary = t`Contact restored`;
  if (type === "inbound_received" && typeof payload.summary === "string") summary = payload.summary;
  return <div className="rounded-xl border border-neutral-200 p-3"><p className="text-sm">{summary}</p><p className="mt-1 text-xs text-muted-foreground">{activity.actor?.name ?? t`System`} · {new Date(activity.occurredAt).toLocaleString()}</p></div>;
}
