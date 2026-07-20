import { db } from "@sme-suite/db";
import {
  crmActivity,
  crmContact,
  crmContactPoint,
  crmOrigin,
} from "@sme-suite/db/schema/index";
import type { ContactId } from "@sme-suite/domain";
import { normalizeContactPoint } from "@sme-suite/domain/crm";
import { and, desc, eq } from "drizzle-orm";
import { ownedProjectProcedure } from "../auth";
import {
  assertContact,
  ensureDefaultPipeline,
  getContactDetail,
  isAssignableProjectUser,
  isUniqueViolation,
  listContacts,
  moveContactToStage,
  prepareContactPoints,
  promoteReplacementPrimary,
  recordActivity,
} from "./services";

async function requireContactDetail(projectId: Parameters<typeof getContactDetail>[0], contactId: ContactId, notFound: () => unknown) {
  const detail = await getContactDetail(projectId, contactId);
  if (!detail) throw notFound();
  return detail;
}

export const getDefaultPipeline = ownedProjectProcedure.crm.pipeline.getDefault.handler(async ({ context }) => {
  return ensureDefaultPipeline(context.project.id);
});

export const getContacts = ownedProjectProcedure.crm.contact.list.handler(async ({ input, context }) => {
  await ensureDefaultPipeline(context.project.id);
  return listContacts({ ...input, projectId: context.project.id });
});

export const getContact = ownedProjectProcedure.crm.contact.get.handler(async ({ input, context, errors }) => {
  return requireContactDetail(context.project.id, input.id, errors.NOT_FOUND);
});

export const createContact = ownedProjectProcedure.crm.contact.create.handler(async ({ input, context, errors }) => {
  const pipeline = await ensureDefaultPipeline(context.project.id);
  const firstStage = pipeline.stages[0];
  if (!firstStage) throw new Error("Default CRM pipeline has no stages");

  let points: ReturnType<typeof prepareContactPoints>;
  try {
    points = prepareContactPoints(input.contactPoints);
  } catch {
    throw errors.CONTACT_POINT_CONFLICT();
  }

  let contactId: ContactId;
  try {
    contactId = await db.transaction(async (tx) => {
      const now = new Date();
      const [contact] = await tx.insert(crmContact).values({
        projectId: context.project.id,
        displayName: input.displayName,
        companyName: input.companyName || null,
        stageId: firstStage.id,
        lastActivityAt: now,
      }).returning();
      if (!contact) throw new Error("Failed to create CRM contact");

      if (points.length > 0) {
        await tx.insert(crmContactPoint).values(points.map((point) => ({
          projectId: context.project.id,
          contactId: contact.id,
          kind: point.kind,
          value: point.value,
          normalizedValue: point.normalizedValue,
          isPrimary: point.isPrimary,
        })));
      }
      await tx.insert(crmOrigin).values({
        projectId: context.project.id,
        contactId: contact.id,
        provider: "manual",
        kind: "dashboard",
      });
      await tx.insert(crmActivity).values({
        projectId: context.project.id,
        contactId: contact.id,
        actorUserId: context.session.user.id,
        kind: "contact_created",
        payload: { type: "contact_created" },
        occurredAt: now,
      });
      return contact.id;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw errors.CONTACT_POINT_CONFLICT();
    throw error;
  }

  return requireContactDetail(context.project.id, contactId, errors.NOT_FOUND);
});

export const updateContact = ownedProjectProcedure.crm.contact.update.handler(async ({ input, context, errors }) => {
  const [updated] = await db.update(crmContact).set({
    displayName: input.displayName,
    companyName: input.companyName || null,
    nextFollowUpAt: input.nextFollowUpAt,
    updatedAt: new Date(),
  }).where(and(eq(crmContact.id, input.id), eq(crmContact.projectId, context.project.id))).returning();
  if (!updated) throw errors.NOT_FOUND();
  return requireContactDetail(context.project.id, updated.id, errors.NOT_FOUND);
});

async function setArchived(input: {
  projectId: Parameters<typeof getContactDetail>[0];
  contactId: ContactId;
  actorUserId: Parameters<typeof recordActivity>[0]["actorUserId"];
  archived: boolean;
}) {
  const [updated] = await db.update(crmContact).set({
    archivedAt: input.archived ? new Date() : null,
    updatedAt: new Date(),
  }).where(and(eq(crmContact.id, input.contactId), eq(crmContact.projectId, input.projectId))).returning();
  if (!updated) return null;
  await recordActivity({
    projectId: input.projectId,
    contactId: input.contactId,
    actorUserId: input.actorUserId,
    payload: { type: input.archived ? "contact_archived" : "contact_restored" },
  });
  return getContactDetail(input.projectId, input.contactId);
}

export const archiveContact = ownedProjectProcedure.crm.contact.archive.handler(async ({ input, context, errors }) => {
  const detail = await setArchived({ projectId: context.project.id, contactId: input.id, actorUserId: context.session.user.id, archived: true });
  if (!detail) throw errors.NOT_FOUND();
  return detail;
});

export const restoreContact = ownedProjectProcedure.crm.contact.restore.handler(async ({ input, context, errors }) => {
  const detail = await setArchived({ projectId: context.project.id, contactId: input.id, actorUserId: context.session.user.id, archived: false });
  if (!detail) throw errors.NOT_FOUND();
  return detail;
});

export const assignContact = ownedProjectProcedure.crm.contact.assign.handler(async ({ input, context, errors }) => {
  if (input.userId && !await isAssignableProjectUser(context.project.id, context.project.userOwnerId, input.userId)) {
    throw errors.ASSIGNEE_NOT_PROJECT_MEMBER();
  }
  const [updated] = await db.update(crmContact).set({ assignedToUserId: input.userId, updatedAt: new Date() })
    .where(and(eq(crmContact.id, input.id), eq(crmContact.projectId, context.project.id))).returning();
  if (!updated) throw errors.NOT_FOUND();
  await recordActivity({
    projectId: context.project.id,
    contactId: input.id,
    actorUserId: context.session.user.id,
    payload: { type: "assigned", userId: input.userId },
  });
  return requireContactDetail(context.project.id, input.id, errors.NOT_FOUND);
});

export const moveToStage = ownedProjectProcedure.crm.contact.moveToStage.handler(async ({ input, context, errors }) => {
  const result = await moveContactToStage({
    projectId: context.project.id,
    contactId: input.id,
    stageId: input.stageId,
    actorUserId: context.session.user.id,
  });
  if (result.status === "not_found") throw errors.NOT_FOUND();
  if (result.status === "invalid_stage") throw errors.INVALID_PIPELINE_STAGE();
  return requireContactDetail(context.project.id, input.id, errors.NOT_FOUND);
});

export const addContactPoint = ownedProjectProcedure.crm.contactPoint.add.handler(async ({ input, context, errors }) => {
  if (!await assertContact(context.project.id, input.contactId)) throw errors.NOT_FOUND();
  const normalizedValue = normalizeContactPoint(input.contactPoint.kind, input.contactPoint.value);
  const existingForKind = await db.query.crmContactPoint.findFirst({
    where: and(
      eq(crmContactPoint.contactId, input.contactId),
      eq(crmContactPoint.kind, input.contactPoint.kind),
    ),
  });
  const makePrimary = input.contactPoint.isPrimary || !existingForKind;
  try {
    const created = await db.transaction(async (tx) => {
      if (makePrimary) {
        await tx.update(crmContactPoint).set({ isPrimary: false, updatedAt: new Date() }).where(and(
          eq(crmContactPoint.contactId, input.contactId),
          eq(crmContactPoint.kind, input.contactPoint.kind),
        ));
      }
      const [point] = await tx.insert(crmContactPoint).values({
        projectId: context.project.id,
        contactId: input.contactId,
        kind: input.contactPoint.kind,
        value: input.contactPoint.value,
        normalizedValue,
        isPrimary: makePrimary,
      }).returning();
      if (!point) throw new Error("Failed to add CRM contact point");
      return point;
    });
    await recordActivity({
      projectId: context.project.id,
      contactId: input.contactId,
      actorUserId: context.session.user.id,
      payload: { type: "contact_point_added", kind: created.kind },
    });
    return created;
  } catch (error) {
    if (isUniqueViolation(error)) throw errors.CONTACT_POINT_CONFLICT();
    throw error;
  }
});

export const removeContactPoint = ownedProjectProcedure.crm.contactPoint.remove.handler(async ({ input, context, errors }) => {
  const point = await db.query.crmContactPoint.findFirst({
    where: and(
      eq(crmContactPoint.id, input.id),
      eq(crmContactPoint.contactId, input.contactId),
      eq(crmContactPoint.projectId, context.project.id),
    ),
  });
  if (!point) throw errors.NOT_FOUND();
  await db.delete(crmContactPoint).where(eq(crmContactPoint.id, point.id));
  if (point.isPrimary) {
    await promoteReplacementPrimary(context.project.id, input.contactId, point.id, point.kind);
  }
  await recordActivity({
    projectId: context.project.id,
    contactId: input.contactId,
    actorUserId: context.session.user.id,
    payload: { type: "contact_point_removed", kind: point.kind },
  });
  return { success: true };
});

export const setPrimaryContactPoint = ownedProjectProcedure.crm.contactPoint.setPrimary.handler(async ({ input, context, errors }) => {
  const point = await db.query.crmContactPoint.findFirst({
    where: and(
      eq(crmContactPoint.id, input.id),
      eq(crmContactPoint.contactId, input.contactId),
      eq(crmContactPoint.projectId, context.project.id),
    ),
  });
  if (!point) throw errors.NOT_FOUND();
  await db.transaction(async (tx) => {
    await tx.update(crmContactPoint).set({ isPrimary: false, updatedAt: new Date() }).where(and(
      eq(crmContactPoint.contactId, input.contactId),
      eq(crmContactPoint.kind, point.kind),
    ));
    await tx.update(crmContactPoint).set({ isPrimary: true, updatedAt: new Date() })
      .where(eq(crmContactPoint.id, point.id));
  });
  const updated = await db.query.crmContactPoint.findFirst({ where: eq(crmContactPoint.id, point.id) });
  if (!updated) throw errors.NOT_FOUND();
  return updated;
});

export const listActivities = ownedProjectProcedure.crm.activity.list.handler(async ({ input, context, errors }) => {
  if (!await assertContact(context.project.id, input.contactId)) throw errors.NOT_FOUND();
  const where = and(eq(crmActivity.projectId, context.project.id), eq(crmActivity.contactId, input.contactId));
  const [items, total] = await Promise.all([
    db.query.crmActivity.findMany({
      where,
      with: { actor: true },
      orderBy: [desc(crmActivity.occurredAt), desc(crmActivity.createdAt)],
      limit: input.limit,
      offset: input.offset,
    }),
    db.$count(crmActivity, where),
  ]);
  return { items, total };
});

export const addNote = ownedProjectProcedure.crm.activity.addNote.handler(async ({ input, context, errors }) => {
  if (!await assertContact(context.project.id, input.contactId)) throw errors.NOT_FOUND();
  const activity = await recordActivity({
    projectId: context.project.id,
    contactId: input.contactId,
    actorUserId: context.session.user.id,
    payload: { type: "note_added", body: input.body },
  });
  if (!activity) throw new Error("Failed to load the new CRM note");
  return activity;
});

export const crmRouter = {
  pipeline: { getDefault: getDefaultPipeline },
  contact: {
    list: getContacts,
    get: getContact,
    create: createContact,
    update: updateContact,
    archive: archiveContact,
    restore: restoreContact,
    assign: assignContact,
    moveToStage,
  },
  contactPoint: { add: addContactPoint, remove: removeContactPoint, setPrimary: setPrimaryContactPoint },
  activity: { list: listActivities, addNote },
};
