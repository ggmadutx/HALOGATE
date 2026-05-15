/**
 * Regulatory Horizon Scanning Automation
 *
 * This module implements automated monitoring of regulatory changes
 * across jurisdictions as defined in COMPLIANCE-SOP-005.
 *
 * Reference: COMPLIANCE-SOP-005
 */

import Parser from 'rss-parser';
import { db } from '../db';
import { auditLogs as auditLog, regulatoryUpdates, regulatoryImpactAnalysis } from '@shared/schema';
import { logger } from "../logger";

const parser = new Parser();

interface RSSFeed {
  url: string;
  name: string;
  jurisdiction: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

interface RegulatoryAlert {
  id: string;
  source: string;
  jurisdiction: string;
  title: string;
  link: string;
  published: Date;
  snippet: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  keywords: string[];
}

// RSS feeds to monitor
const RSS_FEEDS: RSSFeed[] = [
  // EU Regulators
  {
    url: 'https://edpb.europa.eu/rss.xml',
    name: 'European Data Protection Board',
    jurisdiction: 'EU',
    priority: 'CRITICAL'
  },
  // Add more feeds as needed
  // Note: Some feeds may require actual working URLs
];

// Privacy and blockchain keywords for filtering
const PRIVACY_KEYWORDS = [
  'privacy', 'GDPR', 'CCPA', 'data protection', 'personal data',
  'consent', 'data breach', 'right to erasure', 'DSAR',
  'data subject', 'controller', 'processor'
];

const BLOCKCHAIN_KEYWORDS = [
  'blockchain', 'cryptocurrency', 'virtual asset', 'VASP',
  'travel rule', 'MiCA', 'stablecoin', 'DeFi', 'NFT',
  'crypto', 'digital asset', 'smart contract'
];

const ALL_KEYWORDS = [...PRIVACY_KEYWORDS, ...BLOCKCHAIN_KEYWORDS];

/**
 * Main scanning function - run daily via cron
 */
export async function scanRegulatoryFeeds(): Promise<RegulatoryAlert[]> {
  logger.info('🔍 Starting regulatory horizon scan...');

  const alerts: RegulatoryAlert[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      logger.info(`Scanning: ${feed.name}`);
      const feedAlerts = await scanSingleFeed(feed);
      alerts.push(...feedAlerts);
    } catch (error) {
      logger.error(`Failed to parse ${feed.url}:`, error);

      // Log failure for monitoring
      await db.insert(auditLog).values({
        action: 'REGULATORY_SCAN_FAILED',
        entityType: 'system',
        entityId: feed.url,
        userId: 'SYSTEM',
        details: {
          feedName: feed.name,
          error: error instanceof Error ? error.message : String(error)
        },
        createdAt: new Date()
      });
    }
  }

  logger.info(`✅ Scan complete. Found ${alerts.length} relevant alerts.`);

  // Send digest email to legal team
  if (alerts.length > 0) {
    await sendAlertDigest(alerts);
  }

  // Store alerts in database for tracking
  await storeAlerts(alerts);

  return alerts;
}

/**
 * Scan a single RSS feed
 */
async function scanSingleFeed(feed: RSSFeed): Promise<RegulatoryAlert[]> {
  const alerts: RegulatoryAlert[] = [];

  try {
    const parsedFeed = await parser.parseURL(feed.url);

    for (const item of parsedFeed.items) {
      const relevanceCheck = checkRelevance(item.title || '', item.content || '');

      if (relevanceCheck.isRelevant) {
        const alert: RegulatoryAlert = {
          id: generateAlertId(feed.name, item.pubDate || ''),
          source: feed.name,
          jurisdiction: feed.jurisdiction,
          title: item.title || 'Untitled',
          link: item.link || '',
          published: new Date(item.pubDate || Date.now()),
          snippet: extractSnippet(item.content || ''),
          priority: determineAlertPriority(item.title || '', item.content || '', feed.priority),
          keywords: relevanceCheck.matchedKeywords
        };

        alerts.push(alert);
      }
    }
  } catch (error) {
    throw new Error(`Failed to scan feed ${feed.url}: ${error}`);
  }

  return alerts;
}

/**
 * Check if content is relevant based on keywords
 */
function checkRelevance(title: string, content: string): {
  isRelevant: boolean;
  matchedKeywords: string[];
} {
  const text = `${title} ${content}`.toLowerCase();
  const matchedKeywords: string[] = [];

  for (const keyword of ALL_KEYWORDS) {
    if (text.includes(keyword.toLowerCase())) {
      matchedKeywords.push(keyword);
    }
  }

  return {
    isRelevant: matchedKeywords.length > 0,
    matchedKeywords
  };
}

/**
 * Determine alert priority based on content and urgency indicators
 */
function determineAlertPriority(
  title: string,
  content: string,
  feedPriority: 'CRITICAL' | 'HIGH' | 'MEDIUM'
): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' {
  const text = `${title} ${content}`.toLowerCase();

  // Critical indicators
  const criticalIndicators = [
    'enforcement', 'fine', 'penalty', 'violation',
    'deadline', 'immediate', 'urgent', 'required by',
    'effective date', 'must comply'
  ];

  // High priority indicators
  const highIndicators = [
    'new regulation', 'amendment', 'guidance',
    'interpretation', 'clarification', 'update'
  ];

  // Check for critical indicators
  for (const indicator of criticalIndicators) {
    if (text.includes(indicator)) {
      return 'CRITICAL';
    }
  }

  // Check for high priority indicators
  for (const indicator of highIndicators) {
    if (text.includes(indicator)) {
      return 'HIGH';
    }
  }

  // Default to feed's base priority, or downgrade by one level
  if (feedPriority === 'CRITICAL') return 'HIGH';
  if (feedPriority === 'HIGH') return 'MEDIUM';
  return 'LOW';
}

/**
 * Extract a meaningful snippet from content
 */
function extractSnippet(content: string, maxLength: number = 300): string {
  // Strip HTML tags
  const text = content.replace(/<[^>]*>/g, '');

  // Trim to max length
  if (text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength) + '...';
}

/**
 * Generate unique alert ID
 */
function generateAlertId(source: string, date: string): string {
  const hash = require('crypto')
    .createHash('sha256')
    .update(`${source}-${date}`)
    .digest('hex')
    .substring(0, 8);

  return `REG-${hash}`;
}

/**
 * Send digest email to legal team
 */
async function sendAlertDigest(alerts: RegulatoryAlert[]): Promise<void> {
  const criticalAlerts = alerts.filter(a => a.priority === 'CRITICAL');
  const highAlerts = alerts.filter(a => a.priority === 'HIGH');

  logger.info('📧 Sending regulatory alert digest to legal team');
  logger.info(`   Critical: ${criticalAlerts.length}, High: ${highAlerts.length}`);

  // Sprint 2.1: Email service integration
  try {
    const { sendEmail } = await import('../services/emailService');

    // Get legal team emails from environment or config
    const legalTeamEmail = process.env.LEGAL_TEAM_EMAIL || 'legal@company.com';
    const dpoEmail = process.env.DPO_EMAIL || 'dpo@company.com';

    // Generate HTML email content
    const htmlContent = generateAlertDigestHtml(alerts, criticalAlerts, highAlerts);
    const textContent = generateAlertDigestText(alerts, criticalAlerts, highAlerts);

    await sendEmail({
      to: legalTeamEmail,
      cc: dpoEmail,
      subject: `Regulatory Horizon Scan: ${criticalAlerts.length} Critical, ${highAlerts.length} High Priority Alerts`,
      html: htmlContent,
      text: textContent
    });

    logger.info(`✅ Regulatory alert digest sent to ${legalTeamEmail}`);
  } catch (error) {
    logger.error('Failed to send regulatory alert digest:', error);
    // Don't throw - continue with Slack alerts even if email fails
  }

  // If critical alerts exist, send to Slack/Teams as well
  if (criticalAlerts.length > 0) {
    await sendSlackAlert(criticalAlerts);
  }
}

/**
 * Generate HTML email content for alert digest
 */
function generateAlertDigestHtml(
  all: RegulatoryAlert[],
  critical: RegulatoryAlert[],
  high: RegulatoryAlert[]
): string {
  const formatAlert = (alert: RegulatoryAlert) => `
    <div style="background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 4px solid ${
      alert.priority === 'CRITICAL' ? '#dc2626' : alert.priority === 'HIGH' ? '#ea580c' : '#6b7280'
    };">
      <h3 style="margin: 0 0 10px 0; color: #1a1a2e;">
        <span style="background: ${
          alert.priority === 'CRITICAL' ? '#dc2626' : alert.priority === 'HIGH' ? '#ea580c' : '#6b7280'
        }; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-right: 10px;">
          ${alert.priority}
        </span>
        ${alert.title}
      </h3>
      <p style="margin: 5px 0; color: #666; font-size: 14px;">
        <strong>${alert.source}</strong> • ${alert.jurisdiction} • ${alert.published.toLocaleDateString()}
      </p>
      <p style="margin: 10px 0 0 0; color: #333;">${alert.snippet}</p>
      <div style="margin-top: 10px;">
        ${alert.keywords.map(k => `<span style="background: #e5e7eb; padding: 2px 6px; border-radius: 3px; font-size: 11px; margin-right: 5px;">${k}</span>`).join('')}
      </div>
      <p style="margin: 10px 0 0 0;">
        <a href="${alert.link}" style="color: #1a1a2e; text-decoration: underline;">Read Full Article →</a>
      </p>
    </div>
  `;

  return `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <div style="background: #1a1a2e; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0;">Regulatory Horizon Scan Report</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9;">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div style="background: white; padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 10px;">
            Summary
          </h2>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px;">
            <div style="text-align: center; padding: 15px; background: #fef2f2; border-radius: 8px;">
              <div style="font-size: 32px; font-weight: bold; color: #dc2626;">${critical.length}</div>
              <div style="font-size: 14px; color: #666; text-transform: uppercase;">Critical</div>
            </div>
            <div style="text-align: center; padding: 15px; background: #fff7ed; border-radius: 8px;">
              <div style="font-size: 32px; font-weight: bold; color: #ea580c;">${high.length}</div>
              <div style="font-size: 14px; color: #666; text-transform: uppercase;">High</div>
            </div>
            <div style="text-align: center; padding: 15px; background: #f3f4f6; border-radius: 8px;">
              <div style="font-size: 32px; font-weight: bold; color: #6b7280;">${all.length}</div>
              <div style="font-size: 14px; color: #666; text-transform: uppercase;">Total</div>
            </div>
          </div>
        </div>

        ${critical.length > 0 ? `
          <h2 style="color: #dc2626; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">
            🚨 Critical Alerts
          </h2>
          ${critical.map(formatAlert).join('')}
        ` : ''}

        ${high.length > 0 ? `
          <h2 style="color: #ea580c; border-bottom: 2px solid #ea580c; padding-bottom: 10px; margin-top: 30px;">
            ⚠️ High Priority Alerts
          </h2>
          ${high.map(formatAlert).join('')}
        ` : ''}

        <div style="margin-top: 40px; padding: 20px; background: #f9fafb; border-radius: 8px;">
          <p style="margin: 0; color: #6b7280; font-size: 14px;">
            <strong>Next Steps:</strong> Review critical alerts immediately and assess impact on compliance posture.
            High priority alerts should be reviewed within 72 hours.
          </p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 12px;">
          <p>This is an automated regulatory horizon scan generated by Halogate</p>
          <p>For questions or to update scan parameters, contact your privacy team</p>
        </div>
      </div>
    </div>
  `;
}

/**
 * Generate plain text email content for alert digest
 */
function generateAlertDigestText(
  all: RegulatoryAlert[],
  critical: RegulatoryAlert[],
  high: RegulatoryAlert[]
): string {
  const formatAlert = (alert: RegulatoryAlert) => `
[${alert.priority}] ${alert.title}
Source: ${alert.source} | Jurisdiction: ${alert.jurisdiction} | Date: ${alert.published.toLocaleDateString()}
${alert.snippet}
Keywords: ${alert.keywords.join(', ')}
Link: ${alert.link}
---
`;

  return `
REGULATORY HORIZON SCAN REPORT
${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

SUMMARY
========
Critical Alerts: ${critical.length}
High Priority Alerts: ${high.length}
Total Alerts: ${all.length}

${critical.length > 0 ? `
CRITICAL ALERTS
================
${critical.map(formatAlert).join('\n')}
` : ''}

${high.length > 0 ? `
HIGH PRIORITY ALERTS
====================
${high.map(formatAlert).join('\n')}
` : ''}

Next Steps: Review critical alerts immediately and assess impact on compliance posture.
High priority alerts should be reviewed within 72 hours.

---
This is an automated regulatory horizon scan generated by Halogate
For questions or to update scan parameters, contact your privacy team
  `.trim();
}

/**
 * Send Slack alert for critical regulatory changes
 */
async function sendSlackAlert(alerts: RegulatoryAlert[]): Promise<void> {
  logger.info('💬 Sending Slack alert for critical regulatory changes');

  // Sprint 2.1: Slack webhook integration
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;

  if (!webhookUrl) {
    logger.warn('⚠️  SLACK_WEBHOOK_URL not configured, skipping Slack notification');
    return;
  }

  try {
    // Build Slack blocks message with rich formatting
    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `🚨 ${alerts.length} Critical Regulatory Alert${alerts.length > 1 ? 's' : ''}`,
          emoji: true
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Date:* ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
        }
      },
      {
        type: 'divider'
      }
    ];

    // Add each alert as a formatted block
    for (const alert of alerts.slice(0, 10)) { // Limit to 10 to avoid Slack API limits
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${alert.title}*\n\n${alert.snippet}\n\n*Source:* ${alert.source}\n*Jurisdiction:* ${alert.jurisdiction}\n*Keywords:* ${alert.keywords.slice(0, 5).join(', ')}\n\n<${alert.link}|Read Full Article →>`
        }
      });

      blocks.push({
        type: 'divider'
      });
    }

    // Add footer with action items
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '*Next Steps:*\n• Review all critical alerts immediately\n• Assess impact on current compliance posture\n• Update internal policies if needed\n• Brief legal team on significant changes'
      }
    });

    // Send to Slack
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🚨 ${alerts.length} Critical Regulatory Alerts Detected`,
        blocks: blocks
      })
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.status} ${response.statusText}`);
    }

    logger.info(`✅ Slack alert sent successfully (${alerts.length} critical alerts)`);
  } catch (error) {
    logger.error('Failed to send Slack alert:', error);
    // Log failure but don't throw - alerting is best-effort
    await db.insert(auditLog).values({
      action: 'SLACK_ALERT_FAILED',
      entityType: 'system',
      entityId: 'regulatory-scanner',
      userId: 'SYSTEM',
      details: {
        error: error instanceof Error ? error.message : String(error),
        alertCount: alerts.length
      },
      createdAt: new Date()
    });
  }
}

/**
 * Store alerts in database for tracking
 */
async function storeAlerts(alerts: RegulatoryAlert[]): Promise<void> {
  for (const alert of alerts) {
    try {
      // 1. Log to Audit Log
      await db.insert(auditLog).values({
        action: 'REGULATORY_ALERT_DETECTED',
        entityType: 'regulatory_change',
        entityId: alert.id,
        userId: 'SYSTEM',
        details: {
          source: alert.source,
          jurisdiction: alert.jurisdiction,
          title: alert.title,
          link: alert.link,
          priority: alert.priority,
          keywords: alert.keywords
        },
        createdAt: new Date()
      });

      // 2. Insert into Regulatory Updates
      const [update] = await db.insert(regulatoryUpdates).values({
        regulation: alert.jurisdiction as any, // Simple mapping for V1
        title: alert.title,
        summary: alert.snippet,
        fullContent: alert.snippet,
        sourceUrl: alert.link,
        publishedDate: alert.published,
        impactLevel: alert.priority === 'CRITICAL' ? 'high' : alert.priority === 'HIGH' ? 'medium' : 'low',
        regions: [alert.jurisdiction],
        tags: alert.keywords,
        status: 'new'
      }).returning();

      // 3. Create initial Impact Analysis (Pending review)
      if (update) {
        await db.insert(regulatoryImpactAnalysis).values({
          updateId: update.id,
          riskAssessment: `Automated scan detected ${alert.priority} priority update from ${alert.source}.`,
          status: 'pending',
          actionRequired: alert.priority === 'CRITICAL'
        });
      }
    } catch (error) {
      logger.error(`Failed to store alert ${alert.id}:`, error);
    }
  }
}

/**
 * Analyze enforcement trends
 * Run quarterly to generate enforcement report
 */
export async function analyzeEnforcementTrends(): Promise<void> {
  logger.info('📊 Analyzing enforcement trends...');

  // Sprint 2.1: Enforcement database query and report generation
  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);
  const period = `Q${currentQuarter} ${currentYear}`;

  try {
    // Query audit log for enforcement-related actions from this quarter
    const quarterStart = new Date(currentYear, (currentQuarter - 1) * 3, 1);
    const quarterEnd = new Date(currentYear, currentQuarter * 3, 0);

    // Aggregate fine data from regulatory alerts marked as enforcement
    const enforcementActions = await db.query.auditLog.findMany({
      where: (auditLog, { and, gte, lte, like }) => and(
        gte(auditLog.createdAt, quarterStart),
        lte(auditLog.createdAt, quarterEnd),
        like(auditLog.action, '%ENFORCEMENT%')
      ),
      orderBy: (auditLog, { desc }) => [desc(auditLog.createdAt)]
    });

    // Aggregate regulatory alerts for enforcement trends
    const regulatoryAlerts = await db.query.auditLog.findMany({
      where: (auditLog, { and, gte, lte, eq }) => and(
        gte(auditLog.createdAt, quarterStart),
        lte(auditLog.createdAt, quarterEnd),
        eq(auditLog.action, 'REGULATORY_ALERT_DETECTED')
      )
    });

    // Extract enforcement data from alert details
    const fineData = regulatoryAlerts
      .filter(alert => {
        const details = alert.details as any;
        return details?.keywords?.some((k: string) =>
          ['fine', 'penalty', 'enforcement', 'violation'].includes(k.toLowerCase())
        );
      })
      .map(alert => {
        const details = alert.details as any;
        return {
          title: details?.title || 'Unknown',
          jurisdiction: details?.jurisdiction || 'Unknown',
          priority: details?.priority || 'MEDIUM',
          link: details?.link || ''
        };
      });

    // Calculate statistics
    const totalEnforcementActions = enforcementActions.length;
    const totalRegulatoryAlerts = regulatoryAlerts.length;
    const totalFineAlerts = fineData.length;

    // Identify top violation categories (from keywords)
    const violationKeywords = new Map<string, number>();
    regulatoryAlerts.forEach(alert => {
      const details = alert.details as any;
      if (details?.keywords) {
        details.keywords.forEach((keyword: string) => {
          const count = violationKeywords.get(keyword) || 0;
          violationKeywords.set(keyword, count + 1);
        });
      }
    });

    const topViolations = Array.from(violationKeywords.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([keyword, count]) => `${keyword} (${count})`);

    // Notable cases (critical priority alerts)
    const notableCases = regulatoryAlerts
      .filter(alert => {
        const details = alert.details as any;
        return details?.priority === 'CRITICAL';
      })
      .slice(0, 5)
      .map(alert => {
        const details = alert.details as any;
        return {
          title: details?.title || 'Unknown',
          source: details?.source || 'Unknown',
          jurisdiction: details?.jurisdiction || 'Unknown',
          date: alert.createdAt,
          link: details?.link || ''
        };
      });

    // Generate recommendations based on trends
    const recommendations: string[] = [];

    if (totalFineAlerts > 5) {
      recommendations.push('High enforcement activity detected - review compliance controls');
    }

    if (violationKeywords.has('GDPR') || violationKeywords.has('privacy')) {
      recommendations.push('Increase focus on GDPR compliance and privacy controls');
    }

    if (violationKeywords.has('blockchain') || violationKeywords.has('crypto')) {
      recommendations.push('Monitor MiCA and crypto regulatory developments closely');
    }

    if (totalEnforcementActions === 0 && totalRegulatoryAlerts > 10) {
      recommendations.push('Consider implementing proactive compliance monitoring');
    }

    if (recommendations.length === 0) {
      recommendations.push('Continue current compliance monitoring practices');
    }

    // Build comprehensive report
    const report = {
      period,
      quarterStart: quarterStart.toISOString().split('T')[0],
      quarterEnd: quarterEnd.toISOString().split('T')[0],
      totalEnforcementActions,
      totalRegulatoryAlerts,
      totalFineAlerts,
      averageFineAlertsPerMonth: Math.round((totalFineAlerts / 3) * 10) / 10,
      topViolations,
      notableCases,
      recommendations,
      generatedAt: new Date()
    };

    logger.info('Enforcement Trends Report:', report);
    logger.info(`  Total Enforcement Actions: ${totalEnforcementActions}`);
    logger.info(`  Total Regulatory Alerts: ${totalRegulatoryAlerts}`);
    logger.info(`  Fine-Related Alerts: ${totalFineAlerts}`);
    logger.info(`  Top Violations: ${topViolations.slice(0, 3).join(', ')}`);

    // Store report in audit log
    await db.insert(auditLog).values({
      action: 'ENFORCEMENT_TRENDS_REPORT',
      entityType: 'system',
      entityId: `ENFORCEMENT-${period}`,
      userId: 'SYSTEM',
      details: report,
      createdAt: new Date()
    });

    // Send report email to compliance team
    await sendEnforcementReportEmail(report);

    logger.info(`✅ Enforcement trends report generated for ${period}`);
  } catch (error) {
    logger.error('Failed to analyze enforcement trends:', error);
    throw error;
  }
}

/**
 * Send enforcement trends report email
 */
async function sendEnforcementReportEmail(report: any): Promise<void> {
  try {
    const { sendEmail } = await import('../services/emailService');

    const complianceEmail = process.env.COMPLIANCE_TEAM_EMAIL || 'compliance@company.com';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
        <div style="background: #1a1a2e; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">Enforcement Trends Report</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">${report.period}</p>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.7;">${report.quarterStart} to ${report.quarterEnd}</p>
        </div>

        <div style="background: white; padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
          <h2 style="color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 10px;">Executive Summary</h2>

          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 20px 0;">
            <div style="padding: 15px; background: #f3f4f6; border-radius: 8px;">
              <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${report.totalEnforcementActions}</div>
              <div style="font-size: 14px; color: #666;">Enforcement Actions</div>
            </div>
            <div style="padding: 15px; background: #f3f4f6; border-radius: 8px;">
              <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${report.totalRegulatoryAlerts}</div>
              <div style="font-size: 14px; color: #666;">Regulatory Alerts</div>
            </div>
            <div style="padding: 15px; background: #fef2f2; border-radius: 8px;">
              <div style="font-size: 24px; font-weight: bold; color: #dc2626;">${report.totalFineAlerts}</div>
              <div style="font-size: 14px; color: #666;">Fine-Related Alerts</div>
            </div>
            <div style="padding: 15px; background: #f3f4f6; border-radius: 8px;">
              <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${report.averageFineAlertsPerMonth}</div>
              <div style="font-size: 14px; color: #666;">Avg Per Month</div>
            </div>
          </div>

          <h2 style="color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 10px; margin-top: 30px;">Top Violation Categories</h2>
          <ul style="color: #333; line-height: 1.8;">
            ${report.topViolations.map((v: string) => `<li>${v}</li>`).join('')}
          </ul>

          ${report.notableCases.length > 0 ? `
            <h2 style="color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 10px; margin-top: 30px;">Notable Cases</h2>
            ${report.notableCases.map((c: any) => `
              <div style="background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 4px solid #dc2626;">
                <h3 style="margin: 0 0 10px 0; color: #1a1a2e;">${c.title}</h3>
                <p style="margin: 5px 0; color: #666; font-size: 14px;">
                  <strong>${c.source}</strong> • ${c.jurisdiction} • ${new Date(c.date).toLocaleDateString()}
                </p>
                ${c.link ? `<p><a href="${c.link}" style="color: #1a1a2e;">Read More →</a></p>` : ''}
              </div>
            `).join('')}
          ` : ''}

          <h2 style="color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 10px; margin-top: 30px;">Recommendations</h2>
          <ul style="color: #333; line-height: 1.8;">
            ${report.recommendations.map((r: string) => `<li>${r}</li>`).join('')}
          </ul>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 12px;">
            <p>Enforcement Trends Report generated by Halogate</p>
            <p>Report ID: ENFORCEMENT-${report.period}</p>
          </div>
        </div>
      </div>
    `;

    await sendEmail({
      to: complianceEmail,
      subject: `Quarterly Enforcement Trends Report - ${report.period}`,
      html: htmlContent,
      text: `Enforcement Trends Report - ${report.period}\n\nTotal Enforcement Actions: ${report.totalEnforcementActions}\nTotal Regulatory Alerts: ${report.totalRegulatoryAlerts}\nFine-Related Alerts: ${report.totalFineAlerts}\n\nTop Violations:\n${report.topViolations.join('\n')}\n\nRecommendations:\n${report.recommendations.join('\n')}`
    });

    logger.info(`✅ Enforcement trends report emailed to ${complianceEmail}`);
  } catch (error) {
    logger.error('Failed to send enforcement trends report email:', error);
    // Don't throw - report generation succeeded even if email fails
  }
}

/**
 * Check for updates to specific regulations
 * Useful for monitoring known important laws
 */
export async function checkSpecificRegulation(
  regulationName: string
): Promise<RegulatoryAlert[]> {
  logger.info(`🔍 Checking for updates to: ${regulationName}`);

  // Build keyword list from the regulation name (e.g. "GDPR" → ["gdpr"],
  // "MiCA regulation" → ["mica", "regulation"])
  const keywords = regulationName
    .toLowerCase()
    .split(/[\s\-_/]+/)
    .filter(k => k.length > 2);

  const results: RegulatoryAlert[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsedFeed = await parser.parseURL(feed.url);

      for (const item of parsedFeed.items) {
        const text = `${item.title || ''} ${item.content || ''}`.toLowerCase();
        const matched = keywords.filter(k => text.includes(k));

        if (matched.length > 0) {
          results.push({
            id: generateAlertId(feed.name, item.pubDate || ''),
            source: feed.name,
            jurisdiction: feed.jurisdiction,
            title: item.title || 'Untitled',
            link: item.link || '',
            published: new Date(item.pubDate || Date.now()),
            snippet: extractSnippet(item.content || ''),
            priority: determineAlertPriority(item.title || '', item.content || '', feed.priority),
            keywords: matched,
          });
        }
      }
    } catch (error) {
      logger.warn(`Failed to scan feed ${feed.url} for "${regulationName}":`, error);
    }
  }

  logger.info(`✅ Found ${results.length} alerts for: ${regulationName}`);
  return results;
}

// Export for use in cron jobs
export default {
  scanRegulatoryFeeds,
  analyzeEnforcementTrends,
  checkSpecificRegulation
};
