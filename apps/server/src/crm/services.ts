import { db } from "@sme-suite/db";
import {
  crmActivity,
  crmContact,
  crmContactPoint,
  crmOrigin,
  crmPipeline,
  crmPipelineStage,
  projectMember,
} from "@sme-suite/db/schema/index";
import type {
  ContactId,
  ContactPointId,
  PipelineStageId,
  ProjectId,
  UserId,
} from "@sme-suite/domain";
import {
  DEFAULT_CRM_PIPELINE_NAME,
  DEFAULT_CRM_STAGES,
  lifecycleAfterStageChange,
  normalizeContactPoint,
  type ContactPointInput,
  type CrmActivityPayload,
} from "@sme-suite/domain/crm";
import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";

const POSTGRES_UNIQUE_VIOLATION = "23505";

export function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const value = error as { code?: unknown; cause?: { code?: unknown } };
  return (value.code ?? value.cause?.code) === POSTGRES_UNIQUE_VIOLATION;
}

export async function ensureDefaultPipeline(projectId: ProjectId) {
  const existing = await db.query.crmPipeline.findFirst({
    where: and(eq(crmPipeline.projectId, projectId), eq(crmPipeline.isDefault, true)),
    with: { stages: { orderBy: [asc(crmPipelineStage.position)] } },
  });
  if (existing) return existing;

  try {
    await db.transaction(async (tx) => {
      const [created] = await tx.insert(crmPipeline).values({
        projectId,
        name: DEFAULT_CRM_PIPELINE_NAME,
        isDefault: true,
      }).returning();
      if (!created) throw new Error("Failed to create the default CRM pipeline");

      await tx.insert(crmPipelineStage).values(
        DEFAULT_CRM_STAGES.map((stage) => ({ pipelineId: created.id, ...stage })),
      );
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }

  const created = await db.query.crmPipeline.findFirst({
    where: and(eq(crmPipeline.projectId, projectId), eq(crmPipeline.isDefault, true)),
    with: { stages: { orderBy: [asc(crmPipelineStage.position)] } },
  });
  if (!created) throw new Error("Default CRM pipeline was not found after provisioning");
  return created;
}

export async function getContactDetail(projectId: ProjectId, contactId: ContactId) {
  return db.query.crmContact.findFirst({
    where: and(eq(crmContact.id, contactId), eq(crmContact.projectId, projectId)),
    with: {
      stage: true,
      assignee: true,
      contactPoints: { orderBy: [desc(crmContactPoint.isPrimary), asc(crmContactPoint.createdAt)] },
      origins: { orderBy: [desc(crmOrigin.createdAt)] },
    },
  });
}

export async function assertContact(projectId: ProjectId, contactId: ContactId) {
  const contact = await db.query.crmContact.findFirst({
    where: and(eq(crmContact.id, contactId), eq(crmContact.projectId, projectId)),
  });
  return contact ?? null;
}

export function prepareContactPoints(contactPoints: ContactPointInput[]) {
  const seen = new Set<string>();
  const primaryKinds = new Set<string>();

  return contactPoints.map((point) => {
    const normalizedValue = normalizeContactPoint(point.kind, point.value);
    const key = `${point.kind}:${normalizedValue}`;
    if (seen.has(key)) throw new Error("DUPLICATE_CONTACT_POINT_INPUT");
    seen.add(key);

    const isPrimary = !primaryKinds.has(point.kind);
    if (isPrimary) primaryKinds.add(point.kind);
    return { ...point, normalizedValue, isPrimary };
  });
}

export async function recordActivity(input: {
  projectId: ProjectId;
  contactId: ContactId;
  actorUserId?: UserId | null;
  payload: CrmActivityPayload;
  occurredAt?: Date;
}) {
  const [activity] = await db.insert(crmActivity).values({
    projectId: input.projectId,
    contactId: input.contactId,
    actorUserId: input.actorUserId ?? null,
    kind: input.payload.type,
    payload: input.payload,
    occurredAt: input.occurredAt ?? new Date(),
  }).returning();
  if (!activity) throw new Error("Failed to record CRM activity");

  await db.update(crmContact).set({
    lastActivityAt: activity.occurredAt,
    updatedAt: new Date(),
  }).where(and(eq(crmContact.id, input.contactId), eq(crmContact.projectId, input.projectId)));

  return db.query.crmActivity.findFirst({
    where: eq(crmActivity.id, activity.id),
    with: { actor: true },
  });
}

export async function listContacts(input: {
  projectId: ProjectId;
  query?: string;
  lifecycle?: "lead" | "customer" | "inactive";
  stageId?: PipelineStageId;
  assignedToUserId?: UserId;
  archived: boolean;
  limit: number;
  offset: number;
}) {
  const conditions = [
    eq(crmContact.projectId, input.projectId),
    input.archived ? isNotNull(crmContact.archivedAt) : isNull(crmContact.archivedAt),
  ];
  if (input.lifecycle) conditions.push(eq(crmContact.lifecycle, input.lifecycle));
  if (input.stageId) conditions.push(eq(crmContact.stageId, input.stageId));
  if (input.assignedToUserId) conditions.push(eq(crmContact.assignedToUserId, input.assignedToUserId));

  if (input.query) {
    const pattern = `%${input.query}%`;
    const contactPointMatch = db.select({ value: sql`1` })
      .from(crmContactPoint)
      .where(and(
        eq(crmContactPoint.contactId, crmContact.id),
        or(ilike(crmContactPoint.value, pattern), ilike(crmContactPoint.normalizedValue, pattern)),
      ));
    const search = or(
      ilike(crmContact.displayName, pattern),
      ilike(crmContact.companyName, pattern),
      exists(contactPointMatch),
    );
    if (search) conditions.push(search);
  }

  const where = and(...conditions);
  const [items, total] = await Promise.all([
    db.query.crmContact.findMany({
      where,
      with: {
        stage: true,
        assignee: true,
        contactPoints: { orderBy: [desc(crmContactPoint.isPrimary), asc(crmContactPoint.createdAt)] },
      },
      orderBy: [desc(crmContact.lastActivityAt), desc(crmContact.updatedAt)],
      limit: input.limit,
      offset: input.offset,
    }),
    db.$count(crmContact, where),
  ]);

  return { items, total };
}

export async function isAssignableProjectUser(projectId: ProjectId, projectOwnerId: UserId, userId: UserId) {
  if (projectOwnerId === userId) return true;
  return Boolean(await db.query.projectMember.findFirst({
    columns: { id: true },
    where: and(eq(projectMember.projectId, projectId), eq(projectMember.userId, userId)),
  }));
}

export async function moveContactToStage(input: {
  projectId: ProjectId;
  contactId: ContactId;
  stageId: PipelineStageId;
  actorUserId: UserId;
}) {
  const [contact, targetStage] = await Promise.all([
    db.query.crmContact.findFirst({
      where: and(eq(crmContact.id, input.contactId), eq(crmContact.projectId, input.projectId)),
      with: { stage: true },
    }),
    db.query.crmPipelineStage.findFirst({
      where: eq(crmPipelineStage.id, input.stageId),
      with: { pipeline: true },
    }),
  ]);
  if (!contact) return { status: "not_found" as const };
  if (!targetStage || targetStage.pipeline.projectId !== input.projectId) {
    return { status: "invalid_stage" as const };
  }
  if (contact.stageId === targetStage.id) return { status: "updated" as const };

  const nextLifecycle = lifecycleAfterStageChange(contact.lifecycle, targetStage.category);
  await db.transaction(async (tx) => {
    const now = new Date();
    await tx.update(crmContact).set({
      stageId: targetStage.id,
      lifecycle: nextLifecycle,
      updatedAt: now,
      lastActivityAt: now,
    }).where(and(eq(crmContact.id, contact.id), eq(crmContact.projectId, input.projectId)));

    await tx.insert(crmActivity).values({
      projectId: input.projectId,
      contactId: contact.id,
      actorUserId: input.actorUserId,
      kind: "stage_changed",
      payload: { type: "stage_changed", from: contact.stage.name, to: targetStage.name },
      occurredAt: now,
    });
    if (nextLifecycle !== contact.lifecycle) {
      await tx.insert(crmActivity).values({
        projectId: input.projectId,
        contactId: contact.id,
        actorUserId: input.actorUserId,
        kind: "lifecycle_changed",
        payload: { type: "lifecycle_changed", from: contact.lifecycle, to: nextLifecycle },
        occurredAt: now,
      });
    }
  });
  return { status: "updated" as const };
}

export async function promoteReplacementPrimary(
  projectId: ProjectId,
  contactId: ContactId,
  removedPointId: ContactPointId,
  kind: "email" | "phone",
) {
  const replacement = await db.query.crmContactPoint.findFirst({
    where: and(
      eq(crmContactPoint.projectId, projectId),
      eq(crmContactPoint.contactId, contactId),
      eq(crmContactPoint.kind, kind),
      sql`${crmContactPoint.id} <> ${removedPointId}`,
    ),
    orderBy: [asc(crmContactPoint.createdAt)],
  });
  if (replacement) {
    await db.update(crmContactPoint).set({ isPrimary: true, updatedAt: new Date() })
      .where(eq(crmContactPoint.id, replacement.id));
  }
}
