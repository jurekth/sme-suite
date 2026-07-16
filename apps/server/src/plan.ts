import { db } from "@sme-suite/db"
import { subscription } from "@sme-suite/db/schema/subscription"
import { project } from "@sme-suite/db/schema/project"
import { eq, inArray } from "drizzle-orm"
import {
    getEntitlements,
    resolvePlanId,
    type Entitlements,
    type PlanId,
    type ProjectId,
} from "@sme-suite/domain"

/**
 * Resolve a project's current plan from its local subscription rows. The
 * subscription table is kept in sync by the better-auth Stripe plugin
 * (webhooks + checkout success) with `referenceId = projectId`. Legacy
 * self-referenced subscriptions (`referenceId = userId`) are also recognized,
 * so a project is Pro when either it or its owner has an active Pro plan.
 */
export async function getProjectPlan(projectId: ProjectId): Promise<PlanId> {
    const owner = await db.query.project.findFirst({
        where: eq(project.id, projectId),
        columns: { userOwnerId: true },
    })

    const referenceIds = owner
        ? [projectId, owner.userOwnerId]
        : [projectId]

    const rows = await db.query.subscription.findMany({
        where: inArray(subscription.referenceId, referenceIds),
    })

    return rows.some((row) => resolvePlanId(row) === "pro") ? "pro" : "free"
}

export async function getProjectEntitlements(projectId: ProjectId): Promise<Entitlements> {
    return getEntitlements(await getProjectPlan(projectId))
}
