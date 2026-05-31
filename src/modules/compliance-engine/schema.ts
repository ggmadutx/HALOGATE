import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

import {
  actionItemPriorityEnum,
  assessmentTypeEnum,
  complianceCalendarStatusEnum,
  controlMappingAuditActionEnum,
  controlMappingReviewDecisionEnum,
  controlMappingStatusEnum,
  controlledSubstanceScheduleEnum,
  dpaStatusEnum,
  evidenceStatusEnum,
  idpTypeEnum,
  incidentSeverityEnum,
  licenseStatusEnum,
  licenseTypeEnum,
  playbookStatusEnum,
  policyWorkspaceStatusEnum,
  programStatusEnum,
  riskCategoryEnum,
  riskStatusEnum,
  roadmapPhaseEnum,
  seedStatusEnum,
  substanceContainerStatusEnum,
  tiaStatusEnum,
  users,
  vendorRiskLevelEnum,
  vendorStatusEnum,
  wasteMethodEnum,
} from "../../../shared/schema_modules/core";
import { orgProfiles } from "../../../shared/schema_modules/enterprise";
import { dataProtectionImpactAssessments } from "../../../shared/schema_modules/privacy";

// Privacy Lifecycle Orchestrator Enums
export const justificationStatusEnum = pgEnum("justification_status", [
  "draft",
  "accepted",
  "rejected",
]);
export const freshnessStatusEnum = pgEnum("freshness_status", [
  "verified",
  "stale",
  "expired",
  "unverified",
]);

// Jurisdiction Enum for DSAR SLA tracking

// Jurisdiction Enum for DSAR SLA tracking

// SLA Status Enum for DSAR tracking

// SLA Status Enum for DSAR tracking

// DSAR Template Type Enum

// Compliance Controls Library - 1,390 controls across 18 frameworks
export const complianceControls = pgTable(
  "compliance_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    controlId: varchar("control_id").notNull().unique(),
    name: varchar("name").notNull(),
    description: text("description"),
    objective: text("objective"),
    category: varchar("category").notNull(),
    domain: varchar("domain"),
    framework: varchar("framework").notNull(),
    regulatoryReference: varchar("regulatory_reference"),
    severity: varchar("severity").default("medium"),
    implementationStatus: varchar("implementation_status").default("not_started"),
    evidence: text("evidence"),
    notes: text("notes"),

    // Epistemic Decay & Freshness Model
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    freshnessStatus: freshnessStatusEnum("freshness_status").default("unverified"),
    freshnessScore: real("freshness_score").default(0),
    lastEpistemicCheckAt: timestamp("last_epistemic_check_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("compliance_controls_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("compliance_controls_framework_idx").on(table.framework),
    index("compliance_controls_category_idx").on(table.category),
    index("compliance_controls_domain_idx").on(table.domain),
    index("compliance_controls_status_idx").on(table.implementationStatus),
    index("compliance_controls_framework_status_idx").on(
      table.framework,
      table.implementationStatus,
    ),
  ],
);

export const insertComplianceControlSchema = createInsertSchema(complianceControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertComplianceControl = z.infer<typeof insertComplianceControlSchema>;
export type ComplianceControl = typeof complianceControls.$inferSelect;

// Audit Logs

// Audit Logs
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    orgProfileId: varchar("org_profile_id"),
    userId: varchar("user_id", { length: 255 }),
    userName: varchar("user_name", { length: 255 }),
    action: varchar("action", { length: 100 }).notNull(),
    resourceType: varchar("resource_type", { length: 100 }).notNull(),
    resourceId: varchar("resource_id", { length: 255 }),
    resourceName: varchar("resource_name", { length: 255 }),
    details: jsonb("details"),
    ipAddress: varchar("ip_address", { length: 100 }),
    userAgent: text("user_agent"),
    beforeState: jsonb("before_state"),
    afterState: jsonb("after_state"),
    integrityHash: varchar("integrity_hash", { length: 64 }),
    previousHash: varchar("previous_hash", { length: 64 }),
    severity: varchar("severity", { length: 20 }).default("info"),
    retentionExpiresAt: timestamp("retention_expires_at"),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("audit_logs_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("audit_logs_user_id_idx").on(table.userId),
    index("audit_logs_action_idx").on(table.action),
    index("audit_logs_resource_type_idx").on(table.resourceType),
    index("audit_logs_created_at_idx").on(table.createdAt),
    index("audit_logs_org_created_idx")
      .on(table.orgProfileId, table.createdAt)
      .where(sql`org_profile_id IS NOT NULL`),
    index("audit_logs_jurisdiction_idx").on(table.jurisdictionId),
    index("audit_logs_region_idx").on(table.sovereignRegion),
  ],
);

// Compliance Justifications - Auditor-ready narratives for evidence
export const complianceJustifications = pgTable(
  "compliance_justifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    evidenceId: varchar("evidence_id").notNull(), // Links to evidenceVault or specific evidence item
    controlId: varchar("control_id")
      .references(() => complianceControls.id)
      .notNull(),
    justificationText: text("justification_text").notNull(),
    ethicalJustificationText: text("ethical_justification_text"),
    score: integer("score").default(0),
    legalScore: integer("legal_score").default(0),
    ethicalScore: integer("ethical_score").default(0),
    status: justificationStatusEnum("status").default("draft").notNull(),
    feedbackNotes: text("feedback_notes"),
    verifiableCitations: jsonb("verifiable_citations"), // Array of { article, regulation, content }
    reasoningTraceId: varchar("reasoning_trace_id"), // Link to Griot reasoning trail
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("justification_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    evidenceIdIdx: index("justification_evidence_idx").on(table.evidenceId),
    controlIdIdx: index("justification_control_idx").on(table.controlId),
    statusIdx: index("justification_status_idx").on(table.status),
  }),
);

// ============================================================================
// 1. Export Attestations - Transaction-Time Legal Review Gate
// ============================================================================
export const exportAttestations = pgTable(
  "export_attestations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    assessmentType: assessmentTypeEnum("assessment_type").notNull(),
    assessmentId: varchar("assessment_id").notNull(),

    // Attestation Metadata
    tier: varchar("tier", { length: 10 }).notNull(), // A, A+, B, C
    legalCounselName: varchar("legal_counsel_name").notNull(),
    legalCounselEmail: varchar("legal_counsel_email").notNull(),
    legalCounselRole: varchar("legal_counsel_role").notNull(),

    // Attestation Logic
    confirmedAt: timestamp("confirmed_at").defaultNow().notNull(),
    confirmedBy: varchar("confirmed_by")
      .references(() => users.id)
      .notNull(),

    // Immutable Records
    disclaimerVersion: varchar("disclaimer_version").notNull(),
    fullDisclaimerText: text("full_disclaimer_text").notNull(),
    attestationStatement: text("attestation_statement").notNull(),

    // Security & Integrity
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
    documentHash: varchar("document_hash"), // SHA-256 of the exported file
    storagePath: varchar("storage_path"), // Path to the stored copy

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("export_attest_org_idx").on(table.orgProfileId),
    assessmentIdx: index("export_attest_assessment_idx").on(
      table.assessmentType,
      table.assessmentId,
    ),
    tierIdx: index("export_attest_tier_idx").on(table.tier),
  }),
);

export const insertExportAttestationSchema = createInsertSchema(exportAttestations);
export type ExportAttestation = typeof exportAttestations.$inferSelect;
export type InsertExportAttestation = typeof exportAttestations.$inferInsert;

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export const insertComplianceJustificationSchema = createInsertSchema(
  complianceJustifications,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type ComplianceJustification = typeof complianceJustifications.$inferSelect;
export type InsertComplianceJustification = z.infer<typeof insertComplianceJustificationSchema>;

// Security Scan Results - Automated vulnerability scanning

// Security Scan Results - Automated vulnerability scanning
export const securityScanResults = pgTable(
  "security_scan_results",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    scanType: varchar("scan_type", { length: 50 }).notNull(), // dependency, ssl, headers, cloud
    status: varchar("status", { length: 20 }).notNull(), // pass, warning, fail
    triggeredBy: varchar("triggered_by", { length: 50 }).notNull(), // scheduled, manual, ci_cd
    summary: jsonb("summary").notNull(), // { critical: 0, high: 0, medium: 0, low: 0 }
    details: jsonb("details"), // Full scan results
    reportPath: varchar("report_path", { length: 500 }),
    duration: integer("duration"), // milliseconds
    scheduledFor: varchar("scheduled_for", { length: 100 }), // e.g., "weekly", "daily", "commit"
    nextScheduledAt: timestamp("next_scheduled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("security_scan_results_type_idx").on(table.scanType),
    index("security_scan_results_status_idx").on(table.status),
    index("security_scan_results_created_idx").on(table.createdAt),
  ],
);

export const insertSecurityScanResultSchema = createInsertSchema(securityScanResults).omit({
  id: true,
  createdAt: true,
});
export type InsertSecurityScanResult = z.infer<typeof insertSecurityScanResultSchema>;
export type SecurityScanResult = typeof securityScanResults.$inferSelect;

// Security Scan Schedule - Tracks scheduled scans

// Security Scan Schedule - Tracks scheduled scans
export const securityScanSchedules = pgTable("security_scan_schedules", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orgProfileId: varchar("org_profile_id", { length: 255 }),
  scanType: varchar("scan_type", { length: 50 }).notNull().unique(),
  frequency: varchar("frequency", { length: 50 }).notNull(), // weekly, daily, monthly
  dayOfWeek: integer("day_of_week"), // 0=Sunday, 6=Saturday
  hourUtc: integer("hour_utc").notNull().default(2), // Hour in UTC (default 2am)
  enabled: boolean("enabled").notNull().default(true),
  lastRunAt: timestamp("last_run_at"),
  nextRunAt: timestamp("next_run_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSecurityScanScheduleSchema = createInsertSchema(securityScanSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSecurityScanSchedule = z.infer<typeof insertSecurityScanScheduleSchema>;
export type SecurityScanSchedule = typeof securityScanSchedules.$inferSelect;

// DPIA (Data Protection Impact Assessment) - Legacy table

// Roadmap Tasks
export const roadmapTasks = pgTable(
  "roadmap_tasks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    phase: roadmapPhaseEnum("phase").notNull(),
    title: varchar("title").notNull(),
    description: text("description"),
    deliverable: varchar("deliverable"),
    isCompleted: boolean("is_completed").default(false),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    order: integer("order").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_roadmap_tasks_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Incidents

// Incidents
export const incidents = pgTable(
  "incidents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title").notNull(),
    description: text("description"),
    severity: incidentSeverityEnum("severity").default("low"),
    status: varchar("status").default("open"),
    affectedSystems: text("affected_systems"),
    responseActions: text("response_actions"),
    lessonsLearned: text("lessons_learned"),
    reportedBy: varchar("reported_by").references(() => users.id),
    resolvedBy: varchar("resolved_by").references(() => users.id),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    isMockDrill: boolean("is_mock_drill").default(false),
    mockDrillId: integer("mock_drill_id"),
  },
  (table) => ({
    orgProfileIdIdx: index("incidents_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("incidents_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    severityIdx: index("incidents_severity_idx").on(table.severity), // Query by severity
    statusIdx: index("idx_incidents_status").on(table.status),
    createdAtIdx: index("idx_incidents_created_at").on(table.createdAt),
  }),
);

// Smart Contract Audits

// Smart Contract Audits
export const smartContractAudits = pgTable(
  "smart_contract_audits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    contractName: varchar("contract_name").notNull(),
    contractCode: text("contract_code"),
    language: varchar("language").default("solidity"),
    findings: jsonb("findings"),
    riskScore: integer("risk_score"),
    status: varchar("status").default("pending"),
    auditedBy: varchar("audited_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("smart_contract_audits_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Level 2 Compliance: Law Enforcement Requests

export const insertRoadmapTaskSchema = createInsertSchema(roadmapTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSmartContractAuditSchema = createInsertSchema(smartContractAudits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type RoadmapTask = typeof roadmapTasks.$inferSelect;
export type InsertRoadmapTask = z.infer<typeof insertRoadmapTaskSchema>;

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;

export type SmartContractAudit = typeof smartContractAudits.$inferSelect;
export type InsertSmartContractAudit = z.infer<typeof insertSmartContractAuditSchema>;

// Folder 13: Regulatory Position Papers
export const regulatoryDocuments = pgTable(
  "regulatory_documents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    documentType: varchar("document_type").notNull(), // position_paper, legal_analysis, risk_assessment, audit_response
    title: varchar("title").notNull(),
    description: text("description"),
    content: text("content"),
    targetRegulator: varchar("target_regulator"), // SEC, FTC, GDPR_DPA, State_AG
    complianceFramework: varchar("compliance_framework"), // gdpr, ccpa, soc2, iso27701
    legalArguments: text("legal_arguments").array(),
    technicalControls: text("technical_controls").array(),
    status: varchar("status").default("draft"), // draft, under_review, approved, submitted
    version: varchar("version").default("1.0"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    lastUsedAt: timestamp("last_used_at"),
    createdBy: varchar("created_by"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulatory_docs_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// PII Leak Scanner Results

// Folder 16: Implementation Milestones
export const implementationMilestones = pgTable(
  "implementation_milestones",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    phase: varchar("phase").notNull(), // month_4, month_5, month_6, post_launch
    category: varchar("category").notNull(), // operational_readiness, external_validation, executive_signoff
    title: varchar("title").notNull(),
    description: text("description"),
    deliverables: text("deliverables").array(),
    acceptanceCriteria: text("acceptance_criteria").array(),
    status: varchar("status").default("not_started"), // not_started, in_progress, blocked, completed, verified
    percentComplete: integer("percent_complete").default(0),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    assignedTo: varchar("assigned_to"),
    blockers: text("blockers"),
    evidence: text("evidence").array(),
    verifiedBy: varchar("verified_by"),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("implementation_milestones_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertRegulatoryDocumentSchema = createInsertSchema(regulatoryDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertImplementationMilestoneSchema = createInsertSchema(
  implementationMilestones,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type RegulatoryDocument = typeof regulatoryDocuments.$inferSelect;
export type InsertRegulatoryDocument = z.infer<typeof insertRegulatoryDocumentSchema>;

export type ImplementationMilestone = typeof implementationMilestones.$inferSelect;
export type InsertImplementationMilestone = z.infer<typeof insertImplementationMilestoneSchema>;

// Destruction Certificate schemas and types

// Implementation Playbook - Interactive Scenarios

export const playbookScenarios = pgTable(
  "playbook_scenarios",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    name: varchar("name").notNull(),
    description: text("description").notNull(),
    companyType: varchar("company_type").notNull(), // DeFi, CEX, NFT, etc.
    userCount: integer("user_count"),
    durationMonths: integer("duration_months").default(12),
    targetMarkets: text("target_markets").array(),
    currentChallenges: text("current_challenges").array(),
    status: playbookStatusEnum("status").default("not_started"),
    progressPercent: integer("progress_percent").default(0),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("playbook_scenarios_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const playbookPhases = pgTable(
  "playbook_phases",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for hard-fail isolation
    scenarioId: varchar("scenario_id")
      .references(() => playbookScenarios.id)
      .notNull(),
    name: varchar("name").notNull(),
    codename: varchar("codename"), // e.g., "Horizon", "Vault", "Glass"
    description: text("description").notNull(),
    focus: varchar("focus"), // e.g., "Governance, Risk, Discovery"
    monthStart: integer("month_start").notNull(),
    monthEnd: integer("month_end").notNull(),
    orderIndex: integer("order_index").notNull(),
    status: playbookStatusEnum("status").default("not_started"),
    progressPercent: integer("progress_percent").default(0),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("playbook_phases_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const playbookMilestones = pgTable(
  "playbook_milestones",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for hard-fail isolation
    phaseId: varchar("phase_id")
      .references(() => playbookPhases.id)
      .notNull(),
    name: varchar("name").notNull(),
    description: text("description").notNull(),
    expectedOutcome: text("expected_outcome"),
    linkedFeature: varchar("linked_feature"), // e.g., "regulatory-intelligence", "privacy-linter"
    orderIndex: integer("order_index").notNull(),
    status: playbookStatusEnum("status").default("not_started"),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("playbook_milestones_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const playbookActionItems = pgTable(
  "playbook_action_items",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for hard-fail isolation
    milestoneId: varchar("milestone_id")
      .references(() => playbookMilestones.id)
      .notNull(),
    title: varchar("title").notNull(),
    description: text("description"),
    instructions: text("instructions"), // Step-by-step guidance
    priority: actionItemPriorityEnum("priority").default("medium"),
    estimatedHours: integer("estimated_hours"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    dueDate: timestamp("due_date"),
    orderIndex: integer("order_index").notNull(),
    status: playbookStatusEnum("status").default("not_started"),
    blockedReason: text("blocked_reason"),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by").references(() => users.id),
    evidence: text("evidence"), // Proof of completion for audit
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("playbook_action_items_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Change Management Audit Log for Playbook

// Change Management Audit Log for Playbook
export const playbookChangeLogs = pgTable(
  "playbook_change_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for hard-fail isolation
    entityType: varchar("entity_type").notNull(), // scenario, phase, milestone, action_item
    entityId: varchar("entity_id").notNull(),
    action: varchar("action").notNull(), // created, updated, status_changed, assigned, completed
    previousValue: jsonb("previous_value"),
    newValue: jsonb("new_value"),
    changedBy: varchar("changed_by").references(() => users.id),
    changeReason: text("change_reason"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("playbook_changelog_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// ============================================
// PRIVACY LIFECYCLE ORCHESTRATOR TABLES
// ============================================

// Organization Profile - Central entity that feeds all other components

// Insert schemas
export const insertPlaybookScenarioSchema = createInsertSchema(playbookScenarios).omit({
  id: true,
  progressPercent: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlaybookPhaseSchema = createInsertSchema(playbookPhases).omit({
  id: true,
  progressPercent: true,
  createdAt: true,
});

export const insertPlaybookMilestoneSchema = createInsertSchema(playbookMilestones).omit({
  id: true,
  completedAt: true,
  createdAt: true,
});

export const insertPlaybookActionItemSchema = createInsertSchema(playbookActionItems).omit({
  id: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlaybookChangeLogSchema = createInsertSchema(playbookChangeLogs).omit({
  id: true,
  createdAt: true,
});

// Privacy Lifecycle Orchestrator Insert Schemas

// Types
export type PlaybookScenario = typeof playbookScenarios.$inferSelect;
export type InsertPlaybookScenario = z.infer<typeof insertPlaybookScenarioSchema>;
export type PlaybookPhase = typeof playbookPhases.$inferSelect;
export type InsertPlaybookPhase = z.infer<typeof insertPlaybookPhaseSchema>;
export type PlaybookMilestone = typeof playbookMilestones.$inferSelect;
export type InsertPlaybookMilestone = z.infer<typeof insertPlaybookMilestoneSchema>;
export type PlaybookActionItem = typeof playbookActionItems.$inferSelect;
export type InsertPlaybookActionItem = z.infer<typeof insertPlaybookActionItemSchema>;
export type PlaybookChangeLog = typeof playbookChangeLogs.$inferSelect;
export type InsertPlaybookChangeLog = z.infer<typeof insertPlaybookChangeLogSchema>;

// Privacy Lifecycle Orchestrator Types

export const vendorRegistry = pgTable(
  "vendor_registry",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description"),
    vendorType: varchar("vendor_type").notNull(), // processor, sub_processor, controller, joint_controller
    category: varchar("category"), // data_processor, cloud_provider, marketing, analytics, payment, other

    // Contact Information
    contactName: varchar("contact_name"),
    contactEmail: varchar("contact_email"),
    contactPhone: varchar("contact_phone"),
    website: varchar("website"),

    // Location & Transfers
    headquartersCountry: varchar("headquarters_country").notNull(),
    dataProcessingLocations: text("data_processing_locations").array(),
    transferMechanism: varchar("transfer_mechanism"), // scc, bcr, adequacy, derogation

    // Risk Assessment
    riskLevel: vendorRiskLevelEnum("risk_level").default("medium"),
    riskScore: integer("risk_score"), // 1-100
    lastRiskAssessmentAt: timestamp("last_risk_assessment_at"),
    nextReviewDate: timestamp("next_review_date"),

    // Status
    status: vendorStatusEnum("status").default("pending_review"),
    onboardedAt: timestamp("onboarded_at"),
    terminatedAt: timestamp("terminated_at"),
    terminationReason: text("termination_reason"),

    // Data Processing Details
    dataTypesProcessed: text("data_types_processed").array(), // PII, financial, health, biometric
    processingPurposes: text("processing_purposes").array(),
    dataVolume: varchar("data_volume"), // low, medium, high
    retentionPeriod: varchar("retention_period"),

    // Compliance & Certifications
    certifications: text("certifications").array(), // ISO 27001, SOC 2, ISO 27701
    lastAuditDate: timestamp("last_audit_date"),
    auditReport: varchar("audit_report"), // Link to report
    certificationExpiryDate: timestamp("certification_expiry_date"), // Earliest cert expiry for alerting

    // Sub-processor tracking
    isSubProcessor: boolean("is_sub_processor").default(false),
    parentVendorId: varchar("parent_vendor_id").references((): any => vendorRegistry.id),

    // Contract Management (HIGH PRIORITY FIX)
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    contractRenewalDate: timestamp("contract_renewal_date"),
    contractNoticePeriodDays: integer("contract_notice_period_days"), // e.g., 90 days before renewal
    autoRenew: boolean("auto_renew").default(false),
    contractValue: numeric("contract_value"), // Annual contract value
    contractDocumentPath: varchar("contract_document_path"),

    // SLA Tracking (HIGH PRIORITY FIX)
    slaResponseTimeHours: integer("sla_response_time_hours"),
    slaResolutionTimeHours: integer("sla_resolution_time_hours"),
    slaUptimePercentage: numeric("sla_uptime_percentage"), // e.g., 99.9
    lastSlaViolationDate: timestamp("last_sla_violation_date"),

    // Questionnaire Tracking (HIGH PRIORITY FIX)
    questionnaireStatus: varchar("questionnaire_status"), // not_sent, sent, in_progress, completed, overdue
    questionnaireLastSentDate: timestamp("questionnaire_last_sent_date"),
    questionnaireLastCompletedDate: timestamp("questionnaire_last_completed_date"),
    questionnaireScore: integer("questionnaire_score"), // 0-100

    // Assessment Tracking (cached aggregates for performance)
    assessmentCount: integer("assessment_count").default(0),
    lastAssessmentScore: integer("last_assessment_score"),
    lastAssessmentDate: timestamp("last_assessment_date"),
    nextAssessmentDate: timestamp("next_assessment_date"),
    averageAssessmentScore: integer("average_assessment_score"),

    // Document Management
    documentsCount: integer("documents_count").default(0),
    lastDocumentUploadDate: timestamp("last_document_upload_date"),

    // Compliance Monitoring (HIGH PRIORITY FIX)
    lastComplianceCheckDate: timestamp("last_compliance_check_date"),
    complianceStatus: varchar("compliance_status"), // compliant, at_risk, non_compliant

    // Incident Tracking (HIGH PRIORITY FIX)
    incidentCount: integer("incident_count").default(0),
    lastIncidentDate: timestamp("last_incident_date"),
    lastIncidentSeverity: varchar("last_incident_severity"), // low, medium, high, critical

    // Notes & History
    notes: text("notes"),
    internalNotes: text("internal_notes"), // Private notes for internal team

    // Ownership
    ownerId: varchar("owner_id").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("vendor_registry_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("vendor_registry_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    categoryIdx: index("vendor_registry_category_idx").on(table.category),
    contractRenewalIdx: index("vendor_registry_contract_renewal_idx").on(table.contractRenewalDate),
    questionnaireStatusIdx: index("vendor_registry_questionnaire_status_idx").on(
      table.questionnaireStatus,
    ),
    complianceStatusIdx: index("vendor_registry_compliance_status_idx").on(table.complianceStatus),
    subProcessorIdx: index("vendor_registry_sub_processor_idx").on(table.isSubProcessor),
    nextAssessmentIdx: index("vendor_registry_next_assessment_idx").on(table.nextAssessmentDate),
    // HIGH PRIORITY FIX: Prevent duplicate vendor entries
    // Unique on (name, headquartersCountry) to allow for regional variations
    uniqueVendorNameCountry: uniqueIndex("idx_vendor_registry_unique").on(
      table.name,
      table.headquartersCountry,
    ),
  }),
);

// Data Processing Agreements (DPAs)

// Data Processing Agreements (DPAs)
export const dataProcessingAgreements = pgTable(
  "data_processing_agreements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    vendorId: varchar("vendor_id")
      .references(() => vendorRegistry.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #4: Cascade delete when vendor removed

    // Agreement Details
    agreementType: varchar("agreement_type").notNull(), // dpa, scc, bcr, joint_controller
    version: varchar("version").notNull(),
    status: dpaStatusEnum("status").default("not_started"),

    // Key Terms
    processingInstructions: text("processing_instructions"),
    securityMeasures: text("security_measures").array(),
    subProcessorRights: varchar("sub_processor_rights"), // prior_written, general_authorization, prohibited
    auditRights: boolean("audit_rights").default(true),
    breachNotificationHours: integer("breach_notification_hours").default(72),

    // Document Management
    documentPath: varchar("document_path"),
    signedBy: varchar("signed_by"),
    signedAt: timestamp("signed_at"),
    effectiveDate: timestamp("effective_date"),
    expiryDate: timestamp("expiry_date"),

    // Review
    lastReviewedAt: timestamp("last_reviewed_at"),
    lastReviewedBy: varchar("last_reviewed_by").references(() => users.id),
    nextReviewDate: timestamp("next_review_date"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dpa_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("dpa_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("dpa_status_idx").on(table.status),
    expiryDateIdx: index("dpa_expiry_date_idx").on(table.expiryDate), // Critical for DPA expiry monitoring
    statusExpiryIdx: index("dpa_status_expiry_idx").on(table.status, table.expiryDate), // Composite for expiry queries
  }),
);

// Records of Processing Activities (RoPA) - GDPR Article 30

// Records of Processing Activities (RoPA) - GDPR Article 30
export const ropaRecords = pgTable(
  "ropa_records",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Basic Information
    processingActivityName: varchar("processing_activity_name").notNull(),
    description: text("description").notNull(),
    department: varchar("department").notNull(),

    // Controller/Processor Information
    role: varchar("role").notNull(), // controller, processor, joint_controller
    controllerName: varchar("controller_name"),
    controllerContact: varchar("controller_contact"),
    dpoContact: varchar("dpo_contact"),
    representativeContact: varchar("representative_contact"), // EU/UK representative

    // Processing Details
    categoriesOfDataSubjects: text("categories_of_data_subjects").array().notNull(), // employees, customers, prospects
    categoriesOfPersonalData: text("categories_of_personal_data").array().notNull(), // name, email, wallet_address
    specialCategoryData: boolean("special_category_data").default(false),
    specialCategoryTypes: text("special_category_types").array(), // health, biometric, political

    // Legal Basis
    legalBasis: varchar("legal_basis").notNull(), // consent, contract, legal_obligation, vital_interests, public_task, legitimate_interests
    legalBasisDescription: text("legal_basis_description"),
    legitimateInterestAssessment: text("legitimate_interest_assessment"), // Required if LI is legal basis

    // Purpose
    processingPurposes: text("processing_purposes").array().notNull(),

    // Recipients & Transfers
    categoriesOfRecipients: text("categories_of_recipients").array(),
    thirdCountryTransfers: boolean("third_country_transfers").default(false),
    transferCountries: text("transfer_countries").array(),
    transferSafeguards: text("transfer_safeguards"), // scc, bcr, adequacy_decision

    // Retention & Security
    retentionPeriod: varchar("retention_period").notNull(),
    retentionJustification: text("retention_justification"),
    technicalMeasures: text("technical_measures").array(), // encryption, pseudonymization, access_control
    organizationalMeasures: text("organizational_measures").array(), // training, policies, audits

    // Status & Review
    status: varchar("status").default("active"), // active, archived, under_review
    riskLevel: varchar("risk_level"), // low, medium, high
    dpiaRequired: boolean("dpia_required").default(false),

    // MEDIUM FIX #4: ROPA-DPIA Linking - Proper foreign key relationship
    dpiaId: varchar("dpia_id").references(() => dataProtectionImpactAssessments.id),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    lastReviewedAt: timestamp("last_reviewed_at"),
    lastReviewedBy: varchar("last_reviewed_by").references(() => users.id),
    nextReviewDate: timestamp("next_review_date"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ropa_records_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // CRITICAL: Multi-tenant isolation
    statusIdx: index("ropa_records_status_idx").on(table.status),
    riskLevelIdx: index("ropa_records_risk_level_idx").on(table.riskLevel),
    dpiaRequiredIdx: index("ropa_records_dpia_required_idx").on(table.dpiaRequired),
    statusRiskIdx: index("ropa_records_status_risk_idx").on(table.status, table.riskLevel),
    orgStatusIdx: index("ropa_records_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for tenant+status queries
    jurisdictionIdx: index("ropa_records_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("ropa_records_region_idx").on(table.sovereignRegion),
  }),
);

// Transfer Impact Assessment (TIA) - For cross-border data transfers

// Transfer Impact Assessment (TIA) - For cross-border data transfers
export const transferImpactAssessments = pgTable(
  "transfer_impact_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Transfer Details
    transferName: varchar("transfer_name").notNull(),
    description: text("description").notNull(),
    dataExporter: varchar("data_exporter").notNull(),
    dataImporter: varchar("data_importer").notNull(),
    importerCountry: varchar("importer_country").notNull(),

    // Data Being Transferred
    dataTypes: text("data_types").array().notNull(),
    dataVolume: varchar("data_volume"),
    transferFrequency: varchar("transfer_frequency"), // one_time, daily, continuous
    transferMethod: varchar("transfer_method"), // api, sftp, manual, encrypted_email

    // Legal Framework Analysis
    transferMechanism: varchar("transfer_mechanism").notNull(), // scc, bcr, adequacy, derogation
    adequacyDecision: boolean("adequacy_decision").default(false),
    sccType: varchar("scc_type"), // controller_to_controller, controller_to_processor
    supplementaryMeasures: text("supplementary_measures").array(),

    // Third Country Assessment
    importerCountryLaws: text("importer_country_laws"), // Assessment of local laws
    governmentAccessRisk: varchar("government_access_risk"), // low, medium, high
    judicialRemediesAvailable: boolean("judicial_remedies_available"),

    // Risk Assessment
    overallRisk: varchar("overall_risk").notNull(), // low, medium, high, unacceptable
    riskMitigations: text("risk_mitigations").array(),
    residualRisk: varchar("residual_risk"),

    // Decision
    transferApproved: boolean("transfer_approved"),
    status: tiaStatusEnum("status").default("draft"), // draft, in_review, pending_approval, approved, approved_with_conditions, rejected, archived
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    approverRoleSnapshot: varchar("approver_role_snapshot"),
    conditions: text("conditions"), // Any conditions on approval

    // Approval lock & immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    previousVersionId: varchar("previous_version_id"),
    materialChangeTriggeredBy: varchar("material_change_triggered_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),
    hashAnchorTxId: varchar("hash_anchor_tx_id"),
    hashAnchorAt: timestamp("hash_anchor_at"),
    version: integer("version").default(1),
    createdBy: varchar("created_by").references(() => users.id),

    // Review
    reviewFrequency: varchar("review_frequency").default("annually"),
    lastReviewedAt: timestamp("last_reviewed_at"),
    nextReviewDate: timestamp("next_review_date"),

    // Linked Records
    vendorId: varchar("vendor_id").references(() => vendorRegistry.id),
    ropaId: varchar("ropa_id").references(() => ropaRecords.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("transfer_impact_assessments_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgRiskIdx: index("transfer_impact_assessments_org_risk_idx")
      .on(table.orgProfileId, table.overallRisk)
      .where(sql`org_profile_id IS NOT NULL`), // Composite
    importerCountryIdx: index("transfer_impact_assessments_importer_country_idx").on(
      table.importerCountry,
    ),
    transferMechanismIdx: index("transfer_impact_assessments_transfer_mechanism_idx").on(
      table.transferMechanism,
    ),
  }),
);

// Privacy Risk Register - Centralized risk tracking

// Privacy Risk Register - Centralized risk tracking

export const privacyRiskRegister = pgTable(
  "privacy_risk_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Risk Identification
    riskId: varchar("risk_id").notNull().unique(), // PR-001, PR-002
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    category: riskCategoryEnum("category").notNull(),

    // Risk Source
    sourceType: varchar("source_type"), // pia, dpia, audit, incident, vendor, external
    sourceId: varchar("source_id"), // Link to source record
    affectedProcessingActivities: text("affected_processing_activities").array(),
    affectedDataTypes: text("affected_data_types").array(),

    // Risk Assessment (Likelihood x Impact)
    likelihoodScore: integer("likelihood_score").notNull(), // 1-5
    impactScore: integer("impact_score").notNull(), // 1-5
    inherentRiskScore: integer("inherent_risk_score"), // Calculated: likelihood x impact
    inherentRiskLevel: varchar("inherent_risk_level"), // low, medium, high, critical

    // Risk Treatment
    treatmentStrategy: varchar("treatment_strategy"), // accept, mitigate, transfer, avoid
    mitigationPlan: text("mitigation_plan"),
    mitigationControls: text("mitigation_controls").array(),
    mitigationDeadline: timestamp("mitigation_deadline"),
    mitigationProgress: integer("mitigation_progress").default(0), // 0-100

    // Residual Risk
    residualLikelihood: integer("residual_likelihood"),
    residualImpact: integer("residual_impact"),
    residualRiskScore: integer("residual_risk_score"),
    residualRiskLevel: varchar("residual_risk_level"),

    // Status & Ownership
    status: riskStatusEnum("status").default("identified"),
    ownerId: varchar("owner_id").references(() => users.id),
    reviewerId: varchar("reviewer_id").references(() => users.id),

    // Review Cycle
    lastReviewedAt: timestamp("last_reviewed_at"),
    nextReviewDate: timestamp("next_review_date"),

    // Linked Controls
    linkedControlIds: text("linked_control_ids").array(), // Links to privacyControls

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_risk_register_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("privacy_risk_register_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("privacy_risk_register_status_idx").on(table.status),
  }),
);

// Insert Schemas for new tables

// ============================================================================
// Sprint 2.2: Service Layer Tables (Migrated from stubs)
// ============================================================================

// Evidence Library - Document and evidence management
// Note: Uses existing evidenceStatusEnum from line 7251

export const evidenceLibrary = pgTable(
  "evidence_library",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ownerId: varchar("owner_id").references(() => users.id, { onDelete: "set null" }),
    expirationDate: timestamp("expiration_date"),
    status: evidenceStatusEnum("status").default("active"),
    controlId: integer("control_id"),
    frameworkId: text("framework_id"),
    fileUrl: text("file_url"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_evidence_library_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    ownerIdIdx: index("idx_evidence_library_owner_id").on(table.ownerId),
    statusIdx: index("idx_evidence_library_status").on(table.status),
    expirationIdx: index("idx_evidence_library_expiration").on(table.expirationDate),
  }),
);

export const insertEvidenceLibrarySchema = createInsertSchema(evidenceLibrary).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEvidenceLibrary = z.infer<typeof insertEvidenceLibrarySchema>;
export type EvidenceLibrary = typeof evidenceLibrary.$inferSelect;

// Dataset Tracking - Track arbitrary datasets with expiration dates for proactive notifications

// Dataset Tracking - Track arbitrary datasets with expiration dates for proactive notifications
export const datasetTracking = pgTable(
  "dataset_tracking",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    datasetId: varchar("dataset_id", { length: 255 }).notNull(),
    datasetName: text("dataset_name").notNull(),
    datasetType: text("dataset_type"), // e.g., "certification", "evidence", "document", "license"
    ownerEmail: varchar("owner_email", { length: 255 }).notNull(),
    ownerName: text("owner_name"),
    orgProfileId: varchar("org_profile_id"),
    expirationDate: timestamp("expiration_date").notNull(),
    notificationSentAt: timestamp("notification_sent_at"),
    status: varchar("status", { length: 50 }).default("active"), // "active", "expired", "renewed", "archived"
    metadata: jsonb("metadata").$type<Record<string, any>>(), // Additional flexible data
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    datasetIdIdx: index("idx_dataset_tracking_dataset_id").on(table.datasetId),
    ownerEmailIdx: index("idx_dataset_tracking_owner_email").on(table.ownerEmail),
    orgProfileIdIdx: index("idx_dataset_tracking_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    expirationDateIdx: index("idx_dataset_tracking_expiration_date").on(table.expirationDate),
    statusIdx: index("idx_dataset_tracking_status").on(table.status),
  }),
);

export const insertDatasetTrackingSchema = createInsertSchema(datasetTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDatasetTracking = z.infer<typeof insertDatasetTrackingSchema>;
export type DatasetTracking = typeof datasetTracking.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// CONTROL MAPPING VALIDATION SYSTEM
// ═══════════════════════════════════════════════════════════════════════════

// Framework Versions - Track official framework versions and updates

// ═══════════════════════════════════════════════════════════════════════════
// CONTROL MAPPING VALIDATION SYSTEM
// ═══════════════════════════════════════════════════════════════════════════

// Framework Versions - Track official framework versions and updates
export const frameworkVersions = pgTable(
  "framework_versions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    frameworkCode: varchar("framework_code", { length: 100 }).notNull(), // e.g., "ISO27001", "SOC2", "MiCA"
    frameworkName: text("framework_name").notNull(),
    version: varchar("version", { length: 50 }).notNull(), // e.g., "2022", "2024", "1.0"
    releaseDate: date("release_date").notNull(),
    isLicensed: boolean("is_licensed").default(false), // Requires paid license?
    licenseStatus: varchar("license_status", { length: 50 }).default("unlicensed"), // "licensed", "unlicensed", "public_domain"
    licenseExpiryDate: date("license_expiry_date"),
    isCurrent: boolean("is_current").default(true), // Is this the current active version?
    isSupported: boolean("is_supported").default(true), // Is this version still supported?
    controlCount: integer("control_count"), // Number of controls in this version
    officialSource: text("official_source"), // URL to official documentation
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    frameworkCodeIdx: index("idx_framework_versions_code").on(table.frameworkCode),
    isCurrentIdx: index("idx_framework_versions_is_current").on(table.isCurrent),
    licenseStatusIdx: index("idx_framework_versions_license_status").on(table.licenseStatus),
    frameworkVersionUnique: unique("framework_version_unique").on(
      table.frameworkCode,
      table.version,
    ),
  }),
);

export const insertFrameworkVersionSchema = createInsertSchema(frameworkVersions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFrameworkVersion = z.infer<typeof insertFrameworkVersionSchema>;
export type FrameworkVersion = typeof frameworkVersions.$inferSelect;

// Control Mappings - Store all control mappings with AI-generated data

// Control Mappings - Store all control mappings with AI-generated data

export const controlMappings = pgTable(
  "control_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id), // Customer who owns this mapping
    importBatchId: varchar("import_batch_id", { length: 255 }), // Reference to CSV import batch

    // Source control (customer's legacy control)
    sourceControlName: text("source_control_name").notNull(),
    sourceControlDescription: text("source_control_description").notNull(),
    sourceControlObjective: text("source_control_objective"),

    // Target framework mapping
    targetFramework: varchar("target_framework", { length: 100 }).notNull(), // e.g., "SOC2", "ISO27001"
    targetFrameworkVersion: varchar("target_framework_version", { length: 50 }), // e.g., "2022", "2024"
    targetControlId: varchar("target_control_id", { length: 255 }).notNull(), // e.g., "CC6.1", "A.8.1"
    targetControlName: text("target_control_name").notNull(),
    targetControlDescription: text("target_control_description"),

    // AI-generated analysis
    confidenceScore: integer("confidence_score").notNull(), // 0-100
    coverageLevel: varchar("coverage_level", { length: 50 }).notNull(), // "full", "partial", "related"
    aiReasoning: text("ai_reasoning").notNull(), // Why this mapping was suggested
    detectedIndustry: varchar("detected_industry", { length: 100 }), // "blockchain", "healthcare", etc.
    gapAnalysis: text("gap_analysis"), // What's missing or misaligned

    // Validation status
    status: controlMappingStatusEnum("status").default("pending_review"),
    requiresReview: boolean("requires_review").default(false), // Based on confidence threshold

    // Metadata
    metadata: jsonb("metadata").$type<Record<string, any>>(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_control_mappings_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    importBatchIdIdx: index("idx_control_mappings_import_batch_id").on(table.importBatchId),
    targetFrameworkIdx: index("idx_control_mappings_target_framework").on(table.targetFramework),
    statusIdx: index("idx_control_mappings_status").on(table.status),
    confidenceScoreIdx: index("idx_control_mappings_confidence_score").on(table.confidenceScore),
    requiresReviewIdx: index("idx_control_mappings_requires_review").on(table.requiresReview),
  }),
);

export const insertControlMappingSchema = createInsertSchema(controlMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertControlMapping = z.infer<typeof insertControlMappingSchema>;
export type ControlMapping = typeof controlMappings.$inferSelect;

// Expert Credentials - Track expert qualifications

// Expert Credentials - Track expert qualifications
export const expertCredentials = pgTable(
  "expert_credentials",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: integer("user_id").notNull(), // Reference to users table
    credentialType: varchar("credential_type", { length: 100 }).notNull(), // "CISSP", "CISA", "CISM", "ISO27001_LA", etc.
    credentialNumber: varchar("credential_number", { length: 255 }),
    issuingOrganization: varchar("issuing_organization", { length: 255 }).notNull(), // "(ISC)²", "ISACA", etc.
    issueDate: date("issue_date").notNull(),
    expiryDate: date("expiry_date"),
    isActive: boolean("is_active").default(true),
    verificationStatus: varchar("verification_status", { length: 50 }).default("unverified"), // "verified", "unverified", "expired"
    verificationDate: timestamp("verification_date"),
    expertiseAreas: jsonb("expertise_areas").$type<string[]>(), // ["ISO27001", "SOC2", "GDPR"]
    yearsOfExperience: integer("years_of_experience"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userIdIdx: index("idx_expert_credentials_user_id").on(table.userId),
    credentialTypeIdx: index("idx_expert_credentials_type").on(table.credentialType),
    isActiveIdx: index("idx_expert_credentials_is_active").on(table.isActive),
    verificationStatusIdx: index("idx_expert_credentials_verification_status").on(
      table.verificationStatus,
    ),
  }),
);

export const insertExpertCredentialSchema = createInsertSchema(expertCredentials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertExpertCredential = z.infer<typeof insertExpertCredentialSchema>;
export type ExpertCredential = typeof expertCredentials.$inferSelect;

// Control Mapping Reviews - Expert review workflow

// Control Mapping Reviews - Expert review workflow

export const controlMappingReviews = pgTable(
  "control_mapping_reviews",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    mappingId: varchar("mapping_id", { length: 255 }).notNull(), // FK to control_mappings
    reviewerId: integer("reviewer_id").notNull(), // FK to users (expert reviewer)
    reviewerCredentialId: varchar("reviewer_credential_id", { length: 255 }), // FK to expert_credentials

    // Review decision
    decision: controlMappingReviewDecisionEnum("decision").notNull(),
    reviewNotes: text("review_notes").notNull(),
    confidenceAssessment: integer("confidence_assessment"), // Reviewer's own confidence score (0-100)

    // Suggested corrections
    suggestedTargetFramework: varchar("suggested_target_framework", { length: 100 }),
    suggestedTargetControlId: varchar("suggested_target_control_id", { length: 255 }),
    suggestedCoverageLevel: varchar("suggested_coverage_level", { length: 50 }),
    correctionReasoning: text("correction_reasoning"),

    // Consensus tracking (for multi-reviewer approval)
    isConsensusReview: boolean("is_consensus_review").default(false),
    consensusGroupId: varchar("consensus_group_id", { length: 255 }), // Group multiple reviews together

    // Metadata
    reviewDurationSeconds: integer("review_duration_seconds"),
    reviewedAt: timestamp("reviewed_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    mappingIdIdx: index("idx_control_mapping_reviews_mapping_id").on(table.mappingId),
    reviewerIdIdx: index("idx_control_mapping_reviews_reviewer_id").on(table.reviewerId),
    decisionIdx: index("idx_control_mapping_reviews_decision").on(table.decision),
    consensusGroupIdIdx: index("idx_control_mapping_reviews_consensus_group_id").on(
      table.consensusGroupId,
    ),
  }),
);

export const insertControlMappingReviewSchema = createInsertSchema(controlMappingReviews).omit({
  id: true,
  createdAt: true,
});
export type InsertControlMappingReview = z.infer<typeof insertControlMappingReviewSchema>;
export type ControlMappingReview = typeof controlMappingReviews.$inferSelect;

// Control Mapping Audit Log - Full audit trail

// Control Mapping Audit Log - Full audit trail

export const controlMappingAuditLog = pgTable(
  "control_mapping_audit_log",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    mappingId: varchar("mapping_id", { length: 255 }).notNull(),
    action: controlMappingAuditActionEnum("action").notNull(),
    performedBy: integer("performed_by").notNull(), // User ID or system user
    performedByType: varchar("performed_by_type", { length: 50 }).default("user"), // "user", "system", "ai"

    // Change tracking
    previousStatus: varchar("previous_status", { length: 50 }),
    newStatus: varchar("new_status", { length: 50 }),
    changeDetails: jsonb("change_details").$type<Record<string, any>>(), // What changed

    // Context
    reason: text("reason"),
    ipAddress: varchar("ip_address", { length: 50 }),
    userAgent: text("user_agent"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    mappingIdIdx: index("idx_control_mapping_audit_log_mapping_id").on(table.mappingId),
    actionIdx: index("idx_control_mapping_audit_log_action").on(table.action),
    performedByIdx: index("idx_control_mapping_audit_log_performed_by").on(table.performedBy),
    createdAtIdx: index("idx_control_mapping_audit_log_created_at").on(table.createdAt),
  }),
);

export const insertControlMappingAuditLogSchema = createInsertSchema(controlMappingAuditLog).omit({
  id: true,
  createdAt: true,
});
export type InsertControlMappingAuditLog = z.infer<typeof insertControlMappingAuditLogSchema>;
export type ControlMappingAuditLog = typeof controlMappingAuditLog.$inferSelect;

// Mapping Validation Configuration - Configurable thresholds and rules

// Mapping Validation Configuration - Configurable thresholds and rules
export const mappingValidationConfig = pgTable(
  "mapping_validation_config",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Null = global default

    // Auto-approval thresholds
    autoApprovalConfidenceThreshold: integer("auto_approval_confidence_threshold").default(85), // Auto-approve if >= this score
    requireReviewConfidenceThreshold: integer("require_review_confidence_threshold").default(85), // Require review if < this score

    // Multi-reviewer requirements
    requireMultipleReviewers: boolean("require_multiple_reviewers").default(false),
    minimumReviewersRequired: integer("minimum_reviewers_required").default(1),
    requireConsensus: boolean("require_consensus").default(false), // All reviewers must agree

    // Critical control requirements
    criticalFrameworks: jsonb("critical_frameworks").$type<string[]>(), // ["SOC2", "ISO27001"] - require stricter review
    criticalControlsRequireExpertReview: boolean("critical_controls_require_expert_review").default(
      true,
    ),

    // Framework version requirements
    requireCurrentVersionsOnly: boolean("require_current_versions_only").default(false),
    warnOnStalenessThresholdDays: integer("warn_on_staleness_threshold_days").default(365), // Warn if framework version is older than X days

    // Expert requirements
    requireCertifiedExperts: boolean("require_certified_experts").default(false),
    acceptedCertifications: jsonb("accepted_certifications").$type<string[]>(), // ["CISSP", "CISA", "CISM"]

    // Metadata
    configName: varchar("config_name", { length: 255 }),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_mapping_validation_config_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    isActiveIdx: index("idx_mapping_validation_config_is_active").on(table.isActive),
  }),
);

export const insertMappingValidationConfigSchema = createInsertSchema(mappingValidationConfig).omit(
  {
    id: true,
    createdAt: true,
    updatedAt: true,
  },
);
export type InsertMappingValidationConfig = z.infer<typeof insertMappingValidationConfigSchema>;
export type MappingValidationConfig = typeof mappingValidationConfig.$inferSelect;

// Compliance Calendar - Compliance deadlines and milestones

// Compliance Calendar - Compliance deadlines and milestones

export const complianceCalendar = pgTable(
  "compliance_calendar",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    dueDate: timestamp("due_date").notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    status: complianceCalendarStatusEnum("status").default("upcoming"),
    assignedTo: integer("assigned_to").references(() => users.id, { onDelete: "set null" }),
    completedDate: timestamp("completed_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_compliance_calendar_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dueDateIdx: index("idx_compliance_calendar_due_date").on(table.dueDate),
    statusIdx: index("idx_compliance_calendar_status").on(table.status),
    assignedToIdx: index("idx_compliance_calendar_assigned_to").on(table.assignedTo),
  }),
);

export const insertComplianceCalendarSchema = createInsertSchema(complianceCalendar).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertComplianceCalendar = z.infer<typeof insertComplianceCalendarSchema>;
export type ComplianceCalendar = typeof complianceCalendar.$inferSelect;

// Comprehensive Programs - Privacy/compliance program management

// Comprehensive Programs - Privacy/compliance program management

export const comprehensivePrograms = pgTable(
  "comprehensive_programs",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    status: programStatusEnum("status").default("draft"),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    ownerId: integer("owner_id").references(() => users.id, { onDelete: "set null" }),
    objectives: text("objectives"),
    progress: integer("progress").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_comprehensive_programs_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("idx_comprehensive_programs_status").on(table.status),
    ownerIdIdx: index("idx_comprehensive_programs_owner_id").on(table.ownerId),
  }),
);

export const insertComprehensiveProgramSchema = createInsertSchema(comprehensivePrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertComprehensiveProgram = z.infer<typeof insertComprehensiveProgramSchema>;
export type ComprehensiveProgram = typeof comprehensivePrograms.$inferSelect;

// Vendor Management - Additional vendor tracking (similar to vendorRegistry but more detailed)

// Vendor Management - Additional vendor tracking (similar to vendorRegistry but more detailed)
export const vendorManagement = pgTable(
  "vendor_management",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    riskScore: integer("risk_score").default(0),
    status: vendorStatusEnum("status").default("active"),
    category: text("category"),
    dataShared: text("data_shared"),
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    annualReviewDate: timestamp("annual_review_date"),
    securityAssessmentScore: integer("security_assessment_score"),
    privacyAssessmentScore: integer("privacy_assessment_score"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_vendor_management_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    riskScoreIdx: index("idx_vendor_management_risk_score").on(table.riskScore),
    statusIdx: index("idx_vendor_management_status").on(table.status),
  }),
);

export const insertVendorManagementSchema = createInsertSchema(vendorManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVendorManagement = z.infer<typeof insertVendorManagementSchema>;
export type VendorManagement = typeof vendorManagement.$inferSelect;

// Policy Workspace - Collaborative policy drafting

// Policy Workspace - Collaborative policy drafting

export const policyWorkspace = pgTable(
  "policy_workspace",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    content: text("content"),
    status: policyWorkspaceStatusEnum("status").default("draft"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ownerId: varchar("owner_id").references(() => users.id, { onDelete: "set null" }),
    version: integer("version").default(1),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_policy_workspace_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("idx_policy_workspace_status").on(table.status),
    ownerIdIdx: index("idx_policy_workspace_owner_id").on(table.ownerId),
  }),
);

export const insertPolicyWorkspaceSchema = createInsertSchema(policyWorkspace).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPolicyWorkspace = z.infer<typeof insertPolicyWorkspaceSchema>;
export type PolicyWorkspace = typeof policyWorkspace.$inferSelect;

// Vendors - Simplified vendor tracking

// Vendors - Simplified vendor tracking
export const vendors = pgTable(
  "vendors",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    category: text("category"),
    riskLevel: vendorRiskLevelEnum("risk_level").default("medium"),
    status: vendorStatusEnum("status").default("active"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    contactPerson: text("contact_person"),
    contactEmail: text("contact_email"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_vendors_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    riskLevelIdx: index("idx_vendors_risk_level").on(table.riskLevel),
    statusIdx: index("idx_vendors_status").on(table.status),
  }),
);

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

// ============================================================================
// SAML Federation - Enterprise SSO Authentication
// ============================================================================

// ============================================================================
// SAML Federation - Enterprise SSO Authentication
// ============================================================================

export const samlConnections = pgTable(
  "saml_connections",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    enabled: boolean("enabled").default(true).notNull(),
    idpType: idpTypeEnum("idp_type").notNull(),
    idpEntityId: text("idp_entity_id").notNull(),
    idpSsoUrl: text("idp_sso_url").notNull(),
    idpCertificate: text("idp_certificate").notNull(),
    idpLogoutUrl: text("idp_logout_url"),
    spEntityId: text("sp_entity_id").notNull(),
    spAcsUrl: text("sp_acs_url").notNull(),
    spMetadataUrl: text("sp_metadata_url").notNull(),
    attributeMapping: jsonb("attribute_mapping")
      .$type<{
        email: string;
        firstName?: string;
        lastName?: string;
        groups?: string;
      }>()
      .notNull(),
    jitProvisioningEnabled: boolean("jit_provisioning_enabled").default(true).notNull(),
    defaultRole: varchar("default_role", { length: 50 }),
    allowedDomains: jsonb("allowed_domains").$type<string[]>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgIdIdx: index("idx_saml_connections_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    enabledIdx: index("idx_saml_connections_enabled").on(table.enabled),
  }),
);

export const insertSamlConnectionSchema = createInsertSchema(samlConnections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSamlConnection = z.infer<typeof insertSamlConnectionSchema>;
export type SamlConnection = typeof samlConnections.$inferSelect;

// ============================================
// AI Governance & Risk Management
// ============================================

// ============================================================================
// Seed Status Tracking - Lazy-load pattern for database seeds
// ============================================================================

// ============================================================================
// Seed Status Tracking - Lazy-load pattern for database seeds
// ============================================================================

export const seedsStatus = pgTable(
  "seeds_status",
  {
    id: serial("id").primaryKey(),
    seedName: text("seed_name").notNull().unique(),
    batchName: text("batch_name"),
    status: seedStatusEnum("status").default("pending"),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    duration: integer("duration_ms"),
    errorMessage: text("error_message"),
    version: text("version").default("1.0.0"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    seedNameIdx: uniqueIndex("idx_seeds_status_name").on(table.seedName),
    statusIdx: index("idx_seeds_status_status").on(table.status),
  }),
);

export const insertSeedsStatusSchema = createInsertSchema(seedsStatus).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSeedsStatus = z.infer<typeof insertSeedsStatusSchema>;
export type SeedsStatus = typeof seedsStatus.$inferSelect;

// ============================================================================
// PROFESSIONAL SERVICES COMPLIANCE (Traditional Track)
// DEA Controlled Substances, State Licensing, Veterinary-specific features
// ============================================================================

// Enums for Professional Services

// ============================================================================
// PROFESSIONAL SERVICES COMPLIANCE (Traditional Track)
// DEA Controlled Substances, State Licensing, Veterinary-specific features
// ============================================================================

// Enums for Professional Services

// DEA Controlled Substance Containers

// DEA Controlled Substance Containers
export const controlledSubstances = pgTable(
  "controlled_substances",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(), // CRITICAL: Multi-tenant isolation
    drugName: varchar("drug_name").notNull(),
    schedule: controlledSubstanceScheduleEnum("schedule").notNull(),
    ndc: varchar("ndc").notNull(), // National Drug Code
    strength: varchar("strength").notNull(),
    formulation: varchar("formulation").notNull(),
    manufacturer: varchar("manufacturer").notNull(),
    containerId: varchar("container_id").notNull(), // Container tracking ID
    containerType: varchar("container_type").notNull(), // opened, unopened
    quantityReceived: integer("quantity_received").notNull(),
    currentBalance: integer("current_balance").notNull(),
    unit: varchar("unit").notNull(), // mL, tablets, mg
    lotNumber: varchar("lot_number").notNull(),
    expirationDate: timestamp("expiration_date").notNull(),
    receivedDate: timestamp("received_date").notNull(),
    openedDate: timestamp("opened_date"),
    supplierName: varchar("supplier_name").notNull(),
    supplierDEA: varchar("supplier_dea").notNull(),
    invoiceNumber: varchar("invoice_number").notNull(),
    location: varchar("location").notNull(), // Storage location
    status: substanceContainerStatusEnum("status").default("active"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("controlled_substances_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    scheduleIdx: index("controlled_substances_schedule_idx").on(table.schedule),
    statusIdx: index("controlled_substances_status_idx").on(table.status),
    containerIdIdx: index("controlled_substances_container_id_idx").on(table.containerId),
  }),
);

export const insertControlledSubstanceSchema = createInsertSchema(controlledSubstances).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertControlledSubstance = z.infer<typeof insertControlledSubstanceSchema>;
export type ControlledSubstance = typeof controlledSubstances.$inferSelect;

// DEA Usage Logs (Controlled Substance Dispensing)

// DEA Usage Logs (Controlled Substance Dispensing)
export const deaUsageLogs = pgTable(
  "dea_usage_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    substanceId: varchar("substance_id")
      .references(() => controlledSubstances.id)
      .notNull(),
    containerId: varchar("container_id").notNull(),
    timestamp: timestamp("timestamp").notNull().defaultNow(),
    patientName: varchar("patient_name").notNull(),
    ownerName: varchar("owner_name").notNull(),
    amountWithdrawn: integer("amount_withdrawn").notNull(),
    amountUsed: integer("amount_used").notNull(),
    amountWasted: integer("amount_wasted").default(0),
    runningBalance: integer("running_balance").notNull(),
    unit: varchar("unit").notNull(),
    route: varchar("route").notNull(), // IV, IM, SQ, PO
    procedure: varchar("procedure"),
    veterinarian: varchar("veterinarian").notNull(),
    veterinarianDEA: varchar("veterinarian_dea"),
    witness: varchar("witness"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_usage_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    substanceIdIdx: index("dea_usage_logs_substance_id_idx").on(table.substanceId),
    timestampIdx: index("dea_usage_logs_timestamp_idx").on(table.timestamp),
    veterinarianIdx: index("dea_usage_logs_veterinarian_idx").on(table.veterinarian),
  }),
);

export const insertDeaUsageLogSchema = createInsertSchema(deaUsageLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertDeaUsageLog = z.infer<typeof insertDeaUsageLogSchema>;
export type DeaUsageLog = typeof deaUsageLogs.$inferSelect;

// DEA Waste Logs (Controlled Substance Destruction)

// DEA Waste Logs (Controlled Substance Destruction)
export const deaWasteLogs = pgTable(
  "dea_waste_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    substanceId: varchar("substance_id")
      .references(() => controlledSubstances.id)
      .notNull(),
    containerId: varchar("container_id").notNull(),
    timestamp: timestamp("timestamp").notNull().defaultNow(),
    drugName: varchar("drug_name").notNull(),
    schedule: controlledSubstanceScheduleEnum("schedule").notNull(),
    amountWasted: integer("amount_wasted").notNull(),
    unit: varchar("unit").notNull(),
    wasteReason: varchar("waste_reason").notNull(), // partial_dose, expired, damaged, contaminated
    wasteMethod: wasteMethodEnum("waste_method").notNull(),
    relatedPatient: varchar("related_patient"),
    performedBy: varchar("performed_by").notNull(),
    witness: varchar("witness").notNull(), // Required for DEA compliance
    witnessCredential: varchar("witness_credential"),
    disposalLocation: varchar("disposal_location"),
    deaFormNumber: varchar("dea_form_number"), // DEA Form 41 reference
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_waste_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    substanceIdIdx: index("dea_waste_logs_substance_id_idx").on(table.substanceId),
    timestampIdx: index("dea_waste_logs_timestamp_idx").on(table.timestamp),
  }),
);

export const insertDeaWasteLogSchema = createInsertSchema(deaWasteLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertDeaWasteLog = z.infer<typeof insertDeaWasteLogSchema>;
export type DeaWasteLog = typeof deaWasteLogs.$inferSelect;

// DEA Authorized Personnel Registry

// DEA Authorized Personnel Registry
export const deaAuthorizedPersonnel = pgTable(
  "dea_authorized_personnel",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    name: varchar("name").notNull(),
    title: varchar("title").notNull(),
    deaNumber: varchar("dea_number"),
    stateControlledSubstanceLicense: varchar("state_controlled_substance_license"),
    accessLevel: varchar("access_level").notNull(), // full, dispense_only, witness_only
    accessSchedules: text("access_schedules").array(), // Which schedules they can access
    trainingCompleted: boolean("training_completed").default(false),
    trainingExpirationDate: timestamp("training_expiration_date"),
    backgroundCheckDate: timestamp("background_check_date"),
    status: varchar("status").default("active"), // active, suspended, revoked
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_authorized_personnel_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("dea_authorized_personnel_status_idx").on(table.status),
  }),
);

export const insertDeaAuthorizedPersonnelSchema = createInsertSchema(deaAuthorizedPersonnel).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDeaAuthorizedPersonnel = z.infer<typeof insertDeaAuthorizedPersonnelSchema>;
export type DeaAuthorizedPersonnel = typeof deaAuthorizedPersonnel.$inferSelect;

// DEA Reconciliation Records

// DEA Reconciliation Records
export const deaReconciliations = pgTable(
  "dea_reconciliations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    reconciliationDate: timestamp("reconciliation_date").notNull(),
    reconciliationType: varchar("reconciliation_type").notNull(), // daily, weekly, monthly, annual
    substanceId: varchar("substance_id").references(() => controlledSubstances.id),
    containerId: varchar("container_id"),
    expectedBalance: integer("expected_balance").notNull(),
    actualBalance: integer("actual_balance").notNull(),
    discrepancy: integer("discrepancy").notNull(),
    discrepancyExplanation: text("discrepancy_explanation"),
    performedBy: varchar("performed_by").notNull(),
    supervisorSignature: varchar("supervisor_signature"),
    status: varchar("status").default("completed"), // completed, discrepancy_noted, under_investigation
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_reconciliations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dateIdx: index("dea_reconciliations_date_idx").on(table.reconciliationDate),
    statusIdx: index("dea_reconciliations_status_idx").on(table.status),
  }),
);

export const insertDeaReconciliationSchema = createInsertSchema(deaReconciliations).omit({
  id: true,
  createdAt: true,
});
export type InsertDeaReconciliation = z.infer<typeof insertDeaReconciliationSchema>;
export type DeaReconciliation = typeof deaReconciliations.$inferSelect;

// State Professional Licenses

// State Professional Licenses
export const stateLicenses = pgTable(
  "state_licenses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    staffId: varchar("staff_id").notNull(),
    staffName: varchar("staff_name").notNull(),
    licenseType: licenseTypeEnum("license_type").notNull(),
    licenseNumber: varchar("license_number").notNull(),
    issuingState: varchar("issuing_state").notNull(),
    issuingAuthority: varchar("issuing_authority").notNull(),
    issueDate: timestamp("issue_date").notNull(),
    expirationDate: timestamp("expiration_date").notNull(),
    renewalFee: integer("renewal_fee"),
    status: licenseStatusEnum("status").default("active"),
    ceCreditsRequired: integer("ce_credits_required").default(0),
    ceCreditsCompleted: integer("ce_credits_completed").default(0),
    lastRenewalDate: timestamp("last_renewal_date"),
    notes: text("notes"),
    autoRenewal: boolean("auto_renewal").default(false),
    renewalUrl: text("renewal_url"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("state_licenses_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    staffIdIdx: index("state_licenses_staff_id_idx").on(table.staffId),
    statusIdx: index("state_licenses_status_idx").on(table.status),
    expirationDateIdx: index("state_licenses_expiration_date_idx").on(table.expirationDate),
  }),
);

export const insertStateLicenseSchema = createInsertSchema(stateLicenses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertStateLicense = z.infer<typeof insertStateLicenseSchema>;
export type StateLicense = typeof stateLicenses.$inferSelect;

// CE Credits (Continuing Education)

// CE Credits (Continuing Education)
export const ceCredits = pgTable(
  "ce_credits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    staffId: varchar("staff_id").notNull(),
    staffName: varchar("staff_name").notNull(),
    courseName: varchar("course_name").notNull(),
    provider: varchar("provider").notNull(),
    completedDate: timestamp("completed_date").notNull(),
    credits: integer("credits").notNull(),
    category: varchar("category").notNull(), // clinical, management, ethics, pharmacy
    certificateUrl: text("certificate_url"),
    expiresFor: varchar("expires_for"), // License type this applies to
    approved: boolean("approved").default(true),
    verificationNumber: varchar("verification_number"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ce_credits_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    staffIdIdx: index("ce_credits_staff_id_idx").on(table.staffId),
    completedDateIdx: index("ce_credits_completed_date_idx").on(table.completedDate),
  }),
);

export const insertCeCreditSchema = createInsertSchema(ceCredits).omit({
  id: true,
  createdAt: true,
});
export type InsertCeCredit = z.infer<typeof insertCeCreditSchema>;
export type CeCredit = typeof ceCredits.$inferSelect;

// License Renewal Reminders

// License Renewal Reminders
export const licenseRenewalReminders = pgTable(
  "license_renewal_reminders",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    licenseId: varchar("license_id")
      .references(() => stateLicenses.id)
      .notNull(),
    reminderDate: timestamp("reminder_date").notNull(),
    reminderType: varchar("reminder_type").notNull(), // email, in_app, both
    sent: boolean("sent").default(false),
    sentDate: timestamp("sent_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("license_renewal_reminders_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    licenseIdIdx: index("license_renewal_reminders_license_id_idx").on(table.licenseId),
    reminderDateIdx: index("license_renewal_reminders_date_idx").on(table.reminderDate),
  }),
);

export const insertLicenseRenewalReminderSchema = createInsertSchema(licenseRenewalReminders).omit({
  id: true,
  createdAt: true,
});
export type InsertLicenseRenewalReminder = z.infer<typeof insertLicenseRenewalReminderSchema>;
export type LicenseRenewalReminder = typeof licenseRenewalReminders.$inferSelect;

// Professional Services Client Records (Patient Records for Veterinary)

// Professional Services Client Records (Patient Records for Veterinary)
export const professionalServiceClients = pgTable(
  "professional_service_clients",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    clientType: varchar("client_type").notNull(), // patient, owner, client
    name: varchar("name").notNull(),
    species: varchar("species"), // For veterinary: canine, feline, equine, etc.
    breed: varchar("breed"),
    dateOfBirth: timestamp("date_of_birth"),
    microchipId: varchar("microchip_id"),
    ownerName: varchar("owner_name"),
    ownerEmail: varchar("owner_email"),
    ownerPhone: varchar("owner_phone"),
    address: text("address"),
    vcprEstablishedDate: timestamp("vcpr_established_date"), // Veterinary-Client-Patient Relationship
    vcprExpirationDate: timestamp("vcpr_expiration_date"),
    retentionPeriodYears: integer("retention_period_years").default(7),
    retentionExpirationDate: timestamp("retention_expiration_date"),
    consentStatus: varchar("consent_status").default("active"), // active, withdrawn, pending
    lastVisitDate: timestamp("last_visit_date"),
    status: varchar("status").default("active"), // active, inactive, deceased, transferred
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("professional_service_clients_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("professional_service_clients_status_idx").on(table.status),
    vcprExpirationIdx: index("professional_service_clients_vcpr_expiration_idx").on(
      table.vcprExpirationDate,
    ),
  }),
);

export const insertProfessionalServiceClientSchema = createInsertSchema(
  professionalServiceClients,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProfessionalServiceClient = z.infer<typeof insertProfessionalServiceClientSchema>;
export type ProfessionalServiceClient = typeof professionalServiceClients.$inferSelect;

// End-of-Day Compliance Checklists

// End-of-Day Compliance Checklists
export const complianceChecklists = pgTable(
  "compliance_checklists",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    checklistDate: timestamp("checklist_date").notNull(),
    checklistType: varchar("checklist_type").notNull(), // end_of_day, weekly, monthly
    completedTasks: jsonb("completed_tasks")
      .$type<Record<string, boolean>>()
      .default(sql`'{}'::jsonb`),
    totalTasks: integer("total_tasks").notNull(),
    completedCount: integer("completed_count").default(0),
    completedBy: varchar("completed_by"),
    supervisorReview: boolean("supervisor_review").default(false),
    supervisorSignature: varchar("supervisor_signature"),
    notes: text("notes"),
    status: varchar("status").default("pending"), // pending, completed, incomplete
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_checklists_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    checklistDateIdx: index("compliance_checklists_date_idx").on(table.checklistDate),
    statusIdx: index("compliance_checklists_status_idx").on(table.status),
  }),
);

export const insertComplianceChecklistSchema = createInsertSchema(complianceChecklists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertComplianceChecklist = z.infer<typeof insertComplianceChecklistSchema>;
export type ComplianceChecklist = typeof complianceChecklists.$inferSelect;

// ============================================================================
// DEA Biennial Inventory & Variance Tracking
// ============================================================================

// DEA Biennial Inventory Snapshots

// ============================================================================
// DEA Biennial Inventory & Variance Tracking
// ============================================================================

// DEA Biennial Inventory Snapshots
export const deaInventorySnapshots = pgTable(
  "dea_inventory_snapshots",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    snapshotDate: timestamp("snapshot_date").notNull(),
    snapshotType: varchar("snapshot_type").notNull(), // biennial, opening, closing, audit
    registrationNumber: varchar("registration_number"), // DEA registration number
    performedBy: varchar("performed_by").notNull(),
    witnessedBy: varchar("witnessed_by"),
    totalSubstances: integer("total_substances").default(0),
    totalScheduleII: integer("total_schedule_ii").default(0),
    totalScheduleIII: integer("total_schedule_iii").default(0),
    totalScheduleIV: integer("total_schedule_iv").default(0),
    totalScheduleV: integer("total_schedule_v").default(0),
    discrepanciesFound: integer("discrepancies_found").default(0),
    status: varchar("status").default("pending"), // pending, in_progress, completed, requires_review
    notes: text("notes"),
    signedOffBy: varchar("signed_off_by"),
    signedOffDate: timestamp("signed_off_date"),
    nextDueDate: timestamp("next_due_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_inventory_snapshots_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    snapshotDateIdx: index("dea_inventory_snapshots_date_idx").on(table.snapshotDate),
    statusIdx: index("dea_inventory_snapshots_status_idx").on(table.status),
  }),
);

export const insertDeaInventorySnapshotSchema = createInsertSchema(deaInventorySnapshots).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDeaInventorySnapshot = z.infer<typeof insertDeaInventorySnapshotSchema>;
export type DeaInventorySnapshot = typeof deaInventorySnapshots.$inferSelect;

// DEA Inventory Count Line Items (for variance tracking)

// DEA Inventory Count Line Items (for variance tracking)
export const deaInventoryCounts = pgTable(
  "dea_inventory_counts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    snapshotId: varchar("snapshot_id")
      .references(() => deaInventorySnapshots.id)
      .notNull(),
    substanceId: varchar("substance_id").notNull(),
    drugName: varchar("drug_name").notNull(),
    schedule: varchar("schedule").notNull(),
    ndc: varchar("ndc"),
    containerId: varchar("container_id"),
    lotNumber: varchar("lot_number"),
    expectedQuantity: integer("expected_quantity").notNull(), // System balance
    actualQuantity: integer("actual_quantity").notNull(), // Physical count
    unit: varchar("unit").notNull(),
    variance: integer("variance").default(0), // Actual - Expected
    variancePercentage: integer("variance_percentage").default(0),
    varianceExplained: boolean("variance_explained").default(false),
    varianceReason: text("variance_reason"),
    countedBy: varchar("counted_by").notNull(),
    verifiedBy: varchar("verified_by"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_inventory_counts_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    snapshotIdIdx: index("dea_inventory_counts_snapshot_id_idx").on(table.snapshotId),
    substanceIdIdx: index("dea_inventory_counts_substance_id_idx").on(table.substanceId),
  }),
);

export const insertDeaInventoryCountSchema = createInsertSchema(deaInventoryCounts).omit({
  id: true,
  createdAt: true,
});
export type InsertDeaInventoryCount = z.infer<typeof insertDeaInventoryCountSchema>;
export type DeaInventoryCount = typeof deaInventoryCounts.$inferSelect;

// DEA Variance Alerts

// DEA Variance Alerts
export const deaVarianceAlerts = pgTable(
  "dea_variance_alerts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    countId: varchar("count_id").references(() => deaInventoryCounts.id),
    snapshotId: varchar("snapshot_id").references(() => deaInventorySnapshots.id),
    substanceId: varchar("substance_id").notNull(),
    drugName: varchar("drug_name").notNull(),
    schedule: varchar("schedule").notNull(),
    alertType: varchar("alert_type").notNull(), // variance, threshold_exceeded, unexplained_loss, pattern_detected
    severity: varchar("severity").notNull(), // low, medium, high, critical
    expectedQuantity: integer("expected_quantity"),
    actualQuantity: integer("actual_quantity"),
    varianceAmount: integer("variance_amount"),
    message: text("message").notNull(),
    acknowledged: boolean("acknowledged").default(false),
    acknowledgedBy: varchar("acknowledged_by"),
    acknowledgedDate: timestamp("acknowledged_date"),
    resolution: text("resolution"),
    resolved: boolean("resolved").default(false),
    resolvedBy: varchar("resolved_by"),
    resolvedDate: timestamp("resolved_date"),
    reportedToDea: boolean("reported_to_dea").default(false),
    deaFormNumber: varchar("dea_form_number"), // Form 106 reference if theft/loss
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dea_variance_alerts_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    severityIdx: index("dea_variance_alerts_severity_idx").on(table.severity),
    resolvedIdx: index("dea_variance_alerts_resolved_idx").on(table.resolved),
  }),
);

export const insertDeaVarianceAlertSchema = createInsertSchema(deaVarianceAlerts).omit({
  id: true,
  createdAt: true,
});
export type InsertDeaVarianceAlert = z.infer<typeof insertDeaVarianceAlertSchema>;
export type DeaVarianceAlert = typeof deaVarianceAlerts.$inferSelect;

// ============================================================================
// OSHA Workplace Safety Compliance
// ============================================================================

// OSHA Chemical Inventory & SDS Library

// ============================================================================
// OSHA Workplace Safety Compliance
// ============================================================================

// OSHA Chemical Inventory & SDS Library
export const oshaChemicals = pgTable(
  "osha_chemicals",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    productName: varchar("product_name").notNull(),
    manufacturer: varchar("manufacturer").notNull(),
    casNumber: varchar("cas_number"), // Chemical Abstracts Service number
    hazardClassification: varchar("hazard_classification"), // flammable, corrosive, toxic, etc.
    signalWord: varchar("signal_word"), // Danger, Warning, or none
    hazardStatements: text("hazard_statements"),
    precautionaryStatements: text("precautionary_statements"),
    storageLocation: varchar("storage_location").notNull(),
    quantityOnHand: integer("quantity_on_hand").default(0),
    unit: varchar("unit").notNull(),
    sdsDocumentUrl: text("sds_document_url"),
    sdsRevisionDate: timestamp("sds_revision_date"),
    sdsExpirationDate: timestamp("sds_expiration_date"),
    pictograms: text("pictograms").array(), // GHS pictogram codes
    ppeRequired: text("ppe_required").array(), // gloves, goggles, respirator, etc.
    firstAidMeasures: text("first_aid_measures"),
    spillProcedure: text("spill_procedure"),
    disposalMethod: varchar("disposal_method"),
    emergencyContact: varchar("emergency_contact"),
    lastReviewedDate: timestamp("last_reviewed_date"),
    lastReviewedBy: varchar("last_reviewed_by"),
    status: varchar("status").default("active"), // active, discontinued, expired_sds
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_chemicals_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    productNameIdx: index("osha_chemicals_product_name_idx").on(table.productName),
    statusIdx: index("osha_chemicals_status_idx").on(table.status),
  }),
);

export const insertOshaChemicalSchema = createInsertSchema(oshaChemicals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaChemical = z.infer<typeof insertOshaChemicalSchema>;
export type OshaChemical = typeof oshaChemicals.$inferSelect;

// OSHA Injury/Illness Log (Form 300 equivalent)

// OSHA Injury/Illness Log (Form 300 equivalent)
export const oshaInjuryLogs = pgTable(
  "osha_injury_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    caseNumber: varchar("case_number").notNull(),
    employeeName: varchar("employee_name").notNull(),
    jobTitle: varchar("job_title").notNull(),
    dateOfInjury: timestamp("date_of_injury").notNull(),
    whereOccurred: varchar("where_occurred").notNull(),
    descriptionOfInjury: text("description_of_injury").notNull(),
    injuryType: varchar("injury_type").notNull(), // cut, burn, fracture, strain, bite, scratch, puncture, other
    bodyPartAffected: varchar("body_part_affected").notNull(),
    objectOrSubstance: varchar("object_or_substance"), // What caused the injury
    deathResulted: boolean("death_resulted").default(false),
    daysAwayFromWork: integer("days_away_from_work").default(0),
    daysJobTransfer: integer("days_job_transfer").default(0),
    remainedAtWork: boolean("remained_at_work").default(true),
    treatmentType: varchar("treatment_type"), // first_aid, medical_treatment, hospitalization
    physicianName: varchar("physician_name"),
    hospitalName: varchar("hospital_name"),
    oshaRecordable: boolean("osha_recordable").default(false),
    privacyCase: boolean("privacy_case").default(false), // Redact employee name
    reportedBy: varchar("reported_by").notNull(),
    reportedDate: timestamp("reported_date").notNull(),
    supervisorName: varchar("supervisor_name"),
    supervisorNotifiedDate: timestamp("supervisor_notified_date"),
    status: varchar("status").default("open"), // open, closed, under_review
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_injury_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dateOfInjuryIdx: index("osha_injury_logs_date_idx").on(table.dateOfInjury),
    caseNumberIdx: index("osha_injury_logs_case_number_idx").on(table.caseNumber),
  }),
);

export const insertOshaInjuryLogSchema = createInsertSchema(oshaInjuryLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaInjuryLog = z.infer<typeof insertOshaInjuryLogSchema>;
export type OshaInjuryLog = typeof oshaInjuryLogs.$inferSelect;

// OSHA Incident Reports (Form 301 equivalent - detailed)

// OSHA Incident Reports (Form 301 equivalent - detailed)
export const oshaIncidentReports = pgTable(
  "osha_incident_reports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    injuryLogId: varchar("injury_log_id").references(() => oshaInjuryLogs.id),
    caseNumber: varchar("case_number").notNull(),
    employeeInfo: jsonb("employee_info").$type<{
      name: string;
      address: string;
      dateOfBirth: string;
      dateHired: string;
      gender: string;
    }>(),
    physicianInfo: jsonb("physician_info").$type<{
      name: string;
      facility: string;
      address: string;
      phone: string;
      emergencyRoom: boolean;
      hospitalized: boolean;
      nightsHospitalized: number;
    }>(),
    incidentDetails: jsonb("incident_details").$type<{
      timeEmployeeBeganWork: string;
      timeOfEvent: string;
      whatWasEmployeeDoing: string;
      whatHappened: string;
      whatObjectOrSubstance: string;
      dateOfDeath?: string;
    }>(),
    rootCauseAnalysis: text("root_cause_analysis"),
    correctiveActions: text("corrective_actions"),
    preventiveMeasures: text("preventive_measures"),
    witnessNames: text("witness_names").array(),
    witnessStatements: text("witness_statements"),
    photosAttached: boolean("photos_attached").default(false),
    investigatedBy: varchar("investigated_by"),
    investigationDate: timestamp("investigation_date"),
    completedBy: varchar("completed_by").notNull(),
    completedDate: timestamp("completed_date").notNull(),
    reviewedBy: varchar("reviewed_by"),
    reviewedDate: timestamp("reviewed_date"),
    status: varchar("status").default("draft"), // draft, submitted, reviewed, closed
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_incident_reports_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    injuryLogIdIdx: index("osha_incident_reports_injury_log_id_idx").on(table.injuryLogId),
    caseNumberIdx: index("osha_incident_reports_case_number_idx").on(table.caseNumber),
  }),
);

export const insertOshaIncidentReportSchema = createInsertSchema(oshaIncidentReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaIncidentReport = z.infer<typeof insertOshaIncidentReportSchema>;
export type OshaIncidentReport = typeof oshaIncidentReports.$inferSelect;

// OSHA Annual Summary (Form 300A)

// OSHA Annual Summary (Form 300A)
export const oshaAnnualSummaries = pgTable(
  "osha_annual_summaries",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    year: integer("year").notNull(),
    establishmentName: varchar("establishment_name").notNull(),
    streetAddress: varchar("street_address").notNull(),
    city: varchar("city").notNull(),
    state: varchar("state").notNull(),
    zip: varchar("zip").notNull(),
    industryDescription: varchar("industry_description"),
    naicsCode: varchar("naics_code"), // North American Industry Classification System
    annualAverageEmployees: integer("annual_average_employees").notNull(),
    totalHoursWorked: integer("total_hours_worked").notNull(),
    totalDeaths: integer("total_deaths").default(0),
    totalDaysAwayFromWork: integer("total_days_away_from_work").default(0),
    totalJobTransferCases: integer("total_job_transfer_cases").default(0),
    totalOtherRecordableCases: integer("total_other_recordable_cases").default(0),
    totalInjuries: integer("total_injuries").default(0),
    totalSkinDisorders: integer("total_skin_disorders").default(0),
    totalRespiratoryConditions: integer("total_respiratory_conditions").default(0),
    totalPoisonings: integer("total_poisonings").default(0),
    totalHearingLoss: integer("total_hearing_loss").default(0),
    totalOtherIllnesses: integer("total_other_illnesses").default(0),
    totalDaysAwayCount: integer("total_days_away_count").default(0),
    totalDaysTransferCount: integer("total_days_transfer_count").default(0),
    certifyingOfficialName: varchar("certifying_official_name").notNull(),
    certifyingOfficialTitle: varchar("certifying_official_title").notNull(),
    certifyingOfficialPhone: varchar("certifying_official_phone"),
    certificationDate: timestamp("certification_date").notNull(),
    postingStartDate: timestamp("posting_start_date"), // Feb 1
    postingEndDate: timestamp("posting_end_date"), // April 30
    posted: boolean("posted").default(false),
    status: varchar("status").default("draft"), // draft, certified, posted, archived
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_annual_summaries_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    yearIdx: index("osha_annual_summaries_year_idx").on(table.year),
  }),
);

export const insertOshaAnnualSummarySchema = createInsertSchema(oshaAnnualSummaries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaAnnualSummary = z.infer<typeof insertOshaAnnualSummarySchema>;
export type OshaAnnualSummary = typeof oshaAnnualSummaries.$inferSelect;

// OSHA Safety Programs (IIPP, EAP, Fire Prevention)

export const insertVendorRegistrySchema = createInsertSchema(vendorRegistry).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type VendorRegistryEntry = typeof vendorRegistry.$inferSelect;
export type InsertVendorRegistryEntry = z.infer<typeof insertVendorRegistrySchema>;

export const insertDataProcessingAgreementSchema = createInsertSchema(
  dataProcessingAgreements,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type DataProcessingAgreement = typeof dataProcessingAgreements.$inferSelect;
export type InsertDataProcessingAgreement = z.infer<typeof insertDataProcessingAgreementSchema>;

export const insertRopaRecordSchema = createInsertSchema(ropaRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type RopaRecord = typeof ropaRecords.$inferSelect;
export type InsertRopaRecord = z.infer<typeof insertRopaRecordSchema>;

export const insertTransferImpactAssessmentSchema = createInsertSchema(
  transferImpactAssessments,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type TransferImpactAssessment = typeof transferImpactAssessments.$inferSelect;
export type InsertTransferImpactAssessment = z.infer<typeof insertTransferImpactAssessmentSchema>;

export const insertPrivacyRiskRegisterSchema = createInsertSchema(privacyRiskRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PrivacyRiskRegisterEntry = typeof privacyRiskRegister.$inferSelect;
export type InsertPrivacyRiskRegisterEntry = z.infer<typeof insertPrivacyRiskRegisterSchema>;

export const ephiSystems = pgTable("ephi_systems", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  name: text("name").notNull(),
  systemType: text("system_type").notNull(),
  description: text("description"),
  dataCategories: text("data_categories")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
  encryptionStatus: text("encryption_status").notNull().default("unencrypted"),
  encryptionMethod: text("encryption_method"),
  accessControlLevel: text("access_control_level").notNull().default("minimal"),
  location: text("location"),
  owner: text("owner"),
  lastRiskAssessmentDate: text("last_risk_assessment_date"),
  nextRiskAssessmentDate: text("next_risk_assessment_date"),
  riskScore: integer("risk_score"),
  userCount: integer("user_count"),
  dataVolume: text("data_volume"),
  backupFrequency: text("backup_frequency"),
  disasterRecoveryTested: boolean("disaster_recovery_tested").default(false),
  minimumNecessaryPolicy: boolean("minimum_necessary_policy").default(false),
  auditLoggingEnabled: boolean("audit_logging_enabled").default(false),
  status: text("status").notNull().default("active"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
export const insertEphiSystemSchema = createInsertSchema(ephiSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type EphiSystem = typeof ephiSystems.$inferSelect;
export type InsertEphiSystem = z.infer<typeof insertEphiSystemSchema>;

export const ocrAuditFindings = pgTable("ocr_audit_findings", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  simulationRunId: text("simulation_run_id").notNull(),
  protocolArea: text("protocol_area").notNull(),
  findingTitle: text("finding_title").notNull(),
  findingDescription: text("finding_description").notNull(),
  severity: text("severity").notNull().default("medium"),
  cfrReference: text("cfr_reference"),
  currentState: text("current_state"),
  requiredAction: text("required_action").notNull(),
  remediationSteps: text("remediation_steps"),
  assignedTo: text("assigned_to"),
  dueDate: text("due_date"),
  status: text("status").notNull().default("open"),
  evidenceRequired: text("evidence_required"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
export const insertOcrAuditFindingSchema = createInsertSchema(ocrAuditFindings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});
export type OcrAuditFinding = typeof ocrAuditFindings.$inferSelect;
export type InsertOcrAuditFinding = z.infer<typeof insertOcrAuditFindingSchema>;

export const coveredEntityOnboarding = pgTable("covered_entity_onboarding", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  entityType: text("entity_type").notNull(),
  entityName: text("entity_name").notNull(),
  npiNumber: text("npi_number"),
  currentStep: integer("current_step").notNull().default(1),
  totalSteps: integer("total_steps").notNull().default(7),
  stepData: jsonb("step_data").default(sql`'{}'::jsonb`),
  riskAssessmentScore: integer("risk_assessment_score"),
  gapAnalysisResults: jsonb("gap_analysis_results"),
  implementationPlan: jsonb("implementation_plan"),
  status: text("status").notNull().default("in_progress"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
export const insertCoveredEntityOnboardingSchema = createInsertSchema(coveredEntityOnboarding).omit(
  { id: true, createdAt: true, updatedAt: true, completedAt: true },
);
export type CoveredEntityOnboarding = typeof coveredEntityOnboarding.$inferSelect;
export type InsertCoveredEntityOnboarding = z.infer<typeof insertCoveredEntityOnboardingSchema>;

// PHI Token Vault — de-identification tracking under §164.514(b) Safe Harbor / Expert Determination
// NOTE: This table never stores actual PHI values. It stores metadata about what was tokenized.
export const phiTokenVault = pgTable(
  "phi_token_vault",
  {
    id: serial("id").primaryKey(),
    orgProfileId: text("org_profile_id").notNull(),

    // The opaque token — NOT the original PHI value
    // Format: phi_<dataType>_<nanoid(32)>
    token: text("token").notNull().unique(),

    // Which of the 18 Safe Harbor identifiers (or custom) this token represents
    originalDataType: text("original_data_type").notNull(),

    // Which ePHI system this token was generated for (source system reference)
    ephiSystemId: integer("ephi_system_id").references(() => ephiSystems.id),
    ephiSystemName: text("ephi_system_name"),

    // De-identification method: Safe Harbor (§164.514(b)(2)) or Expert Determination (§164.514(b)(1))
    deidentificationMethod: text("deidentification_method").notNull().default("safe_harbor"),

    // For Safe Harbor: which of the 18 identifiers were present and removed
    safeHarborIdentifiersRemoved: text("safe_harbor_identifiers_removed")
      .array()
      .default(sql`ARRAY[]::text[]`),

    // For Expert Determination: statistical justification / expert certification basis
    expertDeterminationBasis: text("expert_determination_basis"),

    // Who generated the token
    createdBy: text("created_by").notNull().default("system"),

    // Auditable re-identification request log (never stores actual PHI)
    // Each entry: requestId, requestedBy, requestedAt, justification, sourceSystemReference
    reidentificationLog: jsonb("reidentification_log").default(sql`'[]'::jsonb`),

    lastAccessedAt: timestamp("last_accessed_at"),
    accessCount: integer("access_count").default(0),
    isActive: boolean("is_active").default(true),

    // HIPAA control linkage
    hipaaControlRef: text("hipaa_control_ref").default("HIPAA-164.502.6"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("phi_token_vault_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    tokenIdx: index("phi_token_vault_token_idx").on(table.token),
    ephiSystemIdx: index("phi_token_vault_ephi_system_idx").on(table.ephiSystemId),
    orgActiveIdx: index("phi_token_vault_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertPhiTokenSchema = createInsertSchema(phiTokenVault).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  accessCount: true,
  lastAccessedAt: true,
});
export type PhiToken = typeof phiTokenVault.$inferSelect;
export type InsertPhiToken = z.infer<typeof insertPhiTokenSchema>;

export const readinessPathStageEnum = pgEnum("readiness_path_stage", [
  "not_started",
  "assessment",
  "in_progress",
  "review",
  "ready",
]);

export const orgReadinessPaths = pgTable(
  "org_readiness_paths",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    frameworkId: varchar("framework_id").notNull(),
    name: varchar("name").notNull(),
    jurisdiction: varchar("jurisdiction").notNull(),
    jurisdictionCode: varchar("jurisdiction_code"),
    stage: readinessPathStageEnum("stage").default("not_started").notNull(),
    requiredControls: integer("required_controls").default(0).notNull(),
    completedControls: integer("completed_controls").default(0).notNull(),
    requiredDocuments: integer("required_documents").default(0).notNull(),
    completedDocuments: integer("completed_documents").default(0).notNull(),
    estimatedWeeks: integer("estimated_weeks"),
    nextAction: text("next_action"),
    nextActionUrl: varchar("next_action_url"),
    description: text("description"),
    priority: varchar("priority").default("medium"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("org_readiness_paths_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    orgFrameworkIdx: uniqueIndex("org_readiness_paths_org_framework_idx")
      .on(table.orgProfileId, table.frameworkId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertOrgReadinessPathSchema = createInsertSchema(orgReadinessPaths).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type OrgReadinessPath = typeof orgReadinessPaths.$inferSelect;
export type InsertOrgReadinessPath = z.infer<typeof insertOrgReadinessPathSchema>;

// ============================================================
// DORA & MiCA CONSOLIDATED MODULES
// ============================================================

// FROM: dora-completion.ts

export const doraIctRiskManagement = pgTable("dora_ict_risk_management", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  frameworkName: text("framework_name").notNull(),
  governanceStructure: text("governance_structure"),
  riskAppetiteStatement: text("risk_appetite_statement"),
  assetClassification: text("asset_classification"),
  controlFramework: text("control_framework"),
  bcdrIntegration: text("bcdr_integration"),
  testingCadence: text("testing_cadence"),
  status: text("status").default("draft"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 5-15"),
  lastReviewDate: timestamp("last_review_date"),
  nextReviewDate: timestamp("next_review_date"),
  approvedBy: text("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctRiskManagementSchema = createInsertSchema(doraIctRiskManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIctRiskManagement = z.infer<typeof insertDoraIctRiskManagementSchema>;
export type DoraIctRiskManagement = typeof doraIctRiskManagement.$inferSelect;

export const doraIncidentManagement = pgTable("dora_incident_management", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  incidentClassification: text("incident_classification"),
  escalationProcedure: text("escalation_procedure"),
  reportingTimeline: text("reporting_timeline"),
  postIncidentReview: text("post_incident_review"),
  rootCauseAnalysis: text("root_cause_analysis"),
  lessonsLearned: text("lessons_learned"),
  notificationStatus: text("notification_status").default("not_required"),
  competentAuthority: text("competent_authority"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 17-23"),
  status: text("status").default("open"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIncidentManagementSchema = createInsertSchema(doraIncidentManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIncidentManagement = z.infer<typeof insertDoraIncidentManagementSchema>;
export type DoraIncidentManagement = typeof doraIncidentManagement.$inferSelect;

export const doraOversightRequirements = pgTable("dora_oversight_requirements", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  requirementType: text("requirement_type"),
  description: text("description"),
  criticalIctProvider: text("critical_ict_provider"),
  oversightStatus: text("oversight_status").default("in_progress"),
  evidenceReference: text("evidence_reference"),
  auditRightsClause: text("audit_rights_clause"),
  remediationDeadline: timestamp("remediation_deadline"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 31-44"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraOversightRequirementsSchema = createInsertSchema(
  doraOversightRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraOversightRequirements = z.infer<typeof insertDoraOversightRequirementsSchema>;
export type DoraOversightRequirements = typeof doraOversightRequirements.$inferSelect;

export const doraInformationSharing = pgTable("dora_information_sharing", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  sharingArrangementName: text("sharing_arrangement_name").notNull(),
  participatingEntities: text("participating_entities"),
  threatIntelTypes: text("threat_intel_types"),
  confidentialityLevel: text("confidentiality_level"),
  sharingFrequency: text("sharing_frequency"),
  dataProtectionMeasures: text("data_protection_measures"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 45"),
  status: text("status").default("active"),
  agreementDate: timestamp("agreement_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraInformationSharingSchema = createInsertSchema(doraInformationSharing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraInformationSharing = z.infer<typeof insertDoraInformationSharingSchema>;
export type DoraInformationSharing = typeof doraInformationSharing.$inferSelect;


// FROM: dora-modules.ts

export const doraIctThirdPartyRegister = pgTable("dora_ict_third_party_register", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  providerName: varchar("provider_name", { length: 255 }).notNull(),
  providerType: varchar("provider_type", { length: 100 }),
  contractReference: varchar("contract_reference", { length: 255 }),
  criticality: varchar("criticality", { length: 50 }),
  serviceDescription: text("service_description"),
  dataClassification: varchar("data_classification", { length: 100 }),
  riskAssessmentStatus: varchar("risk_assessment_status", { length: 50 }),
  lastAuditDate: timestamp("last_audit_date"),
  nextAuditDate: timestamp("next_audit_date"),
  exitStrategy: text("exit_strategy"),
  subcontractors: text("subcontractors"),
  concentrationRisk: boolean("concentration_risk").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctThirdPartyRegisterSchema = createInsertSchema(
  doraIctThirdPartyRegister,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraIctThirdPartyRegister = z.infer<typeof insertDoraIctThirdPartyRegisterSchema>;
export type DoraIctThirdPartyRegister = typeof doraIctThirdPartyRegister.$inferSelect;

export const doraIctIncidentReports = pgTable("dora_ict_incident_reports", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  incidentReference: varchar("incident_reference", { length: 255 }).notNull(),
  incidentType: varchar("incident_type", { length: 100 }),
  classification: varchar("classification", { length: 50 }),
  detectedAt: timestamp("detected_at"),
  reportedAt: timestamp("reported_at"),
  resolvedAt: timestamp("resolved_at"),
  impactAssessment: text("impact_assessment"),
  affectedServices: text("affected_services"),
  rootCause: text("root_cause"),
  remediationActions: text("remediation_actions"),
  ncaNotified: boolean("nca_notified").default(false),
  ncaNotificationDate: timestamp("nca_notification_date"),
  status: varchar("status", { length: 50 }).default("open"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctIncidentReportSchema = createInsertSchema(doraIctIncidentReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIctIncidentReport = z.infer<typeof insertDoraIctIncidentReportSchema>;
export type DoraIctIncidentReport = typeof doraIctIncidentReports.$inferSelect;

export const doraResilienceTestResults = pgTable("dora_resilience_test_results", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  testName: varchar("test_name", { length: 255 }).notNull(),
  testType: varchar("test_type", { length: 100 }),
  scope: text("scope"),
  testDate: timestamp("test_date"),
  nextTestDate: timestamp("next_test_date"),
  result: varchar("result", { length: 50 }),
  findings: text("findings"),
  remediationPlan: text("remediation_plan"),
  remediationDeadline: timestamp("remediation_deadline"),
  tester: varchar("tester", { length: 255 }),
  tlptCompliant: boolean("tlpt_compliant").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraResilienceTestResultSchema = createInsertSchema(
  doraResilienceTestResults,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraResilienceTestResult = z.infer<typeof insertDoraResilienceTestResultSchema>;
export type DoraResilienceTestResult = typeof doraResilienceTestResults.$inferSelect;


// FROM: dora-resilience.ts

export const doraResilienceTestingProgram = pgTable("dora_resilience_testing_program", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  programName: text("program_name").notNull(),
  testType: text("test_type").notNull(),
  scope: text("scope"),
  frequency: text("frequency"),
  lastExecutionDate: timestamp("last_execution_date"),
  nextScheduledDate: timestamp("next_scheduled_date"),
  testerQualification: text("tester_qualification"),
  status: text("status").default("planned"),
  findingsCount: integer("findings_count").default(0),
  criticalFindings: integer("critical_findings").default(0),
  remediationStatus: text("remediation_status").default("not_started"),
  tlptRequired: boolean("tlpt_required").default(false),
  tlptLastDate: timestamp("tlpt_last_date"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 24-27"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraResilienceTestingProgramSchema = createInsertSchema(
  doraResilienceTestingProgram,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraResilienceTestingProgram = z.infer<
  typeof insertDoraResilienceTestingProgramSchema
>;
export type DoraResilienceTestingProgram = typeof doraResilienceTestingProgram.$inferSelect;

export const doraThirdPartyExitStrategies = pgTable("dora_third_party_exit_strategies", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  providerName: text("provider_name").notNull(),
  serviceType: text("service_type"),
  criticality: text("criticality"),
  exitPlanDocumented: boolean("exit_plan_documented").default(false),
  exitPlanLastReview: timestamp("exit_plan_last_review"),
  transitionPeriodDays: integer("transition_period_days"),
  alternativeProviders: text("alternative_providers").array(),
  dataPortabilityVerified: boolean("data_portability_verified").default(false),
  contractualExitClause: boolean("contractual_exit_clause").default(false),
  exitTestConducted: boolean("exit_test_conducted").default(false),
  exitTestDate: timestamp("exit_test_date"),
  riskAssessment: text("risk_assessment"),
  concentrationRisk: boolean("concentration_risk").default(false),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 28"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraThirdPartyExitStrategySchema = createInsertSchema(
  doraThirdPartyExitStrategies,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraThirdPartyExitStrategy = z.infer<
  typeof insertDoraThirdPartyExitStrategySchema
>;
export type DoraThirdPartyExitStrategy = typeof doraThirdPartyExitStrategies.$inferSelect;


// FROM: mica-completion.ts

export const micaUtilityTokenRequirements = pgTable("mica_utility_token_requirements", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  tokenName: text("token_name"),
  requirementType: text("requirement_type"),
  description: text("description"),
  complianceStatus: text("compliance_status").default("in_progress"),
  evidenceReference: text("evidence_reference"),
  marketingRestrictions: text("marketing_restrictions"),
  whitepaperUpdateFrequency: text("whitepaper_update_frequency"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 16-26"),
  reviewDate: timestamp("review_date"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaUtilityTokenRequirementSchema = createInsertSchema(
  micaUtilityTokenRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaUtilityTokenRequirement = z.infer<
  typeof insertMicaUtilityTokenRequirementSchema
>;
export type MicaUtilityTokenRequirement = typeof micaUtilityTokenRequirements.$inferSelect;

export const micaAssetReferencedTokenObligations = pgTable(
  "mica_asset_referenced_token_obligations",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    obligationType: text("obligation_type"),
    description: text("description"),
    tokenIdentifier: text("token_identifier"),
    complianceStatus: text("compliance_status").default("in_progress"),
    stabilisationMechanism: text("stabilisation_mechanism"),
    custodyArrangement: text("custody_arrangement"),
    redemptionProcedure: text("redemption_procedure"),
    reserveAuditFrequency: text("reserve_audit_frequency"),
    regulatoryReference: text("regulatory_reference").default("MiCA Art. 27-42"),
    lastAuditDate: timestamp("last_audit_date"),
    status: text("status").default("active"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
);

export const insertMicaAssetReferencedTokenObligationSchema = createInsertSchema(
  micaAssetReferencedTokenObligations,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaAssetReferencedTokenObligation = z.infer<
  typeof insertMicaAssetReferencedTokenObligationSchema
>;
export type MicaAssetReferencedTokenObligation =
  typeof micaAssetReferencedTokenObligations.$inferSelect;

export const micaEmoneyTokenObligations = pgTable("mica_emoney_token_obligations", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  obligationType: text("obligation_type"),
  description: text("description"),
  tokenIdentifier: text("token_identifier"),
  complianceStatus: text("compliance_status").default("in_progress"),
  redemptionPolicy: text("redemption_policy"),
  safeguardingMethod: text("safeguarding_method"),
  capitalAdequacy: text("capital_adequacy"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 43-58"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaEmoneyTokenObligationSchema = createInsertSchema(
  micaEmoneyTokenObligations,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaEmoneyTokenObligation = z.infer<typeof insertMicaEmoneyTokenObligationSchema>;
export type MicaEmoneyTokenObligation = typeof micaEmoneyTokenObligations.$inferSelect;

export const micaCaspOperatingConditions = pgTable("mica_casp_operating_conditions", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  operatingConditionType: text("operating_condition_type"),
  description: text("description"),
  policyReference: text("policy_reference"),
  complianceStatus: text("compliance_status").default("in_progress"),
  implementationEvidence: text("implementation_evidence"),
  lastReviewDate: timestamp("last_review_date"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 67-83"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaCaspOperatingConditionSchema = createInsertSchema(
  micaCaspOperatingConditions,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaCaspOperatingCondition = z.infer<
  typeof insertMicaCaspOperatingConditionSchema
>;
export type MicaCaspOperatingCondition = typeof micaCaspOperatingConditions.$inferSelect;


// FROM: mica-extended.ts

export const micaConsumerProtection = pgTable("mica_consumer_protection", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  protectionType: varchar("protection_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("draft"),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  policyDocument: varchar("policy_document", { length: 255 }),
  lastReviewDate: timestamp("last_review_date"),
  nextReviewDate: timestamp("next_review_date"),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaConsumerProtectionSchema = createInsertSchema(micaConsumerProtection).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaConsumerProtection = z.infer<typeof insertMicaConsumerProtectionSchema>;
export type MicaConsumerProtection = typeof micaConsumerProtection.$inferSelect;

export const micaFinancialPromotions = pgTable("mica_financial_promotions", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  promotionType: varchar("promotion_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  status: varchar("status", { length: 50 }).default("pending_review"),
  targetAudience: varchar("target_audience", { length: 255 }),
  riskWarningsIncluded: boolean("risk_warnings_included").default(false),
  regulatoryDisclosures: boolean("regulatory_disclosures").default(false),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  publishedAt: timestamp("published_at"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaFinancialPromotionSchema = createInsertSchema(micaFinancialPromotions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaFinancialPromotion = z.infer<typeof insertMicaFinancialPromotionSchema>;
export type MicaFinancialPromotion = typeof micaFinancialPromotions.$inferSelect;

export const micaRegistrationRequirements = pgTable("mica_registration_requirements", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requirementType: varchar("requirement_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("not_started"),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  ncaSubmissionDate: timestamp("nca_submission_date"),
  verificationDate: timestamp("verification_date"),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaRegistrationRequirementSchema = createInsertSchema(
  micaRegistrationRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaRegistrationRequirement = z.infer<
  typeof insertMicaRegistrationRequirementSchema
>;
export type MicaRegistrationRequirement = typeof micaRegistrationRequirements.$inferSelect;


// FROM: mica-governance.ts

export const micaComplaintsHandling = pgTable("mica_complaints_handling", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  policyTitle: text("policy_title").notNull(),
  policyVersion: varchar("policy_version", { length: 50 }),
  publicationDate: timestamp("publication_date"),
  complaintChannels: text("complaint_channels").array(),
  responseTimelineDays: integer("response_timeline_days").default(15),
  escalationProcedure: text("escalation_procedure"),
  freeOfCharge: boolean("free_of_charge").default(true),
  recordRetentionYears: integer("record_retention_years").default(5),
  ncaReportingEnabled: boolean("nca_reporting_enabled").default(false),
  totalComplaintsReceived: integer("total_complaints_received").default(0),
  resolvedWithinTimeline: integer("resolved_within_timeline").default(0),
  pendingComplaints: integer("pending_complaints").default(0),
  lastReviewDate: timestamp("last_review_date"),
  status: varchar("status", { length: 50 }).default("draft"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 71"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaComplaintsHandlingSchema = createInsertSchema(micaComplaintsHandling).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaComplaintsHandling = z.infer<typeof insertMicaComplaintsHandlingSchema>;
export type MicaComplaintsHandling = typeof micaComplaintsHandling.$inferSelect;

export const micaGovernanceContinuity = pgTable("mica_governance_continuity", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requirementTitle: text("requirement_title").notNull(),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  responsibleRole: varchar("responsible_role", { length: 255 }),
  implementationStatus: varchar("implementation_status", { length: 50 }).default("not_started"),
  evidenceDocumentRef: text("evidence_document_ref"),
  lastAssessmentDate: timestamp("last_assessment_date"),
  nextReviewDate: timestamp("next_review_date"),
  complianceScore: integer("compliance_score"),
  gaps: text("gaps"),
  remediationPlan: text("remediation_plan"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 64-66"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaGovernanceContinuitySchema = createInsertSchema(
  micaGovernanceContinuity,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaGovernanceContinuity = z.infer<typeof insertMicaGovernanceContinuitySchema>;
export type MicaGovernanceContinuity = typeof micaGovernanceContinuity.$inferSelect;


// FROM: mica-modules.ts

export const micaWhitepaperRecords = pgTable("mica_whitepaper_records", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  assetName: varchar("asset_name", { length: 255 }).notNull(),
  assetType: varchar("asset_type", { length: 100 }),
  version: varchar("version", { length: 50 }),
  status: varchar("status", { length: 50 }).default("draft"),
  riskDisclosures: text("risk_disclosures"),
  technologyDescription: text("technology_description"),
  rightsAndObligations: text("rights_and_obligations"),
  issuerInformation: text("issuer_information"),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  publishedAt: timestamp("published_at"),
  nextReviewDate: timestamp("next_review_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaWhitepaperRecordSchema = createInsertSchema(micaWhitepaperRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaWhitepaperRecord = z.infer<typeof insertMicaWhitepaperRecordSchema>;
export type MicaWhitepaperRecord = typeof micaWhitepaperRecords.$inferSelect;

export const micaReserveAssets = pgTable("mica_reserve_assets", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  assetClass: varchar("asset_class", { length: 100 }).notNull(),
  custodian: varchar("custodian", { length: 255 }),
  valuationAmount: varchar("valuation_amount", { length: 50 }),
  valuationCurrency: varchar("valuation_currency", { length: 10 }).default("EUR"),
  lastAuditDate: timestamp("last_audit_date"),
  segregationStatus: varchar("segregation_status", { length: 50 }).default("segregated"),
  complianceStatus: varchar("compliance_status", { length: 50 }).default("compliant"),
  reportingFrequency: varchar("reporting_frequency", { length: 50 }).default("quarterly"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaReserveAssetSchema = createInsertSchema(micaReserveAssets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaReserveAsset = z.infer<typeof insertMicaReserveAssetSchema>;
export type MicaReserveAsset = typeof micaReserveAssets.$inferSelect;

export const micaClientFunds = pgTable("mica_client_funds", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  fundType: varchar("fund_type", { length: 100 }).notNull(),
  custodialArrangement: varchar("custodial_arrangement", { length: 100 }),
  segregationVerified: boolean("segregation_verified").default(false),
  lastReconciliationDate: timestamp("last_reconciliation_date"),
  reconciliationFrequency: varchar("reconciliation_frequency", { length: 50 }).default("daily"),
  insuranceCoverage: varchar("insurance_coverage", { length: 255 }),
  thirdPartyCustodian: varchar("third_party_custodian", { length: 255 }),
  complianceStatus: varchar("compliance_status", { length: 50 }).default("compliant"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaClientFundSchema = createInsertSchema(micaClientFunds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaClientFund = z.infer<typeof insertMicaClientFundSchema>;
export type MicaClientFund = typeof micaClientFunds.$inferSelect;

export const micaMarketAbuseMonitoring = pgTable("mica_market_abuse_monitoring", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  monitoringType: varchar("monitoring_type", { length: 100 }).notNull(),
  detectionMethod: varchar("detection_method", { length: 100 }),
  alertsGenerated: integer("alerts_generated").default(0),
  alertsInvestigated: integer("alerts_investigated").default(0),
  alertsEscalated: integer("alerts_escalated").default(0),
  falsePositiveRate: varchar("false_positive_rate", { length: 20 }),
  reportingToNca: boolean("reporting_to_nca").default(false),
  lastReviewDate: timestamp("last_review_date"),
  reviewFrequency: varchar("review_frequency", { length: 50 }).default("monthly"),
  status: varchar("status", { length: 50 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaMarketAbuseMonitoringSchema = createInsertSchema(
  micaMarketAbuseMonitoring,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaMarketAbuseMonitoring = z.infer<typeof insertMicaMarketAbuseMonitoringSchema>;
export type MicaMarketAbuseMonitoring = typeof micaMarketAbuseMonitoring.$inferSelect;


