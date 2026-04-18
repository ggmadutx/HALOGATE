export type WorkItemPortal = "customer" | "partner" | "admin";

export type WorkItemPriority = "critical" | "high" | "medium" | "low";

export type WorkItemUrgencyBand = "overdue" | "today" | "thisWeek" | "later";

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

export type WorkItemAction = "complete" | "snooze" | "assign";

export interface WorkItem {
  id: string;                 // composite: `${source}-${sourceId}`
  source: WorkItemSource;
  sourceId: string;           // raw record id for action dispatch
  portal: WorkItemPortal;
  title: string;
  description?: string;
  priority: WorkItemPriority;
  urgencyBand: WorkItemUrgencyBand;
  href: string;
  badge?: string;
  meta?: string;
  dueAt?: string;
  ownerName?: string;
  assignedTo?: string;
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
    overdue: number;
    today: number;
    thisWeek: number;
    later: number;
  };
  generatedAt: string;
}

export interface WorkItemActionRequest {
  action: WorkItemAction;
  snoozeUntil?: string;       // ISO date for snooze
  assignTo?: string;          // user id for assign
}

export interface WorkItemBulkRequest {
  itemIds: string[];          // composite ids
  action: WorkItemAction;
  snoozeUntil?: string;
  assignTo?: string;
}

export interface WorkItemActionResult {
  itemId: string;
  ok: boolean;
  error?: string;
}
