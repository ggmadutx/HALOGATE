/**
 * HALOGATE — Shared Schema Aggregator
 *
 * This barrel file re-exports every table/type so that existing consumers
 * (`import { … } from "@shared/schema"`) keep working unchanged.
 *
 * Canonical sources now live inside their DDD Bounded Contexts:
 *
 *   src/modules/core/schema.ts           — Multi-tenant identity & org profiles
 *   src/modules/privacy-data/schema.ts   — GDPR, DSAR, ROPA, consent
 *   src/modules/ai-agent/schema.ts       — Neural orchestration & briefings
 *   src/modules/jurisdiction-mesh/schema.ts — Cross-border mesh routing
 *   src/modules/reporting/schema.ts      — KPI dashboards, analytics, export
 *   src/modules/compliance-engine/       — MiCA, DORA, CASP, controls
 *   src/modules/audit-evidence/          — Evidence packages & audit trails
 *   src/modules/blockchain-vasp/         — Travel Rule, wallet, CARF
 *
 * New feature work SHOULD import from the module directly rather than
 * from this aggregator.  This file is kept only for backward compatibility.
 */
export * from "./schema_modules/core";
export * from "./schema_modules/privacy";
export * from "./schema_modules/assessmentWorkflow";
export * from "./schema_modules/policies";
export * from "./schema_modules/compliance";
export * from "./schema_modules/regulatory";
export * from "./schema_modules/enterprise";
export * from "./schema_modules/blockchain";
export * from "./schema_modules/audit";
export * from "./schema_modules/platform";
export * from "./schema_modules/jurisdictionMesh";
export * from "./schema_modules/regulationRegistry";
export * from "./schema_modules/crossMappings";
export * from "./schema_modules/remediation";
export * from "./schema_modules/kms";
export * from "./schema_modules/evidence";
export * from "./schema_modules/regulatoryIngestion";
export * from "./schema_modules/regulatoryVault";
export * from "./schema_modules/jit-access";
export * from "./schema_modules/enterprise-platform";
export * from "./schema_modules/jurisdiction-readiness";
export * from "./schema_modules/neural";
export * from "./schema_modules/us-compliance";
export * from "./schema_modules/soc2-readiness";
export * from "./schema_modules/jurisdictional-assessments";
export * from "./schema_modules/enterprise-compliance";

export * from "./schema_modules/custody";
export * from "./schema_modules/certification-gaps";
export * from "./schema_modules/verification";
export * from "./schema_modules/audit-phase2";
export * from "./schema_modules/audit-phase4";
export * from "./schema_modules/mica-modules";
export * from "./schema_modules/onboarding";
export * from "./schema_modules/audit-readiness";
export * from "./schema_modules/casp-esma";
export * from "./schema_modules/dora-completion";
export * from "./schema_modules/dora-modules";
export * from "./schema_modules/dora-resilience";
export * from "./schema_modules/evidence-packaging";
export * from "./schema_modules/iso-completion";
export * from "./schema_modules/iso-evidence";
export * from "./schema_modules/mica-completion";
export * from "./schema_modules/mica-extended";
export * from "./schema_modules/mica-governance";
export * from "./schema_modules/occ-evidence";
export * from "./schema_modules/statutes";

// Explicit named re-exports to resolve TS2308 star-export ambiguities
export { privacyNoticeStatusEnum, privacyNoticeTypeEnum } from "./schema_modules/privacy";
export { mdfRequestStatusEnum } from "./schema_modules/core";

