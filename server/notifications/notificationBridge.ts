import { platformEvents, PLATFORM_EVENTS } from '../events/events';
import { logger } from "../logger";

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

const eventNotificationMap: Record<string, (event: any) => { type: 'info' | 'warning' | 'error' | 'success'; title: string; message: string; link?: string }> = {
  [PLATFORM_EVENTS.DSAR_SUBMITTED]: (e) => ({
    type: 'info',
    title: 'New DSAR Request',
    message: `A new data subject access request has been submitted.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.DSAR_COMPLETED]: (e) => ({
    type: 'success',
    title: 'DSAR Completed',
    message: `A DSAR request has been successfully completed.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.DSAR_OVERDUE]: (e) => ({
    type: 'error',
    title: 'DSAR Overdue',
    message: `A DSAR request is past its deadline. Immediate action required.`,
    link: '/dsar'
  }),
  [PLATFORM_EVENTS.POLICY_CREATED]: (e) => ({
    type: 'success',
    title: 'Policy Created',
    message: `A new policy "${e.data?.name || 'Untitled'}" has been created.`,
    link: '/policy-library'
  }),
  [PLATFORM_EVENTS.POLICY_APPROVED]: (e) => ({
    type: 'success',
    title: 'Policy Approved',
    message: `Policy "${e.data?.name || 'Untitled'}" has been approved.`,
    link: '/policy-library'
  }),
  [PLATFORM_EVENTS.CONSENT_RECORDED]: (e) => ({
    type: 'info',
    title: 'Consent Recorded',
    message: `New consent record captured.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.DISCOVERY_PII_DETECTED]: (e) => ({
    type: 'warning',
    title: 'PII Detected',
    message: `Personal data detected in ${e.data?.source || 'data source'}. Review recommended.`,
    link: '/data-discovery'
  }),
  [PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY]: (e) => ({
    type: 'success',
    title: 'Data Synced',
    message: `${e.data?.itemCount || 0} items synced to data inventory.`,
    link: '/data-inventory'
  }),
  [PLATFORM_EVENTS.TRAINING_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Training Completed',
    message: `User completed training module.`,
    link: '/training'
  }),
  [PLATFORM_EVENTS.TRAINING_OVERDUE]: (e) => ({
    type: 'warning',
    title: 'Training Overdue',
    message: `Some team members have overdue training assignments.`,
    link: '/training'
  }),
  [PLATFORM_EVENTS.INCIDENT_REPORTED]: (e) => ({
    type: 'error',
    title: 'Incident Reported',
    message: `New security incident reported. Investigation required.`,
    link: '/incident-hub'
  }),
  [PLATFORM_EVENTS.INCIDENT_RESOLVED]: (e) => ({
    type: 'success',
    title: 'Incident Resolved',
    message: `Incident has been resolved and closed.`,
    link: '/incident-hub'
  }),
  [PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH]: (e) => ({
    type: 'error',
    title: 'Health Score Alert',
    message: `Compliance health score dropped below threshold. Review recommended.`,
    link: '/dashboard'
  }),
  [PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Cookie Scan Complete',
    message: `Website scan completed. ${e.data?.cookiesFound || 0} cookies discovered.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.GEO_RULE_CREATED]: (e) => ({
    type: 'info',
    title: 'Geo-Rule Created',
    message: `New regional consent rule created for ${e.data?.region || 'region'}.`,
    link: '/consent-management'
  }),
  [PLATFORM_EVENTS.STAFF_CREATED]: (e) => ({
    type: 'info',
    title: 'Staff Member Added',
    message: `${e.data?.username || 'New staff'} has been added as ${e.data?.role || 'staff'}.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_ROLE_CHANGED]: (e) => ({
    type: 'warning',
    title: 'Staff Role Changed',
    message: `${e.data?.username || 'Staff member'} role changed to ${e.data?.role || 'new role'}.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_DEACTIVATED]: (e) => ({
    type: 'warning',
    title: 'Staff Account Deactivated',
    message: `${e.data?.username || 'Staff member'} account has been deactivated.`,
    link: '/halogate-admin/staff'
  }),
  [PLATFORM_EVENTS.STAFF_REACTIVATED]: (e) => ({
    type: 'success',
    title: 'Staff Account Reactivated',
    message: `${e.data?.username || 'Staff member'} account has been reactivated.`,
    link: '/halogate-admin/staff'
  }),
  
  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (e) => ({
    type: 'info',
    title: 'Readiness Path Started',
    message: `Started compliance readiness path for ${e.data?.framework || 'framework'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Milestone Completed',
    message: `Completed milestone "${e.data?.milestoneName || 'milestone'}" in ${e.data?.framework || 'readiness path'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Readiness Path Complete',
    message: `Completed all milestones for ${e.data?.framework || 'framework'} compliance readiness.`,
    link: '/readiness-paths'
  }),
  
  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (e) => ({
    type: 'info',
    title: 'Playbook Started',
    message: `Started playbook "${e.data?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Playbook Step Complete',
    message: `Completed step "${e.data?.stepName || 'step'}" in playbook.`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Playbook Complete',
    message: `Successfully completed playbook "${e.data?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),
  
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Process Completed',
    message: `Completed ${e.data?.frequency || 'recurring'} compliance process "${e.data?.processName || 'process'}".`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (e) => ({
    type: 'error',
    title: 'Process Overdue',
    message: `Compliance process "${e.data?.processName || 'process'}" is past due. Action required.`,
    link: '/compliance-processes'
  }),
  
  [PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED]: (e) => ({
    type: e.data?.newScore >= 80 ? 'success' : 'warning',
    title: 'Audit Readiness Updated',
    message: `${e.data?.framework || 'Framework'} readiness score: ${e.data?.newScore || 0}%.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED]: (e) => ({
    type: 'warning',
    title: 'Compliance Gap Found',
    message: `New ${e.data?.gapSeverity || 'medium'} priority gap identified in ${e.data?.framework || 'framework'} audit.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED]: (e) => ({
    type: 'success',
    title: 'Gap Resolved',
    message: `Resolved compliance gap "${e.data?.gapTitle || 'gap'}" for ${e.data?.framework || 'framework'}.`,
    link: '/audit-readiness'
  }),

  [PLATFORM_EVENTS.READINESS_PATH_STARTED]: (e) => ({
    type: 'info',
    title: 'Readiness Path Started',
    message: `Started compliance readiness path for ${e.data?.framework || 'framework'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Milestone Completed',
    message: `Completed milestone "${e.data?.milestoneName || 'milestone'}" in ${e.data?.framework || 'readiness path'}.`,
    link: '/readiness-paths'
  }),
  [PLATFORM_EVENTS.READINESS_PATH_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Readiness Path Complete',
    message: `Completed all milestones for ${e.data?.framework || 'framework'} compliance readiness.`,
    link: '/readiness-paths'
  }),

  [PLATFORM_EVENTS.PLAYBOOK_STARTED]: (e) => ({
    type: 'info',
    title: 'Playbook Started',
    message: `Started playbook "${e.data?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Playbook Step Complete',
    message: `Completed step "${e.data?.stepName || 'step'}" in playbook.`,
    link: '/playbooks'
  }),
  [PLATFORM_EVENTS.PLAYBOOK_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Playbook Complete',
    message: `Successfully completed playbook "${e.data?.playbookName || 'compliance playbook'}".`,
    link: '/playbooks'
  }),

  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Process Completed',
    message: `Completed ${e.data?.frequency || 'recurring'} compliance process "${e.data?.processName || 'process'}".`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.COMPLIANCE_PROCESS_OVERDUE]: (e) => ({
    type: 'error',
    title: 'Process Overdue',
    message: `Compliance process "${e.data?.processName || 'process'}" is past due. Action required.`,
    link: '/compliance-processes'
  }),

  [PLATFORM_EVENTS.CONTROL_VERIFIED]: (e) => ({
    type: 'success',
    title: 'Control Verified',
    message: `Control "${e.data?.controlName || e.data?.controlId || 'control'}" verified for ${e.data?.framework || 'framework'}.`,
    link: '/audit-readiness'
  }),
  [PLATFORM_EVENTS.CONTROL_IMPLEMENTED]: (e) => ({
    type: 'success',
    title: 'Control Implemented',
    message: `Control "${e.data?.controlName || e.data?.controlId || 'control'}" marked as implemented.`,
    link: '/audit-readiness'
  }),

  [PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED]: (e) => ({
    type: 'success',
    title: 'Crypto-Shred Complete',
    message: `Encryption key destroyed and data rendered permanently inaccessible.`,
    link: '/data-inventory'
  }),
  [PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED]: (e) => ({
    type: 'warning',
    title: 'Encryption Key Destroyed',
    message: `Key ${e.data?.keyId || '—'} permanently deleted. Associated data is no longer recoverable.`,
    link: '/data-inventory'
  }),

  [PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED]: (e) => ({
    type: 'success',
    title: 'Travel Rule Verified',
    message: `Transfer ${e.data?.transferId || '—'} passed Travel Rule compliance checks.`,
    link: '/compliance-processes'
  }),
  [PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED]: (e) => ({
    type: 'success',
    title: 'Reserve Proof Attested',
    message: `Proof of reserves successfully attested and anchored.`,
    link: '/verification'
  }),

  [PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED]: (e) => ({
    type: 'success',
    title: 'Evidence Anchored to Bitcoin',
    message: `Your compliance evidence has been permanently recorded on the Bitcoin blockchain with ${e.data?.confirmations || 6} confirmations.`,
    link: '/verification'
  })
};

export function initNotificationBridge() {
  if (notificationBridgeInitialized) {
    logger.info('[NotificationBridge] Already initialized, skipping duplicate init');
    return;
  }
  notificationBridgeInitialized = true;
  
  Object.entries(eventNotificationMap).forEach(([eventType, mapper]) => {
    platformEvents.on(eventType, (event) => {
      const notification = mapper(event);
      addNotification(event.orgId, notification);
    });
  });
  
  logger.info(`[NotificationBridge] Listening to ${Object.keys(eventNotificationMap).length} event types for notifications`);
}
