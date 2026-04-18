export type WorkItemPortal = "customer" | "partner" | "admin";

export type WorkItemPriority = "critical" | "high" | "medium" | "low";

export type WorkItemSource =
  | "incident"
  | "dsar"
  | "evidence_review"
  | "vendor_review"
  | "breach_notification"
  | "remediation_task"
  | "mdf_request"
  | "partner_application"
  | "demo_request"
  | "commission_approval"
  | "regulatory_impact"
  | "deadline";

export interface WorkItem {
  id: string;
  source: WorkItemSource;
  portal: WorkItemPortal;
  title: string;
  description?: string;
  priority: WorkItemPriority;
  href: string;
  badge?: string;
  meta?: string;
  dueAt?: string;
  ownerName?: string;
  createdAt?: string;
}

export interface WorkItemsResponse {
  items: WorkItem[];
  counts: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  generatedAt: string;
}
