import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import {
  cacAssessmentStatusEnum,
  jurisdictionalAssessmentStatusEnum,
  ndpaCarStatusEnum,
  sdaiaConsultationStatusEnum,
  sdfCriteriaEnum,
  users,
} from "./core";
import { orgProfiles } from "./enterprise";

// ============================================================================
// 1. EU Fundamental Rights Impact Assessment (FRIA) - EU AI Act Art. 27
// ============================================================================
export const euFriaAssessments = pgTable(
  "eu_fria_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),

    // Pre-population links
    aiiaId: varchar("aiia_id"), // Link to AI Impact Assessment
    dpiaId: varchar("dpia_id"), // Link to Data Protection Impact Assessment
    intendedPurpose: text("intended_purpose"),
    deploymentContext: text("deployment_context"),
    affectedGroups: text("affected_groups"),
    likelyImpact: text("likely_impact"),
    specificImpactVulnerable: text("specific_impact_vulnerable"),
    humanOversightMeasures: text("human_oversight_measures"),
    prePopulated: boolean("pre_populated").default(false),
    aiiaName: varchar("aiia_name"),
    remedyMeasures: text("remedy_measures"),

    // Core Sections (Art. 27)
    processingDescription: text("processing_description"),
    stakeholderImpacts: jsonb("stakeholder_impacts"), // Categories of affected individuals/groups
    rightsImpacts: jsonb("rights_impacts"), // Specific fundamental rights affected
    environmentalImpact: text("environmental_impact"),
    democracyImpact: text("democracy_impact"),
    ruleOfLawImpact: text("rule_of_law_impact"),

    mitigationMeasures: text("mitigation_measures"),

    // Workflow
    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("eu_fria_org_idx").on(table.orgProfileId),
    statusIdx: index("eu_fria_status_idx").on(table.status),
  }),
);

// ============================================================================
// 2. Texas TRAIGA Accountability Report (Texas AI Law)
// ============================================================================
export const texasTraigaReports = pgTable(
  "texas_traiga_reports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    reportNumber: varchar("report_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),
    stateAgencyName: varchar("state_agency_name"),
    aiiaId: varchar("aiia_id"),

    processingDescription: text("processing_description"),
    riskAnalysis: text("risk_analysis"),
    impactAssessment: text("impact_assessment"),
    mitigationMeasures: text("mitigation_measures"),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("tx_traiga_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 3. Texas TCDPA Data Protection Assessment
// ============================================================================
export const texasTcdpaAssessments = pgTable(
  "texas_tcdpa_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),
    residentCount: integer("resident_count"),
    dpiaId: varchar("dpia_id"),
    piaId: varchar("pia_id"),

    processingDescription: text("processing_description"),
    benefitsOfProcessing: text("benefits_of_processing"),
    riskToConsumerRights: text("risk_to_consumer_rights"),
    deidentifiedDataHandling: text("deidentified_data_handling"),
    mitigationMeasures: text("mitigation_measures"),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("tx_tcdpa_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 4. Nigeria NDPA Compliance Audit Return (CAR)
// ============================================================================
export const ndpaComplianceAuditReturns = pgTable(
  "ndpa_compliance_audit_returns",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // DPCO (Data Protection Compliance Organization) Details
    dpcoName: varchar("dpco_name").notNull(),
    dpcoLicenseNumber: varchar("dpco_license_number").notNull(),
    auditReturnNumber: varchar("audit_return_number").unique().notNull(),

    auditYear: varchar("audit_year").notNull(),
    scopeOfAudit: text("scope_of_audit"),
    summaryOfFindings: text("summary_of_findings"),
    remediationPlan: text("remediation_plan"),

    auditPeriodStart: timestamp("audit_period_start"),
    auditPeriodEnd: timestamp("audit_period_end"),

    dataSubjectCount: integer("data_subject_count"),
    securityMeasures: text("security_measures"),
    breachIncidents: text("breach_incidents"),

    // Countersignature workflow
    dpcoSignedAt: timestamp("dpco_signed_at"),
    dpcoSignedBy: varchar("dpco_signed_by"), // Name/Email of the DPCO representative
    dpcoSignature: text("dpco_signature"), // Cryptographic signature token

    status: ndpaCarStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("ndpa_car_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 5. Nigeria NDPA Data Transfer Impact Assessment (DTIA)
// ============================================================================
export const ndpaDtiaAssessments = pgTable(
  "ndpa_dtia_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    projectName: varchar("project_name").notNull(),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    systemName: varchar("system_name"), // Legacy field alias

    tiaId: varchar("tia_id"),

    destinationCountry: varchar("destination_country").notNull(),
    dataCategories: text("data_categories"),
    transferMechanism: text("transfer_mechanism"),
    impactOnDataSubjects: text("impact_on_data_subjects"),
    mitigationMeasures: text("mitigation_measures"),

    recipientJurisdiction: varchar("recipient_jurisdiction"), // Legacy field
    recipientSafeguards: text("recipient_safeguards"), // Legacy field
    residualRisk: text("residual_risk"),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("ndpa_dtia_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 6. Saudi Arabia PDPL Assessment
// ============================================================================
export const saudiPdplAssessments = pgTable(
  "saudi_pdpl_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),
    aiSystemType: varchar("ai_system_type"),
    dataClassification: varchar("data_classification"),

    dpiaId: varchar("dpia_id"),

    processingPurpose: text("processing_purpose"),
    processingPurposeEn: text("processing_purpose_en"),
    processingPurposeAr: text("processing_purpose_ar"),
    legalBasis: text("legal_basis"),
    dataSubjectCategories: jsonb("data_subject_categories"),
    sensitiveDataInvolved: boolean("sensitive_data_involved").default(false),
    riskToSubjectRights: text("risk_to_subject_rights"),
    technicalMeasures: text("technical_measures"),
    organizationalMeasures: text("organizational_measures"),
    crossBorderTransferJustification: text("cross_border_transfer_justification"),

    sdaiaConsultationStatus: sdaiaConsultationStatusEnum("sdaia_consultation_status").default(
      "not_started",
    ),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("sa_pdpl_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 7. China CAC Outbound Assessment
// ============================================================================
export const chinaCacAssessments = pgTable(
  "china_cac_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),

    tiaId: varchar("tia_id"),
    dpiaId: varchar("dpia_id"),
    recipientName: varchar("recipient_name"),
    dataQuantity: text("data_quantity"),
    dataType: text("data_type"),

    transferNecessity: text("transfer_necessity"),
    dataVolumeBySensitivity: jsonb("data_volume_by_sensitivity"), // { important: number, personal: number }
    overseasRecipientCapability: text("overseas_recipient_capability"),
    impactOnNationalSecurity: text("impact_on_national_security"),
    dataExportAgreementReference: text("data_export_agreement_reference"),
    securityMeasures: text("security_measures"),

    cacAssessmentStatus:
      cacAssessmentStatusEnum("cac_assessment_status").default("self_assessment"),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("cn_cac_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// 8. India DPDPA SDF Assessment
// ============================================================================
export const indiaDpdpaAssessments = pgTable(
  "india_dpdpa_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    projectName: varchar("project_name").notNull(),

    dpiaId: varchar("dpia_id"),

    sdfCriteriaMet: jsonb("sdf_criteria_met"), // Array of sdfCriteriaEnum
    fiduciaryType: varchar("fiduciary_type"),
    consentMechanismDescription: text("consent_mechanism_description"),
    dataProtectionOfficerName: varchar("data_protection_officer_name"),
    dataProtectionOfficerDetails: text("data_protection_officer_details"),
    independentAuditStatus: boolean("independent_audit_status").default(false),
    algorithmicDueDiligence: text("algorithmic_due_diligence"),
    grievanceRedressalMechanism: text("grievance_redressal_mechanism"),
    grievanceRedressalDetails: text("grievance_redressal_details"),
    principalRightsFacilitation: text("principal_rights_facilitation"),

    status: jurisdictionalAssessmentStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("in_dpdpa_org_idx").on(table.orgProfileId),
  }),
);

// ============================================================================
// Insert Schemas & Types
// ============================================================================

export const insertEuFriaAssessmentSchema = createInsertSchema(euFriaAssessments);
export type EuFriaAssessment = typeof euFriaAssessments.$inferSelect;
export type InsertEuFriaAssessment = typeof euFriaAssessments.$inferInsert;

export const insertTexasTraigaReportSchema = createInsertSchema(texasTraigaReports);
export type TexasTraigaReport = typeof texasTraigaReports.$inferSelect;
export type InsertTexasTraigaReport = typeof texasTraigaReports.$inferInsert;

export const insertTexasTcdpaAssessmentSchema = createInsertSchema(texasTcdpaAssessments);
export type TexasTcdpaAssessment = typeof texasTcdpaAssessments.$inferSelect;
export type InsertTexasTcdpaAssessment = typeof texasTcdpaAssessments.$inferInsert;

export const insertNdpaComplianceAuditReturnSchema = createInsertSchema(ndpaComplianceAuditReturns);
export type NdpaComplianceAuditReturn = typeof ndpaComplianceAuditReturns.$inferSelect;
export type InsertNdpaComplianceAuditReturn = typeof ndpaComplianceAuditReturns.$inferInsert;

export const insertNdpaDtiaAssessmentSchema = createInsertSchema(ndpaDtiaAssessments);
export type NdpaDtiaAssessment = typeof ndpaDtiaAssessments.$inferSelect;
export type InsertNdpaDtiaAssessment = typeof ndpaDtiaAssessments.$inferInsert;

export const insertSaudiPdplAssessmentSchema = createInsertSchema(saudiPdplAssessments);
export type SaudiPdplAssessment = typeof saudiPdplAssessments.$inferSelect;
export type InsertSaudiPdplAssessment = typeof saudiPdplAssessments.$inferInsert;

export const insertChinaCacAssessmentSchema = createInsertSchema(chinaCacAssessments);
export type ChinaCacAssessment = typeof chinaCacAssessments.$inferSelect;
export type InsertChinaCacAssessment = typeof chinaCacAssessments.$inferInsert;

export const insertIndiaDpdpaAssessmentSchema = createInsertSchema(indiaDpdpaAssessments);
export type IndiaDpdpaAssessment = typeof indiaDpdpaAssessments.$inferSelect;
export type InsertIndiaDpdpaAssessment = typeof indiaDpdpaAssessments.$inferInsert;
