import { db } from "@sme-suite/db";
import { crmActivity, crmContact, crmContactPoint, crmOrigin } from "@sme-suite/db/schema/index";
import { CrmIntakeInputSchema, normalizeContactPoint } from "@sme-suite/domain/crm";
import { and, eq, inArray } from "drizzle-orm";
import { ensureDefaultPipeline, getContactDetail, isUniqueViolation } from "./services";

export async function ingestContact(rawInput: unknown) {
  const input = CrmIntakeInputSchema.parse(rawInput);
  const externalId = input.source.externalId ?? input.idempotencyKey;
  const priorOrigin = await db.query.crmOrigin.findFirst({
    where: and(
      eq(crmOrigin.projectId, input.projectId),
      eq(crmOrigin.provider, input.source.provider),
      eq(crmOrigin.kind, input.source.kind),
      eq(crmOrigin.externalId, externalId),
    ),
  });
  if (priorOrigin) {
    return { status: "existing" as const, contact: await getContactDetail(input.projectId, priorOrigin.contactId) };
  }

  const points = input.contact.contactPoints.map((point) => ({
    ...point,
    normalizedValue: normalizeContactPoint(point.kind, point.value),
  }));
  const matchingPoints = points.length === 0 ? [] : await db.query.crmContactPoint.findMany({
    where: and(
      eq(crmContactPoint.projectId, input.projectId),
      inArray(crmContactPoint.normalizedValue, points.map((point) => point.normalizedValue)),
    ),
  });
  const matchingContactIds = new Set(matchingPoints.map((point) => point.contactId));
  if (matchingContactIds.size > 1) return { status: "identity_conflict" as const };

  const pipeline = await ensureDefaultPipeline(input.projectId);
  const firstStage = pipeline.stages[0];
  if (!firstStage) throw new Error("Default CRM pipeline has no stages");

  try {
    const contactId = await db.transaction(async (tx) => {
      const now = input.activity.occurredAt;
      const existingContactId = [...matchingContactIds][0];
      let contactId = existingContactId;
      if (!contactId) {
        const [created] = await tx.insert(crmContact).values({
          projectId: input.projectId,
          displayName: input.contact.displayName ?? input.contact.companyName ?? "Unnamed contact",
          companyName: input.contact.companyName ?? null,
          stageId: firstStage.id,
          lastInboundAt: now,
          lastActivityAt: now,
        }).returning();
        if (!created) throw new Error("Failed to create CRM contact from intake");
        contactId = created.id;
      } else {
        await tx.update(crmContact).set({ lastInboundAt: now, lastActivityAt: now, updatedAt: new Date() })
          .where(and(eq(crmContact.id, contactId), eq(crmContact.projectId, input.projectId)));
      }

      if (!contactId) throw new Error("CRM intake did not resolve a contact");

      const matchedKeys = new Set(matchingPoints.map((point) => `${point.kind}:${point.normalizedValue}`));
      const missing = points.filter((point) => !matchedKeys.has(`${point.kind}:${point.normalizedValue}`));
      if (missing.length > 0) {
        await tx.insert(crmContactPoint).values(missing.map((point, index) => ({
          projectId: input.projectId,
          contactId,
          kind: point.kind,
          value: point.value,
          normalizedValue: point.normalizedValue,
          isPrimary: point.isPrimary || matchingPoints.length + index === 0,
        })));
      }
      await tx.insert(crmOrigin).values({
        projectId: input.projectId,
        contactId,
        provider: input.source.provider,
        kind: input.source.kind,
        externalId,
        metadata: input.source.metadata,
      });
      await tx.insert(crmActivity).values({
        projectId: input.projectId,
        contactId,
        kind: "inbound_received",
        payload: { type: "inbound_received", summary: input.activity.summary },
        occurredAt: now,
      });
      return contactId;
    });
    return { status: "ingested" as const, contact: await getContactDetail(input.projectId, contactId) };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const racedOrigin = await db.query.crmOrigin.findFirst({
        where: and(
          eq(crmOrigin.projectId, input.projectId),
          eq(crmOrigin.provider, input.source.provider),
          eq(crmOrigin.kind, input.source.kind),
          eq(crmOrigin.externalId, externalId),
        ),
      });
      if (racedOrigin) {
        return { status: "existing" as const, contact: await getContactDetail(input.projectId, racedOrigin.contactId) };
      }
      return { status: "identity_conflict" as const };
    }
    throw error;
  }
}
