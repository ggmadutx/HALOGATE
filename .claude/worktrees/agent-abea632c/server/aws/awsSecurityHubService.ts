/**
 * AWS Security Hub Service
 * 
 * Production-grade Security Hub integration for compliance and security posture
 * - List and manage enabled security standards
 * - Track security findings and compliance controls
 * - Aggregate findings by severity and type
 * - Generate compliance scores and insights
 * - Manage finding status and remediation
 */

import {
  SecurityHubClient,
  DescribeStandardsCommand,
  DescribeStandardsControlsCommand,
  GetFindingsCommand,
  BatchUpdateFindingsCommand,
  GetInsightsCommand,
  GetInsightResultsCommand,
} from "@aws-sdk/client-securityhub";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSSecurityHubConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface SecurityStandard {
  arn: string;
  name: string;
  description?: string;
  enabled: boolean;
}

export interface SecurityControl {
  controlId: string;
  standardArn: string;
  title: string;
  description?: string;
  remediationUrl?: string;
  severity?: string;
}

export interface SecurityFinding {
  id: string;
  arn: string;
  title: string;
  description?: string;
  resourceType: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";
  status: "NEW" | "NOTIFIED" | "SUPPRESSED" | "RESOLVED";
  recordState: "ACTIVE" | "ARCHIVED";
  complianceStatus?: "PASSED" | "FAILED" | "WARNING";
  createdAt: Date;
  updatedAt: Date;
  sourceUrl?: string;
  remediation?: {
    text?: string;
    url?: string;
    recommendation?: {
      text?: string;
      url?: string;
    };
  };
}

export interface FindingAggregation {
  bySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  };
  byStatus: {
    new: number;
    notified: number;
    suppressed: number;
    resolved: number;
  };
  byResourceType: Record<string, number>;
  total: number;
  timestamp: Date;
}

export interface FindingFilters {
  severity?: ("CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL")[];
  status?: ("NEW" | "NOTIFIED" | "SUPPRESSED" | "RESOLVED")[];
  recordState?: ("ACTIVE" | "ARCHIVED")[];
  complianceStatus?: ("PASSED" | "FAILED")[];
  resourceType?: string[];
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
  maxResults?: number;
}

export interface FindingUpdate {
  findingId?: string;
  recordId?: string;
  status?: "NEW" | "NOTIFIED" | "SUPPRESSED" | "RESOLVED";
  recordState?: "ACTIVE" | "ARCHIVED";
  note?: {
    text: string;
    updatedBy: string;
  };
}

export interface SecurityInsight {
  arn: string;
  name: string;
  filters?: Record<string, unknown>;
  groupByAttribute?: string;
}

export interface InsightResult {
  insightArn: string;
  groupByAttributeValue?: string;
  resourceIdCount?: number;
  resultValues?: Array<{
    count: number;
    groupByAttributeValue?: string;
  }>;
}

export interface ComplianceScore {
  overallScore: number;
  standardScores: Array<{
    standardArn: string;
    standardName: string;
    score: number;
    controlsPassed: number;
    controlsFailed: number;
    controlsTotal: number;
  }>;
  severity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  };
  timestamp: Date;
}

export interface SecurityHubOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSSecurityHubService {
  private securityHubClient: SecurityHubClient | null = null;
  private config: AWSSecurityHubConfig | null = null;
  private auditLog: SecurityHubOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeSecurityHub({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[AWSSecurityHubService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[AWSSecurityHubService] Waiting for configuration - missing AWS credentials"
      );
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeSecurityHub(config: AWSSecurityHubConfig): void {
    this.config = config;

    const clientConfig = {
      region: config.region,
      ...(config.accessKeyId && config.secretAccessKey
        ? {
            credentials: {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            },
          }
        : {}),
    };

    this.securityHubClient = new SecurityHubClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSSecurityHubService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: SecurityHubOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): SecurityHubOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Get list of enabled security standards
   */
  async getEnabledStandards(): Promise<SecurityStandard[]> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const command = new DescribeStandardsCommand({});
      const response = await this.securityHubClient.send(command);

      const standards: SecurityStandard[] = (response.Standards || []).map((s: any) => ({
        arn: s.StandardsArn || "",
        name: s.Name || "",
        description: s.Description,
        enabled: true,
      }));

      this.logOperation("GetEnabledStandards", true, undefined, {
        count: standards.length,
      });

      return standards;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetEnabledStandards", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get security controls for a specific standard
   */
  async getSecurityStandardsControls(standardArn: string): Promise<SecurityControl[]> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const command = new DescribeStandardsControlsCommand({
        StandardsSubscriptionArn: standardArn,
      });
      const response = await this.securityHubClient.send(command);

      const controls: SecurityControl[] = (response.Controls || []).map((c: any) => ({
        controlId: c.ControlId || "",
        standardArn: standardArn,
        title: c.Title || "",
        description: c.Description,
        remediationUrl: c.RemediationUrl,
        severity: c.SeverityRating,
      }));

      this.logOperation("GetSecurityStandardsControls", true, undefined, {
        standardArn,
        count: controls.length,
      });

      return controls;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetSecurityStandardsControls", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get security findings with filters
   */
  async getFindings(filters?: FindingFilters): Promise<SecurityFinding[]> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const filterCriteria: Record<string, unknown> = {};

      if (filters?.severity && filters.severity.length > 0) {
        filterCriteria.SeverityLabel = {
          Value: filters.severity,
          Comparison: "EQUALS",
        };
      }

      if (filters?.status && filters.status.length > 0) {
        filterCriteria.RecordState = {
          Value: filters.status,
          Comparison: "EQUALS",
        };
      }

      if (filters?.recordState && filters.recordState.length > 0) {
        filterCriteria.RecordState = {
          Value: filters.recordState,
          Comparison: "EQUALS",
        };
      }

      if (filters?.complianceStatus && filters.complianceStatus.length > 0) {
        filterCriteria.ComplianceStatus = {
          Value: filters.complianceStatus,
          Comparison: "EQUALS",
        };
      }

      if (filters?.resourceType && filters.resourceType.length > 0) {
        filterCriteria.ResourceType = {
          Value: filters.resourceType,
          Comparison: "EQUALS",
        };
      }

      if (filters?.dateRange) {
        filterCriteria.FirstObservedAt = {
          Start: filters.dateRange.startDate.toISOString(),
          End: filters.dateRange.endDate.toISOString(),
        };
      }

      const command = new GetFindingsCommand({
        Filters: filterCriteria as any,
        MaxResults: filters?.maxResults || 100,
      });

      const response = await this.securityHubClient.send(command);

      const findings: SecurityFinding[] = (response.Findings || []).map((f: any) => ({
        id: f.Id || "",
        arn: f.Arn || "",
        title: f.Title || "",
        description: f.Description,
        resourceType: f.ResourceType || "",
        severity: (f.SeverityLabel as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL") || "LOW",
        status: (f.Workflow?.Status as "NEW" | "NOTIFIED" | "SUPPRESSED" | "RESOLVED") || "NEW",
        recordState: (f.RecordState as "ACTIVE" | "ARCHIVED") || "ACTIVE",
        complianceStatus: f.Compliance?.Status as "PASSED" | "FAILED" | undefined,
        createdAt: f.FirstObservedAt ? new Date(f.FirstObservedAt) : new Date(),
        updatedAt: f.LastObservedAt ? new Date(f.LastObservedAt) : new Date(),
        sourceUrl: f.SourceUrl,
        remediation: f.Remediation
          ? {
              text: f.Remediation.Recommendation?.Text,
              url: f.Remediation.Recommendation?.Url,
              recommendation: {
                text: f.Remediation.Recommendation?.Text,
                url: f.Remediation.Recommendation?.Url,
              },
            }
          : undefined,
      }));

      this.logOperation("GetFindings", true, undefined, {
        count: findings.length,
      });

      return findings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFindings", false, errorMessage);
      throw error;
    }
  }

  /**
   * Aggregate findings by severity and type
   */
  async getFindingAggregations(): Promise<FindingAggregation> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const findings = await this.getFindings({
        maxResults: 10000,
      });

      const aggregation: FindingAggregation = {
        bySeverity: {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          informational: 0,
        },
        byStatus: {
          new: 0,
          notified: 0,
          suppressed: 0,
          resolved: 0,
        },
        byResourceType: {},
        total: findings.length,
        timestamp: new Date(),
      };

      findings.forEach((f) => {
        const severity = f.severity.toLowerCase();
        if (severity in aggregation.bySeverity) {
          aggregation.bySeverity[severity as keyof typeof aggregation.bySeverity]++;
        }

        const status = f.status.toLowerCase();
        if (status in aggregation.byStatus) {
          aggregation.byStatus[status as keyof typeof aggregation.byStatus]++;
        }

        if (f.resourceType) {
          aggregation.byResourceType[f.resourceType] =
            (aggregation.byResourceType[f.resourceType] || 0) + 1;
        }
      });

      this.logOperation("GetFindingAggregations", true, undefined, {
        total: findings.length,
      });

      return aggregation;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFindingAggregations", false, errorMessage);
      throw error;
    }
  }

  /**
   * Batch update finding status
   */
  async batchUpdateFindings(
    findingIds: Array<string | { id: string; productArn: string }>,
    updates: FindingUpdate
  ): Promise<{ successful: number; failed: number; errors: { id: string; error: string }[] }> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const command = new BatchUpdateFindingsCommand({
        FindingIdentifiers: findingIds.map((item) => {
          if (typeof item === "string") {
            // If only string ID is provided, extract ProductArn from ARN if available
            // For now, we'll use a default ARN format - users should preferably pass objects with productArn
            return {
              Id: item,
              ProductArn: `arn:aws:securityhub:us-east-1::product/aws/securityhub`,
            };
          }
          return {
            Id: item.id,
            ProductArn: item.productArn,
          };
        }) as any,
        Note: updates.note
          ? {
              Text: updates.note.text,
              UpdatedBy: updates.note.updatedBy,
            }
          : undefined,
        Workflow: updates.status
          ? {
              Status: updates.status,
            }
          : undefined,
      } as any);

      const response = await this.securityHubClient.send(command);
      const responseAny = response as any;

      const successful = responseAny.ProcessedFindings?.length || 0;
      const failed = responseAny.UnprocessedFindings?.length || 0;
      const errors = (responseAny.UnprocessedFindings || []).map((u: any) => ({
        id: u.FindingIdentifier?.Id || "unknown",
        error: u.ErrorCode || "Unknown error",
      }));

      this.logOperation("BatchUpdateFindings", true, undefined, {
        successful,
        failed,
        count: findingIds.length,
      });

      return { successful, failed, errors };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("BatchUpdateFindings", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get security insights
   */
  async getInsights(): Promise<SecurityInsight[]> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const command = new GetInsightsCommand({});
      const response = await this.securityHubClient.send(command);

      const insights: SecurityInsight[] = (response.Insights || []).map((i: any) => ({
        arn: i.InsightArn || "",
        name: i.Name || "",
        filters: i.Filters as Record<string, unknown> | undefined,
        groupByAttribute: i.GroupByAttribute,
      }));

      this.logOperation("GetInsights", true, undefined, {
        count: insights.length,
      });

      return insights;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetInsights", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get results for a specific insight
   */
  async getInsightResults(insightArn: string): Promise<InsightResult[]> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const command = new GetInsightResultsCommand({
        InsightArn: insightArn,
      });
      const response = await this.securityHubClient.send(command);

      const responseAny = response as any;
      const resultValues = (responseAny.InsightResults?.ResultValues || []).map((rv: any) => ({
        count: rv.Count || 0,
        groupByAttributeValue: rv.GroupByAttributeValue,
      }));

      const results: InsightResult[] = [
        {
          insightArn,
          resourceIdCount: responseAny.InsightResults?.TotalCount,
          resultValues,
        },
      ];

      this.logOperation("GetInsightResults", true, undefined, {
        insightArn,
      });

      return results;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetInsightResults", false, errorMessage);
      throw error;
    }
  }

  /**
   * Calculate overall compliance score
   */
  async getComplianceScore(): Promise<ComplianceScore> {
    if (!this.securityHubClient) throw new Error("AWS Security Hub not initialized");

    try {
      const standards = await this.getEnabledStandards();
      const aggregations = await this.getFindingAggregations();

      const standardScores = await Promise.all(
        standards.map(async (standard) => {
          const controls = await this.getSecurityStandardsControls(standard.arn);
          const findings = await this.getFindings({
            resourceType: [],
          });

          const controlsPassed = findings.filter(
            (f) => f.complianceStatus === "PASSED"
          ).length;
          const controlsFailed = findings.filter(
            (f) => f.complianceStatus === "FAILED"
          ).length;
          const controlsTotal = controls.length || 1;

          const score =
            controlsTotal > 0
              ? Math.round((controlsPassed / controlsTotal) * 100)
              : 0;

          return {
            standardArn: standard.arn,
            standardName: standard.name,
            score,
            controlsPassed,
            controlsFailed,
            controlsTotal,
          };
        })
      );

      const totalScore =
        standardScores.length > 0
          ? Math.round(
              standardScores.reduce((sum, s) => sum + s.score, 0) /
                standardScores.length
            )
          : 0;

      const complianceScore: ComplianceScore = {
        overallScore: totalScore,
        standardScores,
        severity: aggregations.bySeverity,
        timestamp: new Date(),
      };

      this.logOperation("GetComplianceScore", true, undefined, {
        overallScore: totalScore,
      });

      return complianceScore;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetComplianceScore", false, errorMessage);
      throw error;
    }
  }

  getStatus(): {
    initialized: boolean;
    hasCredentials: boolean;
    region: string | null;
    operationsLogged: number;
  } {
    return {
      initialized: this.initialized,
      hasCredentials: this.hasCredentials(),
      region: this.config?.region || null,
      operationsLogged: this.auditLog.length,
    };
  }
}

// Export singleton instance
const awsSecurityHubService = new AWSSecurityHubService();

export { awsSecurityHubService };
export default awsSecurityHubService;
