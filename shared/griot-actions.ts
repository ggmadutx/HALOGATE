import { z } from "zod";

export type GriotActionId =
  | "policy.draft"
  | "policy.improve"
  | "evidence.score"
  | "evidence.summarize"
  | "regulation.summarize"
  | "regulation.impact"
  | "dpia.prefill"
  | "vendor.questionnaire"
  | "vendor.risk_summary"
  | "incident.triage_summary"
  | "control.gap_explainer"
  | "training.recommend"
  | "data_inventory.classify"
  | "destruction.cert_summary"
  | "dsar.draft_response"
  | "pia.prefill"
  | "breach.draft_notification"
  | "remediation.draft_plan";

export type GriotActionModule =
  | "policy"
  | "dsar"
  | "evidence"
  | "vendor"
  | "pia"
  | "dpia"
  | "incident"
  | "regulatory"
  | "control"
  | "training"
  | "data_inventory"
  | "destruction"
  | "breach"
  | "remediation";

/**
 * Output shape Griot returns to the client. Generic so the registry stays
 * uniform; consumers narrow it with the per-action schemas below.
 */
export const griotResultBaseSchema = z.object({
  title: z.string(),
  summary: z.string(),
  sections: z
    .array(
      z.object({
        heading: z.string(),
        body: z.string(),
      }),
    )
    .default([]),
  bullets: z.array(z.string()).default([]),
  citations: z.array(z.string()).default([]),
  severity: z.enum(["critical", "high", "medium", "low", "info"]).optional(),
  metadata: z.record(z.any()).optional(),
});

export type GriotResult = z.infer<typeof griotResultBaseSchema>;

export const griotActionContextSchema = z.object({
  actionId: z.string(),
  module: z.string().optional(),
  recordId: z.union([z.string(), z.number()]).optional(),
  recordType: z.string().optional(),
  /** Free-form context the calling surface wants to attach. Sanitised server-side. */
  payload: z.record(z.any()).default({}),
});

export type GriotActionContext = z.infer<typeof griotActionContextSchema>;

export interface GriotActionDef {
  id: GriotActionId;
  module: GriotActionModule;
  label: string;
  description: string;
  /** Endpoint we save the accepted artifact to (POST). null = no save path yet. */
  saveEndpoint: string | null;
  /** HTTP method when saving. Defaults to POST. */
  saveMethod?: "POST" | "PATCH" | "PUT";
  /** Approx p50 latency target in seconds (informational, drives skeleton). */
  latencyTargetSec: number;
}

export const GRIOT_ACTIONS: Record<GriotActionId, GriotActionDef> = {
  "policy.draft": {
    id: "policy.draft",
    module: "policy",
    label: "Draft new policy",
    description: "Draft a policy section grounded in your frameworks and jurisdiction.",
    saveEndpoint: "/api/policies",
    latencyTargetSec: 8,
  },
  "policy.improve": {
    id: "policy.improve",
    module: "policy",
    label: "Improve this policy",
    description: "Tighten language, fix gaps, and add missing regulatory citations.",
    saveEndpoint: null,
    latencyTargetSec: 6,
  },
  "evidence.score": {
    id: "evidence.score",
    module: "evidence",
    label: "Score evidence adequacy",
    description: "Assess whether the attached evidence satisfies the control requirement.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "evidence.summarize": {
    id: "evidence.summarize",
    module: "evidence",
    label: "Summarise evidence",
    description: "Produce an auditor-ready summary of the evidence record.",
    saveEndpoint: null,
    latencyTargetSec: 4,
  },
  "regulation.summarize": {
    id: "regulation.summarize",
    module: "regulatory",
    label: "Summarise regulation",
    description: "Boil this regulation down to obligations, deadlines, and impact.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "regulation.impact": {
    id: "regulation.impact",
    module: "regulatory",
    label: "Map regulatory impact",
    description: "Identify which controls and policies this regulation forces you to update.",
    saveEndpoint: null,
    latencyTargetSec: 6,
  },
  "dpia.prefill": {
    id: "dpia.prefill",
    module: "dpia",
    label: "Pre-fill DPIA",
    description: "Pre-fill the DPIA from your data inventory and processing activities.",
    saveEndpoint: null,
    latencyTargetSec: 8,
  },
  "vendor.questionnaire": {
    id: "vendor.questionnaire",
    module: "vendor",
    label: "Draft vendor questionnaire",
    description: "Generate a tailored due-diligence questionnaire for this vendor.",
    saveEndpoint: "/api/vendors",
    latencyTargetSec: 6,
  },
  "vendor.risk_summary": {
    id: "vendor.risk_summary",
    module: "vendor",
    label: "Summarise vendor risk",
    description: "Summarise inherent and residual risk from the vendor's profile and controls.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "incident.triage_summary": {
    id: "incident.triage_summary",
    module: "incident",
    label: "Triage summary",
    description: "Draft an executive triage summary for this incident.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "control.gap_explainer": {
    id: "control.gap_explainer",
    module: "control",
    label: "Explain this gap",
    description: "Explain why this control gap matters and how to remediate.",
    saveEndpoint: null,
    latencyTargetSec: 4,
  },
  "training.recommend": {
    id: "training.recommend",
    module: "training",
    label: "Recommend training",
    description: "Recommend training modules for this role based on gaps and frameworks.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "data_inventory.classify": {
    id: "data_inventory.classify",
    module: "data_inventory",
    label: "Classify this asset",
    description: "Suggest classification, lawful basis, and retention for this data asset.",
    saveEndpoint: null,
    latencyTargetSec: 5,
  },
  "destruction.cert_summary": {
    id: "destruction.cert_summary",
    module: "destruction",
    label: "Summarise destruction certificate",
    description: "Produce a plain-language summary of the destruction certificate.",
    saveEndpoint: null,
    latencyTargetSec: 4,
  },
  "dsar.draft_response": {
    id: "dsar.draft_response",
    module: "dsar",
    label: "Draft DSAR response",
    description: "Draft a regulator-aware response to this DSAR.",
    saveEndpoint: null,
    latencyTargetSec: 7,
  },
  "pia.prefill": {
    id: "pia.prefill",
    module: "pia",
    label: "Pre-fill PIA",
    description: "Pre-fill a Privacy Impact Assessment from your processing activities.",
    saveEndpoint: null,
    latencyTargetSec: 7,
  },
  "breach.draft_notification": {
    id: "breach.draft_notification",
    module: "breach",
    label: "Draft breach notification",
    description:
      "Draft regulator and data-subject breach notifications grounded in jurisdiction-specific 72-hour rules (GDPR, NDPA, DORA).",
    saveEndpoint: null,
    latencyTargetSec: 7,
  },
  "remediation.draft_plan": {
    id: "remediation.draft_plan",
    module: "remediation",
    label: "Draft remediation plan",
    description:
      "Draft a step-by-step remediation plan with effort estimates, owners, and acceptance criteria for this gap or task.",
    saveEndpoint: null,
    latencyTargetSec: 8,
  },
};

export function actionsForModule(module: GriotActionModule): GriotActionDef[] {
  return Object.values(GRIOT_ACTIONS).filter((a) => a.module === module);
}

export function getGriotAction(id: string): GriotActionDef | null {
  return (GRIOT_ACTIONS as Record<string, GriotActionDef>)[id] ?? null;
}
