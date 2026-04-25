import crypto from "crypto";
import { EventEmitter } from "events";
import { logger } from "../logger";

export const automationEvents = new EventEmitter();

export interface EvidenceFreshnessRecord {
  id: string;
  evidenceId: string;
  evidenceName: string;
  type:
    | "policy"
    | "certificate"
    | "audit_report"
    | "penetration_test"
    | "training_record"
    | "vendor_assessment"
    | "control_test";
  createdAt: Date;
  expiresAt: Date;
  daysUntilExpiry: number;
  status: "valid" | "expiring_soon" | "expired";
  framework: string;
  controlId?: string;
  renewalAction?: string;
  lastNotifiedAt?: Date;
  orgId: string;
}

export interface HealthTrendAlert {
  id: string;
  orgId: string;
  framework: string;
  previousScore: number;
  currentScore: number;
  changePercent: number;
  direction: "up" | "down" | "stable";
  severity: "info" | "warning" | "critical";
  rootCauses: string[];
  recommendedActions: string[];
  detectedAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
}

export interface RegulatoryChange {
  id: string;
  framework: string;
  regulationId: string;
  title: string;
  description: string;
  changeType:
    | "new_requirement"
    | "amendment"
    | "deadline_change"
    | "guidance_update"
    | "enforcement_action";
  effectiveDate: Date;
  publishedDate: Date;
  source: string;
  sourceUrl?: string;
  affectedControls: string[];
  requiredActions: string[];
  deadline?: Date;
  severity: "low" | "medium" | "high" | "critical";
  status: "new" | "acknowledged" | "in_progress" | "resolved";
}

export interface AuditQuestion {
  id: string;
  orgId: string;
  auditId: string;
  framework: string;
  question: string;
  askedBy: string;
  askedAt: Date;
  controlReference?: string;
  draftResponse?: string;
  suggestedEvidence: string[];
  status: "pending" | "draft_ready" | "submitted" | "accepted";
  responseSubmittedAt?: Date;
  responseTime?: number;
}

export interface OnChainAlert {
  id: string;
  orgId: string;
  alertType:
    | "large_transfer"
    | "sanctioned_address"
    | "unusual_pattern"
    | "high_risk_counterparty"
    | "travel_rule_trigger";
  severity: "low" | "medium" | "high" | "critical";
  transactionHash?: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  asset: string;
  chain: string;
  riskScore: number;
  riskFactors: string[];
  requiredAction: string;
  travelRuleRequired: boolean;
  status: "new" | "reviewing" | "cleared" | "reported" | "escalated";
  detectedAt: Date;
  reviewedBy?: string;
  reviewedAt?: Date;
}

export interface ContractDeployment {
  id: string;
  orgId: string;
  contractAddress: string;
  contractName: string;
  chain: string;
  deployedAt: Date;
  deployedBy: string;
  auditStatus: "pending" | "in_progress" | "completed" | "failed";
  checklistItems: { item: string; completed: boolean; completedAt?: Date }[];
  evidenceCaptured: string[];
  securityScore?: number;
  vulnerabilities: { severity: string; description: string; status: string }[];
}

export interface PeerBenchmark {
  orgId: string;
  businessType: string;
  framework: string;
  orgScore: number;
  peerAverage: number;
  percentile: number;
  leaderScore: number;
  gapToLeader: number;
  trend: "improving" | "stable" | "declining";
  strongAreas: string[];
  improvementAreas: string[];
  calculatedAt: Date;
}

export interface RecurringTask {
  id: string;
  orgId: string;
  taskName: string;
  description: string;
  frequency: "daily" | "weekly" | "biweekly" | "monthly" | "quarterly" | "annually";
  framework?: string;
  controlId?: string;
  ownerRole: string;
  ownerId?: string;
  nextDueDate: Date;
  lastCompletedAt?: Date;
  gracePeriodDays: number;
  escalationAfterDays: number;
  status: "scheduled" | "due" | "overdue" | "escalated" | "completed";
  autoCreateEvidence: boolean;
  notificationsSent: number;
}

export interface VendorRiskAssessment {
  id: string;
  orgId: string;
  vendorId: string;
  vendorName: string;
  category: "critical" | "high" | "medium" | "low";
  lastAssessmentDate?: Date;
  nextAssessmentDue: Date;
  riskScore: number;
  questionnaireStatus: "not_sent" | "pending" | "completed" | "overdue";
  certifications: { name: string; expiresAt?: Date; status: string }[];
  dataAccess: string[];
  contractExpiresAt?: Date;
  autoReminders: boolean;
  status: "active" | "under_review" | "suspended" | "terminated";
}

export interface PolicyReviewCycle {
  id: string;
  orgId: string;
  policyId: string;
  policyName: string;
  version: string;
  lastReviewedAt?: Date;
  nextReviewDue: Date;
  reviewFrequency: "quarterly" | "semi_annually" | "annually" | "biannually";
  reviewers: string[];
  approvers: string[];
  status:
    | "current"
    | "review_pending"
    | "under_review"
    | "pending_approval"
    | "approved"
    | "overdue";
  changesSinceLastReview: string[];
  reviewNotes?: string;
}

export interface TrainingAssignment {
  id: string;
  orgId: string;
  userId: string;
  userName: string;
  courseId: string;
  courseName: string;
  category: "security" | "privacy" | "compliance" | "blockchain" | "role_specific";
  assignedAt: Date;
  dueDate: Date;
  completedAt?: Date;
  score?: number;
  passingScore: number;
  certificationExpiresAt?: Date;
  status: "assigned" | "in_progress" | "completed" | "failed" | "overdue" | "expired";
  remindersSent: number;
  mandatory: boolean;
}

export interface IncidentPattern {
  id: string;
  orgId: string;
  patternName: string;
  description: string;
  incidentType: string;
  occurrenceCount: number;
  firstOccurrence: Date;
  lastOccurrence: Date;
  affectedSystems: string[];
  rootCauseAnalysis?: string;
  preventiveRecommendations: string[];
  estimatedRisk: "low" | "medium" | "high" | "critical";
  status: "detected" | "analyzing" | "recommendations_ready" | "implementing" | "resolved";
  preventiveControlsAdded: string[];
}

export interface AuditSchedule {
  id: string;
  orgId: string;
  framework: string;
  auditType: "internal" | "external" | "certification" | "surveillance";
  scheduledDate: Date;
  prepStartDate: Date;
  auditorInfo?: string;
  status: "scheduled" | "prep_started" | "in_progress" | "completed" | "postponed";
  prepMilestones: { name: string; dueDate: Date; completed: boolean }[];
  resourcesAllocated: string[];
  estimatedDuration: number;
  actualDuration?: number;
  findings?: number;
  outcome?: "passed" | "passed_with_observations" | "failed" | "pending";
}

export interface ComplianceDigest {
  id: string;
  orgId: string;
  periodStart: Date;
  periodEnd: Date;
  digestType: "weekly" | "monthly" | "quarterly";
  generatedAt: Date;
  recipientRoles: string[];
  sections: {
    healthSummary: { framework: string; score: number; change: number }[];
    completedTasks: number;
    openGaps: number;
    upcomingDeadlines: { item: string; date: Date }[];
    keyAchievements: string[];
    areasOfConcern: string[];
    recommendations: string[];
  };
  deliveredAt?: Date;
  viewedBy: string[];
}

export interface RiskPrediction {
  id: string;
  orgId: string;
  framework: string;
  predictionDate: Date;
  auditFailureRisk: number;
  confidenceLevel: number;
  riskFactors: { factor: string; impact: number; mitigatable: boolean }[];
  earlyWarnings: string[];
  recommendedActions: { action: string; impact: number; effort: string }[];
  historicalAccuracy?: number;
  modelVersion: string;
}

export interface ControlTest {
  id: string;
  orgId: string;
  controlId: string;
  controlName: string;
  framework: string;
  testType: "automated" | "manual" | "hybrid";
  scheduledDate: Date;
  executedAt?: Date;
  executedBy?: string;
  testProcedure: string;
  expectedResult: string;
  actualResult?: string;
  status: "scheduled" | "in_progress" | "passed" | "failed" | "remediation_needed";
  evidenceCaptured: string[];
  remediationPlan?: string;
  remediationDueDate?: Date;
  nextTestDate?: Date;
}

export interface JurisdictionMapping {
  id: string;
  orgId: string;
  primaryJurisdiction: string;
  additionalJurisdictions: string[];
  frameworkMappings: {
    jurisdiction: string;
    framework: string;
    requirements: string[];
    conflicts: { with: string; description: string; resolution?: string }[];
  }[];
  harmonizationStatus: "aligned" | "conflicts_detected" | "conflicts_resolved";
  lastUpdated: Date;
}

export interface StakeholderNotification {
  id: string;
  orgId: string;
  ruleName: string;
  triggerEvent: string;
  triggerConditions: Record<string, unknown>;
  recipientRoles: string[];
  recipientUsers: string[];
  notificationChannel: "email" | "in_app" | "slack" | "webhook" | "all";
  priority: "low" | "normal" | "high" | "urgent";
  escalationChain: { role: string; afterHours: number }[];
  requireAcknowledgment: boolean;
  active: boolean;
  lastTriggered?: Date;
  triggerCount: number;
}

export interface EvidenceChainOfCustody {
  id: string;
  evidenceId: string;
  orgId: string;
  evidenceName: string;
  originalHash: string;
  currentHash: string;
  integrityStatus: "verified" | "modified" | "tampered" | "unknown";
  accessLog: { userId: string; action: string; timestamp: Date; ipAddress?: string }[];
  createdBy: string;
  createdAt: Date;
  lastVerifiedAt: Date;
  verificationFrequency: "daily" | "weekly" | "monthly";
  alertOnModification: boolean;
  retentionPeriod: number;
  destructionDate?: Date;
}

const evidenceFreshnessStore: Map<string, EvidenceFreshnessRecord[]> = new Map();
const healthTrendStore: Map<string, HealthTrendAlert[]> = new Map();
const regulatoryChangesStore: Map<string, RegulatoryChange[]> = new Map();
const auditQuestionsStore: Map<string, AuditQuestion[]> = new Map();
const onChainAlertsStore: Map<string, OnChainAlert[]> = new Map();
const contractDeploymentsStore: Map<string, ContractDeployment[]> = new Map();
const peerBenchmarksStore: Map<string, PeerBenchmark[]> = new Map();
const recurringTasksStore: Map<string, RecurringTask[]> = new Map();
const vendorAssessmentsStore: Map<string, VendorRiskAssessment[]> = new Map();
const policyReviewsStore: Map<string, PolicyReviewCycle[]> = new Map();
const trainingAssignmentsStore: Map<string, TrainingAssignment[]> = new Map();
const incidentPatternsStore: Map<string, IncidentPattern[]> = new Map();
const auditSchedulesStore: Map<string, AuditSchedule[]> = new Map();
const complianceDigestsStore: Map<string, ComplianceDigest[]> = new Map();
const riskPredictionsStore: Map<string, RiskPrediction[]> = new Map();
const controlTestsStore: Map<string, ControlTest[]> = new Map();
const jurisdictionMappingsStore: Map<string, JurisdictionMapping[]> = new Map();
const notificationRulesStore: Map<string, StakeholderNotification[]> = new Map();
const chainOfCustodyStore: Map<string, EvidenceChainOfCustody[]> = new Map();

function generateId(): string {
  return `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
}

export function getEvidenceFreshness(orgId: string): EvidenceFreshnessRecord[] {
  if (!evidenceFreshnessStore.has(orgId)) {
    seedEvidenceFreshness(orgId);
  }
  const records = evidenceFreshnessStore.get(orgId) || [];
  return records.map((r) => ({
    ...r,
    daysUntilExpiry: Math.ceil(
      (new Date(r.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    ),
    status: calculateFreshnessStatus(r.expiresAt),
  }));
}

function calculateFreshnessStatus(expiresAt: Date): "valid" | "expiring_soon" | "expired" {
  const daysUntil = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (daysUntil < 0) return "expired";
  if (daysUntil <= 30) return "expiring_soon";
  return "valid";
}

function seedEvidenceFreshness(orgId: string): void {
  const now = new Date();
  const records: EvidenceFreshnessRecord[] = [
    {
      id: generateId(),
      evidenceId: "ev-001",
      evidenceName: "SOC 2 Type II Report",
      type: "audit_report",
      createdAt: new Date(now.getTime() - 300 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 65 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 65,
      status: "valid",
      framework: "SOC 2",
      renewalAction: "Schedule annual SOC 2 audit with external auditor",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-002",
      evidenceName: "Penetration Test Report",
      type: "penetration_test",
      createdAt: new Date(now.getTime() - 330 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 35,
      status: "valid",
      framework: "SOC 2",
      controlId: "CC6.1",
      renewalAction: "Engage penetration testing vendor for annual assessment",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-003",
      evidenceName: "ISO 27001 Certificate",
      type: "certificate",
      createdAt: new Date(now.getTime() - 700 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 25,
      status: "expiring_soon",
      framework: "ISO 27001",
      renewalAction: "Contact certification body for recertification audit",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-004",
      evidenceName: "Information Security Policy",
      type: "policy",
      createdAt: new Date(now.getTime() - 380 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: -15,
      status: "expired",
      framework: "SOC 2",
      controlId: "CC1.1",
      renewalAction: "Review and update Information Security Policy with management approval",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-005",
      evidenceName: "MiCA Reserve Audit Report",
      type: "audit_report",
      createdAt: new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 95 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 95,
      status: "valid",
      framework: "MiCA",
      renewalAction: "Schedule quarterly reserve attestation",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-006",
      evidenceName: "Security Awareness Training Records",
      type: "training_record",
      createdAt: new Date(now.getTime() - 340 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 25,
      status: "expiring_soon",
      framework: "SOC 2",
      controlId: "CC1.4",
      renewalAction: "Launch annual security awareness training campaign",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-007",
      evidenceName: "Vendor Security Assessment - AWS",
      type: "vendor_assessment",
      createdAt: new Date(now.getTime() - 360 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 5,
      status: "expiring_soon",
      framework: "SOC 2",
      controlId: "CC9.2",
      renewalAction: "Request updated SOC 2 report from AWS and complete vendor review",
      orgId,
    },
    {
      id: generateId(),
      evidenceId: "ev-008",
      evidenceName: "Smart Contract Audit - Core Protocol",
      type: "audit_report",
      createdAt: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 185 * 24 * 60 * 60 * 1000),
      daysUntilExpiry: 185,
      status: "valid",
      framework: "MiCA",
      renewalAction: "Schedule audit after next major protocol upgrade",
      orgId,
    },
  ];
  evidenceFreshnessStore.set(orgId, records);
}

export function getHealthTrendAlerts(orgId: string): HealthTrendAlert[] {
  if (!healthTrendStore.has(orgId)) {
    seedHealthTrends(orgId);
  }
  return healthTrendStore.get(orgId) || [];
}

function seedHealthTrends(orgId: string): void {
  const alerts: HealthTrendAlert[] = [
    {
      id: generateId(),
      orgId,
      framework: "MiCA",
      previousScore: 78,
      currentScore: 71,
      changePercent: -8.97,
      direction: "down",
      severity: "warning",
      rootCauses: [
        "3 recurring compliance processes overdue",
        "Reserve attestation documentation pending",
        "Travel Rule implementation delayed",
      ],
      recommendedActions: [
        "Complete overdue transaction monitoring review",
        "Upload Q4 reserve attestation report",
        "Finalize Travel Rule VASP integration",
      ],
      detectedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      framework: "SOC 2",
      previousScore: 82,
      currentScore: 85,
      changePercent: 3.66,
      direction: "up",
      severity: "info",
      rootCauses: [
        "Access control policies updated and approved",
        "Penetration test completed with no critical findings",
        "2 control gaps remediated",
      ],
      recommendedActions: [
        "Continue current trajectory",
        "Schedule remaining control tests for Q1",
      ],
      detectedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      framework: "Travel Rule",
      previousScore: 65,
      currentScore: 52,
      changePercent: -20,
      direction: "down",
      severity: "critical",
      rootCauses: [
        "VASP verification system offline for 48 hours",
        "Sunrise period deadline approaching",
        "Missing counterparty VASP registrations",
      ],
      recommendedActions: [
        "Restore VASP verification system immediately",
        "Complete counterparty VASP due diligence",
        "Update Travel Rule threshold monitoring",
      ],
      detectedAt: new Date(),
    },
  ];
  healthTrendStore.set(orgId, alerts);
}

export function acknowledgeHealthAlert(orgId: string, alertId: string): HealthTrendAlert | null {
  const alerts = healthTrendStore.get(orgId) || [];
  const alert = alerts.find((a) => a.id === alertId);
  if (alert) {
    alert.acknowledgedAt = new Date();
    return alert;
  }
  return null;
}

export function getRegulatoryChanges(orgId: string, framework?: string): RegulatoryChange[] {
  if (!regulatoryChangesStore.has(orgId)) {
    seedRegulatoryChanges(orgId);
  }
  const changes = regulatoryChangesStore.get(orgId) || [];
  if (framework) {
    return changes.filter((c) => c.framework === framework);
  }
  return changes;
}

function seedRegulatoryChanges(orgId: string): void {
  const changes: RegulatoryChange[] = [
    {
      id: generateId(),
      framework: "MiCA",
      regulationId: "MiCA-2025-UPDATE-01",
      title: "Enhanced Reserve Requirements for Stablecoin Issuers",
      description:
        "New requirements for minimum reserve ratios and diversification of reserve assets for e-money tokens and asset-referenced tokens.",
      changeType: "amendment",
      effectiveDate: new Date("2025-03-01"),
      publishedDate: new Date("2025-12-15"),
      source: "European Banking Authority",
      sourceUrl: "https://eba.europa.eu/mica-updates",
      affectedControls: ["MiCA-Art45", "MiCA-Art46", "MiCA-Art52"],
      requiredActions: [
        "Review current reserve composition against new requirements",
        "Update reserve management policy",
        "Implement enhanced daily reserve monitoring",
        "Prepare updated disclosure documentation",
      ],
      deadline: new Date("2025-02-15"),
      severity: "high",
      status: "new",
    },
    {
      id: generateId(),
      framework: "DORA",
      regulationId: "DORA-RTS-ICT-2025",
      title: "ICT Risk Management Framework RTS Published",
      description:
        "Final regulatory technical standards on ICT risk management framework requirements for crypto-asset service providers.",
      changeType: "new_requirement",
      effectiveDate: new Date("2025-01-17"),
      publishedDate: new Date("2025-11-20"),
      source: "European Commission",
      affectedControls: ["DORA-Art5", "DORA-Art6", "DORA-Art7", "DORA-Art8"],
      requiredActions: [
        "Gap assessment against new RTS requirements",
        "Update ICT risk management documentation",
        "Implement required technical controls",
        "Establish ICT incident reporting procedures",
      ],
      deadline: new Date("2025-01-17"),
      severity: "critical",
      status: "acknowledged",
    },
    {
      id: generateId(),
      framework: "Travel Rule",
      regulationId: "FATF-TR-2025-UPDATE",
      title: "Lowered Threshold for Travel Rule Compliance",
      description:
        "FATF guidance update lowering the de minimis threshold from 1000 USD/EUR to 500 USD/EUR for virtual asset transfers.",
      changeType: "amendment",
      effectiveDate: new Date("2025-06-01"),
      publishedDate: new Date("2025-12-01"),
      source: "Financial Action Task Force",
      affectedControls: ["TR-001", "TR-002", "TR-003"],
      requiredActions: [
        "Update transaction monitoring thresholds",
        "Modify VASP messaging systems for lower threshold",
        "Revise customer communication templates",
        "Update compliance procedures documentation",
      ],
      deadline: new Date("2025-05-15"),
      severity: "medium",
      status: "new",
    },
    {
      id: generateId(),
      framework: "SOC 2",
      regulationId: "AICPA-SOC2-2025-REV",
      title: "Updated Points of Focus for AI/ML Systems",
      description:
        "AICPA releases updated points of focus for evaluating AI and machine learning systems within SOC 2 examinations.",
      changeType: "guidance_update",
      effectiveDate: new Date("2025-01-01"),
      publishedDate: new Date("2025-10-15"),
      source: "AICPA",
      affectedControls: ["CC6.1", "CC6.7", "CC7.1"],
      requiredActions: [
        "Inventory all AI/ML systems in scope",
        "Document AI model governance procedures",
        "Implement AI-specific access controls",
        "Update change management for AI systems",
      ],
      severity: "low",
      status: "in_progress",
    },
    {
      id: generateId(),
      framework: "GDPR",
      regulationId: "EDPB-2025-GUIDANCE-BLOCKCHAIN",
      title: "EDPB Guidance on Blockchain and Data Protection",
      description:
        "European Data Protection Board issues comprehensive guidance on GDPR compliance for blockchain-based systems including DeFi protocols.",
      changeType: "guidance_update",
      effectiveDate: new Date("2025-12-01"),
      publishedDate: new Date("2025-11-15"),
      source: "European Data Protection Board",
      affectedControls: ["GDPR-Art17", "GDPR-Art25", "GDPR-Art32"],
      requiredActions: [
        "Review on-chain data handling practices",
        "Implement crypto-shredding procedures",
        "Update privacy notices for blockchain services",
        "Document legal basis for on-chain processing",
      ],
      severity: "medium",
      status: "new",
    },
  ];
  regulatoryChangesStore.set(orgId, changes);
}

export function updateRegulatoryChangeStatus(
  orgId: string,
  changeId: string,
  status: RegulatoryChange["status"],
): RegulatoryChange | null {
  const changes = regulatoryChangesStore.get(orgId) || [];
  const change = changes.find((c) => c.id === changeId);
  if (change) {
    change.status = status;
    return change;
  }
  return null;
}

export function getAuditQuestions(orgId: string, auditId?: string): AuditQuestion[] {
  if (!auditQuestionsStore.has(orgId)) {
    seedAuditQuestions(orgId);
  }
  const questions = auditQuestionsStore.get(orgId) || [];
  if (auditId) {
    return questions.filter((q) => q.auditId === auditId);
  }
  return questions;
}

function seedAuditQuestions(orgId: string): void {
  const questions: AuditQuestion[] = [
    {
      id: generateId(),
      orgId,
      auditId: "audit-soc2-2025",
      framework: "SOC 2",
      question:
        "Please provide evidence of access control reviews performed during the audit period.",
      askedBy: "External Auditor - Deloitte",
      askedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      controlReference: "CC6.1",
      draftResponse:
        "Access control reviews are performed quarterly by the Security Team. Attached are the Q1-Q4 access review reports documenting user access validations, terminated user removal confirmations, and privilege escalation reviews.",
      suggestedEvidence: [
        "Q1 Access Review Report",
        "Q2 Access Review Report",
        "Q3 Access Review Report",
        "Q4 Access Review Report",
        "Terminated User Removal Log",
      ],
      status: "draft_ready",
    },
    {
      id: generateId(),
      orgId,
      auditId: "audit-soc2-2025",
      framework: "SOC 2",
      question: "How does the organization ensure vendor security meets your standards?",
      askedBy: "External Auditor - Deloitte",
      askedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      controlReference: "CC9.2",
      draftResponse:
        "We maintain a comprehensive vendor risk management program that includes initial security assessments, annual re-assessments for critical vendors, continuous monitoring of vendor SOC reports, and contractual security requirements.",
      suggestedEvidence: [
        "Vendor Risk Management Policy",
        "Critical Vendor Assessment Reports",
        "Vendor SOC 2 Reports Collection",
        "Master Service Agreement Templates",
      ],
      status: "draft_ready",
    },
    {
      id: generateId(),
      orgId,
      auditId: "audit-mica-2025",
      framework: "MiCA",
      question: "Demonstrate how reserve assets are segregated and protected.",
      askedBy: "National Competent Authority",
      askedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      controlReference: "MiCA-Art52",
      suggestedEvidence: [
        "Reserve Segregation Policy",
        "Custodian Agreement",
        "Reserve Attestation Reports",
        "Bank Account Statements",
      ],
      status: "pending",
    },
  ];
  auditQuestionsStore.set(orgId, questions);
}

export function submitAuditResponse(
  orgId: string,
  questionId: string,
  response: string,
): AuditQuestion | null {
  const questions = auditQuestionsStore.get(orgId) || [];
  const question = questions.find((q) => q.id === questionId);
  if (question) {
    question.draftResponse = response;
    question.status = "submitted";
    question.responseSubmittedAt = new Date();
    question.responseTime = Math.floor(
      (Date.now() - question.askedAt.getTime()) / (1000 * 60 * 60),
    );
    return question;
  }
  return null;
}

export function getOnChainAlerts(orgId: string, status?: OnChainAlert["status"]): OnChainAlert[] {
  if (!onChainAlertsStore.has(orgId)) {
    seedOnChainAlerts(orgId);
  }
  const alerts = onChainAlertsStore.get(orgId) || [];
  if (status) {
    return alerts.filter((a) => a.status === status);
  }
  return alerts;
}

function seedOnChainAlerts(orgId: string): void {
  const alerts: OnChainAlert[] = [
    {
      id: generateId(),
      orgId,
      alertType: "large_transfer",
      severity: "high",
      transactionHash: "0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b",
      fromAddress: "0x1234567890abcdef1234567890abcdef12345678",
      toAddress: "0xabcdef1234567890abcdef1234567890abcdef12",
      amount: "2,500,000",
      asset: "USDC",
      chain: "Ethereum",
      riskScore: 72,
      riskFactors: [
        "Amount exceeds daily threshold",
        "First transaction to this recipient",
        "Recipient wallet age less than 30 days",
      ],
      requiredAction: "Manual review required - verify counterparty and transaction purpose",
      travelRuleRequired: true,
      status: "new",
      detectedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      alertType: "sanctioned_address",
      severity: "critical",
      transactionHash: "0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e",
      fromAddress: "0xfedcba0987654321fedcba0987654321fedcba09",
      toAddress: "0x1234567890abcdef1234567890abcdef12345678",
      amount: "50,000",
      asset: "ETH",
      chain: "Ethereum",
      riskScore: 98,
      riskFactors: [
        "Source address on OFAC SDN list",
        "Associated with Tornado Cash",
        "Pattern consistent with mixing service usage",
      ],
      requiredAction: "Block transaction - file SAR within 24 hours",
      travelRuleRequired: true,
      status: "escalated",
      detectedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      alertType: "travel_rule_trigger",
      severity: "medium",
      transactionHash: "0x5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d",
      fromAddress: "0xabcdef1234567890abcdef1234567890abcdef12",
      toAddress: "0x0987654321fedcba0987654321fedcba09876543",
      amount: "15,000",
      asset: "USDT",
      chain: "Polygon",
      riskScore: 45,
      riskFactors: ["Amount exceeds Travel Rule threshold", "Cross-VASP transfer detected"],
      requiredAction: "Initiate Travel Rule message exchange with counterparty VASP",
      travelRuleRequired: true,
      status: "reviewing",
      detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      alertType: "unusual_pattern",
      severity: "medium",
      fromAddress: "0x1111222233334444555566667777888899990000",
      toAddress: "Multiple",
      amount: "75,000",
      asset: "Various",
      chain: "Ethereum",
      riskScore: 58,
      riskFactors: [
        "Rapid sequential transactions (12 in 5 minutes)",
        "Amounts just below reporting threshold",
        "Possible structuring pattern",
      ],
      requiredAction: "Review transaction pattern - possible structuring activity",
      travelRuleRequired: false,
      status: "new",
      detectedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
  ];
  onChainAlertsStore.set(orgId, alerts);
}

export function updateOnChainAlertStatus(
  orgId: string,
  alertId: string,
  status: OnChainAlert["status"],
  reviewedBy?: string,
): OnChainAlert | null {
  const alerts = onChainAlertsStore.get(orgId) || [];
  const alert = alerts.find((a) => a.id === alertId);
  if (alert) {
    alert.status = status;
    if (reviewedBy) {
      alert.reviewedBy = reviewedBy;
      alert.reviewedAt = new Date();
    }
    return alert;
  }
  return null;
}

export function getContractDeployments(orgId: string): ContractDeployment[] {
  if (!contractDeploymentsStore.has(orgId)) {
    seedContractDeployments(orgId);
  }
  return contractDeploymentsStore.get(orgId) || [];
}

function seedContractDeployments(orgId: string): void {
  const deployments: ContractDeployment[] = [
    {
      id: generateId(),
      orgId,
      contractAddress: "0xA1B2C3D4E5F6789012345678901234567890ABCD",
      contractName: "StableCoinVault v2.1",
      chain: "Ethereum",
      deployedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      deployedBy: "dev-team@company.io",
      auditStatus: "completed",
      checklistItems: [
        {
          item: "Pre-deployment security review",
          completed: true,
          completedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        },
        {
          item: "External audit by CertiK",
          completed: true,
          completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
        {
          item: "Multisig ownership configured",
          completed: true,
          completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
        {
          item: "Emergency pause function tested",
          completed: true,
          completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
        {
          item: "Deployment documentation completed",
          completed: true,
          completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        },
      ],
      evidenceCaptured: [
        "CertiK Audit Report",
        "Deployment Transaction Hash",
        "Multisig Configuration",
        "Emergency Response Plan",
      ],
      securityScore: 92,
      vulnerabilities: [],
    },
    {
      id: generateId(),
      orgId,
      contractAddress: "0xB2C3D4E5F6789012345678901234567890ABCDEF",
      contractName: "LiquidityPool v1.0",
      chain: "Polygon",
      deployedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      deployedBy: "dev-team@company.io",
      auditStatus: "in_progress",
      checklistItems: [
        {
          item: "Pre-deployment security review",
          completed: true,
          completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        { item: "External audit scheduled", completed: false },
        {
          item: "Multisig ownership configured",
          completed: true,
          completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        { item: "Emergency pause function tested", completed: false },
        { item: "Deployment documentation completed", completed: false },
      ],
      evidenceCaptured: ["Internal Security Review", "Deployment Transaction Hash"],
      vulnerabilities: [
        {
          severity: "medium",
          description: "Potential reentrancy in withdraw function",
          status: "under_review",
        },
        {
          severity: "low",
          description: "Missing event emission for admin actions",
          status: "acknowledged",
        },
      ],
    },
  ];
  contractDeploymentsStore.set(orgId, deployments);
}

export function getPeerBenchmarks(orgId: string, businessType: string): PeerBenchmark[] {
  if (!peerBenchmarksStore.has(orgId)) {
    seedPeerBenchmarks(orgId, businessType);
  }
  return peerBenchmarksStore.get(orgId) || [];
}

function seedPeerBenchmarks(orgId: string, businessType: string): void {
  const benchmarks: PeerBenchmark[] = [
    {
      orgId,
      businessType,
      framework: "SOC 2",
      orgScore: 82,
      peerAverage: 71,
      percentile: 78,
      leaderScore: 95,
      gapToLeader: 13,
      trend: "improving",
      strongAreas: ["Access Controls", "Change Management", "Incident Response"],
      improvementAreas: ["Vendor Management", "Business Continuity"],
      calculatedAt: new Date(),
    },
    {
      orgId,
      businessType,
      framework: "MiCA",
      orgScore: 68,
      peerAverage: 62,
      percentile: 65,
      leaderScore: 88,
      gapToLeader: 20,
      trend: "stable",
      strongAreas: ["Reserve Management", "Consumer Disclosure"],
      improvementAreas: ["ICT Risk Management", "Outsourcing Controls", "Travel Rule Integration"],
      calculatedAt: new Date(),
    },
    {
      orgId,
      businessType,
      framework: "Travel Rule",
      orgScore: 55,
      peerAverage: 58,
      percentile: 42,
      leaderScore: 92,
      gapToLeader: 37,
      trend: "declining",
      strongAreas: ["Customer Identification"],
      improvementAreas: [
        "VASP Verification",
        "Message Protocol Implementation",
        "Sunrise Period Compliance",
      ],
      calculatedAt: new Date(),
    },
    {
      orgId,
      businessType,
      framework: "ISO 27001",
      orgScore: 75,
      peerAverage: 68,
      percentile: 71,
      leaderScore: 91,
      gapToLeader: 16,
      trend: "improving",
      strongAreas: ["Risk Assessment", "Security Policies", "Physical Security"],
      improvementAreas: ["Supplier Relationships", "Cryptographic Controls"],
      calculatedAt: new Date(),
    },
  ];
  peerBenchmarksStore.set(orgId, benchmarks);
}

export function getRecurringTasks(
  orgId: string,
  status?: RecurringTask["status"],
): RecurringTask[] {
  if (!recurringTasksStore.has(orgId)) {
    seedRecurringTasks(orgId);
  }
  const tasks = recurringTasksStore.get(orgId) || [];
  if (status) {
    return tasks.filter((t) => t.status === status);
  }
  return tasks;
}

function seedRecurringTasks(orgId: string): void {
  const now = new Date();
  const tasks: RecurringTask[] = [
    {
      id: generateId(),
      orgId,
      taskName: "Transaction Monitoring Review",
      description: "Review flagged transactions from automated monitoring system",
      frequency: "daily",
      framework: "Travel Rule",
      ownerRole: "Compliance Officer",
      nextDueDate: new Date(now.getTime() + 6 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 18 * 60 * 60 * 1000),
      gracePeriodDays: 0,
      escalationAfterDays: 1,
      status: "scheduled",
      autoCreateEvidence: true,
      notificationsSent: 0,
    },
    {
      id: generateId(),
      orgId,
      taskName: "Access Log Audit",
      description: "Review system access logs for unauthorized access attempts",
      frequency: "weekly",
      framework: "SOC 2",
      controlId: "CC6.1",
      ownerRole: "Security Analyst",
      nextDueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000),
      gracePeriodDays: 2,
      escalationAfterDays: 3,
      status: "overdue",
      autoCreateEvidence: true,
      notificationsSent: 3,
    },
    {
      id: generateId(),
      orgId,
      taskName: "Reserve Attestation Review",
      description: "Verify reserve asset composition and coverage ratios",
      frequency: "monthly",
      framework: "MiCA",
      ownerRole: "Treasury Manager",
      nextDueDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      gracePeriodDays: 5,
      escalationAfterDays: 7,
      status: "scheduled",
      autoCreateEvidence: true,
      notificationsSent: 0,
    },
    {
      id: generateId(),
      orgId,
      taskName: "Vendor Security Assessment",
      description: "Quarterly review of critical vendor security posture",
      frequency: "quarterly",
      framework: "SOC 2",
      controlId: "CC9.2",
      ownerRole: "Vendor Manager",
      nextDueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
      gracePeriodDays: 14,
      escalationAfterDays: 21,
      status: "scheduled",
      autoCreateEvidence: true,
      notificationsSent: 0,
    },
    {
      id: generateId(),
      orgId,
      taskName: "Penetration Testing",
      description: "Annual external penetration test of production systems",
      frequency: "annually",
      framework: "SOC 2",
      controlId: "CC4.1",
      ownerRole: "CISO",
      nextDueDate: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 245 * 24 * 60 * 60 * 1000),
      gracePeriodDays: 30,
      escalationAfterDays: 45,
      status: "scheduled",
      autoCreateEvidence: true,
      notificationsSent: 0,
    },
    {
      id: generateId(),
      orgId,
      taskName: "ICT Risk Assessment Update",
      description: "Review and update ICT risk register per DORA requirements",
      frequency: "quarterly",
      framework: "DORA",
      ownerRole: "Risk Manager",
      nextDueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      lastCompletedAt: new Date(now.getTime() - 95 * 24 * 60 * 60 * 1000),
      gracePeriodDays: 7,
      escalationAfterDays: 10,
      status: "escalated",
      autoCreateEvidence: true,
      notificationsSent: 5,
    },
  ];
  recurringTasksStore.set(orgId, tasks);
}

export function completeRecurringTask(orgId: string, taskId: string): RecurringTask | null {
  const tasks = recurringTasksStore.get(orgId) || [];
  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.lastCompletedAt = new Date();
    task.status = "completed";
    task.notificationsSent = 0;
    const frequencyDays: Record<string, number> = {
      daily: 1,
      weekly: 7,
      biweekly: 14,
      monthly: 30,
      quarterly: 90,
      annually: 365,
    };
    task.nextDueDate = new Date(Date.now() + frequencyDays[task.frequency] * 24 * 60 * 60 * 1000);
    automationEvents.emit("RECURRING_TASK_COMPLETED", { orgId, task });
    return task;
  }
  return null;
}

export function getVendorAssessments(orgId: string): VendorRiskAssessment[] {
  if (!vendorAssessmentsStore.has(orgId)) {
    seedVendorAssessments(orgId);
  }
  return vendorAssessmentsStore.get(orgId) || [];
}

function seedVendorAssessments(orgId: string): void {
  const now = new Date();
  const assessments: VendorRiskAssessment[] = [
    {
      id: generateId(),
      orgId,
      vendorId: "vendor-aws",
      vendorName: "Amazon Web Services",
      category: "critical",
      lastAssessmentDate: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
      nextAssessmentDue: new Date(now.getTime() + 185 * 24 * 60 * 60 * 1000),
      riskScore: 15,
      questionnaireStatus: "completed",
      certifications: [
        {
          name: "SOC 2 Type II",
          expiresAt: new Date(now.getTime() + 200 * 24 * 60 * 60 * 1000),
          status: "valid",
        },
        {
          name: "ISO 27001",
          expiresAt: new Date(now.getTime() + 300 * 24 * 60 * 60 * 1000),
          status: "valid",
        },
        {
          name: "PCI DSS",
          expiresAt: new Date(now.getTime() + 150 * 24 * 60 * 60 * 1000),
          status: "valid",
        },
      ],
      dataAccess: ["Customer PII", "Transaction Data", "Wallet Addresses"],
      contractExpiresAt: new Date(now.getTime() + 400 * 24 * 60 * 60 * 1000),
      autoReminders: true,
      status: "active",
    },
    {
      id: generateId(),
      orgId,
      vendorId: "vendor-chainalysis",
      vendorName: "Chainalysis",
      category: "critical",
      lastAssessmentDate: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      nextAssessmentDue: new Date(now.getTime() + 275 * 24 * 60 * 60 * 1000),
      riskScore: 22,
      questionnaireStatus: "completed",
      certifications: [
        {
          name: "SOC 2 Type II",
          expiresAt: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
          status: "valid",
        },
      ],
      dataAccess: ["Wallet Addresses", "Transaction Hashes", "Risk Scores"],
      contractExpiresAt: new Date(now.getTime() + 300 * 24 * 60 * 60 * 1000),
      autoReminders: true,
      status: "active",
    },
    {
      id: generateId(),
      orgId,
      vendorId: "vendor-fireblocks",
      vendorName: "Fireblocks",
      category: "critical",
      lastAssessmentDate: new Date(now.getTime() - 350 * 24 * 60 * 60 * 1000),
      nextAssessmentDue: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      riskScore: 28,
      questionnaireStatus: "overdue",
      certifications: [
        {
          name: "SOC 2 Type II",
          expiresAt: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
          status: "expiring_soon",
        },
        { name: "ISO 27001", status: "pending_renewal" },
      ],
      dataAccess: ["Private Keys (HSM)", "Wallet Addresses", "Transaction Signing"],
      contractExpiresAt: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      autoReminders: true,
      status: "under_review",
    },
    {
      id: generateId(),
      orgId,
      vendorId: "vendor-sumsub",
      vendorName: "Sumsub (KYC Provider)",
      category: "high",
      lastAssessmentDate: new Date(now.getTime() - 200 * 24 * 60 * 60 * 1000),
      nextAssessmentDue: new Date(now.getTime() + 165 * 24 * 60 * 60 * 1000),
      riskScore: 35,
      questionnaireStatus: "completed",
      certifications: [
        {
          name: "SOC 2 Type II",
          expiresAt: new Date(now.getTime() + 220 * 24 * 60 * 60 * 1000),
          status: "valid",
        },
        { name: "GDPR Compliant", status: "valid" },
      ],
      dataAccess: ["Customer PII", "Identity Documents", "Biometric Data"],
      contractExpiresAt: new Date(now.getTime() + 500 * 24 * 60 * 60 * 1000),
      autoReminders: true,
      status: "active",
    },
  ];
  vendorAssessmentsStore.set(orgId, assessments);
}

export function getPolicyReviewCycles(orgId: string): PolicyReviewCycle[] {
  if (!policyReviewsStore.has(orgId)) {
    seedPolicyReviews(orgId);
  }
  return policyReviewsStore.get(orgId) || [];
}

function seedPolicyReviews(orgId: string): void {
  const now = new Date();
  const reviews: PolicyReviewCycle[] = [
    {
      id: generateId(),
      orgId,
      policyId: "pol-infosec",
      policyName: "Information Security Policy",
      version: "3.2",
      lastReviewedAt: new Date(now.getTime() - 330 * 24 * 60 * 60 * 1000),
      nextReviewDue: new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000),
      reviewFrequency: "annually",
      reviewers: ["CISO", "Security Team Lead"],
      approvers: ["CEO", "Board"],
      status: "overdue",
      changesSinceLastReview: [
        "New MiCA requirements added",
        "Remote work security updates",
        "AI/ML system controls added",
      ],
    },
    {
      id: generateId(),
      orgId,
      policyId: "pol-aml",
      policyName: "AML/KYC Policy",
      version: "2.8",
      lastReviewedAt: new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000),
      nextReviewDue: new Date(now.getTime() + 95 * 24 * 60 * 60 * 1000),
      reviewFrequency: "semi_annually",
      reviewers: ["Compliance Officer", "Legal Counsel"],
      approvers: ["CEO", "CCO"],
      status: "current",
      changesSinceLastReview: [],
    },
    {
      id: generateId(),
      orgId,
      policyId: "pol-privacy",
      policyName: "Privacy Policy",
      version: "4.1",
      lastReviewedAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      nextReviewDue: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      reviewFrequency: "quarterly",
      reviewers: ["DPO", "Legal Counsel"],
      approvers: ["CEO"],
      status: "review_pending",
      changesSinceLastReview: [
        "EDPB blockchain guidance published",
        "New data processing activities added",
      ],
    },
    {
      id: generateId(),
      orgId,
      policyId: "pol-incident",
      policyName: "Incident Response Policy",
      version: "2.5",
      lastReviewedAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
      nextReviewDue: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
      reviewFrequency: "quarterly",
      reviewers: ["CISO", "IT Manager"],
      approvers: ["CTO"],
      status: "current",
      changesSinceLastReview: [],
    },
  ];
  policyReviewsStore.set(orgId, reviews);
}

export function getTrainingAssignments(
  orgId: string,
  status?: TrainingAssignment["status"],
): TrainingAssignment[] {
  if (!trainingAssignmentsStore.has(orgId)) {
    seedTrainingAssignments(orgId);
  }
  const assignments = trainingAssignmentsStore.get(orgId) || [];
  if (status) {
    return assignments.filter((a) => a.status === status);
  }
  return assignments;
}

function seedTrainingAssignments(orgId: string): void {
  const now = new Date();
  const assignments: TrainingAssignment[] = [
    {
      id: generateId(),
      orgId,
      userId: "user-001",
      userName: "Alice Johnson",
      courseId: "course-security-awareness",
      courseName: "Security Awareness Training 2025",
      category: "security",
      assignedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
      passingScore: 80,
      status: "in_progress",
      remindersSent: 1,
      mandatory: true,
    },
    {
      id: generateId(),
      orgId,
      userId: "user-002",
      userName: "Bob Smith",
      courseId: "course-gdpr",
      courseName: "GDPR Compliance Fundamentals",
      category: "privacy",
      assignedAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      passingScore: 75,
      status: "overdue",
      remindersSent: 4,
      mandatory: true,
    },
    {
      id: generateId(),
      orgId,
      userId: "user-003",
      userName: "Carol Williams",
      courseId: "course-aml",
      courseName: "AML/CFT for Crypto Businesses",
      category: "compliance",
      assignedAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      completedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      score: 92,
      passingScore: 80,
      certificationExpiresAt: new Date(now.getTime() + 358 * 24 * 60 * 60 * 1000),
      status: "completed",
      remindersSent: 0,
      mandatory: true,
    },
    {
      id: generateId(),
      orgId,
      userId: "user-004",
      userName: "David Brown",
      courseId: "course-smart-contracts",
      courseName: "Smart Contract Security",
      category: "blockchain",
      assignedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
      passingScore: 85,
      status: "assigned",
      remindersSent: 0,
      mandatory: false,
    },
    {
      id: generateId(),
      orgId,
      userId: "user-005",
      userName: "Eve Davis",
      courseId: "course-security-awareness",
      courseName: "Security Awareness Training 2025",
      category: "security",
      assignedAt: new Date(now.getTime() - 400 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
      completedAt: new Date(now.getTime() - 370 * 24 * 60 * 60 * 1000),
      score: 88,
      passingScore: 80,
      certificationExpiresAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      status: "expired",
      remindersSent: 2,
      mandatory: true,
    },
  ];
  trainingAssignmentsStore.set(orgId, assignments);
}

export function getIncidentPatterns(orgId: string): IncidentPattern[] {
  if (!incidentPatternsStore.has(orgId)) {
    seedIncidentPatterns(orgId);
  }
  return incidentPatternsStore.get(orgId) || [];
}

function seedIncidentPatterns(orgId: string): void {
  const now = new Date();
  const patterns: IncidentPattern[] = [
    {
      id: generateId(),
      orgId,
      patternName: "Repeated Failed Login Attempts",
      description:
        "Multiple failed authentication attempts from same IP ranges, suggesting credential stuffing or brute force attacks",
      incidentType: "Security",
      occurrenceCount: 12,
      firstOccurrence: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      lastOccurrence: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      affectedSystems: ["Authentication Gateway", "User Portal", "Admin Console"],
      rootCauseAnalysis:
        "Insufficient rate limiting on authentication endpoints combined with lack of IP-based blocking",
      preventiveRecommendations: [
        "Implement progressive rate limiting on login attempts",
        "Add IP reputation checking before authentication",
        "Enable CAPTCHA after 3 failed attempts",
        "Implement account lockout after 5 failed attempts",
      ],
      estimatedRisk: "high",
      status: "recommendations_ready",
      preventiveControlsAdded: [],
    },
    {
      id: generateId(),
      orgId,
      patternName: "API Rate Limit Violations",
      description:
        "Consistent API rate limit breaches from specific customer integrations causing service degradation",
      incidentType: "Operational",
      occurrenceCount: 8,
      firstOccurrence: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      lastOccurrence: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      affectedSystems: ["API Gateway", "Transaction Processing"],
      preventiveRecommendations: [
        "Implement tiered rate limiting based on customer tier",
        "Add proactive alerting at 80% rate limit threshold",
        "Create customer communication playbook for rate limit issues",
        "Consider burst allowance for legitimate spikes",
      ],
      estimatedRisk: "medium",
      status: "analyzing",
      preventiveControlsAdded: [],
    },
    {
      id: generateId(),
      orgId,
      patternName: "Smart Contract Gas Estimation Failures",
      description:
        "Recurring failures in gas estimation for complex DeFi transactions leading to stuck transactions",
      incidentType: "Technical",
      occurrenceCount: 15,
      firstOccurrence: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
      lastOccurrence: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      affectedSystems: ["Transaction Relay", "Gas Oracle", "User Wallet Interface"],
      rootCauseAnalysis:
        "Gas estimation algorithm not accounting for state changes in complex multi-step DeFi transactions",
      preventiveRecommendations: [
        "Implement simulation-based gas estimation",
        "Add 20% buffer to estimated gas for complex transactions",
        "Create fallback mechanism for stuck transactions",
        "Add real-time gas price monitoring with alerts",
      ],
      estimatedRisk: "medium",
      status: "implementing",
      preventiveControlsAdded: ["Simulation-based gas estimation deployed"],
    },
  ];
  incidentPatternsStore.set(orgId, patterns);
}

export function getAuditSchedules(orgId: string): AuditSchedule[] {
  if (!auditSchedulesStore.has(orgId)) {
    seedAuditSchedules(orgId);
  }
  return auditSchedulesStore.get(orgId) || [];
}

function seedAuditSchedules(orgId: string): void {
  const now = new Date();
  const schedules: AuditSchedule[] = [
    {
      id: generateId(),
      orgId,
      framework: "SOC 2",
      auditType: "external",
      scheduledDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
      prepStartDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      auditorInfo: "Deloitte - SOC Practice",
      status: "scheduled",
      prepMilestones: [
        {
          name: "Control documentation review",
          dueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Evidence collection",
          dueDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Internal control testing",
          dueDate: new Date(now.getTime() + 70 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Gap remediation",
          dueDate: new Date(now.getTime() + 80 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Management review meeting",
          dueDate: new Date(now.getTime() + 85 * 24 * 60 * 60 * 1000),
          completed: false,
        },
      ],
      resourcesAllocated: ["CISO", "Compliance Manager", "IT Security Lead"],
      estimatedDuration: 15,
    },
    {
      id: generateId(),
      orgId,
      framework: "MiCA",
      auditType: "certification",
      scheduledDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
      prepStartDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
      auditorInfo: "National Competent Authority",
      status: "scheduled",
      prepMilestones: [
        {
          name: "White paper finalization",
          dueDate: new Date(now.getTime() + 100 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Reserve documentation",
          dueDate: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "ICT risk framework review",
          dueDate: new Date(now.getTime() + 140 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Governance structure documentation",
          dueDate: new Date(now.getTime() + 160 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Application package assembly",
          dueDate: new Date(now.getTime() + 170 * 24 * 60 * 60 * 1000),
          completed: false,
        },
      ],
      resourcesAllocated: ["CEO", "CCO", "Legal Counsel", "Treasury Manager"],
      estimatedDuration: 30,
    },
    {
      id: generateId(),
      orgId,
      framework: "ISO 27001",
      auditType: "surveillance",
      scheduledDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
      prepStartDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
      auditorInfo: "BSI Group",
      status: "prep_started",
      prepMilestones: [
        {
          name: "Management review completion",
          dueDate: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
          completed: true,
        },
        {
          name: "Internal audit closure",
          dueDate: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Corrective action verification",
          dueDate: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
          completed: false,
        },
        {
          name: "Documentation updates",
          dueDate: new Date(now.getTime() + 40 * 24 * 60 * 60 * 1000),
          completed: false,
        },
      ],
      resourcesAllocated: ["CISO", "Quality Manager"],
      estimatedDuration: 5,
    },
  ];
  auditSchedulesStore.set(orgId, schedules);
}

export function getComplianceDigests(orgId: string): ComplianceDigest[] {
  if (!complianceDigestsStore.has(orgId)) {
    seedComplianceDigests(orgId);
  }
  return complianceDigestsStore.get(orgId) || [];
}

function seedComplianceDigests(orgId: string): void {
  const now = new Date();
  const digests: ComplianceDigest[] = [
    {
      id: generateId(),
      orgId,
      periodStart: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      periodEnd: now,
      digestType: "weekly",
      generatedAt: now,
      recipientRoles: ["CEO", "CCO", "CISO"],
      sections: {
        healthSummary: [
          { framework: "SOC 2", score: 85, change: 3 },
          { framework: "MiCA", score: 71, change: -8 },
          { framework: "Travel Rule", score: 52, change: -13 },
          { framework: "ISO 27001", score: 75, change: 2 },
        ],
        completedTasks: 23,
        openGaps: 12,
        upcomingDeadlines: [
          {
            item: "ISO 27001 Surveillance Audit",
            date: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
          },
          {
            item: "Penetration Test Certificate Renewal",
            date: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
          },
          { item: "DORA ICT RTS Compliance Deadline", date: new Date("2025-01-17") },
        ],
        keyAchievements: [
          "SOC 2 score improved 3 points",
          "Completed 23 compliance tasks",
          "Zero security incidents this week",
        ],
        areasOfConcern: [
          "Travel Rule score declining - VASP integration delayed",
          "MiCA readiness decreased due to overdue processes",
          "3 critical vendor assessments overdue",
        ],
        recommendations: [
          "Prioritize Travel Rule VASP integration",
          "Complete overdue MiCA processes immediately",
          "Schedule vendor assessment catch-up sessions",
        ],
      },
      deliveredAt: now,
      viewedBy: ["ceo@company.io"],
    },
  ];
  complianceDigestsStore.set(orgId, digests);
}

export function generateNewDigest(
  orgId: string,
  digestType: "weekly" | "monthly" | "quarterly",
): ComplianceDigest {
  const now = new Date();
  const periodDays = digestType === "weekly" ? 7 : digestType === "monthly" ? 30 : 90;
  const digest: ComplianceDigest = {
    id: generateId(),
    orgId,
    periodStart: new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000),
    periodEnd: now,
    digestType,
    generatedAt: now,
    recipientRoles: ["CEO", "CCO", "CISO", "DPO"],
    sections: {
      healthSummary: [
        { framework: "SOC 2", score: 85, change: 3 },
        { framework: "MiCA", score: 71, change: -8 },
        { framework: "Travel Rule", score: 52, change: -13 },
        { framework: "ISO 27001", score: 75, change: 2 },
      ],
      completedTasks: 20,
      openGaps: 8,
      upcomingDeadlines: [],
      keyAchievements: ["Digest generated successfully"],
      areasOfConcern: [],
      recommendations: ["Review digest and take action on priority items"],
    },
    viewedBy: [],
  };
  const digests = complianceDigestsStore.get(orgId) || [];
  digests.unshift(digest);
  complianceDigestsStore.set(orgId, digests);
  return digest;
}

export function getRiskPredictions(orgId: string): RiskPrediction[] {
  if (!riskPredictionsStore.has(orgId)) {
    seedRiskPredictions(orgId);
  }
  return riskPredictionsStore.get(orgId) || [];
}

function seedRiskPredictions(orgId: string): void {
  const predictions: RiskPrediction[] = [
    {
      id: generateId(),
      orgId,
      framework: "SOC 2",
      predictionDate: new Date(),
      auditFailureRisk: 12,
      confidenceLevel: 87,
      riskFactors: [
        { factor: "Strong access control documentation", impact: -15, mitigatable: false },
        { factor: "Penetration test expiring soon", impact: 8, mitigatable: true },
        { factor: "Vendor assessment overdue", impact: 12, mitigatable: true },
        { factor: "Good change management history", impact: -8, mitigatable: false },
      ],
      earlyWarnings: [
        "Renew penetration test before audit",
        "Complete Fireblocks vendor assessment",
      ],
      recommendedActions: [
        { action: "Schedule penetration test", impact: -8, effort: "2 weeks" },
        { action: "Complete vendor assessments", impact: -12, effort: "1 week" },
      ],
      historicalAccuracy: 91,
      modelVersion: "2.1.0",
    },
    {
      id: generateId(),
      orgId,
      framework: "MiCA",
      predictionDate: new Date(),
      auditFailureRisk: 38,
      confidenceLevel: 72,
      riskFactors: [
        { factor: "Overdue recurring processes", impact: 18, mitigatable: true },
        { factor: "Travel Rule integration incomplete", impact: 15, mitigatable: true },
        { factor: "Good reserve documentation", impact: -10, mitigatable: false },
        { factor: "ICT risk framework gaps", impact: 12, mitigatable: true },
      ],
      earlyWarnings: [
        "MiCA authorization deadline approaching",
        "Multiple compliance processes overdue",
        "Travel Rule threshold changes pending",
      ],
      recommendedActions: [
        { action: "Complete overdue processes", impact: -18, effort: "3 days" },
        { action: "Finalize Travel Rule integration", impact: -15, effort: "2 weeks" },
        { action: "Update ICT risk documentation", impact: -12, effort: "1 week" },
      ],
      historicalAccuracy: 85,
      modelVersion: "2.1.0",
    },
    {
      id: generateId(),
      orgId,
      framework: "Travel Rule",
      predictionDate: new Date(),
      auditFailureRisk: 55,
      confidenceLevel: 68,
      riskFactors: [
        { factor: "VASP verification system issues", impact: 25, mitigatable: true },
        { factor: "Missing counterparty registrations", impact: 18, mitigatable: true },
        { factor: "Threshold changes not implemented", impact: 12, mitigatable: true },
        { factor: "Good customer identification", impact: -8, mitigatable: false },
      ],
      earlyWarnings: [
        "High audit failure risk detected",
        "Sunrise period deadline approaching",
        "Multiple critical gaps identified",
      ],
      recommendedActions: [
        { action: "Restore VASP verification system", impact: -25, effort: "Immediate" },
        { action: "Complete counterparty VASP registrations", impact: -18, effort: "1 week" },
        { action: "Update threshold monitoring", impact: -12, effort: "3 days" },
      ],
      historicalAccuracy: 82,
      modelVersion: "2.1.0",
    },
  ];
  riskPredictionsStore.set(orgId, predictions);
}

export function getControlTests(orgId: string, status?: ControlTest["status"]): ControlTest[] {
  if (!controlTestsStore.has(orgId)) {
    seedControlTests(orgId);
  }
  const tests = controlTestsStore.get(orgId) || [];
  if (status) {
    return tests.filter((t) => t.status === status);
  }
  return tests;
}

function seedControlTests(orgId: string): void {
  const now = new Date();
  const tests: ControlTest[] = [
    {
      id: generateId(),
      orgId,
      controlId: "CC6.1",
      controlName: "Logical Access Security",
      framework: "SOC 2",
      testType: "automated",
      scheduledDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      testProcedure:
        "Verify that access to systems is restricted based on job function and that access reviews are performed quarterly",
      expectedResult:
        "All access grants have documented approvals; terminated users removed within 24 hours; quarterly reviews completed",
      status: "scheduled",
      evidenceCaptured: [],
      nextTestDate: new Date(now.getTime() + 104 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      controlId: "CC7.1",
      controlName: "System Monitoring",
      framework: "SOC 2",
      testType: "automated",
      scheduledDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      executedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      executedBy: "Automated Test Runner",
      testProcedure:
        "Verify monitoring tools capture security events and alerts are generated for anomalies",
      expectedResult: "All security events logged; alerts generated within 5 minutes of detection",
      actualResult: "Security events logged correctly; average alert time 3.2 minutes",
      status: "passed",
      evidenceCaptured: [
        "Monitoring Dashboard Screenshot",
        "Alert Configuration",
        "Sample Alert Log",
      ],
      nextTestDate: new Date(now.getTime() + 85 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      controlId: "MiCA-Art52",
      controlName: "Reserve Segregation",
      framework: "MiCA",
      testType: "manual",
      scheduledDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      executedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      executedBy: "Treasury Manager",
      testProcedure:
        "Verify reserve assets are held in segregated accounts with proper custodian controls",
      expectedResult:
        "Reserves in segregated accounts; daily reconciliation performed; custodian controls verified",
      actualResult: "Reserve segregation verified; reconciliation gap of 2 days identified",
      status: "remediation_needed",
      evidenceCaptured: ["Bank Statements", "Custodian Agreement"],
      remediationPlan: "Implement automated daily reconciliation process",
      remediationDueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      nextTestDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      orgId,
      controlId: "TR-001",
      controlName: "Travel Rule Threshold Monitoring",
      framework: "Travel Rule",
      testType: "hybrid",
      scheduledDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      testProcedure: "Verify all transactions above threshold trigger Travel Rule messaging",
      expectedResult:
        "All transactions above 1000 EUR/USD trigger VASP message; messages sent within 24 hours",
      status: "scheduled",
      evidenceCaptured: [],
    },
  ];
  controlTestsStore.set(orgId, tests);
}

export function getJurisdictionMappings(orgId: string): JurisdictionMapping[] {
  if (!jurisdictionMappingsStore.has(orgId)) {
    seedJurisdictionMappings(orgId);
  }
  return jurisdictionMappingsStore.get(orgId) || [];
}

function seedJurisdictionMappings(orgId: string): void {
  const mappings: JurisdictionMapping[] = [
    {
      id: generateId(),
      orgId,
      primaryJurisdiction: "European Union",
      additionalJurisdictions: ["United States", "United Kingdom", "Singapore"],
      frameworkMappings: [
        {
          jurisdiction: "European Union",
          framework: "MiCA",
          requirements: [
            "Authorization",
            "Reserve requirements",
            "Consumer protection",
            "ICT governance",
          ],
          conflicts: [],
        },
        {
          jurisdiction: "European Union",
          framework: "GDPR",
          requirements: [
            "Data minimization",
            "Right to erasure",
            "Lawful basis",
            "Cross-border transfers",
          ],
          conflicts: [
            {
              with: "US Bank Secrecy Act",
              description: "GDPR erasure rights vs BSA record retention requirements",
              resolution: "Apply exemption for legal obligations",
            },
          ],
        },
        {
          jurisdiction: "United States",
          framework: "CCPA",
          requirements: ["Consumer disclosure", "Opt-out rights", "Data sale restrictions"],
          conflicts: [],
        },
        {
          jurisdiction: "United Kingdom",
          framework: "UK GDPR",
          requirements: ["Similar to EU GDPR with UK-specific guidance"],
          conflicts: [],
        },
        {
          jurisdiction: "Singapore",
          framework: "PDPA",
          requirements: [
            "Consent-based processing",
            "Data protection officer",
            "Cross-border restrictions",
          ],
          conflicts: [
            {
              with: "EU GDPR",
              description: "Different consent standards",
              resolution: "Apply stricter GDPR consent standards globally",
            },
          ],
        },
      ],
      harmonizationStatus: "conflicts_resolved",
      lastUpdated: new Date(),
    },
  ];
  jurisdictionMappingsStore.set(orgId, mappings);
}

export function getNotificationRules(orgId: string): StakeholderNotification[] {
  if (!notificationRulesStore.has(orgId)) {
    seedNotificationRules(orgId);
  }
  return notificationRulesStore.get(orgId) || [];
}

function seedNotificationRules(orgId: string): void {
  const rules: StakeholderNotification[] = [
    {
      id: generateId(),
      orgId,
      ruleName: "Critical Health Score Drop",
      triggerEvent: "HEALTH_SCORE_CHANGE",
      triggerConditions: { changePercent: -10, minSeverity: "critical" },
      recipientRoles: ["CEO", "CCO", "CISO"],
      recipientUsers: [],
      notificationChannel: "all",
      priority: "urgent",
      escalationChain: [
        { role: "CCO", afterHours: 0 },
        { role: "CEO", afterHours: 4 },
        { role: "Board", afterHours: 24 },
      ],
      requireAcknowledgment: true,
      active: true,
      triggerCount: 3,
    },
    {
      id: generateId(),
      orgId,
      ruleName: "Regulatory Change Alert",
      triggerEvent: "NEW_REGULATORY_CHANGE",
      triggerConditions: { severity: ["high", "critical"] },
      recipientRoles: ["CCO", "Legal Counsel"],
      recipientUsers: [],
      notificationChannel: "email",
      priority: "high",
      escalationChain: [
        { role: "CCO", afterHours: 0 },
        { role: "CEO", afterHours: 48 },
      ],
      requireAcknowledgment: true,
      active: true,
      triggerCount: 5,
    },
    {
      id: generateId(),
      orgId,
      ruleName: "On-Chain Critical Alert",
      triggerEvent: "ONCHAIN_ALERT",
      triggerConditions: { severity: "critical", alertTypes: ["sanctioned_address"] },
      recipientRoles: ["CCO", "MLRO"],
      recipientUsers: [],
      notificationChannel: "all",
      priority: "urgent",
      escalationChain: [
        { role: "MLRO", afterHours: 0 },
        { role: "CCO", afterHours: 1 },
        { role: "Legal Counsel", afterHours: 2 },
      ],
      requireAcknowledgment: true,
      active: true,
      triggerCount: 1,
    },
    {
      id: generateId(),
      orgId,
      ruleName: "Evidence Expiration Warning",
      triggerEvent: "EVIDENCE_EXPIRING",
      triggerConditions: { daysUntilExpiry: 30 },
      recipientRoles: ["Compliance Manager"],
      recipientUsers: [],
      notificationChannel: "email",
      priority: "normal",
      escalationChain: [
        { role: "Compliance Manager", afterHours: 0 },
        { role: "CCO", afterHours: 168 },
      ],
      requireAcknowledgment: false,
      active: true,
      triggerCount: 12,
    },
    {
      id: generateId(),
      orgId,
      ruleName: "Audit Prep Milestone Due",
      triggerEvent: "AUDIT_MILESTONE_DUE",
      triggerConditions: { daysUntilDue: 7 },
      recipientRoles: ["CISO", "Compliance Manager"],
      recipientUsers: [],
      notificationChannel: "in_app",
      priority: "high",
      escalationChain: [
        { role: "Compliance Manager", afterHours: 0 },
        { role: "CISO", afterHours: 48 },
      ],
      requireAcknowledgment: true,
      active: true,
      triggerCount: 8,
    },
  ];
  notificationRulesStore.set(orgId, rules);
}

export function createNotificationRule(
  orgId: string,
  rule: Omit<StakeholderNotification, "id" | "triggerCount">,
): StakeholderNotification {
  const newRule: StakeholderNotification = {
    ...rule,
    id: generateId(),
    triggerCount: 0,
  };
  const rules = notificationRulesStore.get(orgId) || [];
  rules.push(newRule);
  notificationRulesStore.set(orgId, rules);
  return newRule;
}

export function getChainOfCustody(orgId: string): EvidenceChainOfCustody[] {
  if (!chainOfCustodyStore.has(orgId)) {
    seedChainOfCustody(orgId);
  }
  return chainOfCustodyStore.get(orgId) || [];
}

function seedChainOfCustody(orgId: string): void {
  const now = new Date();
  const records: EvidenceChainOfCustody[] = [
    {
      id: generateId(),
      evidenceId: "ev-001",
      orgId,
      evidenceName: "SOC 2 Type II Report 2025",
      originalHash: "sha256:a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
      currentHash: "sha256:a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
      integrityStatus: "verified",
      accessLog: [
        {
          userId: "user-ciso",
          action: "upload",
          timestamp: new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000),
        },
        {
          userId: "user-auditor",
          action: "view",
          timestamp: new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000),
        },
        {
          userId: "user-compliance",
          action: "view",
          timestamp: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        },
      ],
      createdBy: "user-ciso",
      createdAt: new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000),
      lastVerifiedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      verificationFrequency: "daily",
      alertOnModification: true,
      retentionPeriod: 2555,
    },
    {
      id: generateId(),
      evidenceId: "ev-002",
      orgId,
      evidenceName: "Penetration Test Report Q4 2025",
      originalHash: "sha256:b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678",
      currentHash: "sha256:b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678",
      integrityStatus: "verified",
      accessLog: [
        {
          userId: "user-security",
          action: "upload",
          timestamp: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
        },
        {
          userId: "user-ciso",
          action: "view",
          timestamp: new Date(now.getTime() - 44 * 24 * 60 * 60 * 1000),
        },
      ],
      createdBy: "user-security",
      createdAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
      lastVerifiedAt: new Date(),
      verificationFrequency: "weekly",
      alertOnModification: true,
      retentionPeriod: 1825,
    },
    {
      id: generateId(),
      evidenceId: "ev-003",
      orgId,
      evidenceName: "Access Review Log - December 2025",
      originalHash: "sha256:c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567890",
      currentHash: "sha256:d4e5f6789012345678901234567890abcdef1234567890abcdef12345678901a",
      integrityStatus: "modified",
      accessLog: [
        {
          userId: "user-it",
          action: "upload",
          timestamp: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        },
        {
          userId: "user-it",
          action: "modify",
          timestamp: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        },
      ],
      createdBy: "user-it",
      createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      lastVerifiedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      verificationFrequency: "daily",
      alertOnModification: true,
      retentionPeriod: 1095,
    },
  ];
  chainOfCustodyStore.set(orgId, records);
}

export function verifyEvidenceIntegrity(
  orgId: string,
  evidenceId: string,
): EvidenceChainOfCustody | null {
  const records = chainOfCustodyStore.get(orgId) || [];
  const record = records.find((r) => r.evidenceId === evidenceId);
  if (record) {
    record.lastVerifiedAt = new Date();
    record.integrityStatus = record.originalHash === record.currentHash ? "verified" : "modified";
    return record;
  }
  return null;
}

export function getAutomationSummary(orgId: string): {
  evidenceFreshness: { total: number; expiring: number; expired: number };
  healthAlerts: { total: number; critical: number; unacknowledged: number };
  regulatoryChanges: { total: number; new: number; critical: number };
  onChainAlerts: { total: number; critical: number; pending: number };
  recurringTasks: { total: number; overdue: number; escalated: number };
  vendorAssessments: { total: number; overdue: number; underReview: number };
  policyReviews: { total: number; overdue: number; pendingApproval: number };
  trainingAssignments: { total: number; overdue: number; expiredCerts: number };
  incidentPatterns: { total: number; analyzing: number; highRisk: number };
  controlTests: { total: number; scheduled: number; needsRemediation: number };
  riskPredictions: { highRiskFrameworks: number; avgRiskScore: number };
  auditSchedules: { upcoming: number; inPrep: number };
} {
  const freshness = getEvidenceFreshness(orgId);
  const alerts = getHealthTrendAlerts(orgId);
  const changes = getRegulatoryChanges(orgId);
  const onChain = getOnChainAlerts(orgId);
  const tasks = getRecurringTasks(orgId);
  const vendors = getVendorAssessments(orgId);
  const policies = getPolicyReviewCycles(orgId);
  const training = getTrainingAssignments(orgId);
  const patterns = getIncidentPatterns(orgId);
  const tests = getControlTests(orgId);
  const predictions = getRiskPredictions(orgId);
  const audits = getAuditSchedules(orgId);

  return {
    evidenceFreshness: {
      total: freshness.length,
      expiring: freshness.filter((f) => f.status === "expiring_soon").length,
      expired: freshness.filter((f) => f.status === "expired").length,
    },
    healthAlerts: {
      total: alerts.length,
      critical: alerts.filter((a) => a.severity === "critical").length,
      unacknowledged: alerts.filter((a) => !a.acknowledgedAt).length,
    },
    regulatoryChanges: {
      total: changes.length,
      new: changes.filter((c) => c.status === "new").length,
      critical: changes.filter((c) => c.severity === "critical").length,
    },
    onChainAlerts: {
      total: onChain.length,
      critical: onChain.filter((a) => a.severity === "critical").length,
      pending: onChain.filter((a) => a.status === "new" || a.status === "reviewing").length,
    },
    recurringTasks: {
      total: tasks.length,
      overdue: tasks.filter((t) => t.status === "overdue").length,
      escalated: tasks.filter((t) => t.status === "escalated").length,
    },
    vendorAssessments: {
      total: vendors.length,
      overdue: vendors.filter((v) => v.questionnaireStatus === "overdue").length,
      underReview: vendors.filter((v) => v.status === "under_review").length,
    },
    policyReviews: {
      total: policies.length,
      overdue: policies.filter((p) => p.status === "overdue").length,
      pendingApproval: policies.filter((p) => p.status === "pending_approval").length,
    },
    trainingAssignments: {
      total: training.length,
      overdue: training.filter((t) => t.status === "overdue").length,
      expiredCerts: training.filter((t) => t.status === "expired").length,
    },
    incidentPatterns: {
      total: patterns.length,
      analyzing: patterns.filter((p) => p.status === "analyzing").length,
      highRisk: patterns.filter((p) => p.estimatedRisk === "high" || p.estimatedRisk === "critical")
        .length,
    },
    controlTests: {
      total: tests.length,
      scheduled: tests.filter((t) => t.status === "scheduled").length,
      needsRemediation: tests.filter((t) => t.status === "remediation_needed").length,
    },
    riskPredictions: {
      highRiskFrameworks: predictions.filter((p) => p.auditFailureRisk > 30).length,
      avgRiskScore: Math.round(
        predictions.reduce((sum, p) => sum + p.auditFailureRisk, 0) / predictions.length || 0,
      ),
    },
    auditSchedules: {
      upcoming: audits.filter((a) => a.status === "scheduled").length,
      inPrep: audits.filter((a) => a.status === "prep_started").length,
    },
  };
}

let automationEnhancementsInitialized = false;

export function initializeAutomationEnhancements(): void {
  if (automationEnhancementsInitialized) {
    logger.info("[AutomationEnhancements] Already initialized, skipping...");
    return;
  }
  automationEnhancementsInitialized = true;

  logger.info("[AutomationEnhancements] Initializing 19 automation enhancement modules...");

  automationEvents.on("RECURRING_TASK_COMPLETED", (data) => {
    logger.info(`[AutomationEnhancements] Task completed: ${data.task.taskName}`);
  });

  logger.info("[AutomationEnhancements] Modules initialized:");
  logger.info("  - Evidence Freshness Monitoring");
  logger.info("  - Compliance Health Trend Alerts");
  logger.info("  - Regulatory Change Detection");
  logger.info("  - Audit Response Drafting");
  logger.info("  - On-Chain Activity Monitoring");
  logger.info("  - Smart Contract Deployment Triggers");
  logger.info("  - Peer Benchmarking");
  logger.info("  - Recurring Task Automation");
  logger.info("  - Vendor Risk Auto-Assessment");
  logger.info("  - Policy Auto-Review Cycles");
  logger.info("  - Training Compliance Tracking");
  logger.info("  - Incident Pattern Detection");
  logger.info("  - Audit Calendar Auto-Scheduling");
  logger.info("  - Compliance Digest Generation");
  logger.info("  - Risk Score Prediction");
  logger.info("  - Control Testing Automation");
  logger.info("  - Cross-Jurisdictional Mapping");
  logger.info("  - Stakeholder Notification Rules");
  logger.info("  - Evidence Chain of Custody");
}
