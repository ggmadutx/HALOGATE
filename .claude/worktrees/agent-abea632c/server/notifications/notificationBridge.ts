import { logger } from "../logger";
import { emitPlatformEvent, PLATFORM_EVENTS, onPlatformEvent, type PlatformEventData } from "../events/events";

export type Jurisdiction = "US" | "EU" | "NG" | "ZA";

let notificationBridgeInitialized = false;

const notifications = new Map<string, Array<{
  id: string;
  orgId: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}>>();

export function getNotifications(orgId: string, limit = 50) {
  const orgNotifications = notifications.get(orgId) || [];
  return orgNotifications.slice(0, limit);
}

export function markNotificationRead(orgId: string, notificationId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  const notification = orgNotifications.find(n => n.id === notificationId);
  if (notification) {
    notification.isRead = true;
  }
}

export function markAllNotificationsRead(orgId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  orgNotifications.forEach(n => n.isRead = true);
}

export function getUnreadCount(orgId: string) {
  const orgNotifications = notifications.get(orgId) || [];
  return orgNotifications.filter(n => !n.isRead).length;
}

interface NotificationInput {
  type: 'info' | 'warning' | 'error' | 'success';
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
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    orgId,
    ...notification,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  
  orgNotifications.unshift(newNotification);
  
  if (orgNotifications.length > 100) {
    orgNotifications.pop();
  }
  
  logger.info(`[NotificationBridge] Created notification for org ${orgId}: ${notification.title}`);
  return newNotification;
}

const eventNotificationMap: Record<string, (event: PlatformEventData) => { type: 'info' | 'warning' | 'error' | 'success'; title: string; message: string; link?: string }> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'New DSAR Request',
    message: `A new data subject access request has been submitted.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.DSAR_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'DSAR Completed',
    message: `A DSAR request has been successfully completed.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.DSAR_OVERDUE]: (e: PlatformEventData) => ({
    type: 'error',
    title: 'DSAR Overdue',
    message: `A DSAR request is past its deadline. Immediate action required.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.POLICY_CREATED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Policy Created',
    message: `A new policy "${e.data?.name || 'Untitled'}" has been created.`,
    link: '/policy-library'
  }),
  [PLATFORM_EVENTS.POLICY_APPROVED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Policy Approved',
    message: `Policy "${e.data?.name || 'Untitled'}" has been approved.`,
    link: '/policy-library'
  }),
  [PLATFORM_EVENTS.CONSENT_RECORDED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'Consent Recorded',
    message: `New consent record captured.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'PII Detected',
    message: `Personal data detected in ${e.data?.source || 'data source'}. Review recommended.`,
    link: '/data-discovery'
  }),
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Data Synced',
    message: `${e.data?.itemCount || 0} items synced to data inventory.`,
    link: '/data-inventory'
  }),
  [PLATFORM_EVENTS.TRAINING_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Training Completed',
    message: `User completed training module.`,
    link: '/training'
  }),
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'Training Overdue',
    message: `Some team members have overdue training assignments.`,
    link: '/training'
  }),
  [PLATFORM_EVENTS.INCIDENT_REPORTED]: (e: PlatformEventData) => ({
    type: 'error',
    title: 'Incident Reported',
    message: `New security incident reported. Investigation required.`,
    link: '/incident-hub'
  }),
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Incident Resolved',
    message: `Incident has been resolved and closed.`,
    link: '/incident-hub'
  }),
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: (e: PlatformEventData) => ({
    type: 'error',
    title: 'Health Score Alert',
    message: `Compliance health score dropped below threshold. Review recommended.`,
    link: '/dashboard'
  }),
  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Cookie Scan Complete',
    message: `Website scan completed. ${e.data?.cookiesFound || 0} cookies discovered.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.GEO_RULE_CREATED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'Geo-Rule Created',
    message: `New regional consent rule created for ${e.data?.region || 'region'}.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.STAFF_CREATED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'Staff Member Added',
    message: `${e.data?.username || 'New staff'} has been added as ${e.data?.role || 'staff'}.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'Staff Role Changed',
    message: `${e.data?.username || 'Staff member'} role changed to ${e.data?.role || 'new role'}.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'Staff Account Deactivated',
    message: `${e.data?.username || 'Staff member'} account has been deactivated.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Staff Account Reactivated',
    message: `${(e.data as any)?.username || 'Staff member'} account has been reactivated.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: (e: PlatformEventData) => ({
    type: (e.data as any)?.newScore >= 80 ? 'success' : 'warning',
    title: 'Audit Readiness Updated',
    message: `${(e.data as any)?.framework || 'Framework'} readiness score: ${(e.data as any)?.newScore || 0}%.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'Compliance Gap Found',
    message: `New ${(e.data as any)?.gapSeverity || 'medium'} priority gap identified in ${(e.data as any)?.framework || 'framework'} audit.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Gap Resolved',
    message: `Resolved compliance gap "${(e.data as any)?.gapTitle || 'gap'}" for ${(e.data as any)?.framework || 'framework'}.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'Readiness Path Started',
    message: `Started compliance readiness path for ${(e.data as any)?.framework || 'framework'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Milestone Completed',
    message: `Completed milestone "${(e.data as any)?.milestoneName || 'milestone'}" in ${(e.data as any)?.framework || 'readiness path'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Readiness Path Complete',
    message: `Completed all milestones for ${(e.data as any)?.framework || 'framework'} compliance readiness.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (e: PlatformEventData) => ({
    type: 'info',
    title: 'Playbook Started',
    message: `Started playbook "${(e.data as any)?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Playbook Step Complete',
    message: `Completed step "${(e.data as any)?.stepName || 'step'}" in playbook.`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Playbook Complete',
    message: `Successfully completed playbook "${(e.data as any)?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Process Completed',
    message: `Completed ${(e.data as any)?.frequency || 'recurring'} compliance process "${(e.data as any)?.processName || 'process'}".`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (e: PlatformEventData) => ({
    type: 'error',
    title: 'Process Overdue',
    message: `Compliance process "${(e.data as any)?.processName || 'process'}" is past due. Action required.`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.CONTROL_VERIFIED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Control Verified',
    message: `Control "${(e.data as any)?.controlName || (e.data as any)?.controlId || 'control'}" verified for ${(e.data as any)?.framework || 'framework'}.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Control Implemented',
    message: `Control "${(e.data as any)?.controlName || (e.data as any)?.controlId || 'control'}" marked as implemented.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Crypto-Shred Complete',
    message: `Encryption key destroyed and data rendered permanently inaccessible.`,
    link: '/data-inventory'
  }),
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: (e: PlatformEventData) => ({
    type: 'warning',
    title: 'Encryption Key Destroyed',
    message: `Key ${(e.data as any)?.keyId || '—'} permanently deleted. Associated data is no longer recoverable.`,
    link: '/data-inventory'
  }),
  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Travel Rule Verified',
    message: `Transfer ${(e.data as any)?.transferId || '—'} passed Travel Rule compliance checks.`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Reserve Proof Attested',
    message: `Proof of reserves successfully attested and anchored.`,
    link: '/verification'
  }),
  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: (e: PlatformEventData) => ({
    type: 'success',
    title: 'Evidence Anchored to Bitcoin',
    message: `Your compliance evidence has been permanently recorded on the Bitcoin blockchain with ${(e.data as any)?.confirmations || 6} confirmations.`,
    link: '/verification'
  }),
  [PLATFORM_EVENTS.SOVEREIGNTY_VIOLATION]: (e: PlatformEventData) => ({
    type: 'error',
    title: 'Data Sovereignty Violation',
    message: `${(e.data as any)?.message || 'A data residency or jurisdictional violation has been detected.'}`,
    link: '/sovereignty-pulse'
  })
};

export function initNotificationBridge() {
  if (notificationBridgeInitialized) {
    logger.info('[NotificationBridge] Already initialized, skipping duplicate init');
    return;
  }
  notificationBridgeInitialized = true;
  
  Object.entries(eventNotificationMap).forEach(([eventType, mapper]) => {
    onPlatformEvent(eventType as any, (event: PlatformEventData) => {
      const notification = mapper(event);
      addNotification(event.orgId, notification);
    });
  });
  
  logger.info(`[NotificationBridge] Listening to ${Object.keys(eventNotificationMap).length} event types for notifications`);
}
