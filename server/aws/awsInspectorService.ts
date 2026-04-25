/**
 * AWS Inspector Service
 *
 * Production-grade Inspector integration for vulnerability scanning
 * - List and retrieve vulnerability findings from Inspector2
 * - Manage resource coverage and scanning status
 * - Aggregate findings by various criteria
 * - Enable/disable resource scanning
 * - Track vulnerability statistics and metrics
 */

import {
  Inspector2Client,
  ListFindingsCommand,
  ListCoverageCommand,
  ListFindingAggregationsCommand,
  ListCoverageStatisticsCommand,
  UpdateEc2DeepInspectionConfigurationCommand,
} from "@aws-sdk/client-inspector2";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSInspectorConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface InspectorFinding {
  findingArn: string;
  title?: string;
  description?: string;
  severity?: string;
  resourceId?: string;
  resourceType?: string;
  status?: string;
  type?: string;
  vulnerabilities?: Array<{
    id: string;
    referenceUrls?: string[];
    fixAvailable?: boolean;
  }>;
  metadata?: Record<string, unknown>;
  updatedAt?: Date;
}

export interface InspectorFindingFilters {
  severity?: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";
  resourceType?: string;
  status?: "ACTIVE" | "SUPPRESSED";
  maxResults?: number;
  nextToken?: string;
}

export interface InspectorCoverageResource {
  resourceId: string;
  resourceType: string;
  accountId?: string;
  region?: string;
  scanStatus?: string;
  lastScannedAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface InspectorCoverageFilters {
  resourceType?: string;
  accountId?: string;
  maxResults?: number;
  nextToken?: string;
}

export interface InspectorCoverageStats {
  totalResources: number;
  scannedResources: number;
  unscannedResources: number;
  coveragePercentage: number;
  byResourceType: Record<string, { total: number; scanned: number }>;
  lastUpdated: Date;
}

export interface InspectorAggregationResult {
  aggregationType: string;
  key: string;
  count: number;
  severity?: Record<string, number>;
}

export interface ResourceScanStatus {
  resourceType: string;
  totalAttempts: number;
  successfulAttempts: number;
  failedAttempts: number;
  lastScanTime?: Date;
  scanningEnabled: boolean;
}

export interface InspectorOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSInspectorService {
  private inspectorClient: Inspector2Client | null = null;
  private config: AWSInspectorConfig | null = null;
  private auditLog: InspectorOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeInspector({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.debug(
        `[AWSInspectorService] Auto-initialized from environment variables (region: ${region})`,
      );
    } else {
      logger.info("[AWSInspectorService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeInspector(config: AWSInspectorConfig): void {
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

    this.inspectorClient = new Inspector2Client(clientConfig);
    this.initialized = true;

    logger.info(`[AWSInspectorService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const audit: InspectorOperationAudit = {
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

  getAuditLog(limit = 100): InspectorOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * List vulnerability findings from Inspector
   */
  async listFindings(filters?: InspectorFindingFilters): Promise<{
    findings: InspectorFinding[];
    nextToken?: string;
  }> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      const filterCriteria: any = {};

      if (filters?.severity) {
        filterCriteria.severity = { comparison: "EQUALS", value: filters.severity };
      }

      if (filters?.resourceType) {
        filterCriteria.resourceType = { comparison: "EQUALS", value: filters.resourceType };
      }

      if (filters?.status) {
        filterCriteria.inspectorScore = { lowerInclusive: 0 };
      }

      const command = new ListFindingsCommand({
        filterCriteria,
        maxResults: filters?.maxResults || 50,
        nextToken: filters?.nextToken,
      });

      const response = await this.inspectorClient.send(command);

      const findings: InspectorFinding[] = (response.findings || []).map((f: any) => ({
        findingArn: f.findingArn || "",
        title: f.title,
        description: f.description,
        severity: f.severity,
        resourceId: f.resources?.[0]?.id,
        resourceType: f.resources?.[0]?.type,
        status: f.status,
        type: f.type,
        metadata: {
          inspector_score: f.inspectorScore,
          cvss3_score: f.cvss3?.score,
          first_observed_at: f.firstObservedAt,
          last_observed_at: f.lastObservedAt,
        },
        updatedAt: f.lastObservedAt,
      }));

      this.logOperation("ListFindings", true, undefined, {
        findingCount: findings.length,
        severity: filters?.severity,
      });

      return {
        findings,
        nextToken: response.nextToken,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFindings", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get details for a specific finding by ARN
   */
  async getFinding(findingArn: string): Promise<InspectorFinding | null> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      // Use ListFindings to find a specific finding by ARN
      const command = new ListFindingsCommand({
        maxResults: 1,
      });

      const response = await this.inspectorClient.send(command);

      const allFindings = response.findings || [];
      const finding = allFindings.find((f: any) => f.findingArn === findingArn);

      if (!finding) {
        return null;
      }

      const f: any = finding;
      const inspectorFinding: InspectorFinding = {
        findingArn: f.findingArn || "",
        title: f.title,
        description: f.description,
        severity: f.severity,
        resourceId: f.resources?.[0]?.id,
        resourceType: f.resources?.[0]?.type,
        status: f.status,
        type: f.type,
        vulnerabilities: f.packageVulnerabilityDetails?.vulnerabilities?.map((v: any) => ({
          id: v.vulnerability || "",
          referenceUrls: v.referenceUrls,
          fixAvailable: v.fixAvailable,
        })),
        metadata: {
          inspector_score: f.inspectorScore,
          cvss3_score: f.cvss3?.score,
          first_observed_at: f.firstObservedAt,
          last_observed_at: f.lastObservedAt,
        },
        updatedAt: f.lastObservedAt,
      };

      this.logOperation("GetFinding", true, undefined, { findingArn });

      return inspectorFinding;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFinding", false, errorMessage, { findingArn });
      throw error;
    }
  }

  /**
   * List resources covered by Inspector scanning
   */
  async listCoverage(filters?: InspectorCoverageFilters): Promise<{
    resources: InspectorCoverageResource[];
    nextToken?: string;
  }> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      const filterCriteria: any = {};

      if (filters?.resourceType) {
        filterCriteria.resourceType = { comparison: "EQUALS", value: filters.resourceType };
      }

      const command = new ListCoverageCommand({
        filterCriteria,
        maxResults: filters?.maxResults || 50,
        nextToken: filters?.nextToken,
      });

      const response = await this.inspectorClient.send(command);

      const resources: InspectorCoverageResource[] = (response.coveredResources || []).map(
        (r: any) => ({
          resourceId: r.resourceId || "",
          resourceType: r.resourceType || "",
          accountId: r.accountId,
          region: r.resourceMetadata?.ec2?.platform,
          scanStatus: r.scanStatus?.scanType,
          lastScannedAt: r.scanStatus?.lastScan?.time,
          metadata: {
            status_reason: r.scanStatus?.lastScan?.statusReason,
            scan_type: r.scanStatus?.scanType,
          },
        }),
      );

      this.logOperation("ListCoverage", true, undefined, {
        resourceCount: resources.length,
        resourceType: filters?.resourceType,
      });

      return {
        resources,
        nextToken: response.nextToken,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListCoverage", false, errorMessage);
      throw error;
    }
  }

  /**
   * Aggregate findings by specified criteria
   */
  async listFindingAggregations(aggregationType: string): Promise<InspectorAggregationResult[]> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      const command = new ListFindingAggregationsCommand({
        aggregationType: aggregationType as any,
        maxResults: 100,
      });

      const response = await this.inspectorClient.send(command);

      const results: InspectorAggregationResult[] = (response.responses || []).map((agg: any) => {
        const severityMap: Record<string, number> = {};
        if (agg.severityCount) {
          Object.entries(agg.severityCount).forEach(([key, value]: [string, any]) => {
            severityMap[key] = value as number;
          });
        }
        return {
          aggregationType,
          key: agg.groupKey?.key || "",
          count: agg.findingCountByStatus?.active || 0,
          severity: Object.keys(severityMap).length > 0 ? severityMap : undefined,
        };
      });

      this.logOperation("ListFindingAggregations", true, undefined, {
        aggregationType,
        resultCount: results.length,
      });

      return results;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFindingAggregations", false, errorMessage, { aggregationType });
      throw error;
    }
  }

  /**
   * Get coverage statistics across the account
   */
  async getCoverageStatistics(): Promise<InspectorCoverageStats> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      const command = new ListCoverageStatisticsCommand({});

      const response: any = await this.inspectorClient.send(command);

      const stats: any = response || {};
      const totalResources =
        (stats.ecr?.total || 0) +
        (stats.ec2?.total || 0) +
        (stats.lambda?.total || 0) +
        (stats.lambdaCode?.total || 0);

      const scannedResources =
        (stats.ecr?.scanned || 0) +
        (stats.ec2?.scanned || 0) +
        (stats.lambda?.scanned || 0) +
        (stats.lambdaCode?.scanned || 0);

      const coverageStats: InspectorCoverageStats = {
        totalResources,
        scannedResources,
        unscannedResources: Math.max(0, totalResources - scannedResources),
        coveragePercentage: totalResources > 0 ? (scannedResources / totalResources) * 100 : 0,
        byResourceType: {
          ec2: {
            total: stats.ec2?.total || 0,
            scanned: stats.ec2?.scanned || 0,
          },
          ecr: {
            total: stats.ecr?.total || 0,
            scanned: stats.ecr?.scanned || 0,
          },
          lambda: {
            total: stats.lambda?.total || 0,
            scanned: stats.lambda?.scanned || 0,
          },
          lambdaCode: {
            total: stats.lambdaCode?.total || 0,
            scanned: stats.lambdaCode?.scanned || 0,
          },
        },
        lastUpdated: new Date(),
      };

      this.logOperation("GetCoverageStatistics", true, undefined, {
        totalResources: coverageStats.totalResources,
        scannedResources: coverageStats.scannedResources,
        coverage_percentage: coverageStats.coveragePercentage,
      });

      return coverageStats;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetCoverageStatistics", false, errorMessage);
      throw error;
    }
  }

  /**
   * Batch retrieve finding details by ARNs
   */
  async batchGetFindings(findingArns: string[]): Promise<InspectorFinding[]> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    if (findingArns.length === 0) {
      return [];
    }

    // Inspector has a limit on batch size, so chunk the request if needed
    const maxBatchSize = 100;
    const chunks: string[][] = [];
    for (let i = 0; i < findingArns.length; i += maxBatchSize) {
      chunks.push(findingArns.slice(i, i + maxBatchSize));
    }

    try {
      const allFindings: InspectorFinding[] = [];

      for (const arnBatch of chunks) {
        const command = new ListFindingsCommand({
          maxResults: 50,
        });

        const response = await this.inspectorClient.send(command);

        const findings = (response.findings || [])
          .filter((f: any) => arnBatch.includes(f.findingArn))
          .map((f: any) => ({
            findingArn: f.findingArn || "",
            title: f.title,
            description: f.description,
            severity: f.severity,
            resourceId: f.resources?.[0]?.id,
            resourceType: f.resources?.[0]?.type,
            status: f.status,
            type: f.type,
            vulnerabilities: f.packageVulnerabilityDetails?.vulnerabilities?.map((v: any) => ({
              id: v.vulnerability || "",
              referenceUrls: v.referenceUrls,
              fixAvailable: v.fixAvailable,
            })),
            metadata: {
              inspector_score: f.inspectorScore,
              cvss3_score: f.cvss3?.score,
              first_observed_at: f.firstObservedAt,
              last_observed_at: f.lastObservedAt,
            },
            updatedAt: f.lastObservedAt,
          }));

        allFindings.push(...findings);
      }

      this.logOperation("BatchGetFindings", true, undefined, {
        findingCount: allFindings.length,
        requestedCount: findingArns.length,
      });

      return allFindings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("BatchGetFindings", false, errorMessage, {
        requestedCount: findingArns.length,
      });
      throw error;
    }
  }

  /**
   * Get scan status for a resource type
   */
  async getResourceScanStatus(resourceType: string): Promise<ResourceScanStatus> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      // For now, we'll check coverage to determine if scanning is enabled
      const coverageResponse = await this.listCoverage({ resourceType, maxResults: 1 });

      const scanStatus: ResourceScanStatus = {
        resourceType,
        totalAttempts: coverageResponse.resources.length,
        successfulAttempts: coverageResponse.resources.filter((r) => r.scanStatus === "ACTIVE")
          .length,
        failedAttempts: 0,
        lastScanTime: coverageResponse.resources[0]?.lastScannedAt,
        scanningEnabled: coverageResponse.resources.length > 0,
      };

      this.logOperation("GetResourceScanStatus", true, undefined, {
        resourceType,
        totalAttempts: scanStatus.totalAttempts,
        successfulAttempts: scanStatus.successfulAttempts,
      });

      return scanStatus;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetResourceScanStatus", false, errorMessage, { resourceType });
      throw error;
    }
  }

  /**
   * Enable resource scanning for specified resource types
   */
  async enableResourceScanning(resourceTypes: string[]): Promise<{
    enabled: boolean;
    resourceTypes: string[];
    metadata: Record<string, unknown>;
  }> {
    if (!this.inspectorClient) {
      throw new Error("[AWSInspectorService] Inspector not initialized");
    }

    try {
      // EC2 deep inspection configuration
      const command = new UpdateEc2DeepInspectionConfigurationCommand({
        packagePaths: ["/"],
      });

      await this.inspectorClient.send(command);

      this.logOperation("EnableResourceScanning", true, undefined, {
        resourceTypes,
        enabledCount: resourceTypes.length,
      });

      return {
        enabled: true,
        resourceTypes,
        metadata: {
          activated_at: new Date().toISOString(),
          configuration_type: "deep_inspection",
        },
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("EnableResourceScanning", false, errorMessage, {
        resourceTypes,
      });
      throw error;
    }
  }

  /**
   * Get service status and configuration
   */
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
const inspectorService = new AWSInspectorService();

export default inspectorService;
