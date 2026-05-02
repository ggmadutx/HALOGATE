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
import { cookieScanners } from "./enterprise-platform";
import { z } from "zod";
import { nanoid } from "nanoid";

import {
  agentRunStatusEnum,
  agentStatusEnum,
  agentTypeEnum,
  alertSeverityEnum,
  alertStatusEnum,
  aiRiskCategoryEnum,
  aiAssessmentStatusEnum,
  consentPurposeEnum,
  consentStatusEnum,
  controlDomainEnum,
  controlFrequencyEnum,
  controlStatusEnum,
  cryptoShreddingSessionStatusEnum,
  dataClassificationEnum,
  dpiaStatusEnum,
  dsarStatusEnum,
  dsarTemplateTypeEnum,
  dsarTypeEnum,
  encryptionKeyStatusEnum,
  integrationSyncStatusEnum,
  lawEnforcementStatusEnum,
  piaStatusEnum,
  predictionSeverityEnum,
  predictionTypeEnum,
  predictiveAlertStatusEnum,
  privacyArchitectureStatusEnum,
  proofTypeEnum,
  slaStatusEnum,
  storageLocationEnum,
  templateContentSourceEnum,
  templateDocStatusEnum,
  users,
} from "./core";
import { orgProfiles } from "./enterprise";
import { resellerPartners } from "./partner";
import { policies } from "./training";

// Enums

// DSAR Template Type Enum

// DSAR Requests

// Privacy Notice Enums
export const privacyNoticeStatusEnum = pgEnum("privacy_notice_status", [
  "published",
  "draft",
  "outdated",
  "review_needed",
]);

export const privacyNoticeTypeEnum = pgEnum("privacy_notice_type", [
  "privacy_policy",
  "cookie_notice",
  "terms_of_service",
  "data_processing",
  "consent_notice",
]);

// DSAR Requests
export const dsarRequests = pgTable(
  "dsar_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ticketNumber: varchar("ticket_number").unique().notNull(),
    type: dsarTypeEnum("type").notNull(),
    status: dsarStatusEnum("status").default("pending"),
    requesterEmail: varchar("requester_email").notNull(),
    requesterName: varchar("requester_name").notNull(),
    walletAddress: varchar("wallet_address"),
    description: text("description"),
    blockchainDisclosure: boolean("blockchain_disclosure").default(false),
    assignedTo: varchar("assigned_to").references(() => users.id),
    responseNotes: text("response_notes"),
    jurisdiction: varchar("jurisdiction").default("gdpr"),
    deadlineDate: timestamp("deadline_date"),
    isExtended: boolean("is_extended").default(false),
    extensionReason: text("extension_reason"),
    completedAt: timestamp("completed_at"),
    slaStatus: slaStatusEnum("sla_status").default("on_track"),
    responseTime: integer("response_time"),
    appliedTemplateId: varchar("applied_template_id"),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"), // e.g., "us-east-1", "eu-west-1", "af-south-1"
    sovereignRegion: varchar("sovereign_region"), // e.g., "US", "EU", "AU", "ZA"

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("dsar_requests_org_profile_id_idx").on(table.orgProfileId), // CRITICAL: Multi-tenant isolation
    index("dsar_requests_status_idx").on(table.status),
    index("dsar_requests_type_idx").on(table.type),
    index("dsar_requests_created_at_idx").on(table.createdAt),
    index("dsar_requests_status_created_idx").on(table.status, table.createdAt),
    index("dsar_requests_sla_status_idx").on(table.slaStatus),
    index("dsar_requests_org_status_idx").on(table.orgProfileId, table.status), // Composite for tenant+status queries
    index("dsar_requests_jurisdiction_idx").on(table.jurisdictionId),
    index("dsar_requests_region_idx").on(table.sovereignRegion),
  ],
);

// DSAR Response Templates

// DSAR Response Templates
export const dsarResponseTemplates = pgTable(
  "dsar_response_templates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    type: dsarTemplateTypeEnum("type").notNull(),
    content: text("content").notNull(),
    isDefault: boolean("is_default").default(false),
    jurisdiction: varchar("jurisdiction").default("gdpr"),
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dsar_response_templates_org_idx").on(table.orgProfileId), // CRITICAL: Multi-tenant isolation
  }),
);

// Insert schemas for DSAR Response Templates

// Insert schemas for DSAR Response Templates
export const insertDsarResponseTemplateSchema = createInsertSchema(dsarResponseTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDsarResponseTemplate = z.infer<typeof insertDsarResponseTemplateSchema>;
export type DsarResponseTemplate = typeof dsarResponseTemplates.$inferSelect;

// Data Inventory

// Data Inventory
export const dataInventory = pgTable(
  "data_inventory",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    category: varchar("category").notNull(),
    dataType: varchar("data_type").notNull(),
    examples: text("examples"),
    storageLocation: storageLocationEnum("storage_location").notNull(),
    classification: dataClassificationEnum("classification").notNull(),
    retentionPeriod: varchar("retention_period").notNull(),
    legalBasis: varchar("legal_basis"),
    dataController: varchar("data_controller"),
    processingPurpose: text("processing_purpose"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_data_inventory_org_profile_id").on(table.orgProfileId),
  }),
);

// Crypto-Shredding Keys - Enhanced with Proof Fields

// Crypto-Shredding Keys - Enhanced with Proof Fields

export const encryptionKeys = pgTable(
  "encryption_keys",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    walletAddress: varchar("wallet_address").notNull(),
    keyHash: varchar("key_hash").notNull(),
    userId: varchar("user_id"),
    userEmail: varchar("user_email"),
    userName: varchar("user_name"),
    isActive: boolean("is_active").default(true),
    status: encryptionKeyStatusEnum("status").default("active"),
    encryptedPiiSample: text("encrypted_pii_sample"),
    dekFingerprint: varchar("dek_fingerprint"),
    cmkArn: varchar("cmk_arn"),
    scheduledDeletion: timestamp("scheduled_deletion"),
    deletedAt: timestamp("deleted_at"),
    deletedBy: varchar("deleted_by").references(() => users.id),
    destructionCertificateId: varchar("destruction_certificate_id"),
    lastDecryptTest: timestamp("last_decrypt_test"),
    lastDecryptSuccess: boolean("last_decrypt_success"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_encryption_keys_org_profile_id").on(table.orgProfileId),
  }),
);

// Crypto-Shredding Events - Audit log for shredding operations

// Crypto-Shredding Events - Audit log for shredding operations
export const shreddingEvents = pgTable("shredding_events", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  encryptionKeyId: varchar("encryption_key_id")
    .references(() => encryptionKeys.id)
    .notNull(),
  eventType: varchar("event_type").notNull(),
  eventPhase: varchar("event_phase").notNull(),
  description: text("description"),
  preDestructionHash: varchar("pre_destruction_hash"),
  postDestructionHash: varchar("post_destruction_hash"),
  hsmReceiptId: varchar("hsm_receipt_id"),
  kmsApiResponse: jsonb("kms_api_response"),
  merkleRoot: varchar("merkle_root"),
  previousEventId: varchar("previous_event_id"),
  performedBy: varchar("performed_by").references(() => users.id),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Proof Artifacts - Cryptographic evidence for each shredding operation

// Proof Artifacts - Cryptographic evidence for each shredding operation
export const proofArtifacts = pgTable("proof_artifacts", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  shreddingEventId: varchar("shredding_event_id")
    .references(() => shreddingEvents.id)
    .notNull(),
  proofType: proofTypeEnum("proof_type").notNull(),
  proofData: jsonb("proof_data").notNull(),
  artifactHash: varchar("artifact_hash").notNull(),
  previousArtifactHash: varchar("previous_artifact_hash"),
  merklePosition: integer("merkle_position"),
  merkleProofPath: jsonb("merkle_proof_path"),
  isImmutable: boolean("is_immutable").default(true),
  verificationScript: text("verification_script"),
  externalWitnessUrl: varchar("external_witness_url"),
  externalWitnessTimestamp: timestamp("external_witness_timestamp"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Recovery Challenges - Attempts to prove data is unrecoverable

// Recovery Challenges - Attempts to prove data is unrecoverable
export const recoveryChallenges = pgTable("recovery_challenges", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  encryptionKeyId: varchar("encryption_key_id")
    .references(() => encryptionKeys.id)
    .notNull(),
  challengeType: varchar("challenge_type").notNull(),
  challengeInput: jsonb("challenge_input"),
  challengeResult: varchar("challenge_result").notNull(),
  errorCode: varchar("error_code"),
  errorMessage: text("error_message"),
  decryptAttemptPayload: text("decrypt_attempt_payload"),
  expectedFailure: boolean("expected_failure").default(true),
  actuallyFailed: boolean("actually_failed"),
  proofGenerated: boolean("proof_generated").default(false),
  proofArtifactId: varchar("proof_artifact_id").references(() => proofArtifacts.id),
  performedBy: varchar("performed_by"),
  ipAddress: varchar("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Demo Sessions - For interactive crypto-shredding demonstrations

// Demo Sessions - For interactive crypto-shredding demonstrations
export const cryptoShreddingDemos = pgTable("crypto_shredding_demos", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().unique(),
  demoUserName: varchar("demo_user_name").notNull(),
  demoUserEmail: varchar("demo_user_email").notNull(),
  demoWalletAddress: varchar("demo_wallet_address").notNull(),
  encryptionKeyId: varchar("encryption_key_id").references(() => encryptionKeys.id),
  currentStep: integer("current_step").default(1),
  stepStatuses: jsonb("step_statuses"),
  isCompleted: boolean("is_completed").default(false),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  certificateGenerated: boolean("certificate_generated").default(false),
  destructionCertificateId: varchar("destruction_certificate_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas and types for crypto-shredding proof tables

// Insert schemas and types for crypto-shredding proof tables
export const insertEncryptionKeySchema = createInsertSchema(encryptionKeys).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEncryptionKey = z.infer<typeof insertEncryptionKeySchema>;
export type EncryptionKey = typeof encryptionKeys.$inferSelect;

export const insertShreddingEventSchema = createInsertSchema(shreddingEvents).omit({
  id: true,
  createdAt: true,
});
export type InsertShreddingEvent = z.infer<typeof insertShreddingEventSchema>;
export type ShreddingEvent = typeof shreddingEvents.$inferSelect;

export const insertProofArtifactSchema = createInsertSchema(proofArtifacts).omit({
  id: true,
  createdAt: true,
});
export type InsertProofArtifact = z.infer<typeof insertProofArtifactSchema>;
export type ProofArtifact = typeof proofArtifacts.$inferSelect;

export const insertRecoveryChallengeSchema = createInsertSchema(recoveryChallenges).omit({
  id: true,
  createdAt: true,
});
export type InsertRecoveryChallenge = z.infer<typeof insertRecoveryChallengeSchema>;
export type RecoveryChallenge = typeof recoveryChallenges.$inferSelect;

export const insertCryptoShreddingDemoSchema = createInsertSchema(cryptoShreddingDemos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCryptoShreddingDemo = z.infer<typeof insertCryptoShreddingDemoSchema>;
export type CryptoShreddingDemo = typeof cryptoShreddingDemos.$inferSelect;

// Crypto-Shredding Session Status Enum

// Crypto-Shredding Session Status Enum

// Crypto-Shredding Sessions - For real cryptographic operations

// Crypto-Shredding Sessions - For real cryptographic operations
export const cryptoShreddingSessions = pgTable("crypto_shredding_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().unique(),
  status: cryptoShreddingSessionStatusEnum("status").default("initialized"),
  dekFingerprint: varchar("dek_fingerprint"),
  dekAlgorithm: varchar("dek_algorithm").default("AES-256-GCM"),
  dekKeyId: varchar("dek_key_id"),
  encryptedDek: text("encrypted_dek"),
  encryptionIv: varchar("encryption_iv"),
  encryptionTimestamp: timestamp("encryption_timestamp"),
  destructionTimestamp: timestamp("destruction_timestamp"),
  merkleRoot: varchar("merkle_root"),
  merkleProof: jsonb("merkle_proof"),
  certificateHash: varchar("certificate_hash"),
  certificateSignature: text("certificate_signature"),
  hsmDestructionReceipt: jsonb("hsm_destruction_receipt"),
  verificationAttempts: integer("verification_attempts").default(0),
  lastVerificationResult: jsonb("last_verification_result"),
  subjectPiiHash: varchar("subject_pii_hash"),
  encryptedPiiSample: text("encrypted_pii_sample"),
  subjectMetadata: jsonb("subject_metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Crypto-Shredding Audit Log - Tamper-proof audit trail

// Crypto-Shredding Audit Log - Tamper-proof audit trail
export const cryptoShreddingAuditLog = pgTable("crypto_shredding_audit_log", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id")
    .references(() => cryptoShreddingSessions.sessionId)
    .notNull(),
  action: varchar("action").notNull(),
  actionTimestamp: timestamp("action_timestamp").defaultNow(),
  evidenceHash: varchar("evidence_hash").notNull(),
  previousHash: varchar("previous_hash"),
  operationData: jsonb("operation_data"),
  cryptoProof: jsonb("crypto_proof"),
  hsmResponse: jsonb("hsm_response"),
  performedBy: varchar("performed_by"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  isChainValid: boolean("is_chain_valid").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCryptoShreddingSessionSchema = createInsertSchema(cryptoShreddingSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCryptoShreddingSession = z.infer<typeof insertCryptoShreddingSessionSchema>;
export type CryptoShreddingSession = typeof cryptoShreddingSessions.$inferSelect;

export const insertCryptoShreddingAuditLogSchema = createInsertSchema(cryptoShreddingAuditLog).omit(
  {
    id: true,
    createdAt: true,
  },
);
export type InsertCryptoShreddingAuditLog = z.infer<typeof insertCryptoShreddingAuditLogSchema>;
export type CryptoShreddingAuditLog = typeof cryptoShreddingAuditLog.$inferSelect;

// Training Modules

// DPIA (Data Protection Impact Assessment) - Legacy table
export const dpias = pgTable("dpias", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  projectDescription: text("project_description"),
  riskAssessment: text("risk_assessment"),
  mitigationMeasures: text("mitigation_measures"),
  status: varchar("status").default("draft"),
  approvedBy: varchar("approved_by").references(() => users.id),
  createdBy: varchar("created_by").references(() => users.id),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessment Status Enums

// Assessment Status Enums

// Comprehensive Privacy Impact Assessment (PIA) - ISO 29100 & GDPR Article 35

// Comprehensive Privacy Impact Assessment (PIA) - ISO 29100 & GDPR Article 35
export const privacyImpactAssessments = pgTable(
  "privacy_impact_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),

    // Section 1: Project Overview
    projectName: varchar("project_name").notNull(),
    assessmentDate: timestamp("assessment_date").defaultNow(),
    productLead: varchar("product_lead"),
    engineeringLead: varchar("engineering_lead"),
    projectDescription: text("project_description"),

    // Section 2: Data Lifecycle Mapping (stored as JSON array)
    dataLifecycleMapping: jsonb("data_lifecycle_mapping"), // Array of {dataElement, type, source, storageLocation, retentionPeriod}

    // Section 3: Compliance Checklist (NIST/ISO Standards)
    checkMinimization: boolean("check_minimization").default(false),
    checkMinimizationNotes: text("check_minimization_notes"),
    checkOnChain: boolean("check_on_chain").default(false),
    checkOnChainNotes: text("check_on_chain_notes"),
    checkEncryption: boolean("check_encryption").default(false),
    checkEncryptionNotes: text("check_encryption_notes"),
    checkAccessControl: boolean("check_access_control").default(false),
    checkAccessControlNotes: text("check_access_control_notes"),
    checkDeletion: boolean("check_deletion").default(false),
    checkDeletionNotes: text("check_deletion_notes"),

    // Section 3.5: AI Governance (NIST AI RMF & ISO/IEC 42001 aligned)
    aiInvolved: boolean("ai_involved").default(false), // Does project use AI/ML?
    aiSystemDescription: text("ai_system_description"), // Description of AI system(s) used
    aiModelPurpose: text("ai_model_purpose"), // Purpose and intended use of AI
    aiTrainingDataProvenance: text("ai_training_data_provenance"), // Source and quality of training data
    aiHumanOversight: text("ai_human_oversight"), // Human-in-the-loop measures
    aiExplainability: text("ai_explainability"), // How are AI decisions explained to users
    aiBiasMonitoring: text("ai_bias_monitoring"), // Bias detection and mitigation measures
    aiModelGovernance: text("ai_model_governance"), // Model versioning, testing, monitoring
    aiVendorDependencies: text("ai_vendor_dependencies"), // Third-party AI services used
    aiRiskLevel: varchar("ai_risk_level"), // "minimal", "limited", "high", "unacceptable" (EU AI Act)
    aiIncidentResponse: text("ai_incident_response"), // AI-specific incident response plan

    // Section 4: Risk Identification & Mitigation (stored as JSON array)
    riskIdentification: jsonb("risk_identification"), // Array of {risk, impact: H/M/L, mitigation}

    // Section 5: Final DPO Approval
    privacyPosture: piaStatusEnum("privacy_posture").default("draft"),
    dpoSignature: varchar("dpo_signature"),
    dpoApprovalDate: timestamp("dpo_approval_date"),
    dpoNotes: text("dpo_notes"),

    // Additional fields for DPIA compliance (GDPR Article 35)
    necessityAnalysis: text("necessity_analysis"), // Why processing is necessary
    proportionalityAnalysis: text("proportionality_analysis"), // Why it's proportionate
    consultationRequired: boolean("consultation_required").default(false), // Requires DPA consultation
    consultationNotes: text("consultation_notes"),
    residualRiskScore: integer("residual_risk_score"), // 1-25 scale

    // Re-certification & Change Management
    version: integer("version").default(1),
    recertificationTriggers: jsonb("recertification_triggers"), // Array of trigger conditions
    nextReviewDate: timestamp("next_review_date"),
    reviewSchedule: varchar("review_schedule"), // e.g., "Annual", "Bi-annual"
    changeLog: jsonb("change_log"), // Array of {date, changedBy, description, version}
    lastMaterialChange: timestamp("last_material_change"),
    materialChangeDescription: text("material_change_description"),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    // Metadata
    status: piaStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    approverRoleSnapshot: varchar("approver_role_snapshot"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    // Approval lock & immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    previousVersionId: varchar("previous_version_id"),
    materialChangeTriggeredBy: varchar("material_change_triggered_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),
    hashAnchorTxId: varchar("hash_anchor_tx_id"),
    hashAnchorAt: timestamp("hash_anchor_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pia_org_profile_id_idx").on(table.orgProfileId), // CRITICAL: Multi-tenant isolation
    statusIdx: index("pia_status_idx").on(table.status),
    createdAtIdx: index("pia_created_at_idx").on(table.createdAt),
    statusCreatedIdx: index("pia_status_created_idx").on(table.status, table.createdAt),
    orgStatusIdx: index("pia_org_status_idx").on(table.orgProfileId, table.status), // Composite for tenant+status queries
    jurisdictionIdx: index("pia_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("pia_region_idx").on(table.sovereignRegion),
  }),
);

// Data Protection Impact Assessment (DPIA) - GDPR Article 35 Compliant
// This is SEPARATE from PIA - DPIA is mandated by GDPR for high-risk processing

// Data Protection Impact Assessment (DPIA) - GDPR Article 35 Compliant
// This is SEPARATE from PIA - DPIA is mandated by GDPR for high-risk processing
export const dataProtectionImpactAssessments = pgTable(
  "data_protection_impact_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("dpia_number").unique().notNull(),

    // Section 1: Processing Description (Article 35(7)(a))
    projectName: varchar("project_name").notNull(),
    processingDescription: text("processing_description"), // Detailed description of processing operations
    processingPurposes: text("processing_purposes"), // Purposes of processing
    lawfulBasis: varchar("lawful_basis"), // Legal basis under Article 6
    lawfulBasisJustification: text("lawful_basis_justification"),

    // Data Subject Information
    dataSubjectCategories: jsonb("data_subject_categories"), // Types of data subjects
    estimatedSubjectCount: varchar("estimated_subject_count"), // Scale of processing
    dataCategories: jsonb("data_categories"), // Types of personal data
    specialCategoryData: boolean("special_category_data").default(false), // Article 9 data
    specialCategoryJustification: text("special_category_justification"),

    // Section 2: High-Risk Triggers (Article 35(1))
    highRiskTriggers: jsonb("high_risk_triggers"), // Array of high-risk trigger types
    automatedDecisionMaking: boolean("automated_decision_making").default(false),
    automatedDecisionDetails: text("automated_decision_details"),
    profiling: boolean("profiling").default(false),
    profilingDetails: text("profiling_details"),

    // Section 2.5: High-Risk AI Processing (EU AI Act & GDPR Article 22)
    aiProcessing: boolean("ai_processing").default(false), // Does processing involve AI/ML?
    aiSystemDescription: text("ai_system_description"), // Description of AI system(s)
    aiRiskClassification: varchar("ai_risk_classification"), // EU AI Act: "minimal", "limited", "high", "unacceptable"
    aiLawfulBasis: text("ai_lawful_basis"), // Specific lawful basis for AI processing
    aiArticle22Applicable: boolean("ai_article_22_applicable").default(false), // GDPR Article 22 (automated individual decisions)
    aiArticle22Safeguards: text("ai_article_22_safeguards"), // How Article 22(3) rights are protected
    aiHumanReview: text("ai_human_review"), // Human oversight and intervention mechanisms
    aiTransparencyMeasures: text("ai_transparency_measures"), // How subjects are informed about AI use
    aiExplainability: text("ai_explainability"), // How AI decisions can be explained
    aiBiasAssessment: text("ai_bias_assessment"), // Bias detection and fairness measures
    aiTrainingData: text("ai_training_data"), // Training data provenance and quality
    aiModelGovernance: text("ai_model_governance"), // Model lifecycle management
    aiVendors: jsonb("ai_vendors"), // Third-party AI services (name, purpose, jurisdiction)
    aiPostMarketMonitoring: text("ai_post_market_monitoring"), // Ongoing monitoring for EU AI Act
    aiConformityAssessment: boolean("ai_conformity_assessment").default(false), // EU AI Act conformity assessment done?
    aiConformityDetails: text("ai_conformity_details"),

    // Section 3: Necessity & Proportionality (Article 35(7)(b))
    necessityAssessment: text("necessity_assessment"), // Why processing is necessary
    proportionalityAssessment: text("proportionality_assessment"), // Why it's proportionate
    dataMinimizationMeasures: text("data_minimization_measures"),
    retentionPeriod: varchar("retention_period"),
    retentionJustification: text("retention_justification"),

    // Section 4: Rights Impact Analysis (Article 35(7)(c))
    rightsImpactAssessment: text("rights_impact_assessment"), // Impact on data subjects
    transparencyMeasures: text("transparency_measures"), // How subjects are informed
    accessMeasures: text("access_measures"), // How access rights are facilitated
    rectificationMeasures: text("rectification_measures"),
    erasureMeasures: text("erasure_measures"), // Including crypto-shredding approach
    restrictionMeasures: text("restriction_measures"),
    portabilityMeasures: text("portability_measures"),
    objectionMeasures: text("objection_measures"),

    // Section 5: Risk Assessment Matrix
    riskAssessment: jsonb("risk_assessment"), // Array of {risk, likelihood, severity, score, mitigation}
    inherentRiskScore: integer("inherent_risk_score"), // Before mitigations (1-25)
    residualRiskScore: integer("residual_risk_score"), // After mitigations (1-25)
    riskAcceptable: boolean("risk_acceptable").default(false),

    // Section 6: Safeguards & Mitigations (Article 35(7)(d))
    technicalMeasures: jsonb("technical_measures"), // Encryption, pseudonymization, etc.
    organizationalMeasures: jsonb("organizational_measures"), // Policies, training, etc.
    securityMeasures: text("security_measures"),

    // Section 7: Data Transfers
    crossBorderTransfer: boolean("cross_border_transfer").default(false),
    transferDestinations: jsonb("transfer_destinations"), // Countries/regions
    transferSafeguards: text("transfer_safeguards"), // SCCs, adequacy decisions, etc.

    // Section 8: DPO Consultation & Approval
    dpoConsulted: boolean("dpo_consulted").default(false),
    dpoConsultationDate: timestamp("dpo_consultation_date"),
    dpoOpinion: text("dpo_opinion"),
    dpoSignature: varchar("dpo_signature"),
    dpoApprovalDate: timestamp("dpo_approval_date"),

    // Section 9: Supervisory Authority Consultation (Article 36)
    supervisoryConsultationRequired: boolean("supervisory_consultation_required").default(false),
    supervisoryConsultationReason: text("supervisory_consultation_reason"),
    supervisoryAuthority: varchar("supervisory_authority"), // e.g., "ICO", "CNIL"
    consultationSubmittedAt: timestamp("consultation_submitted_at"),
    consultationResponseAt: timestamp("consultation_response_at"),
    consultationOutcome: text("consultation_outcome"),

    // Section 10: Review & Monitoring
    reviewSchedule: varchar("review_schedule"), // e.g., "Annual", "Bi-annual"
    nextReviewDate: timestamp("next_review_date"),
    lastReviewDate: timestamp("last_review_date"),
    reviewNotes: text("review_notes"),

    // Section 11: Re-certification Triggers & Change Management
    version: integer("version").default(1),
    recertificationTriggers: jsonb("recertification_triggers"), // Array of trigger conditions
    changeLog: jsonb("change_log"), // Array of {date, changedBy, description, version}
    lastMaterialChange: timestamp("last_material_change"),
    materialChangeDescription: text("material_change_description"),
    recertificationRequired: boolean("recertification_required").default(false),
    recertificationReason: text("recertification_reason"),

    // Ownership & Workflow
    projectOwner: varchar("project_owner"),
    dataController: varchar("data_controller"),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    status: dpiaStatusEnum("status").default("draft"),
    createdBy: varchar("created_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    approverRoleSnapshot: varchar("approver_role_snapshot"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    // Approval lock & immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    previousVersionId: varchar("previous_version_id"),
    materialChangeTriggeredBy: varchar("material_change_triggered_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),
    hashAnchorTxId: varchar("hash_anchor_tx_id"),
    hashAnchorAt: timestamp("hash_anchor_at"),

    // Cross-link to TIA when crossBorderTransfer = true
    linkedTiaId: varchar("linked_tia_id"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_protection_impact_assessments_org_profile_id_idx").on(
      table.orgProfileId,
    ),
    orgStatusIdx: index("data_protection_impact_assessments_org_status_idx").on(
      table.orgProfileId,
      table.status,
    ),
    statusIdx: index("data_protection_impact_assessments_status_idx").on(table.status),
    createdAtIdx: index("data_protection_impact_assessments_created_at_idx").on(table.createdAt),
    jurisdictionIdx: index("dpia_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("dpia_region_idx").on(table.sovereignRegion),
  }),
);

export const aiImpactAssessments = pgTable(
  "ai_impact_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    systemDescription: text("system_description"),
    intendedPurpose: text("intended_purpose"),
    riskLevel: aiRiskCategoryEnum("risk_level").default("minimal"),
    humanOversightMeasures: text("human_oversight_measures"),
    biasMitigationMeasures: text("bias_mitigation_measures"),
    dataProvenanceDetails: text("data_provenance_details"),
    transparencyMeasures: text("transparency_measures"),
    incidentResponsePlan: text("incident_response_plan"),
    status: aiAssessmentStatusEnum("status").default("draft"),
    assessedBy: varchar("assessed_by").references(() => users.id),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    approvalDate: timestamp("approval_date"),
    approverRoleSnapshot: varchar("approver_role_snapshot"),

    // Export tracking
    lastExportAttestationId: varchar("last_export_attestation_id"),
    exportCount: integer("export_count").default(0),

    lastAssessmentDate: timestamp("last_assessment_date").defaultNow(),
    nextReviewDate: timestamp("next_review_date"),

    // Approval lock & immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    previousVersionId: varchar("previous_version_id"),
    materialChangeTriggeredBy: varchar("material_change_triggered_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),
    hashAnchorTxId: varchar("hash_anchor_tx_id"),
    hashAnchorAt: timestamp("hash_anchor_at"),
    version: integer("version").default(1),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ai_impact_assessments_org_id_idx").on(table.orgProfileId),
    statusIdx: index("ai_impact_assessments_status_idx").on(table.status),
    riskLevelIdx: index("ai_impact_assessments_risk_idx").on(table.riskLevel),
  }),
);

export const aiImpactAssessmentRelations = relations(aiImpactAssessments, ({ one }) => ({
  orgProfile: one(orgProfiles, {
    fields: [aiImpactAssessments.orgProfileId],
    references: [orgProfiles.id],
  }),
  assessedByUser: one(users, {
    fields: [aiImpactAssessments.assessedBy],
    references: [users.id],
  }),
  approvedByUser: one(users, {
    fields: [aiImpactAssessments.approvedBy],
    references: [users.id],
  }),
}));

export const aiImpactAssessmentsInsertSchema = createInsertSchema(aiImpactAssessments);
export type AiImpactAssessment = typeof aiImpactAssessments.$inferSelect;
export type InsertAiImpactAssessment = typeof aiImpactAssessments.$inferInsert;

// Certificate of Data Destruction (NIST SP 800-88 & GDPR Article 17)

// Certificate of Data Destruction (NIST SP 800-88 & GDPR Article 17)
export const destructionCertificates = pgTable(
  "destruction_certificates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    certificateNumber: varchar("certificate_number").unique().notNull(),
    transactionId: varchar("transaction_id").notNull(), // DSAR Reference Number

    // User Information (Redacted for privacy)
    userIdentifier: varchar("user_identifier").notNull(), // Redacted email or Internal UUID

    // Request Details
    requestDate: timestamp("request_date").notNull(),
    issuanceDate: timestamp("issuance_date").defaultNow(),
    companyName: varchar("company_name").notNull(),

    // Scope of Destruction
    scopeDescription: text("scope_description"),
    dataCategories: jsonb("data_categories"), // Array of data types destroyed

    // Technical Verification
    piiVaultStatus: varchar("pii_vault_status").default("DELETED"), // EMPTY, DELETED
    linkageStatus: varchar("linkage_status").default("DISSOCIATED"), // DISSOCIATED, BROKEN
    subprocessorConfirmation: varchar("subprocessor_confirmation").default("PENDING"), // RECEIVED, COMPLETE, PENDING

    // Crypto-Shredding Details
    encryptionMethod: varchar("encryption_method").default("AES-256-GCM"),
    hsmLevel: varchar("hsm_level").default("FIPS 140-2 Level 3"),
    keyDeletionTimestamp: timestamp("key_deletion_timestamp"),
    keyIdentifier: varchar("key_identifier"), // Redacted key alias

    // Attestation
    authorizedBy: varchar("authorized_by").references(() => users.id),
    dpoSignature: varchar("dpo_signature"),
    verificationHash: varchar("verification_hash"), // SHA-256 hash for audit trail

    dsarRequestId: varchar("dsar_request_id").references(() => dsarRequests.id),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    // Metadata
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("destruction_certificates_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgTransactionIdx: index("destruction_certificates_org_transaction_idx").on(
      table.orgProfileId,
      table.transactionId,
    ), // Composite for common queries
    jurisdictionIdx: index("destruction_certs_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("destruction_certs_region_idx").on(table.sovereignRegion),
  }),
);

// Roadmap Tasks

// Level 2 Compliance: Law Enforcement Requests

export const lawEnforcementRequests = pgTable(
  "law_enforcement_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    caseNumber: varchar("case_number").unique().notNull(),
    requestType: varchar("request_type").notNull(),
    agencyName: varchar("agency_name").notNull(),
    agencyCountry: varchar("agency_country").notNull(),
    officerName: varchar("officer_name"),
    officerBadge: varchar("officer_badge"),
    officerEmail: varchar("officer_email"),
    legalBasis: varchar("legal_basis").notNull(),
    courtOrder: boolean("court_order").default(false),
    subpoenaNumber: varchar("subpoena_number"),
    requestedData: text("requested_data").notNull(),
    affectedUsers: text("affected_users"),
    status: lawEnforcementStatusEnum("status").default("received"),
    reviewNotes: text("review_notes"),
    responseData: text("response_data"),
    reviewedBy: varchar("reviewed_by").references(() => users.id),
    fulfilledAt: timestamp("fulfilled_at"),
    expiresAt: timestamp("expires_at"),

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("law_enforcement_org_profile_id_idx").on(table.orgProfileId),
    jurisdictionIdx: index("law_enforcement_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("law_enforcement_region_idx").on(table.sovereignRegion),
  }),
);

// Level 2 Compliance: Biometric Consents (BIPA)

// Level 2 Compliance: Biometric Consents (BIPA)
export const biometricConsents = pgTable(
  "biometric_consents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    userId: varchar("user_id"),
    email: varchar("email").notNull(),
    walletAddress: varchar("wallet_address"),
    consentType: varchar("consent_type").notNull(),
    vendorName: varchar("vendor_name"),
    purpose: text("purpose").notNull(),
    retentionPeriod: varchar("retention_period").notNull(),
    destructionMethod: varchar("destruction_method"),
    consentGiven: boolean("consent_given").default(false),
    consentTimestamp: timestamp("consent_timestamp"),
    withdrawnAt: timestamp("withdrawn_at"),
    ipAddress: varchar("ip_address"),
    userAgent: varchar("user_agent"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("biometric_consents_org_profile_id_idx").on(table.orgProfileId),
  }),
);

// Level 2 Compliance: Cookie & Profiling Consents

// Level 2 Compliance: Cookie & Profiling Consents
export const cookieConsents = pgTable(
  "cookie_consents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    userId: varchar("user_id"),
    sessionId: varchar("session_id"),
    essential: boolean("essential").default(true),
    analytics: boolean("analytics").default(false),
    marketing: boolean("marketing").default(false),
    riskScoring: boolean("risk_scoring").default(false),
    deviceFingerprinting: boolean("device_fingerprinting").default(false),
    crossBorderTransfer: boolean("cross_border_transfer").default(false),
    consentTimestamp: timestamp("consent_timestamp"),
    ipAddress: varchar("ip_address"),
    userAgent: varchar("user_agent"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cookie_consents_org_profile_id_idx").on(table.orgProfileId),
  }),
);

// Privacy Controls Matrix - SOC 2 Type II / ISO 27701 / GDPR Article 25 / NIST Privacy Framework

// Privacy Controls Matrix - SOC 2 Type II / ISO 27701 / GDPR Article 25 / NIST Privacy Framework

export const privacyControls = pgTable(
  "privacy_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    controlId: varchar("control_id").notNull(),
    domain: controlDomainEnum("domain").notNull(),
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    frameworkMapping: varchar("framework_mapping"),
    evidenceRequired: text("evidence_required").array(),
    frequency: controlFrequencyEnum("frequency").notNull(),
    status: controlStatusEnum("status").default("not_implemented"),
    owner: varchar("owner"),
    evidenceLink: varchar("evidence_link"),
    lastAssessedAt: timestamp("last_assessed_at"),
    lastAssessedBy: varchar("last_assessed_by").references(() => users.id),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_controls_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("privacy_controls_org_status_idx").on(table.orgProfileId, table.status), // Composite for common queries
    statusIdx: index("privacy_controls_status_idx").on(table.status),
    domainIdx: index("privacy_controls_domain_idx").on(table.domain),
    orgControlUnique: unique("privacy_controls_org_control_unique").on(
      table.orgProfileId,
      table.controlId,
    ),
  }),
);

export const controlEvidence = pgTable(
  "control_evidence",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    controlId: varchar("control_id")
      .references(() => privacyControls.id)
      .notNull(),
    artifactType: varchar("artifact_type").notNull(),
    artifactName: varchar("artifact_name").notNull(),
    artifactPath: varchar("artifact_path"),
    description: text("description"),
    uploadedBy: varchar("uploaded_by").references(() => users.id),
    verifiedBy: varchar("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("control_evidence_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgControlIdx: index("control_evidence_org_control_idx").on(
      table.orgProfileId,
      table.controlId,
    ), // Composite for common queries
    controlIdIdx: index("control_evidence_control_id_idx").on(table.controlId),
  }),
);

export const controlAssessments = pgTable(
  "control_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    controlId: varchar("control_id")
      .references(() => privacyControls.id)
      .notNull(),
    assessorId: varchar("assessor_id").references(() => users.id),
    status: controlStatusEnum("status").notNull(),
    findings: text("findings"),
    remediationRequired: boolean("remediation_required").default(false),
    remediationDeadline: timestamp("remediation_deadline"),
    remediationCompleted: timestamp("remediation_completed"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("control_assessments_org_profile_id_idx").on(table.orgProfileId),
    controlIdx: index("control_assessments_control_idx").on(table.controlId),
  }),
);

export const privacyLinterScans = pgTable(
  "privacy_linter_scans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    contractName: varchar("contract_name").notNull(),
    contractPath: varchar("contract_path").notNull(),
    scanResult: varchar("scan_result").notNull(),
    violations: jsonb("violations"),
    scannedBy: varchar("scanned_by"),
    passed: boolean("passed").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_linter_scans_org_profile_id_idx").on(table.orgProfileId),
  }),
);

// Privacy Ops - Data Classification & Labeling Standard (Document 9.1)
// Uses existing dataClassificationEnum from line 31

// Privacy Ops - Data Classification & Labeling Standard (Document 9.1)
// Uses existing dataClassificationEnum from line 31

export const dataLabels = pgTable(
  "data_labels",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    dataAssetId: varchar("data_asset_id").references(() => dataInventory.id),
    tableName: varchar("table_name"),
    columnName: varchar("column_name"),
    classification: dataClassificationEnum("classification").notNull(),
    containsPii: boolean("contains_pii").default(false),
    containsBiometric: boolean("contains_biometric").default(false),
    containsFinancial: boolean("contains_financial").default(false),
    retentionDays: integer("retention_days"),
    encryptionRequired: boolean("encryption_required").default(false),
    encryptionAlgorithm: varchar("encryption_algorithm"),
    accessRoles: text("access_roles").array(),
    dataOwner: varchar("data_owner"),
    lastReviewedAt: timestamp("last_reviewed_at"),
    lastReviewedBy: varchar("last_reviewed_by").references(() => users.id),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_labels_org_idx").on(table.orgProfileId),
  }),
);

// Database Permission Audits - Identity-Activity Separation

// Database Permission Audits - Identity-Activity Separation
export const permissionAudits = pgTable(
  "permission_audits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    auditType: varchar("audit_type").notNull(), // 'pii_access', 'role_grant', 'privilege_escalation'
    targetTable: varchar("target_table"),
    grantee: varchar("grantee").notNull(),
    privilege: varchar("privilege").notNull(),
    isViolation: boolean("is_violation").default(false),
    violationReason: text("violation_reason"),
    allowedRoles: text("allowed_roles").array(),
    remediatedAt: timestamp("remediated_at"),
    remediatedBy: varchar("remediated_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("permission_audits_org_idx").on(table.orgProfileId),
  }),
);

// Strict Privacy Architecture Tracking (Folder 12)

// Strict Privacy Architecture Tracking (Folder 12)

export const privacyArchitecture = pgTable(
  "privacy_architecture",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    componentType: varchar("component_type").notNull(), // 'tee', 'blind_indexing', 'air_gap', 'hsm', 'enclave'
    componentName: varchar("component_name").notNull(),
    description: text("description"),
    status: privacyArchitectureStatusEnum("status").default("not_planned"),
    provider: varchar("provider"), // 'aws_nitro', 'intel_sgx', 'azure_cc', etc.
    deploymentLocation: varchar("deployment_location"),
    dataTypesProtected: text("data_types_protected").array(),
    attestationUrl: varchar("attestation_url"),
    lastAttestationAt: timestamp("last_attestation_at"),
    complianceFrameworks: text("compliance_frameworks").array(), // ['soc2', 'iso27701', 'gdpr']
    riskLevel: varchar("risk_level"), // 'tier1', 'tier2', 'tier3'
    owner: varchar("owner"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_arch_org_idx").on(table.orgProfileId),
  }),
);

// Relations

export const dsarRequestsRelations = relations(dsarRequests, ({ one }) => ({
  assignedUser: one(users, {
    fields: [dsarRequests.assignedTo],
    references: [users.id],
  }),
}));

export const insertDsarRequestSchema = createInsertSchema(dsarRequests).omit({
  id: true,
  ticketNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDataInventorySchema = createInsertSchema(dataInventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDpiaSchema = createInsertSchema(dpias).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLawEnforcementRequestSchema = createInsertSchema(lawEnforcementRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBiometricConsentSchema = createInsertSchema(biometricConsents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCookieConsentSchema = createInsertSchema(cookieConsents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPrivacyControlSchema = createInsertSchema(privacyControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertControlEvidenceSchema = createInsertSchema(controlEvidence).omit({
  id: true,
  createdAt: true,
});

export const insertControlAssessmentSchema = createInsertSchema(controlAssessments).omit({
  id: true,
  createdAt: true,
});

export const insertPrivacyLinterScanSchema = createInsertSchema(privacyLinterScans).omit({
  id: true,
  createdAt: true,
});

export const insertDataLabelSchema = createInsertSchema(dataLabels).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPermissionAuditSchema = createInsertSchema(permissionAudits).omit({
  id: true,
  createdAt: true,
});

export const insertPrivacyArchitectureSchema = createInsertSchema(privacyArchitecture).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPrivacyImpactAssessmentSchema = createInsertSchema(
  privacyImpactAssessments,
).omit({
  id: true,
  assessmentNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDataProtectionImpactAssessmentSchema = createInsertSchema(
  dataProtectionImpactAssessments,
).omit({
  id: true,
  assessmentNumber: true,
  createdAt: true,
  updatedAt: true,
});

// Types

export type DsarRequest = typeof dsarRequests.$inferSelect;
export type InsertDsarRequest = z.infer<typeof insertDsarRequestSchema>;

export type DataInventoryItem = typeof dataInventory.$inferSelect;
export type InsertDataInventoryItem = z.infer<typeof insertDataInventorySchema>;

export type Dpia = typeof dpias.$inferSelect;
export type InsertDpia = z.infer<typeof insertDpiaSchema>;

export type LawEnforcementRequest = typeof lawEnforcementRequests.$inferSelect;
export type InsertLawEnforcementRequest = z.infer<typeof insertLawEnforcementRequestSchema>;

export type BiometricConsent = typeof biometricConsents.$inferSelect;
export type InsertBiometricConsent = z.infer<typeof insertBiometricConsentSchema>;

export type CookieConsent = typeof cookieConsents.$inferSelect;
export type InsertCookieConsent = z.infer<typeof insertCookieConsentSchema>;

export type PrivacyControl = typeof privacyControls.$inferSelect;
export type InsertPrivacyControl = z.infer<typeof insertPrivacyControlSchema>;

export type ControlEvidence = typeof controlEvidence.$inferSelect;
export type InsertControlEvidence = z.infer<typeof insertControlEvidenceSchema>;

export type ControlAssessment = typeof controlAssessments.$inferSelect;
export type InsertControlAssessment = z.infer<typeof insertControlAssessmentSchema>;

export type PrivacyLinterScan = typeof privacyLinterScans.$inferSelect;
export type InsertPrivacyLinterScan = z.infer<typeof insertPrivacyLinterScanSchema>;

export type DataLabel = typeof dataLabels.$inferSelect;
export type InsertDataLabel = z.infer<typeof insertDataLabelSchema>;

export type PermissionAudit = typeof permissionAudits.$inferSelect;
export type InsertPermissionAudit = z.infer<typeof insertPermissionAuditSchema>;

export type PrivacyArchitecture = typeof privacyArchitecture.$inferSelect;
export type InsertPrivacyArchitecture = z.infer<typeof insertPrivacyArchitectureSchema>;

export type PrivacyImpactAssessment = typeof privacyImpactAssessments.$inferSelect;
export type InsertPrivacyImpactAssessment = z.infer<typeof insertPrivacyImpactAssessmentSchema>;

export type DataProtectionImpactAssessment = typeof dataProtectionImpactAssessments.$inferSelect;
export type InsertDataProtectionImpactAssessment = z.infer<
  typeof insertDataProtectionImpactAssessmentSchema
>;

// Folder 13: Regulatory Position Papers

// PII Leak Scanner Results
export const piiLeakScans = pgTable(
  "pii_leak_scans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    scanType: varchar("scan_type").notNull(), // full_scan, targeted_scan, incremental
    tableName: varchar("table_name").notNull(),
    columnName: varchar("column_name"),
    piiType: varchar("pii_type"), // email, ssn, credit_card, phone, ip_address
    matchCount: integer("match_count").default(0),
    severity: varchar("severity").default("medium"), // low, medium, high, critical
    sampleMatches: text("sample_matches").array(), // redacted samples
    regexPattern: varchar("regex_pattern"),
    isResolved: boolean("is_resolved").default(false),
    resolvedBy: varchar("resolved_by"),
    resolvedAt: timestamp("resolved_at"),
    remediationNotes: text("remediation_notes"),
    scanRunBy: varchar("scan_run_by"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pii_leak_scans_org_idx").on(table.orgProfileId),
  }),
);

// Folder 16: Implementation Milestones

export const insertPiiLeakScanSchema = createInsertSchema(piiLeakScans).omit({
  id: true,
  createdAt: true,
});

export type PiiLeakScan = typeof piiLeakScans.$inferSelect;
export type InsertPiiLeakScan = z.infer<typeof insertPiiLeakScanSchema>;

// Destruction Certificate schemas and types
export const insertDestructionCertificateSchema = createInsertSchema(destructionCertificates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type DestructionCertificate = typeof destructionCertificates.$inferSelect;
export type InsertDestructionCertificate = z.infer<typeof insertDestructionCertificateSchema>;

// Pricing Inquiries

// ============================================
// PRIVACY PROGRAM GAP COMPONENTS
// ============================================

// Consent Management - Purpose-specific consent records

export const consentRecords = pgTable(
  "consent_records",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    dataSubjectId: varchar("data_subject_id").notNull(), // Pseudonymized identifier
    purpose: consentPurposeEnum("purpose").notNull(),
    status: consentStatusEnum("status").default("pending"),
    legalBasis: varchar("legal_basis").notNull(), // consent, contract, legal_obligation, vital_interests, public_task, legitimate_interests

    // Consent Details
    consentText: text("consent_text").notNull(), // The actual consent language shown
    version: varchar("version").notNull(), // Consent version for tracking changes
    collectionMethod: varchar("collection_method").notNull(), // web_form, checkbox, verbal, written
    collectionPoint: varchar("collection_point"), // Where consent was collected (page URL, app screen)

    // Granular Preferences
    preferences: jsonb("preferences"), // { email: true, sms: false, push: true }

    // Timing
    grantedAt: timestamp("granted_at"),
    withdrawnAt: timestamp("withdrawn_at"),
    expiresAt: timestamp("expires_at"),

    // Audit Trail
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
    proofOfConsent: text("proof_of_consent"), // Screenshot, recording reference, etc.

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("consent_records_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("consent_records_org_status_idx").on(table.orgProfileId, table.status), // Composite for common queries
    // HIGH PRIORITY FIX: Prevent duplicate consent records for same subject + purpose + version
    uniqueConsentPerSubject: uniqueIndex("idx_consent_records_unique").on(
      table.dataSubjectId,
      table.purpose,
      table.version,
      table.status,
    ),
    // Performance indexes for consent expiry monitoring
    statusIdx: index("consent_records_status_idx").on(table.status),
    expiresAtIdx: index("consent_records_expires_at_idx").on(table.expiresAt), // Critical for expiry monitoring
    statusExpiryIdx: index("consent_records_status_expiry_idx").on(table.status, table.expiresAt), // Composite for expiry queries
  }),
);

// Cookie Consent Banners/Preferences

// Cookie Consent Banners/Preferences
export const cookieCategories = pgTable("cookie_categories", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(), // necessary, analytics, marketing, preferences
  description: text("description").notNull(),
  isRequired: boolean("is_required").default(false), // Necessary cookies can't be declined
  defaultEnabled: boolean("default_enabled").default(false),
  cookies: jsonb("cookies"), // Array of cookie names in this category
  createdAt: timestamp("created_at").defaultNow(),
});

// Vendor Risk Registry - Third-party/Sub-processor tracking

// Cookie scanner scan results (scanner definitions live in enterprise-platform.ts)
export const cookieScannerResults = pgTable(
  "cookie_scanner_results",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    scannerId: varchar("scanner_id")
      .notNull()
      .references(() => cookieScanners.id, { onDelete: "cascade" }),
    scannedAt: timestamp("scanned_at").defaultNow(),
    cookies: jsonb("cookies")
      .notNull()
      .default(sql`'[]'::jsonb`),
    summary: jsonb("summary")
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    scannerIdx: index("cookie_scanner_results_scanner_idx").on(table.scannerId),
  }),
);

// Data Redaction tables
export const dataRedactionProfiles = pgTable(
  "data_redaction_profiles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    name: varchar("name").notNull(),
    rules: jsonb("rules")
      .notNull()
      .default(sql`'[]'::jsonb`),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("data_redaction_profiles_org_idx").on(table.orgProfileId),
  }),
);

export const dataRedactionLogs = pgTable(
  "data_redaction_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    profileId: varchar("profile_id"),
    action: varchar("action").notNull(),
    resourceType: varchar("resource_type"),
    resourceId: varchar("resource_id"),
    redactedCount: integer("redacted_count").default(0),
    details: jsonb("details"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("data_redaction_logs_org_idx").on(table.orgProfileId),
  }),
);

// Insert Schemas for new tables
export const insertConsentRecordSchema = createInsertSchema(consentRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCookieCategorySchema = createInsertSchema(cookieCategories).omit({
  id: true,
  createdAt: true,
});

// Types for new tables

// Types for new tables
export type ConsentRecord = typeof consentRecords.$inferSelect;
export type InsertConsentRecord = z.infer<typeof insertConsentRecordSchema>;

export type CookieCategory = typeof cookieCategories.$inferSelect;
export type InsertCookieCategory = z.infer<typeof insertCookieCategorySchema>;

// ============================================
// PHASE A & B GAP ANALYSIS FEATURES
// ============================================

// Privacy Maturity Assessment - Self-assessment questionnaire

// DSAR SLA Configuration
export const dsarSlaConfig = pgTable("dsar_sla_config", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  regulation: varchar("regulation").notNull(), // GDPR, CCPA, etc.
  requestType: dsarTypeEnum("request_type").notNull(),

  // SLA Settings
  responseDays: integer("response_days").notNull(), // e.g., 30 for GDPR
  extensionAllowed: boolean("extension_allowed").default(true),
  maxExtensionDays: integer("max_extension_days"), // e.g., 60 more for GDPR

  // Escalation Thresholds
  warningThresholdDays: integer("warning_threshold_days"), // Days before deadline to warn
  escalationThresholdDays: integer("escalation_threshold_days"), // Days before auto-escalation

  // Notification Settings
  notifyOnReceive: boolean("notify_on_receive").default(true),
  notifyOnWarning: boolean("notify_on_warning").default(true),
  notifyOnEscalation: boolean("notify_on_escalation").default(true),

  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert Schemas for new gap analysis tables

export const insertDsarSlaConfigSchema = createInsertSchema(dsarSlaConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for new gap analysis tables
export type InsertDsarSlaConfig = z.infer<typeof insertDsarSlaConfigSchema>;

// ============================================
// API Integration Tables
// ============================================

// API Key Status Enum

// ============================================
// API Integration Tables
// ============================================

// API Key Status Enum

// Webhook Event Types

// Webhook Event Types

// Webhook Delivery Status

// Webhook Delivery Status

// API Keys Table

// Consent Integrations - Cross-platform sync status
export const consentIntegrations = pgTable(
  "consent_integrations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    platform: varchar("platform").notNull(),
    iconType: varchar("icon_type").notNull(), // database, mail, target, zap, bell
    lastSync: timestamp("last_sync").defaultNow(),
    status: integrationSyncStatusEnum("status").default("pending"),
    recordsSynced: integer("records_synced").default(0),
    pendingChanges: integer("pending_changes").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("consent_integrations_org_profile_idx").on(table.orgProfileId),
    statusIdx: index("consent_integrations_status_idx").on(table.status),
  }),
);

// Consent Activity Log - Audit trail for consent operations

// Consent Activity Log - Audit trail for consent operations
export const consentActivityLog = pgTable(
  "consent_activity_log",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    action: varchar("action").notNull(), // Consent Granted, Preference Updated, Cookie Scan Completed, etc.
    subject: varchar("subject").notNull(), // email, domain, platform name
    details: varchar("details"), // Additional context
    dataSubjectId: varchar("data_subject_id"),
    timestamp: timestamp("timestamp").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("consent_activity_log_org_profile_idx").on(table.orgProfileId),
    timestampIdx: index("consent_activity_log_timestamp_idx").on(table.timestamp),
  }),
);

// Insert schemas

// Insert schemas

export const insertConsentIntegrationSchema = createInsertSchema(consentIntegrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertConsentIntegration = z.infer<typeof insertConsentIntegrationSchema>;
export type ConsentIntegration = typeof consentIntegrations.$inferSelect;

export const insertConsentActivityLogSchema = createInsertSchema(consentActivityLog).omit({
  id: true,
  createdAt: true,
});
export type InsertConsentActivityLog = z.infer<typeof insertConsentActivityLogSchema>;
export type ConsentActivityLog = typeof consentActivityLog.$inferSelect;

// ============================================================================
// TEMPLATE DOCUMENT CONTENT SYSTEM
// Full document generation, versioning, approval, and export
// ============================================================================

// Document status enum for workflow management

// ============================================================================
// TEMPLATE DOCUMENT CONTENT SYSTEM
// Full document generation, versioning, approval, and export
// ============================================================================

// Document status enum for workflow management

// Content source tracking

// Content source tracking

// Template Documents - Full versioned documents with content

// Template Documents - Full versioned documents with content
export const templateDocuments = pgTable(
  "template_documents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    templateId: varchar("template_id").notNull(), // References template registry ID (not DB FK)
    templateType: varchar("template_type").notNull(), // policy, assessment, procedure, checklist, etc.
    version: integer("version").notNull().default(1),
    status: templateDocStatusEnum("status").default("draft"),
    source: templateContentSourceEnum("source").default("ai_generated"),
    title: varchar("title").notNull(),
    description: text("description"),
    category: varchar("category"),
    framework: varchar("framework"),
    totalWordCount: integer("total_word_count").default(0),
    estimatedReadTime: integer("estimated_read_time").default(0), // minutes
    generationPrompt: text("generation_prompt"), // Store the prompt used
    reviewedBy: varchar("reviewed_by"),
    reviewedAt: timestamp("reviewed_at"),
    reviewNotes: text("review_notes"),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    templateIdIdx: index("template_docs_template_id_idx").on(table.templateId),
    statusIdx: index("template_docs_status_idx").on(table.status),
    typeIdx: index("template_docs_type_idx").on(table.templateType),
    uniqueTemplateId: unique("template_docs_unique_template_id").on(table.templateId),
  }),
);

// Template Sections - Individual sections with full content

// Template Sections - Individual sections with full content
export const templateSections = pgTable(
  "template_sections",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    documentId: varchar("document_id")
      .references(() => templateDocuments.id, { onDelete: "cascade" })
      .notNull(),
    position: integer("position").notNull(), // Order in document
    heading: varchar("heading").notNull(),
    subheading: varchar("subheading"),
    content: text("content").notNull(), // Full markdown/rich text content
    wordCount: integer("word_count").default(0),
    isRequired: boolean("is_required").default(true),
    guidance: text("guidance"), // Helper text for customization
    placeholders: jsonb("placeholders"), // Dynamic fields for customer customization
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    documentIdIdx: index("template_sections_doc_id_idx").on(table.documentId),
    positionIdx: index("template_sections_position_idx").on(table.position),
  }),
);

// Template Generation Jobs - Batch processing tracking

// Template Generation Jobs - Batch processing tracking
export const templateGenerationJobs = pgTable(
  "template_generation_jobs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    jobType: varchar("job_type").notNull(), // bulk, single, regenerate
    status: varchar("status").notNull().default("pending"), // pending, processing, completed, failed
    totalTemplates: integer("total_templates").default(0),
    processedCount: integer("processed_count").default(0),
    successCount: integer("success_count").default(0),
    failedCount: integer("failed_count").default(0),
    failedTemplates: jsonb("failed_templates"), // Array of failed template IDs with errors
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    triggeredBy: varchar("triggered_by"), // admin user ID
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    statusIdx: index("template_gen_jobs_status_idx").on(table.status),
  }),
);

// Template Export Audit - Track all document exports

// Template Export Audit - Track all document exports
export const templateExportAudit = pgTable(
  "template_export_audit",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    documentId: varchar("document_id").references(() => templateDocuments.id),
    templateId: varchar("template_id").notNull(),
    exportFormat: varchar("export_format").notNull(), // docx, pdf
    exportedBy: varchar("exported_by"), // user ID
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    filePath: varchar("file_path"),
    fileSize: integer("file_size"),
    exportedAt: timestamp("exported_at").defaultNow(),
  },
  (table) => ({
    documentIdIdx: index("template_export_doc_id_idx").on(table.documentId),
    orgProfileIdx: index("template_export_org_profile_idx").on(table.orgProfileId),
  }),
);

// Insert schemas and types

// Insert schemas and types
export const insertTemplateDocumentSchema = createInsertSchema(templateDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTemplateDocument = z.infer<typeof insertTemplateDocumentSchema>;
export type TemplateDocument = typeof templateDocuments.$inferSelect;

export const insertTemplateSectionSchema = createInsertSchema(templateSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTemplateSection = z.infer<typeof insertTemplateSectionSchema>;
export type TemplateSection = typeof templateSections.$inferSelect;

export const insertTemplateGenerationJobSchema = createInsertSchema(templateGenerationJobs).omit({
  id: true,
  createdAt: true,
});
export type InsertTemplateGenerationJob = z.infer<typeof insertTemplateGenerationJobSchema>;
export type TemplateGenerationJob = typeof templateGenerationJobs.$inferSelect;

export const insertTemplateExportAuditSchema = createInsertSchema(templateExportAudit).omit({
  id: true,
});
export type InsertTemplateExportAudit = z.infer<typeof insertTemplateExportAuditSchema>;
export type TemplateExportAudit = typeof templateExportAudit.$inferSelect;

// Customer Policy Deployments - Track which templates are deployed to which customers

// Customer Policy Deployments - Track which templates are deployed to which customers
export const customerPolicyDeployments = pgTable(
  "customer_policy_deployments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    templateDocumentId: varchar("template_document_id")
      .references(() => templateDocuments.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    policyId: varchar("policy_id").references(() => policies.id), // The created customer policy
    deployedAt: timestamp("deployed_at").defaultNow(),
    deployedBy: varchar("deployed_by"), // Admin user who deployed
    deploymentType: varchar("deployment_type").default("manual"), // manual, auto, bulk
    status: varchar("status").default("active"), // active, superseded, revoked
    version: integer("version").default(1),
    customizations: jsonb("customizations").default({}), // Any customer-specific overrides
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    templateDocIdx: index("policy_deploy_template_doc_idx").on(table.templateDocumentId),
    orgProfileIdx: index("policy_deploy_org_profile_idx").on(table.orgProfileId),
    statusIdx: index("policy_deploy_status_idx").on(table.status),
    uniqueDeployment: unique("policy_deploy_unique").on(
      table.templateDocumentId,
      table.orgProfileId,
    ),
  }),
);

export const insertCustomerPolicyDeploymentSchema = createInsertSchema(
  customerPolicyDeployments,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCustomerPolicyDeployment = z.infer<typeof insertCustomerPolicyDeploymentSchema>;
export type CustomerPolicyDeployment = typeof customerPolicyDeployments.$inferSelect;

// ==================== AUTONOMOUS AGENTS ====================

// ==================== AUTONOMOUS AGENTS ====================

export const autonomousAgents = pgTable(
  "autonomous_agents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    type: agentTypeEnum("type").notNull(),
    status: agentStatusEnum("status").default("active"),
    schedule: varchar("schedule", { length: 50 }).default("0 * * * *"),
    config: jsonb("config").default({}),
    lastRun: timestamp("last_run"),
    nextRun: timestamp("next_run"),
    totalRuns: integer("total_runs").default(0),
    issuesDetected: integer("issues_detected").default(0),
    actionsRecommended: integer("actions_recommended").default(0),
    autoRemediations: integer("auto_remediations").default(0),
    avgExecutionTimeMs: integer("avg_execution_time_ms").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("autonomous_agents_org_profile_idx").on(table.orgProfileId),
    typeIdx: index("autonomous_agents_type_idx").on(table.type),
    statusIdx: index("autonomous_agents_status_idx").on(table.status),
  }),
);

export const agentAlerts = pgTable(
  "agent_alerts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    agentId: varchar("agent_id")
      .references(() => autonomousAgents.id, { onDelete: "cascade" })
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    severity: alertSeverityEnum("severity").notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description"),
    detectedAt: timestamp("detected_at").defaultNow(),
    status: alertStatusEnum("status").default("new"),
    recommendedActions: jsonb("recommended_actions").default([]),
    evidenceMetadata: jsonb("evidence_metadata").$type<{
      evidenceId?: string;
      network?: string;
      blockNumber?: number;
      transactionHash?: string;
      dataHash?: string;
      verificationTimestamp?: string;
    }>(),
    autoRemediationAvailable: boolean("auto_remediation_available").default(false),
    acknowledgedBy: varchar("acknowledged_by"),
    acknowledgedAt: timestamp("acknowledged_at"),
    resolvedBy: varchar("resolved_by"),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    agentIdIdx: index("agent_alerts_agent_id_idx").on(table.agentId),
    orgProfileIdx: index("agent_alerts_org_profile_idx").on(table.orgProfileId),
    severityIdx: index("agent_alerts_severity_idx").on(table.severity),
    statusIdx: index("agent_alerts_status_idx").on(table.status),
  }),
);

export const insertAutonomousAgentSchema = createInsertSchema(autonomousAgents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAutonomousAgent = z.infer<typeof insertAutonomousAgentSchema>;
export type AutonomousAgent = typeof autonomousAgents.$inferSelect;

export const insertAgentAlertSchema = createInsertSchema(agentAlerts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAgentAlert = z.infer<typeof insertAgentAlertSchema>;
export type AgentAlert = typeof agentAlerts.$inferSelect;

// Agent Run Status Enum

// Agent Run Status Enum

// Autonomous Agent Runs - Persistent audit trail of all agent executions

// Autonomous Agent Runs - Persistent audit trail of all agent executions
export const autonomousAgentRuns = pgTable(
  "autonomous_agent_runs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    agentType: varchar("agent_type", { length: 50 }).notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    status: agentRunStatusEnum("status").notNull(),
    startedAt: timestamp("started_at").notNull(),
    completedAt: timestamp("completed_at"),
    eventsProcessed: integer("events_processed").default(0),
    alertsGenerated: integer("alerts_generated").default(0),
    evidenceCreated: integer("evidence_created").default(0),
    networksScanned: integer("networks_scanned").default(0),
    networksFailed: integer("networks_failed").default(0),
    summary: text("summary"),
    errorDetails: jsonb("error_details").$type<{
      errorMessage?: string;
      failedNetworks?: string[];
      stackTrace?: string;
    }>(),
    executionTimeMs: integer("execution_time_ms"),
    triggeredBy: varchar("triggered_by", { length: 50 }).default("scheduler"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    agentTypeIdx: index("agent_runs_agent_type_idx").on(table.agentType),
    orgProfileIdx: index("agent_runs_org_profile_idx").on(table.orgProfileId),
    statusIdx: index("agent_runs_status_idx").on(table.status),
    startedAtIdx: index("agent_runs_started_at_idx").on(table.startedAt),
  }),
);

export const insertAutonomousAgentRunSchema = createInsertSchema(autonomousAgentRuns).omit({
  id: true,
  createdAt: true,
});
export type InsertAutonomousAgentRun = z.infer<typeof insertAutonomousAgentRunSchema>;
export type AutonomousAgentRun = typeof autonomousAgentRuns.$inferSelect;

// ==================== PREDICTIVE COMPLIANCE AGENT ====================

// ==================== PREDICTIVE COMPLIANCE AGENT ====================

export const predictiveAlerts = pgTable(
  "predictive_alerts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    predictionType: predictionTypeEnum("prediction_type").notNull(),
    riskCategory: varchar("risk_category", { length: 100 }).notNull(),
    severity: predictionSeverityEnum("severity").notNull(),
    predictionConfidence: integer("prediction_confidence").notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description"),
    affectedControls: text("affected_controls").array(),
    recommendedActions: jsonb("recommended_actions")
      .$type<
        {
          priority: "urgent" | "high" | "medium" | "low";
          action: string;
          estimatedEffort: string;
          deadline?: string;
        }[]
      >()
      .default([]),
    predictedImpactDate: timestamp("predicted_impact_date"),
    status: predictiveAlertStatusEnum("status").default("new"),
    acknowledgedAt: timestamp("acknowledged_at"),
    acknowledgedBy: varchar("acknowledged_by"),
    resolvedAt: timestamp("resolved_at"),
    resolvedBy: varchar("resolved_by"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("predictive_alerts_org_profile_idx").on(table.orgProfileId),
    typeIdx: index("predictive_alerts_type_idx").on(table.predictionType),
    severityIdx: index("predictive_alerts_severity_idx").on(table.severity),
    statusIdx: index("predictive_alerts_status_idx").on(table.status),
    confidenceIdx: index("predictive_alerts_confidence_idx").on(table.predictionConfidence),
  }),
);

export const predictionModels = pgTable(
  "prediction_models",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    modelType: varchar("model_type", { length: 100 }).notNull(),
    accuracyScore: integer("accuracy_score").default(0),
    totalPredictions: integer("total_predictions").default(0),
    correctPredictions: integer("correct_predictions").default(0),
    lastTrainedAt: timestamp("last_trained_at"),
    isActive: boolean("is_active").default(true),
    config: jsonb("config").default({}),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    modelTypeIdx: index("prediction_models_type_idx").on(table.modelType),
    isActiveIdx: index("prediction_models_active_idx").on(table.isActive),
  }),
);

export const insertPredictiveAlertSchema = createInsertSchema(predictiveAlerts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPredictiveAlert = z.infer<typeof insertPredictiveAlertSchema>;
export type PredictiveAlert = typeof predictiveAlerts.$inferSelect;

export const insertPredictionModelSchema = createInsertSchema(predictionModels).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPredictionModel = z.infer<typeof insertPredictionModelSchema>;
export type PredictionModel = typeof predictionModels.$inferSelect;

// =====================================================
// Reseller Domain - Client Management & Data Persistence
// =====================================================

// =====================================================
// Reseller Domain - Client Management & Data Persistence
// =====================================================

export const resellerManagedClients = pgTable(
  "reseller_managed_clients",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    resellerId: varchar("reseller_id")
      .references(() => resellerPartners.id)
      .notNull(),
    clientName: varchar("client_name", { length: 255 }).notNull(),
    clientType: varchar("client_type", { length: 100 }),
    industry: varchar("industry", { length: 100 }),
    primaryContactName: varchar("primary_contact_name", { length: 255 }),
    primaryContactEmail: varchar("primary_contact_email", { length: 255 }),
    status: varchar("status", { length: 50 }).default("onboarding"),
    selectedFrameworks: text("selected_frameworks").array(),
    seatCount: integer("seat_count").default(1),
    userCapTotal: integer("user_cap_total").default(100),
    userCapEmployees: integer("user_cap_employees").default(0),
    userCapResellerStaff: integer("user_cap_reseller_staff").default(0),
    monthlyFee: integer("monthly_fee").default(5000),
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    resellerIdx: index("reseller_managed_clients_reseller_idx").on(table.resellerId),
    statusIdx: index("reseller_managed_clients_status_idx").on(table.status),
  }),
);

export const resellerOnboardingProgress = pgTable(
  "reseller_onboarding_progress",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    clientId: varchar("client_id")
      .references(() => resellerManagedClients.id, { onDelete: "cascade" })
      .notNull(),
    resellerId: varchar("reseller_id")
      .references(() => resellerPartners.id)
      .notNull(),
    phase: varchar("phase", { length: 50 }).notNull(),
    stepId: varchar("step_id", { length: 100 }).notNull(),
    stepTitle: varchar("step_title", { length: 255 }).notNull(),
    isCompleted: boolean("is_completed").default(false),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by", { length: 255 }),
    notes: text("notes"),
    version: integer("version").default(1),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    clientIdx: index("reseller_onboarding_client_idx").on(table.clientId),
    phaseIdx: index("reseller_onboarding_phase_idx").on(table.phase),
  }),
);

export const resellerGovernanceConfigs = pgTable(
  "reseller_governance_configs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    clientId: varchar("client_id")
      .references(() => resellerManagedClients.id, { onDelete: "cascade" })
      .notNull(),
    resellerId: varchar("reseller_id")
      .references(() => resellerPartners.id)
      .notNull(),
    entityScope: jsonb("entity_scope").default({}),
    riskProfile: jsonb("risk_profile").default({}),
    complianceRoadmap: jsonb("compliance_roadmap").default({}),
    dataClassification: jsonb("data_classification").default({}),
    reportingPreferences: jsonb("reporting_preferences").default({}),
    version: integer("version").default(1),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    clientIdx: index("reseller_governance_client_idx").on(table.clientId),
    versionIdx: index("reseller_governance_version_idx").on(table.version),
  }),
);

export const insertResellerManagedClientSchema = createInsertSchema(resellerManagedClients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertResellerManagedClient = z.infer<typeof insertResellerManagedClientSchema>;
export type ResellerManagedClient = typeof resellerManagedClients.$inferSelect;

export const insertResellerOnboardingProgressSchema = createInsertSchema(
  resellerOnboardingProgress,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertResellerOnboardingProgress = z.infer<
  typeof insertResellerOnboardingProgressSchema
>;
export type ResellerOnboardingProgress = typeof resellerOnboardingProgress.$inferSelect;

export const insertResellerGovernanceConfigSchema = createInsertSchema(
  resellerGovernanceConfigs,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertResellerGovernanceConfig = z.infer<typeof insertResellerGovernanceConfigSchema>;
export type ResellerGovernanceConfig = typeof resellerGovernanceConfigs.$inferSelect;

export const complaintStatusEnum = pgEnum("complaint_status", [
  "open",
  "under_review",
  "investigating",
  "resolved",
  "escalated",
  "closed",
]);

export const complaintSeverityEnum = pgEnum("complaint_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const privacyComplaints = pgTable(
  "privacy_complaints",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ticketNumber: varchar("ticket_number").unique().notNull(),
    complainantName: varchar("complainant_name").notNull(),
    complainantEmail: varchar("complainant_email").notNull(),
    complaintType: varchar("complaint_type").notNull(),
    description: text("description").notNull(),
    severity: complaintSeverityEnum("severity").default("medium"),
    status: complaintStatusEnum("status").default("open"),
    assignedTo: varchar("assigned_to"),
    jurisdiction: varchar("jurisdiction").default("gdpr"),
    relatedDsarId: varchar("related_dsar_id"),
    resolutionNotes: text("resolution_notes"),
    escalationReason: text("escalation_reason"),
    escalatedAt: timestamp("escalated_at"),
    resolvedAt: timestamp("resolved_at"),
    governanceSignoffId: integer("governance_signoff_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("privacy_complaints_org_profile_id_idx").on(table.orgProfileId),
    index("privacy_complaints_status_idx").on(table.status),
  ],
);

export const insertPrivacyComplaintSchema = createInsertSchema(privacyComplaints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPrivacyComplaint = z.infer<typeof insertPrivacyComplaintSchema>;
export type PrivacyComplaint = typeof privacyComplaints.$inferSelect;

export const retentionSchedules = pgTable(
  "retention_schedules",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    dataCategory: varchar("data_category").notNull(),
    dataDescription: text("data_description").notNull(),
    retentionPeriodDays: integer("retention_period_days").notNull(),
    legalBasis: varchar("legal_basis").notNull(),
    regulatoryReference: varchar("regulatory_reference"),
    storageLocation: varchar("storage_location"),
    disposalMethod: varchar("disposal_method").notNull(),
    lastReviewDate: timestamp("last_review_date"),
    nextReviewDate: timestamp("next_review_date"),
    reviewedBy: varchar("reviewed_by"),
    isAutomatedEnforcement: boolean("is_automated_enforcement").default(false),
    automationNotes: text("automation_notes"),
    status: varchar("status").notNull().default("active"),
    governanceSignoffId: integer("governance_signoff_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("retention_schedules_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertRetentionScheduleSchema = createInsertSchema(retentionSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRetentionSchedule = z.infer<typeof insertRetentionScheduleSchema>;
export type RetentionSchedule = typeof retentionSchedules.$inferSelect;

export const dataCorrectionPropagations = pgTable(
  "data_correction_propagations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ticketNumber: varchar("ticket_number").unique().notNull(),
    dataSubjectEmail: varchar("data_subject_email").notNull(),
    dataSubjectName: varchar("data_subject_name").notNull(),
    correctionDescription: text("correction_description").notNull(),
    fieldsAffected: text("fields_affected").notNull(),
    relatedDsarId: varchar("related_dsar_id"),
    thirdPartyRecipients: jsonb("third_party_recipients").default([]),
    notificationsSent: integer("notifications_sent").default(0),
    notificationsConfirmed: integer("notifications_confirmed").default(0),
    status: varchar("status").notNull().default("pending"),
    verifiedBy: varchar("verified_by"),
    verifiedAt: timestamp("verified_at"),
    governanceSignoffId: integer("governance_signoff_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("data_correction_propagations_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertDataCorrectionPropagationSchema = createInsertSchema(
  dataCorrectionPropagations,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
// ==================== SELF-HEALING & ORCHESTRATION ====================

/**
 * Tenant Lock Registry
 *
 * Part of the "Predictive Remediation" / Self-Healing Web.
 * Allows SecOps Agents to lock down a tenant's data access programmatically.
 */
export const tenantLockRegistry = pgTable(
  "tenant_lock_registry",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    lockType: varchar("lock_type").notNull(), // 'pii_breach', 'sovereignty_violation', 'malicious_intent'
    isLocked: boolean("is_locked").default(false),
    reason: text("reason"),
    lockedBy: varchar("locked_by"), // ID of the agent or user
    resolvedBy: varchar("resolved_by"),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("tenant_lock_registry_org_profile_idx").on(table.orgProfileId),
  }),
);

export const insertTenantLockRegistrySchema = createInsertSchema(tenantLockRegistry).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTenantLockRegistry = z.infer<typeof insertTenantLockRegistrySchema>;
export type TenantLockRegistry = typeof tenantLockRegistry.$inferSelect;

/**
 * Sub-Processor Registry: Subscribers & Objections
 *
 * Backs /api/legal/subprocessors/{subscribe,object}. Previously bootstrapped via
 * inline CREATE TABLE IF NOT EXISTS on each request; moved to Drizzle to align
 * with CC8.1 change-management expectations for SOC 2.
 */
export const subprocessorSubscriptions = pgTable(
  "subprocessor_subscriptions",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    emailIdx: index("subprocessor_subscriptions_email_idx").on(table.email),
    orgProfileIdx: index("subprocessor_subs_org_profile_idx").on(table.orgProfileId),
  }),
);

export const subprocessorObjections = pgTable(
  "subprocessor_objections",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    subProcessorId: varchar("sub_processor_id", { length: 255 }).notNull(),
    objectionReason: text("objection_reason").notNull(),
    contactEmail: varchar("contact_email", { length: 255 }).notNull(),
    objectionRef: varchar("objection_ref", { length: 50 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("subprocessor_obj_org_profile_idx").on(table.orgProfileId),
    refIdx: index("subprocessor_objections_ref_idx").on(table.objectionRef),
  }),
);

export const insertSubprocessorSubscriptionSchema = createInsertSchema(
  subprocessorSubscriptions,
).omit({
  id: true,
  createdAt: true,
});
export type InsertSubprocessorSubscription = z.infer<typeof insertSubprocessorSubscriptionSchema>;
export type SubprocessorSubscription = typeof subprocessorSubscriptions.$inferSelect;

export const insertSubprocessorObjectionSchema = createInsertSchema(subprocessorObjections).omit({
  id: true,
  createdAt: true,
});
export type InsertSubprocessorObjection = z.infer<typeof insertSubprocessorObjectionSchema>;
export type SubprocessorObjection = typeof subprocessorObjections.$inferSelect;

// Privacy Notices Table
export const privacyNotices = pgTable(
  "privacy_notices",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    type: privacyNoticeTypeEnum("type").notNull(),
    status: privacyNoticeStatusEnum("status").default("draft"),
    version: varchar("version").default("1.0"),
    language: varchar("language").default("en"),
    content: text("content"),
    lastUpdated: timestamp("last_updated").defaultNow(),
    nextReviewDate: timestamp("next_review_date"),
    publishedLocations: jsonb("published_locations"),
    viewCount: integer("view_count").default(0),
    regulations: jsonb("regulations"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_notices_org_idx").on(table.orgProfileId).where(sql`org_profile_id IS NOT NULL`),
    typeIdx: index("privacy_notices_type_idx").on(table.type),
    statusIdx: index("privacy_notices_status_idx").on(table.status),
  }),
);

// Privacy Properties Table
export const privacyProperties = pgTable(
  "privacy_properties",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    url: varchar("url").notNull(),
    type: varchar("type"), // e.g., "website", "mobile_app", "iot"
    lastScanned: timestamp("last_scanned"),
    status: varchar("status"),
    issues: jsonb("issues"),
    noticesFound: integer("notices_found").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_properties_org_idx").on(table.orgProfileId).where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Privacy Known Users Table
export const privacyKnownUsers = pgTable(
  "privacy_known_users",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    email: varchar("email").notNull(),
    externalId: varchar("external_id"),
    consentStatus: jsonb("consent_status"),
    gpcEnabled: boolean("gpc_enabled").default(false),
    lastActivity: timestamp("last_activity"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_known_users_org_idx").on(table.orgProfileId).where(sql`org_profile_id IS NOT NULL`),
    emailIdx: index("privacy_known_users_email_idx").on(table.email),
  }),
);

// Privacy GPC Signals Table
export const privacyGpcSignals = pgTable(
  "privacy_gpc_signals",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    signalType: varchar("signal_type").default("GPC"),
    origin: varchar("origin"),
    userAgent: text("user_agent"),
    payload: jsonb("payload"),
    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_gpc_signals_org_idx").on(table.orgProfileId).where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Privacy GPC Stats Table
export const privacyGpcStats = pgTable(
  "privacy_gpc_stats",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    date: date("date").notNull(),
    totalSignals: integer("total_signals").default(0),
    uniqueUsers: integer("unique_users").default(0),
    optOutCount: integer("opt_out_count").default(0),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_gpc_stats_org_idx").on(table.orgProfileId).where(sql`org_profile_id IS NOT NULL`),
    dateIdx: index("privacy_gpc_stats_date_idx").on(table.date),
  }),
);

// Zod schemas and types
export const insertPrivacyNoticeSchema = createInsertSchema(privacyNotices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PrivacyNotice = typeof privacyNotices.$inferSelect;
export type InsertPrivacyNotice = z.infer<typeof insertPrivacyNoticeSchema>;

export const insertPrivacyPropertySchema = createInsertSchema(privacyProperties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PrivacyProperty = typeof privacyProperties.$inferSelect;
export type InsertPrivacyProperty = z.infer<typeof insertPrivacyPropertySchema>;

export const insertPrivacyKnownUserSchema = createInsertSchema(privacyKnownUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PrivacyKnownUser = typeof privacyKnownUsers.$inferSelect;
export type InsertPrivacyKnownUser = z.infer<typeof insertPrivacyKnownUserSchema>;
