import { nanoid } from "nanoid";
import {
  platformEvents,
  PlatformEventData,
  PLATFORM_EVENTS,
  PlatformEventType,
} from "../events/events";

export interface Activity {
  id: string;
  type: string;
  severity: "info" | "warning" | "error" | "critical";
  title: string;
  description: string;
  orgId: string;
  timestamp: Date;
  isRead: boolean;
  metadata?: Record<string, unknown>;
}

const MAX_ACTIVITIES_PER_ORG = 100;

const activitiesByOrg = new Map<string, Activity[]>();

const allActivities: Activity[] = [];

const eventSeverityMap: Record<PlatformEventType, "info" | "warning" | "error" | "critical"> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: "info",
  [PLATFORM_EVENTS.DSAR_COMPLETED]: "info",
  [PLATFORM_EVENTS.DSAR_OVERDUE]: "warning",

  [PLATFORM_EVENTS.POLICY_CREATED]: "info",
  [PLATFORM_EVENTS.POLICY_APPROVED]: "info",
  [PLATFORM_EVENTS.POLICY_UPDATED]: "info",

  [PLATFORM_EVENTS.CONSENT_RECORDED]: "info",
  [PLATFORM_EVENTS.CONSENT_WITHDRAWN]: "warning",

  [PLATFORM_EVENTS.DISCOVERY_SCAN_COMPLETED]: "info",
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: "warning",
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: "info",

  [PLATFORM_EVENTS.TRAINING_COMPLETED]: "info",
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: "warning",

  [PLATFORM_EVENTS.INCIDENT_REPORTED]: "error",
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: "info",

  [PLATFORM_EVENTS.HEALTH_SCORE_CHANGED]: "info",
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: "critical",

  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: "info",
  [PLATFORM_EVENTS.COOKIE_SCANNER_PROPERTY_ADDED]: "info",

  [PLATFORM_EVENTS.GEO_RULE_CREATED]: "info",
  [PLATFORM_EVENTS.GEO_RULE_UPDATED]: "info",

  [PLATFORM_EVENTS.STAFF_CREATED]: "info",
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: "warning",
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: "warning",
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: "info",

  [PLATFORM_EVENTS.RCSA_CONTROL_CUSTOMIZED]: "info",
  [PLATFORM_EVENTS.RCSA_CONTROL_UPDATED]: "info",
  [PLATFORM_EVENTS.RCSA_CONTROL_EXPORTED]: "info",

  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: "info",
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: "warning",
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: "info",

  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: "info",
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: "info",
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: "info",

  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: "info",
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: "info",
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: "info",

  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: "info",
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: "warning",

  [PLATFORM_EVENTS.CONTROL_VERIFIED]: "info",
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: "info",

  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: "info",
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: "warning",

  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: "info",
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: "info",

  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: "info",
};

const eventTitleMap: Record<PlatformEventType, (data: Record<string, unknown>) => string> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: (data) =>
    `DSAR Request Submitted: ${data.ticketNumber || "New Request"}`,
  [PLATFORM_EVENTS.DSAR_COMPLETED]: (data) =>
    `DSAR Request Completed: ${data.ticketNumber || "Request"}`,
  [PLATFORM_EVENTS.DSAR_OVERDUE]: (data) =>
    `DSAR SLA Warning: ${data.ticketNumber || "Request"} approaching deadline`,

  [PLATFORM_EVENTS.POLICY_CREATED]: (data) => `Policy Created: ${data.title || "New Policy"}`,
  [PLATFORM_EVENTS.POLICY_APPROVED]: (data) => `Policy Approved: ${data.title || "Policy"}`,
  [PLATFORM_EVENTS.POLICY_UPDATED]: (data) => `Policy Updated: ${data.title || "Policy"}`,

  [PLATFORM_EVENTS.CONSENT_RECORDED]: (data) =>
    `Consent Recorded: ${data.purpose || "User Consent"}`,
  [PLATFORM_EVENTS.CONSENT_WITHDRAWN]: (data) =>
    `Consent Withdrawn: ${data.purpose || "User Consent"}`,

  [PLATFORM_EVENTS.DISCOVERY_SCAN_COMPLETED]: (data) =>
    `Data Discovery Scan Completed: ${data.assetsFound || 0} assets found`,
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: (data) =>
    `PII Detected: ${Array.isArray(data.piiTypes) ? data.piiTypes.length : 0} types identified`,
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: (data) =>
    `Data Inventory Synced: ${data.inventoryCount || 0} items updated`,

  [PLATFORM_EVENTS.TRAINING_COMPLETED]: (data) =>
    `Training Completed: ${data.moduleName || "Training Module"}`,
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: (data) =>
    `Training Overdue: ${data.moduleName || "Training Module"}`,

  [PLATFORM_EVENTS.INCIDENT_REPORTED]: (data) =>
    `Incident Reported: ${data.title || "Security Incident"}`,
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: (data) =>
    `Incident Resolved: ${data.title || "Security Incident"}`,

  [PLATFORM_EVENTS.HEALTH_SCORE_CHANGED]: (data) =>
    `Health Score Changed: ${data.previousScore || 0} -> ${data.newScore || 0}`,
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: (data) =>
    `Health Threshold Breach: Score dropped below ${data.threshold || 0}`,

  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: (data) =>
    `Cookie Scan Completed: ${data.propertyName || "Website"} - ${data.cookiesFound || 0} cookies found`,
  [PLATFORM_EVENTS.COOKIE_SCANNER_PROPERTY_ADDED]: (data) =>
    `Cookie Scanner Added: ${data.propertyName || "New Property"}`,

  [PLATFORM_EVENTS.GEO_RULE_CREATED]: (data) =>
    `Geo Consent Rule Created: ${data.regionName || "Region"}`,
  [PLATFORM_EVENTS.GEO_RULE_UPDATED]: (data) =>
    `Geo Consent Rule Updated: ${data.regionName || "Region"}`,

  [PLATFORM_EVENTS.STAFF_CREATED]: (data) =>
    `Staff Added: ${data.username || "New Staff"} (${data.role || "operator"})`,
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: (data) =>
    `Staff Role Changed: ${data.username || "Staff"} is now ${data.role || "operator"}`,
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: (data) => `Staff Deactivated: ${data.username || "Staff"}`,
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: (data) => `Staff Reactivated: ${data.username || "Staff"}`,

  [PLATFORM_EVENTS.RCSA_CONTROL_CUSTOMIZED]: (data) =>
    `RCSA Control Customized: ${data.controlTitle || data.controlId || "Control"}`,
  [PLATFORM_EVENTS.RCSA_CONTROL_UPDATED]: (data) =>
    `RCSA Control Updated: ${data.controlTitle || data.controlId || "Control"}`,
  [PLATFORM_EVENTS.RCSA_CONTROL_EXPORTED]: (data) =>
    `RCSA Control Exported: ${data.exportCount || 1} control(s) as ${data.exportType || "document"}`,

  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: (data) =>
    `Audit Readiness Score: ${data.framework || "Framework"} — ${data.newScore || 0}%`,
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: (data) =>
    `Audit Gap Identified: ${data.gapTitle || "Gap"} (${data.gapSeverity || "medium"} priority)`,
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: (data) =>
    `Audit Gap Resolved: ${data.gapTitle || "Gap"}`,

  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (data) =>
    `Readiness Path Started: ${data.framework || "Framework"}`,
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (data) =>
    `Milestone Completed: ${data.milestoneName || "Milestone"} in ${data.framework || "readiness path"}`,
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (data) =>
    `Readiness Path Complete: ${data.framework || "Framework"}`,

  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (data) =>
    `Playbook Started: ${data.playbookName || "Playbook"}`,
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (data) =>
    `Playbook Step Completed: ${data.stepName || "Step"}`,
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (data) =>
    `Playbook Completed: ${data.playbookName || "Playbook"}`,

  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (data) =>
    `Compliance Process Completed: ${data.processName || "Process"}`,
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (data) =>
    `Compliance Process Overdue: ${data.processName || "Process"}`,

  [PLATFORM_EVENTS.CONTROL_VERIFIED]: (data) =>
    `Control Verified: ${data.controlName || data.controlId || "Control"}`,
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: (data) =>
    `Control Implemented: ${data.controlName || data.controlId || "Control"}`,

  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: (data) =>
    `Crypto-Shred Completed: key ${data.keyId || "—"} destroyed`,
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: (data) =>
    `Encryption Key Destroyed: ${data.keyId || "—"}`,

  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: (data) =>
    `Travel Rule Verified: transfer ${data.transferId || "—"}`,
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: (data) =>
    `Reserve Proof Attested: ${data.attestationId || "—"}`,

  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: (data) =>
    `Bitcoin Anchor Confirmed: ${data.confirmations || 6} confirmations on block #${data.blockHeight || "—"}`,
};

const eventDescriptionMap: Record<PlatformEventType, (data: Record<string, unknown>) => string> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: (data) =>
    `A ${data.type || "data subject"} request was submitted by ${data.requesterEmail || "a user"}`,
  [PLATFORM_EVENTS.DSAR_COMPLETED]: (data) =>
    `DSAR ${data.ticketNumber || ""} has been fulfilled and closed`,
  [PLATFORM_EVENTS.DSAR_OVERDUE]: (data) =>
    `DSAR ${data.ticketNumber || ""} is at risk of missing the SLA deadline`,

  [PLATFORM_EVENTS.POLICY_CREATED]: (data) =>
    `A new ${data.type || ""} policy "${data.title || ""}" was created`,
  [PLATFORM_EVENTS.POLICY_APPROVED]: (data) =>
    `Policy "${data.title || ""}" was approved and published`,
  [PLATFORM_EVENTS.POLICY_UPDATED]: (data) =>
    `Policy "${data.title || ""}" was updated to version ${data.version || "new"}`,

  [PLATFORM_EVENTS.CONSENT_RECORDED]: (data) =>
    `User consent for "${data.purpose || "processing"}" was recorded`,
  [PLATFORM_EVENTS.CONSENT_WITHDRAWN]: (data) =>
    `User withdrew consent for "${data.purpose || "processing"}"`,

  [PLATFORM_EVENTS.DISCOVERY_SCAN_COMPLETED]: (data) =>
    `Automated data discovery scan found ${data.assetsFound || 0} data assets`,
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: (data) =>
    `PII types detected: ${Array.isArray(data.piiTypes) ? data.piiTypes.join(", ") : "various"}`,
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: (data) =>
    `Data inventory synchronized with ${data.inventoryCount || 0} records`,

  [PLATFORM_EVENTS.TRAINING_COMPLETED]: (data) =>
    `Training module "${data.moduleName || ""}" completed`,
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: (data) =>
    `Training module "${data.moduleName || ""}" is overdue for completion`,

  [PLATFORM_EVENTS.INCIDENT_REPORTED]: (data) =>
    `${data.severity || "Medium"} severity incident: ${data.title || ""}`,
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: (data) => `Incident "${data.title || ""}" has been resolved`,

  [PLATFORM_EVENTS.HEALTH_SCORE_CHANGED]: (data) =>
    `Compliance health score changed from ${data.previousScore || 0} to ${data.newScore || 0}`,
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: (data) =>
    `Critical: Health score (${data.newScore || 0}) dropped below threshold (${data.threshold || 0})`,

  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: (data) =>
    `Scanned ${data.propertyUrl || "website"}: Essential: ${(data.summary as any)?.essential || 0}, Analytics: ${(data.summary as any)?.analytics || 0}, Marketing: ${(data.summary as any)?.marketing || 0}`,
  [PLATFORM_EVENTS.COOKIE_SCANNER_PROPERTY_ADDED]: (data) =>
    `New property "${data.propertyName || ""}" (${data.propertyUrl || ""}) added for cookie monitoring`,

  [PLATFORM_EVENTS.GEO_RULE_CREATED]: (data) =>
    `Consent rule for ${data.regionName || ""} (${data.regionCode || ""}) created with ${data.framework || "custom"} framework`,
  [PLATFORM_EVENTS.GEO_RULE_UPDATED]: (data) =>
    `Consent rule for ${data.regionName || ""} (${data.regionCode || ""}) has been updated`,

  [PLATFORM_EVENTS.STAFF_CREATED]: (data) =>
    `${data.username || "Staff member"} was added to the platform as ${data.role || "operator"} by ${data.performedBy || "admin"}`,
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: (data) =>
    `${data.username || "Staff member"} role changed from ${data.previousRole || "previous"} to ${data.role || "new role"} by ${data.performedBy || "admin"}`,
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: (data) =>
    `${data.username || "Staff member"} account was deactivated by ${data.performedBy || "admin"}`,
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: (data) =>
    `${data.username || "Staff member"} account was reactivated by ${data.performedBy || "admin"}`,

  [PLATFORM_EVENTS.RCSA_CONTROL_CUSTOMIZED]: (data) =>
    `RCSA control "${data.controlTitle || data.controlId || ""}" from ${data.framework || "framework"} was customized for your organization`,
  [PLATFORM_EVENTS.RCSA_CONTROL_UPDATED]: (data) =>
    `RCSA control "${data.controlTitle || data.controlId || ""}" was updated with new settings`,
  [PLATFORM_EVENTS.RCSA_CONTROL_EXPORTED]: (data) =>
    `${data.exportCount || 1} RCSA control(s) exported as ${data.exportType || "document"} format`,

  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: (data) =>
    `${data.framework || "Framework"} audit readiness changed from ${data.previousScore || 0}% to ${data.newScore || 0}%`,
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: (data) =>
    `${data.gapSeverity || "medium"} priority gap "${data.gapTitle || "gap"}" identified in ${data.framework || "framework"}`,
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: (data) =>
    `Compliance gap "${data.gapTitle || "gap"}" resolved for ${data.framework || "framework"}`,

  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (data) =>
    `Started compliance readiness path for ${data.framework || "framework"}`,
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (data) =>
    `Milestone "${data.milestoneName || "milestone"}" completed in ${data.framework || "readiness path"}`,
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (data) =>
    `All milestones completed for ${data.framework || "framework"} readiness`,

  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (data) =>
    `Playbook "${data.playbookName || "playbook"}" started`,
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (data) =>
    `Step "${data.stepName || "step"}" completed in playbook "${data.playbookName || "playbook"}"`,
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (data) =>
    `Playbook "${data.playbookName || "playbook"}" fully completed`,

  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (data) =>
    `${data.frequency || "Recurring"} compliance process "${data.processName || "process"}" completed`,
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (data) =>
    `Compliance process "${data.processName || "process"}" is overdue — immediate action required`,

  [PLATFORM_EVENTS.CONTROL_VERIFIED]: (data) =>
    `Control "${data.controlName || data.controlId || "control"}" verified for ${data.framework || "framework"}`,
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: (data) =>
    `Control "${data.controlName || data.controlId || "control"}" marked as implemented`,

  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: (data) =>
    `Crypto-shred complete: encryption key ${data.keyId || "—"} destroyed, data rendered inaccessible`,
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: (data) =>
    `Encryption key ${data.keyId || "—"} permanently destroyed`,

  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: (data) =>
    `Travel Rule compliance verified for transfer ${data.transferId || "—"}`,
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: (data) =>
    `Proof of reserves attested for ${data.stablecoinAddress || "asset"} — ${data.totalReserves || "—"}`,

  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: (data) =>
    `Compliance evidence anchored to Bitcoin (txId: ${String(data.bitcoinTxId || "").slice(0, 16)}..., block #${data.blockHeight || "—"}, ${data.confirmations || 6} confirmations, signing: ${data.signingMode || "simulation"})`,
};

function createActivityFromEvent(event: PlatformEventData): Activity {
  const severity = eventSeverityMap[event.type] || "info";
  const titleFn = eventTitleMap[event.type];
  const descFn = eventDescriptionMap[event.type];

  return {
    id: nanoid(),
    type: event.type,
    severity,
    title: titleFn ? titleFn(event.data) : event.type,
    description: descFn ? descFn(event.data) : JSON.stringify(event.data),
    orgId: event.orgId,
    timestamp: event.timestamp,
    isRead: false,
    metadata: event.data,
  };
}

function addActivity(activity: Activity): void {
  let orgActivities = activitiesByOrg.get(activity.orgId);
  if (!orgActivities) {
    orgActivities = [];
    activitiesByOrg.set(activity.orgId, orgActivities);
  }

  orgActivities.unshift(activity);

  if (orgActivities.length > MAX_ACTIVITIES_PER_ORG) {
    orgActivities.pop();
  }

  allActivities.unshift(activity);
  if (allActivities.length > MAX_ACTIVITIES_PER_ORG * 10) {
    allActivities.pop();
  }
}

platformEvents.on("*", (event: PlatformEventData) => {
  const activity = createActivityFromEvent(event);
  addActivity(activity);
});

export function getActivitiesByOrg(orgId: string): Activity[] {
  return activitiesByOrg.get(orgId) || [];
}

export function getAllActivities(): Activity[] {
  return allActivities;
}

export function getUnreadCountByOrg(orgId: string): number {
  const activities = activitiesByOrg.get(orgId) || [];
  return activities.filter((a) => !a.isRead).length;
}

export function getTotalUnreadCount(): number {
  return allActivities.filter((a) => !a.isRead).length;
}

export function markActivityAsRead(activityId: string): boolean {
  for (const activities of activitiesByOrg.values()) {
    const activity = activities.find((a) => a.id === activityId);
    if (activity) {
      activity.isRead = true;
      const globalActivity = allActivities.find((a) => a.id === activityId);
      if (globalActivity) globalActivity.isRead = true;
      return true;
    }
  }
  return false;
}

export function markAllActivitiesAsRead(orgId?: string): number {
  let count = 0;

  if (orgId) {
    const activities = activitiesByOrg.get(orgId) || [];
    activities.forEach((a) => {
      if (!a.isRead) {
        a.isRead = true;
        count++;
      }
    });
  } else {
    allActivities.forEach((a) => {
      if (!a.isRead) {
        a.isRead = true;
        count++;
      }
    });
    for (const activities of activitiesByOrg.values()) {
      activities.forEach((a) => {
        a.isRead = true;
      });
    }
  }

  return count;
}

export const activityLogger = {
  getActivitiesByOrg,
  getAllActivities,
  getUnreadCountByOrg,
  getTotalUnreadCount,
  markActivityAsRead,
  markAllActivitiesAsRead,
};
