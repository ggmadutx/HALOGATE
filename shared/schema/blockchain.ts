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
  attestationDocTypeEnum,
  attestationStatusEnum,
  calendarEventTypeEnum,
  chainEvidenceTypeEnum,
  chainNetworkEnum,
  cocSignatoryStatusEnum,
  cocStatusEnum,
  dpaEngagementStatusEnum,
  monitoringBodyStatusEnum,
  signatureTypeEnum,
  stakeholderTypeEnum,
  users,
  zkCircuitTypeEnum,
  zkProofRequestStatusEnum,
  zkProofStatusEnum,
} from "./core";
import { evidenceRequirements, orgProfiles } from "./enterprise";

// ============================================
// MODULE 1: MiCA/DORA COMPLIANCE
// ============================================

export const travelRuleTransmissions = pgTable(
  "travel_rule_transmissions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    transactionHash: varchar("transaction_hash"),
    originatorName: varchar("originator_name"),
    originatorAddress: varchar("originator_address"),
    beneficiaryName: varchar("beneficiary_name"),
    beneficiaryAddress: varchar("beneficiary_address"),
    amount: varchar("amount"),
    currency: varchar("currency"),
    transmissionStatus: varchar("transmission_status").default("pending"),
    counterpartyVasp: varchar("counterparty_vasp"),
    transmittedAt: timestamp("transmitted_at"),
    receivedAt: timestamp("received_at"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("travel_rule_transmissions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("travel_rule_transmissions_org_status_idx")
      .on(table.orgProfileId, table.transmissionStatus)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    transmissionStatusIdx: index("travel_rule_transmissions_status_idx").on(
      table.transmissionStatus,
    ),
    transactionHashIdx: index("travel_rule_transmissions_tx_hash_idx").on(table.transactionHash),
  }),
);

// ============================================
// MODULE 2: COMPLIANCE CALENDAR
// ============================================

// ============================================
// MODULE 2: COMPLIANCE CALENDAR
// ============================================

export const complianceEvents = pgTable(
  "compliance_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title").notNull(),
    description: text("description"),
    eventType: calendarEventTypeEnum("event_type").notNull(),
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date"),
    isAllDay: boolean("is_all_day").default(false),
    isRecurring: boolean("is_recurring").default(false),
    recurrenceRule: varchar("recurrence_rule"),
    relatedEntityType: varchar("related_entity_type"),
    relatedEntityId: varchar("related_entity_id"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    status: varchar("status").default("upcoming"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("compliance_events_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    startDateIdx: index("compliance_events_start_date_idx").on(table.startDate), // Query by date
    eventTypeIdx: index("compliance_events_event_type_idx").on(table.eventType), // Query by type
  }),
);

export const complianceReminders = pgTable("compliance_reminders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => complianceEvents.id),
  reminderDate: timestamp("reminder_date").notNull(),
  reminderType: varchar("reminder_type").default("email"),
  sent: boolean("sent").default(false),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// MODULE 3: BLOCKCHAIN ANALYTICS
// ============================================

export const insertTravelRuleTransmissionSchema = createInsertSchema(travelRuleTransmissions).omit({
  id: true,
  createdAt: true,
});
export const insertComplianceEventSchema = createInsertSchema(complianceEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertComplianceReminderSchema = createInsertSchema(complianceReminders).omit({
  id: true,
  createdAt: true,
});
export type TravelRuleTransmission = typeof travelRuleTransmissions.$inferSelect;
export type InsertTravelRuleTransmission = z.infer<typeof insertTravelRuleTransmissionSchema>;
export type ComplianceEvent = typeof complianceEvents.$inferSelect;
export type InsertComplianceEvent = z.infer<typeof insertComplianceEventSchema>;
export type ComplianceReminder = typeof complianceReminders.$inferSelect;
export type InsertComplianceReminder = z.infer<typeof insertComplianceReminderSchema>;

// ============================================================================
// DIGITAL SIGNATURE SYSTEM
// Policy attestation, document signing, and audit trail
// ============================================================================

/**
 * Digital Signatures
 * Stores captured signature data with verification metadata
 */
export const digitalSignatures = pgTable(
  "digital_signatures",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    signatureType: signatureTypeEnum("signature_type").notNull(),
    signatureData: text("signature_data").notNull(), // Base64 encoded for drawn/uploaded, plain text for typed
    typedName: varchar("typed_name", { length: 255 }), // For typed signatures
    signedAt: timestamp("signed_at").defaultNow().notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    geoLocation: varchar("geo_location", { length: 255 }),
    verificationHash: varchar("verification_hash", { length: 64 }), // SHA-256 hash for tamper detection
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_digital_signatures_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdIdx: index("idx_digital_signatures_user_id").on(table.userId),
    signedAtIdx: index("idx_digital_signatures_signed_at").on(table.signedAt),
  }),
);

export const insertDigitalSignatureSchema = createInsertSchema(digitalSignatures).omit({
  id: true,
  signedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDigitalSignature = z.infer<typeof insertDigitalSignatureSchema>;
export type DigitalSignature = typeof digitalSignatures.$inferSelect;

/**
 * Attestation Requests
 * Documents or policies requiring user signatures
 */
export const attestationRequests = pgTable(
  "attestation_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    documentType: attestationDocTypeEnum("document_type").notNull(),
    documentId: varchar("document_id", { length: 255 }), // Reference to policy/DPIA/etc
    documentTitle: varchar("document_title", { length: 500 }).notNull(),
    documentVersion: varchar("document_version", { length: 50 }),
    documentContent: text("document_content"), // Full content or summary for review
    documentUrl: varchar("document_url", { length: 1000 }), // Link to full document
    requestedByUserId: varchar("requested_by_user_id", { length: 255 }).notNull(),
    assignedToUserId: varchar("assigned_to_user_id", { length: 255 }).notNull(),
    status: attestationStatusEnum("status").default("pending").notNull(),
    dueDate: timestamp("due_date"),
    signatureId: varchar("signature_id", { length: 255 }).references(() => digitalSignatures.id),
    signedAt: timestamp("signed_at"),
    declineReason: text("decline_reason"),
    remindersSent: integer("reminders_sent").default(0),
    lastReminderAt: timestamp("last_reminder_at"),
    attestationStatement: text("attestation_statement").default(
      "I have read, understand, and agree to comply with this document.",
    ),
    requiresComment: boolean("requires_comment").default(false),
    signerComment: text("signer_comment"),
    priority: varchar("priority", { length: 20 }).default("normal"), // low, normal, high, critical
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_attestation_requests_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    assignedToIdx: index("idx_attestation_requests_assigned_to").on(table.assignedToUserId),
    statusIdx: index("idx_attestation_requests_status").on(table.status),
    dueDateIdx: index("idx_attestation_requests_due_date").on(table.dueDate),
    documentTypeIdx: index("idx_attestation_requests_doc_type").on(table.documentType),
    documentIdIdx: index("idx_attestation_requests_document_id").on(table.documentId),
  }),
);

export const insertAttestationRequestSchema = createInsertSchema(attestationRequests).omit({
  id: true,
  signatureId: true,
  signedAt: true,
  remindersSent: true,
  lastReminderAt: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAttestationRequest = z.infer<typeof insertAttestationRequestSchema>;
export type AttestationRequest = typeof attestationRequests.$inferSelect;

/**
 * Signature Audit Log
 * Immutable trail of all signature-related events
 */
export const signatureAuditLog = pgTable(
  "signature_audit_log",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    attestationId: varchar("attestation_id", { length: 255 }).references(
      () => attestationRequests.id,
    ),
    signatureId: varchar("signature_id", { length: 255 }).references(() => digitalSignatures.id),
    eventType: varchar("event_type", { length: 50 }).notNull(), // created, viewed, signed, declined, reminded, verified, exported
    eventDescription: text("event_description").notNull(),
    actorUserId: varchar("actor_user_id", { length: 255 }),
    actorName: varchar("actor_name", { length: 255 }),
    actorEmail: varchar("actor_email", { length: 255 }),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    eventTimestamp: timestamp("event_timestamp").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_signature_audit_log_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    attestationIdIdx: index("idx_signature_audit_log_attestation_id").on(table.attestationId),
    signatureIdIdx: index("idx_signature_audit_log_signature_id").on(table.signatureId),
    eventTypeIdx: index("idx_signature_audit_log_event_type").on(table.eventType),
    eventTimestampIdx: index("idx_signature_audit_log_timestamp").on(table.eventTimestamp),
  }),
);

export const insertSignatureAuditLogSchema = createInsertSchema(signatureAuditLog).omit({
  id: true,
  eventTimestamp: true,
});
export type InsertSignatureAuditLog = z.infer<typeof insertSignatureAuditLogSchema>;
export type SignatureAuditLog = typeof signatureAuditLog.$inferSelect;

// ============================================================================
// CHAIN EVIDENCE MESH - Live Blockchain Connectivity
// Multi-chain evidence ingestion, storage, and audit trails
// ============================================================================

// ============================================================================
// CHAIN EVIDENCE MESH - Live Blockchain Connectivity
// Multi-chain evidence ingestion, storage, and audit trails
// ============================================================================

/**
 * Chain Evidence Records
 * Stores captured blockchain evidence with cryptographic verification
 */
export const chainEvidence = pgTable(
  "chain_evidence",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    network: chainNetworkEnum("network").notNull(),
    evidenceType: chainEvidenceTypeEnum("evidence_type").notNull(),
    subjectAddress: varchar("subject_address", { length: 255 }),
    txHash: varchar("tx_hash", { length: 255 }),
    blockNumber: integer("block_number"),
    blockHash: varchar("block_hash", { length: 255 }),
    blockTimestamp: timestamp("block_timestamp"),
    dataHash: varchar("data_hash", { length: 128 }).notNull(), // SHA-256 hash for verification
    merkleRoot: varchar("merkle_root", { length: 128 }),
    rawPayload: jsonb("raw_payload").$type<Record<string, unknown>>(),
    normalizedData: jsonb("normalized_data").$type<Record<string, unknown>>(),
    capturedAt: timestamp("captured_at").defaultNow().notNull(),
    capturedBy: varchar("captured_by", { length: 255 }).default("halogate-chain-connector"),
    retentionExpiry: timestamp("retention_expiry"),
    isVerified: boolean("is_verified").default(false),
    verifiedAt: timestamp("verified_at"),
    complianceUse: text("compliance_use").array(), // travel_rule, reserve_proof, audit_trail, etc.
    previousHash: varchar("previous_hash", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_chain_evidence_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    networkIdx: index("idx_chain_evidence_network").on(table.network),
    typeIdx: index("idx_chain_evidence_type").on(table.evidenceType),
    addressIdx: index("idx_chain_evidence_address").on(table.subjectAddress),
    txHashIdx: index("idx_chain_evidence_tx_hash").on(table.txHash),
    blockNumberIdx: index("idx_chain_evidence_block_number").on(table.blockNumber),
    capturedAtIdx: index("idx_chain_evidence_captured_at").on(table.capturedAt),
    dataHashIdx: index("idx_chain_evidence_data_hash").on(table.dataHash),
  }),
);

export const insertChainEvidenceSchema = createInsertSchema(chainEvidence).omit({
  id: true,
  capturedAt: true,
  createdAt: true,
});
export type InsertChainEvidence = z.infer<typeof insertChainEvidenceSchema>;
export type ChainEvidenceRecord = typeof chainEvidence.$inferSelect;

/**
 * Monitored Addresses
 * Addresses being actively monitored for compliance purposes
 */
export const monitoredAddresses = pgTable(
  "monitored_addresses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    address: varchar("address", { length: 255 }).notNull(),
    network: chainNetworkEnum("network").notNull(),
    label: varchar("label", { length: 255 }),
    addressType: varchar("address_type", { length: 50 }), // wallet, contract, exchange, custodian
    riskLevel: varchar("risk_level", { length: 20 }).default("unknown"), // low, medium, high, critical, unknown
    monitoringPurpose: text("monitoring_purpose").array(), // aml, travel_rule, reserve, sanctions
    lastSyncAt: timestamp("last_sync_at"),
    lastBalance: varchar("last_balance", { length: 78 }),
    lastBalanceFormatted: varchar("last_balance_formatted", { length: 50 }),
    lastBlockNumber: integer("last_block_number"),
    transactionCount: integer("transaction_count").default(0),
    alertThreshold: jsonb("alert_threshold").$type<{
      balanceBelow?: string;
      balanceAbove?: string;
      inactivityDays?: number;
      largeTransactionThreshold?: string;
    }>(),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_monitored_addresses_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    addressIdx: index("idx_monitored_addresses_address").on(table.address),
    networkIdx: index("idx_monitored_addresses_network").on(table.network),
    isActiveIdx: index("idx_monitored_addresses_is_active").on(table.isActive),
    addressNetworkUnique: unique("unique_monitored_address_network").on(
      table.address,
      table.network,
      table.orgProfileId,
    ),
  }),
);

export const insertMonitoredAddressSchema = createInsertSchema(monitoredAddresses).omit({
  id: true,
  lastSyncAt: true,
  lastBalance: true,
  lastBalanceFormatted: true,
  lastBlockNumber: true,
  transactionCount: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMonitoredAddress = z.infer<typeof insertMonitoredAddressSchema>;
export type MonitoredAddress = typeof monitoredAddresses.$inferSelect;

/**
 * Chain Network Status
 * Tracks health and sync status of connected blockchain networks
 */
export const chainNetworkStatus = pgTable("chain_network_status", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  network: chainNetworkEnum("network").notNull().unique(),
  status: varchar("status", { length: 20 }).default("unknown"), // healthy, degraded, offline, unknown
  lastBlockNumber: integer("last_block_number"),
  lastBlockTimestamp: timestamp("last_block_timestamp"),
  lastHealthCheck: timestamp("last_health_check"),
  avgResponseTimeMs: integer("avg_response_time_ms"),
  errorCount24h: integer("error_count_24h").default(0),
  successCount24h: integer("success_count_24h").default(0),
  transactionsIngested: integer("transactions_ingested").default(0),
  evidenceRecordsCreated: integer("evidence_records_created").default(0),
  addressesMonitored: integer("addresses_monitored").default(0),
  providerHealth: jsonb("provider_health").$type<
    Array<{
      providerId: string;
      status: string;
      responseTimeMs: number;
      lastCheck: string;
    }>
  >(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertChainNetworkStatusSchema = createInsertSchema(chainNetworkStatus).omit({
  id: true,
  updatedAt: true,
});
export type InsertChainNetworkStatus = z.infer<typeof insertChainNetworkStatusSchema>;
export type ChainNetworkStatus = typeof chainNetworkStatus.$inferSelect;

// ============================================================================
// ZERO-KNOWLEDGE COMPLIANCE PROOFS
// Enables proving compliance without revealing sensitive data
// ============================================================================

// ============================================================================
// ZERO-KNOWLEDGE COMPLIANCE PROOFS
// Enables proving compliance without revealing sensitive data
// ============================================================================

/**
 * ZK Circuits
 * Defines available zero-knowledge proof circuit types
 */
export const zkCircuits = pgTable(
  "zk_circuits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    circuitType: zkCircuitTypeEnum("circuit_type").notNull(),
    version: varchar("version", { length: 50 }).notNull().default("1.0.0"),
    isActive: boolean("is_active").default(true),
    publicInputsSchema: jsonb("public_inputs_schema").$type<Record<string, unknown>>(),
    verificationKeyHash: varchar("verification_key_hash", { length: 128 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("zk_circuits_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    circuitTypeIdx: index("idx_zk_circuits_circuit_type").on(table.circuitType),
    isActiveIdx: index("idx_zk_circuits_is_active").on(table.isActive),
    nameVersionUnique: unique("unique_zk_circuit_name_version").on(table.name, table.version),
  }),
);

export const insertZkCircuitSchema = createInsertSchema(zkCircuits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertZkCircuit = z.infer<typeof insertZkCircuitSchema>;
export type ZkCircuit = typeof zkCircuits.$inferSelect;

/**
 * ZK Proofs
 * Stores generated zero-knowledge proofs
 */
export const zkProofs = pgTable(
  "zk_proofs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    proofType: zkCircuitTypeEnum("proof_type").notNull(),
    circuitId: varchar("circuit_id", { length: 255 }).references(() => zkCircuits.id),
    publicInputs: jsonb("public_inputs").$type<Record<string, unknown>>().notNull(),
    proofData: text("proof_data").notNull(),
    proofHash: varchar("proof_hash", { length: 128 }),
    verificationStatus: zkProofStatusEnum("verification_status").default("pending"),
    verificationResult: jsonb("verification_result").$type<{
      isValid: boolean;
      verifiedAt: string;
      verifierAddress?: string;
      notes?: string;
    }>(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
    verifiedAt: timestamp("verified_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_zk_proofs_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    proofTypeIdx: index("idx_zk_proofs_proof_type").on(table.proofType),
    circuitIdIdx: index("idx_zk_proofs_circuit_id").on(table.circuitId),
    verificationStatusIdx: index("idx_zk_proofs_verification_status").on(table.verificationStatus),
    createdAtIdx: index("idx_zk_proofs_created_at").on(table.createdAt),
    proofHashIdx: index("idx_zk_proofs_proof_hash").on(table.proofHash),
  }),
);

export const insertZkProofSchema = createInsertSchema(zkProofs).omit({
  id: true,
  proofHash: true,
  verificationResult: true,
  createdAt: true,
  verifiedAt: true,
});
export type InsertZkProof = z.infer<typeof insertZkProofSchema>;
export type ZkProof = typeof zkProofs.$inferSelect;

/**
 * Proof Requests
 * Tracks requests for ZK proof generation
 */
export const proofRequests = pgTable(
  "proof_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    requesterId: varchar("requester_id", { length: 255 }).notNull(),
    proofType: zkCircuitTypeEnum("proof_type").notNull(),
    status: zkProofRequestStatusEnum("status").default("pending"),
    requestData: jsonb("request_data").$type<Record<string, unknown>>().notNull(),
    proofId: varchar("proof_id", { length: 255 }).references(() => zkProofs.id),
    errorMessage: text("error_message"),
    processingTimeMs: integer("processing_time_ms"),
    createdAt: timestamp("created_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_proof_requests_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    requesterIdIdx: index("idx_proof_requests_requester_id").on(table.requesterId),
    proofTypeIdx: index("idx_proof_requests_proof_type").on(table.proofType),
    statusIdx: index("idx_proof_requests_status").on(table.status),
    proofIdIdx: index("idx_proof_requests_proof_id").on(table.proofId),
    createdAtIdx: index("idx_proof_requests_created_at").on(table.createdAt),
  }),
);

export const insertProofRequestSchema = createInsertSchema(proofRequests).omit({
  id: true,
  proofId: true,
  errorMessage: true,
  processingTimeMs: true,
  createdAt: true,
  completedAt: true,
});
export type InsertProofRequest = z.infer<typeof insertProofRequestSchema>;
export type ProofRequest = typeof proofRequests.$inferSelect;

// ============================================================================
// GDPR ARTICLE 40 CODE OF CONDUCT
// Blockchain Industry-Specific GDPR Code of Conduct System
// ============================================================================

// ============================================================================
// GDPR ARTICLE 40 CODE OF CONDUCT
// Blockchain Industry-Specific GDPR Code of Conduct System
// ============================================================================

export const codeOfConductDrafts = pgTable(
  "code_of_conduct_drafts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: varchar("title", { length: 500 }).notNull(),
    version: varchar("version", { length: 50 }).notNull().default("1.0"),
    status: cocStatusEnum("status").default("draft"),
    content: jsonb("content").$type<{
      introduction?: string;
      objectives?: string[];
      legalBasis?: string;
      definitions?: Record<string, string>;
    }>(),
    frameworkScope: text("framework_scope"),
    submissionDate: timestamp("submission_date"),
    monitoringBody: varchar("monitoring_body", { length: 500 }),
    leadAuthority: varchar("lead_authority", { length: 500 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    statusIdx: index("idx_coc_drafts_status").on(table.status),
    createdAtIdx: index("idx_coc_drafts_created_at").on(table.createdAt),
  }),
);

export const insertCodeOfConductDraftSchema = createInsertSchema(codeOfConductDrafts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCodeOfConductDraft = z.infer<typeof insertCodeOfConductDraftSchema>;
export type CodeOfConductDraft = typeof codeOfConductDrafts.$inferSelect;

export const cocSections = pgTable(
  "coc_sections",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cocId: varchar("coc_id", { length: 255 })
      .notNull()
      .references(() => codeOfConductDrafts.id, { onDelete: "cascade" }),
    sectionNumber: varchar("section_number", { length: 20 }).notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    content: text("content"),
    requirements: jsonb("requirements").$type<
      Array<{
        id: string;
        description: string;
        mandatory: boolean;
        implementationGuidance?: string;
        evidenceRequirements?: string[];
      }>
    >(),
    orderIndex: integer("order_index").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    cocIdIdx: index("idx_coc_sections_coc_id").on(table.cocId),
    orderIdx: index("idx_coc_sections_order").on(table.cocId, table.orderIndex),
  }),
);

export const insertCocSectionSchema = createInsertSchema(cocSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCocSection = z.infer<typeof insertCocSectionSchema>;
export type CocSection = typeof cocSections.$inferSelect;

export const cocSignatories = pgTable(
  "coc_signatories",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cocId: varchar("coc_id", { length: 255 })
      .notNull()
      .references(() => codeOfConductDrafts.id, { onDelete: "cascade" }),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    organizationName: varchar("organization_name", { length: 500 }).notNull(),
    organizationType: varchar("organization_type", { length: 100 }),
    contactName: varchar("contact_name", { length: 255 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    signedAt: timestamp("signed_at"),
    complianceStatus: cocSignatoryStatusEnum("compliance_status").default("pending"),
    lastAssessmentDate: timestamp("last_assessment_date"),
    nextAssessmentDue: timestamp("next_assessment_due"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    cocIdIdx: index("idx_coc_signatories_coc_id").on(table.cocId),
    orgProfileIdIdx: index("idx_coc_signatories_org_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("idx_coc_signatories_status").on(table.complianceStatus),
  }),
);

export const insertCocSignatorySchema = createInsertSchema(cocSignatories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCocSignatory = z.infer<typeof insertCocSignatorySchema>;
export type CocSignatory = typeof cocSignatories.$inferSelect;

// DPA Engagement Tracking

// DPA Engagement Tracking

export const dpaEngagements = pgTable(
  "dpa_engagements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cocId: varchar("coc_id", { length: 255 }).references(() => codeOfConductDrafts.id, {
      onDelete: "cascade",
    }),
    dpaName: varchar("dpa_name", { length: 500 }).notNull(),
    dpaCountry: varchar("dpa_country", { length: 100 }).notNull(),
    dpaRegion: varchar("dpa_region", { length: 100 }),
    status: dpaEngagementStatusEnum("status").default("initial_contact"),
    priority: varchar("priority", { length: 20 }).default("medium"),
    initialContactDate: timestamp("initial_contact_date"),
    lastContactDate: timestamp("last_contact_date"),
    submissionDate: timestamp("submission_date"),
    responseDate: timestamp("response_date"),
    approvalDate: timestamp("approval_date"),
    contactPerson: varchar("contact_person", { length: 255 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    notes: text("notes"),
    meetingHistory: jsonb("meeting_history").$type<
      Array<{
        date: string;
        type: string;
        attendees: string[];
        summary: string;
        outcomes: string[];
      }>
    >(),
    feedback: jsonb("feedback").$type<
      Array<{
        date: string;
        category: string;
        comment: string;
        resolved: boolean;
      }>
    >(),
    documents: jsonb("documents").$type<
      Array<{
        id: string;
        name: string;
        type: string;
        uploadedAt: string;
        url: string;
      }>
    >(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    cocIdIdx: index("idx_dpa_engagements_coc_id").on(table.cocId),
    statusIdx: index("idx_dpa_engagements_status").on(table.status),
    countryIdx: index("idx_dpa_engagements_country").on(table.dpaCountry),
    priorityIdx: index("idx_dpa_engagements_priority").on(table.priority),
    // Prevent duplicate DPA engagements for the same CoC + DPA
    uniqueDpaPerCoc: uniqueIndex("idx_dpa_engagements_unique").on(table.cocId, table.dpaName),
  }),
);

export const insertDpaEngagementSchema = createInsertSchema(dpaEngagements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDpaEngagement = z.infer<typeof insertDpaEngagementSchema>;
export type DpaEngagement = typeof dpaEngagements.$inferSelect;

// Industry Stakeholder Consultations

// Industry Stakeholder Consultations

export const stakeholderConsultations = pgTable(
  "stakeholder_consultations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cocId: varchar("coc_id", { length: 255 }).references(() => codeOfConductDrafts.id, {
      onDelete: "cascade",
    }),
    organizationName: varchar("organization_name", { length: 500 }).notNull(),
    stakeholderType: stakeholderTypeEnum("stakeholder_type").notNull(),
    contactName: varchar("contact_name", { length: 255 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    contactRole: varchar("contact_role", { length: 255 }),
    consultationRound: integer("consultation_round").default(1),
    consultationDate: timestamp("consultation_date"),
    feedbackReceived: boolean("feedback_received").default(false),
    feedbackDate: timestamp("feedback_date"),
    feedback: text("feedback"),
    supportLevel: varchar("support_level", { length: 50 }),
    willingToSign: boolean("willing_to_sign").default(false),
    concerns: jsonb("concerns").$type<
      Array<{
        section: string;
        requirement: string;
        concern: string;
        severity: string;
        resolved: boolean;
      }>
    >(),
    followUpRequired: boolean("follow_up_required").default(false),
    followUpNotes: text("follow_up_notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    cocIdIdx: index("idx_stakeholder_consultations_coc_id").on(table.cocId),
    roundIdx: index("idx_stakeholder_consultations_round").on(table.consultationRound),
    typeIdx: index("idx_stakeholder_consultations_type").on(table.stakeholderType),
    // Prevent duplicate consultations for the same CoC + organization + round
    uniqueStakeholderPerRound: uniqueIndex("idx_stakeholder_consultations_unique").on(
      table.cocId,
      table.organizationName,
      table.consultationRound,
    ),
  }),
);

export const insertStakeholderConsultationSchema = createInsertSchema(
  stakeholderConsultations,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertStakeholderConsultation = z.infer<typeof insertStakeholderConsultationSchema>;
export type StakeholderConsultation = typeof stakeholderConsultations.$inferSelect;

// Monitoring Body Candidates

// Monitoring Body Candidates

export const monitoringBodyCandidates = pgTable(
  "monitoring_body_candidates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cocId: varchar("coc_id", { length: 255 }).references(() => codeOfConductDrafts.id, {
      onDelete: "cascade",
    }),
    organizationName: varchar("organization_name", { length: 500 }).notNull(),
    country: varchar("country", { length: 100 }).notNull(),
    accreditationBody: varchar("accreditation_body", { length: 500 }),
    accreditationNumber: varchar("accreditation_number", { length: 255 }),
    status: monitoringBodyStatusEnum("status").default("identified"),
    contactPerson: varchar("contact_person", { length: 255 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    contactPhone: varchar("contact_phone", { length: 100 }),
    website: varchar("website", { length: 500 }),
    expertise: jsonb("expertise").$type<string[]>(),
    previousCodes: jsonb("previous_codes").$type<
      Array<{
        code: string;
        industry: string;
        year: string;
      }>
    >(),
    rfpSentDate: timestamp("rfp_sent_date"),
    proposalReceivedDate: timestamp("proposal_received_date"),
    proposalDocument: varchar("proposal_document", { length: 500 }),
    estimatedAnnualFee: integer("estimated_annual_fee"),
    evaluationScore: integer("evaluation_score"),
    evaluationNotes: text("evaluation_notes"),
    strengths: jsonb("strengths").$type<string[]>(),
    weaknesses: jsonb("weaknesses").$type<string[]>(),
    shortlistReason: text("shortlist_reason"),
    rejectionReason: text("rejection_reason"),
    contractDate: timestamp("contract_date"),
    contractDocument: varchar("contract_document", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    cocIdIdx: index("idx_monitoring_body_candidates_coc_id").on(table.cocId),
    statusIdx: index("idx_monitoring_body_candidates_status").on(table.status),
    countryIdx: index("idx_monitoring_body_candidates_country").on(table.country),
  }),
);

export const insertMonitoringBodyCandidateSchema = createInsertSchema(
  monitoringBodyCandidates,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMonitoringBodyCandidate = z.infer<typeof insertMonitoringBodyCandidateSchema>;
export type MonitoringBodyCandidate = typeof monitoringBodyCandidates.$inferSelect;

// ============================================================================
// Sprint 2.2: Service Layer Tables (Migrated from stubs)
// ============================================================================

// Evidence Library - Document and evidence management
// Note: Uses existing evidenceStatusEnum from line 7251

// ============================================================================
// Blockchain & Staking Compliance - Bridge Protocols, Restaking Validators
// ============================================================================

export const bridgeProtocols = pgTable("bridge_protocols", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  protocolType: varchar("protocol_type").notNull(),
  supportedChains: text("supported_chains")
    .array()
    .default(sql`'{}'::text[]`),
  tvlUsd: numeric("tvl_usd").default("0"),
  securityScore: integer("security_score").default(50),
  auditStatus: varchar("audit_status").default("pending"),
  lastAuditDate: timestamp("last_audit_date"),
  knownVulnerabilities: integer("known_vulnerabilities").default(0),
  incidentCount: integer("incident_count").default(0),
  riskLevel: varchar("risk_level").default("medium"),
  monitoringEnabled: boolean("monitoring_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBridgeProtocolsSchema = createInsertSchema(bridgeProtocols).omit({
  id: true,
  createdAt: true,
});
export type InsertBridgeProtocols = z.infer<typeof insertBridgeProtocolsSchema>;
export type BridgeProtocols = typeof bridgeProtocols.$inferSelect;

export const bridgeIncidents = pgTable("bridge_incidents", {
  id: serial("id").primaryKey(),
  bridgeId: integer("bridge_id"),
  incidentType: varchar("incident_type").notNull(),
  severity: varchar("severity").notNull(),
  description: text("description"),
  affectedChains: text("affected_chains")
    .array()
    .default(sql`'{}'::text[]`),
  fundsAtRisk: numeric("funds_at_risk").default("0"),
  fundsLost: numeric("funds_lost").default("0"),
  rootCause: text("root_cause"),
  remediationStatus: varchar("remediation_status").default("investigating"),
  incidentDate: timestamp("incident_date").defaultNow(),
  resolvedDate: timestamp("resolved_date"),
  lessonsLearned: text("lessons_learned"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBridgeIncidentsSchema = createInsertSchema(bridgeIncidents).omit({
  id: true,
  incidentDate: true,
  createdAt: true,
});
export type InsertBridgeIncidents = z.infer<typeof insertBridgeIncidentsSchema>;
export type BridgeIncidents = typeof bridgeIncidents.$inferSelect;

export const bridgeRiskAssessments = pgTable("bridge_risk_assessments", {
  id: serial("id").primaryKey(),
  bridgeId: integer("bridge_id"),
  assessmentType: varchar("assessment_type").notNull(),
  riskCategory: varchar("risk_category").notNull(),
  riskScore: integer("risk_score").default(50),
  likelihood: varchar("likelihood").default("medium"),
  impact: varchar("impact").default("medium"),
  mitigations: text("mitigations")
    .array()
    .default(sql`'{}'::text[]`),
  residualRisk: integer("residual_risk").default(25),
  assessor: varchar("assessor"),
  assessmentDate: timestamp("assessment_date").defaultNow(),
  nextReviewDate: timestamp("next_review_date"),
  status: varchar("status").default("active"),
});

export const insertBridgeRiskAssessmentsSchema = createInsertSchema(bridgeRiskAssessments).omit({
  id: true,
  assessmentDate: true,
});
export type InsertBridgeRiskAssessments = z.infer<typeof insertBridgeRiskAssessmentsSchema>;
export type BridgeRiskAssessments = typeof bridgeRiskAssessments.$inferSelect;

export const restakingProtocols = pgTable("restaking_protocols", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  protocolType: varchar("protocol_type").notNull(),
  underlyingAsset: varchar("underlying_asset"),
  baseChain: varchar("base_chain"),
  tvlUsd: numeric("tvl_usd").default("0"),
  apyCurrent: numeric("apy_current").default("0"),
  validatorCount: integer("validator_count").default(0),
  slashingRiskScore: integer("slashing_risk_score").default(50),
  regulatoryStatus: varchar("regulatory_status").default("unclassified"),
  securitiesRisk: varchar("securities_risk").default("medium"),
  howeyTestScore: integer("howey_test_score").default(50),
  complianceStatus: varchar("compliance_status").default("pending_review"),
  monitoringEnabled: boolean("monitoring_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRestakingProtocolsSchema = createInsertSchema(restakingProtocols).omit({
  id: true,
  createdAt: true,
});
export type InsertRestakingProtocols = z.infer<typeof insertRestakingProtocolsSchema>;
export type RestakingProtocols = typeof restakingProtocols.$inferSelect;

export const restakingValidators = pgTable("restaking_validators", {
  id: serial("id").primaryKey(),
  protocolId: integer("protocol_id"),
  validatorAddress: varchar("validator_address").notNull(),
  operatorName: varchar("operator_name"),
  stakeAmount: numeric("stake_amount").default("0"),
  performanceScore: integer("performance_score").default(100),
  uptimePercentage: numeric("uptime_percentage").default("100"),
  slashingEvents: integer("slashing_events").default(0),
  lastSlashingDate: timestamp("last_slashing_date"),
  complianceVerified: boolean("compliance_verified").default(false),
  kycStatus: varchar("kyc_status").default("pending"),
  jurisdiction: varchar("jurisdiction"),
  riskLevel: varchar("risk_level").default("low"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRestakingValidatorsSchema = createInsertSchema(restakingValidators).omit({
  id: true,
  createdAt: true,
});
export type InsertRestakingValidators = z.infer<typeof insertRestakingValidatorsSchema>;
export type RestakingValidators = typeof restakingValidators.$inferSelect;

export const stakingComplianceEvents = pgTable("staking_compliance_events", {
  id: serial("id").primaryKey(),
  protocolId: integer("protocol_id"),
  eventType: varchar("event_type").notNull(),
  severity: varchar("severity").default("info"),
  description: text("description"),
  regulatoryImpact: text("regulatory_impact"),
  actionRequired: boolean("action_required").default(false),
  actionTaken: text("action_taken"),
  eventDate: timestamp("event_date").defaultNow(),
  resolvedDate: timestamp("resolved_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStakingComplianceEventsSchema = createInsertSchema(stakingComplianceEvents).omit(
  { id: true, eventDate: true, createdAt: true },
);
export type InsertStakingComplianceEvents = z.infer<typeof insertStakingComplianceEventsSchema>;
export type StakingComplianceEvents = typeof stakingComplianceEvents.$inferSelect;

// ============================================================================
// SOVEREIGN TIER: PROOF OF RESERVE & MERKLE VERIFICATION
// ============================================================================

/**
 * Reserve Monitors
 * Defines the entities and assets being monitored for reserve backing
 */
export const reserveMonitors = pgTable(
  "reserve_monitors",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    entityName: varchar("entity_name").notNull(),
    entityType: varchar("entity_type", { length: 50 }).notNull(), // stablecoin, exchange, custodian, defi
    assetType: varchar("asset_type").notNull(), // USDC, BTC, ETH, etc.
    chain: varchar("chain").notNull(),
    targetRatio: real("target_ratio").default(100.0),
    currentReserves: numeric("current_reserves").default("0"),
    currentLiabilities: numeric("current_liabilities").default("0"),
    lastSyncAt: timestamp("last_sync_at"),
    monitoringEnabled: boolean("monitoring_enabled").default(true),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("reserve_monitor_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    entityTypeIdx: index("reserve_monitor_type_idx").on(table.entityType),
  }),
);

/**
 * Reserve Attestations
 * Immutable record of point-in-time solvency and reserve checks
 */
export const reserveAttestations = pgTable(
  "reserve_attestations",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    monitorId: integer("monitor_id").references(() => reserveMonitors.id),
    attestationType: varchar("attestation_type").notNull(), // merkle, chainlink, automated
    totalReserves: numeric("total_reserves").notNull(),
    totalLiabilities: numeric("total_liabilities").notNull(),
    coverageRatio: real("coverage_ratio").notNull(),
    proofHash: varchar("proof_hash", { length: 128 }), // Root hash or ZK proof hash
    verifier: varchar("verifier").default("halogate-sovereign-verifier"),
    status: varchar("status").default("pending"), // verified, pending, disputed
    attestedAt: timestamp("attested_at").defaultNow(),
    externalProofUrl: varchar("external_proof_url"),
    metadata: jsonb("metadata"),
  },
  (table) => ({
    orgProfileIdIdx: index("reserve_attestation_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    monitorIdIdx: index("reserve_attestation_monitor_idx").on(table.monitorId),
    statusIdx: index("reserve_attestation_status_idx").on(table.status),
  }),
);

/**
 * Merkle Trees
 * Stores the structure and root of liability trees
 */
export const reserveMerkleTrees = pgTable(
  "merkle_trees",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    treeType: varchar("tree_type").default("liability"),
    merkleRoot: varchar("merkle_root", { length: 128 }).notNull(),
    treeDepth: integer("tree_depth").notNull(),
    leafCount: integer("leaf_count").notNull(),
    context: jsonb("context"), // e.g. snapshots for a specific audit period
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("merkle_tree_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    rootIdx: index("merkle_tree_root_idx").on(table.merkleRoot),
  }),
);

/**
 * Reserve Merkle Proofs
 * Individual proof paths for users/accounts to verify balance inclusion in PoR audits.
 */
export const reserveMerkleProofs = pgTable(
  "merkle_proofs",
  {
    id: serial("id").primaryKey(),
    treeId: integer("tree_id")
      .notNull()
      .references(() => reserveMerkleTrees.id, { onDelete: "cascade" }),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    accountId: varchar("account_id"),
    leafIndex: integer("leaf_index"),
    leafHash: varchar("leaf_hash", { length: 128 }),
    documentHash: varchar("document_hash", { length: 128 }),
    documentTitle: varchar("document_title", { length: 512 }),
    documentType: varchar("document_type", { length: 128 }),
    proofPath: jsonb("proof_path").notNull(), // Array of siblings and indices
    balanceSnapshot: numeric("balance_snapshot"),
    verified: boolean("verified").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    treeIdIdx: index("merkle_proof_tree_idx").on(table.treeId),
    accountIdIdx: index("merkle_proof_account_idx").on(table.accountId),
    orgProfileIdIdx: index("merkle_proof_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertReserveMonitorSchema = createInsertSchema(reserveMonitors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertReserveAttestationSchema = createInsertSchema(reserveAttestations).omit({
  id: true,
  attestedAt: true,
});
export const insertReserveMerkleTreeSchema = createInsertSchema(reserveMerkleTrees).omit({
  id: true,
  createdAt: true,
});
export const insertReserveMerkleProofSchema = createInsertSchema(reserveMerkleProofs).omit({
  id: true,
  createdAt: true,
});

export type ReserveMonitor = typeof reserveMonitors.$inferSelect;
export type ReserveAttestation = typeof reserveAttestations.$inferSelect;
export type ReserveMerkleTree = typeof reserveMerkleTrees.$inferSelect;
export type ReserveMerkleProof = typeof reserveMerkleProofs.$inferSelect;
