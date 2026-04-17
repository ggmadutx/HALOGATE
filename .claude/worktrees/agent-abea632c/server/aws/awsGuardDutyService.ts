/**
 * AWS GuardDuty Service
 * 
 * Production-grade GuardDuty integration for threat detection
 * - Monitor AWS accounts for security threats and findings
 * - List and retrieve security detectors
 * - Manage security findings (archive, retrieve, analyze)
 * - Track threat intelligence feeds
 * - Generate threat statistics and reports
 */

import {
  GuardDutyClient,
  ListDetectorsCommand,
  GetDetectorCommand,
  ListFindingsCommand,
  GetFindingsCommand,
  GetFindingsStatisticsCommand,
  ArchiveFindingsCommand,
  UnarchiveFindingsCommand,
  ListThreatIntelSetsCommand,
  UpdateFindingsFeedbackCommand,
  ListPublishingDestinationsCommand,
  GetMemberDetectorsCommand,
  FindingStatistics,
  Finding,
  DataSourceConfigurationsResult,
} from "@aws-sdk/client-guardduty";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSGuardDutyConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface GuardDutyDetector {
  detectorId: string;
  accountId: string;
  status: "ENABLED" | "DISABLED";
  createdAt?: Date;
  updatedAt?: Date;
  findingPublishingFrequency?: string;
  dataSources?: Record<string, unknown>;
}

export interface GuardDutyFinding {
  findingId: string;
  detectorId: string;
  accountId: string;
  region: string;
  type: string;
  severity: number;
  archived: boolean;
  title?: string;
  description?: string;
  resourceType?: string;
  createdAt?: Date;
  updatedAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface GuardDutyFindingFilters {
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  archived?: boolean;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
  maxResults?: number;
}

export interface GuardDutyFindingStatistics {
  totalFindings: number;
  findingsBySeverity: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  archivedFindings: number;
  activeFindings: number;
  lastUpdated: Date;
}

export interface GuardDutyThreatIntelFeed {
  feedId: string;
  detectorId: string;
  accountId: string;
  name: string;
  format: string;
  location: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GuardDutyOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  detectorId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSGuardDutyService {
  private guarddutyClient: GuardDutyClient | null = null;
  private config: AWSGuardDutyConfig | null = null;
  private auditLog: GuardDutyOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeGuardDuty({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[AWSGuardDutyService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[AWSGuardDutyService] Waiting for configuration - missing AWS credentials"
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

  initializeGuardDuty(config: AWSGuardDutyConfig): void {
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

    this.guarddutyClient = new GuardDutyClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSGuardDutyService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    detectorId: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: GuardDutyOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      detectorId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): GuardDutyOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Detector Operations
  async listDetectors(): Promise<GuardDutyDetector[]> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      const command = new ListDetectorsCommand({});
      const response = await this.guarddutyClient.send(command);

      const detectors: GuardDutyDetector[] = [];

      // Get details for each detector
      for (const detectorId of response.DetectorIds || []) {
        try {
          const detectorDetails = await this.getDetector(detectorId);
          detectors.push(detectorDetails);
        } catch (error) {
          logger.error(`[AWSGuardDutyService] Error fetching detector ${detectorId}:`, error);
        }
      }

      this.logOperation("ListDetectors", undefined, true, undefined, {
        count: detectors.length,
      });

      return detectors;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListDetectors", undefined, false, errorMessage);
      throw error;
    }
  }

  async getDetector(detectorId: string): Promise<GuardDutyDetector> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      const command = new GetDetectorCommand({
        DetectorId: detectorId,
      });
      const response = await this.guarddutyClient.send(command);

      const detector: GuardDutyDetector = {
        detectorId,
        accountId: "", // AccountId not available from GetDetectorCommandOutput
        status: response.Status as "ENABLED" | "DISABLED",
        createdAt: response.CreatedAt ? new Date(response.CreatedAt) : undefined,
        updatedAt: response.UpdatedAt ? new Date(response.UpdatedAt) : undefined,
        findingPublishingFrequency: response.FindingPublishingFrequency,
        dataSources: response.DataSources
          ? (response.DataSources as unknown as Record<string, unknown>)
          : undefined,
      };

      this.logOperation("GetDetector", detectorId, true);

      return detector;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetDetector", detectorId, false, errorMessage);
      throw error;
    }
  }

  // Findings Operations
  async listFindings(
    detectorId: string,
    filters?: GuardDutyFindingFilters
  ): Promise<string[]> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      const command = new ListFindingsCommand({
        DetectorId: detectorId,
        FindingCriteria: filters
          ? {
              Criterion: {
                ...(filters.severity && {
                  "severity.keyword": {
                    Eq: [filters.severity],
                  },
                }),
                ...(typeof filters.archived === "boolean" && {
                  "archived": {
                    Eq: [filters.archived.toString()],
                  },
                }),
              },
            }
          : undefined,
        MaxResults: filters?.maxResults || 50,
      });

      const response = await this.guarddutyClient.send(command);

      this.logOperation("ListFindings", detectorId, true, undefined, {
        count: response.FindingIds?.length || 0,
      });

      return response.FindingIds || [];
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFindings", detectorId, false, errorMessage);
      throw error;
    }
  }

  async getFindings(
    detectorId: string,
    findingIds: string[]
  ): Promise<GuardDutyFinding[]> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      if (findingIds.length === 0) {
        return [];
      }

      const command = new GetFindingsCommand({
        DetectorId: detectorId,
        FindingIds: findingIds,
      });

      const response = await this.guarddutyClient.send(command);

      const findings: GuardDutyFinding[] = (response.Findings || []).map((f: Finding) => {
        // Check if Archived property exists on the finding object
        const archived = "Archived" in f ? (f as Record<string, unknown>).Archived === true : false;
        
        return {
          findingId: f.Id || "",
          detectorId: detectorId,
          accountId: f.AccountId || "",
          region: f.Region || "",
          type: f.Type || "",
          severity: f.Severity || 0,
          archived,
          title: f.Title,
          description: f.Description,
          resourceType: f.Resource?.ResourceType,
          createdAt: f.CreatedAt ? new Date(f.CreatedAt) : undefined,
          updatedAt: f.UpdatedAt ? new Date(f.UpdatedAt) : undefined,
          metadata: {
            resource: f.Resource,
            serviceDetails: f.Service,
          },
        };
      });

      this.logOperation("GetFindings", detectorId, true, undefined, {
        count: findings.length,
      });

      return findings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFindings", detectorId, false, errorMessage);
      throw error;
    }
  }

  async getFindingsStatistics(
    detectorId: string
  ): Promise<GuardDutyFindingStatistics> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      const command = new GetFindingsStatisticsCommand({
        DetectorId: detectorId,
        FindingStatisticTypes: ["COUNT_BY_SEVERITY"],
      });

      const response = await this.guarddutyClient.send(command);

      let findingsBySeverity = {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      };

      if (response.FindingStatistics?.CountBySeverity) {
        const bySeverity = response.FindingStatistics.CountBySeverity;
        findingsBySeverity = {
          low: bySeverity.low || 0,
          medium: bySeverity.medium || 0,
          high: bySeverity.high || 0,
          critical: bySeverity.critical || 0,
        };
      }

      // Get archived findings count
      let archivedCount = 0;
      try {
        const archivedIds = await this.listFindings(detectorId, { archived: true });
        archivedCount = archivedIds.length;
      } catch (error) {
        logger.error(
          `[AWSGuardDutyService] Error fetching archived findings count:`,
          error
        );
      }

      const totalFindings =
        findingsBySeverity.low +
        findingsBySeverity.medium +
        findingsBySeverity.high +
        findingsBySeverity.critical;

      const statistics: GuardDutyFindingStatistics = {
        totalFindings,
        findingsBySeverity,
        archivedFindings: archivedCount,
        activeFindings: totalFindings - archivedCount,
        lastUpdated: new Date(),
      };

      this.logOperation("GetFindingsStatistics", detectorId, true, undefined, {
        totalFindings,
        archivedFindings: archivedCount,
      });

      return statistics;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFindingsStatistics", detectorId, false, errorMessage);
      throw error;
    }
  }

  // Finding Management Operations
  async archiveFindings(detectorId: string, findingIds: string[]): Promise<void> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      if (findingIds.length === 0) {
        return;
      }

      const command = new ArchiveFindingsCommand({
        DetectorId: detectorId,
        FindingIds: findingIds,
      });

      await this.guarddutyClient.send(command);

      this.logOperation("ArchiveFindings", detectorId, true, undefined, {
        count: findingIds.length,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ArchiveFindings", detectorId, false, errorMessage);
      throw error;
    }
  }

  async unarchiveFindings(
    detectorId: string,
    findingIds: string[]
  ): Promise<void> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      if (findingIds.length === 0) {
        return;
      }

      const command = new UnarchiveFindingsCommand({
        DetectorId: detectorId,
        FindingIds: findingIds,
      });

      await this.guarddutyClient.send(command);

      this.logOperation("UnarchiveFindings", detectorId, true, undefined, {
        count: findingIds.length,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("UnarchiveFindings", detectorId, false, errorMessage);
      throw error;
    }
  }

  // Threat Intelligence Operations
  async getThreatIntelligenceFeeds(
    detectorId: string
  ): Promise<GuardDutyThreatIntelFeed[]> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      const command = new ListThreatIntelSetsCommand({
        DetectorId: detectorId,
      });

      const response = await this.guarddutyClient.send(command);

      const feeds: GuardDutyThreatIntelFeed[] = (response.ThreatIntelSetIds || []).map(
        (feedId) => ({
          feedId,
          detectorId,
          accountId: "", // Will be populated from GetDetector if needed
          name: feedId,
          format: "TXT",
          location: "",
          status: "ACTIVE" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      );

      this.logOperation("GetThreatIntelligenceFeeds", detectorId, true, undefined, {
        count: feeds.length,
      });

      return feeds;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetThreatIntelligenceFeeds",
        detectorId,
        false,
        errorMessage
      );
      throw error;
    }
  }

  // Feedback Operations
  async updateFindingsFeedback(
    detectorId: string,
    findingIds: string[],
    feedback: "USEFUL" | "NOT_USEFUL"
  ): Promise<void> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      if (findingIds.length === 0) {
        return;
      }

      const command = new UpdateFindingsFeedbackCommand({
        DetectorId: detectorId,
        FindingIds: findingIds,
        Feedback: feedback,
      });

      await this.guarddutyClient.send(command);

      this.logOperation("UpdateFindingsFeedback", detectorId, true, undefined, {
        count: findingIds.length,
        feedback,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("UpdateFindingsFeedback", detectorId, false, errorMessage);
      throw error;
    }
  }

  // Publishing Destination Operations
  async getPublishingDestination(detectorId: string): Promise<Record<string, unknown> | null> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      // First, list publishing destinations to get the destination ID
      const listCommand = new ListPublishingDestinationsCommand({
        DetectorId: detectorId,
      });

      const listResponse = await this.guarddutyClient.send(listCommand);
      const destinationIds = listResponse.Destinations || [];

      if (destinationIds.length === 0) {
        // No publishing destinations configured
        this.logOperation("GetPublishingDestination", detectorId, true, undefined, {
          message: "No publishing destinations configured",
        });
        return null;
      }

      // Get details of the first destination (GuardDuty typically has one)
      const firstDestination = destinationIds[0];
      if (!firstDestination) {
        return null;
      }

      const destination = {
        destinationId: firstDestination.DestinationId,
        destinationType: firstDestination.DestinationType,
        status: firstDestination.Status,
      };

      this.logOperation("GetPublishingDestination", detectorId, true);

      return destination;
    } catch (error: unknown) {
      // Publishing destination may not be configured
      return null;
    }
  }

  // Member Account Operations
  async getMemberDetectors(
    detectorId: string,
    accountIds: string[]
  ): Promise<Record<string, string>> {
    if (!this.guarddutyClient) throw new Error("AWS GuardDuty not initialized");

    try {
      if (accountIds.length === 0) {
        return {};
      }

      const command = new GetMemberDetectorsCommand({
        DetectorId: detectorId,
        AccountIds: accountIds,
      });

      const response = await this.guarddutyClient.send(command);

      const detectorMap: Record<string, string> = {};
      // GetMemberDetectorsCommandOutput has different structure - check for existing properties
      const memberDetectors = (response as unknown as Record<string, unknown>).MemberDetectors as Array<Record<string, unknown>> | undefined;
      (memberDetectors || []).forEach((md: Record<string, unknown>) => {
        const accountId = md.AccountId as string | undefined;
        const detectorId = md.DetectorId as string | undefined;
        if (accountId && detectorId) {
          detectorMap[accountId] = detectorId;
        }
      });

      this.logOperation("GetMemberDetectors", detectorId, true, undefined, {
        count: Object.keys(detectorMap).length,
      });

      return detectorMap;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetMemberDetectors", detectorId, false, errorMessage);
      throw error;
    }
  }
}

// Export singleton instance
const guardDutyService = new AWSGuardDutyService();

export default guardDutyService;
