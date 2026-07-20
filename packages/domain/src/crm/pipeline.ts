import { z } from "zod";
import type { ContactLifecycle } from "./contact";

export const PipelineStageCategorySchema = z.enum(["active", "converted", "inactive"]);
export type PipelineStageCategory = z.infer<typeof PipelineStageCategorySchema>;

export const DEFAULT_CRM_PIPELINE_NAME = "Default pipeline";
export const DEFAULT_CRM_STAGES = [
  { name: "New", category: "active", position: 0 },
  { name: "Contacted", category: "active", position: 1 },
  { name: "Qualified", category: "active", position: 2 },
  { name: "Customer", category: "converted", position: 3 },
  { name: "Not a Fit", category: "inactive", position: 4 },
] as const satisfies ReadonlyArray<{
  name: string;
  category: PipelineStageCategory;
  position: number;
}>;

export function lifecycleAfterStageChange(
  current: ContactLifecycle,
  category: PipelineStageCategory,
): ContactLifecycle {
  if (category === "converted") return "customer";
  if (category === "inactive") return current === "customer" ? "customer" : "inactive";
  if (current === "inactive") return "lead";
  return current;
}
