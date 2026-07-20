import { z } from "zod";
import {
  ActivityIdSchema,
  ContactIdSchema,
  ContactPointIdSchema,
  PipelineIdSchema,
  PipelineStageIdSchema,
  ProjectIdSchema,
  UserIdSchema,
} from "@sme-suite/domain";
import {
  ContactCompanyNameSchema,
  ContactDisplayNameSchema,
  ContactLifecycleSchema,
  ContactNoteBodySchema,
  ContactPointInputSchema,
  ContactPointKindSchema,
  CrmActivityKindSchema,
  PipelineStageCategorySchema,
} from "@sme-suite/domain/crm";
import { authorizedContractBase } from "./base";

const pipelineStageSchema = z.object({
  id: PipelineStageIdSchema,
  pipelineId: PipelineIdSchema,
  name: z.string(),
  category: PipelineStageCategorySchema,
  position: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const pipelineSchema = z.object({
  id: PipelineIdSchema,
  projectId: ProjectIdSchema,
  name: z.string(),
  isDefault: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  stages: z.array(pipelineStageSchema),
});

const contactPointSchema = z.object({
  id: ContactPointIdSchema,
  projectId: ProjectIdSchema,
  contactId: ContactIdSchema,
  kind: ContactPointKindSchema,
  value: z.string(),
  normalizedValue: z.string(),
  isPrimary: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const assigneeSchema = z.object({
  id: UserIdSchema,
  name: z.string(),
  email: z.string(),
});

const contactSchema = z.object({
  id: ContactIdSchema,
  projectId: ProjectIdSchema,
  displayName: z.string(),
  companyName: z.string().nullable(),
  lifecycle: ContactLifecycleSchema,
  stageId: PipelineStageIdSchema,
  assignedToUserId: UserIdSchema.nullable(),
  nextFollowUpAt: z.date().nullable(),
  lastInboundAt: z.date().nullable(),
  lastActivityAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
  archivedAt: z.date().nullable(),
  stage: pipelineStageSchema,
  assignee: assigneeSchema.nullable(),
  contactPoints: z.array(contactPointSchema),
});

const activitySchema = z.object({
  id: ActivityIdSchema,
  projectId: ProjectIdSchema,
  contactId: ContactIdSchema,
  actorUserId: UserIdSchema.nullable(),
  kind: CrmActivityKindSchema,
  payload: z.record(z.string(), z.unknown()),
  occurredAt: z.date(),
  createdAt: z.date(),
  actor: assigneeSchema.nullable(),
});

const originSchema = z.object({
  id: z.uuid(),
  projectId: ProjectIdSchema,
  contactId: ContactIdSchema,
  provider: z.string(),
  kind: z.string(),
  externalId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  createdAt: z.date(),
});

const contactDetailSchema = contactSchema.extend({
  origins: z.array(originSchema),
});

export type CrmPipelineOutput = z.infer<typeof pipelineSchema>;
export type CrmPipelineStageOutput = z.infer<typeof pipelineStageSchema>;
export type CrmContactOutput = z.infer<typeof contactSchema>;
export type CrmContactDetailOutput = z.infer<typeof contactDetailSchema>;
export type CrmContactPointOutput = z.infer<typeof contactPointSchema>;
export type CrmActivityOutput = z.infer<typeof activitySchema>;

const contactErrors = {
  NOT_FOUND: { message: "Contact not found" },
  CONTACT_POINT_CONFLICT: { message: "That email address or phone number already belongs to another contact" },
  INVALID_PIPELINE_STAGE: { message: "Pipeline stage does not belong to this project" },
  ASSIGNEE_NOT_PROJECT_MEMBER: { message: "Assignee is not a member of this project" },
} as const;

const getDefaultPipeline = authorizedContractBase
  .input(z.object({ projectId: ProjectIdSchema }))
  .output(pipelineSchema);

const listContacts = authorizedContractBase
  .input(z.object({
    projectId: ProjectIdSchema,
    query: z.string().trim().max(200).optional(),
    lifecycle: ContactLifecycleSchema.optional(),
    stageId: PipelineStageIdSchema.optional(),
    assignedToUserId: UserIdSchema.optional(),
    archived: z.boolean().default(false),
    limit: z.number().int().min(1).max(100).default(50),
    offset: z.number().int().min(0).default(0),
  }))
  .output(z.object({ items: z.array(contactSchema), total: z.number().int() }));

const getContact = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({ projectId: ProjectIdSchema, id: ContactIdSchema }))
  .output(contactDetailSchema);

const createContact = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({
    projectId: ProjectIdSchema,
    displayName: ContactDisplayNameSchema,
    companyName: ContactCompanyNameSchema.optional(),
    contactPoints: z.array(ContactPointInputSchema).max(20).default([]),
  }))
  .output(contactDetailSchema);

const updateContact = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({
    projectId: ProjectIdSchema,
    id: ContactIdSchema,
    displayName: ContactDisplayNameSchema,
    companyName: ContactCompanyNameSchema.nullable(),
    nextFollowUpAt: z.date().nullable(),
  }))
  .output(contactDetailSchema);

const contactIdInput = z.object({ projectId: ProjectIdSchema, id: ContactIdSchema });

const archiveContact = authorizedContractBase.errors(contactErrors).input(contactIdInput).output(contactDetailSchema);
const restoreContact = authorizedContractBase.errors(contactErrors).input(contactIdInput).output(contactDetailSchema);

const assignContact = authorizedContractBase
  .errors(contactErrors)
  .input(contactIdInput.extend({ userId: UserIdSchema.nullable() }))
  .output(contactDetailSchema);

const moveContactToStage = authorizedContractBase
  .errors(contactErrors)
  .input(contactIdInput.extend({ stageId: PipelineStageIdSchema }))
  .output(contactDetailSchema);

const addContactPoint = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({ projectId: ProjectIdSchema, contactId: ContactIdSchema, contactPoint: ContactPointInputSchema }))
  .output(contactPointSchema);

const removeContactPoint = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({ projectId: ProjectIdSchema, contactId: ContactIdSchema, id: ContactPointIdSchema }))
  .output(z.object({ success: z.boolean() }));

const setPrimaryContactPoint = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({ projectId: ProjectIdSchema, contactId: ContactIdSchema, id: ContactPointIdSchema }))
  .output(contactPointSchema);

const listActivities = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({
    projectId: ProjectIdSchema,
    contactId: ContactIdSchema,
    limit: z.number().int().min(1).max(100).default(50),
    offset: z.number().int().min(0).default(0),
  }))
  .output(z.object({ items: z.array(activitySchema), total: z.number().int() }));

const addNote = authorizedContractBase
  .errors(contactErrors)
  .input(z.object({ projectId: ProjectIdSchema, contactId: ContactIdSchema, body: ContactNoteBodySchema }))
  .output(activitySchema);

export const crmContract = {
  pipeline: { getDefault: getDefaultPipeline },
  contact: {
    list: listContacts,
    get: getContact,
    create: createContact,
    update: updateContact,
    archive: archiveContact,
    restore: restoreContact,
    assign: assignContact,
    moveToStage: moveContactToStage,
  },
  contactPoint: {
    add: addContactPoint,
    remove: removeContactPoint,
    setPrimary: setPrimaryContactPoint,
  },
  activity: { list: listActivities, addNote },
};
