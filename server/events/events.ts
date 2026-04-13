import { EventEmitter } from "events";
import { logger } from "../logger";

export const PLATFORM_EVENTS = {
  DSAR_SUBMITTED: "dsar.submitted",
  DSAR_COMPLETED: "dsar.completed",
  DSAR_OVERDUE: "dsar.overdue",
  
  POLICY_CREATED: "policy.created",
  POLICY_APPROVED: "policy.approved",
  POLICY_UPDATED: "policy.updated",
  
  CONSENT_RECORDED: "consent.recorded",
  CONSENT_WITHDRAWN: "consent.withdrawn",
  
  CRYPTO_SHRED_COMPLETED: "crypto_shred.completed",
  CRYPTO_SHRED_KEY_DESTROYED: "crypto_shred.key_destroyed",
  
  CONTROL_VERIFIED: "control.verified",
  CONTROL_IMPLEMENTED: "control.implemented",
  
  TRAVEL_RULE_VERIFIED: "travel_rule.verified",
  RESERVE_PROOF_ATTESTED: "reserve_proof.attested",
  
  DISCOVERY_SCAN_COMPLETED: "discovery.scan_completed",
  DISCOVERY_PII_DETECTED: "discovery.pii_detected",
  DISCOVERY_SYNCED_TO_INVENTORY: "discovery.synced_to_inventory",
  
  TRAINING_COMPLETED: "training.completed",
  TRAINING_OVERDUE: "training.overdue",
  
  INCIDENT_REPORTED: "incident.reported",
  INCIDENT_RESOLVED: "incident.resolved",
  
  HEALTH_SCORE_CHANGED: "health.score_changed",
  HEALTH_THRESHOLD_BREACH: "health.threshold_breach",
  
  COOKIE_SCANNER_SCAN_COMPLETED: "cookie_scanner.scan_completed",
  COOKIE_SCANNER_PROPERTY_ADDED: "cookie_scanner.property_added",
  
  GEO_RULE_CREATED: "geo_rule.created",
  GEO_RULE_UPDATED: "geo_rule.updated",
  
  STAFF_CREATED: "staff.created",
  STAFF_ROLE_CHANGED: "staff.role_changed",
  STAFF_DEACTIVATED: "staff.deactivated",
  STAFF_REACTIVATED: "staff.reactivated",
  
  RCSA_CONTROL_CUSTOMIZED: "rcsa.control_customized",
  RCSA_CONTROL_UPDATED: "rcsa.control_updated",
  RCSA_CONTROL_EXPORTED: "rcsa.control_exported",
  
  READINESS_PATH_STARTED: "readiness.path_started",
  READINESS_PATH_MILESTONE_COMPLETED: "readiness.milestone_completed",
  READINESS_PATH_COMPLETED: "readiness.path_completed",
  
  PLAYBOOK_STARTED: "playbook.started",
  PLAYBOOK_STEP_COMPLETED: "playbook.step_completed",
  PLAYBOOK_COMPLETED: "playbook.completed",
  
  COMPLIANCE_PROCESS_COMPLETED: "compliance_process.completed",
  COMPLIANCE_PROCESS_OVERDUE: "compliance_process.overdue",
  
  AUDIT_READINESS_SCORE_CHANGED: "audit_readiness.score_changed",
  AUDIT_READINESS_GAP_IDENTIFIED: "audit_readiness.gap_identified",
  AUDIT_READINESS_GAP_RESOLVED: "audit_readiness.gap_resolved",

  BITCOIN_ANCHOR_CONFIRMED: "bitcoin_anchor.confirmed",
  SOVEREIGNTY_VIOLATION: "sovereignty.violation",
  LOGIC_TRACE_RECORDED: "logic_trace.recorded",
} as const;

export type PlatformEventType = typeof PLATFORM_EVENTS[keyof typeof PLATFORM_EVENTS];

export interface PlatformEventData {
  type: PlatformEventType;
  orgId: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

export interface DSAREventData {
  id: string;
  ticketNumber: string;
  type: string;
  requesterEmail: string;
  status?: string;
}

export interface PolicyEventData {
  id: string;
  title: string;
  type: string;
  status?: string;
  version?: string;
}

export interface ConsentEventData {
  id: string;
  userId?: string;
  purpose?: string;
  action: string;
}

export interface DiscoveryEventData {
  scanId?: string;
  assetsFound?: number;
  piiTypes?: string[];
  inventoryCount?: number;
}

export interface TrainingEventData {
  moduleId?: string;
  userId?: string;
  moduleName?: string;
  completionRate?: number;
}

export interface IncidentEventData {
  id: string;
  title: string;
  severity: string;
  status?: string;
}

export interface HealthEventData {
  previousScore?: number;
  newScore?: number;
  threshold?: number;
  metrics?: Record<string, number>;
}

export interface CookieScannerEventData {
  scannerId: string;
  propertyUrl?: string;
  propertyName?: string;
  cookiesFound?: number;
  summary?: Record<string, number>;
}

export interface GeoRuleEventData {
  id: string;
  regionCode: string;
  regionName: string;
  framework?: string;
  consentModel?: string;
}

export interface StaffEventData {
  staffId: string;
  username: string;
  role: string;
  previousRole?: string;
  performedBy: string;
  reason?: string;
}

export interface RCSAEventData {
  controlId: string;
  baseControlId?: string;
  controlTitle?: string;
  framework?: string;
  action?: string;
  exportType?: string;
  exportCount?: number;
}

export interface ReadinessPathEventData {
  pathId: string;
  pathName: string;
  framework: string;
  milestoneId?: string;
  milestoneName?: string;
  progressPercent: number;
  businessType?: string;
}

export interface PlaybookEventData {
  playbookId: string;
  playbookName: string;
  stepId?: string;
  stepName?: string;
  totalSteps: number;
  completedSteps: number;
  difficulty?: string;
}

export interface ComplianceProcessEventData {
  processId: string;
  processName: string;
  frequency: string;
  owner: string;
  completedAt?: string;
  nextDueDate?: string;
}

export interface AuditReadinessEventData {
  framework: string;
  previousScore?: number;
  newScore?: number;
  gapId?: string;
  gapTitle?: string;
  gapSeverity?: string;
  totalGaps?: number;
  resolvedGaps?: number;
}

export interface CryptoShredEventData {
  keyId: string;
  encryptedDataHash: string;
  dataSubjectId?: string;
  shreddedAt: string;
  reason?: string;
}

export interface ControlEventData {
  controlId: string;
  controlName: string;
  framework: string;
  status: string;
  verifiedBy?: string;
  evidenceId?: string;
}

export interface TravelRuleEventData {
  transferId: string;
  originatorWallet: string;
  beneficiaryWallet: string;
  amount: string;
  asset: string;
  verificationStatus: string;
}

export interface ReserveProofEventData {
  attestationId: string;
  stablecoinAddress: string;
  totalSupply: string;
  totalReserves: string;
  reserveRatio: number;
  attestedAt: string;
}

class PlatformEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }
}

export const platformEvents = new PlatformEventEmitter();

export function emitPlatformEvent(
  type: PlatformEventType,
  orgId: string,
  data: Record<string, unknown>
): PlatformEventData {
  const eventData: PlatformEventData = {
    type,
    orgId,
    timestamp: new Date(),
    data,
  };

  logger.info(`[PlatformEvent] ${type} | org: ${orgId} | data:`, JSON.stringify(data));

  platformEvents.emit(type, eventData);
  platformEvents.emit("*", eventData);

  return eventData;
}

export function onPlatformEvent(
  type: PlatformEventType | "*",
  handler: (event: PlatformEventData) => void
): void {
  platformEvents.on(type, handler);
}

export function offPlatformEvent(
  type: PlatformEventType | "*",
  handler: (event: PlatformEventData) => void
): void {
  platformEvents.off(type, handler);
}
