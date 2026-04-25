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
  automationTriggerEnum,
  lifecycleStageEnum,
  lifecycleTaskTypeEnum,
  onboardingModeEnum,
  orgMaturityEnum,
  playbookStatusEnum,
  pricingInquiryTierEnum,
  subscriptionTierEnum,
  users,
} from "./core";
import { resellerClientSubmissions, resellerPartners } from "./partner";

export const pricingInquiries = pgTable(
  "pricing_inquiries",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for Rule 6
    companyName: varchar("company_name").notNull(),
    contactName: varchar("contact_name").notNull(),
    email: varchar("email").notNull(),
    phone: varchar("phone"),
    tier: pricingInquiryTierEnum("tier").notNull(),
    companyType: varchar("company_type"), // CEX, DEX, NFT, DeFi, Layer2, etc.
    estimatedUsers: varchar("estimated_users"),
    currentChallenges: text("current_challenges"),
    timeline: varchar("timeline"),
    additionalServices: text("additional_services").array(),
    message: text("message"),
    status: varchar("status").default("new"), // new, contacted, qualified, proposal_sent, closed
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pricing_inquiries_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertPricingInquirySchema = createInsertSchema(pricingInquiries).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export type PricingInquiry = typeof pricingInquiries.$inferSelect;
export type InsertPricingInquiry = z.infer<typeof insertPricingInquirySchema>;

// Regulatory Intelligence Engine - Regulation Analyses

// ============================================
// PRIVACY LIFECYCLE ORCHESTRATOR TABLES
// ============================================

// Organization Profile - Central entity that feeds all other components
export const orgProfiles = pgTable("org_profiles", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  orgSlug: varchar("org_slug").unique(),
  industry: varchar("industry").notNull(),
  size: varchar("size").notNull(), // startup, small, medium, large, enterprise
  headquarters: varchar("headquarters"),
  companyType: varchar("company_type"), // defi_protocol, nft_marketplace, custody_provider, exchange, etc.
  description: text("description"),

  // Blockchain Footprint
  hasBlockchainOperations: boolean("has_blockchain_operations").default(false), // Whether org operates on blockchain
  blockchainTypes: text("blockchain_types").array(), // public, private, consortium
  primaryChains: text("primary_chains").array(), // ethereum, polygon, solana, etc.
  transactionVolume: varchar("transaction_volume"), // monthly estimate or "none"
  walletTypes: text("wallet_types").array(), // custodial, non-custodial, multi-sig
  smartContractsDeployed: boolean("smart_contracts_deployed").default(false),
  nftActivities: boolean("nft_activities").default(false),

  // Regulatory Exposure
  jurisdictions: text("jurisdictions").array(), // EU, US, APAC, etc.
  regulations: text("regulations").array(), // GDPR, CCPA, MiCA, etc.
  certifications: text("certifications").array(), // SOC2, ISO27001, etc.

  // Data Processing
  dataCategories: text("data_categories").array(), // PII types processed
  processingPurposes: text("processing_purposes").array(),
  dataSubjectTypes: text("data_subject_types").array(), // customers, employees, vendors
  piiVolume: varchar("pii_volume"), // minimal, moderate, high, critical
  crossBorderTransfers: boolean("cross_border_transfers").default(false),
  thirdPartyDataSharing: boolean("third_party_data_sharing").default(false),

  // Risk & Maturity
  riskTolerance: varchar("risk_tolerance"), // conservative, moderate, aggressive
  currentMaturityLevel: varchar("current_maturity_level"), // initial, developing, defined, managed, optimized
  targetMaturityLevel: varchar("target_maturity_level"),
  maturityLevel: orgMaturityEnum("maturity_level").default("nascent"),
  priorityAreas: text("priority_areas").array(), // dsar_management, incident_response, etc.
  businessDriver: text("business_driver"), // Stored from target_state step
  targetTimeline: varchar("target_timeline"), // Stored from target_state step
  // Lifecycle State
  currentStage: lifecycleStageEnum("current_stage").default("onboarding"),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),

  // Reseller Partner Linkage
  resellerPartnerId: varchar("reseller_partner_id").references(() => resellerPartners.id),
  resellerSubmissionId: varchar("reseller_submission_id").references(
    () => resellerClientSubmissions.id,
  ),
  provisionedViaReseller: boolean("provisioned_via_reseller").default(false),

  // Program Generation
  programGenerated: boolean("program_generated").default(false),
  programGeneratedAt: timestamp("program_generated_at"),

  // Progress Tracking
  overallProgress: integer("overall_progress").default(0),
  assessmentProgress: integer("assessment_progress").default(0),
  implementationProgress: integer("implementation_progress").default(0),
  monitoringProgress: integer("monitoring_progress").default(0),

  // Data Residency - Regional data center preference for compliance
  dataRegion: varchar("data_region"), // us-east, eu-west, uk-south, ap-southeast, me-central
  regionScope: varchar("region_scope").default("GLOBAL"), // GLOBAL or US_DOMESTIC

  // Time Zone - Used for SLA calculations, report timestamps, and notification scheduling
  timezone: varchar("timezone"), // IANA timezone identifier (e.g., America/New_York, Europe/London)

  // BigQuery Integration (Forensic Offload)
  bqProjectId: varchar("bq_project_id"),
  bqDataset: varchar("bq_dataset"),
  bqLocation: varchar("bq_location").default("US"),
  bqEnabled: boolean("bq_enabled").default(false),

  // [Phase 28] AI Sovereignty & Regional Guardrails
  aiSovereigntySettings: jsonb("ai_sovereignty_settings")
    .$type<{
      enforcementMode: "hard_block" | "warning";
      restrictedVendors: string[];
      allowedRegions: string[];
      requireLocalInference: boolean;
    }>()
    .default({
      enforcementMode: "hard_block",
      restrictedVendors: [],
      allowedRegions: [],
      requireLocalInference: false,
    }),

  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization Frameworks Tracker (Resource Limit Enforcement)
export const orgFrameworks = pgTable(
  "org_frameworks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    framework: varchar("framework").notNull(),
    isActive: boolean("is_active").default(true),
    addedAt: timestamp("added_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_frameworks_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    orgFrameworkUnique: unique("unique_org_framework").on(table.orgProfileId, table.framework),
  }),
);

// Dedicated Nodes Tracker (Resource Limit Enforcement)
export const dedicatedNodes = pgTable(
  "dedicated_nodes",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    nodeName: varchar("node_name").notNull(),
    nodeType: varchar("node_type").notNull(), // validator, full, rpc, archiver
    network: varchar("network").notNull(),
    status: varchar("status").default("provisioning"),
    provider: varchar("provider"), // aws, azure, gcp, bare-metal
    resourceSpecs: jsonb("resource_specs"), // cpu, ram, storage
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dedicated_nodes_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// File Uploads - Encrypted file storage with organization isolation

// File Uploads - Encrypted file storage with organization isolation
export const fileUploads = pgTable(
  "file_uploads",
  {
    id: varchar("id")
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // File Metadata
    filename: text("filename").notNull(), // Secure generated filename
    originalFilename: text("original_filename").notNull(), // Original user-provided filename
    mimetype: text("mimetype").notNull(),
    size: integer("size").notNull(), // Original file size in bytes
    encryptedSize: integer("encrypted_size").notNull(), // Encrypted file size in bytes
    filePath: text("file_path").notNull(), // Relative path within UPLOAD_DIR

    // Upload Context
    uploadedBy: varchar("uploaded_by").notNull(), // User ID who uploaded
    category: text("category").default("general"), // general, policy, evidence, report, etc.
    tags: jsonb("tags")
      .$type<string[]>()
      .default(sql`'[]'::jsonb`),

    // Encryption
    encryptionAlgorithm: text("encryption_algorithm").default("aes-256-gcm"),
    keyVersion: integer("key_version").default(1), // Encryption key version for rotation tracking
    lastRotatedAt: timestamp("last_rotated_at"), // Last time file was re-encrypted with new key
    rotationCount: integer("rotation_count").default(0), // Number of times file has been rotated

    // Lifecycle
    status: text("status").default("active"), // active, deleted
    uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
    lastAccessedAt: timestamp("last_accessed_at"),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("file_uploads_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("file_uploads_status_idx").on(table.status),
    categoryIdx: index("file_uploads_category_idx").on(table.category),
    keyVersionIdx: index("file_uploads_key_version_idx").on(table.keyVersion),
    lastRotatedAtIdx: index("file_uploads_last_rotated_at_idx").on(table.lastRotatedAt),
  }),
);

// File Encryption Key Rotations - Track key rotation operations for compliance

// File Encryption Key Rotations - Track key rotation operations for compliance
export const fileEncryptionKeyRotations = pgTable(
  "file_encryption_key_rotations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    keyVersion: integer("key_version").notNull(), // Version number of the new key
    rotationStatus: varchar("rotation_status").notNull().default("pending"), // pending, in_progress, completed, failed, rolled_back
    totalFiles: integer("total_files").notNull().default(0), // Total files to rotate
    filesRotated: integer("files_rotated").notNull().default(0), // Successfully rotated files
    filesFailed: integer("files_failed").notNull().default(0), // Failed rotations
    batchSize: integer("batch_size").notNull().default(100), // Files per batch
    startedAt: timestamp("started_at").defaultNow().notNull(), // When rotation started
    completedAt: timestamp("completed_at"), // When rotation completed
    failedAt: timestamp("failed_at"), // When rotation failed
    checkpointData: jsonb("checkpoint_data").default(sql`'{}'::jsonb`), // Resume checkpoint: {lastProcessedFileId, batchNumber, filesCompleted}
    errorLog: jsonb("error_log").default(sql`'[]'::jsonb`), // Array of error objects
    initiatedBy: varchar("initiated_by").notNull(), // User ID who started rotation
    rotationType: varchar("rotation_type").notNull().default("manual"), // manual, scheduled, emergency
    backupPath: text("backup_path"), // Path to backup before rotation
    verificationPassed: boolean("verification_passed"), // Post-rotation verification result
    verificationDetails: jsonb("verification_details"), // Detailed verification results
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index("file_encryption_key_rotations_status_idx").on(table.rotationStatus),
    startedAtIdx: index("file_encryption_key_rotations_started_at_idx").on(table.startedAt),
    keyVersionIdx: index("file_encryption_key_rotations_key_version_idx").on(table.keyVersion),
  }),
);

// Lifecycle Tasks - Unified task graph aggregating all work items

// Lifecycle Tasks - Unified task graph aggregating all work items
export const lifecycleTasks = pgTable(
  "lifecycle_tasks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Task Identity
    title: varchar("title").notNull(),
    description: text("description"),
    taskType: lifecycleTaskTypeEnum("task_type").notNull(),
    lifecycleStage: lifecycleStageEnum("lifecycle_stage").notNull(),

    // Source Reference (links to original module)
    sourceModule: varchar("source_module").notNull(), // pia, policy, playbook, dsar, incident, training, vendor
    sourceEntityId: varchar("source_entity_id"), // ID in source module
    sourceEntityType: varchar("source_entity_type"), // specific type within module

    // Priority & SLA
    priority: varchar("priority").default("medium"), // low, medium, high, critical
    slaHours: integer("sla_hours"),
    dueDate: timestamp("due_date"),

    // Dependencies
    dependsOn: text("depends_on").array(), // array of task IDs
    blockedBy: varchar("blocked_by"),
    blockedReason: text("blocked_reason"),

    // Assignment
    assignedTo: varchar("assigned_to").references(() => users.id),
    assignedAt: timestamp("assigned_at"),

    // Status
    status: playbookStatusEnum("status").default("not_started"),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by").references(() => users.id),

    // Automation
    automatedTask: boolean("automated_task").default(false),
    automationRuleId: varchar("automation_rule_id"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("lifecycle_tasks_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("lifecycle_tasks_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("lifecycle_tasks_status_idx").on(table.status),
    dueDateIdx: index("lifecycle_tasks_due_date_idx").on(table.dueDate),
  }),
);

// Automation Rules - Trigger-based task/workflow spawning

// Automation Rules - Trigger-based task/workflow spawning
export const automationRules = pgTable(
  "automation_rules",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    name: varchar("name").notNull(),
    description: text("description"),

    // Trigger Conditions
    triggerType: automationTriggerEnum("trigger_type").notNull(),
    triggerConditions: jsonb("trigger_conditions"), // Additional conditions as JSON

    // Actions to Execute
    actionType: varchar("action_type").notNull(), // create_task, spawn_playbook, send_notification, update_status
    actionConfig: jsonb("action_config").notNull(), // Action-specific configuration

    // Targeting
    targetLifecycleStage: lifecycleStageEnum("target_lifecycle_stage"),
    targetTaskType: lifecycleTaskTypeEnum("target_task_type"),

    // Status
    isActive: boolean("is_active").default(true),
    lastTriggeredAt: timestamp("last_triggered_at"),
    triggerCount: integer("trigger_count").default(0),

    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("automation_rules_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Automation Execution Log

// Automation Execution Log
export const automationLogs = pgTable(
  "automation_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    ruleId: varchar("rule_id")
      .references(() => automationRules.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    triggerEvent: varchar("trigger_event").notNull(),
    triggerData: jsonb("trigger_data"),

    actionTaken: varchar("action_taken").notNull(),
    resultData: jsonb("result_data"),

    success: boolean("success").default(true),
    errorMessage: text("error_message"),

    executedAt: timestamp("executed_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("automation_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgExecutedIdx: index("automation_logs_org_executed_idx")
      .on(table.orgProfileId, table.executedAt)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    ruleIdIdx: index("automation_logs_rule_id_idx").on(table.ruleId),
    executedAtIdx: index("automation_logs_executed_at_idx").on(table.executedAt),
  }),
);

// Lifecycle Stage Checkpoints - Track completion of each stage

// Lifecycle Stage Checkpoints - Track completion of each stage
export const lifecycleCheckpoints = pgTable(
  "lifecycle_checkpoints",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    stage: lifecycleStageEnum("stage").notNull(),

    // Completion Requirements
    requiredTasks: integer("required_tasks").default(0),
    completedTasks: integer("completed_tasks").default(0),
    progressPercent: integer("progress_percent").default(0),

    // Evidence & Attestation
    attestedBy: varchar("attested_by").references(() => users.id),
    attestedAt: timestamp("attested_at"),
    attestationNotes: text("attestation_notes"),
    evidenceLinks: text("evidence_links").array(),

    // Stage Transitions
    enteredAt: timestamp("entered_at"),
    completedAt: timestamp("completed_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("lifecycle_checkpoints_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStageIdx: index("lifecycle_checkpoints_org_stage_idx")
      .on(table.orgProfileId, table.stage)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    stageIdx: index("lifecycle_checkpoints_stage_idx").on(table.stage),
  }),
);

// Insert schemas

// Privacy Lifecycle Orchestrator Insert Schemas
export const insertOrgProfileSchema = createInsertSchema(orgProfiles).omit({
  id: true,
  overallProgress: true,
  assessmentProgress: true,
  implementationProgress: true,
  monitoringProgress: true,
  onboardingCompleted: true,
  onboardingCompletedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLifecycleTaskSchema = createInsertSchema(lifecycleTasks).omit({
  id: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAutomationRuleSchema = createInsertSchema(automationRules).omit({
  id: true,
  lastTriggeredAt: true,
  triggerCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAutomationLogSchema = createInsertSchema(automationLogs).omit({
  id: true,
  executedAt: true,
});

export const insertLifecycleCheckpointSchema = createInsertSchema(lifecycleCheckpoints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Relations
export const orgProfilesRelations = relations(orgProfiles, ({ many }) => ({
  users: many(users),
}));

export const usersRelations = relations(users, ({ one }) => ({
  orgProfile: one(orgProfiles, {
    fields: [users.orgProfileId],
    references: [orgProfiles.id],
  }),
}));

// Types
export type OrgProfile = typeof orgProfiles.$inferSelect;
export type InsertOrgProfile = z.infer<typeof insertOrgProfileSchema>;
export type LifecycleTask = typeof lifecycleTasks.$inferSelect;
export type InsertLifecycleTask = z.infer<typeof insertLifecycleTaskSchema>;
export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertAutomationRule = z.infer<typeof insertAutomationRuleSchema>;
export type AutomationLog = typeof automationLogs.$inferSelect;
export type InsertAutomationLog = z.infer<typeof insertAutomationLogSchema>;
export type LifecycleCheckpoint = typeof lifecycleCheckpoints.$inferSelect;
export type InsertLifecycleCheckpoint = z.infer<typeof insertLifecycleCheckpointSchema>;
export const insertOrgFrameworkSchema = createInsertSchema(orgFrameworks).omit({
  id: true,
  addedAt: true,
});
export const insertDedicatedNodeSchema = createInsertSchema(dedicatedNodes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type OrgFramework = typeof orgFrameworks.$inferSelect;
export type InsertOrgFramework = z.infer<typeof insertOrgFrameworkSchema>;
export type DedicatedNode = typeof dedicatedNodes.$inferSelect;
export type InsertDedicatedNode = z.infer<typeof insertDedicatedNodeSchema>;
