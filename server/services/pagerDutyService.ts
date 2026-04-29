import axios from 'axios';
import { logger } from "../logger";

interface PagerDutyAlert {
  title: string;
  description: string;
  severity: 'critical' | 'error' | 'warning' | 'info';
  source?: string;
  component?: string;
  group?: string;
  customDetails?: Record<string, any>;
}

interface PagerDutyResult {
  success: boolean;
  incidentKey?: string;
  message?: string;
  error?: string;
}

type AlertSeverity = 'critical' | 'error' | 'warning' | 'info';

class PagerDutyService {
  private integrationKey: string;
  private apiUrl: string;
  private isConfigured: boolean;
  private routingKey: string;

  constructor() {
    this.integrationKey = process.env.PAGERDUTY_INTEGRATION_KEY || '';
    this.routingKey = process.env.PAGERDUTY_ROUTING_KEY || '';
    this.apiUrl = 'https://events.pagerduty.com/v2';

    this.isConfigured = !!(this.integrationKey || this.routingKey);

    if (this.isConfigured) {
      logger.info('✓ PagerDuty service initialized');
    } else {
      logger.info('ℹ️  PagerDuty alerting: Available with PagerDuty subscription');
    }
  }

  /**
   * Trigger an alert/incident in PagerDuty
   */
  async triggerAlert(alert: PagerDutyAlert): Promise<PagerDutyResult> {
    if (!this.isConfigured) {
      logger.info(`[PagerDuty] Alert queued (mock): ${alert.title}`);
      return {
        success: true,
        message: 'Alert logged (PagerDuty not configured)',
        incidentKey: `mock-${Date.now()}`
      };
    }

    try {
      const payload = {
        routing_key: this.routingKey || this.integrationKey,
        event_action: 'trigger',
        dedup_key: `${alert.source || 'app'}-${Date.now()}`,
        payload: {
          summary: alert.title,
          source: alert.source || 'HaloGate Platform',
          severity: alert.severity,
          timestamp: new Date().toISOString(),
          component: alert.component,
          group: alert.group,
          custom_details: {
            description: alert.description,
            ...alert.customDetails
          }
        }
      };

      const response = await axios.post(
        `${this.apiUrl}/enqueue`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.pagerduty+json;version=2'
          }
        }
      );

      logger.info(`✅ PagerDuty alert triggered: ${alert.title}`);

      return {
        success: true,
        incidentKey: response.data.dedup_key,
        message: response.data.message
      };
    } catch (error: any) {
      logger.error('Failed to trigger PagerDuty alert:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Acknowledge an alert
   */
  async acknowledgeAlert(dedupKey: string): Promise<PagerDutyResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        error: 'PagerDuty not configured'
      };
    }

    try {
      const payload = {
        routing_key: this.routingKey || this.integrationKey,
        event_action: 'acknowledge',
        dedup_key: dedupKey
      };

      const response = await axios.post(
        `${this.apiUrl}/enqueue`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.pagerduty+json;version=2'
          }
        }
      );

      logger.info(`✅ PagerDuty alert acknowledged: ${dedupKey}`);

      return {
        success: true,
        message: response.data.message
      };
    } catch (error: any) {
      logger.error('Failed to acknowledge PagerDuty alert:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Resolve an alert
   */
  async resolveAlert(dedupKey: string): Promise<PagerDutyResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        error: 'PagerDuty not configured'
      };
    }

    try {
      const payload = {
        routing_key: this.routingKey || this.integrationKey,
        event_action: 'resolve',
        dedup_key: dedupKey
      };

      const response = await axios.post(
        `${this.apiUrl}/enqueue`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.pagerduty+json;version=2'
          }
        }
      );

      logger.info(`✅ PagerDuty alert resolved: ${dedupKey}`);

      return {
        success: true,
        message: response.data.message
      };
    } catch (error: any) {
      logger.error('Failed to resolve PagerDuty alert:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Trigger a critical alert (high priority)
   */
  async triggerCriticalAlert(
    title: string,
    description: string,
    details?: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerAlert({
      title,
      description,
      severity: 'critical',
      source: 'HaloGate Platform',
      customDetails: details
    });
  }

  /**
   * Trigger an error alert
   */
  async triggerErrorAlert(
    title: string,
    description: string,
    details?: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerAlert({
      title,
      description,
      severity: 'error',
      source: 'HaloGate Platform',
      customDetails: details
    });
  }

  /**
   * Trigger a warning alert
   */
  async triggerWarningAlert(
    title: string,
    description: string,
    details?: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerAlert({
      title,
      description,
      severity: 'warning',
      source: 'HaloGate Platform',
      customDetails: details
    });
  }

  /**
   * Trigger alert for AI quality issues
   */
  async triggerAIQualityAlert(
    metric: string,
    value: number,
    threshold: number,
    details: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerCriticalAlert(
      `AI Quality Alert: ${metric} Degradation`,
      `${metric} has fallen to ${value}, below threshold of ${threshold}`,
      {
        metric,
        currentValue: value,
        threshold,
        ...details
      }
    );
  }

  /**
   * Trigger alert for system failures
   */
  async triggerSystemFailureAlert(
    component: string,
    error: string,
    details?: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerCriticalAlert(
      `System Failure: ${component}`,
      error,
      {
        component,
        error,
        ...details
      }
    );
  }

  /**
   * Trigger alert for security incidents
   */
  async triggerSecurityAlert(
    incidentType: string,
    description: string,
    details?: Record<string, any>
  ): Promise<PagerDutyResult> {
    return this.triggerCriticalAlert(
      `Security Alert: ${incidentType}`,
      description,
      {
        incidentType,
        ...details
      }
    );
  }

  /**
   * Check if PagerDuty is configured
   */
  isEnabled(): boolean {
    return this.isConfigured;
  }

  /**
   * Test the PagerDuty integration
   */
  async testConnection(): Promise<PagerDutyResult> {
    return this.triggerAlert({
      title: 'PagerDuty Integration Test',
      description: 'This is a test alert to verify PagerDuty integration is working correctly.',
      severity: 'info',
      source: 'HaloGate Platform - Integration Test'
    });
  }
}

// Singleton instance
export const pagerDutyService = new PagerDutyService();

export default pagerDutyService;
