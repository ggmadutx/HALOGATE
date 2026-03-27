/**
 * Notification Webhooks Service
 * 
 * Provides integration with Slack, Jira, and ServiceNow for
 * compliance event notifications and issue tracking.
 * 
 * Circuit Breaker Integration:
 * When HTTP calls are enabled in production, use executeWithCircuitBreaker
 * from automationResilience.ts to protect against webhook endpoint failures.
 */

import {
  createCircuitBreakerWithProfile,
  executeWithCircuitBreakerAndTimeout,
  getCircuitBreakerStatus,
  resetCircuitBreaker,
} from "../automation/automationResilience";

import {
  initializeDegradationState,
  enterDegradedMode,
  exitDegradedMode,
  getDegradationState,
} from "../resilience/gracefulDegradation";

import { logger } from "../logger";

const WEBHOOK_BREAKER_CONFIGS = {
  'webhook-slack': { serviceName: 'Slack Webhook', timeoutMs: 10000 },
  'webhook-jira': { serviceName: 'Jira Webhook', timeoutMs: 15000 },
  'webhook-servicenow': { serviceName: 'ServiceNow Webhook', timeoutMs: 15000 },
  'webhook-generic': { serviceName: 'Generic Webhook', timeoutMs: 10000 },
};

let webhookBreakersInitialized = false;

function initializeWebhookBreakers(): void {
  if (webhookBreakersInitialized) return;
  
  for (const [breakerId, config] of Object.entries(WEBHOOK_BREAKER_CONFIGS)) {
    createCircuitBreakerWithProfile(breakerId, config.serviceName, 'standard');
    initializeDegradationState(breakerId, config.serviceName, 'integration');
  }
  
  webhookBreakersInitialized = true;
  logger.info('[NotificationWebhooks] Webhook circuit breakers initialized');
}

initializeWebhookBreakers();

export function getWebhookCircuitStatus() {
  return {
    slack: getCircuitBreakerStatus('webhook-slack'),
    jira: getCircuitBreakerStatus('webhook-jira'),
    serviceNow: getCircuitBreakerStatus('webhook-servicenow'),
    generic: getCircuitBreakerStatus('webhook-generic'),
  };
}

export function resetWebhookCircuit(service: 'slack' | 'jira' | 'servicenow' | 'generic'): boolean {
  const breakerId = `webhook-${service}`;
  return resetCircuitBreaker(breakerId);
}

export interface WebhookConfig {
  url: string;
  secret?: string;
  headers?: Record<string, string>;
  enabled: boolean;
}

export interface NotificationPayload {
  eventType: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: Date;
  metadata?: Record<string, any>;
  actionUrl?: string;
}

// Slack notification types
export interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
  attachments?: SlackAttachment[];
  channel?: string;
  username?: string;
  icon_emoji?: string;
}

interface SlackBlock {
  type: string;
  text?: { type: string; text: string; emoji?: boolean };
  elements?: any[];
  accessory?: any;
}

interface SlackAttachment {
  color: string;
  title: string;
  text: string;
  fields?: { title: string; value: string; short?: boolean }[];
}

// Jira issue types
export interface JiraIssue {
  fields: {
    project: { key: string };
    summary: string;
    description: string;
    issuetype: { name: string };
    priority?: { name: string };
    labels?: string[];
    components?: { name: string }[];
  };
}

// ServiceNow incident types
export interface ServiceNowIncident {
  short_description: string;
  description: string;
  urgency: '1' | '2' | '3';
  impact: '1' | '2' | '3';
  category?: string;
  subcategory?: string;
  assignment_group?: string;
  caller_id?: string;
}

/**
 * Event type definitions for notification triggers
 */
export const NOTIFICATION_EVENTS = {
  // Document events
  DOCUMENT_APPROVED: 'document.approved',
  DOCUMENT_REJECTED: 'document.rejected',
  DOCUMENT_PUBLISHED: 'document.published',
  DOCUMENT_EXPIRING: 'document.expiring',
  
  // Compliance events
  COMPLIANCE_SCORE_CHANGED: 'compliance.score_changed',
  COMPLIANCE_THRESHOLD_BREACH: 'compliance.threshold_breach',
  CONTROL_STATUS_CHANGED: 'control.status_changed',
  
  // Audit events
  AUDIT_FINDING_CREATED: 'audit.finding_created',
  AUDIT_FINDING_RESOLVED: 'audit.finding_resolved',
  
  // Security events
  SECURITY_INCIDENT: 'security.incident',
  ACCESS_ANOMALY: 'security.access_anomaly',
  
  // Integration events
  INTEGRATION_FAILURE: 'integration.failure',
  INTEGRATION_RESTORED: 'integration.restored',
} as const;

export type NotificationEventType = typeof NOTIFICATION_EVENTS[keyof typeof NOTIFICATION_EVENTS];

/**
 * Notification templates for common events
 */
export const NOTIFICATION_TEMPLATES: Record<NotificationEventType, (data: any) => NotificationPayload> = {
  [NOTIFICATION_EVENTS.DOCUMENT_APPROVED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.DOCUMENT_APPROVED,
    title: 'Document Approved',
    description: `"${data.documentTitle}" has been approved by ${data.approver}`,
    severity: 'info',
    timestamp: new Date(),
    metadata: data,
    actionUrl: data.documentUrl,
  }),
  
  [NOTIFICATION_EVENTS.DOCUMENT_REJECTED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.DOCUMENT_REJECTED,
    title: 'Document Rejected',
    description: `"${data.documentTitle}" was rejected: ${data.reason}`,
    severity: 'warning',
    timestamp: new Date(),
    metadata: data,
    actionUrl: data.documentUrl,
  }),
  
  [NOTIFICATION_EVENTS.DOCUMENT_PUBLISHED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.DOCUMENT_PUBLISHED,
    title: 'Document Published',
    description: `"${data.documentTitle}" is now live in the customer portal`,
    severity: 'info',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.DOCUMENT_EXPIRING]: (data) => ({
    eventType: NOTIFICATION_EVENTS.DOCUMENT_EXPIRING,
    title: 'Document Expiring Soon',
    description: `"${data.documentTitle}" expires in ${data.daysUntilExpiry} days`,
    severity: 'warning',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.COMPLIANCE_SCORE_CHANGED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.COMPLIANCE_SCORE_CHANGED,
    title: 'Compliance Score Changed',
    description: `${data.framework} score changed from ${data.oldScore}% to ${data.newScore}%`,
    severity: data.newScore < data.oldScore ? 'warning' : 'info',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.COMPLIANCE_THRESHOLD_BREACH]: (data) => ({
    eventType: NOTIFICATION_EVENTS.COMPLIANCE_THRESHOLD_BREACH,
    title: 'Compliance Threshold Breach',
    description: `${data.framework} score (${data.currentScore}%) is below threshold (${data.threshold}%)`,
    severity: 'critical',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.CONTROL_STATUS_CHANGED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.CONTROL_STATUS_CHANGED,
    title: 'Control Status Changed',
    description: `Control "${data.controlName}" changed from ${data.oldStatus} to ${data.newStatus}`,
    severity: data.newStatus === 'failing' ? 'warning' : 'info',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.AUDIT_FINDING_CREATED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.AUDIT_FINDING_CREATED,
    title: 'New Audit Finding',
    description: `${data.severity} finding: ${data.title}`,
    severity: data.severity === 'high' ? 'critical' : 'warning',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.AUDIT_FINDING_RESOLVED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.AUDIT_FINDING_RESOLVED,
    title: 'Audit Finding Resolved',
    description: `Finding "${data.title}" has been resolved`,
    severity: 'info',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.SECURITY_INCIDENT]: (data) => ({
    eventType: NOTIFICATION_EVENTS.SECURITY_INCIDENT,
    title: 'Security Incident Detected',
    description: data.description,
    severity: 'critical',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.ACCESS_ANOMALY]: (data) => ({
    eventType: NOTIFICATION_EVENTS.ACCESS_ANOMALY,
    title: 'Access Anomaly Detected',
    description: `Unusual access pattern detected for ${data.userId}`,
    severity: 'warning',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.INTEGRATION_FAILURE]: (data) => ({
    eventType: NOTIFICATION_EVENTS.INTEGRATION_FAILURE,
    title: 'Integration Failure',
    description: `${data.integrationName} integration failed: ${data.error}`,
    severity: 'critical',
    timestamp: new Date(),
    metadata: data,
  }),
  
  [NOTIFICATION_EVENTS.INTEGRATION_RESTORED]: (data) => ({
    eventType: NOTIFICATION_EVENTS.INTEGRATION_RESTORED,
    title: 'Integration Restored',
    description: `${data.integrationName} integration is back online`,
    severity: 'info',
    timestamp: new Date(),
    metadata: data,
  }),
};

/**
 * Format notification for Slack
 */
function formatSlackMessage(payload: NotificationPayload): SlackMessage {
  const colorMap = {
    info: '#36a64f',
    warning: '#ff9800',
    critical: '#f44336',
  };
  
  return {
    text: payload.title,
    attachments: [
      {
        color: colorMap[payload.severity],
        title: payload.title,
        text: payload.description,
        fields: [
          { title: 'Event Type', value: payload.eventType, short: true },
          { title: 'Severity', value: payload.severity.toUpperCase(), short: true },
          { title: 'Time', value: payload.timestamp.toISOString(), short: true },
        ],
      },
    ],
  };
}

/**
 * Format notification for Jira
 */
function formatJiraIssue(payload: NotificationPayload, projectKey: string): JiraIssue {
  const priorityMap = {
    info: 'Low',
    warning: 'Medium',
    critical: 'High',
  };
  
  return {
    fields: {
      project: { key: projectKey },
      summary: payload.title,
      description: `${payload.description}\n\nEvent Type: ${payload.eventType}\nSeverity: ${payload.severity}\nTimestamp: ${payload.timestamp.toISOString()}${payload.actionUrl ? `\nAction URL: ${payload.actionUrl}` : ''}`,
      issuetype: { name: 'Task' },
      priority: { name: priorityMap[payload.severity] },
      labels: ['halogate', 'compliance', payload.eventType.split('.')[0]],
    },
  };
}

/**
 * Format notification for ServiceNow
 */
function formatServiceNowIncident(payload: NotificationPayload): ServiceNowIncident {
  const urgencyMap = {
    info: '3' as const,
    warning: '2' as const,
    critical: '1' as const,
  };
  
  return {
    short_description: payload.title,
    description: `${payload.description}\n\nEvent Type: ${payload.eventType}\nSeverity: ${payload.severity}\nTimestamp: ${payload.timestamp.toISOString()}`,
    urgency: urgencyMap[payload.severity],
    impact: urgencyMap[payload.severity],
    category: 'Compliance',
    subcategory: payload.eventType.split('.')[0],
  };
}

/**
 * Send Slack notification
 */
export async function sendSlackNotification(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<{ success: boolean; error?: string }> {
  const message = formatSlackMessage(payload);
  
  try {
    logger.info(`[NotificationWebhook] Sending Slack notification: ${payload.title}`);
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
    if (!response.ok) {
      const body = await response.text();
      logger.error(`[NotificationWebhook] Slack responded ${response.status}: ${body}`);
      return { success: false, error: `Slack responded ${response.status}` };
    }
    return { success: true };
  } catch (error: any) {
    logger.error('[NotificationWebhook] Slack send failed', { error });
    return { success: false, error: error.message };
  }
}

/**
 * Send Jira webhook to create issue
 */
export async function sendJiraWebhook(
  baseUrl: string,
  apiToken: string,
  projectKey: string,
  payload: NotificationPayload
): Promise<{ success: boolean; issueKey?: string; error?: string }> {
  const issue = formatJiraIssue(payload, projectKey);
  
  try {
    logger.info(`[NotificationWebhook] Creating Jira issue in project ${projectKey}: ${payload.title}`);
    const response = await fetch(`${baseUrl}/rest/api/2/issue`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`admin:${apiToken}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(issue),
    });
    if (!response.ok) {
      const body = await response.text();
      logger.error(`[NotificationWebhook] Jira responded ${response.status}: ${body}`);
      return { success: false, error: `Jira responded ${response.status}` };
    }
    const data = await response.json() as { key?: string };
    return { success: true, issueKey: data.key };
  } catch (error: any) {
    logger.error('[NotificationWebhook] Jira send failed', { error });
    return { success: false, error: error.message };
  }
}

/**
 * Send ServiceNow webhook to create incident
 */
export async function sendServiceNowWebhook(
  instanceUrl: string,
  username: string,
  password: string,
  payload: NotificationPayload
): Promise<{ success: boolean; incidentNumber?: string; error?: string }> {
  const incident = formatServiceNowIncident(payload);
  
  try {
    logger.info(`[NotificationWebhook] Creating ServiceNow incident: ${payload.title}`);
    const response = await fetch(`${instanceUrl}/api/now/table/incident`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(incident),
    });
    if (!response.ok) {
      const body = await response.text();
      logger.error(`[NotificationWebhook] ServiceNow responded ${response.status}: ${body}`);
      return { success: false, error: `ServiceNow responded ${response.status}` };
    }
    const data = await response.json() as { result?: { number?: string } };
    return { success: true, incidentNumber: data.result?.number };
  } catch (error: any) {
    logger.error('[NotificationWebhook] ServiceNow send failed', { error });
    return { success: false, error: error.message };
  }
}

/**
 * Generic webhook sender
 */
export async function sendWebhook(
  config: WebhookConfig,
  payload: any
): Promise<{ success: boolean; error?: string }> {
  if (!config.enabled) {
    return { success: false, error: 'Webhook is disabled' };
  }
  
  try {
    logger.info(`[NotificationWebhook] Sending generic webhook to: ${config.url.substring(0, 50)}...`);
    const response = await fetch(config.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.secret && { 'X-Webhook-Secret': config.secret }),
        ...config.headers,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      logger.error(`[NotificationWebhook] Generic webhook responded ${response.status}`);
      return { success: false, error: `Webhook responded ${response.status}` };
    }
    return { success: true };
  } catch (error: any) {
    logger.error('[NotificationWebhook] Generic webhook failed', { error });
    return { success: false, error: error.message };
  }
}

/**
 * Send notification to multiple channels
 */
export async function broadcastNotification(
  eventType: NotificationEventType,
  eventData: any,
  channels: {
    slack?: { webhookUrl: string };
    jira?: { baseUrl: string; apiToken: string; projectKey: string };
    serviceNow?: { instanceUrl: string; username: string; password: string };
  }
): Promise<{ results: Record<string, { success: boolean; error?: string }> }> {
  const template = NOTIFICATION_TEMPLATES[eventType];
  if (!template) {
    return { results: { error: { success: false, error: `Unknown event type: ${eventType}` } } };
  }
  
  const payload = template(eventData);
  const results: Record<string, { success: boolean; error?: string }> = {};
  
  if (channels.slack) {
    results.slack = await sendSlackNotification(channels.slack.webhookUrl, payload);
  }
  
  if (channels.jira) {
    results.jira = await sendJiraWebhook(
      channels.jira.baseUrl,
      channels.jira.apiToken,
      channels.jira.projectKey,
      payload
    );
  }
  
  if (channels.serviceNow) {
    results.serviceNow = await sendServiceNowWebhook(
      channels.serviceNow.instanceUrl,
      channels.serviceNow.username,
      channels.serviceNow.password,
      payload
    );
  }
  
  return { results };
}

/**
 * Get supported integrations list
 */
export function getSupportedIntegrations() {
  return {
    slack: {
      name: 'Slack',
      description: 'Send compliance notifications to Slack channels',
      configFields: ['webhookUrl'],
      supportedEvents: Object.values(NOTIFICATION_EVENTS),
    },
    jira: {
      name: 'Jira',
      description: 'Create Jira issues for compliance findings and incidents',
      configFields: ['baseUrl', 'apiToken', 'projectKey'],
      supportedEvents: [
        NOTIFICATION_EVENTS.AUDIT_FINDING_CREATED,
        NOTIFICATION_EVENTS.SECURITY_INCIDENT,
        NOTIFICATION_EVENTS.COMPLIANCE_THRESHOLD_BREACH,
      ],
    },
    serviceNow: {
      name: 'ServiceNow',
      description: 'Create ServiceNow incidents for compliance events',
      configFields: ['instanceUrl', 'username', 'password'],
      supportedEvents: [
        NOTIFICATION_EVENTS.SECURITY_INCIDENT,
        NOTIFICATION_EVENTS.INTEGRATION_FAILURE,
        NOTIFICATION_EVENTS.COMPLIANCE_THRESHOLD_BREACH,
      ],
    },
  };
}
