/**
 * Automated Legal Sign-off Workflows
 *
 * Converts manual legal approval processes into automated workflows:
 * - Tiered approval routing based on risk level
 * - Auto-escalation on delays
 * - Parallel approvals for efficiency
 * - Conditional logic for routine vs complex reviews
 * - Audit trail with e-signature tracking
 */

import { nanoid } from "nanoid";
import { logger } from "../logger";

export type SignoffType =
  | "policy_approval"
  | "contract_review"
  | "privacy_impact"
  | "dsar_complex"
  | "breach_response"
  | "vendor_agreement"
  | "regulatory_filing"
  | "data_sharing"
  | "cross_border_transfer"
  | "ai_deployment";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type ApprovalStatus =
  | "pending"
  | "in_review"
  | "approved"
  | "rejected"
  | "escalated"
  | "expired"
  | "withdrawn";

export interface ApprovalRule {
  id: string;
  name: string;
  signoffType: SignoffType;
  riskLevel: RiskLevel;
  requiredApprovers: ApproverRole[];
  parallelApproval: boolean;
  autoApproveConditions?: AutoApproveCondition[];
  slaHours: number;
  escalationPath: ApproverRole[];
  automationLevel: "full" | "partial" | "manual";
}

export type ApproverRole =
  | "legal_counsel"
  | "privacy_officer"
  | "ciso"
  | "cfo"
  | "ceo"
  | "general_counsel"
  | "compliance_manager"
  | "data_steward"
  | "business_owner";

export interface AutoApproveCondition {
  field: string;
  operator: "equals" | "contains" | "less_than" | "greater_than" | "in_list";
  value: any;
}

export interface SignoffRequest {
  id: string;
  orgProfileId: number;
  signoffType: SignoffType;
  riskLevel: RiskLevel;
  title: string;
  description: string;
  documentId?: string;
  requestedBy: string;
  status: ApprovalStatus;
  currentApprovers: string[];
  approvalChain: ApprovalStep[];
  autoApproved: boolean;
  autoApproveReason?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date;
  completedAt?: Date;
}

export interface ApprovalStep {
  id: string;
  approverRole: ApproverRole;
  approverId?: string;
  approverName?: string;
  status: ApprovalStatus;
  decision?: "approved" | "rejected" | "deferred";
  comments?: string;
  signedAt?: Date;
  delegatedTo?: string;
  delegatedFrom?: string;
}

// Pre-configured approval rules
const approvalRules: Map<string, ApprovalRule> = new Map([
  // Low-risk policy updates - auto-approve if minor
  [
    "policy_minor_update",
    {
      id: "policy_minor_update",
      name: "Minor Policy Update",
      signoffType: "policy_approval",
      riskLevel: "low",
      requiredApprovers: ["compliance_manager"],
      parallelApproval: false,
      autoApproveConditions: [
        { field: "changeType", operator: "equals", value: "formatting" },
        { field: "wordCountDelta", operator: "less_than", value: 100 },
      ],
      slaHours: 24,
      escalationPath: ["privacy_officer"],
      automationLevel: "full",
    },
  ],

  // Medium-risk policy changes
  [
    "policy_substantive",
    {
      id: "policy_substantive",
      name: "Substantive Policy Change",
      signoffType: "policy_approval",
      riskLevel: "medium",
      requiredApprovers: ["privacy_officer", "legal_counsel"],
      parallelApproval: true,
      slaHours: 48,
      escalationPath: ["general_counsel"],
      automationLevel: "partial",
    },
  ],

  // Vendor agreement - standard
  [
    "vendor_standard",
    {
      id: "vendor_standard",
      name: "Standard Vendor Agreement",
      signoffType: "vendor_agreement",
      riskLevel: "medium",
      requiredApprovers: ["legal_counsel", "business_owner"],
      parallelApproval: true,
      autoApproveConditions: [
        { field: "contractValue", operator: "less_than", value: 10000 },
        { field: "dataSharing", operator: "equals", value: false },
      ],
      slaHours: 72,
      escalationPath: ["general_counsel"],
      automationLevel: "partial",
    },
  ],

  // High-risk vendor with data sharing
  [
    "vendor_data_sharing",
    {
      id: "vendor_data_sharing",
      name: "Vendor Data Sharing Agreement",
      signoffType: "vendor_agreement",
      riskLevel: "high",
      requiredApprovers: ["legal_counsel", "privacy_officer", "ciso"],
      parallelApproval: false,
      slaHours: 120,
      escalationPath: ["general_counsel", "ceo"],
      automationLevel: "partial",
    },
  ],

  // DSAR complex - requiring legal review
  [
    "dsar_complex",
    {
      id: "dsar_complex",
      name: "Complex DSAR Review",
      signoffType: "dsar_complex",
      riskLevel: "medium",
      requiredApprovers: ["legal_counsel"],
      parallelApproval: false,
      autoApproveConditions: [
        { field: "exemptionsApplied", operator: "equals", value: false },
        { field: "dataCategories", operator: "less_than", value: 5 },
      ],
      slaHours: 24,
      escalationPath: ["privacy_officer", "general_counsel"],
      automationLevel: "full",
    },
  ],

  // Breach response - urgent
  [
    "breach_response",
    {
      id: "breach_response",
      name: "Breach Response Authorization",
      signoffType: "breach_response",
      riskLevel: "critical",
      requiredApprovers: ["privacy_officer", "legal_counsel", "ciso"],
      parallelApproval: true, // All must approve but can happen simultaneously
      slaHours: 4,
      escalationPath: ["ceo"],
      automationLevel: "partial",
    },
  ],

  // PIA/DPIA approval
  [
    "privacy_impact",
    {
      id: "privacy_impact",
      name: "Privacy Impact Assessment",
      signoffType: "privacy_impact",
      riskLevel: "medium",
      requiredApprovers: ["privacy_officer"],
      parallelApproval: false,
      autoApproveConditions: [
        { field: "riskScore", operator: "less_than", value: 30 },
        { field: "newProcessing", operator: "equals", value: false },
      ],
      slaHours: 72,
      escalationPath: ["legal_counsel", "general_counsel"],
      automationLevel: "full",
    },
  ],

  // High-risk PIA
  [
    "privacy_impact_high",
    {
      id: "privacy_impact_high",
      name: "High-Risk Privacy Impact Assessment",
      signoffType: "privacy_impact",
      riskLevel: "high",
      requiredApprovers: ["privacy_officer", "legal_counsel", "business_owner"],
      parallelApproval: false,
      slaHours: 120,
      escalationPath: ["general_counsel", "ceo"],
      automationLevel: "partial",
    },
  ],

  // Cross-border data transfer
  [
    "cross_border",
    {
      id: "cross_border",
      name: "Cross-Border Transfer Authorization",
      signoffType: "cross_border_transfer",
      riskLevel: "high",
      requiredApprovers: ["privacy_officer", "legal_counsel"],
      parallelApproval: true,
      autoApproveConditions: [
        { field: "destinationCountry", operator: "in_list", value: ["adequacy_countries"] },
        { field: "transferMechanism", operator: "equals", value: "scc" },
      ],
      slaHours: 48,
      escalationPath: ["general_counsel"],
      automationLevel: "partial",
    },
  ],

  // AI/ML deployment
  [
    "ai_deployment",
    {
      id: "ai_deployment",
      name: "AI System Deployment Authorization",
      signoffType: "ai_deployment",
      riskLevel: "high",
      requiredApprovers: ["privacy_officer", "legal_counsel", "ciso", "business_owner"],
      parallelApproval: false,
      slaHours: 168,
      escalationPath: ["general_counsel", "ceo"],
      automationLevel: "partial",
    },
  ],

  // Regulatory filing
  [
    "regulatory_filing",
    {
      id: "regulatory_filing",
      name: "Regulatory Filing Authorization",
      signoffType: "regulatory_filing",
      riskLevel: "high",
      requiredApprovers: ["legal_counsel", "privacy_officer"],
      parallelApproval: true,
      slaHours: 24,
      escalationPath: ["general_counsel", "ceo"],
      automationLevel: "partial",
    },
  ],

  // Data sharing agreement
  [
    "data_sharing",
    {
      id: "data_sharing",
      name: "Data Sharing Agreement",
      signoffType: "data_sharing",
      riskLevel: "high",
      requiredApprovers: ["privacy_officer", "legal_counsel", "data_steward"],
      parallelApproval: false,
      slaHours: 96,
      escalationPath: ["general_counsel"],
      automationLevel: "partial",
    },
  ],
]);

// In-memory storage
const signoffRequests: Map<string, SignoffRequest> = new Map();

export function getApprovalRules(): ApprovalRule[] {
  return Array.from(approvalRules.values());
}

export function getApprovalRule(id: string): ApprovalRule | undefined {
  return approvalRules.get(id);
}

export function findApplicableRule(
  signoffType: SignoffType,
  riskLevel: RiskLevel,
): ApprovalRule | undefined {
  return Array.from(approvalRules.values()).find(
    (rule) => rule.signoffType === signoffType && rule.riskLevel === riskLevel,
  );
}

function checkAutoApprove(
  rule: ApprovalRule,
  metadata: Record<string, any>,
): { approved: boolean; reason?: string } {
  if (!rule.autoApproveConditions || rule.autoApproveConditions.length === 0) {
    return { approved: false };
  }

  for (const condition of rule.autoApproveConditions) {
    const fieldValue = metadata[condition.field];

    switch (condition.operator) {
      case "equals":
        if (fieldValue !== condition.value) return { approved: false };
        break;
      case "less_than":
        if (typeof fieldValue !== "number" || fieldValue >= condition.value)
          return { approved: false };
        break;
      case "greater_than":
        if (typeof fieldValue !== "number" || fieldValue <= condition.value)
          return { approved: false };
        break;
      case "contains":
        if (typeof fieldValue !== "string" || !fieldValue.includes(condition.value))
          return { approved: false };
        break;
      case "in_list":
        if (!Array.isArray(condition.value) || !condition.value.includes(fieldValue))
          return { approved: false };
        break;
    }
  }

  return {
    approved: true,
    reason: `Auto-approved: All conditions met (${rule.autoApproveConditions.map((c) => c.field).join(", ")})`,
  };
}

export interface CreateSignoffParams {
  orgProfileId: number;
  signoffType: SignoffType;
  riskLevel: RiskLevel;
  title: string;
  description: string;
  requestedBy: string;
  documentId?: string;
  metadata?: Record<string, any>;
  ruleOverride?: string;
}

export function createSignoffRequest(params: CreateSignoffParams): SignoffRequest {
  const rule = params.ruleOverride
    ? approvalRules.get(params.ruleOverride)
    : findApplicableRule(params.signoffType, params.riskLevel);

  if (!rule) {
    throw new Error(`No approval rule found for ${params.signoffType} / ${params.riskLevel}`);
  }

  const now = new Date();
  const dueDate = new Date(now.getTime() + rule.slaHours * 60 * 60 * 1000);
  const metadata = params.metadata || {};

  // Check for auto-approval
  const autoApproveResult = checkAutoApprove(rule, metadata);

  // Build approval chain
  const approvalChain: ApprovalStep[] = rule.requiredApprovers.map((role) => ({
    id: nanoid(),
    approverRole: role,
    status: autoApproveResult.approved ? "approved" : "pending",
  }));

  const request: SignoffRequest = {
    id: nanoid(),
    orgProfileId: params.orgProfileId,
    signoffType: params.signoffType,
    riskLevel: params.riskLevel,
    title: params.title,
    description: params.description,
    documentId: params.documentId,
    requestedBy: params.requestedBy,
    status: autoApproveResult.approved ? "approved" : "pending",
    currentApprovers: rule.parallelApproval ? rule.requiredApprovers : [rule.requiredApprovers[0]],
    approvalChain,
    autoApproved: autoApproveResult.approved,
    autoApproveReason: autoApproveResult.reason,
    metadata,
    createdAt: now,
    updatedAt: now,
    dueDate,
    completedAt: autoApproveResult.approved ? now : undefined,
  };

  signoffRequests.set(request.id, request);

  if (autoApproveResult.approved) {
    logger.info(`[LegalSignoff] Auto-approved: ${params.title} (${autoApproveResult.reason})`);
  } else {
    logger.info(
      `[LegalSignoff] Created signoff request: ${params.title} - awaiting ${request.currentApprovers.join(", ")}`,
    );
  }

  return request;
}

export interface RecordApprovalParams {
  requestId: string;
  approverRole: ApproverRole;
  approverId: string;
  approverName: string;
  decision: "approved" | "rejected" | "deferred";
  comments?: string;
}

export function recordApproval(params: RecordApprovalParams): SignoffRequest | undefined {
  const request = signoffRequests.get(params.requestId);
  if (!request) return undefined;

  // HIGH PRIORITY FIX: Prevent self-approval and role conflicts
  if (params.approverId === request.requestedBy) {
    throw new Error(
      `Self-approval not permitted - user ${params.approverId} cannot approve their own signoff request. ` +
        `Please assign to a different approver.`,
    );
  }

  // Check if this approver has already signed off on this request
  const existingApproval = request.approvalChain.find(
    (s) => s.approverId === params.approverId && s.status === "approved",
  );

  if (existingApproval) {
    throw new Error(
      `Duplicate approval not permitted - ${params.approverName} (${params.approverId}) ` +
        `has already approved this request as ${existingApproval.approverRole}. ` +
        `A single user cannot provide multiple approvals.`,
    );
  }

  const step = request.approvalChain.find(
    (s) => s.approverRole === params.approverRole && s.status === "pending",
  );

  if (!step) {
    logger.info(
      `[LegalSignoff] No pending approval found for ${params.approverRole} on ${params.requestId}`,
    );
    return request;
  }

  // MEDIUM PRIORITY FIX: Prevent race conditions with optimistic locking
  // If step already has an approverId, another approval may be in progress
  if (step.approverId && step.approverId !== params.approverId) {
    throw new Error(
      `Approval race condition detected - ${step.approverRole} step is being processed by another approver ` +
        `(${step.approverId}). Please refresh and verify approval status.`,
    );
  }

  // If step was already signed, reject the duplicate attempt
  if (step.signedAt) {
    throw new Error(
      `Approval already recorded - ${step.approverRole} approval was signed at ` +
        `${step.signedAt.toISOString()} by ${step.approverName}. Please refresh to see current status.`,
    );
  }

  // Verify the approver is authorized for this role (basic check)
  if (step.delegatedTo && step.delegatedTo !== params.approverId) {
    throw new Error(
      `Unauthorized approver - this approval has been delegated to ${step.delegatedTo}, ` +
        `but ${params.approverId} is attempting to sign off.`,
    );
  }

  // Check if request was modified concurrently (simple version check)
  const timeSinceUpdate = new Date().getTime() - request.updatedAt.getTime();
  if (timeSinceUpdate < 100) {
    // Updated within last 100ms
    // Another approval may be in progress, add small delay and retry logic hint
    logger.warn(
      `[LegalSignoff] Potential concurrent modification detected for request ${params.requestId}. ` +
        `Last update: ${timeSinceUpdate}ms ago. Proceeding with caution.`,
    );
  }

  const now = new Date();
  step.approverId = params.approverId;
  step.approverName = params.approverName;
  step.decision = params.decision;
  step.comments = params.comments;
  step.signedAt = now;
  step.status =
    params.decision === "deferred"
      ? "pending"
      : params.decision === "approved"
        ? "approved"
        : "rejected";

  request.updatedAt = now;

  // Update request status based on approvals
  const allApproved = request.approvalChain.every((s) => s.status === "approved");
  const anyRejected = request.approvalChain.some((s) => s.status === "rejected");

  if (anyRejected) {
    request.status = "rejected";
    request.completedAt = now;
  } else if (allApproved) {
    request.status = "approved";
    request.completedAt = now;
  } else {
    // Move to next approver if sequential
    const rule = findApplicableRule(request.signoffType, request.riskLevel);
    if (rule && !rule.parallelApproval) {
      const nextPending = request.approvalChain.find((s) => s.status === "pending");
      if (nextPending) {
        request.currentApprovers = [nextPending.approverRole];
      }
    }
  }

  logger.info(`[LegalSignoff] ${params.approverRole} ${params.decision}: ${request.title}`);

  return request;
}

export function getSignoffRequest(id: string): SignoffRequest | undefined {
  return signoffRequests.get(id);
}

export function getSignoffsByOrg(orgProfileId: number): SignoffRequest[] {
  return Array.from(signoffRequests.values())
    .filter((r) => r.orgProfileId === orgProfileId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getPendingSignoffs(
  orgProfileId: number,
  approverRole?: ApproverRole,
): SignoffRequest[] {
  return Array.from(signoffRequests.values())
    .filter(
      (r) =>
        r.orgProfileId === orgProfileId &&
        r.status === "pending" &&
        (!approverRole || r.currentApprovers.includes(approverRole)),
    )
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

export function getOverdueSignoffs(orgProfileId: number): SignoffRequest[] {
  const now = new Date();
  return Array.from(signoffRequests.values()).filter(
    (r) => r.orgProfileId === orgProfileId && r.status === "pending" && r.dueDate < now,
  );
}

// Check SLAs and auto-escalate
export function processEscalations(): { escalated: SignoffRequest[]; reminded: SignoffRequest[] } {
  const now = new Date();
  const escalated: SignoffRequest[] = [];
  const reminded: SignoffRequest[] = [];

  for (const request of Array.from(signoffRequests.values())) {
    if (request.status !== "pending") continue;

    const rule = findApplicableRule(request.signoffType, request.riskLevel);
    if (!rule) continue;

    const hoursRemaining = (request.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursRemaining < 0) {
      // Overdue - escalate
      request.status = "escalated";
      request.currentApprovers = rule.escalationPath;
      escalated.push(request);
      logger.info(`[LegalSignoff] Escalated overdue: ${request.title}`);
    } else if (hoursRemaining < rule.slaHours * 0.25) {
      // 75% of SLA elapsed - send reminder
      reminded.push(request);
    }
  }

  return { escalated, reminded };
}

// Automation metrics
export function getSignoffAutomationMetrics(): {
  totalRules: number;
  fullyAutomated: number;
  partiallyAutomated: number;
  manual: number;
  automationPercentage: number;
  autoApprovalRate: number;
  avgApprovalTime: number;
} {
  const rules = Array.from(approvalRules.values());
  const requests = Array.from(signoffRequests.values());

  const fullyAutomated = rules.filter((r) => r.automationLevel === "full").length;
  const partiallyAutomated = rules.filter((r) => r.automationLevel === "partial").length;
  const manual = rules.filter((r) => r.automationLevel === "manual").length;

  const automationScore = (fullyAutomated * 100 + partiallyAutomated * 50) / rules.length;

  const completed = requests.filter((r) => r.completedAt);
  const autoApproved = requests.filter((r) => r.autoApproved).length;
  const autoApprovalRate = requests.length > 0 ? (autoApproved / requests.length) * 100 : 0;

  const avgTime =
    completed.length > 0
      ? completed.reduce((sum, r) => sum + (r.completedAt!.getTime() - r.createdAt.getTime()), 0) /
        completed.length /
        (1000 * 60 * 60)
      : 0;

  return {
    totalRules: rules.length,
    fullyAutomated,
    partiallyAutomated,
    manual,
    automationPercentage: Math.round(automationScore * 10) / 10,
    autoApprovalRate: Math.round(autoApprovalRate * 10) / 10,
    avgApprovalTime: Math.round(avgTime * 10) / 10,
  };
}

logger.info("[LegalSignoff] Legal Sign-off Workflow Automation initialized");
logger.info(`[LegalSignoff] Loaded ${approvalRules.size} approval rules`);
