/**
 * Halogate Command Palette Action Registry
 *
 * Single source of truth for actions exposed via ⌘K. Each action declares
 * portal/role visibility, keywords for fuzzy match, and an execution mode
 * (navigate, invoke endpoint, or refer to a Griot action).
 *
 * The registry is intentionally framework-agnostic: client maps `iconName` to
 * a Lucide icon and audits invocations through /api/audit/command-action.
 */

export type CommandPortal = "admin" | "partner" | "customer";

/**
 * Coarse role buckets aligned with use-auth helpers
 * (isPlatformStaff, isCustomerUser, isReseller).
 */
export type CommandRoleScope = "platform-staff" | "customer" | "reseller";

export type CommandActionKind = "create" | "execute" | "review" | "navigate";

export interface CommandActionInvoke {
  method: "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  body?: Record<string, unknown>;
}

export interface CommandActionDef {
  id: string;
  label: string;
  description?: string;
  keywords: string[];
  /** Empty array = visible in every portal. */
  portals: CommandPortal[];
  /** Empty/undefined = visible to every role allowed by `portals`. */
  roles?: CommandRoleScope[];
  /** Lucide icon name (PascalCase). Resolved client-side. */
  iconName: string;
  kind: CommandActionKind;
  /** Optional navigation target (relative URL). */
  navigateTo?: string;
  /** Optional API call to perform inline. */
  invoke?: CommandActionInvoke;
  /** Optional client-side intent broadcast via window event. */
  emitEvent?: { name: string; detail?: Record<string, unknown> };
  /** Optional toast displayed on successful execution. */
  successMessage?: string;
  /** Optional Griot action id to deep-link with. */
  griotActionId?: string;
  /**
   * Optional list of TanStack Query cache prefixes to invalidate after a
   * successful invocation. Each entry is the leading element of a queryKey
   * array (e.g. "/api/policies"). Avoids the perf hit of a global cache wipe.
   */
  invalidateKeys?: string[];
}

export const COMMAND_ACTIONS: CommandActionDef[] = [
  // --- Customer portal: Create ---
  {
    id: "policy.create",
    label: "Create new policy",
    description: "Open the policy editor with a blank draft",
    keywords: ["create", "new", "policy", "add", "draft"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Plus",
    kind: "create",
    navigateTo: "/policies?action=create",
  },
  {
    id: "dsar.create",
    label: "New DSAR request",
    description: "Log a new data subject access request",
    keywords: ["new", "dsar", "subject", "access", "request"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Plus",
    kind: "create",
    navigateTo: "/dsar?action=create",
  },
  {
    id: "incident.report",
    label: "Report incident",
    description: "Open the incident intake form",
    keywords: ["incident", "breach", "security", "report"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "AlertTriangle",
    kind: "create",
    navigateTo: "/incident-hub?action=create",
  },
  {
    id: "vendor.add",
    label: "Add vendor",
    description: "Onboard a new third-party vendor",
    keywords: ["vendor", "supplier", "third party", "add"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Building2",
    kind: "create",
    navigateTo: "/vendor-management?action=create",
  },
  {
    id: "evidence.upload",
    label: "Upload evidence",
    description: "Submit evidence for a control",
    keywords: ["evidence", "upload", "proof", "attach"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Upload",
    kind: "create",
    navigateTo: "/evidence-hub?action=upload",
  },
  {
    id: "pia.run",
    label: "Run PIA",
    description: "Start a privacy impact assessment",
    keywords: ["pia", "privacy", "impact", "assessment"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Shield",
    kind: "create",
    navigateTo: "/pia?action=create",
  },
  {
    id: "report.generate",
    label: "Generate report",
    description: "Create a compliance export",
    keywords: ["report", "export", "pdf", "generate"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "FileText",
    kind: "create",
    navigateTo: "/reporting?action=create",
  },
  {
    id: "training.start",
    label: "Start training",
    description: "Browse training modules",
    keywords: ["training", "learn", "course", "module"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "GraduationCap",
    kind: "navigate",
    navigateTo: "/training",
  },

  // --- Customer portal: Execute ---
  {
    id: "compliance.scan",
    label: "Run compliance scan",
    description: "Re-run the maturity assessment scan",
    keywords: ["scan", "compliance", "maturity", "assess", "run"],
    portals: ["customer"],
    roles: ["customer", "platform-staff"],
    iconName: "Play",
    kind: "execute",
    navigateTo: "/maturity-assessment?action=run",
  },
  {
    id: "notifications.mark_all_read",
    label: "Mark all notifications read",
    description: "Clear your unread notification badge",
    keywords: ["notifications", "mark", "read", "clear", "inbox"],
    portals: ["customer", "admin", "partner"],
    iconName: "Bell",
    kind: "execute",
    invoke: { method: "POST", path: "/api/notifications/mark-all-read" },
    successMessage: "All notifications marked as read",
  },

  // --- Admin portal ---
  {
    id: "admin.client.onboard",
    label: "Onboard new client",
    description: "Start the client onboarding flow",
    keywords: ["onboard", "client", "customer", "new"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "UserPlus",
    kind: "create",
    navigateTo: "/halogate-admin/onboarding?action=create",
  },
  {
    id: "admin.pulse.view",
    label: "View morning pulse",
    description: "Daily operations digest",
    keywords: ["pulse", "morning", "health", "digest"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "HeartPulse",
    kind: "review",
    navigateTo: "/halogate-admin/pulse",
  },
  {
    id: "admin.kms.manage",
    label: "Manage KMS keys",
    description: "Open the key management console",
    keywords: ["kms", "keys", "encryption", "rotate", "crypto"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "Key",
    kind: "navigate",
    navigateTo: "/halogate-admin/kms",
  },
  {
    id: "admin.escalations.review",
    label: "Review escalations",
    description: "Open urgent customer escalations",
    keywords: ["escalation", "urgent", "support", "tickets"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "AlertTriangle",
    kind: "review",
    navigateTo: "/halogate-admin/escalations",
  },
  {
    id: "admin.partner.analytics",
    label: "Partner analytics",
    description: "View partner performance metrics",
    keywords: ["partner", "analytics", "metrics", "performance"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "BarChart3",
    kind: "review",
    navigateTo: "/halogate-admin/partner-analytics",
  },
  {
    id: "admin.commissions.view",
    label: "View commissions",
    description: "Partner commission ledger",
    keywords: ["commissions", "payments", "revenue", "ledger"],
    portals: ["admin"],
    roles: ["platform-staff"],
    iconName: "DollarSign",
    kind: "review",
    navigateTo: "/halogate-admin/commissions",
  },

  // --- Partner portal ---
  {
    id: "partner.deal.register",
    label: "Register new deal",
    description: "Submit a new opportunity",
    keywords: ["deal", "opportunity", "register", "pipeline"],
    portals: ["partner"],
    roles: ["reseller", "platform-staff"],
    iconName: "Handshake",
    kind: "create",
    navigateTo: "/partners/deals?action=create",
  },
  {
    id: "partner.client.onboard",
    label: "Onboard partner client",
    description: "Begin client onboarding",
    keywords: ["onboard", "client", "new", "setup"],
    portals: ["partner"],
    roles: ["reseller", "platform-staff"],
    iconName: "UserPlus",
    kind: "create",
    navigateTo: "/partners/onboarding?action=create",
  },
  {
    id: "partner.client.health",
    label: "View client health",
    description: "Health snapshot across your book",
    keywords: ["client", "health", "monitor"],
    portals: ["partner"],
    roles: ["reseller", "platform-staff"],
    iconName: "HeartPulse",
    kind: "review",
    navigateTo: "/partners/client-health",
  },
  {
    id: "partner.mdf.request",
    label: "Request MDF",
    description: "Submit a marketing development fund claim",
    keywords: ["mdf", "marketing", "funds", "claim"],
    portals: ["partner"],
    roles: ["reseller", "platform-staff"],
    iconName: "DollarSign",
    kind: "create",
    navigateTo: "/partners/mdf?action=create",
  },
  {
    id: "partner.commissions.view",
    label: "View commissions",
    description: "Your earnings and payouts",
    keywords: ["commissions", "earnings", "payout"],
    portals: ["partner"],
    roles: ["reseller", "platform-staff"],
    iconName: "DollarSign",
    kind: "review",
    navigateTo: "/partners/commissions",
  },
];

export type CommandRecordType =
  | "policy"
  | "dsar"
  | "vendor"
  | "incident"
  | "control";

export interface CommandRecord {
  id: string;
  type: CommandRecordType;
  title: string;
  subtitle?: string;
  url: string;
  status?: string;
  /**
   * Owning tenant for cross-tenant searches. Populated by the server when the
   * caller can see records from more than one tenant (platform staff,
   * resellers). Kept separate from `subtitle` so the client can render a
   * dedicated tenant chip / group results by customer instead of jamming
   * everything into one line.
   */
  tenantId?: string;
  tenantName?: string;
}

export function isActionVisible(
  action: CommandActionDef,
  portal: CommandPortal,
  role: CommandRoleScope | null,
): boolean {
  if (action.portals.length > 0 && !action.portals.includes(portal)) {
    return false;
  }
  if (action.roles && action.roles.length > 0) {
    // Platform staff can use any role-restricted action.
    if (role === "platform-staff") return true;
    if (!role) return false;
    return action.roles.includes(role);
  }
  return true;
}

export function searchCommandActions(
  query: string,
  portal: CommandPortal,
  role: CommandRoleScope | null,
  limit = 8,
): CommandActionDef[] {
  const visible = COMMAND_ACTIONS.filter((a) => isActionVisible(a, portal, role));
  if (!query.trim()) return visible.slice(0, limit);
  const q = query.trim().toLowerCase();
  return visible
    .filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.includes(q)),
    )
    .slice(0, limit);
}

export function getCommandAction(id: string): CommandActionDef | undefined {
  return COMMAND_ACTIONS.find((a) => a.id === id);
}
