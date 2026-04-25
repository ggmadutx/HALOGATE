import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { orgProfiles } from "./schema";

// ============================================================================
// Gap 1: Incident Response (ISO 27001 A.5.24-5.28, GDPR Art 33-34)
// ============================================================================

export const incidentRecords = pgTable(
  "incident_records",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    severity: varchar("severity", { length: 20 }).notNull().default("medium"),
    status: varchar("status", { length: 30 }).notNull().default("detected"),
    category: varchar("category", { length: 100 }),
    affectedSystems: text("affected_systems").array(),
    detectedAt: timestamp("detected_at").defaultNow(),
    containedAt: timestamp("contained_at"),
    eradicatedAt: timestamp("eradicated_at"),
    recoveredAt: timestamp("recovered_at"),
    closedAt: timestamp("closed_at"),
    slaDueAt: timestamp("sla_due_at"),
    assignedTo: varchar("assigned_to", { length: 255 }),
    escalationLevel: integer("escalation_level").default(0),
    isDataBreach: boolean("is_data_breach").default(false),
    breachNotifiedAt: timestamp("breach_notified_at"),
    breachNotificationDeadline: timestamp("breach_notification_deadline"),
    dataSubjectsAffected: integer("data_subjects_affected"),
    regulatoryBodyNotified: varchar("regulatory_body_notified", { length: 255 }),
    rootCause: text("root_cause"),
    lessonsLearned: text("lessons_learned"),
    preventiveMeasures: text("preventive_measures"),
    postMortemCompleted: boolean("post_mortem_completed").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("ir_org_idx").on(table.orgProfileId),
    index("ir_severity_idx").on(table.severity),
    index("ir_status_idx").on(table.status),
  ],
);

export const insertIncidentRecordSchema = createInsertSchema(incidentRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertIncidentRecord = z.infer<typeof insertIncidentRecordSchema>;
export type IncidentRecord = typeof incidentRecords.$inferSelect;

// ============================================================================
// Gap 2: Risk Assessment (ISO 27001 A.5.1, Clause 6.1.2)
// ============================================================================

export const riskRegister = pgTable(
  "risk_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    assetOrProcess: varchar("asset_or_process", { length: 255 }),
    threatSource: varchar("threat_source", { length: 255 }),
    vulnerability: varchar("vulnerability", { length: 255 }),
    category: varchar("category", { length: 100 }),
    likelihood: integer("likelihood").notNull().default(3),
    impact: integer("impact").notNull().default(3),
    inherentRiskScore: integer("inherent_risk_score").notNull().default(9),
    treatmentOption: varchar("treatment_option", { length: 20 }).default("mitigate"),
    treatmentPlan: text("treatment_plan"),
    treatmentOwner: varchar("treatment_owner", { length: 255 }),
    treatmentDueDate: timestamp("treatment_due_date"),
    treatmentStatus: varchar("treatment_status", { length: 30 }).default("planned"),
    residualLikelihood: integer("residual_likelihood"),
    residualImpact: integer("residual_impact"),
    residualRiskScore: integer("residual_risk_score"),
    riskAccepted: boolean("risk_accepted").default(false),
    acceptedBy: varchar("accepted_by", { length: 255 }),
    acceptedAt: timestamp("accepted_at"),
    acceptanceCriteria: text("acceptance_criteria"),
    isoControlRef: varchar("iso_control_ref", { length: 50 }),
    reviewFrequency: varchar("review_frequency", { length: 50 }).default("quarterly"),
    lastReviewedAt: timestamp("last_reviewed_at"),
    status: varchar("status", { length: 20 }).default("open"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("rr_org_idx").on(table.orgProfileId),
    index("rr_score_idx").on(table.inherentRiskScore),
    index("rr_status_idx").on(table.status),
  ],
);

export const insertRiskRegisterSchema = createInsertSchema(riskRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRiskRegister = z.infer<typeof insertRiskRegisterSchema>;
export type RiskRegisterEntry = typeof riskRegister.$inferSelect;

// ============================================================================
// Gap 4: Internal Audit Program (ISO 27001 Clause 9.2)
// ============================================================================

export const internalAudits = pgTable(
  "internal_audits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title", { length: 255 }).notNull(),
    auditType: varchar("audit_type", { length: 50 }).notNull().default("internal"),
    scope: text("scope"),
    criteria: text("criteria"),
    standard: varchar("standard", { length: 100 }),
    auditorName: varchar("auditor_name", { length: 255 }),
    auditorRole: varchar("auditor_role", { length: 100 }),
    independenceVerified: boolean("independence_verified").default(false),
    independenceNotes: text("independence_notes"),
    plannedStartDate: timestamp("planned_start_date"),
    plannedEndDate: timestamp("planned_end_date"),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    status: varchar("status", { length: 30 }).default("planned"),
    totalFindings: integer("total_findings").default(0),
    criticalFindings: integer("critical_findings").default(0),
    summary: text("summary"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("ia_org_idx").on(table.orgProfileId), index("ia_status_idx").on(table.status)],
);

export const insertInternalAuditSchema = createInsertSchema(internalAudits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInternalAudit = z.infer<typeof insertInternalAuditSchema>;
export type InternalAudit = typeof internalAudits.$inferSelect;

// Note: auditFindings table already defined in schema.ts with full schema
// Internal audits reference findings via the existing auditFindings table

// ============================================================================
// Gap 5: Security Awareness & Training (ISO 27001 A.6.3)
// ============================================================================

export const trainingPrograms = pgTable(
  "training_programs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    targetRoles: text("target_roles").array(),
    regulatoryRequirement: varchar("regulatory_requirement", { length: 100 }),
    frequency: varchar("frequency", { length: 50 }).default("annual"),
    durationMinutes: integer("duration_minutes"),
    passingScore: integer("passing_score"),
    isRequired: boolean("is_required").default(true),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("tp_org_idx").on(table.orgProfileId),
    index("tp_category_idx").on(table.category),
  ],
);

export const insertTrainingProgramSchema = createInsertSchema(trainingPrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrainingProgram = z.infer<typeof insertTrainingProgramSchema>;
export type TrainingProgram = typeof trainingPrograms.$inferSelect;

export const trainingCompletions = pgTable(
  "training_completions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    programId: varchar("program_id").references(() => trainingPrograms.id),
    userName: varchar("user_name", { length: 255 }).notNull(),
    userRole: varchar("user_role", { length: 100 }),
    userEmail: varchar("user_email", { length: 255 }),
    assignedAt: timestamp("assigned_at").defaultNow(),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    score: integer("score"),
    passed: boolean("passed"),
    certificateRef: varchar("certificate_ref", { length: 255 }),
    status: varchar("status", { length: 20 }).default("assigned"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("tc_org_idx").on(table.orgProfileId),
    index("tc_program_idx").on(table.programId),
    index("tc_status_idx").on(table.status),
  ],
);

export const insertTrainingCompletionSchema = createInsertSchema(trainingCompletions).omit({
  id: true,
  createdAt: true,
});
export type InsertTrainingCompletion = z.infer<typeof insertTrainingCompletionSchema>;
export type TrainingCompletion = typeof trainingCompletions.$inferSelect;

// ============================================================================
// Gap 6: Physical Security Evidence (ISO 27001 A.7.x)
// ============================================================================

export const physicalSecurityControls = pgTable(
  "physical_security_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    provider: varchar("provider", { length: 100 }).notNull(),
    controlRef: varchar("control_ref", { length: 50 }),
    controlTitle: varchar("control_title", { length: 255 }).notNull(),
    isoControlMapping: varchar("iso_control_mapping", { length: 50 }),
    responsibilityModel: varchar("responsibility_model", { length: 20 }).default("provider"),
    evidenceType: varchar("evidence_type", { length: 100 }),
    evidenceDescription: text("evidence_description"),
    certificationName: varchar("certification_name", { length: 255 }),
    certificationValidUntil: timestamp("certification_valid_until"),
    lastVerifiedAt: timestamp("last_verified_at"),
    verificationMethod: varchar("verification_method", { length: 100 }),
    status: varchar("status", { length: 20 }).default("verified"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("psc_org_idx").on(table.orgProfileId),
    index("psc_provider_idx").on(table.provider),
  ],
);

export const insertPhysicalSecurityControlSchema = createInsertSchema(
  physicalSecurityControls,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPhysicalSecurityControl = z.infer<typeof insertPhysicalSecurityControlSchema>;
export type PhysicalSecurityControl = typeof physicalSecurityControls.$inferSelect;

// ============================================================================
// Policy ↔ Control Mappings (junction table — Policies → Controls connection)
// ============================================================================

export const policyControlMappings = pgTable(
  "policy_control_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    policyId: varchar("policy_id", { length: 255 }).notNull(),
    controlId: varchar("control_id", { length: 255 }).notNull(),
    // How the policy relates to the control
    mappingType: varchar("mapping_type", { length: 50 }).default("implements"), // implements | references | addresses
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    createdBy: varchar("created_by", { length: 255 }),
  },
  (table) => [
    index("pcm_org_idx").on(table.orgProfileId),
    index("pcm_policy_idx").on(table.policyId),
    index("pcm_control_idx").on(table.controlId),
    uniqueIndex("pcm_unique_idx").on(table.orgProfileId, table.policyId, table.controlId),
  ],
);

export const insertPolicyControlMappingSchema = createInsertSchema(policyControlMappings).omit({
  id: true,
  createdAt: true,
});
export type InsertPolicyControlMapping = z.infer<typeof insertPolicyControlMappingSchema>;
export type PolicyControlMapping = typeof policyControlMappings.$inferSelect;
