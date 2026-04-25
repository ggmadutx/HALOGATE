import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CompletionStatus,
  ApprovalStatus,
  HealthStatus,
  SeverityLevel,
  ComplianceStatus,
  AuditStatus,
  FindingStatus,
  EvidenceStatus,
  VendorRiskLevel,
  VendorStatus,
  IncidentStatus,
  getCompletionBadgeVariant,
  getApprovalBadgeVariant,
  getHealthBadgeVariant,
  getSeverityBadgeVariant,
  getComplianceBadgeVariant,
  getAuditBadgeVariant,
  getFindingBadgeVariant,
  getEvidenceBadgeVariant,
  getVendorRiskBadgeVariant,
  getVendorStatusBadgeVariant,
  getIncidentBadgeVariant,
  getCompletionLabel,
  getApprovalLabel,
  getHealthLabel,
  getSeverityLabel,
  getComplianceLabel,
  getAuditLabel,
  getFindingLabel,
  getEvidenceLabel,
  getVendorRiskLabel,
  getVendorStatusLabel,
  getIncidentLabel,
} from "@/../../shared/status-enums";

// Legacy status types for backwards compatibility
type LegacyStatusType =
  | "pending"
  | "in_progress"
  | "completed"
  | "rejected"
  | "draft"
  | "published"
  | "archived"
  | "open"
  | "closed"
  | "under_review";

interface LegacyStatusBadgeProps {
  status: LegacyStatusType;
  className?: string;
}

const legacyStatusConfig: Record<
  LegacyStatusType,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
  }
> = {
  pending: { label: "Pending", variant: "secondary" },
  in_progress: { label: "In Progress", variant: "default" },
  completed: { label: "Completed", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
  draft: { label: "Draft", variant: "secondary" },
  published: { label: "Published", variant: "success" },
  archived: { label: "Archived", variant: "outline" },
  open: { label: "Open", variant: "destructive" },
  closed: { label: "Closed", variant: "success" },
  under_review: { label: "Under Review", variant: "warning" },
};

/**
 * Legacy StatusBadge component for backwards compatibility
 */
export function StatusBadge({ status, className }: LegacyStatusBadgeProps) {
  const config = legacyStatusConfig[status] || { label: status, variant: "secondary" as const };

  return (
    <Badge variant={config.variant} className={className} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
}

// New unified status badge props
interface UnifiedStatusBadgeProps {
  status:
    | CompletionStatus
    | ApprovalStatus
    | HealthStatus
    | SeverityLevel
    | ComplianceStatus
    | AuditStatus
    | FindingStatus
    | EvidenceStatus
    | VendorRiskLevel
    | VendorStatus
    | IncidentStatus;
  type:
    | "completion"
    | "approval"
    | "health"
    | "severity"
    | "compliance"
    | "audit"
    | "finding"
    | "evidence"
    | "vendor-risk"
    | "vendor-status"
    | "incident";
  className?: string;
}

/**
 * Unified StatusBadge component for consistent status representation across the app
 *
 * Usage:
 * <UnifiedStatusBadge status="completed" type="completion" />
 * <UnifiedStatusBadge status="critical" type="severity" />
 * <UnifiedStatusBadge status="approved" type="approval" />
 */
export function UnifiedStatusBadge({ status, type, className }: UnifiedStatusBadgeProps) {
  let variant: any;
  let label: string;

  switch (type) {
    case "completion":
      variant = getCompletionBadgeVariant(status as CompletionStatus);
      label = getCompletionLabel(status as CompletionStatus);
      break;
    case "approval":
      variant = getApprovalBadgeVariant(status as ApprovalStatus);
      label = getApprovalLabel(status as ApprovalStatus);
      break;
    case "health":
      variant = getHealthBadgeVariant(status as HealthStatus);
      label = getHealthLabel(status as HealthStatus);
      break;
    case "severity":
      variant = getSeverityBadgeVariant(status as SeverityLevel);
      label = getSeverityLabel(status as SeverityLevel);
      break;
    case "compliance":
      variant = getComplianceBadgeVariant(status as ComplianceStatus);
      label = getComplianceLabel(status as ComplianceStatus);
      break;
    case "audit":
      variant = getAuditBadgeVariant(status as AuditStatus);
      label = getAuditLabel(status as AuditStatus);
      break;
    case "finding":
      variant = getFindingBadgeVariant(status as FindingStatus);
      label = getFindingLabel(status as FindingStatus);
      break;
    case "evidence":
      variant = getEvidenceBadgeVariant(status as EvidenceStatus);
      label = getEvidenceLabel(status as EvidenceStatus);
      break;
    case "vendor-risk":
      variant = getVendorRiskBadgeVariant(status as VendorRiskLevel);
      label = getVendorRiskLabel(status as VendorRiskLevel);
      break;
    case "vendor-status":
      variant = getVendorStatusBadgeVariant(status as VendorStatus);
      label = getVendorStatusLabel(status as VendorStatus);
      break;
    case "incident":
      variant = getIncidentBadgeVariant(status as IncidentStatus);
      label = getIncidentLabel(status as IncidentStatus);
      break;
    default:
      variant = "outline";
      label = String(status);
  }

  return (
    <Badge variant={variant} className={cn(className)} data-testid={`badge-status-${status}`}>
      {label}
    </Badge>
  );
}

/**
 * Convenience components for common status types
 */
export function CompletionBadge({
  status,
  className,
}: {
  status: CompletionStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="completion" className={className} />;
}

export function ApprovalBadge({
  status,
  className,
}: {
  status: ApprovalStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="approval" className={className} />;
}

export function HealthBadge({ status, className }: { status: HealthStatus; className?: string }) {
  return <UnifiedStatusBadge status={status} type="health" className={className} />;
}

export function SeverityBadge({
  severity,
  className,
}: {
  severity: SeverityLevel;
  className?: string;
}) {
  return <UnifiedStatusBadge status={severity} type="severity" className={className} />;
}

export function ComplianceBadge({
  status,
  className,
}: {
  status: ComplianceStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="compliance" className={className} />;
}

export function AuditBadge({ status, className }: { status: AuditStatus; className?: string }) {
  return <UnifiedStatusBadge status={status} type="audit" className={className} />;
}

export function FindingBadge({ status, className }: { status: FindingStatus; className?: string }) {
  return <UnifiedStatusBadge status={status} type="finding" className={className} />;
}

export function EvidenceBadge({
  status,
  className,
}: {
  status: EvidenceStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="evidence" className={className} />;
}

export function VendorRiskBadge({
  risk,
  className,
}: {
  risk: VendorRiskLevel;
  className?: string;
}) {
  return <UnifiedStatusBadge status={risk} type="vendor-risk" className={className} />;
}

export function VendorStatusBadge({
  status,
  className,
}: {
  status: VendorStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="vendor-status" className={className} />;
}

export function IncidentBadge({
  status,
  className,
}: {
  status: IncidentStatus;
  className?: string;
}) {
  return <UnifiedStatusBadge status={status} type="incident" className={className} />;
}
