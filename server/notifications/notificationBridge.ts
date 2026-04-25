import crypto from "crypto";
import { logger } from "../logger";
import { PLATFORM_EVENTS, onPlatformEvent, type PlatformEventData } from "../events/events";

export type Jurisdiction = "US" | "EU" | "NG" | "ZA";

let notificationBridgeInitialized = false;

const notifications = new Map<
  string,
  Array<{
    id: string;
    orgId: string;
    type: "info" | "warning" | "error" | "success";
    title: string;
    message: string;
    link?: string;
    isRead: boolean;
    createdAt: string;
  }>
>();

export function getNotifications(orgId: string, limit = 50) {
  const orgNotifications = notifications.get(orgId) || [];
  return orgNotifications.slice(0, limit);
}

export function markNotificationRead(orgId: string, notificationId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  const notification = orgNotifications.find((n) => n.id === notificationId);
  if (notification) {
    notification.isRead = true;
  }
}

export function markAllNotificationsRead(orgId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  orgNotifications.forEach((n) => (n.isRead = true));
}

export function getUnreadCount(orgId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  return orgNotifications.filter((n) => !n.isRead).length;
}

interface NotificationInput {
  type: "info" | "warning" | "error" | "success";
  title: string;
  message: string;
  link?: string;
}

function addNotification(orgId: string, notification: NotificationInput) {
  if (!notifications.has(orgId)) {
    notifications.set(orgId, []);
  }
  const orgNotifications = notifications.get(orgId)!;

  const newNotification = {
    id: `notif-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    orgId,
    ...notification,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  orgNotifications.unshift(newNotification);

  if (orgNotifications.length > 100) {
    orgNotifications.pop();
  }

  // Per-notification info logging was the second-loudest log channel on
  // the system; switched to debug. The forensic ledger and activity feed
  // already record the underlying event with full context.
  logger.debug(`[NotificationBridge] Created notification for org ${orgId}: ${notification.title}`);
  return newNotification;
}

const eventNotificationMap: Record<
  string,
  (event: PlatformEventData) => {
    type: "info" | "warning" | "error" | "success";
    title: string;
    message: string;
    link?: string;
  }
> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: () => ({
    type: "info",
    title: "New DSAR Request",
    message: `A new data subject access request has been submitted.`,
    link: "/dsar",
  }),
  [PLATFORM_EVENTS.DSAR_COMPLETED]: () => ({
    type: "success",
    title: "DSAR Completed",
    message: `A DSAR request has been successfully completed.`,
    link: "/dsar",
  }),
  [PLATFORM_EVENTS.DSAR_OVERDUE]: () => ({
    type: "error",
    title: "DSAR Overdue",
    message: `A DSAR request is past its deadline. Immediate action required.`,
    link: "/dsar",
  }),
  [PLATFORM_EVENTS.POLICY_CREATED]: (e) => ({
    type: "success",
    title: "Policy Created",
    message: `A new policy "${(e.data as any)?.name || "Untitled"}" has been created.`,
    link: "/policy-library",
  }),
  [PLATFORM_EVENTS.POLICY_APPROVED]: (e) => ({
    type: "success",
    title: "Policy Approved",
    message: `Policy "${(e.data as any)?.name || "Untitled"}" has been approved.`,
    link: "/policy-library",
  }),
  [PLATFORM_EVENTS.CONSENT_RECORDED]: () => ({
    type: "info",
    title: "Consent Recorded",
    message: `New consent record captured.`,
    link: "/consent-management",
  }),
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: (e) => ({
    type: "warning",
    title: "PII Detected",
    message: `Personal data detected in ${(e.data as any)?.source || "data source"}. Review recommended.`,
    link: "/data-discovery",
  }),
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: (e) => ({
    type: "success",
    title: "Data Synced",
    message: `${(e.data as any)?.itemCount || 0} items synced to data inventory.`,
    link: "/data-inventory",
  }),
  [PLATFORM_EVENTS.TRAINING_COMPLETED]: () => ({
    type: "success",
    title: "Training Completed",
    message: `User completed training module.`,
    link: "/training",
  }),
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: () => ({
    type: "warning",
    title: "Training Overdue",
    message: `Some team members have overdue training assignments.`,
    link: "/training",
  }),
  [PLATFORM_EVENTS.INCIDENT_REPORTED]: () => ({
    type: "error",
    title: "Incident Reported",
    message: `New security incident reported. Investigation required.`,
    link: "/incident-hub",
  }),
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: () => ({
    type: "success",
    title: "Incident Resolved",
    message: `Incident has been resolved and closed.`,
    link: "/incident-hub",
  }),
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: () => ({
    type: "error",
    title: "Health Score Alert",
    message: `Compliance health score dropped below threshold. Review recommended.`,
    link: "/dashboard",
  }),
  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: (e) => ({
    type: "success",
    title: "Cookie Scan Complete",
    message: `Website scan completed. ${(e.data as any)?.cookiesFound || 0} cookies discovered.`,
    link: "/consent-management",
  }),
  [PLATFORM_EVENTS.GEO_RULE_CREATED]: (e) => ({
    type: "info",
    title: "Geo-Rule Created",
    message: `New regional consent rule created for ${(e.data as any)?.region || "region"}.`,
    link: "/consent-management",
  }),
  [PLATFORM_EVENTS.STAFF_CREATED]: (e) => ({
    type: "info",
    title: "Staff Member Added",
    message: `${(e.data as any)?.username || "New staff"} has been added as ${(e.data as any)?.role || "staff"}.`,
    link: "/halogate-admin/staff",
  }),
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: (e) => ({
    type: "warning",
    title: "Staff Role Changed",
    message: `${(e.data as any)?.username || "Staff member"} role changed to ${(e.data as any)?.role || "new role"}.`,
    link: "/halogate-admin/staff",
  }),
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: (e) => ({
    type: "warning",
    title: "Staff Account Deactivated",
    message: `${(e.data as any)?.username || "Staff member"} account has been deactivated.`,
    link: "/halogate-admin/staff",
  }),
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: (e) => ({
    type: "success",
    title: "Staff Account Reactivated",
    message: `${(e.data as any)?.username || "Staff member"} account has been reactivated.`,
    link: "/halogate-admin/staff",
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: (e) => ({
    type: ((e.data as any)?.newScore ?? 0) >= 80 ? "success" : "warning",
    title: "Audit Readiness Updated",
    message: `${(e.data as any)?.framework || "Framework"} readiness score: ${(e.data as any)?.newScore || 0}%.`,
    link: "/audit-readiness",
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: (e) => ({
    type: "warning",
    title: "Compliance Gap Found",
    message: `New ${(e.data as any)?.gapSeverity || "medium"} priority gap identified in ${(e.data as any)?.framework || "framework"} audit.`,
    link: "/audit-readiness",
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: (e) => ({
    type: "success",
    title: "Gap Resolved",
    message: `Resolved compliance gap "${(e.data as any)?.gapTitle || "gap"}" for ${(e.data as any)?.framework || "framework"}.`,
    link: "/audit-readiness",
  }),
  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (e) => ({
    type: "info",
    title: "Readiness Path Started",
    message: `Started compliance readiness path for ${(e.data as any)?.framework || "framework"}.`,
    link: "/readiness-paths",
  }),
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (e) => ({
    type: "success",
    title: "Milestone Completed",
    message: `Completed milestone "${(e.data as any)?.milestoneName || "milestone"}" in ${(e.data as any)?.framework || "readiness path"}.`,
    link: "/readiness-paths",
  }),
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (e) => ({
    type: "success",
    title: "Readiness Path Complete",
    message: `Completed all milestones for ${(e.data as any)?.framework || "framework"} compliance readiness.`,
    link: "/readiness-paths",
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (e) => ({
    type: "info",
    title: "Playbook Started",
    message: `Started playbook "${(e.data as any)?.playbookName || "compliance playbook"}".`,
    link: "/playbooks",
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (e) => ({
    type: "success",
    title: "Playbook Step Complete",
    message: `Completed step "${(e.data as any)?.stepName || "step"}" in playbook.`,
    link: "/playbooks",
  }),
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (e) => ({
    type: "success",
    title: "Playbook Complete",
    message: `Successfully completed playbook "${(e.data as any)?.playbookName || "compliance playbook"}".`,
    link: "/playbooks",
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (e) => ({
    type: "success",
    title: "Process Completed",
    message: `Completed ${(e.data as any)?.frequency || "recurring"} compliance process "${(e.data as any)?.processName || "process"}".`,
    link: "/compliance-processes",
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (e) => ({
    type: "error",
    title: "Process Overdue",
    message: `Compliance process "${(e.data as any)?.processName || "process"}" is past due. Action required.`,
    link: "/compliance-processes",
  }),
  [PLATFORM_EVENTS.CONTROL_VERIFIED]: (e) => ({
    type: "success",
    title: "Control Verified",
    message: `Control "${(e.data as any)?.controlName || (e.data as any)?.controlId || "control"}" verified for ${(e.data as any)?.framework || "framework"}.`,
    link: "/audit-readiness",
  }),
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: (e) => ({
    type: "success",
    title: "Control Implemented",
    message: `Control "${(e.data as any)?.controlName || (e.data as any)?.controlId || "control"}" marked as implemented.`,
    link: "/audit-readiness",
  }),
  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: () => ({
    type: "success",
    title: "Crypto-Shred Complete",
    message: `Encryption key destroyed and data rendered permanently inaccessible.`,
    link: "/data-inventory",
  }),
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: (e) => ({
    type: "warning",
    title: "Encryption Key Destroyed",
    message: `Key ${(e.data as any)?.keyId || "—"} permanently deleted. Associated data is no longer recoverable.`,
    link: "/data-inventory",
  }),
  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: (e) => ({
    type: "success",
    title: "Travel Rule Verified",
    message: `Transfer ${(e.data as any)?.transferId || "—"} passed Travel Rule compliance checks.`,
    link: "/compliance-processes",
  }),
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: () => ({
    type: "success",
    title: "Reserve Proof Attested",
    message: `Proof of reserves successfully attested and anchored.`,
    link: "/verification",
  }),
  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: (e) => ({
    type: "success",
    title: "Evidence Anchored to Bitcoin",
    message: `Your compliance evidence has been permanently recorded on the Bitcoin blockchain with ${(e.data as any)?.confirmations || 6} confirmations.`,
    link: "/verification",
  }),
  [PLATFORM_EVENTS.SOVEREIGNTY_VIOLATION]: (e) => ({
    type: "error",
    title: "Data Sovereignty Violation",
    message: `${(e.data as any)?.message || "A data residency or jurisdictional violation has been detected."}`,
    link: "/sovereignty-pulse",
  }),
};

export function initNotificationBridge() {
  if (notificationBridgeInitialized) {
    logger.info("[NotificationBridge] Already initialized, skipping duplicate init");
    return;
  }
  notificationBridgeInitialized = true;

  // SINGLE-LISTENER DISPATCH. Previously this attached ~30 separate
  // listeners to the bus, which (a) inflated the per-emit fan-out cost
  // and (b) bumped against MaxListeners limits. One wildcard handler
  // does the same work via O(1) map lookup, and the new bus gives us
  // concurrency caps + isolation for free.
  onPlatformEvent("*", (event: PlatformEventData) => {
    const mapper = eventNotificationMap[event.type];
    if (!mapper) return;
    if (!event.orgId || event.orgId === "system") return;
    const notification = mapper(event);
    addNotification(event.orgId, notification);
  });

  logger.info(
    `[NotificationBridge] Listening to ${Object.keys(eventNotificationMap).length} event types via single dispatch`,
  );
}
