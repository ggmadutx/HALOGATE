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
  aiAgentAccessScopeEnum,
  aiAgentRiskLevelEnum,
  aiAgentSovereigntyStatusEnum,
  aiAgentStatusEnum,
  aiAgentTypeEnum,
  diagramTypeEnum,
  tenantDataExportStatusEnum,
  workflowModeUsageEnum,
} from "./core";
import { orgProfiles } from "./enterprise";

/**
 * Work Item Snoozes
 * Per-user snoozing of items in the unified Today inbox.
 * itemId is the composite work-item id (e.g. "incident-<uuid>", "dsar-<uuid>").
 */
export const workItemSnoozes = pgTable(
  "work_item_snoozes",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull(),
    itemId: varchar("item_id").notNull(),
    snoozedUntil: timestamp("snoozed_until").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userItemIdx: index("work_item_snoozes_user_item_idx").on(table.userId, table.itemId),
    userUntilIdx: index("work_item_snoozes_user_until_idx").on(table.userId, table.snoozedUntil),
  }),
);

export const insertWorkItemSnoozeSchema = createInsertSchema(workItemSnoozes).omit({
  id: true,
  createdAt: true,
});
export type InsertWorkItemSnooze = z.infer<typeof insertWorkItemSnoozeSchema>;
export type WorkItemSnooze = typeof workItemSnoozes.$inferSelect;

/**
 * Work Items projection table — the unified WorkItem primitive that downstream
 * features (assignment, audit, analytics) build on. Populated by the aggregator
 * sync function on each fetch (and may be backfilled by scheduled jobs).
 *
 * `id` is the composite work-item id (e.g. "incident-<uuid>"). It is stable
 * across syncs because the source id never changes for an underlying record.
 */
export const workItems = pgTable(
  "work_items",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
    source: varchar("source").notNull(),
    sourceId: varchar("source_id").notNull(),
    portal: varchar("portal").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    priority: varchar("priority").notNull(),
    urgencyBand: varchar("urgency_band").notNull(),
    href: text("href").notNull(),
    badge: varchar("badge"),
    dueAt: timestamp("due_at"),
    assignedTo: varchar("assigned_to"),
    ownerUserId: varchar("owner_user_id"),
    actions: jsonb("actions"),
    status: varchar("status").notNull().default("open"),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by"),
    syncedAt: timestamp("synced_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgPortalStatusIdx: index("work_items_org_portal_status_idx").on(
      table.orgProfileId,
      table.portal,
      table.status,
    ),
    assignedIdx: index("work_items_assigned_idx").on(table.orgProfileId, table.assignedTo),
    syncedIdx: index("work_items_synced_idx").on(table.orgProfileId, table.syncedAt),
  }),
);

export const insertWorkItemSchema = createInsertSchema(workItems).omit({
  syncedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertWorkItem = z.infer<typeof insertWorkItemSchema>;
export type WorkItemRow = typeof workItems.$inferSelect;

export const dismissedRecommendations = pgTable(
  "dismissed_recommendations",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    recommendationId: varchar("recommendation_id", { length: 255 }).notNull(),
    recommendationType: varchar("recommendation_type", { length: 100 }).notNull(),
    recommendationCategory: varchar("recommendation_category", { length: 100 }),
    dismissedAt: timestamp("dismissed_at").defaultNow().notNull(),
    reason: varchar("reason", { length: 500 }),
  },
  (table) => ({
    uniqueUserRecommendation: uniqueIndex("idx_user_recommendation_unique").on(
      table.userId,
      table.recommendationId,
    ),
    userOrgIdx: index("idx_dismissed_recommendations_user_org").on(
      table.userId,
      table.orgProfileId,
    ),
    orgIdx: index("idx_dismissed_recommendations_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dismissedAtIdx: index("idx_dismissed_recommendations_dismissed_at").on(table.dismissedAt),
  }),
);

export const insertDismissedRecommendationSchema = createInsertSchema(
  dismissedRecommendations,
).omit({
  id: true,
  dismissedAt: true,
});
export type InsertDismissedRecommendation = z.infer<typeof insertDismissedRecommendationSchema>;
export type DismissedRecommendation = typeof dismissedRecommendations.$inferSelect;

/**
 * Partner Coach Session Type Enum
 */

/**
 * Partner Coach Sessions
 * Tracks partner shadowing sessions for client support
 */

export const workflowModeUsage = pgTable(
  "workflow_mode_usage",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    mode: workflowModeUsageEnum("mode").notNull(),
    activatedAt: timestamp("activated_at").defaultNow().notNull(),
    deactivatedAt: timestamp("deactivated_at"),
    durationMinutes: integer("duration_minutes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_workflow_mode_usage_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdIdx: index("idx_workflow_mode_usage_user_id").on(table.userId),
    modeIdx: index("idx_workflow_mode_usage_mode").on(table.mode),
    activatedAtIdx: index("idx_workflow_mode_usage_activated_at").on(table.activatedAt),
    orgModeIdx: index("idx_workflow_mode_usage_org_mode")
      .on(table.orgProfileId, table.mode)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertWorkflowModeUsageSchema = createInsertSchema(workflowModeUsage).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertWorkflowModeUsage = z.infer<typeof insertWorkflowModeUsageSchema>;
export type WorkflowModeUsage = typeof workflowModeUsage.$inferSelect;

/**
 * Partner Branding Config
 * Stores white-label branding settings for Platinum partners' client trust centers
 */

// ============================================================================
// Free Data Risk Scanner - Public Tool for Lead Generation
// ============================================================================

export const publicScanResults = pgTable(
  "public_scan_results",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    scanId: varchar("scan_id").notNull().unique(), // Public-facing scan ID
    ipAddress: varchar("ip_address"), // For rate limiting
    companyDomain: varchar("company_domain"), // Extracted from email if provided
    contactEmail: varchar("contact_email"), // Optional - for follow-up
    fileName: varchar("file_name"),
    fileSize: integer("file_size"), // Bytes
    recordsScanned: integer("records_scanned").default(0),

    // PII Findings
    emailsFound: integer("emails_found").default(0),
    ssnFound: integer("ssn_found").default(0),
    creditCardsFound: integer("credit_cards_found").default(0),
    phoneNumbersFound: integer("phone_numbers_found").default(0),
    addressesFound: integer("addresses_found").default(0),
    namesFound: integer("names_found").default(0),
    dobFound: integer("dob_found").default(0),
    ipAddressesFound: integer("ip_addresses_found").default(0),
    otherPiiFound: integer("other_pii_found").default(0),

    // Risk Assessment
    totalPiiRecords: integer("total_pii_records").default(0),
    riskScore: integer("risk_score"), // 0-100
    riskLevel: varchar("risk_level"), // low, medium, high, critical
    toxicDataFound: boolean("toxic_data_found").default(false), // Unprotected SSN, credit cards

    // Conversion Tracking
    convertedToLead: boolean("converted_to_lead").default(false),
    demoRequested: boolean("demo_requested").default(false),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    scanIdIdx: index("public_scan_results_scan_id_idx").on(table.scanId),
    companyDomainIdx: index("public_scan_results_company_domain_idx").on(table.companyDomain),
    createdAtIdx: index("public_scan_results_created_at_idx").on(table.createdAt),
  }),
);

export const insertPublicScanResultSchema = createInsertSchema(publicScanResults).omit({
  id: true,
  createdAt: true,
});
export type InsertPublicScanResult = z.infer<typeof insertPublicScanResultSchema>;
export type PublicScanResult = typeof publicScanResults.$inferSelect;

// Aggregate metrics for VC dashboard

// Aggregate metrics for VC dashboard
export const scannerMetrics = pgTable("scanner_metrics", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  metricDate: date("metric_date").notNull().unique(),
  totalScans: integer("total_scans").default(0),
  uniqueCompanies: integer("unique_companies").default(0),
  totalDataScanned: numeric("total_data_scanned").default("0"), // Bytes
  totalPiiFound: integer("total_pii_found").default(0),
  toxicDataInstances: integer("toxic_data_instances").default(0),
  leadsGenerated: integer("leads_generated").default(0),
  demosRequested: integer("demos_requested").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertScannerMetricSchema = createInsertSchema(scannerMetrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertScannerMetric = z.infer<typeof insertScannerMetricSchema>;
export type ScannerMetric = typeof scannerMetrics.$inferSelect;

// ============================================
// Diagram Engine Tables
// ============================================

// ============================================
// Diagram Engine Tables
// ============================================

export const diagrams = pgTable(
  "diagrams",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    name: varchar("name").notNull(),
    type: diagramTypeEnum("type").notNull(),
    description: text("description"),
    thumbnail: text("thumbnail"),
    isTemplate: boolean("is_template").default(false),
    metadata: jsonb("metadata").default({}),
    createdBy: varchar("created_by"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("diagrams_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertDiagramSchema = createInsertSchema(diagrams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDiagram = z.infer<typeof insertDiagramSchema>;
export type Diagram = typeof diagrams.$inferSelect;

export const diagramNodes = pgTable("diagram_nodes", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  diagramId: varchar("diagram_id").notNull(),
  type: varchar("type").notNull(),
  positionX: integer("position_x").notNull().default(0),
  positionY: integer("position_y").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  data: jsonb("data").default({}),
  parentId: varchar("parent_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDiagramNodeSchema = createInsertSchema(diagramNodes).omit({
  id: true,
  createdAt: true,
});

export type InsertDiagramNode = z.infer<typeof insertDiagramNodeSchema>;
export type DiagramNode = typeof diagramNodes.$inferSelect;

export const diagramEdges = pgTable("diagram_edges", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  diagramId: varchar("diagram_id").notNull(),
  sourceNodeId: varchar("source_node_id").notNull(),
  targetNodeId: varchar("target_node_id").notNull(),
  type: varchar("type").default("default"),
  label: varchar("label"),
  data: jsonb("data").default({}),
  animated: boolean("animated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDiagramEdgeSchema = createInsertSchema(diagramEdges).omit({
  id: true,
  createdAt: true,
});

export type InsertDiagramEdge = z.infer<typeof insertDiagramEdgeSchema>;
export type DiagramEdge = typeof diagramEdges.$inferSelect;

// ============================================================================
// AI Agent Governance - Non-Human Identity Management & Control Mapping
// ============================================================================

// Enums for AI Agent Governance

// ============================================================================
// AI Agent Governance - Non-Human Identity Management & Control Mapping
// ============================================================================

// Enums for AI Agent Governance

// AI Agents Registry - Master registry of all AI agents in the organization

// AI Agents Registry - Master registry of all AI agents in the organization
export const aiAgents = pgTable(
  "ai_agents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    name: varchar("name").notNull(),
    description: text("description"),
    agentType: aiAgentTypeEnum("agent_type").notNull(),
    status: aiAgentStatusEnum("status").default("active"),
    riskLevel: aiAgentRiskLevelEnum("risk_level").default("medium"),
    accessScope: aiAgentAccessScopeEnum("access_scope").default("function_specific"),
    vendor: varchar("vendor"),
    version: varchar("version"),
    owner: varchar("owner"),
    department: varchar("department"),
    dataAccessDescription: text("data_access_description"),
    dataClassification: varchar("data_classification"),
    capabilities: text("capabilities").array(),
    hostedRegion: varchar("hosted_region"), // e.g., us-east-1, eu-central-1
    prohibitedJurisdictions: text("prohibited_jurisdictions").array(), // Jurisdictions where this agent is barred
    sovereigntyComplianceStatus: aiAgentSovereigntyStatusEnum(
      "sovereignty_compliance_status",
    ).default("compliant"),
    frameworksMapped: text("frameworks_mapped").array(),
    lastAssessmentDate: timestamp("last_assessment_date"),
    nextReviewDate: timestamp("next_review_date"),
    controlsImplemented: integer("controls_implemented").default(0),
    controlsTotal: integer("controls_total").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_ai_agents_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_ai_agents_status").on(table.status),
    index("idx_ai_agents_risk_level").on(table.riskLevel),
  ],
);

export const insertAiAgentSchema = createInsertSchema(aiAgents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAiAgent = z.infer<typeof insertAiAgentSchema>;
export type AiAgent = typeof aiAgents.$inferSelect;

// AI Agent Control Mappings - Maps agents to compliance frameworks and controls

// AI Agent Control Mappings - Maps agents to compliance frameworks and controls
export const aiAgentControlMappings = pgTable(
  "ai_agent_control_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    agentId: varchar("agent_id").references(() => aiAgents.id),
    framework: varchar("framework").notNull(),
    controlId: varchar("control_id").notNull(),
    controlTitle: varchar("control_title").notNull(),
    traditionalRequirement: text("traditional_requirement"),
    agentImplementation: text("agent_implementation"),
    implementationStatus: varchar("implementation_status").default("not_started"),
    evidenceDescription: text("evidence_description"),
    gap: text("gap"),
    priority: varchar("priority").default("medium"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_ai_agent_control_mappings_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_ai_agent_control_mappings_agent_id").on(table.agentId),
    index("idx_ai_agent_control_mappings_framework").on(table.framework),
  ],
);

export const insertAiAgentControlMappingSchema = createInsertSchema(aiAgentControlMappings).omit({
  id: true,
  createdAt: true,
});

export type InsertAiAgentControlMapping = z.infer<typeof insertAiAgentControlMappingSchema>;
export type AiAgentControlMapping = typeof aiAgentControlMappings.$inferSelect;

// AI Agent Audit Events - Tracks all agent decisions, actions, and access

// AI Agent Audit Events - Tracks all agent decisions, actions, and access
export const aiAgentAuditEvents = pgTable(
  "ai_agent_audit_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    agentId: varchar("agent_id").references(() => aiAgents.id),
    eventType: varchar("event_type").notNull(),
    description: text("description").notNull(),
    inputData: jsonb("input_data"),
    outputData: jsonb("output_data"),
    dataAccessed: text("data_accessed").array(),
    riskScore: integer("risk_score"),
    accountableUser: varchar("accountable_user"),
    reviewStatus: varchar("review_status").default("pending"),
    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => [
    index("idx_ai_agent_audit_events_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_ai_agent_audit_events_agent_id").on(table.agentId),
    index("idx_ai_agent_audit_events_event_type").on(table.eventType),
  ],
);

export const insertAiAgentAuditEventSchema = createInsertSchema(aiAgentAuditEvents).omit({
  id: true,
  timestamp: true,
});

export type InsertAiAgentAuditEvent = z.infer<typeof insertAiAgentAuditEventSchema>;
export type AiAgentAuditEvent = typeof aiAgentAuditEvents.$inferSelect;

// ============================================================================
// Compliance Rules - Dependency Inventory & Business Continuity
// ============================================================================

// ============================================================================
// Compliance Rules - Dependency Inventory & Business Continuity
// ============================================================================

export const dependencyInventory = pgTable(
  "dependency_inventory",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name", { length: 255 }).notNull(),
    version: varchar("version", { length: 100 }),
    type: varchar("type", { length: 50 }).notNull(),
    category: varchar("category", { length: 100 }),
    riskLevel: varchar("risk_level", { length: 20 }).default("medium"),
    dataAccessLevel: varchar("data_access_level", { length: 20 }).default("none"),
    hasDataProcessingAgreement: boolean("has_data_processing_agreement").default(false),
    dpaExpiresAt: timestamp("dpa_expires_at"),
    vendorSecurityAssessment: varchar("vendor_security_assessment", { length: 20 }),
    lastSecurityReview: timestamp("last_security_review"),
    nextReviewDue: timestamp("next_review_due"),
    complianceCertifications: text("compliance_certifications").array(),
    fallbackPlan: text("fallback_plan"),
    notes: text("notes"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("dep_inv_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("dep_inv_type_idx").on(table.type),
    index("dep_inv_risk_idx").on(table.riskLevel),
  ],
);

export const insertDependencyInventorySchema = createInsertSchema(dependencyInventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDependencyInventory = z.infer<typeof insertDependencyInventorySchema>;
export type DependencyInventory = typeof dependencyInventory.$inferSelect;

export const businessContinuityTargets = pgTable(
  "business_continuity_targets",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    systemName: varchar("system_name", { length: 255 }).notNull(),
    systemCategory: varchar("system_category", { length: 100 }),
    criticality: varchar("criticality", { length: 20 }).default("high"),
    rtoHours: integer("rto_hours").notNull(),
    rpoHours: integer("rpo_hours").notNull(),
    backupFrequency: varchar("backup_frequency", { length: 50 }),
    backupMethod: varchar("backup_method", { length: 100 }),
    lastBackupAt: timestamp("last_backup_at"),
    lastRestorationTest: timestamp("last_restoration_test"),
    nextDrillDate: timestamp("next_drill_date"),
    geographicRedundancy: boolean("geographic_redundancy").default(false),
    redundancyLocations: text("redundancy_locations").array(),
    status: varchar("status", { length: 20 }).default("active"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("bct_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("bct_criticality_idx").on(table.criticality),
  ],
);

export const insertBusinessContinuityTargetSchema = createInsertSchema(
  businessContinuityTargets,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBusinessContinuityTarget = z.infer<typeof insertBusinessContinuityTargetSchema>;
export type BusinessContinuityTarget = typeof businessContinuityTargets.$inferSelect;

// ============================================================================
// Statement of Applicability (SoA) - ISO 27001 Annex A Control Selection
// ============================================================================

// ============================================================================
// Tenant Data Portability - Org-level data aggregation and export
// ============================================================================

export const tenantDataExports = pgTable(
  "tenant_data_exports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    requestedBy: varchar("requested_by").notNull(),
    requestedByRole: varchar("requested_by_role").default("tenant"),
    partnerId: varchar("partner_id"),
    serviceType: varchar("service_type"),
    status: tenantDataExportStatusEnum("status").default("requested").notNull(),
    exportFormat: varchar("export_format").default("zip").notNull(),
    categories: jsonb("categories")
      .$type<string[]>()
      .default([
        "policies",
        "controls",
        "evidence",
        "risk_assessments",
        "audit_findings",
        "training_records",
        "dsar_history",
        "vendor_registry",
        "data_inventory",
        "consent_records",
        "capa",
        "bcdr",
        "incidents",
        "privacy_controls",
        "assessments",
        "documents",
      ]),
    totalRecords: integer("total_records"),
    fileSizeBytes: integer("file_size_bytes"),
    fileChecksum: varchar("file_checksum"),
    downloadUrl: text("download_url"),
    downloadCount: integer("download_count").default(0),
    expiresAt: timestamp("expires_at"),
    completedAt: timestamp("completed_at"),
    downloadedAt: timestamp("downloaded_at"),
    errorMessage: text("error_message"),
    manifest: jsonb("manifest").$type<Record<string, any>>(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("tde_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("tde_status_idx").on(table.status),
    requestedByIdx: index("tde_requested_by_idx").on(table.requestedBy),
  }),
);

export const insertTenantDataExportSchema = createInsertSchema(tenantDataExports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTenantDataExport = z.infer<typeof insertTenantDataExportSchema>;
export type TenantDataExport = typeof tenantDataExports.$inferSelect;

// ============================================================================
// Blockchain & Staking Compliance - Bridge Protocols, Restaking Validators
// ============================================================================

// ============================================================================
// Lightweight Analytics - Privacy-respecting page view tracking
// ============================================================================
export const navigationEvents = pgTable(
  "navigation_events",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id"),
    orgProfileId: varchar("org_profile_id"),
    eventType: varchar("event_type"),
    path: varchar("path").notNull(),
    durationMs: integer("duration_ms"),
    metadata: jsonb("metadata"),
    occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  },
  (table) => ({
    orgIdx: index("idx_navigation_events_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    occurredIdx: index("idx_navigation_events_occurred").on(table.occurredAt),
  }),
);

export const pageViews = pgTable("page_views", {
  id: serial("id").primaryKey(),
  path: text("path").notNull(),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// ============================================================================

// ============================================================================
// MiCA Compliance Modules - Whitepaper Governance, Reserve Assets,

// ============================================================================

// ============================================================================
// Backup Verification Logs - Enterprise audit readiness for managed DB
// ============================================================================

// ============================================================================
// Platform Status - Customer-Facing System Health
// ============================================================================

export const platformStatusServices = pgTable("platform_status_services", {
  id: serial("id").primaryKey(),
  serviceName: varchar("service_name").notNull(),
  serviceGroup: varchar("service_group").notNull().default("core"),
  status: varchar("status").notNull().default("operational"),
  statusMessage: text("status_message"),
  latencyMs: integer("latency_ms"),
  uptimePercent: varchar("uptime_percent").default("99.99"),
  lastCheckedAt: timestamp("last_checked_at").notNull().defaultNow(),
  displayOrder: integer("display_order").default(0),
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPlatformStatusServiceSchema = createInsertSchema(platformStatusServices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastCheckedAt: true,
});
export type PlatformStatusService = typeof platformStatusServices.$inferSelect;
export type InsertPlatformStatusService = z.infer<typeof insertPlatformStatusServiceSchema>;

export const platformIncidents = pgTable("platform_incidents", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  status: varchar("status").notNull().default("investigating"),
  impact: varchar("impact").notNull().default("minor"),
  affectedServices: jsonb("affected_services").$type<string[]>().default([]),
  updates: jsonb("updates")
    .$type<{ timestamp: string; message: string; status: string }[]>()
    .default([]),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPlatformIncidentSchema = createInsertSchema(platformIncidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PlatformIncident = typeof platformIncidents.$inferSelect;
export type InsertPlatformIncident = z.infer<typeof insertPlatformIncidentSchema>;

export const platformMaintenance = pgTable("platform_maintenance", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  status: varchar("status").notNull().default("scheduled"),
  affectedServices: jsonb("affected_services").$type<string[]>().default([]),
  scheduledStart: timestamp("scheduled_start").notNull(),
  scheduledEnd: timestamp("scheduled_end").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPlatformMaintenanceSchema = createInsertSchema(platformMaintenance).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PlatformMaintenance = typeof platformMaintenance.$inferSelect;
export type InsertPlatformMaintenance = z.infer<typeof insertPlatformMaintenanceSchema>;

// ============================================================================
// Customer Feedback - CSAT, Feature Requests, General Feedback
// ============================================================================

// ============================================================================
// Customer Feedback - CSAT, Feature Requests, General Feedback
// ============================================================================

export const customerFeedback = pgTable(
  "customer_feedback",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
    userId: varchar("user_id").notNull(),
    type: varchar("type").notNull().default("general"),
    rating: integer("rating"),
    message: text("message"),
    category: varchar("category"),
    source: varchar("source").notNull().default("general"),
    referenceId: varchar("reference_id"),
    status: varchar("status").notNull().default("submitted"),
    adminResponse: text("admin_response"),
    respondedAt: timestamp("responded_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgIdx: index("idx_customer_feedback_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    typeIdx: index("idx_customer_feedback_type").on(table.type),
  }),
);

export const insertCustomerFeedbackSchema = createInsertSchema(customerFeedback).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  respondedAt: true,
  adminResponse: true,
});
export type CustomerFeedback = typeof customerFeedback.$inferSelect;
export type InsertCustomerFeedback = z.infer<typeof insertCustomerFeedbackSchema>;

// ============================================================================
// Release Notes - What's New / Changelog
// ============================================================================

// ============================================================================
// Release Notes - What's New / Changelog
// ============================================================================

export const releaseNotes = pgTable("release_notes", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  category: varchar("category").notNull().default("feature"),
  version: varchar("version"),
  tags: jsonb("tags").$type<string[]>().default([]),
  isPinned: boolean("is_pinned").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  releasedAt: timestamp("released_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertReleaseNoteSchema = createInsertSchema(releaseNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type ReleaseNote = typeof releaseNotes.$inferSelect;
export type InsertReleaseNote = z.infer<typeof insertReleaseNoteSchema>;

export const releaseNoteReads = pgTable(
  "release_note_reads",
  {
    id: serial("id").primaryKey(),
    noteId: integer("note_id").notNull(),
    orgProfileId: varchar("org_profile_id").notNull(),
    userId: varchar("user_id").notNull(),
    readAt: timestamp("read_at").notNull().defaultNow(),
  },
  (table) => ({
    noteUserIdx: index("idx_release_note_reads_note_user").on(table.noteId, table.userId),
  }),
);

export const insertReleaseNoteReadSchema = createInsertSchema(releaseNoteReads).omit({
  id: true,
  readAt: true,
});
export type ReleaseNoteRead = typeof releaseNoteReads.$inferSelect;
export type InsertReleaseNoteRead = z.infer<typeof insertReleaseNoteReadSchema>;

// ============================================================================
// Cross-Platform Interconnectedness & Automation Engine
// ============================================================================

export const activityFeedSeverityEnum = pgEnum("activity_feed_severity", [
  "critical",
  "high",
  "medium",
  "low",
  "info",
]);

export const activityFeedPortalEnum = pgEnum("activity_feed_portal", [
  "admin",
  "partner",
  "tenant",
  "public",
  "system",
]);

export const integrationHealthStatusEnum = pgEnum("integration_health_status", [
  "healthy",
  "degraded",
  "down",
  "unknown",
]);

export const integrationCategoryEnum = pgEnum("integration_category", [
  "cloud",
  "ai",
  "blockchain",
  "payments",
  "identity",
  "monitoring",
  "email",
  "database",
]);

export const cascadeStepStatusEnum = pgEnum("cascade_step_status", [
  "pending",
  "running",
  "completed",
  "failed",
  "skipped",
]);

export const orchestrationStepTypeEnum = pgEnum("orchestration_step_type", [
  "action",
  "condition",
  "delay",
  "parallel",
  "cross_portal_event",
  "notification",
]);

export const orchestrationRunStatusEnum = pgEnum("orchestration_run_status", [
  "pending",
  "running",
  "completed",
  "failed",
  "cancelled",
  "paused",
]);

export const assignmentStrategyEnum = pgEnum("assignment_strategy", [
  "round_robin",
  "least_loaded",
  "skill_match",
  "sla_priority",
  "manual",
]);

export const crossPortalActivityFeed = pgTable(
  "cross_portal_activity_feed",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    portalSource: activityFeedPortalEnum("portal_source").notNull(),
    eventType: varchar("event_type", { length: 255 }).notNull(),
    severity: activityFeedSeverityEnum("severity").notNull().default("info"),
    actorId: varchar("actor_id", { length: 255 }),
    actorName: varchar("actor_name", { length: 255 }),
    actorRole: varchar("actor_role", { length: 100 }),
    action: varchar("action", { length: 255 }).notNull(),
    description: text("description").notNull(),
    targetEntityType: varchar("target_entity_type", { length: 100 }),
    targetEntityId: varchar("target_entity_id", { length: 255 }),
    targetEntityName: varchar("target_entity_name", { length: 255 }),
    targetPortal: activityFeedPortalEnum("target_portal"),
    metadata: jsonb("metadata"),
    isRead: boolean("is_read").default(false),
    correlationId: varchar("correlation_id", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    orgIdx: index("idx_activity_feed_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    portalIdx: index("idx_activity_feed_portal").on(table.portalSource),
    severityIdx: index("idx_activity_feed_severity").on(table.severity),
    createdAtIdx: index("idx_activity_feed_created_at").on(table.createdAt),
    orgPortalIdx: index("idx_activity_feed_org_portal")
      .on(table.orgProfileId, table.portalSource)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertCrossPortalActivityFeedSchema = createInsertSchema(crossPortalActivityFeed).omit(
  {
    id: true,
    createdAt: true,
  },
);
export type CrossPortalActivityFeedEntry = typeof crossPortalActivityFeed.$inferSelect;
export type InsertCrossPortalActivityFeedEntry = z.infer<
  typeof insertCrossPortalActivityFeedSchema
>;

export const cascadeWorkflowDefinitions = pgTable(
  "cascade_workflow_definitions",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    triggerEventType: varchar("trigger_event_type", { length: 255 }).notNull(),
    triggerConditions: jsonb("trigger_conditions"),
    steps: jsonb("steps").notNull(),
    isActive: boolean("is_active").default(true),
    priority: integer("priority").default(5),
    createdBy: varchar("created_by", { length: 255 }),
    executionCount: integer("execution_count").default(0),
    lastExecutedAt: timestamp("last_executed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    triggerIdx: index("idx_cascade_def_trigger").on(table.triggerEventType),
    activeIdx: index("idx_cascade_def_active").on(table.isActive),
  }),
);

export const insertCascadeWorkflowDefinitionSchema = createInsertSchema(
  cascadeWorkflowDefinitions,
).omit({
  id: true,
  executionCount: true,
  lastExecutedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type CascadeWorkflowDefinition = typeof cascadeWorkflowDefinitions.$inferSelect;
export type InsertCascadeWorkflowDefinition = z.infer<typeof insertCascadeWorkflowDefinitionSchema>;

export const cascadeWorkflowExecutions = pgTable(
  "cascade_workflow_executions",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    definitionId: varchar("definition_id", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    triggerEventId: varchar("trigger_event_id", { length: 255 }),
    triggerEventType: varchar("trigger_event_type", { length: 255 }).notNull(),
    triggerPayload: jsonb("trigger_payload"),
    status: orchestrationRunStatusEnum("status").notNull().default("pending"),
    stepsCompleted: integer("steps_completed").default(0),
    totalSteps: integer("total_steps").default(0),
    stepResults: jsonb("step_results"),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    defIdx: index("idx_cascade_exec_def").on(table.definitionId),
    orgIdx: index("idx_cascade_exec_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("idx_cascade_exec_status").on(table.status),
  }),
);

export const insertCascadeWorkflowExecutionSchema = createInsertSchema(
  cascadeWorkflowExecutions,
).omit({
  id: true,
  stepsCompleted: true,
  stepResults: true,
  completedAt: true,
});
export type CascadeWorkflowExecution = typeof cascadeWorkflowExecutions.$inferSelect;
export type InsertCascadeWorkflowExecution = z.infer<typeof insertCascadeWorkflowExecutionSchema>;

export const integrationHealthChecks = pgTable(
  "integration_health_checks",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    serviceName: varchar("service_name", { length: 255 }).notNull(),
    serviceCategory: integrationCategoryEnum("service_category").notNull(),
    displayName: varchar("display_name", { length: 255 }).notNull(),
    status: integrationHealthStatusEnum("status").notNull().default("unknown"),
    latencyMs: integer("latency_ms"),
    lastCheckedAt: timestamp("last_checked_at").defaultNow().notNull(),
    lastHealthyAt: timestamp("last_healthy_at"),
    errorMessage: text("error_message"),
    errorCount: integer("error_count").default(0),
    consecutiveFailures: integer("consecutive_failures").default(0),
    metadata: jsonb("metadata"),
    isEnabled: boolean("is_enabled").default(true),
    checkIntervalSeconds: integer("check_interval_seconds").default(300),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    serviceNameIdx: uniqueIndex("idx_health_service_name").on(table.serviceName),
    categoryIdx: index("idx_health_category").on(table.serviceCategory),
    statusIdx: index("idx_health_status").on(table.status),
  }),
);

export const insertIntegrationHealthCheckSchema = createInsertSchema(integrationHealthChecks).omit({
  id: true,
  lastHealthyAt: true,
  errorCount: true,
  consecutiveFailures: true,
  createdAt: true,
  updatedAt: true,
});
export type IntegrationHealthCheck = typeof integrationHealthChecks.$inferSelect;
export type InsertIntegrationHealthCheck = z.infer<typeof insertIntegrationHealthCheckSchema>;

export const workflowOrchestrations = pgTable(
  "workflow_orchestrations",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    triggerType: varchar("trigger_type", { length: 255 }),
    triggerConditions: jsonb("trigger_conditions"),
    isActive: boolean("is_active").default(true),
    isTemplate: boolean("is_template").default(false),
    version: integer("version").default(1),
    createdBy: varchar("created_by", { length: 255 }),
    executionCount: integer("execution_count").default(0),
    lastExecutedAt: timestamp("last_executed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    activeIdx: index("idx_orchestration_active").on(table.isActive),
    templateIdx: index("idx_orchestration_template").on(table.isTemplate),
    orgIdx: index("idx_orchestration_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertWorkflowOrchestrationSchema = createInsertSchema(workflowOrchestrations).omit({
  id: true,
  executionCount: true,
  lastExecutedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type WorkflowOrchestration = typeof workflowOrchestrations.$inferSelect;
export type InsertWorkflowOrchestration = z.infer<typeof insertWorkflowOrchestrationSchema>;

export const workflowOrchestrationSteps = pgTable(
  "workflow_orchestration_steps",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    orchestrationId: varchar("orchestration_id", { length: 255 }).notNull(),
    stepOrder: integer("step_order").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    stepType: orchestrationStepTypeEnum("step_type").notNull(),
    targetPortal: activityFeedPortalEnum("target_portal"),
    actionType: varchar("action_type", { length: 255 }),
    actionConfig: jsonb("action_config"),
    conditionExpression: text("condition_expression"),
    delaySeconds: integer("delay_seconds"),
    onFailure: varchar("on_failure", { length: 50 }).default("stop"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    orchIdx: index("idx_orch_step_orchestration").on(table.orchestrationId),
    orderIdx: index("idx_orch_step_order").on(table.orchestrationId, table.stepOrder),
  }),
);

export const insertWorkflowOrchestrationStepSchema = createInsertSchema(
  workflowOrchestrationSteps,
).omit({
  id: true,
  createdAt: true,
});
export type WorkflowOrchestrationStep = typeof workflowOrchestrationSteps.$inferSelect;
export type InsertWorkflowOrchestrationStep = z.infer<typeof insertWorkflowOrchestrationStepSchema>;

export const workflowOrchestrationRuns = pgTable(
  "workflow_orchestration_runs",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orchestrationId: varchar("orchestration_id", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    status: orchestrationRunStatusEnum("status").notNull().default("pending"),
    currentStepOrder: integer("current_step_order").default(0),
    totalSteps: integer("total_steps").default(0),
    stepResults: jsonb("step_results"),
    triggerData: jsonb("trigger_data"),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    orchIdx: index("idx_orch_run_orchestration").on(table.orchestrationId),
    orgIdx: index("idx_orch_run_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("idx_orch_run_status").on(table.status),
  }),
);

export const insertWorkflowOrchestrationRunSchema = createInsertSchema(
  workflowOrchestrationRuns,
).omit({
  id: true,
  currentStepOrder: true,
  stepResults: true,
  completedAt: true,
});
export type WorkflowOrchestrationRun = typeof workflowOrchestrationRuns.$inferSelect;
export type InsertWorkflowOrchestrationRun = z.infer<typeof insertWorkflowOrchestrationRunSchema>;

export const smartAssignmentRules = pgTable(
  "smart_assignment_rules",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    entityType: varchar("entity_type", { length: 100 }).notNull(),
    strategy: assignmentStrategyEnum("strategy").notNull().default("least_loaded"),
    conditions: jsonb("conditions"),
    targetRoles: text("target_roles").array(),
    priority: integer("priority").default(5),
    slaHours: integer("sla_hours"),
    escalationHours: integer("escalation_hours"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    entityIdx: index("idx_assignment_entity").on(table.entityType),
    activeIdx: index("idx_assignment_active").on(table.isActive),
  }),
);

export const insertSmartAssignmentRuleSchema = createInsertSchema(smartAssignmentRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type SmartAssignmentRule = typeof smartAssignmentRules.$inferSelect;
export type InsertSmartAssignmentRule = z.infer<typeof insertSmartAssignmentRuleSchema>;

export const agentWorkload = pgTable(
  "agent_workload",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    userId: varchar("user_id", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    userName: varchar("user_name", { length: 255 }),
    userRole: varchar("user_role", { length: 100 }),
    openTasks: integer("open_tasks").default(0),
    activeIncidents: integer("active_incidents").default(0),
    pendingDsars: integer("pending_dsars").default(0),
    pendingEscalations: integer("pending_escalations").default(0),
    totalWorkloadScore: integer("total_workload_score").default(0),
    lastAssignedAt: timestamp("last_assigned_at"),
    isAvailable: boolean("is_available").default(true),
    skills: text("skills").array(),
    maxCapacity: integer("max_capacity").default(20),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: uniqueIndex("idx_workload_user").on(table.userId),
    orgIdx: index("idx_workload_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    scoreIdx: index("idx_workload_score").on(table.totalWorkloadScore),
    availableIdx: index("idx_workload_available").on(table.isAvailable),
  }),
);

export const insertAgentWorkloadSchema = createInsertSchema(agentWorkload).omit({
  id: true,
  updatedAt: true,
});
export type AgentWorkload = typeof agentWorkload.$inferSelect;
export type InsertAgentWorkload = z.infer<typeof insertAgentWorkloadSchema>;

// Platform-wide admin settings — single persisted row keyed by id='global'
export const platformSettings = pgTable("platform_settings", {
  id: varchar("id", { length: 50 }).primaryKey().default("global"),
  maintenanceMode: boolean("maintenance_mode").default(false).notNull(),
  maintenanceMessage: text("maintenance_message")
    .default("The platform is currently undergoing scheduled maintenance. Please check back soon.")
    .notNull(),
  apiRateLimit: integer("api_rate_limit").default(1000).notNull(),
  sessionTimeout: integer("session_timeout").default(30).notNull(),
  maxConcurrentUsers: integer("max_concurrent_users").default(500).notNull(),
  debugMode: boolean("debug_mode").default(false).notNull(),
  logLevel: varchar("log_level", { length: 20 }).default("info").notNull(),
  backupFrequency: varchar("backup_frequency", { length: 20 }).default("daily").notNull(),
  dataRetentionDays: integer("data_retention_days").default(90).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: varchar("updated_by", { length: 255 }),
});

export type PlatformSettings = typeof platformSettings.$inferSelect;

// Pre-flight audit check history
export const preFlightCheckResults = pgTable(
  "pre_flight_check_results",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgId: varchar("org_id").notNull(),
    framework: varchar("framework"),
    overallReadiness: integer("overall_readiness").notNull(),
    status: varchar("status").notNull(), // ready, needs_work, critical_gaps
    checksPassed: integer("checks_passed").notNull(),
    checksTotal: integer("checks_total").notNull(),
    summary: jsonb("summary")
      .notNull()
      .default(sql`'{}'::jsonb`),
    runAt: timestamp("run_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("idx_pre_flight_check_results_org_id").on(table.orgId),
    runAtIdx: index("idx_pre_flight_check_results_run_at").on(table.runAt),
  }),
);

// Template deployment tracking
export const templateDeployments = pgTable(
  "template_deployments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    userId: varchar("user_id"),
    templateId: varchar("template_id").notNull(),
    templateName: varchar("template_name").notNull(),
    templateType: varchar("template_type").notNull(), // policy, assessment
    deployedAt: timestamp("deployed_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("template_deployments_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    templateIdx: index("template_deployments_template_idx").on(table.templateId),
  }),
);

export const syntheticMonitoringResults = pgTable(
  "synthetic_monitoring_results",
  {
    id: serial("id").primaryKey(),
    transactionType: varchar("transaction_type", { length: 100 }).notNull(),
    success: boolean("success").notNull(),
    durationMs: integer("duration_ms").notNull(),
    error: text("error"),
    details: jsonb("details"),
    executedAt: timestamp("executed_at").defaultNow().notNull(),
  },
  (table) => ({
    executedAtIdx: index("idx_synthetic_monitoring_executed_at").on(table.executedAt),
    typeIdx: index("idx_synthetic_monitoring_type").on(table.transactionType),
    successIdx: index("idx_synthetic_monitoring_success").on(table.success),
  }),
);

export const insertSyntheticMonitoringResultSchema = createInsertSchema(
  syntheticMonitoringResults,
).omit({
  id: true,
  executedAt: true,
});

export type InsertSyntheticMonitoringResult = z.infer<typeof insertSyntheticMonitoringResultSchema>;
export type SyntheticMonitoringResult = typeof syntheticMonitoringResults.$inferSelect;

// ============================================================================
// AI Governance Enforcement - Platform-wide Active Guardrails (MILA Stage 2)
// ============================================================================

export const platformPolicyRuleTypeEnum = pgEnum("platform_policy_rule_type", [
  "model_restrict",
  "topic_deny",
  "jurisdiction_restrict",
  "sensitivity_trigger",
]);

export const platformEnforcementTierEnum = pgEnum("platform_enforcement_tier", [
  "log_only",
  "advisory",
  "justification_required",
  "hard_block",
]);

export const platformFailureModeEnum = pgEnum("platform_failure_mode", [
  "fail_open",
  "fail_closed",
]);

export const platformGovernancePolicies = pgTable(
  "platform_governance_policies",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    name: varchar("name", { length: 255 }).notNull(),
    ruleType: platformPolicyRuleTypeEnum("rule_type").notNull(),
    enforcementTier: platformEnforcementTierEnum("enforcement_tier").notNull().default("log_only"),
    failureMode: platformFailureModeEnum("failure_mode").notNull().default("fail_open"),
    configuration: jsonb("configuration").notNull().default({}),
    isActive: boolean("is_active").default(true).notNull(),
    isDryRun: boolean("is_dry_run").default(false).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    ruleTypeIdx: index("idx_platform_policy_rule_type").on(table.ruleType),
    tierIdx: index("idx_platform_policy_tier").on(table.enforcementTier),
    activeIdx: index("idx_platform_policy_active").on(table.isActive),
  }),
);

export const policyViolationLogs = pgTable(
  "policy_violation_logs",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => nanoid()),
    policyId: varchar("policy_id", { length: 255 }).references(() => platformGovernancePolicies.id),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    userId: varchar("user_id", { length: 255 }),
    agentType: varchar("agent_type", { length: 100 }).notNull(),
    actionAttempted: text("action_attempted").notNull(),
    enforcementAction: platformEnforcementTierEnum("enforcement_action").notNull(),
    justification: text("justification"),
    isOverride: boolean("is_override").default(false),
    metadata: jsonb("metadata"),
    occurredAt: timestamp("occurred_at").defaultNow().notNull(),
  },
  (table) => ({
    policyIdx: index("idx_violation_policy").on(table.policyId),
    orgIdx: index("idx_violation_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    occurredIdx: index("idx_violation_occurred").on(table.occurredAt),
  }),
);

export const insertPlatformGovernancePolicySchema = createInsertSchema(
  platformGovernancePolicies,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPolicyViolationLogSchema = createInsertSchema(policyViolationLogs).omit({
  id: true,
  occurredAt: true,
});

export type PlatformGovernancePolicy = typeof platformGovernancePolicies.$inferSelect;
export type InsertPlatformGovernancePolicy = z.infer<typeof insertPlatformGovernancePolicySchema>;
export type PolicyViolationLog = typeof policyViolationLogs.$inferSelect;
export type InsertPolicyViolationLog = z.infer<typeof insertPolicyViolationLogSchema>;
