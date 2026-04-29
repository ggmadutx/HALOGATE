/**
 * AWS CloudTrail Service
 * 
 * Production-grade CloudTrail integration for audit logging and compliance
 * - Create and manage audit trails
 * - Start/stop trail logging
 * - Retrieve trail status and configuration
 * - Query API activity events
 * - List and delete trails
 */

import {
  CloudTrailClient,
  CreateTrailCommand,
  StartLoggingCommand,
  StopLoggingCommand,
  DescribeTrailsCommand,
  DeleteTrailCommand,
  LookupEventsCommand,
  GetTrailStatusCommand,
  Trail,
  Event,
  Resource,
} from "@aws-sdk/client-cloudtrail";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSCloudTrailConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface CloudTrailTrail {
  trailId: string;
  trailName: string;
  s3BucketName: string;
  isLogging?: boolean;
  createdAt?: Date;
  hasCustomEventSelectors?: boolean;
  hasInsightSelectors?: boolean;
  status?: string;
  kmsKeyId?: string;
  cloudWatchLogsLogGroupArn?: string;
  cloudWatchLogsRoleArn?: string;
  homeRegion?: string;
  isMultiRegion?: boolean;
  arn?: string;
}

export interface CloudTrailEventFilter {
  startTime?: Date;
  endTime?: Date;
  lookupAttributes?: Array<{
    attributeKey:
      | "EventId"
      | "EventName"
      | "EventSource"
      | "Username"
      | "ResourceType"
      | "ResourceName"
      | "AccessKeyId";
    attributeValue: string;
  }>;
  maxResults?: number;
}

export interface CloudTrailEvent {
  eventId: string;
  eventName: string;
  eventTime?: Date;
  eventSource: string;
  username?: string;
  resources?: Array<{
    resourceType?: string;
    resourceName?: string;
    arn?: string;
  }>;
  cloudTrailEvent?: Record<string, unknown>;
  readOnly?: boolean;
  accessKeyId?: string;
  eventVersion?: string;
}

export interface CloudTrailTrailStatus {
  trailName: string;
  isLogging: boolean;
  latestDeliveryTime?: Date;
  latestDeliverySuccess?: boolean;
  latestDigestDeliveryTime?: Date;
  latestDigestDeliverySuccess?: boolean;
  latestDeliveryAttemptTime?: string;
  latestDeliveryAttemptSucceeded?: string;
  latestNotificationAttemptTime?: string;
  latestNotificationAttemptSucceeded?: string;
  timeLoggingStarted?: string;
  timeLoggingStopped?: string;
}

export interface CreateTrailOptions {
  s3BucketName: string;
  s3KeyPrefix?: string;
  isMultiRegion?: boolean;
  enableLogFileValidation?: boolean;
  includeGlobalServiceEvents?: boolean;
  kmsKeyId?: string;
  cloudWatchLogsLogGroupArn?: string;
  cloudWatchLogsRoleArn?: string;
  tagsList?: Array<{
    Key: string;
    Value: string;
  }>;
}

export interface CloudTrailOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  trailName?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

export interface CloudTrailHealth {
  initialized: boolean;
  region?: string;
  error?: string;
}

class AWSCloudTrailService {
  private cloudtrailClient: CloudTrailClient | null = null;
  private config: AWSCloudTrailConfig | null = null;
  private auditLog: CloudTrailOperationAudit[] = [];
  private initialized = false;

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
      logger.info(
        `[CloudTrail] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[CloudTrail] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSCloudTrailConfig): void {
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

    this.cloudtrailClient = new CloudTrailClient(clientConfig);
    this.initialized = true;

    logger.info(`[CloudTrail] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async getHealth(): Promise<CloudTrailHealth> {
    if (!this.initialized) {
      return {
        initialized: false,
        error: "CloudTrail service not initialized",
      };
    }

    try {
      // Try to list trails as a health check
      await this.listTrails();
      return {
        initialized: true,
        region: this.config?.region,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return {
        initialized: false,
        region: this.config?.region,
        error: errorMessage,
      };
    }
  }

  private logOperation(
    operation: string,
    trailName: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: CloudTrailOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      trailName,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): CloudTrailOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Trail Operations
  async createTrail(
    trailName: string,
    s3BucketName: string,
    options?: CreateTrailOptions
  ): Promise<CloudTrailTrail> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new CreateTrailCommand({
        Name: trailName,
        S3BucketName: s3BucketName,
        S3KeyPrefix: options?.s3KeyPrefix,
        IsMultiRegionTrail: options?.isMultiRegion ?? true,
        EnableLogFileValidation: options?.enableLogFileValidation ?? true,
        IncludeGlobalServiceEvents: options?.includeGlobalServiceEvents ?? true,
        KmsKeyId: options?.kmsKeyId,
        CloudWatchLogsLogGroupArn: options?.cloudWatchLogsLogGroupArn,
        CloudWatchLogsRoleArn: options?.cloudWatchLogsRoleArn,
        TagsList: options?.tagsList,
      });

      const response = await this.cloudtrailClient.send(command);

      const trail: CloudTrailTrail = {
        trailId: response.TrailARN || "",
        trailName: response.Name || trailName,
        s3BucketName: response.S3BucketName || s3BucketName,
        createdAt: new Date(),
        kmsKeyId: response.KmsKeyId,
        cloudWatchLogsLogGroupArn: response.CloudWatchLogsLogGroupArn,
        cloudWatchLogsRoleArn: response.CloudWatchLogsRoleArn,
        isMultiRegion: response.IsMultiRegionTrail,
        arn: response.TrailARN,
      };

      this.logOperation("CreateTrail", trailName, true, undefined, {
        s3BucketName,
        isMultiRegion: options?.isMultiRegion ?? true,
        enableLogFileValidation: options?.enableLogFileValidation ?? true,
      });

      return trail;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateTrail", trailName, false, errorMessage, {
        s3BucketName,
      });
      throw error;
    }
  }

  async startLogging(trailName: string): Promise<void> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new StartLoggingCommand({
        Name: trailName,
      });

      await this.cloudtrailClient.send(command);

      this.logOperation("StartLogging", trailName, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StartLogging", trailName, false, errorMessage);
      throw error;
    }
  }

  async stopLogging(trailName: string): Promise<void> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new StopLoggingCommand({
        Name: trailName,
      });

      await this.cloudtrailClient.send(command);

      this.logOperation("StopLogging", trailName, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StopLogging", trailName, false, errorMessage);
      throw error;
    }
  }

  async getTrailStatus(trailName: string): Promise<CloudTrailTrailStatus> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new GetTrailStatusCommand({
        Name: trailName,
      });

      const response = await this.cloudtrailClient.send(command);

      const status: CloudTrailTrailStatus = {
        trailName,
        isLogging: response.IsLogging || false,
        latestDeliveryTime: response.LatestDeliveryTime,
        latestDeliverySuccess: response.LatestDeliveryAttemptSucceeded === "Success",
        latestDigestDeliveryTime: response.LatestDigestDeliveryTime,
        latestDigestDeliverySuccess: response.LatestDigestDeliveryTime ? true : undefined,
        latestDeliveryAttemptTime: response.LatestDeliveryAttemptTime,
        latestDeliveryAttemptSucceeded: response.LatestDeliveryAttemptSucceeded,
        latestNotificationAttemptTime: response.LatestNotificationAttemptTime,
        latestNotificationAttemptSucceeded: response.LatestNotificationAttemptSucceeded,
        timeLoggingStarted: response.TimeLoggingStarted,
        timeLoggingStopped: response.TimeLoggingStopped,
      };

      this.logOperation("GetTrailStatus", trailName, true, undefined, {
        isLogging: status.isLogging,
      });

      return status;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetTrailStatus", trailName, false, errorMessage);
      throw error;
    }
  }

  async listTrails(): Promise<CloudTrailTrail[]> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new DescribeTrailsCommand({
        includeShadowTrails: true,
      });

      const response = await this.cloudtrailClient.send(command);

      const trails: CloudTrailTrail[] = (response.trailList || []).map((trail: Trail) => ({
        trailId: trail.TrailARN || "",
        trailName: trail.Name || "Unknown",
        s3BucketName: trail.S3BucketName || "Unknown",
        createdAt: new Date(),
        kmsKeyId: trail.KmsKeyId,
        cloudWatchLogsLogGroupArn: trail.CloudWatchLogsLogGroupArn,
        cloudWatchLogsRoleArn: trail.CloudWatchLogsRoleArn,
        isMultiRegion: trail.IsMultiRegionTrail,
        arn: trail.TrailARN,
      }));

      this.logOperation("ListTrails", undefined, true, undefined, {
        count: trails.length,
      });

      return trails;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListTrails", undefined, false, errorMessage);
      throw error;
    }
  }

  async deleteTrail(trailName: string): Promise<void> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new DeleteTrailCommand({
        Name: trailName,
      });

      await this.cloudtrailClient.send(command);

      this.logOperation("DeleteTrail", trailName, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteTrail", trailName, false, errorMessage);
      throw error;
    }
  }

  // Event Query Operations
  async lookupEvents(
    filters?: CloudTrailEventFilter
  ): Promise<CloudTrailEvent[]> {
    if (!this.cloudtrailClient) throw new Error("AWS CloudTrail not initialized");

    try {
      const command = new LookupEventsCommand({
        LookupAttributes: filters?.lookupAttributes?.map((attr) => ({
          AttributeKey: attr.attributeKey,
          AttributeValue: attr.attributeValue,
        })),
        StartTime: filters?.startTime,
        EndTime: filters?.endTime,
        MaxResults: filters?.maxResults || 50,
      });

      const response = await this.cloudtrailClient.send(command);

      const events: CloudTrailEvent[] = (response.Events || []).map((event: Event) => ({
        eventId: event.EventId || "",
        eventName: event.EventName || "Unknown",
        eventTime: event.EventTime,
        eventSource: event.EventSource || "Unknown",
        username: event.Username,
        resources: (event.Resources || []).map((r: Resource) => ({
          resourceType: r.ResourceType,
          resourceName: r.ResourceName,
        })),
        cloudTrailEvent: event.CloudTrailEvent
          ? (JSON.parse(event.CloudTrailEvent) as Record<string, unknown>)
          : undefined,
        readOnly: (event.ReadOnly as unknown as boolean),
        accessKeyId: event.AccessKeyId,
      }));

      this.logOperation("LookupEvents", undefined, true, undefined, {
        count: events.length,
        hasFilters: !!filters,
      });

      return events;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("LookupEvents", undefined, false, errorMessage, {
        hasFilters: !!filters,
      });
      throw error;
    }
  }

  // Utility methods
  getConfig(): AWSCloudTrailConfig | null {
    return this.config;
  }

  clearAuditLog(): void {
    this.auditLog = [];
    logger.info("[CloudTrail] Audit log cleared");
  }

  getAuditLogSize(): number {
    return this.auditLog.length;
  }
}

// Export singleton instance
const awsCloudTrailService = new AWSCloudTrailService();
export default awsCloudTrailService;
export { AWSCloudTrailService };
