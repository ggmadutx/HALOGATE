/**
 * Integration Hub - Connector framework for external system integrations
 *
 * Enables:
 * - Webhook ingestion from external systems
 * - Outbound event publishing
 * - Data synchronization connectors
 * - API key management for integrations
 * - Automated evidence collection for compliance controls
 * - Resilient webhook processing with circuit breakers
 */

import { storage } from "../storage";
import { triggerAutomation, AUTOMATION_EVENTS } from "../automation/automation";
import crypto from "crypto";

import {
  executeWithCircuitBreaker,
  createCircuitBreaker,
  getCircuitBreakerStatus,
  recordHealthCheck,
  initializeResilienceSystem,
} from "../automation/automationResilience";

import {
  connectorRegistry,
  initializeConnectorRegistry,
  type ConnectorMetadata,
  type ConnectorInstance,
} from "./connectorRegistry";

import { enqueue, getQueueStats, type OperationPriority } from "../resilience/retryQueue";

import {
  initializeDegradationState,
  enterDegradedMode,
  handleDegradedOperation,
  isSystemHealthy,
  getDegradationState,
  type SystemType,
} from "../resilience/gracefulDegradation";

import { logger } from "../logger";
import {
  logAutomationEvent,
  logSuccess,
  logFailure,
  generateCorrelationId,
} from "../automation/automationAuditLog";

export interface WebhookPayload {
  event: string;
  timestamp: string;
  source: string;
  data: Record<string, any>;
  signature?: string;
}

export type ControlCategory =
  | "access_control"
  | "asset_management"
  | "audit_logging"
  | "change_management"
  | "data_protection"
  | "endpoint_security"
  | "identity_management"
  | "incident_response"
  | "network_security"
  | "risk_management"
  | "security_monitoring"
  | "vendor_management"
  | "vulnerability_management"
  | "compliance_management"
  | "policy_management"
  | "training_awareness"
  | "data_discovery"
  | "dlp"
  | "code_security"
  | "hr_lifecycle";

export type EvidenceType =
  | "access_logs"
  | "access_reviews"
  | "audit_reports"
  | "config_snapshots"
  | "policy_documents"
  | "scan_results"
  | "training_records"
  | "incident_reports"
  | "change_records"
  | "vulnerability_reports"
  | "compliance_assessments"
  | "employee_records"
  | "vendor_assessments"
  | "data_inventories"
  | "encryption_status"
  | "network_logs"
  | "endpoint_status"
  | "code_scan_results"
  | "dlp_reports"
  | "risk_assessments";

export interface IntegrationConnector {
  id: string;
  name: string;
  type: "inbound" | "outbound" | "bidirectional";
  category:
    | "identity"
    | "cloud"
    | "security"
    | "hr"
    | "crm"
    | "dev_tools"
    | "analytics"
    | "grc"
    | "endpoint"
    | "network"
    | "dlp"
    | "custom"
    | "communication"
    | "infrastructure"
    | "marketing"
    | "document_management"
    | "blockchain"
    | "practice_management";
  status: "active" | "inactive" | "error";
  config: Record<string, any>;
  lastSync?: Date;
  syncFrequency?: string;
  events: string[];
  evidenceTypes: EvidenceType[];
  controlCategories: ControlCategory[];
  apiCapabilities: {
    read: boolean;
    write: boolean;
    webhooks: boolean;
    polling: boolean;
  };
  description: string;
  documentationUrl?: string;
}

export interface WebhookResult {
  success: boolean;
  eventType: string;
  actionsTriggered: string[];
  tasksCreated: number;
  message: string;
}

const SUPPORTED_WEBHOOK_EVENTS = {
  "security.breach_detected": { priority: "critical", automationType: "incident_created" },
  "security.vulnerability_found": { priority: "high", automationType: "incident_created" },
  "security.threat_detected": { priority: "high", automationType: "incident_created" },
  "security.malware_detected": { priority: "critical", automationType: "incident_created" },
  "hr.employee_offboarded": { priority: "high", automationType: "dsar_received" },
  "hr.employee_onboarded": { priority: "normal", automationType: "training_overdue" },
  "hr.access_change": { priority: "normal", automationType: "manual" },
  "crm.data_request": { priority: "high", automationType: "dsar_received" },
  "cloud.new_data_source": { priority: "normal", automationType: "manual" },
  "cloud.storage_sync": { priority: "low", automationType: "manual" },
  "cloud.config_change": { priority: "normal", automationType: "manual" },
  "dev.deployment_complete": { priority: "low", automationType: "manual" },
  "dev.code_scan_complete": { priority: "normal", automationType: "manual" },
  "dev.secret_detected": { priority: "critical", automationType: "incident_created" },
  "vendor.contract_renewed": { priority: "normal", automationType: "vendor_review_due" },
  "vendor.assessment_due": { priority: "high", automationType: "vendor_review_due" },
  "audit.finding_reported": { priority: "high", automationType: "incident_created" },
  "compliance.gap_identified": { priority: "high", automationType: "policy_expiring" },
  "compliance.assessment_complete": { priority: "normal", automationType: "manual" },
  "evidence.auto_collected": { priority: "low", automationType: "manual" },
  "control.auto_validated": { priority: "normal", automationType: "manual" },
  "policy.auto_updated": { priority: "normal", automationType: "policy_expiring" },
  "dlp.sensitive_data_found": { priority: "high", automationType: "incident_created" },
  "dlp.policy_violation": { priority: "high", automationType: "incident_created" },
  "endpoint.agent_offline": { priority: "normal", automationType: "manual" },
  "endpoint.quarantine_action": { priority: "high", automationType: "incident_created" },
  "network.firewall_change": { priority: "normal", automationType: "manual" },
  "network.traffic_anomaly": { priority: "high", automationType: "incident_created" },
  "identity.mfa_disabled": { priority: "high", automationType: "incident_created" },
  "identity.privileged_access_change": { priority: "high", automationType: "manual" },
  "identity.failed_login_threshold": { priority: "normal", automationType: "incident_created" },
  "communication.alert_sent": { priority: "low", automationType: "manual" },
  "communication.notification_delivered": { priority: "low", automationType: "manual" },
  "communication.meeting_recorded": { priority: "normal", automationType: "manual" },
  "communication.recording_retention": { priority: "normal", automationType: "policy_expiring" },
  "infrastructure.container_deployed": { priority: "normal", automationType: "manual" },
  "infrastructure.container_vulnerability": {
    priority: "high",
    automationType: "incident_created",
  },
  "infrastructure.iac_drift_detected": { priority: "high", automationType: "incident_created" },
  "infrastructure.iac_scan_complete": { priority: "normal", automationType: "manual" },
  "secrets.rotation_required": { priority: "high", automationType: "policy_expiring" },
  "secrets.access_logged": { priority: "normal", automationType: "manual" },
  "secrets.unauthorized_access": { priority: "critical", automationType: "incident_created" },
  "consent.preference_updated": { priority: "normal", automationType: "manual" },
  "consent.opt_out_received": { priority: "high", automationType: "dsar_received" },
  "consent.unsubscribe_processed": { priority: "normal", automationType: "manual" },
  "document.classified": { priority: "normal", automationType: "manual" },
  "document.access_granted": { priority: "normal", automationType: "manual" },
  "document.sensitive_content_detected": { priority: "high", automationType: "incident_created" },
  "document.policy_published": { priority: "normal", automationType: "policy_expiring" },
} as const;

export const CONNECTOR_TEMPLATES: IntegrationConnector[] = [
  // ==================== IDENTITY & ACCESS MANAGEMENT ====================
  {
    id: "okta",
    name: "Okta",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "identity.privileged_access_change",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "config_snapshots"],
    controlCategories: ["identity_management", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise identity and access management platform with SSO, MFA, and lifecycle management",
  },
  {
    id: "azure_ad",
    name: "Azure Active Directory",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "identity.privileged_access_change",
      "identity.failed_login_threshold",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "config_snapshots", "audit_reports"],
    controlCategories: [
      "identity_management",
      "access_control",
      "audit_logging",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Microsoft's cloud-based identity and access management service with conditional access policies",
  },
  {
    id: "onelogin",
    name: "OneLogin",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "identity.failed_login_threshold",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "config_snapshots"],
    controlCategories: ["identity_management", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Cloud-based identity and access management with SSO, MFA, and user provisioning",
  },
  {
    id: "ping_identity",
    name: "Ping Identity",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.privileged_access_change",
      "identity.failed_login_threshold",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "config_snapshots", "audit_reports"],
    controlCategories: ["identity_management", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise identity security platform with intelligent authentication and authorization",
  },
  {
    id: "auth0",
    name: "Auth0",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "identity.failed_login_threshold",
    ],
    evidenceTypes: ["access_logs", "config_snapshots", "audit_reports"],
    controlCategories: ["identity_management", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Flexible authentication and authorization platform with extensive customization options",
  },
  {
    id: "jumpcloud",
    name: "JumpCloud",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "identity.privileged_access_change",
      "endpoint.agent_offline",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "config_snapshots", "endpoint_status"],
    controlCategories: [
      "identity_management",
      "access_control",
      "endpoint_security",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Open directory platform with unified device and identity management",
  },

  // ==================== CLOUD SECURITY & MONITORING ====================
  {
    id: "aws",
    name: "AWS",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Amazon Web Services cloud infrastructure with Security Hub, Config, and CloudTrail integration",
  },
  {
    id: "gcp",
    name: "Google Cloud Platform",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Google Cloud with Security Command Center, Cloud Asset Inventory, and audit logging",
  },
  {
    id: "azure",
    name: "Microsoft Azure",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Microsoft Azure cloud with Defender for Cloud, Policy, and Activity Log integration",
  },
  {
    id: "datadog",
    name: "Datadog",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "cloud.config_change",
      "network.traffic_anomaly",
    ],
    evidenceTypes: ["audit_reports", "config_snapshots", "network_logs", "incident_reports"],
    controlCategories: [
      "security_monitoring",
      "audit_logging",
      "incident_response",
      "network_security",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud monitoring and security platform with SIEM capabilities and compliance monitoring",
  },
  {
    id: "new_relic",
    name: "New Relic",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: ["security.vulnerability_found", "cloud.config_change", "dev.deployment_complete"],
    evidenceTypes: ["audit_reports", "config_snapshots", "vulnerability_reports"],
    controlCategories: ["security_monitoring", "audit_logging", "change_management"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Full-stack observability platform with security monitoring and vulnerability management",
  },
  {
    id: "sumo_logic",
    name: "Sumo Logic",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "audit.finding_reported",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "incident_reports", "compliance_assessments"],
    controlCategories: [
      "security_monitoring",
      "audit_logging",
      "incident_response",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-native machine data analytics with security intelligence and compliance automation",
  },
  {
    id: "elastic_elk",
    name: "Elastic (ELK Stack)",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "audit.finding_reported",
      "network.traffic_anomaly",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "incident_reports", "network_logs"],
    controlCategories: [
      "security_monitoring",
      "audit_logging",
      "incident_response",
      "network_security",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Elastic Stack with SIEM, observability, and security analytics capabilities",
  },

  // ==================== ENDPOINT & NETWORK SECURITY ====================
  {
    id: "crowdstrike",
    name: "CrowdStrike",
    type: "bidirectional",
    category: "endpoint",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.vulnerability_found",
      "security.malware_detected",
      "endpoint.quarantine_action",
      "endpoint.agent_offline",
    ],
    evidenceTypes: ["scan_results", "incident_reports", "endpoint_status", "vulnerability_reports"],
    controlCategories: [
      "endpoint_security",
      "incident_response",
      "vulnerability_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-native endpoint protection platform with EDR, threat intelligence, and vulnerability assessment",
  },
  {
    id: "sentinelone",
    name: "SentinelOne",
    type: "bidirectional",
    category: "endpoint",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.malware_detected",
      "security.threat_detected",
      "endpoint.quarantine_action",
      "endpoint.agent_offline",
    ],
    evidenceTypes: ["scan_results", "incident_reports", "endpoint_status", "vulnerability_reports"],
    controlCategories: [
      "endpoint_security",
      "incident_response",
      "vulnerability_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Autonomous AI-powered endpoint protection with XDR and threat hunting capabilities",
  },
  {
    id: "carbon_black",
    name: "Carbon Black (VMware)",
    type: "bidirectional",
    category: "endpoint",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.malware_detected",
      "security.threat_detected",
      "endpoint.quarantine_action",
      "endpoint.agent_offline",
    ],
    evidenceTypes: [
      "scan_results",
      "incident_reports",
      "endpoint_status",
      "vulnerability_reports",
      "audit_reports",
    ],
    controlCategories: [
      "endpoint_security",
      "incident_response",
      "vulnerability_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Cloud-native endpoint protection with behavioral EDR and workload protection",
  },
  {
    id: "palo_alto",
    name: "Palo Alto Networks",
    type: "bidirectional",
    category: "network",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "network.firewall_change",
      "network.traffic_anomaly",
      "security.vulnerability_found",
    ],
    evidenceTypes: [
      "network_logs",
      "config_snapshots",
      "incident_reports",
      "vulnerability_reports",
    ],
    controlCategories: [
      "network_security",
      "incident_response",
      "vulnerability_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Next-generation firewall and cloud security with Prisma Cloud and Cortex XDR integration",
  },
  {
    id: "cisco_umbrella",
    name: "Cisco Umbrella",
    type: "bidirectional",
    category: "network",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "network.traffic_anomaly",
      "dlp.policy_violation",
    ],
    evidenceTypes: ["network_logs", "incident_reports", "dlp_reports", "audit_reports"],
    controlCategories: ["network_security", "incident_response", "dlp", "security_monitoring"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-delivered security service with DNS-layer protection and secure web gateway",
  },
  {
    id: "splunk",
    name: "Splunk",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "audit.finding_reported",
      "security.threat_detected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["audit_reports", "incident_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "security_monitoring",
      "audit_logging",
      "incident_response",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Enterprise SIEM platform with security analytics, SOAR, and compliance reporting",
  },

  // ==================== GRC & COMPLIANCE ====================
  {
    id: "servicenow_grc",
    name: "ServiceNow GRC",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "audit.finding_reported",
      "compliance.gap_identified",
      "compliance.assessment_complete",
      "control.auto_validated",
      "policy.auto_updated",
    ],
    evidenceTypes: [
      "audit_reports",
      "compliance_assessments",
      "policy_documents",
      "risk_assessments",
      "change_records",
    ],
    controlCategories: [
      "compliance_management",
      "risk_management",
      "policy_management",
      "audit_logging",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Integrated risk management platform with policy, compliance, and vendor risk modules",
  },
  {
    id: "archer",
    name: "RSA Archer",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "audit.finding_reported",
      "compliance.gap_identified",
      "compliance.assessment_complete",
      "vendor.assessment_due",
    ],
    evidenceTypes: [
      "audit_reports",
      "compliance_assessments",
      "policy_documents",
      "risk_assessments",
      "vendor_assessments",
    ],
    controlCategories: [
      "compliance_management",
      "risk_management",
      "policy_management",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise GRC platform for managing policies, risks, and compliance across the organization",
  },
  {
    id: "logicgate",
    name: "LogicGate",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "audit.finding_reported",
      "compliance.gap_identified",
      "compliance.assessment_complete",
      "control.auto_validated",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "audit_reports",
      "compliance_assessments",
      "policy_documents",
      "risk_assessments",
    ],
    controlCategories: [
      "compliance_management",
      "risk_management",
      "policy_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Agile GRC platform with workflow automation and continuous control monitoring",
  },
  {
    id: "onspring",
    name: "OnSpring",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "audit.finding_reported",
      "compliance.gap_identified",
      "compliance.assessment_complete",
      "vendor.assessment_due",
    ],
    evidenceTypes: [
      "audit_reports",
      "compliance_assessments",
      "policy_documents",
      "risk_assessments",
      "vendor_assessments",
    ],
    controlCategories: [
      "compliance_management",
      "risk_management",
      "policy_management",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "No-code GRC platform with flexible reporting and audit management capabilities",
  },
  {
    id: "servicenow",
    name: "ServiceNow ITSM",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: ["audit.finding_reported", "security.breach_detected", "compliance.gap_identified"],
    evidenceTypes: ["incident_reports", "change_records", "audit_reports"],
    controlCategories: ["incident_response", "change_management", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "IT service management platform for incident, change, and problem management",
  },

  // ==================== HR SYSTEMS ====================
  {
    id: "workday",
    name: "Workday",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["employee_records", "access_reviews", "training_records", "audit_reports"],
    controlCategories: ["hr_lifecycle", "access_control", "training_awareness", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise HR and finance platform with comprehensive employee lifecycle management",
  },
  {
    id: "bamboohr",
    name: "BambooHR",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: ["hr.employee_onboarded", "hr.employee_offboarded", "hr.access_change"],
    evidenceTypes: ["employee_records", "training_records", "audit_reports"],
    controlCategories: ["hr_lifecycle", "training_awareness", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "HR software for small and medium businesses with employee data management",
  },
  {
    id: "adp",
    name: "ADP",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["employee_records", "access_reviews", "audit_reports"],
    controlCategories: ["hr_lifecycle", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "HR, payroll, and benefits administration platform with workforce management",
  },
  {
    id: "rippling",
    name: "Rippling",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "identity.privileged_access_change",
    ],
    evidenceTypes: ["employee_records", "access_reviews", "training_records", "config_snapshots"],
    controlCategories: [
      "hr_lifecycle",
      "access_control",
      "identity_management",
      "training_awareness",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Unified workforce platform managing HR, IT, and Finance in one system",
  },

  // ==================== CRM ====================
  {
    id: "salesforce",
    name: "Salesforce",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: ["crm.data_request", "vendor.contract_renewed", "evidence.auto_collected"],
    evidenceTypes: ["access_logs", "audit_reports", "data_inventories"],
    controlCategories: ["data_protection", "vendor_management", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "CRM platform with Shield security features and comprehensive audit trail",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: ["crm.data_request", "evidence.auto_collected"],
    evidenceTypes: ["access_logs", "audit_reports", "data_inventories"],
    controlCategories: ["data_protection", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "CRM and marketing platform with GDPR compliance tools and activity logging",
  },

  // ==================== DEVOPS & CODE SECURITY ====================
  {
    id: "github",
    name: "GitHub",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "security.vulnerability_found",
      "dev.code_scan_complete",
      "dev.secret_detected",
    ],
    evidenceTypes: ["code_scan_results", "vulnerability_reports", "change_records", "access_logs"],
    controlCategories: [
      "code_security",
      "vulnerability_management",
      "change_management",
      "access_control",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Code hosting with Advanced Security, Dependabot, and secret scanning integration",
  },
  {
    id: "gitlab",
    name: "GitLab",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "security.vulnerability_found",
      "dev.code_scan_complete",
      "dev.secret_detected",
    ],
    evidenceTypes: [
      "code_scan_results",
      "vulnerability_reports",
      "change_records",
      "access_logs",
      "compliance_assessments",
    ],
    controlCategories: [
      "code_security",
      "vulnerability_management",
      "change_management",
      "access_control",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "DevSecOps platform with built-in SAST, DAST, dependency scanning, and compliance pipelines",
  },
  {
    id: "snyk",
    name: "Snyk",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: ["security.vulnerability_found", "dev.code_scan_complete", "compliance.gap_identified"],
    evidenceTypes: ["code_scan_results", "vulnerability_reports", "compliance_assessments"],
    controlCategories: ["code_security", "vulnerability_management", "compliance_management"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Developer security platform for finding and fixing vulnerabilities in code, dependencies, and containers",
  },
  {
    id: "sonarqube",
    name: "SonarQube",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: ["security.vulnerability_found", "dev.code_scan_complete", "compliance.gap_identified"],
    evidenceTypes: ["code_scan_results", "vulnerability_reports", "audit_reports"],
    controlCategories: ["code_security", "vulnerability_management", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Code quality and security analysis platform with comprehensive security hotspot detection",
  },
  {
    id: "jira",
    name: "Jira",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: ["audit.finding_reported", "compliance.gap_identified", "control.auto_validated"],
    evidenceTypes: ["change_records", "audit_reports", "incident_reports"],
    controlCategories: ["change_management", "incident_response", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Project management and issue tracking with audit log and workflow automation",
  },

  // ==================== DATA DISCOVERY & DLP ====================
  {
    id: "varonis",
    name: "Varonis",
    type: "bidirectional",
    category: "dlp",
    status: "inactive",
    config: {},
    events: [
      "dlp.sensitive_data_found",
      "dlp.policy_violation",
      "security.breach_detected",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "data_inventories",
      "dlp_reports",
      "access_logs",
      "incident_reports",
      "audit_reports",
    ],
    controlCategories: [
      "data_discovery",
      "dlp",
      "access_control",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Data security platform with automated data classification, access analytics, and insider threat detection",
  },
  {
    id: "bigid",
    name: "BigID",
    type: "bidirectional",
    category: "dlp",
    status: "inactive",
    config: {},
    events: [
      "dlp.sensitive_data_found",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["data_inventories", "dlp_reports", "compliance_assessments", "audit_reports"],
    controlCategories: ["data_discovery", "dlp", "compliance_management", "data_protection"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "AI-powered data intelligence platform for privacy, security, and governance",
  },
  {
    id: "nightfall",
    name: "Nightfall",
    type: "bidirectional",
    category: "dlp",
    status: "inactive",
    config: {},
    events: [
      "dlp.sensitive_data_found",
      "dlp.policy_violation",
      "dev.secret_detected",
      "security.breach_detected",
    ],
    evidenceTypes: ["dlp_reports", "incident_reports", "audit_reports"],
    controlCategories: ["dlp", "data_protection", "incident_response", "code_security"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-native DLP platform protecting sensitive data across SaaS, cloud, and endpoints",
  },
  {
    id: "microsoft_purview",
    name: "Microsoft Purview",
    type: "bidirectional",
    category: "dlp",
    status: "inactive",
    config: {},
    events: [
      "dlp.sensitive_data_found",
      "dlp.policy_violation",
      "compliance.gap_identified",
      "evidence.auto_collected",
      "cloud.new_data_source",
    ],
    evidenceTypes: [
      "data_inventories",
      "dlp_reports",
      "compliance_assessments",
      "audit_reports",
      "policy_documents",
    ],
    controlCategories: [
      "data_discovery",
      "dlp",
      "compliance_management",
      "data_protection",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Unified data governance with data catalog, sensitivity labeling, and compliance management",
  },

  // ==================== COMMUNICATION & COLLABORATION ====================
  {
    id: "slack",
    name: "Slack",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "communication.alert_sent",
      "communication.notification_delivered",
      "security.breach_detected",
      "dlp.policy_violation",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "dlp_reports", "incident_reports"],
    controlCategories: ["incident_response", "security_monitoring", "audit_logging", "dlp"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise messaging platform for security alerts, compliance notifications, and workflow automation",
  },
  {
    id: "microsoft_teams",
    name: "Microsoft Teams",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "communication.alert_sent",
      "communication.notification_delivered",
      "communication.meeting_recorded",
      "dlp.policy_violation",
    ],
    evidenceTypes: [
      "audit_reports",
      "access_logs",
      "dlp_reports",
      "incident_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "incident_response",
      "security_monitoring",
      "audit_logging",
      "dlp",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Collaboration platform for workflow notifications, meeting compliance, and integrated security alerts",
  },
  {
    id: "zoom",
    name: "Zoom",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "communication.meeting_recorded",
      "communication.recording_retention",
      "dlp.sensitive_data_found",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "compliance_assessments", "policy_documents"],
    controlCategories: [
      "compliance_management",
      "data_protection",
      "audit_logging",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Video conferencing platform with meeting compliance, recording management, and data retention controls",
  },

  // ==================== CLOUD INFRASTRUCTURE ====================
  {
    id: "kubernetes",
    name: "Kubernetes",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "infrastructure.container_deployed",
      "infrastructure.container_vulnerability",
      "security.vulnerability_found",
      "cloud.config_change",
    ],
    evidenceTypes: [
      "config_snapshots",
      "vulnerability_reports",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "asset_management",
      "vulnerability_management",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Container orchestration platform with security policy enforcement, compliance scanning, and workload protection",
  },
  {
    id: "docker",
    name: "Docker",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "infrastructure.container_deployed",
      "infrastructure.container_vulnerability",
      "security.vulnerability_found",
      "dev.code_scan_complete",
    ],
    evidenceTypes: ["scan_results", "vulnerability_reports", "config_snapshots", "audit_reports"],
    controlCategories: [
      "vulnerability_management",
      "code_security",
      "asset_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Container platform with image scanning, vulnerability detection, and secure container registry integration",
  },
  {
    id: "terraform",
    name: "Terraform",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "infrastructure.iac_drift_detected",
      "infrastructure.iac_scan_complete",
      "cloud.config_change",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "config_snapshots",
      "compliance_assessments",
      "audit_reports",
      "change_records",
    ],
    controlCategories: [
      "change_management",
      "compliance_management",
      "asset_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Infrastructure-as-code platform with drift detection, policy-as-code compliance, and state management",
  },
  {
    id: "hashicorp_vault",
    name: "HashiCorp Vault",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "secrets.rotation_required",
      "secrets.access_logged",
      "secrets.unauthorized_access",
      "identity.privileged_access_change",
    ],
    evidenceTypes: ["access_logs", "encryption_status", "audit_reports", "config_snapshots"],
    controlCategories: [
      "data_protection",
      "access_control",
      "audit_logging",
      "identity_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Secrets management platform with dynamic credentials, encryption-as-a-service, and privileged access management",
  },

  // ==================== EMAIL & MARKETING COMPLIANCE ====================
  {
    id: "mailchimp",
    name: "Mailchimp",
    type: "bidirectional",
    category: "marketing",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "consent.unsubscribe_processed",
      "crm.data_request",
    ],
    evidenceTypes: ["audit_reports", "data_inventories", "compliance_assessments", "access_logs"],
    controlCategories: [
      "compliance_management",
      "data_protection",
      "audit_logging",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Email marketing platform with consent management, opt-out tracking, and GDPR compliance tools",
  },
  {
    id: "hubspot_marketing",
    name: "HubSpot Marketing Hub",
    type: "bidirectional",
    category: "marketing",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "crm.data_request",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["audit_reports", "data_inventories", "compliance_assessments", "access_logs"],
    controlCategories: [
      "compliance_management",
      "data_protection",
      "audit_logging",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Marketing automation platform with consent tracking, data subject rights management, and preference centers",
  },
  {
    id: "salesforce_marketing_cloud",
    name: "Salesforce Marketing Cloud",
    type: "bidirectional",
    category: "marketing",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "consent.unsubscribe_processed",
      "crm.data_request",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "audit_reports",
      "data_inventories",
      "compliance_assessments",
      "access_logs",
      "policy_documents",
    ],
    controlCategories: [
      "compliance_management",
      "data_protection",
      "audit_logging",
      "policy_management",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise marketing platform with consent orchestration, preference management, and cross-channel compliance",
  },

  // ==================== DOCUMENT & CONTENT MANAGEMENT ====================
  {
    id: "sharepoint",
    name: "SharePoint",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.access_granted",
      "document.sensitive_content_detected",
      "dlp.policy_violation",
    ],
    evidenceTypes: [
      "access_logs",
      "dlp_reports",
      "audit_reports",
      "policy_documents",
      "data_inventories",
    ],
    controlCategories: [
      "data_protection",
      "dlp",
      "access_control",
      "audit_logging",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Document management platform with classification, DLP integration, and comprehensive access controls",
  },
  {
    id: "box",
    name: "Box",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.access_granted",
      "document.sensitive_content_detected",
      "dlp.policy_violation",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "access_logs",
      "dlp_reports",
      "audit_reports",
      "compliance_assessments",
      "data_inventories",
    ],
    controlCategories: [
      "data_protection",
      "dlp",
      "access_control",
      "audit_logging",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud content management with advanced security controls, classification, and governance capabilities",
  },
  {
    id: "confluence",
    name: "Confluence",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.policy_published",
      "document.access_granted",
      "policy.auto_updated",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["policy_documents", "audit_reports", "access_logs", "change_records"],
    controlCategories: [
      "policy_management",
      "audit_logging",
      "access_control",
      "change_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Team collaboration platform for policy documentation, procedure management, and compliance knowledge bases",
  },

  // ==================== ADDITIONAL SECURITY ====================
  {
    id: "qualys",
    name: "Qualys",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "compliance.gap_identified",
      "compliance.assessment_complete",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "compliance_assessments",
      "scan_results",
      "audit_reports",
      "config_snapshots",
    ],
    controlCategories: [
      "vulnerability_management",
      "compliance_management",
      "security_monitoring",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-based vulnerability management and compliance platform with continuous monitoring and policy compliance",
  },
  {
    id: "tenable",
    name: "Tenable",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.threat_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "compliance_assessments",
      "audit_reports",
      "risk_assessments",
    ],
    controlCategories: [
      "vulnerability_management",
      "security_monitoring",
      "compliance_management",
      "risk_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Exposure management platform with vulnerability scanning, attack surface management, and compliance auditing",
  },

  // ==================== BLOCKCHAIN & WEB3 ====================
  {
    id: "etherscan",
    name: "Etherscan",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
      "audit.finding_reported",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "compliance_assessments", "config_snapshots"],
    controlCategories: [
      "security_monitoring",
      "compliance_management",
      "audit_logging",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: false, webhooks: false, polling: true },
    description:
      "Ethereum blockchain explorer API for transaction monitoring, smart contract verification, and on-chain analytics",
  },
  {
    id: "chainalysis",
    name: "Chainalysis",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "compliance.gap_identified",
      "audit.finding_reported",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "audit_reports",
      "compliance_assessments",
      "risk_assessments",
      "incident_reports",
    ],
    controlCategories: [
      "compliance_management",
      "risk_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Blockchain analytics and compliance platform for transaction monitoring, risk scoring, and regulatory reporting",
  },
  {
    id: "alchemy",
    name: "Alchemy",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "dev.deployment_complete",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["config_snapshots", "audit_reports", "access_logs", "change_records"],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "change_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Web3 development platform with blockchain APIs, enhanced APIs, and developer tools for building dApps",
  },
  {
    id: "infura",
    name: "Infura",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "cloud.new_data_source",
      "security.vulnerability_found",
      "network.traffic_anomaly",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "network_logs", "audit_reports"],
    controlCategories: [
      "asset_management",
      "network_security",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Ethereum and IPFS infrastructure providing reliable blockchain node access and API services",
  },
  {
    id: "moralis",
    name: "Moralis",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "evidence.auto_collected",
      "security.vulnerability_found",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_discovery",
      "asset_management",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Web3 data API platform for blockchain data indexing, NFT APIs, and cross-chain analytics",
  },
  {
    id: "quicknode",
    name: "QuickNode",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "network.traffic_anomaly",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["config_snapshots", "network_logs", "access_logs", "audit_reports"],
    controlCategories: [
      "asset_management",
      "network_security",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Multi-chain blockchain infrastructure with high-performance node services and streaming data",
  },
  {
    id: "blockdaemon",
    name: "Blockdaemon",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["config_snapshots", "compliance_assessments", "audit_reports", "access_logs"],
    controlCategories: [
      "asset_management",
      "compliance_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Institutional blockchain infrastructure for staking, node management, and API access across 60+ networks",
  },
  {
    id: "fireblocks",
    name: "Fireblocks",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "identity.privileged_access_change",
      "secrets.access_logged",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "access_logs",
      "encryption_status",
      "audit_reports",
      "compliance_assessments",
      "incident_reports",
    ],
    controlCategories: [
      "data_protection",
      "access_control",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Digital asset security platform with MPC-based wallet infrastructure and transaction management",
  },
  {
    id: "anchorage",
    name: "Anchorage Digital",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "identity.privileged_access_change",
      "compliance.gap_identified",
      "audit.finding_reported",
    ],
    evidenceTypes: ["access_logs", "encryption_status", "compliance_assessments", "audit_reports"],
    controlCategories: [
      "data_protection",
      "access_control",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Regulated digital asset custody and banking services for institutional clients",
  },
  {
    id: "bitgo",
    name: "BitGo",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "identity.privileged_access_change",
      "secrets.rotation_required",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "access_logs",
      "encryption_status",
      "audit_reports",
      "compliance_assessments",
      "incident_reports",
    ],
    controlCategories: [
      "data_protection",
      "access_control",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Digital asset custody and security platform with multi-signature wallets and institutional-grade protection",
  },
  {
    id: "ledger_enterprise",
    name: "Ledger Enterprise",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "identity.privileged_access_change",
      "secrets.access_logged",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["access_logs", "encryption_status", "audit_reports", "config_snapshots"],
    controlCategories: [
      "data_protection",
      "access_control",
      "security_monitoring",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise hardware wallet management solution for institutional digital asset security",
  },
  {
    id: "gnosis_safe",
    name: "Safe (Gnosis Safe)",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "identity.privileged_access_change",
      "security.breach_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["access_logs", "audit_reports", "config_snapshots", "compliance_assessments"],
    controlCategories: [
      "access_control",
      "security_monitoring",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Multi-signature wallet management platform for secure digital asset governance and treasury management",
  },
  {
    id: "tenderly",
    name: "Tenderly",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "dev.code_scan_complete",
      "security.breach_detected",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "code_scan_results",
      "vulnerability_reports",
      "audit_reports",
      "incident_reports",
    ],
    controlCategories: [
      "code_security",
      "vulnerability_management",
      "security_monitoring",
      "incident_response",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Smart contract monitoring and debugging platform with real-time alerting and simulation capabilities",
  },
  {
    id: "openzeppelin_defender",
    name: "OpenZeppelin Defender",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "dev.deployment_complete",
      "security.breach_detected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "code_scan_results",
      "vulnerability_reports",
      "change_records",
      "audit_reports",
    ],
    controlCategories: [
      "code_security",
      "vulnerability_management",
      "change_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Smart contract operations platform for secure automation, monitoring, and access management",
  },
  {
    id: "certik",
    name: "CertiK",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "audit.finding_reported",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "code_scan_results",
      "vulnerability_reports",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "code_security",
      "vulnerability_management",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Smart contract security auditing and blockchain analytics platform with formal verification",
  },

  // ==================== ADDITIONAL CLOUD & INFRASTRUCTURE ====================
  {
    id: "oracle_cloud",
    name: "Oracle Cloud Infrastructure",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Oracle Cloud with integrated security, autonomous database, and enterprise compliance controls",
  },
  {
    id: "ibm_cloud",
    name: "IBM Cloud",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "IBM Cloud services with enterprise security, AI capabilities, and hybrid cloud management",
  },
  {
    id: "digital_ocean",
    name: "DigitalOcean",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "infrastructure.container_deployed",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "vulnerability_reports"],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "vulnerability_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud infrastructure platform with droplets, Kubernetes, and managed databases for developers",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    type: "bidirectional",
    category: "network",
    status: "inactive",
    config: {},
    events: [
      "security.threat_detected",
      "network.traffic_anomaly",
      "security.breach_detected",
      "dlp.policy_violation",
    ],
    evidenceTypes: ["network_logs", "incident_reports", "audit_reports", "config_snapshots"],
    controlCategories: ["network_security", "security_monitoring", "incident_response", "dlp"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "CDN and web security platform with DDoS protection, WAF, and Zero Trust access controls",
  },
  {
    id: "fastly",
    name: "Fastly",
    type: "bidirectional",
    category: "network",
    status: "inactive",
    config: {},
    events: [
      "security.threat_detected",
      "network.traffic_anomaly",
      "cloud.config_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["network_logs", "config_snapshots", "audit_reports", "incident_reports"],
    controlCategories: [
      "network_security",
      "security_monitoring",
      "asset_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Edge cloud platform with real-time CDN, edge computing, and web application firewall",
  },
  {
    id: "vercel",
    name: "Vercel",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["change_records", "config_snapshots", "audit_reports", "access_logs"],
    controlCategories: [
      "change_management",
      "asset_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Frontend deployment platform with serverless functions, edge network, and automatic HTTPS",
  },
  {
    id: "netlify",
    name: "Netlify",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["change_records", "config_snapshots", "audit_reports", "access_logs"],
    controlCategories: [
      "change_management",
      "asset_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "JAMstack deployment platform with continuous deployment, serverless functions, and form handling",
  },
  {
    id: "heroku",
    name: "Heroku",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "change_records",
      "config_snapshots",
      "audit_reports",
      "access_logs",
      "vulnerability_reports",
    ],
    controlCategories: [
      "change_management",
      "asset_management",
      "security_monitoring",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Platform as a Service for application deployment with add-ons ecosystem and scaling capabilities",
  },
  {
    id: "fly_io",
    name: "Fly.io",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "cloud.config_change",
      "infrastructure.container_deployed",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["change_records", "config_snapshots", "audit_reports", "access_logs"],
    controlCategories: [
      "change_management",
      "asset_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Edge application platform for deploying full-stack apps globally with low-latency compute",
  },
  {
    id: "railway",
    name: "Railway",
    type: "bidirectional",
    category: "infrastructure",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["change_records", "config_snapshots", "audit_reports", "access_logs"],
    controlCategories: [
      "change_management",
      "asset_management",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Modern deployment platform with instant deployments, databases, and infrastructure management",
  },

  // ==================== ADDITIONAL SECURITY ====================
  {
    id: "lacework",
    name: "Lacework",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "security.vulnerability_found",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "incident_reports",
      "compliance_assessments",
      "audit_reports",
      "config_snapshots",
    ],
    controlCategories: [
      "security_monitoring",
      "vulnerability_management",
      "compliance_management",
      "incident_response",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud security platform with behavioral analytics, vulnerability management, and compliance automation",
  },
  {
    id: "wiz",
    name: "Wiz",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.threat_detected",
      "compliance.gap_identified",
      "cloud.config_change",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "compliance_assessments",
      "config_snapshots",
      "risk_assessments",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "compliance_management",
      "security_monitoring",
      "risk_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud security posture management with agentless scanning, risk prioritization, and attack path analysis",
  },
  {
    id: "orca_security",
    name: "Orca Security",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.threat_detected",
      "compliance.gap_identified",
      "security.malware_detected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "compliance_assessments",
      "incident_reports",
      "config_snapshots",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "compliance_management",
      "security_monitoring",
      "incident_response",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Agentless cloud security platform with comprehensive workload protection and compliance monitoring",
  },
  {
    id: "prisma_cloud",
    name: "Prisma Cloud",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "infrastructure.container_vulnerability",
      "compliance.gap_identified",
      "security.threat_detected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "compliance_assessments",
      "config_snapshots",
      "incident_reports",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "compliance_management",
      "security_monitoring",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud native security platform for securing hosts, containers, and serverless across the application lifecycle",
  },
  {
    id: "aqua_security",
    name: "Aqua Security",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "infrastructure.container_vulnerability",
      "security.vulnerability_found",
      "security.malware_detected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "compliance_assessments",
      "incident_reports",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "endpoint_security",
      "compliance_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Container security platform with image scanning, runtime protection, and Kubernetes security",
  },
  {
    id: "sysdig",
    name: "Sysdig",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "infrastructure.container_vulnerability",
      "security.threat_detected",
      "compliance.gap_identified",
      "security.breach_detected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "incident_reports",
      "compliance_assessments",
      "audit_reports",
      "config_snapshots",
    ],
    controlCategories: [
      "security_monitoring",
      "vulnerability_management",
      "compliance_management",
      "incident_response",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Container monitoring and security platform with deep visibility, threat detection, and forensics",
  },
  {
    id: "falco",
    name: "Falco",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.threat_detected",
      "security.breach_detected",
      "infrastructure.container_vulnerability",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["incident_reports", "audit_reports", "vulnerability_reports", "access_logs"],
    controlCategories: [
      "security_monitoring",
      "incident_response",
      "audit_logging",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: false, webhooks: true, polling: true },
    description:
      "Open-source runtime security tool for detecting anomalous activity in containers and Kubernetes",
  },
  {
    id: "trivy",
    name: "Trivy",
    type: "inbound",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "infrastructure.container_vulnerability",
      "dev.code_scan_complete",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "compliance_assessments",
      "code_scan_results",
    ],
    controlCategories: [
      "vulnerability_management",
      "code_security",
      "compliance_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: false, webhooks: false, polling: true },
    description:
      "Comprehensive vulnerability scanner for containers, filesystems, git repositories, and IaC configurations",
  },
  {
    id: "grype",
    name: "Grype",
    type: "inbound",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "infrastructure.container_vulnerability",
      "dev.code_scan_complete",
    ],
    evidenceTypes: ["vulnerability_reports", "scan_results", "code_scan_results"],
    controlCategories: ["vulnerability_management", "code_security", "security_monitoring"],
    apiCapabilities: { read: true, write: false, webhooks: false, polling: true },
    description:
      "Container vulnerability scanner with comprehensive package and dependency vulnerability detection",
  },
  {
    id: "clair",
    name: "Clair",
    type: "inbound",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "infrastructure.container_vulnerability",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["vulnerability_reports", "scan_results", "audit_reports"],
    controlCategories: ["vulnerability_management", "security_monitoring", "audit_logging"],
    apiCapabilities: { read: true, write: false, webhooks: true, polling: true },
    description:
      "Open-source container vulnerability analysis tool for static analysis of container images",
  },

  // ==================== ADDITIONAL IDENTITY ====================
  {
    id: "duo_security",
    name: "Duo Security",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "identity.mfa_disabled",
      "identity.failed_login_threshold",
      "security.breach_detected",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["access_logs", "audit_reports", "incident_reports", "config_snapshots"],
    controlCategories: [
      "identity_management",
      "access_control",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Multi-factor authentication provider with device trust, adaptive policies, and SSO integration",
  },
  {
    id: "beyond_identity",
    name: "Beyond Identity",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "identity.mfa_disabled",
      "identity.failed_login_threshold",
      "hr.employee_onboarded",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["access_logs", "audit_reports", "config_snapshots", "access_reviews"],
    controlCategories: [
      "identity_management",
      "access_control",
      "security_monitoring",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Passwordless authentication platform with device-bound credentials and continuous risk assessment",
  },
  {
    id: "stytch",
    name: "Stytch",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "identity.failed_login_threshold",
      "evidence.auto_collected",
      "identity.mfa_disabled",
    ],
    evidenceTypes: ["access_logs", "audit_reports", "config_snapshots"],
    controlCategories: ["identity_management", "access_control", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Modern authentication API with passwordless auth, OAuth, and session management for developers",
  },
  {
    id: "clerk",
    name: "Clerk",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.mfa_disabled",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["access_logs", "audit_reports", "config_snapshots", "employee_records"],
    controlCategories: ["identity_management", "access_control", "hr_lifecycle", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Complete user management platform with authentication, authorization, and user profiles",
  },
  {
    id: "workos",
    name: "WorkOS",
    type: "bidirectional",
    category: "identity",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "identity.privileged_access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["access_logs", "access_reviews", "audit_reports", "config_snapshots"],
    controlCategories: ["identity_management", "access_control", "hr_lifecycle", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise SSO and directory sync platform with SAML, SCIM, and magic link authentication",
  },

  // ==================== ADDITIONAL COMMUNICATION ====================
  {
    id: "sendgrid",
    name: "SendGrid",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "communication.notification_delivered",
      "consent.opt_out_received",
      "consent.unsubscribe_processed",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: ["audit_logging", "compliance_management", "data_protection"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Email delivery platform with deliverability tools, analytics, and compliance management",
  },
  {
    id: "intercom",
    name: "Intercom",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "communication.notification_delivered",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "data_inventories", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "compliance_management",
      "audit_logging",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Customer messaging platform with live chat, bots, and product tours for customer engagement",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "audit.finding_reported",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "incident_reports", "data_inventories"],
    controlCategories: [
      "incident_response",
      "audit_logging",
      "data_protection",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Customer support platform with ticketing, knowledge base, and GDPR compliance tools",
  },
  {
    id: "freshdesk",
    name: "Freshdesk",
    type: "bidirectional",
    category: "communication",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "audit.finding_reported",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["audit_reports", "access_logs", "incident_reports", "data_inventories"],
    controlCategories: [
      "incident_response",
      "audit_logging",
      "data_protection",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Helpdesk and customer support software with automation, reporting, and data management",
  },

  // ==================== ADDITIONAL DEV TOOLS ====================
  {
    id: "circleci",
    name: "CircleCI",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "dev.code_scan_complete",
      "security.vulnerability_found",
      "dev.secret_detected",
    ],
    evidenceTypes: [
      "change_records",
      "code_scan_results",
      "vulnerability_reports",
      "audit_reports",
    ],
    controlCategories: [
      "change_management",
      "code_security",
      "vulnerability_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "CI/CD platform with automated testing, security scanning, and deployment pipelines",
  },
  {
    id: "jenkins",
    name: "Jenkins",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "dev.code_scan_complete",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "change_records",
      "code_scan_results",
      "audit_reports",
      "vulnerability_reports",
    ],
    controlCategories: [
      "change_management",
      "code_security",
      "vulnerability_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Open-source automation server for building, testing, and deploying software with extensive plugin ecosystem",
  },
  {
    id: "argocd",
    name: "ArgoCD",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "infrastructure.container_deployed",
      "cloud.config_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "change_records",
      "config_snapshots",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "change_management",
      "asset_management",
      "audit_logging",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "GitOps continuous delivery tool for Kubernetes with declarative configuration and automated sync",
  },
  {
    id: "backstage",
    name: "Backstage",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "dev.deployment_complete",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "config_snapshots", "change_records"],
    controlCategories: [
      "asset_management",
      "change_management",
      "audit_logging",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Developer portal platform for service catalog, documentation, and software templates",
  },
  {
    id: "linear",
    name: "Linear",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "audit.finding_reported",
      "compliance.gap_identified",
      "evidence.auto_collected",
      "control.auto_validated",
    ],
    evidenceTypes: [
      "change_records",
      "audit_reports",
      "incident_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "change_management",
      "incident_response",
      "audit_logging",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Modern issue tracking and project management tool with streamlined workflows and integrations",
  },

  // ==================== ADDITIONAL CLOUD PROVIDERS ====================
  {
    id: "vultr",
    name: "Vultr",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "vulnerability_reports"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "High-performance cloud compute with bare metal, VPS, and Kubernetes across 32 global locations",
  },
  {
    id: "linode",
    name: "Linode (Akamai)",
    type: "bidirectional",
    category: "cloud",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "cloud.config_change",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["config_snapshots", "access_logs", "audit_reports", "vulnerability_reports"],
    controlCategories: [
      "asset_management",
      "data_protection",
      "security_monitoring",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud infrastructure with compute, storage, and networking powered by Akamai's global network",
  },

  // ==================== ADDITIONAL SECURITY TOOLS ====================
  {
    id: "tenable",
    name: "Tenable",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.threat_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "compliance_assessments",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "security_monitoring",
      "compliance_management",
      "risk_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Exposure management platform with vulnerability scanning, web app security, and cloud security posture",
  },
  {
    id: "qualys",
    name: "Qualys",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.threat_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "compliance_assessments",
      "audit_reports",
      "config_snapshots",
    ],
    controlCategories: [
      "vulnerability_management",
      "security_monitoring",
      "compliance_management",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-based IT security and compliance platform with vulnerability management and policy compliance",
  },
  {
    id: "cybereason",
    name: "Cybereason",
    type: "bidirectional",
    category: "endpoint",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.malware_detected",
      "security.threat_detected",
      "endpoint.quarantine_action",
    ],
    evidenceTypes: ["incident_reports", "endpoint_status", "scan_results", "audit_reports"],
    controlCategories: [
      "endpoint_security",
      "incident_response",
      "security_monitoring",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "AI-powered endpoint protection platform with EDR, XDR, and managed detection and response",
  },
  {
    id: "darktrace",
    name: "Darktrace",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "network.traffic_anomaly",
      "security.vulnerability_found",
    ],
    evidenceTypes: ["incident_reports", "network_logs", "audit_reports", "vulnerability_reports"],
    controlCategories: [
      "security_monitoring",
      "incident_response",
      "network_security",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Self-learning AI for cyber defense with autonomous threat detection and response across digital assets",
  },
  {
    id: "rapid7",
    name: "Rapid7",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.vulnerability_found",
      "security.breach_detected",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "vulnerability_reports",
      "scan_results",
      "incident_reports",
      "compliance_assessments",
      "audit_reports",
    ],
    controlCategories: [
      "vulnerability_management",
      "security_monitoring",
      "incident_response",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Security analytics platform with InsightVM vulnerability management and InsightIDR SIEM/XDR",
  },
  {
    id: "alienvault",
    name: "AlienVault (AT&T)",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "security.vulnerability_found",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "incident_reports",
      "audit_reports",
      "vulnerability_reports",
      "compliance_assessments",
      "network_logs",
    ],
    controlCategories: [
      "security_monitoring",
      "incident_response",
      "vulnerability_management",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Unified Security Management platform with asset discovery, vulnerability assessment, and threat detection",
  },
  {
    id: "logrhythm",
    name: "LogRhythm",
    type: "bidirectional",
    category: "security",
    status: "inactive",
    config: {},
    events: [
      "security.breach_detected",
      "security.threat_detected",
      "audit.finding_reported",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "audit_reports",
      "incident_reports",
      "access_logs",
      "compliance_assessments",
      "network_logs",
    ],
    controlCategories: [
      "security_monitoring",
      "audit_logging",
      "incident_response",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "NextGen SIEM platform with security analytics, UEBA, and SOAR for threat detection and response",
  },
  {
    id: "mcafee",
    name: "McAfee Enterprise",
    type: "bidirectional",
    category: "endpoint",
    status: "inactive",
    config: {},
    events: [
      "security.malware_detected",
      "security.threat_detected",
      "endpoint.quarantine_action",
      "dlp.policy_violation",
    ],
    evidenceTypes: [
      "endpoint_status",
      "incident_reports",
      "scan_results",
      "dlp_reports",
      "audit_reports",
    ],
    controlCategories: ["endpoint_security", "dlp", "security_monitoring", "incident_response"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise security platform with endpoint protection, DLP, and cloud security solutions",
  },

  // ==================== HR & PEOPLE SYSTEMS ====================
  {
    id: "workday",
    name: "Workday",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "employee_records",
      "access_reviews",
      "training_records",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "hr_lifecycle",
      "access_control",
      "training_awareness",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise cloud platform for finance, HR, and planning with advanced people analytics",
  },
  {
    id: "bamboohr",
    name: "BambooHR",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["employee_records", "access_reviews", "training_records", "audit_reports"],
    controlCategories: ["hr_lifecycle", "access_control", "training_awareness", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "HR software for small and medium businesses with hiring, onboarding, and performance management",
  },
  {
    id: "gusto",
    name: "Gusto",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "employee_records",
      "compliance_assessments",
      "audit_reports",
      "training_records",
    ],
    controlCategories: [
      "hr_lifecycle",
      "compliance_management",
      "audit_logging",
      "training_awareness",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "All-in-one people platform for payroll, benefits, and HR with compliance automation",
  },
  {
    id: "paylocity",
    name: "Paylocity",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "employee_records",
      "access_reviews",
      "compliance_assessments",
      "audit_reports",
    ],
    controlCategories: ["hr_lifecycle", "access_control", "compliance_management", "audit_logging"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-based payroll and HCM platform with talent management and workforce analytics",
  },
  {
    id: "adp",
    name: "ADP",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "employee_records",
      "access_reviews",
      "compliance_assessments",
      "audit_reports",
      "training_records",
    ],
    controlCategories: [
      "hr_lifecycle",
      "access_control",
      "compliance_management",
      "training_awareness",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Global HR, payroll, and talent management solutions with compliance and workforce management",
  },
  {
    id: "paychex",
    name: "Paychex",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "employee_records",
      "compliance_assessments",
      "audit_reports",
      "access_reviews",
    ],
    controlCategories: ["hr_lifecycle", "compliance_management", "audit_logging", "access_control"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Integrated HR and payroll solutions with benefits administration and regulatory compliance",
  },
  {
    id: "rippling",
    name: "Rippling",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "hr.access_change",
      "identity.privileged_access_change",
    ],
    evidenceTypes: [
      "employee_records",
      "access_reviews",
      "config_snapshots",
      "audit_reports",
      "training_records",
    ],
    controlCategories: [
      "hr_lifecycle",
      "access_control",
      "identity_management",
      "training_awareness",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Unified workforce platform managing HR, IT, and finance with automated employee lifecycle",
  },
  {
    id: "deel",
    name: "Deel",
    type: "bidirectional",
    category: "hr",
    status: "inactive",
    config: {},
    events: [
      "hr.employee_onboarded",
      "hr.employee_offboarded",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "employee_records",
      "compliance_assessments",
      "audit_reports",
      "access_reviews",
    ],
    controlCategories: [
      "hr_lifecycle",
      "compliance_management",
      "vendor_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Global payroll and compliance platform for international hiring with EOR and contractor management",
  },

  // ==================== LEGAL & CONTRACT MANAGEMENT ====================
  {
    id: "docusign",
    name: "DocuSign",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.access_granted",
      "consent.preference_updated",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["policy_documents", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "policy_management",
      "audit_logging",
      "data_protection",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Electronic signature and contract lifecycle management with secure document workflows",
  },
  {
    id: "pandadoc",
    name: "PandaDoc",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.access_granted",
      "evidence.auto_collected",
      "consent.preference_updated",
    ],
    evidenceTypes: ["policy_documents", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "policy_management",
      "audit_logging",
      "data_protection",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Document automation platform with proposals, contracts, and e-signatures for sales teams",
  },
  {
    id: "ironclad",
    name: "Ironclad",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.policy_published",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["policy_documents", "audit_reports", "compliance_assessments", "access_logs"],
    controlCategories: [
      "policy_management",
      "compliance_management",
      "audit_logging",
      "vendor_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Digital contracting platform with AI-powered contract lifecycle management and analytics",
  },
  {
    id: "agiloft",
    name: "Agiloft",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.policy_published",
      "vendor.contract_renewed",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "policy_documents",
      "vendor_assessments",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "policy_management",
      "vendor_management",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "No-code CLM platform with AI contract intelligence and automated workflow management",
  },
  {
    id: "contractpodai",
    name: "ContractPodAi",
    type: "bidirectional",
    category: "document_management",
    status: "inactive",
    config: {},
    events: [
      "document.classified",
      "document.policy_published",
      "compliance.gap_identified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "policy_documents",
      "audit_reports",
      "compliance_assessments",
      "vendor_assessments",
    ],
    controlCategories: [
      "policy_management",
      "compliance_management",
      "vendor_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "AI-powered contract lifecycle management with risk analysis and compliance automation",
  },

  // ==================== CRM & SALES ====================
  {
    id: "salesforce",
    name: "Salesforce",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Enterprise CRM platform with customer data management, analytics, and privacy compliance tools",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Inbound marketing and CRM platform with GDPR tools, consent management, and data privacy features",
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "evidence.auto_collected",
      "audit.finding_reported",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Sales CRM and pipeline management tool with data export, deletion capabilities, and audit logs",
  },
  {
    id: "close_crm",
    name: "Close",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "evidence.auto_collected",
      "communication.notification_delivered",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Sales engagement CRM with built-in calling, email, and SMS for inside sales teams",
  },
  {
    id: "copper",
    name: "Copper",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "evidence.auto_collected",
      "audit.finding_reported",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Google Workspace-native CRM with relationship management and data compliance features",
  },
  {
    id: "monday_sales_crm",
    name: "Monday Sales CRM",
    type: "bidirectional",
    category: "crm",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "consent.preference_updated",
      "evidence.auto_collected",
      "audit.finding_reported",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "data_protection",
      "audit_logging",
      "compliance_management",
      "data_discovery",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Customizable sales CRM on monday.com platform with pipeline tracking and team collaboration",
  },

  // ==================== MARKETING & ANALYTICS ====================
  {
    id: "google_analytics",
    name: "Google Analytics",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "data_inventories",
      "audit_reports",
      "compliance_assessments",
      "config_snapshots",
    ],
    controlCategories: [
      "data_discovery",
      "compliance_management",
      "data_protection",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Web analytics platform with consent mode, data retention controls, and privacy-compliant measurement",
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
      "crm.data_request",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "compliance_assessments", "access_logs"],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Product analytics platform with user data management, GDPR exports, and privacy controls",
  },
  {
    id: "amplitude",
    name: "Amplitude",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
      "crm.data_request",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "compliance_assessments", "access_logs"],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Digital analytics platform with user privacy controls, data governance, and compliance features",
  },
  {
    id: "heap",
    name: "Heap",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
      "crm.data_request",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "compliance_assessments", "access_logs"],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Digital insights platform with automatic event capture, data governance, and privacy compliance",
  },
  {
    id: "segment",
    name: "Segment",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "crm.data_request",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "data_inventories",
      "audit_reports",
      "compliance_assessments",
      "config_snapshots",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "asset_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Customer data platform with consent management, data deletion, and privacy-first architecture",
  },
  {
    id: "posthog",
    name: "PostHog",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "consent.preference_updated",
      "consent.opt_out_received",
      "evidence.auto_collected",
      "crm.data_request",
    ],
    evidenceTypes: ["data_inventories", "audit_reports", "compliance_assessments", "access_logs"],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Open-source product analytics with self-hosting option, data anonymization, and privacy features",
  },

  // ==================== ADDITIONAL DEVOPS ====================
  {
    id: "travis_ci",
    name: "Travis CI",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "dev.code_scan_complete",
      "security.vulnerability_found",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "change_records",
      "code_scan_results",
      "audit_reports",
      "vulnerability_reports",
    ],
    controlCategories: [
      "change_management",
      "code_security",
      "vulnerability_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Hosted CI service for building and testing software projects with GitHub integration",
  },
  {
    id: "gitlab_ci",
    name: "GitLab CI/CD",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "dev.code_scan_complete",
      "security.vulnerability_found",
      "dev.secret_detected",
    ],
    evidenceTypes: [
      "change_records",
      "code_scan_results",
      "vulnerability_reports",
      "audit_reports",
    ],
    controlCategories: [
      "change_management",
      "code_security",
      "vulnerability_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Integrated DevSecOps platform with CI/CD, security scanning, and compliance management",
  },
  {
    id: "buildkite",
    name: "Buildkite",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "dev.code_scan_complete",
      "evidence.auto_collected",
      "security.vulnerability_found",
    ],
    evidenceTypes: [
      "change_records",
      "audit_reports",
      "code_scan_results",
      "vulnerability_reports",
    ],
    controlCategories: [
      "change_management",
      "audit_logging",
      "code_security",
      "vulnerability_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Hybrid CI/CD platform with self-hosted agents, pipeline visibility, and enterprise security",
  },
  {
    id: "flux",
    name: "Flux",
    type: "bidirectional",
    category: "dev_tools",
    status: "inactive",
    config: {},
    events: [
      "dev.deployment_complete",
      "infrastructure.container_deployed",
      "cloud.config_change",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "change_records",
      "config_snapshots",
      "audit_reports",
      "compliance_assessments",
    ],
    controlCategories: [
      "change_management",
      "asset_management",
      "audit_logging",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "GitOps toolkit for Kubernetes with continuous delivery, progressive delivery, and multi-tenancy",
  },

  // ==================== ADDITIONAL BLOCKCHAIN ====================
  {
    id: "solana_rpc",
    name: "Solana RPC",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["config_snapshots", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "High-performance Solana blockchain RPC nodes for transaction processing and data indexing",
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["config_snapshots", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Ethereum Layer 2 scaling solution with optimistic rollups for fast and cheap transactions",
  },
  {
    id: "optimism",
    name: "Optimism",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: ["config_snapshots", "audit_reports", "access_logs", "compliance_assessments"],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Ethereum Layer 2 with OP Stack for scalable, low-cost Ethereum transactions",
  },
  {
    id: "zksync",
    name: "zkSync",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "config_snapshots",
      "audit_reports",
      "access_logs",
      "compliance_assessments",
      "encryption_status",
    ],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "compliance_management",
      "data_protection",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Zero-knowledge rollup Layer 2 for Ethereum with native account abstraction and privacy features",
  },
  {
    id: "starknet",
    name: "StarkNet",
    type: "bidirectional",
    category: "blockchain",
    status: "inactive",
    config: {},
    events: [
      "cloud.config_change",
      "security.vulnerability_found",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "config_snapshots",
      "audit_reports",
      "access_logs",
      "compliance_assessments",
      "encryption_status",
    ],
    controlCategories: [
      "asset_management",
      "security_monitoring",
      "compliance_management",
      "data_protection",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Zero-knowledge validity rollup with Cairo smart contracts for scalable and secure computation",
  },

  // ==================== DATA & BI ====================
  {
    id: "snowflake",
    name: "Snowflake",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "compliance_assessments",
      "config_snapshots",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "Cloud data platform with data sharing, governance, and row-level access policies",
  },
  {
    id: "databricks",
    name: "Databricks",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "evidence.auto_collected",
      "security.vulnerability_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "compliance_assessments",
      "config_snapshots",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "security_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Unified data analytics platform with Unity Catalog for governance and fine-grained access control",
  },
  {
    id: "bigquery",
    name: "BigQuery",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "cloud.storage_sync",
      "evidence.auto_collected",
      "compliance.gap_identified",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "compliance_assessments",
      "config_snapshots",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
    ],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Serverless data warehouse with column-level security, data masking, and audit logging",
  },
  {
    id: "looker",
    name: "Looker",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "evidence.auto_collected",
      "identity.privileged_access_change",
      "audit.finding_reported",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "access_reviews"],
    controlCategories: ["data_discovery", "access_control", "audit_logging", "data_protection"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description: "BI platform with semantic data modeling, access controls, and embedded analytics",
  },
  {
    id: "mode_analytics",
    name: "Mode Analytics",
    type: "bidirectional",
    category: "analytics",
    status: "inactive",
    config: {},
    events: [
      "cloud.new_data_source",
      "evidence.auto_collected",
      "identity.privileged_access_change",
      "audit.finding_reported",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "access_reviews"],
    controlCategories: ["data_discovery", "access_control", "audit_logging", "data_protection"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Collaborative analytics platform with SQL, Python, and R for data teams with access governance",
  },

  // ==================== PRACTICE MANAGEMENT (Veterinary, Medical, Professional Services) ====================
  {
    id: "ezyvet",
    name: "ezyVet",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-based veterinary practice management software with client records, patient data, and billing integration for DSAR automation and data retention",
    documentationUrl: "https://developer.ezyvet.com/",
  },
  {
    id: "digitail",
    name: "Digitail",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Modern veterinary practice management platform with AI-powered features, client communication, and medical records for privacy compliance automation",
    documentationUrl: "https://www.digitail.io/",
  },
  {
    id: "petsoftware_pims",
    name: "PetSoftware PIMS",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "dlp_reports"],
    controlCategories: ["data_discovery", "data_protection", "compliance_management", "dlp"],
    apiCapabilities: { read: true, write: false, webhooks: false, polling: true },
    description:
      "Practice information management system for veterinary clinics with client and patient record integration",
  },
  {
    id: "cornerstone_idexx",
    name: "Cornerstone (IDEXX)",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "dlp_reports"],
    controlCategories: ["data_discovery", "data_protection", "compliance_management", "dlp"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Veterinary practice management software from IDEXX with integrated diagnostics, client communications, and medical records",
    documentationUrl: "https://www.idexx.com/en/veterinary/software-services/cornerstone-software/",
  },
  {
    id: "avimark",
    name: "AVImark (Covetrus)",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "dlp_reports"],
    controlCategories: ["data_discovery", "data_protection", "compliance_management", "dlp"],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Veterinary practice management software with comprehensive client and patient record management",
  },
  {
    id: "provet_cloud",
    name: "Provet Cloud",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Cloud-based veterinary practice management with GDPR-compliant data handling and multi-clinic support",
    documentationUrl: "https://www.provet.cloud/",
  },

  // ==================== REGULATORY COMPLIANCE (DEA, PDMP, State Boards) ====================
  {
    id: "pdmp_nabp",
    name: "PDMP Gateway (NABP PMP InterConnect)",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "compliance.prescription_reported",
      "compliance.query_submitted",
      "evidence.auto_collected",
      "compliance.threshold_alert",
    ],
    evidenceTypes: [
      "prescription_reports",
      "dispensing_logs",
      "query_histories",
      "threshold_alerts",
      "audit_trails",
    ],
    controlCategories: [
      "controlled_substance_tracking",
      "prescription_monitoring",
      "compliance_management",
      "audit_logging",
    ],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "National Association of Boards of Pharmacy PMP InterConnect for automated prescription drug monitoring program reporting across all 50 states",
    documentationUrl: "https://nabp.pharmacy/programs/pmp-interconnect/",
  },
  {
    id: "pdmp_bamboo_health",
    name: "Bamboo Health (NarxCare/PMPnow)",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "compliance.prescription_reported",
      "compliance.query_submitted",
      "compliance.risk_score_calculated",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "prescription_reports",
      "risk_scores",
      "narxcare_reports",
      "query_histories",
      "overdose_risk_alerts",
    ],
    controlCategories: [
      "controlled_substance_tracking",
      "prescription_monitoring",
      "risk_assessment",
      "compliance_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Leading PDMP platform providing NarxCare analytics, PMPnow real-time queries, and overdose risk scoring for controlled substance compliance",
    documentationUrl: "https://bamboohealth.com/",
  },
  {
    id: "dea_arcos",
    name: "DEA ARCOS Reporting",
    type: "outbound",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "compliance.controlled_substance_transaction",
      "compliance.disposal_reported",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "arcos_reports",
      "transaction_records",
      "disposal_certificates",
      "dea_form_41",
      "audit_trails",
    ],
    controlCategories: [
      "controlled_substance_tracking",
      "dea_compliance",
      "disposal_documentation",
      "audit_logging",
    ],
    apiCapabilities: { read: false, write: true, webhooks: false, polling: false },
    description:
      "DEA Automation of Reports and Consolidated Orders System for automated controlled substance acquisition and distribution reporting",
    documentationUrl: "https://www.deadiversion.usdoj.gov/arcos/",
  },
  {
    id: "state_veterinary_boards",
    name: "State Veterinary Licensing Boards",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "compliance.license_verified",
      "compliance.ce_credits_submitted",
      "compliance.renewal_reminder",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "license_verifications",
      "ce_transcripts",
      "renewal_confirmations",
      "disciplinary_checks",
      "audit_trails",
    ],
    controlCategories: [
      "license_management",
      "ce_tracking",
      "compliance_management",
      "regulatory_monitoring",
    ],
    apiCapabilities: { read: true, write: true, webhooks: false, polling: true },
    description:
      "Integration with state veterinary licensing boards for license verification, CE credit submission, and renewal automation across all jurisdictions",
  },
  {
    id: "aavsb_race",
    name: "AAVSB RACE CE Tracking",
    type: "bidirectional",
    category: "grc",
    status: "inactive",
    config: {},
    events: [
      "compliance.ce_course_completed",
      "compliance.credits_verified",
      "evidence.auto_collected",
    ],
    evidenceTypes: [
      "ce_transcripts",
      "course_completions",
      "credit_verifications",
      "provider_audits",
    ],
    controlCategories: ["ce_tracking", "compliance_management", "credential_verification"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "AAVSB Registry of Approved Continuing Education for automated CE credit tracking and verification for veterinary professionals",
    documentationUrl: "https://www.aavsb.org/",
  },
  {
    id: "jane_app",
    name: "Jane App",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Healthcare practice management for allied health professionals with patient records, scheduling, and billing",
    documentationUrl: "https://jane.app/",
  },
  {
    id: "cliniko",
    name: "Cliniko",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Practice management software for healthcare clinics with patient records, appointments, and invoicing",
    documentationUrl: "https://www.cliniko.com/",
  },
  {
    id: "clio",
    name: "Clio",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
      "document.classified",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
      "policy_management",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Legal practice management platform with client matter management, document storage, and billing for law firm data governance",
    documentationUrl: "https://www.clio.com/",
  },
  {
    id: "practice_panther",
    name: "PracticePanther",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Law practice management software with case management, time tracking, and client data protection",
  },
  {
    id: "karbon",
    name: "Karbon",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "hr.access_change",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
      "document.classified",
    ],
    evidenceTypes: [
      "data_inventories",
      "access_logs",
      "audit_reports",
      "employee_records",
      "dlp_reports",
    ],
    controlCategories: [
      "data_discovery",
      "data_protection",
      "compliance_management",
      "access_control",
      "dlp",
    ],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Practice management for accounting firms with workflow automation, client management, and document handling",
    documentationUrl: "https://karbonhq.com/",
  },
  {
    id: "canopy",
    name: "Canopy",
    type: "bidirectional",
    category: "practice_management",
    status: "inactive",
    config: {},
    events: [
      "crm.data_request",
      "cloud.new_data_source",
      "evidence.auto_collected",
      "dlp.sensitive_data_found",
      "document.classified",
    ],
    evidenceTypes: ["data_inventories", "access_logs", "audit_reports", "dlp_reports"],
    controlCategories: ["data_discovery", "data_protection", "compliance_management", "dlp"],
    apiCapabilities: { read: true, write: true, webhooks: true, polling: true },
    description:
      "Accounting practice management with client portal, document management, and tax resolution workflows",
    documentationUrl: "https://www.canopytax.com/",
  },
];

export async function processInboundWebhook(
  orgProfileId: string,
  payload: WebhookPayload,
  apiKeyId?: string,
): Promise<WebhookResult> {
  const actionsTriggered: string[] = [];
  let tasksCreated = 0;

  try {
    const eventConfig =
      SUPPORTED_WEBHOOK_EVENTS[payload.event as keyof typeof SUPPORTED_WEBHOOK_EVENTS];

    if (!eventConfig) {
      return {
        success: false,
        eventType: payload.event,
        actionsTriggered: [],
        tasksCreated: 0,
        message: `Unsupported event type: ${payload.event}`,
      };
    }

    await storage.createWebhookLog({
      webhookId: apiKeyId || "system",
      eventType: payload.event,
      eventId: crypto.randomUUID(),
      payload: payload.data,
      status: "pending",
    });

    switch (payload.event) {
      case "security.breach_detected":
      case "security.vulnerability_found":
      case "security.threat_detected":
      case "security.malware_detected":
        tasksCreated += await handleSecurityEvent(orgProfileId, payload);
        actionsTriggered.push("incident_created", "notifications_sent");
        break;

      case "hr.employee_offboarded":
        tasksCreated += await handleEmployeeOffboarding(orgProfileId, payload);
        actionsTriggered.push("access_review_scheduled", "data_retention_check");
        break;

      case "hr.employee_onboarded":
        tasksCreated += await handleEmployeeOnboarding(orgProfileId, payload);
        actionsTriggered.push("training_assigned", "access_provisioned");
        break;

      case "hr.access_change":
        tasksCreated += await handleAccessChange(orgProfileId, payload);
        actionsTriggered.push("access_review_logged");
        break;

      case "crm.data_request":
        tasksCreated += await handleDataRequest(orgProfileId, payload);
        actionsTriggered.push("dsar_created", "notifications_sent");
        break;

      case "cloud.new_data_source":
        tasksCreated += await handleNewDataSource(orgProfileId, payload);
        actionsTriggered.push("data_inventory_updated", "classification_pending");
        break;

      case "vendor.assessment_due":
      case "vendor.contract_renewed":
        tasksCreated += await handleVendorEvent(orgProfileId, payload);
        actionsTriggered.push("vendor_review_scheduled");
        break;

      case "audit.finding_reported":
      case "compliance.gap_identified":
        tasksCreated += await handleComplianceEvent(orgProfileId, payload);
        actionsTriggered.push("remediation_task_created");
        break;

      case "evidence.auto_collected":
        tasksCreated += await handleEvidenceCollected(orgProfileId, payload);
        actionsTriggered.push("evidence_stored", "control_updated");
        break;

      case "control.auto_validated":
        tasksCreated += await handleControlValidated(orgProfileId, payload);
        actionsTriggered.push("control_status_updated", "audit_log_created");
        break;

      case "policy.auto_updated":
        tasksCreated += await handlePolicyUpdated(orgProfileId, payload);
        actionsTriggered.push("policy_version_created", "notifications_sent");
        break;

      case "dlp.sensitive_data_found":
      case "dlp.policy_violation":
        tasksCreated += await handleDlpEvent(orgProfileId, payload);
        actionsTriggered.push("incident_created", "data_classification_review");
        break;

      case "endpoint.quarantine_action":
      case "endpoint.agent_offline":
        tasksCreated += await handleEndpointEvent(orgProfileId, payload);
        actionsTriggered.push("endpoint_status_logged");
        break;

      case "network.firewall_change":
      case "network.traffic_anomaly":
        tasksCreated += await handleNetworkEvent(orgProfileId, payload);
        actionsTriggered.push("network_event_logged");
        break;

      case "identity.mfa_disabled":
      case "identity.privileged_access_change":
      case "identity.failed_login_threshold":
        tasksCreated += await handleIdentityEvent(orgProfileId, payload);
        actionsTriggered.push("identity_event_logged", "security_review_triggered");
        break;

      case "dev.code_scan_complete":
      case "dev.secret_detected":
        tasksCreated += await handleDevSecEvent(orgProfileId, payload);
        actionsTriggered.push("vulnerability_logged");
        break;

      default:
        actionsTriggered.push("logged");
    }

    await storage.updateWebhookLog(payload.event, {
      status: "success",
      deliveredAt: new Date(),
    });

    return {
      success: true,
      eventType: payload.event,
      actionsTriggered,
      tasksCreated,
      message: `Successfully processed ${payload.event} event`,
    };
  } catch (error) {
    logger.error(`[integrationHub] Error processing webhook:`, error);

    await storage.updateWebhookLog(payload.event, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });

    return {
      success: false,
      eventType: payload.event,
      actionsTriggered,
      tasksCreated,
      message: `Failed to process webhook: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

async function handleSecurityEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const severity = payload.data.severity || "high";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Security Incident: ${payload.data.title || payload.event}`,
    description: `Source: ${payload.source}\n\n${payload.data.description || "Security event detected via integration"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.incidentId || crypto.randomUUID(),
    sourceEntityType: "security_incident",
    status: "not_started",
    priority: severity === "critical" ? "critical" : "high",
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await triggerAutomation(
    AUTOMATION_EVENTS.INCIDENT_CREATED,
    { title: payload.data.title, severity, source: payload.source },
    { orgProfileId },
  );

  return 1;
}

async function handleEmployeeOffboarding(
  orgProfileId: string,
  payload: WebhookPayload,
): Promise<number> {
  const employeeId = payload.data.employeeId;
  const employeeName = payload.data.employeeName || "Unknown";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Data Access Review: ${employeeName} Offboarding`,
    description: `Employee ${employeeName} (${employeeId}) has been offboarded. Review and revoke data access permissions.`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: employeeId || crypto.randomUUID(),
    sourceEntityType: "employee_offboarding",
    status: "not_started",
    priority: "high",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Data Retention Check: ${employeeName}`,
    description: `Review data retention requirements for offboarded employee ${employeeName}.`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: employeeId || crypto.randomUUID(),
    sourceEntityType: "data_retention",
    status: "not_started",
    priority: "medium",
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return 2;
}

async function handleEmployeeOnboarding(
  orgProfileId: string,
  payload: WebhookPayload,
): Promise<number> {
  const employeeName = payload.data.employeeName || "New Employee";

  const modules = await storage.getTrainingModules();
  const requiredModules = modules.filter((m) => m.isRequired);

  for (const module of requiredModules.slice(0, 5)) {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    await storage.createTrainingAssignment({
      moduleId: module.id,
      scope: "individual",
      targetUserId: payload.data.userId,
      dueDate,
      assignedBy: "system",
      notes: `Auto-assigned via ${payload.source} integration for new employee ${employeeName}`,
      isActive: true,
    });
  }

  return requiredModules.length > 0 ? Math.min(requiredModules.length, 5) : 0;
}

async function handleAccessChange(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const employeeName = payload.data.employeeName || "Unknown";
  const changeType = payload.data.changeType || "access_modification";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Access Change Review: ${employeeName}`,
    description: `Access ${changeType} for ${employeeName}. Review and validate access rights are appropriate.`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.employeeId || crypto.randomUUID(),
    sourceEntityType: "access_change",
    status: "not_started",
    priority: "medium",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return 1;
}

async function handleDataRequest(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const now = new Date();
  const dueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await storage.createDsarRequest({
    ticketNumber: `DSAR-${Date.now().toString(36).toUpperCase()}`,
    type: payload.data.requestType || "access",
    status: "pending",
    requesterEmail: payload.data.email || "unknown@example.com",
    requesterName: `${payload.data.firstName || "Unknown"} ${payload.data.lastName || "Requester"}`,
    description: payload.data.description || `Request received via ${payload.source} integration`,
    deadlineDate: dueDate,
  });

  await triggerAutomation(
    AUTOMATION_EVENTS.DSAR_CREATED,
    {
      email: payload.data.email,
      requestType: payload.data.requestType,
      source: payload.source,
    },
    { orgProfileId },
  );

  return 1;
}

async function handleNewDataSource(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const dataSourceName = payload.data.name || "New Data Source";
  const dataSourceType = payload.data.type || "cloud_storage";

  await storage.createDataInventoryItem({
    category: dataSourceName,
    dataType: dataSourceType,
    examples: `Discovered via ${payload.source} integration`,
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: payload.data.retentionPeriod || "to_be_determined",
    legalBasis: "to_be_determined",
    processingPurpose: payload.data.purposes?.join(", ") || "processing",
  });

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Classify New Data Source: ${dataSourceName}`,
    description: `A new data source "${dataSourceName}" was discovered via ${payload.source}. Please classify the data and assign appropriate controls.`,
    taskType: "custom",
    lifecycleStage: "assessment",
    sourceModule: "integration",
    sourceEntityId: crypto.randomUUID(),
    sourceEntityType: "data_discovery",
    status: "not_started",
    priority: "medium",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  return 2;
}

async function handleVendorEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const vendorName = payload.data.vendorName || "Unknown Vendor";
  const eventType =
    payload.event === "vendor.contract_renewed" ? "contract_renewal" : "assessment_due";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Vendor Review: ${vendorName}`,
    description: `${eventType === "contract_renewal" ? "Contract has been renewed for" : "Assessment is due for"} vendor "${vendorName}". Please conduct a privacy and security review.`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.vendorId || crypto.randomUUID(),
    sourceEntityType: "vendor",
    status: "not_started",
    priority: eventType === "assessment_due" ? "high" : "medium",
    dueDate: new Date(
      Date.now() + (eventType === "assessment_due" ? 14 : 30) * 24 * 60 * 60 * 1000,
    ),
  });

  await triggerAutomation(
    AUTOMATION_EVENTS.VENDOR_REVIEW_DUE,
    { vendorName, eventType },
    { orgProfileId },
  );

  return 1;
}

async function handleComplianceEvent(
  orgProfileId: string,
  payload: WebhookPayload,
): Promise<number> {
  const finding = payload.data.finding || "Compliance gap identified";
  const severity = payload.data.severity || "medium";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Remediation Required: ${finding}`,
    description: `${payload.event === "audit.finding_reported" ? "Audit finding" : "Compliance gap"} reported via ${payload.source}.\n\nDetails: ${payload.data.details || finding}`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.findingId || crypto.randomUUID(),
    sourceEntityType: "compliance_finding",
    status: "not_started",
    priority: severity === "critical" ? "critical" : severity === "high" ? "high" : "medium",
    dueDate: new Date(Date.now() + (severity === "critical" ? 7 : 30) * 24 * 60 * 60 * 1000),
  });

  return 1;
}

async function handleEvidenceCollected(
  orgProfileId: string,
  payload: WebhookPayload,
): Promise<number> {
  const evidenceType = payload.data.evidenceType || "general";
  const controlId = payload.data.controlId;

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Evidence Collected: ${evidenceType}`,
    description: `New evidence automatically collected via ${payload.source}.${controlId ? ` Control: ${controlId}` : ""}\n\nEvidence details: ${JSON.stringify(payload.data.evidence || {}, null, 2)}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.evidenceId || crypto.randomUUID(),
    sourceEntityType: "evidence_collection",
    status: "completed",
    priority: "low",
    dueDate: new Date(),
  });

  return 1;
}

async function handleControlValidated(
  orgProfileId: string,
  payload: WebhookPayload,
): Promise<number> {
  const controlId = payload.data.controlId || "Unknown";
  const validationResult = payload.data.result || "passed";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Control Validated: ${controlId}`,
    description: `Control ${controlId} was automatically validated via ${payload.source}.\n\nResult: ${validationResult}\nDetails: ${payload.data.details || "No additional details"}`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: controlId,
    sourceEntityType: "control_validation",
    status: validationResult === "passed" ? "completed" : "not_started",
    priority: validationResult === "failed" ? "high" : "low",
    dueDate:
      validationResult === "passed" ? new Date() : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return 1;
}

async function handlePolicyUpdated(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const policyName = payload.data.policyName || "Unknown Policy";
  const updateType = payload.data.updateType || "modification";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Policy Updated: ${policyName}`,
    description: `Policy "${policyName}" was automatically updated via ${payload.source}.\n\nUpdate type: ${updateType}\nChanges: ${payload.data.changes || "See policy details"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.policyId || crypto.randomUUID(),
    sourceEntityType: "policy_update",
    status: "not_started",
    priority: "medium",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  await triggerAutomation(
    AUTOMATION_EVENTS.POLICY_UPDATED,
    { policyName, updateType, source: payload.source },
    { orgProfileId },
  );

  return 1;
}

async function handleDlpEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const dataType = payload.data.dataType || "sensitive data";
  const location = payload.data.location || "unknown location";
  const severity = payload.data.severity || "high";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `DLP Alert: ${payload.event === "dlp.policy_violation" ? "Policy Violation" : "Sensitive Data Found"}`,
    description: `${dataType} detected at ${location} via ${payload.source}.\n\nDetails: ${payload.data.details || "Review required"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.alertId || crypto.randomUUID(),
    sourceEntityType: "dlp_alert",
    status: "not_started",
    priority: severity === "critical" ? "critical" : "high",
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await triggerAutomation(
    AUTOMATION_EVENTS.INCIDENT_CREATED,
    { title: `DLP Alert: ${dataType}`, severity, source: payload.source },
    { orgProfileId },
  );

  return 1;
}

async function handleEndpointEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const hostname = payload.data.hostname || "Unknown Host";
  const eventType =
    payload.event === "endpoint.quarantine_action" ? "Quarantine Action" : "Agent Offline";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Endpoint Alert: ${eventType} - ${hostname}`,
    description: `Endpoint event detected via ${payload.source}.\n\nHost: ${hostname}\nDetails: ${payload.data.details || "Review required"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.endpointId || crypto.randomUUID(),
    sourceEntityType: "endpoint_alert",
    status: "not_started",
    priority: payload.event === "endpoint.quarantine_action" ? "high" : "medium",
    dueDate: new Date(
      Date.now() + (payload.event === "endpoint.quarantine_action" ? 24 : 72) * 60 * 60 * 1000,
    ),
  });

  return 1;
}

async function handleNetworkEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const eventType =
    payload.event === "network.firewall_change" ? "Firewall Change" : "Traffic Anomaly";
  const severity = payload.data.severity || "medium";

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Network Alert: ${eventType}`,
    description: `Network event detected via ${payload.source}.\n\nDetails: ${payload.data.details || "Review required"}\nSource IP: ${payload.data.sourceIp || "N/A"}\nDestination: ${payload.data.destination || "N/A"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.eventId || crypto.randomUUID(),
    sourceEntityType: "network_event",
    status: "not_started",
    priority: severity === "critical" ? "critical" : severity === "high" ? "high" : "medium",
    dueDate: new Date(Date.now() + (severity === "critical" ? 4 : 24) * 60 * 60 * 1000),
  });

  return 1;
}

async function handleIdentityEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const username = payload.data.username || "Unknown User";
  let eventDescription = "";
  let priority: "critical" | "high" | "medium" | "low" = "high";

  switch (payload.event) {
    case "identity.mfa_disabled":
      eventDescription = `MFA was disabled for user ${username}`;
      priority = "high";
      break;
    case "identity.privileged_access_change":
      eventDescription = `Privileged access changed for user ${username}`;
      priority = "high";
      break;
    case "identity.failed_login_threshold":
      eventDescription = `Failed login threshold exceeded for user ${username}`;
      priority = "medium";
      break;
  }

  await storage.createLifecycleTask({
    orgProfileId,
    title: `Identity Alert: ${payload.event
      .split(".")[1]
      ?.replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())}`,
    description: `${eventDescription} via ${payload.source}.\n\nDetails: ${payload.data.details || "Security review required"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.userId || crypto.randomUUID(),
    sourceEntityType: "identity_event",
    status: "not_started",
    priority,
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  return 1;
}

async function handleDevSecEvent(orgProfileId: string, payload: WebhookPayload): Promise<number> {
  const repository = payload.data.repository || "Unknown Repository";
  const severity = payload.data.severity || "medium";
  const isSecret = payload.event === "dev.secret_detected";

  await storage.createLifecycleTask({
    orgProfileId,
    title: isSecret ? `Secret Detected in ${repository}` : `Code Scan Complete: ${repository}`,
    description: `${isSecret ? "Secret/credential detected" : "Code security scan completed"} via ${payload.source}.\n\nRepository: ${repository}\nBranch: ${payload.data.branch || "N/A"}\nFindings: ${payload.data.findingsCount || 0}\nDetails: ${payload.data.details || "Review required"}`,
    taskType: "custom",
    lifecycleStage: "monitoring",
    sourceModule: "integration",
    sourceEntityId: payload.data.scanId || crypto.randomUUID(),
    sourceEntityType: "code_security",
    status: "not_started",
    priority: isSecret ? "critical" : severity === "high" ? "high" : "medium",
    dueDate: new Date(Date.now() + (isSecret ? 4 : 24) * 60 * 60 * 1000),
  });

  if (isSecret) {
    await triggerAutomation(
      AUTOMATION_EVENTS.INCIDENT_CREATED,
      { title: `Secret detected in ${repository}`, severity: "critical", source: payload.source },
      { orgProfileId },
    );
  }

  return 1;
}

export function getAvailableConnectors(): IntegrationConnector[] {
  return CONNECTOR_TEMPLATES;
}

export function getAvailableConnectorsWithMetadata(): Array<
  IntegrationConnector & { registryMetadata?: ConnectorMetadata }
> {
  return CONNECTOR_TEMPLATES.map((connector) => ({
    ...connector,
    registryMetadata: connectorRegistry.getMetadata(connector.id),
  }));
}

export async function getConnectorInstance(connectorId: string): Promise<ConnectorInstance | null> {
  if (!connectorRegistry.isRegistered(connectorId)) {
    logger.warn(`[IntegrationHub] Connector ${connectorId} not registered`);
    return null;
  }

  return connectorRegistry.getInstance(connectorId);
}

export function releaseConnectorInstance(connectorId: string, instance: ConnectorInstance): void {
  connectorRegistry.releaseInstance(connectorId, instance);
}

export function getConnectorPoolStats() {
  return connectorRegistry.getPoolStats();
}

export function getConnectorsByCategory(
  category: IntegrationConnector["category"],
): IntegrationConnector[] {
  return CONNECTOR_TEMPLATES.filter((connector) => connector.category === category);
}

export function getConnectorsByControlCategory(
  controlCategory: ControlCategory,
): IntegrationConnector[] {
  return CONNECTOR_TEMPLATES.filter((connector) =>
    connector.controlCategories.includes(controlCategory),
  );
}

export function getConnectorsByEvidenceType(evidenceType: EvidenceType): IntegrationConnector[] {
  return CONNECTOR_TEMPLATES.filter((connector) => connector.evidenceTypes.includes(evidenceType));
}

export function getConnectorsForControl(
  controlId: string,
  controlCategories: ControlCategory[],
): IntegrationConnector[] {
  return CONNECTOR_TEMPLATES.filter((connector) =>
    connector.controlCategories.some((category) => controlCategories.includes(category)),
  );
}

export function getSupportedEvents(): string[] {
  return Object.keys(SUPPORTED_WEBHOOK_EVENTS);
}

export function getEventsByCategory(category: string): string[] {
  return Object.keys(SUPPORTED_WEBHOOK_EVENTS).filter((event) => event.startsWith(category));
}

export function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(`sha256=${expectedSignature}`));
}

export async function generateIntegrationApiKey(
  orgProfileId: string,
  connectorId: string,
): Promise<{ apiKey: string; keyId: string }> {
  const keyId = crypto.randomUUID();
  const apiKey = `hg_${connectorId}_${crypto.randomBytes(32).toString("hex")}`;

  const hashedKey = crypto.createHash("sha256").update(apiKey).digest("hex");

  await storage.createApiKey({
    orgProfileId,
    keyHash: hashedKey,
    keyPrefix: apiKey.slice(0, 10),
    lastFourChars: apiKey.slice(-4),
    name: `${connectorId} Integration Key`,
    scopes: ["webhooks", "data_sync"],
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  return { apiKey, keyId };
}

export async function syncConnectorStatus(orgProfileId: string): Promise<IntegrationConnector[]> {
  const apiKeys = await storage.getApiKeys(orgProfileId);

  return CONNECTOR_TEMPLATES.map((connector) => ({
    ...connector,
    status: apiKeys.some((key) => key.name?.includes(connector.id)) ? "active" : "inactive",
  }));
}

export function getConnectorStats(): {
  total: number;
  byCategory: Record<string, number>;
  byControlCategory: Record<string, number>;
  byEvidenceType: Record<string, number>;
} {
  const byCategory: Record<string, number> = {};
  const byControlCategory: Record<string, number> = {};
  const byEvidenceType: Record<string, number> = {};

  for (const connector of CONNECTOR_TEMPLATES) {
    byCategory[connector.category] = (byCategory[connector.category] || 0) + 1;

    for (const cc of connector.controlCategories) {
      byControlCategory[cc] = (byControlCategory[cc] || 0) + 1;
    }

    for (const et of connector.evidenceTypes) {
      byEvidenceType[et] = (byEvidenceType[et] || 0) + 1;
    }
  }

  return {
    total: CONNECTOR_TEMPLATES.length,
    byCategory,
    byControlCategory,
    byEvidenceType,
  };
}

export interface WebhookResilienceResult extends WebhookResult {
  circuitBreakerState?: string;
  degraded?: boolean;
  queuedForRetry?: boolean;
  correlationId: string;
}

const RETRIABLE_ERROR_PATTERNS = [
  "timeout",
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "network",
  "unavailable",
  "503",
  "504",
  "502",
  "rate limit",
];

function isRetriableError(error: Error | string): boolean {
  const errorMessage = typeof error === "string" ? error : error.message;
  return RETRIABLE_ERROR_PATTERNS.some((pattern) =>
    errorMessage.toLowerCase().includes(pattern.toLowerCase()),
  );
}

function mapEventPriorityToQueuePriority(eventPriority: string): OperationPriority {
  switch (eventPriority) {
    case "critical":
      return "critical";
    case "high":
      return "high";
    case "low":
      return "low";
    default:
      return "normal";
  }
}

export async function processWebhookWithResilience(
  payload: WebhookPayload,
  orgProfileId: string = "default",
): Promise<WebhookResilienceResult> {
  const correlationId = generateCorrelationId();
  const connectorId = payload.source;
  const circuitBreakerId = `connector_${connectorId}`;
  const startTime = Date.now();

  const circuitBreakerStatus = getCircuitBreakerStatus(circuitBreakerId);
  const degradationState = getDegradationState(connectorId);

  if (circuitBreakerStatus && circuitBreakerStatus.state === "open") {
    logAutomationEvent({
      eventType: "webhook_fail",
      category: "failure",
      severity: "warning",
      systemId: "integration-hub",
      operation: `webhook:${payload.event}`,
      status: "skipped",
      metadata: {
        connectorId,
        correlationId,
        circuitBreakerState: "open",
      },
    });

    const eventConfig =
      SUPPORTED_WEBHOOK_EVENTS[payload.event as keyof typeof SUPPORTED_WEBHOOK_EVENTS];
    const priority = eventConfig?.priority || "normal";

    enqueue(
      "webhook",
      {
        payload,
        orgProfileId,
        connectorId,
      },
      mapEventPriorityToQueuePriority(priority),
      undefined,
      {
        correlationId,
        originalEvent: payload.event,
      },
    );

    return {
      success: false,
      eventType: payload.event,
      actionsTriggered: [],
      tasksCreated: 0,
      message: `Circuit breaker is open for ${connectorId}. Webhook queued for retry.`,
      circuitBreakerState: "open",
      queuedForRetry: true,
      correlationId,
    };
  }

  if (degradationState && degradationState.mode !== "normal") {
    const degradedResult = handleDegradedOperation(connectorId, `webhook:${payload.event}`, {
      payload,
      orgProfileId,
    });

    logAutomationEvent({
      eventType: "webhook_fail",
      category: "failure",
      severity: "warning",
      systemId: "integration-hub",
      operation: `webhook:${payload.event}`,
      status: "skipped",
      metadata: {
        connectorId,
        correlationId,
        degradationMode: degradationState.mode,
        action: degradedResult.action,
      },
    });

    return {
      success: false,
      eventType: payload.event,
      actionsTriggered: [],
      tasksCreated: 0,
      message: `System ${connectorId} is in ${degradationState.mode} mode. ${degradedResult.message}`,
      degraded: true,
      queuedForRetry: degradedResult.action === "queued",
      correlationId,
    };
  }

  try {
    const result = await executeWithCircuitBreaker(circuitBreakerId, async () => {
      return await processInboundWebhook(orgProfileId, payload);
    });

    const duration = Date.now() - startTime;

    recordHealthCheck(connectorId, true, duration);

    logSuccess(
      "integration-hub",
      `webhook:${payload.event}`,
      duration,
      {
        tasksCreated: result.tasksCreated,
        actionsTriggered: result.actionsTriggered,
      },
      {
        connectorId,
        correlationId,
        orgProfileId,
      },
    );

    return {
      ...result,
      circuitBreakerState: "closed",
      correlationId,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);

    recordHealthCheck(connectorId, false, duration, errorMessage);

    logFailure(
      "integration-hub",
      `webhook:${payload.event}`,
      {
        code: "WEBHOOK_PROCESSING_ERROR",
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      },
      {
        connectorId,
        correlationId,
        orgProfileId,
      },
    );

    const updatedCircuitStatus = getCircuitBreakerStatus(circuitBreakerId);
    if (updatedCircuitStatus?.state === "open") {
      enterDegradedMode(connectorId, `Circuit breaker opened after failures: ${errorMessage}`);

      logAutomationEvent({
        eventType: "degraded_mode_enter",
        category: "failure",
        severity: "warning",
        systemId: "integration-hub",
        operation: `degradation:${connectorId}`,
        status: "success",
        metadata: {
          connectorId,
          correlationId,
          reason: "Circuit breaker opened",
        },
      });
    }

    if (isRetriableError(errorMessage)) {
      const eventConfig =
        SUPPORTED_WEBHOOK_EVENTS[payload.event as keyof typeof SUPPORTED_WEBHOOK_EVENTS];
      const priority = eventConfig?.priority || "normal";

      enqueue(
        "webhook",
        {
          payload,
          orgProfileId,
          connectorId,
        },
        mapEventPriorityToQueuePriority(priority),
        undefined,
        {
          correlationId,
          originalEvent: payload.event,
          originalError: errorMessage,
        },
      );

      logAutomationEvent({
        eventType: "webhook_retry",
        category: "execution",
        severity: "info",
        systemId: "integration-hub",
        operation: `webhook:${payload.event}`,
        status: "success",
        metadata: {
          connectorId,
          correlationId,
          reason: "Enqueued for retry",
        },
      });

      return {
        success: false,
        eventType: payload.event,
        actionsTriggered: [],
        tasksCreated: 0,
        message: `Webhook processing failed: ${errorMessage}. Queued for retry.`,
        circuitBreakerState: updatedCircuitStatus?.state || "unknown",
        queuedForRetry: true,
        correlationId,
      };
    }

    return {
      success: false,
      eventType: payload.event,
      actionsTriggered: [],
      tasksCreated: 0,
      message: `Webhook processing failed: ${errorMessage}`,
      circuitBreakerState: updatedCircuitStatus?.state || "unknown",
      queuedForRetry: false,
      correlationId,
    };
  }
}

let integrationResilienceInitialized = false;

export function initializeIntegrationResilience(): void {
  if (integrationResilienceInitialized) {
    logger.info("[IntegrationHub] Integration resilience already initialized");
    return;
  }

  logger.info("[IntegrationHub] Initializing integration resilience system with lazy loading...");

  initializeResilienceSystem();
  initializeConnectorRegistry();

  const connectorMetadata = CONNECTOR_TEMPLATES.map((connector) => ({
    id: connector.id,
    name: connector.name,
    category: connector.category,
    warmupCost: getWarmupCost(connector.category),
    healthProbeInterval: 60000,
    maxPoolSize: 5,
    ttlMs: 300000,
  }));

  connectorRegistry.registerBatch(connectorMetadata);

  initializeDegradationState("integration-hub", "Integration Hub", "integration");
  initializeDegradationState("webhook-dispatcher", "Webhook Dispatcher", "webhook");

  for (const connector of CONNECTOR_TEMPLATES) {
    initializeDegradationState(connector.id, connector.name, "integration");
  }

  integrationResilienceInitialized = true;

  logger.info(
    `[IntegrationHub] Registered ${CONNECTOR_TEMPLATES.length} connectors (lazy circuit breakers)`,
  );
  logger.info(
    `[IntegrationHub] Initialized degradation states for ${CONNECTOR_TEMPLATES.length + 2} systems`,
  );
  logger.info("[IntegrationHub] Integration resilience system ready");
}

function getWarmupCost(category: string): "low" | "medium" | "high" {
  switch (category) {
    case "identity":
    case "security":
    case "grc":
      return "high";
    case "cloud":
    case "endpoint":
    case "network":
      return "medium";
    default:
      return "low";
  }
}

export function getIntegrationResilienceStatus(): {
  initialized: boolean;
  queueStats: ReturnType<typeof getQueueStats>;
  poolStats: ReturnType<typeof connectorRegistry.getPoolStats>;
  connectorCircuitBreakers: Array<{
    connectorId: string;
    connectorName: string;
    circuitBreakerState: string | null;
    isDegraded: boolean;
    isLazyLoaded: boolean;
  }>;
} {
  const connectorStatuses = CONNECTOR_TEMPLATES.map((connector) => {
    const cbStatus = connectorRegistry.getCircuitBreakerStatus(connector.id);
    const degradation = getDegradationState(connector.id);

    return {
      connectorId: connector.id,
      connectorName: connector.name,
      circuitBreakerState: cbStatus?.state || null,
      isDegraded: degradation ? degradation.mode !== "normal" : false,
      isLazyLoaded: cbStatus !== null,
    };
  });

  return {
    initialized: integrationResilienceInitialized,
    queueStats: getQueueStats(),
    poolStats: connectorRegistry.getPoolStats(),
    connectorCircuitBreakers: connectorStatuses,
  };
}
