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
  | "training_overdue"
  | "access_request"
  | "mdf_request"
  | "partner_application"
  | "demo_request"
  | "commission_approval"
  | "regulatory_impact"
  | "deadline";

export type WorkItemAction = "complete" | "snooze" | "assign";

/**
 * Pre-staged action descriptor for a WorkItem. The `payload` is consumed by
 * the destination route (via query string or stored under
 * `?workItemId=`) so the user lands directly in the action context — e.g.,
 * "Resolve incident" opens the resolve dialog pre-filled, not the index page.
 */
export interface WorkItemActionDescriptor {
  kind: "complete" | "open" | "review" | "approve";
  label: string;
  href: string;
  payload?: Record<string, string | number | boolean>;
}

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
  ownerUserId?: string;       // canonical owner of the source record (for "mine")
  assignedTo?: string;
  actions?: {
    primary: WorkItemActionDescriptor;
    secondary?: WorkItemActionDescriptor[];
  };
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
