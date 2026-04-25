/**
 * AWS Macie Service
 *
 * Production-grade Macie integration for automated PII/sensitive data discovery
 * - Monitor S3 buckets for sensitive data
 * - Create and manage classification jobs
 * - Retrieve and analyze findings
 * - Track sensitive data classifications
 */

import {
  Macie2Client,
  DescribeBucketsCommand,
  CreateClassificationJobCommand,
  DescribeClassificationJobCommand,
  GetFindingsCommand,
  ListFindingsCommand,
  GetBucketStatisticsCommand,
  DescribeBucketsCommandInput,
  DescribeBucketsCommandOutput,
  Finding,
  JobType,
} from "@aws-sdk/client-macie2";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSMacieConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface MacieClassificationJob {
  jobId: string;
  jobName: string;
  bucketName: string;
  status: string;
  createdAt?: Date;
  progressPercent?: number;
  findingsCount?: number;
}

export interface MacieFinding {
  findingId: string;
  findingType: string;
  severity: string;
  resourcesAffected: {
    s3Object?: {
      bucketName: string;
      key: string;
      size?: number;
    };
  };
  classificationDetails?: {
    result?: {
      detectedSensitiveData?: Array<{
        category: string;
        occurrences: number;
      }>;
    };
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface MacieBucketStatistics {
  bucketName: string;
  objectCount: number;
  sizeInBytes: number;
  monitoringEnabled: boolean;
  classificationJobs: number;
  findingsCount: number;
  sensitiveDataFindings: {
    total: number;
    categories: Record<string, number>;
  };
}

export interface MacieFindingFilters {
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  resourceType?: string;
  classificationCategory?: string;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
  maxResults?: number;
}

export interface SensitiveDataSummary {
  totalFindings: number;
  findingsByCategory: Record<string, number>;
  findingsBySeverity: Record<string, number>;
  affectedBuckets: string[];
  lastUpdated: Date;
}

export interface MacieOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resourceId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSMacieService {
  private macieClient: Macie2Client | null = null;
  private config: AWSMacieConfig | null = null;
  private auditLog: MacieOperationAudit[] = [];
  private initialized = false;
  private jobCache: Map<string, MacieClassificationJob> = new Map();

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initialize({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.debug(
        `[AWSMacieService] Auto-initialized from environment variables (region: ${region})`,
      );
    } else {
      logger.info("[AWSMacieService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSMacieConfig): void {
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

    this.macieClient = new Macie2Client(clientConfig);
    this.initialized = true;

    logger.info(`[AWSMacieService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    resourceId: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const audit: MacieOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resourceId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): MacieOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Bucket Operations
  async listS3Buckets(includeDetails = true): Promise<MacieBucketStatistics[]> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    try {
      const command = new DescribeBucketsCommand({});
      const response = await this.macieClient.send(command);

      const buckets = ((response.buckets as any) || []).map((bucket: any) => ({
        bucketName: bucket.name || "Unknown",
        objectCount: bucket.objectCount || 0,
        sizeInBytes: bucket.sizeInBytes || 0,
        monitoringEnabled: bucket.classifiableObjectCount ? true : false,
        classificationJobs: 0,
        findingsCount: 0,
        sensitiveDataFindings: {
          total: 0,
          categories: {},
        },
      }));

      this.logOperation("ListS3Buckets", undefined, true, undefined, {
        bucketCount: buckets.length,
      });

      return buckets;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListS3Buckets", undefined, false, errorMessage);
      throw error;
    }
  }

  // Classification Job Operations
  async createClassificationJob(params: {
    bucketName: string;
    jobName: string;
    jobType?: JobType;
    initialRun?: boolean;
  }): Promise<MacieClassificationJob> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    const jobId = nanoid();

    try {
      const command = new CreateClassificationJobCommand({
        jobType: (params.jobType || "ONE_TIME") as JobType,
        name: params.jobName,
        s3JobDefinition: {
          bucketDefinitions: [
            {
              accountId: process.env.AWS_ACCOUNT_ID || "123456789012",
              buckets: [params.bucketName],
            },
          ],
        },
        clientToken: jobId,
      });

      const response = await this.macieClient.send(command);

      const job: MacieClassificationJob = {
        jobId: response.jobId || jobId,
        jobName: params.jobName,
        bucketName: params.bucketName,
        status: "CREATED",
        createdAt: new Date(),
        progressPercent: 0,
        findingsCount: 0,
      };

      this.jobCache.set(job.jobId, job);

      this.logOperation("CreateClassificationJob", job.jobId, true, undefined, {
        bucketName: params.bucketName,
        jobName: params.jobName,
      });

      return job;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateClassificationJob", undefined, false, errorMessage, {
        bucketName: params.bucketName,
      });
      throw error;
    }
  }

  async getClassificationJobResults(jobId: string): Promise<MacieClassificationJob | null> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    try {
      // Check cache first
      if (this.jobCache.has(jobId)) {
        return this.jobCache.get(jobId) || null;
      }

      const command = new DescribeClassificationJobCommand({
        jobId,
      });

      const response = await this.macieClient.send(command);

      const job: MacieClassificationJob = {
        jobId: response.jobId || jobId,
        jobName: response.name || "Unknown",
        bucketName: response.s3JobDefinition?.bucketDefinitions?.[0]?.buckets?.[0] || "Unknown",
        status: response.jobStatus || "UNKNOWN",
        createdAt: response.createdAt,
        progressPercent: (response as any).progressSummary?.perJobRunProgressSummaries?.[0]
          ?.progressPercent,
        findingsCount: 0,
      };

      this.jobCache.set(jobId, job);

      this.logOperation("GetClassificationJobResults", jobId, true, undefined, {
        status: job.status,
      });

      return job;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetClassificationJobResults", jobId, false, errorMessage);
      return null;
    }
  }

  // Finding Operations
  async getFindings(findingIds: string[]): Promise<MacieFinding[]> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    if (findingIds.length === 0) {
      return [];
    }

    try {
      const command = new GetFindingsCommand({
        findingIds,
      });

      const response = await this.macieClient.send(command);

      const findings: MacieFinding[] = (response.findings || []).map((finding: Finding) => ({
        findingId: finding.id || "Unknown",
        findingType: finding.type || "UNKNOWN",
        severity: finding.severity?.description || "UNKNOWN",
        resourcesAffected: {
          s3Object: finding.resourcesAffected?.s3Object
            ? {
                bucketName: (finding.resourcesAffected.s3Object as any).bucketName || "Unknown",
                key: finding.resourcesAffected.s3Object.key || "Unknown",
                size: finding.resourcesAffected.s3Object.size,
              }
            : undefined,
        },
        classificationDetails: finding.classificationDetails as any,
        createdAt: finding.createdAt,
        updatedAt: finding.updatedAt,
      }));

      this.logOperation("GetFindings", undefined, true, undefined, {
        count: findings.length,
        requestedCount: findingIds.length,
      });

      return findings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFindings", undefined, false, errorMessage);
      throw error;
    }
  }

  async listFindings(filters?: MacieFindingFilters): Promise<MacieFinding[]> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    try {
      const findingCriteria: any = {
        criterion: {},
      };

      if (filters?.severity) {
        findingCriteria.criterion.severity = {
          eq: [filters.severity],
        };
      }

      if (filters?.resourceType) {
        findingCriteria.criterion.resourceType = {
          eq: [filters.resourceType],
        };
      }

      if (filters?.classificationCategory) {
        findingCriteria.criterion.classificationDetails = {
          eq: [filters.classificationCategory],
        };
      }

      const command = new ListFindingsCommand({
        findingCriteria: findingCriteria.criterion ? findingCriteria : undefined,
        maxResults: filters?.maxResults || 50,
        sortCriteria: {
          attributeName: "createdAt",
          orderBy: "DESC",
        },
      });

      const response = await this.macieClient.send(command);

      const findings: MacieFinding[] = (response.findingIds || []).map((findingId: string) => ({
        findingId: findingId || "Unknown",
        findingType: "UNKNOWN",
        severity: "UNKNOWN",
        resourcesAffected: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      this.logOperation("ListFindings", undefined, true, undefined, {
        count: findings.length,
        filters: filters ? JSON.stringify(filters) : undefined,
      });

      return findings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFindings", undefined, false, errorMessage);
      throw error;
    }
  }

  // Summary Operations
  async getSensitiveDataFindings(): Promise<SensitiveDataSummary> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    try {
      const findingCriteria = {
        criterion: {
          type: {
            eq: ["SensitiveData:S3Object/Multiple"],
          },
        },
      };

      const command = new ListFindingsCommand({
        findingCriteria,
        maxResults: 100,
      });

      const response = await this.macieClient.send(command);
      const findingIds = response.findingIds || [];

      // Get detailed findings
      let findings: MacieFinding[] = [];
      if (findingIds.length > 0) {
        findings = await this.getFindings(findingIds.slice(0, 50));
      }

      const summary: SensitiveDataSummary = {
        totalFindings: findings.length,
        findingsByCategory: {},
        findingsBySeverity: {
          LOW: 0,
          MEDIUM: 0,
          HIGH: 0,
          CRITICAL: 0,
        },
        affectedBuckets: [],
        lastUpdated: new Date(),
      };

      // Aggregate findings data
      const bucketSet = new Set<string>();
      findings.forEach((finding) => {
        // Count by severity
        const severity = finding.severity as keyof typeof summary.findingsBySeverity;
        if (severity in summary.findingsBySeverity) {
          summary.findingsBySeverity[severity]++;
        }

        // Count by category
        finding.classificationDetails?.result?.detectedSensitiveData?.forEach((data) => {
          summary.findingsByCategory[data.category] =
            (summary.findingsByCategory[data.category] || 0) + data.occurrences;
        });

        // Collect affected buckets
        if (finding.resourcesAffected?.s3Object?.bucketName) {
          bucketSet.add(finding.resourcesAffected.s3Object.bucketName);
        }
      });

      summary.affectedBuckets = Array.from(bucketSet);

      this.logOperation("GetSensitiveDataFindings", undefined, true, undefined, {
        totalFindings: summary.totalFindings,
        affectedBuckets: summary.affectedBuckets.length,
      });

      return summary;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetSensitiveDataFindings", undefined, false, errorMessage);

      return {
        totalFindings: 0,
        findingsByCategory: {},
        findingsBySeverity: { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 },
        affectedBuckets: [],
        lastUpdated: new Date(),
      };
    }
  }

  async getBucketStatistics(bucketName?: string): Promise<MacieBucketStatistics[]> {
    if (!this.macieClient) throw new Error("AWS Macie not initialized");

    try {
      const command = new GetBucketStatisticsCommand({});
      const response = await this.macieClient.send(command);

      let buckets = (response as any).bucketStatisticsPerBucket || [];

      // Filter by bucket name if provided
      if (bucketName) {
        buckets = buckets.filter((b: any) => b.bucketName === bucketName);
      }

      const statistics: MacieBucketStatistics[] = buckets.map((bucket: any) => ({
        bucketName: bucket.bucketName || "Unknown",
        objectCount: bucket.totalObjects || 0,
        sizeInBytes: bucket.sizeInBytes || 0,
        monitoringEnabled: bucket.classifiableObjectCount ? true : false,
        classificationJobs: 0,
        findingsCount: bucket.numFindings || 0,
        sensitiveDataFindings: {
          total: bucket.sensitiveData?.numFindings || 0,
          categories: (bucket.sensitiveData?.detections || []).reduce(
            (acc: Record<string, number>, detection: any) => {
              const category = detection.type || "Unknown";
              acc[category] = (acc[category] || 0) + 1;
              return acc;
            },
            {} as Record<string, number>,
          ),
        },
      }));

      this.logOperation("GetBucketStatistics", bucketName || "all", true, undefined, {
        count: statistics.length,
      });

      return statistics;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetBucketStatistics", bucketName || "all", false, errorMessage);
      throw error;
    }
  }

  // Utility methods
  clearJobCache(): void {
    this.jobCache.clear();
    logger.info("[AWSMacieService] Job cache cleared");
  }

  getJobCacheSize(): number {
    return this.jobCache.size;
  }
}

// Export singleton instance
const awsMacieService = new AWSMacieService();
export default awsMacieService;
export { AWSMacieService };
