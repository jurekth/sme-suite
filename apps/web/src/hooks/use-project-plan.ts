import { getEntitlements, type Entitlements, type PlanId, type ProjectId } from "@sme-suite/domain";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/utils/orpc";

interface UseProjectPlanResult {
    planId: PlanId | undefined;
    entitlements: Entitlements | undefined;
    isPro: boolean;
    isLoading: boolean;
}

/**
 * Read a project's plan tier and its entitlements for client-side gating.
 * Entitlements are derived locally from the shared domain matrix, so only the
 * plan id travels over the wire.
 */
export function useProjectPlan(projectId?: ProjectId | string): UseProjectPlanResult {
    const query = useQuery({
        ...orpc.project.getPlan.queryOptions({
            input: { projectId: (projectId ?? "") as ProjectId },
        }),
        enabled: Boolean(projectId),
    });

    const planId = query.data?.planId;

    return {
        planId,
        entitlements: planId ? getEntitlements(planId) : undefined,
        isPro: planId === "pro",
        isLoading: query.isLoading,
    };
}
