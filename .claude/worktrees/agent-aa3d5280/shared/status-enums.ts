/**
 * Standardized status enums and badge variants across the application
 * Use these types for consistent status representation
 */

/**
 * Generic completion status for tasks, items, processes
 */
export type CompletionStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "verified"
  | "blocked"
  | "cancelled";

/**
 * Generic approval/review status for documents, policies, submissions
 */
export type ApprovalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "archived";

/**
 * Generic health/readiness status
 */
export type HealthStatus =
  | "healthy"
  | "warning"
  | "critical"
  | "unknown";

/**
 * Generic issue severity
 */
export type SeverityLevel =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "informational";

/**
 * Generic compliance status
 */
export type ComplianceStatus =
  | "compliant"
  | "partial"
  | "non_compliant"
  | "not_assessed";

/**
 * Audit-specific statuses
 */
export type AuditStatus =
  | "ready"
  | "needs_work"
  | "critical_gaps"
  | "in_progress"
  | "passed"
  | "failed";

export type FindingStatus =
  | "identified"
  | "acknowledged"
  | "remediation_planned"
  | "in_remediation"
  | "remediation_complete"
  | "verification_pending"
  | "verified_closed"
  | "risk_accepted"
  | "deferred";

/**
 * Evidence-specific statuses
 */
export type EvidenceStatus =
  | "current"
  | "expiring_soon"
  | "expired"
  | "pending_review"
  | "archived";

/**
 * Vendor/TPRM statuses
 */
export type VendorRiskLevel =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "minimal";

export type VendorStatus =
  | "active"
  | "pending"
  | "suspended"
  | "terminated"
  | "under_review";

/**
 * Incident statuses
 */
export type IncidentStatus =
  | "new"
  | "investigating"
  | "contained"
  | "resolved"
  | "closed";

/**
 * Data Processing Agreement (DPA) statuses
 */
export type DpaStatus =
  | "not_started"
  | "draft"
  | "sent"
  | "signed"
  | "expired"
  | "terminated";

/**
 * Consent management statuses
 */
export type ConsentStatus =
  | "granted"
  | "denied"
  | "withdrawn"
  | "expired"
  | "pending";

/**
 * Implementation/Control statuses
 */
export type ImplementationStatus =
  | "not_implemented"
  | "in_progress"
  | "implemented"
  | "verified"
  | "not_applicable";

/**
 * Evidence review statuses
 */
export type EvidenceReviewStatus =
  | "pending"
  | "verified"
  | "expired"
  | "rejected";

/**
 * Control effectiveness levels
 */
export type ControlEffectiveness =
  | "effective"
  | "partially_effective"
  | "ineffective"
  | "not_tested";

/**
 * Coverage level statuses
 */
export type CoverageLevel =
  | "full"
  | "partial"
  | "minimal"
  | "none";

/**
 * Data classification levels
 */
export type DataClassification =
  | "public"
  | "internal"
  | "confidential"
  | "secret";

/**
 * Architecture/development statuses
 */
export type ArchitectureStatus =
  | "not_planned"
  | "planned"
  | "in_development"
  | "testing"
  | "deployed"
  | "verified";

/**
 * Support ticket statuses
 */
export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_customer"
  | "waiting_vendor"
  | "escalated"
  | "resolved"
  | "closed"
  | "reopened";

/**
 * Ticket priority levels
 */
export type TicketPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent"
  | "critical";

/**
 * Law enforcement request status (government data requests)
 */
export type LawEnforcementRequestStatus =
  | "received"
  | "under_review"
  | "approved"
  | "rejected"
  | "fulfilled"
  | "appealed";

/**
 * Escalation severity levels (reseller/partner escalations)
 */
export type EscalationSeverity =
  | "p1_critical"
  | "p2_high"
  | "p3_normal";

/**
 * Escalation status (reseller/partner escalations)
 */
export type EscalationStatus =
  | "submitted"
  | "in_review"
  | "investigating"
  | "resolved"
  | "rejected"
  | "closed";

/**
 * Workflow instance execution status
 */
export type WorkflowInstanceStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "failed"
  | "cancelled";

/**
 * Invoice/billing status
 */
export type InvoiceStatus =
  | "draft"
  | "pending"
  | "partially_paid"
  | "paid"
  | "overdue"
  | "cancelled";

/**
 * Regulatory document type
 */
export type RegulatoryDocumentType =
  | "position_paper"
  | "legal_analysis"
  | "risk_assessment"
  | "audit_response";

/**
 * Document review/submission status
 */
export type DocumentReviewStatus =
  | "draft"
  | "under_review"
  | "approved"
  | "submitted";

/**
 * Control implementation status (controls library)
 */
export type ControlImplementationStatus =
  | "implemented"
  | "partial"
  | "not-started"
  | "not-applicable";

/**
 * Generic risk level
 */
export type RiskLevel =
  | "high"
  | "medium"
  | "low";

/**
 * Control/task priority level
 */
export type ControlPriority =
  | "critical"
  | "high"
  | "medium"
  | "low";

/**
 * Support ticket status (reseller/helpdesk)
 */
export type SupportTicketStatus =
  | "open"
  | "in_progress"
  | "waiting_customer"
  | "waiting_vendor"
  | "escalated"
  | "resolved"
  | "closed"
  | "reopened";

/**
 * Support ticket priority level
 */
export type SupportTicketPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent"
  | "critical";

/**
 * Compliance process run status
 */
export type ProcessRunStatus =
  | "completed"
  | "in_progress"
  | "failed"
  | "cancelled";

/**
 * Task completion status with skip option (playbooks, onboarding)
 */
export type TaskCompletionStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "skipped";

/**
 * Document signature status (legal documents, contracts)
 */
export type DocumentSignatureStatus =
  | "signed"
  | "pending"
  | "not_applicable";

/**
 * Audit readiness status (dashboard categories)
 */
export type ReadinessStatus =
  | "good"
  | "warning"
  | "critical";

/**
 * Application review status (partner applications, vendor reviews)
 */
export type ApplicationReviewStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected";

/**
 * Program item priority (comprehensive programs, roadmap items)
 */
export type ProgramPriority =
  | "critical"
  | "high"
  | "medium";

/**
 * Badge variant mapping for shadcn/ui Badge component
 */
export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning";

/**
 * Map status to badge variant for consistent UI representation
 */
export function getCompletionBadgeVariant(status: CompletionStatus): BadgeVariant {
  switch (status) {
    case "verified":
      return "success";
    case "completed":
      return "success";
    case "in_progress":
      return "default";
    case "blocked":
      return "destructive";
    case "cancelled":
      return "secondary";
    case "not_started":
    default:
      return "outline";
  }
}

export function getApprovalBadgeVariant(status: ApprovalStatus): BadgeVariant {
  switch (status) {
    case "approved":
      return "success";
    case "pending_review":
      return "warning";
    case "rejected":
      return "destructive";
    case "draft":
      return "secondary";
    case "archived":
    default:
      return "outline";
  }
}

export function getHealthBadgeVariant(status: HealthStatus): BadgeVariant {
  switch (status) {
    case "healthy":
      return "success";
    case "warning":
      return "warning";
    case "critical":
      return "destructive";
    case "unknown":
    default:
      return "outline";
  }
}

export function getSeverityBadgeVariant(severity: SeverityLevel): BadgeVariant {
  switch (severity) {
    case "critical":
      return "destructive";
    case "high":
      return "destructive";
    case "medium":
      return "warning";
    case "low":
      return "secondary";
    case "informational":
    default:
      return "outline";
  }
}

export function getComplianceBadgeVariant(status: ComplianceStatus): BadgeVariant {
  switch (status) {
    case "compliant":
      return "success";
    case "partial":
      return "warning";
    case "non_compliant":
      return "destructive";
    case "not_assessed":
    default:
      return "outline";
  }
}

export function getAuditBadgeVariant(status: AuditStatus): BadgeVariant {
  switch (status) {
    case "ready":
    case "passed":
      return "success";
    case "needs_work":
    case "in_progress":
      return "warning";
    case "critical_gaps":
    case "failed":
      return "destructive";
    default:
      return "outline";
  }
}

export function getFindingBadgeVariant(status: FindingStatus): BadgeVariant {
  switch (status) {
    case "verified_closed":
      return "success";
    case "remediation_complete":
      return "success";
    case "in_remediation":
      return "default";
    case "remediation_planned":
      return "default";
    case "verification_pending":
      return "warning";
    case "acknowledged":
      return "secondary";
    case "risk_accepted":
      return "secondary";
    case "deferred":
      return "secondary";
    case "identified":
    default:
      return "outline";
  }
}

export function getEvidenceBadgeVariant(status: EvidenceStatus): BadgeVariant {
  switch (status) {
    case "current":
      return "success";
    case "expiring_soon":
      return "warning";
    case "expired":
      return "destructive";
    case "pending_review":
      return "secondary";
    case "archived":
    default:
      return "outline";
  }
}

export function getVendorRiskBadgeVariant(risk: VendorRiskLevel): BadgeVariant {
  switch (risk) {
    case "critical":
    case "high":
      return "destructive";
    case "medium":
      return "warning";
    case "low":
      return "secondary";
    case "minimal":
      return "success";
    default:
      return "outline";
  }
}

export function getVendorStatusBadgeVariant(status: VendorStatus): BadgeVariant {
  switch (status) {
    case "active":
      return "success";
    case "pending":
    case "under_review":
      return "warning";
    case "suspended":
    case "terminated":
      return "destructive";
    default:
      return "outline";
  }
}

export function getIncidentBadgeVariant(status: IncidentStatus): BadgeVariant {
  switch (status) {
    case "resolved":
    case "closed":
      return "success";
    case "contained":
      return "warning";
    case "investigating":
      return "default";
    case "new":
      return "destructive";
    default:
      return "outline";
  }
}

export function getDpaBadgeVariant(status: DpaStatus): BadgeVariant {
  switch (status) {
    case "signed":
      return "success";
    case "sent":
      return "default";
    case "draft":
      return "warning";
    case "expired":
      return "destructive";
    case "not_started":
    case "terminated":
    default:
      return "secondary";
  }
}

export function getConsentBadgeVariant(status: ConsentStatus): BadgeVariant {
  switch (status) {
    case "granted":
      return "success";
    case "pending":
      return "default";
    case "withdrawn":
      return "warning";
    case "denied":
    case "expired":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getImplementationBadgeVariant(status: ImplementationStatus): BadgeVariant {
  switch (status) {
    case "verified":
      return "success";
    case "implemented":
      return "success";
    case "in_progress":
      return "warning";
    case "not_implemented":
      return "secondary";
    case "not_applicable":
    default:
      return "outline";
  }
}

export function getEvidenceReviewBadgeVariant(status: EvidenceReviewStatus): BadgeVariant {
  switch (status) {
    case "verified":
      return "success";
    case "pending":
      return "warning";
    case "expired":
    case "rejected":
      return "destructive";
    default:
      return "outline";
  }
}

export function getControlEffectivenessBadgeVariant(effectiveness: ControlEffectiveness): BadgeVariant {
  switch (effectiveness) {
    case "effective":
      return "success";
    case "partially_effective":
      return "warning";
    case "ineffective":
      return "destructive";
    case "not_tested":
    default:
      return "secondary";
  }
}

export function getCoverageLevelBadgeVariant(level: CoverageLevel): BadgeVariant {
  switch (level) {
    case "full":
      return "success";
    case "partial":
      return "warning";
    case "minimal":
      return "destructive";
    case "none":
    default:
      return "secondary";
  }
}

export function getDataClassificationBadgeVariant(classification: DataClassification): BadgeVariant {
  switch (classification) {
    case "public":
      return "success";
    case "internal":
      return "default";
    case "confidential":
      return "warning";
    case "secret":
      return "destructive";
    default:
      return "outline";
  }
}

export function getArchitectureBadgeVariant(status: ArchitectureStatus): BadgeVariant {
  switch (status) {
    case "verified":
      return "success";
    case "deployed":
      return "success";
    case "testing":
      return "default";
    case "in_development":
      return "warning";
    case "planned":
      return "secondary";
    case "not_planned":
    default:
      return "outline";
  }
}

export function getTicketBadgeVariant(status: TicketStatus): BadgeVariant {
  switch (status) {
    case "resolved":
    case "closed":
      return "success";
    case "in_progress":
      return "default";
    case "escalated":
      return "destructive";
    case "waiting_customer":
    case "waiting_vendor":
      return "warning";
    case "reopened":
      return "warning";
    case "open":
    default:
      return "outline";
  }
}

export function getTicketPriorityBadgeVariant(priority: TicketPriority): BadgeVariant {
  switch (priority) {
    case "critical":
      return "destructive";
    case "urgent":
      return "destructive";
    case "high":
      return "warning";
    case "medium":
      return "default";
    case "low":
    default:
      return "secondary";
  }
}

export function getLawEnforcementRequestBadgeVariant(status: LawEnforcementRequestStatus): BadgeVariant {
  switch (status) {
    case "received":
      return "default";
    case "under_review":
      return "warning";
    case "approved":
      return "success";
    case "rejected":
      return "destructive";
    case "fulfilled":
      return "secondary";
    case "appealed":
      return "warning";
    default:
      return "secondary";
  }
}

export function getEscalationSeverityBadgeVariant(severity: EscalationSeverity): BadgeVariant {
  switch (severity) {
    case "p1_critical":
      return "destructive";
    case "p2_high":
      return "warning";
    case "p3_normal":
      return "default";
    default:
      return "secondary";
  }
}

export function getEscalationBadgeVariant(status: EscalationStatus): BadgeVariant {
  switch (status) {
    case "submitted":
      return "default";
    case "in_review":
      return "warning";
    case "investigating":
      return "secondary";
    case "resolved":
      return "success";
    case "rejected":
      return "destructive";
    case "closed":
      return "outline";
    default:
      return "secondary";
  }
}

export function getWorkflowInstanceBadgeVariant(status: WorkflowInstanceStatus): BadgeVariant {
  switch (status) {
    case "pending":
      return "warning";
    case "in_progress":
      return "default";
    case "completed":
      return "success";
    case "failed":
      return "destructive";
    case "cancelled":
      return "secondary";
    default:
      return "secondary";
  }
}

export function getInvoiceBadgeVariant(status: InvoiceStatus): BadgeVariant {
  switch (status) {
    case "draft":
      return "secondary";
    case "pending":
      return "secondary";
    case "partially_paid":
      return "outline";
    case "paid":
      return "default";
    case "overdue":
      return "destructive";
    case "cancelled":
      return "secondary";
    default:
      return "secondary";
  }
}

export function getRegulatoryDocumentTypeBadgeVariant(type: RegulatoryDocumentType): BadgeVariant {
  switch (type) {
    case "position_paper":
      return "default";
    case "legal_analysis":
      return "secondary";
    case "risk_assessment":
      return "warning";
    case "audit_response":
      return "success";
    default:
      return "secondary";
  }
}

export function getDocumentReviewBadgeVariant(status: DocumentReviewStatus): BadgeVariant {
  switch (status) {
    case "draft":
      return "outline";
    case "under_review":
      return "warning";
    case "approved":
      return "success";
    case "submitted":
      return "default";
    default:
      return "secondary";
  }
}

export function getControlImplementationBadgeVariant(status: ControlImplementationStatus): BadgeVariant {
  switch (status) {
    case "implemented":
      return "success";
    case "partial":
      return "warning";
    case "not-started":
      return "destructive";
    case "not-applicable":
      return "outline";
    default:
      return "secondary";
  }
}

export function getRiskLevelBadgeVariant(risk: RiskLevel): BadgeVariant {
  switch (risk) {
    case "high":
      return "destructive";
    case "medium":
      return "warning";
    case "low":
      return "success";
    default:
      return "secondary";
  }
}

export function getControlPriorityBadgeVariant(priority: ControlPriority): BadgeVariant {
  switch (priority) {
    case "critical":
      return "destructive";
    case "high":
      return "warning";
    case "medium":
      return "default";
    case "low":
      return "outline";
    default:
      return "secondary";
  }
}

export function getSupportTicketStatusBadgeVariant(status: SupportTicketStatus): BadgeVariant {
  switch (status) {
    case "open":
      return "default";
    case "in_progress":
      return "default";
    case "waiting_customer":
      return "warning";
    case "waiting_vendor":
      return "warning";
    case "escalated":
      return "destructive";
    case "resolved":
      return "success";
    case "closed":
      return "outline";
    case "reopened":
      return "warning";
    default:
      return "secondary";
  }
}

export function getSupportTicketPriorityBadgeVariant(priority: SupportTicketPriority): BadgeVariant {
  switch (priority) {
    case "low":
      return "outline";
    case "medium":
      return "default";
    case "high":
      return "warning";
    case "urgent":
      return "warning";
    case "critical":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getProcessRunStatusBadgeVariant(status: ProcessRunStatus): BadgeVariant {
  switch (status) {
    case "completed":
      return "success";
    case "in_progress":
      return "default";
    case "failed":
      return "destructive";
    case "cancelled":
      return "outline";
    default:
      return "secondary";
  }
}

export function getTaskCompletionBadgeVariant(status: TaskCompletionStatus): BadgeVariant {
  switch (status) {
    case "completed":
      return "success";
    case "in_progress":
      return "default";
    case "not_started":
      return "outline";
    case "skipped":
      return "secondary";
    default:
      return "secondary";
  }
}

export function getDocumentSignatureBadgeVariant(status: DocumentSignatureStatus): BadgeVariant {
  switch (status) {
    case "signed":
      return "success";
    case "pending":
      return "warning";
    case "not_applicable":
      return "outline";
    default:
      return "secondary";
  }
}

export function getReadinessBadgeVariant(status: ReadinessStatus): BadgeVariant {
  switch (status) {
    case "good":
      return "success";
    case "warning":
      return "warning";
    case "critical":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getApplicationReviewBadgeVariant(status: ApplicationReviewStatus): BadgeVariant {
  switch (status) {
    case "pending":
      return "warning";
    case "under_review":
      return "default";
    case "approved":
      return "success";
    case "rejected":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getProgramPriorityBadgeVariant(priority: ProgramPriority): BadgeVariant {
  switch (priority) {
    case "critical":
      return "destructive";
    case "high":
      return "warning";
    case "medium":
      return "secondary";
    default:
      return "secondary";
  }
}

/**
 * Get human-readable label for status
 */
export function getCompletionLabel(status: CompletionStatus): string {
  switch (status) {
    case "not_started":
      return "Not Started";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "verified":
      return "Verified";
    case "blocked":
      return "Blocked";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function getApprovalLabel(status: ApprovalStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "pending_review":
      return "Pending Review";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    case "archived":
      return "Archived";
    default:
      return status;
  }
}

export function getHealthLabel(status: HealthStatus): string {
  switch (status) {
    case "healthy":
      return "Healthy";
    case "warning":
      return "Warning";
    case "critical":
      return "Critical";
    case "unknown":
      return "Unknown";
    default:
      return status;
  }
}

export function getSeverityLabel(severity: SeverityLevel): string {
  switch (severity) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "medium":
      return "Medium";
    case "low":
      return "Low";
    case "informational":
      return "Informational";
    default:
      return severity;
  }
}

export function getComplianceLabel(status: ComplianceStatus): string {
  switch (status) {
    case "compliant":
      return "Compliant";
    case "partial":
      return "Partially Compliant";
    case "non_compliant":
      return "Non-Compliant";
    case "not_assessed":
      return "Not Assessed";
    default:
      return status;
  }
}

export function getAuditLabel(status: AuditStatus): string {
  switch (status) {
    case "ready":
      return "Ready";
    case "needs_work":
      return "Needs Work";
    case "critical_gaps":
      return "Critical Gaps";
    case "in_progress":
      return "In Progress";
    case "passed":
      return "Passed";
    case "failed":
      return "Failed";
    default:
      return status;
  }
}

export function getFindingLabel(status: FindingStatus): string {
  switch (status) {
    case "identified":
      return "Identified";
    case "acknowledged":
      return "Acknowledged";
    case "remediation_planned":
      return "Remediation Planned";
    case "in_remediation":
      return "In Remediation";
    case "remediation_complete":
      return "Remediation Complete";
    case "verification_pending":
      return "Verification Pending";
    case "verified_closed":
      return "Verified Closed";
    case "risk_accepted":
      return "Risk Accepted";
    case "deferred":
      return "Deferred";
    default:
      return status;
  }
}

export function getEvidenceLabel(status: EvidenceStatus): string {
  switch (status) {
    case "current":
      return "Current";
    case "expiring_soon":
      return "Expiring Soon";
    case "expired":
      return "Expired";
    case "pending_review":
      return "Pending Review";
    case "archived":
      return "Archived";
    default:
      return status;
  }
}

export function getVendorRiskLabel(risk: VendorRiskLevel): string {
  switch (risk) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "medium":
      return "Medium";
    case "low":
      return "Low";
    case "minimal":
      return "Minimal";
    default:
      return risk;
  }
}

export function getVendorStatusLabel(status: VendorStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "pending":
      return "Pending";
    case "suspended":
      return "Suspended";
    case "terminated":
      return "Terminated";
    case "under_review":
      return "Under Review";
    default:
      return status;
  }
}

export function getIncidentLabel(status: IncidentStatus): string {
  switch (status) {
    case "new":
      return "New";
    case "investigating":
      return "Investigating";
    case "contained":
      return "Contained";
    case "resolved":
      return "Resolved";
    case "closed":
      return "Closed";
    default:
      return status;
  }
}

export function getDpaLabel(status: DpaStatus): string {
  switch (status) {
    case "not_started":
      return "Not Started";
    case "draft":
      return "Draft";
    case "sent":
      return "Sent";
    case "signed":
      return "Signed";
    case "expired":
      return "Expired";
    case "terminated":
      return "Terminated";
    default:
      return status;
  }
}

export function getConsentLabel(status: ConsentStatus): string {
  switch (status) {
    case "granted":
      return "Granted";
    case "denied":
      return "Denied";
    case "withdrawn":
      return "Withdrawn";
    case "expired":
      return "Expired";
    case "pending":
      return "Pending";
    default:
      return status;
  }
}

export function getImplementationLabel(status: ImplementationStatus): string {
  switch (status) {
    case "not_implemented":
      return "Not Implemented";
    case "in_progress":
      return "In Progress";
    case "implemented":
      return "Implemented";
    case "verified":
      return "Verified";
    case "not_applicable":
      return "Not Applicable";
    default:
      return status;
  }
}

export function getEvidenceReviewLabel(status: EvidenceReviewStatus): string {
  switch (status) {
    case "pending":
      return "Pending Review";
    case "verified":
      return "Verified";
    case "expired":
      return "Expired";
    case "rejected":
      return "Rejected";
    default:
      return status;
  }
}

export function getControlEffectivenessLabel(effectiveness: ControlEffectiveness): string {
  switch (effectiveness) {
    case "effective":
      return "Effective";
    case "partially_effective":
      return "Partially Effective";
    case "ineffective":
      return "Ineffective";
    case "not_tested":
      return "Not Tested";
    default:
      return effectiveness;
  }
}

export function getCoverageLevelLabel(level: CoverageLevel): string {
  switch (level) {
    case "full":
      return "Full";
    case "partial":
      return "Partial";
    case "minimal":
      return "Minimal";
    case "none":
      return "None";
    default:
      return level;
  }
}

export function getDataClassificationLabel(classification: DataClassification): string {
  switch (classification) {
    case "public":
      return "Public";
    case "internal":
      return "Internal";
    case "confidential":
      return "Confidential";
    case "secret":
      return "Secret";
    default:
      return classification;
  }
}

export function getArchitectureLabel(status: ArchitectureStatus): string {
  switch (status) {
    case "not_planned":
      return "Not Planned";
    case "planned":
      return "Planned";
    case "in_development":
      return "In Development";
    case "testing":
      return "Testing";
    case "deployed":
      return "Deployed";
    case "verified":
      return "Verified";
    default:
      return status;
  }
}

export function getTicketLabel(status: TicketStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "in_progress":
      return "In Progress";
    case "waiting_customer":
      return "Pending Response";
    case "waiting_vendor":
      return "Pending Vendor";
    case "escalated":
      return "Escalated";
    case "resolved":
      return "Resolved";
    case "closed":
      return "Closed";
    case "reopened":
      return "Reopened";
    default:
      return status;
  }
}

export function getTicketPriorityLabel(priority: TicketPriority): string {
  switch (priority) {
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
    case "urgent":
      return "Urgent";
    case "critical":
      return "Critical";
    default:
      return priority;
  }
}

export function getLawEnforcementRequestLabel(status: LawEnforcementRequestStatus): string {
  switch (status) {
    case "received":
      return "Received";
    case "under_review":
      return "Under Review";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    case "fulfilled":
      return "Fulfilled";
    case "appealed":
      return "Appealed";
    default:
      return status;
  }
}

export function getEscalationSeverityLabel(severity: EscalationSeverity): string {
  switch (severity) {
    case "p1_critical":
      return "P1 - Critical";
    case "p2_high":
      return "P2 - High";
    case "p3_normal":
      return "P3 - Normal";
    default:
      return severity;
  }
}

export function getEscalationLabel(status: EscalationStatus): string {
  switch (status) {
    case "submitted":
      return "Submitted";
    case "in_review":
      return "In Review";
    case "investigating":
      return "Investigating";
    case "resolved":
      return "Resolved";
    case "rejected":
      return "Rejected";
    case "closed":
      return "Closed";
    default:
      return status;
  }
}

export function getWorkflowInstanceLabel(status: WorkflowInstanceStatus): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function getInvoiceLabel(status: InvoiceStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "pending":
      return "Pending";
    case "partially_paid":
      return "Partially Paid";
    case "paid":
      return "Paid";
    case "overdue":
      return "Overdue";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function getRegulatoryDocumentTypeLabel(type: RegulatoryDocumentType): string {
  switch (type) {
    case "position_paper":
      return "Position Paper";
    case "legal_analysis":
      return "Legal Analysis";
    case "risk_assessment":
      return "Risk Assessment";
    case "audit_response":
      return "Audit Response";
    default:
      return type;
  }
}

export function getDocumentReviewLabel(status: DocumentReviewStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "under_review":
      return "Under Review";
    case "approved":
      return "Approved";
    case "submitted":
      return "Submitted";
    default:
      return status;
  }
}

export function getControlImplementationLabel(status: ControlImplementationStatus): string {
  switch (status) {
    case "implemented":
      return "Implemented";
    case "partial":
      return "Partial";
    case "not-started":
      return "Not Started";
    case "not-applicable":
      return "N/A";
    default:
      return status;
  }
}

export function getRiskLevelLabel(risk: RiskLevel): string {
  switch (risk) {
    case "high":
      return "High Risk";
    case "medium":
      return "Medium Risk";
    case "low":
      return "Low Risk";
    default:
      return risk;
  }
}

export function getChangeTypeLabel(changeType: string): string {
  switch (changeType) {
    case "created":
      return "Created";
    case "updated":
      return "Updated";
    case "deleted":
      return "Deleted";
    default:
      return changeType;
  }
}

export function getControlPriorityLabel(priority: ControlPriority): string {
  switch (priority) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "medium":
      return "Medium";
    case "low":
      return "Low";
    default:
      return priority;
  }
}

export function getSupportTicketStatusLabel(status: SupportTicketStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "in_progress":
      return "In Progress";
    case "waiting_customer":
      return "Pending Response";
    case "waiting_vendor":
      return "Pending Vendor";
    case "escalated":
      return "Escalated";
    case "resolved":
      return "Resolved";
    case "closed":
      return "Closed";
    case "reopened":
      return "Reopened";
    default:
      return status;
  }
}

export function getSupportTicketPriorityLabel(priority: SupportTicketPriority): string {
  switch (priority) {
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
    case "urgent":
      return "Urgent";
    case "critical":
      return "Critical";
    default:
      return priority;
  }
}

export function getProcessRunStatusLabel(status: ProcessRunStatus): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "in_progress":
      return "In Progress";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function getTaskCompletionLabel(status: TaskCompletionStatus): string {
  switch (status) {
    case "not_started":
      return "Not Started";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "skipped":
      return "Skipped";
    default:
      return status;
  }
}

export function getDocumentSignatureLabel(status: DocumentSignatureStatus): string {
  switch (status) {
    case "signed":
      return "Signed";
    case "pending":
      return "Pending Signature";
    case "not_applicable":
      return "Not Applicable";
    default:
      return status;
  }
}

export function getReadinessLabel(status: ReadinessStatus): string {
  switch (status) {
    case "good":
      return "Good";
    case "warning":
      return "Needs Attention";
    case "critical":
      return "Critical";
    default:
      return status;
  }
}

export function getApplicationReviewLabel(status: ApplicationReviewStatus): string {
  switch (status) {
    case "pending":
      return "Pending Review";
    case "under_review":
      return "Under Review";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    default:
      return status;
  }
}

export function getProgramPriorityLabel(priority: ProgramPriority): string {
  switch (priority) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "medium":
      return "Medium";
    default:
      return priority;
  }
}
