/**
 * AWS QuickSight Service
 * 
 * Production-grade QuickSight integration for business intelligence and analytics
 * - List and manage dashboards
 * - Describe and create dashboards
 * - Manage datasets and analyses
 * - Generate embed URLs for registered users
 * - Audit logging and error handling
 */

import {
  QuickSightClient,
  ListDashboardsCommand,
  DescribeDashboardCommand,
  CreateDashboardCommand,
  DeleteDashboardCommand,
  ListDataSetsCommand,
  DescribeDataSetCommand,
  ListAnalysesCommand,
  DescribeAnalysisCommand,
  GenerateEmbedUrlForRegisteredUserCommand,
} from "@aws-sdk/client-quicksight";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSQuickSightConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface QuickSightDashboard {
  dashboardId: string;
  arn: string;
  name: string;
  version: string;
  status: string;
  createdTime?: Date;
  lastUpdatedTime?: Date;
  description?: string;
  publishedVersionNumber?: number;
}

export interface DashboardCreateOptions {
  sourceEntity?: {
    sourceTemplate?: {
      arn: string;
      dataSetReferences?: Array<{
        dataSetPlaceholder: string;
        dataSetArn: string;
      }>;
    };
  };
  parameters?: Record<string, string>;
  permissions?: Array<{
    principal: string;
    actions: string[];
  }>;
  tags?: Record<string, string>;
  versionDescription?: string;
  themeArn?: string;
}

export interface QuickSightDataSet {
  arn: string;
  dataSetId: string;
  name: string;
  type: string;
  createdTime?: Date;
  lastUpdatedTime?: Date;
  logicalTableMap?: Record<string, unknown>;
  physicalTableMap?: Record<string, unknown>;
  dataSetUsageConfiguration?: {
    disableUseAsDirectQuerySource?: boolean;
    disableUseAsImportedSource?: boolean;
  };
}

export interface QuickSightAnalysis {
  analysisId: string;
  arn: string;
  name: string;
  status: string;
  createdTime?: Date;
  lastUpdatedTime?: Date;
  sheets?: Array<{
    sheetId: string;
    name: string;
  }>;
}

export interface QuickSightEmbedUrl {
  embedUrl: string;
  status: number;
  requestId: string;
  expiresIn: number;
}

export interface QuickSightHealthStatus {
  initialized: boolean;
  region?: string;
  error?: string;
  lastCheck?: Date;
}

export interface QuickSightOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  awsAccountId?: string;
  resourceId?: string;
  resourceType?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSQuickSightService {
  private quickSightClient: QuickSightClient | null = null;
  private config: AWSQuickSightConfig | null = null;
  private auditLog: QuickSightOperationAudit[] = [];
  private initialized = false;
  private lastHealthCheck?: Date;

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
        `[QuickSight] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[QuickSight] Waiting for configuration - missing AWS credentials"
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

  initialize(config: AWSQuickSightConfig): void {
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

    this.quickSightClient = new QuickSightClient(clientConfig);
    this.initialized = true;

    logger.info(`[QuickSight] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get health status of the QuickSight service
   */
  async getHealth(): Promise<QuickSightHealthStatus> {
    this.lastHealthCheck = new Date();

    if (!this.initialized) {
      return {
        initialized: false,
        error: "QuickSight service not initialized",
      };
    }

    try {
      // Try a simple operation to verify connectivity
      if (this.quickSightClient) {
        // We'll use a minimal operation to check health
        // Note: ListDashboards requires awsAccountId, so we check if client exists
        return {
          initialized: true,
          region: this.config?.region,
          lastCheck: this.lastHealthCheck,
        };
      }

      return {
        initialized: false,
        error: "QuickSight client not initialized",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return {
        initialized: false,
        region: this.config?.region,
        error: errorMessage,
        lastCheck: this.lastHealthCheck,
      };
    }
  }

  private logOperation(
    operation: string,
    awsAccountId: string | undefined,
    resourceId: string | undefined,
    resourceType: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: QuickSightOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      awsAccountId,
      resourceId,
      resourceType,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): QuickSightOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  clearAuditLog(): void {
    this.auditLog = [];
  }

  /**
   * List all dashboards in an AWS account
   */
  async listDashboards(awsAccountId: string): Promise<QuickSightDashboard[]> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new ListDashboardsCommand({
        AwsAccountId: awsAccountId,
      });

      const response = await this.quickSightClient.send(command);

      const dashboards: QuickSightDashboard[] = (response.DashboardSummaryList || []).map(
        (dashboard: any) => ({
          dashboardId: dashboard.DashboardId || "",
          arn: dashboard.Arn || "",
          name: dashboard.Name || "",
          version: dashboard.LatestVersionNumber?.toString() || "1",
          status: dashboard.DashboardPublishOptions?.AdHocFilteringOption?.AvailabilityStatus || "PUBLISHED",
          createdTime: dashboard.CreatedTime ? new Date(dashboard.CreatedTime) : undefined,
          lastUpdatedTime: dashboard.LastUpdatedTime ? new Date(dashboard.LastUpdatedTime) : undefined,
          description: dashboard.DashboardDescription,
          publishedVersionNumber: dashboard.PublishedVersionNumber,
        })
      );

      this.logOperation(
        "ListDashboards",
        awsAccountId,
        undefined,
        "Dashboard",
        true,
        undefined,
        {
          dashboardCount: dashboards.length,
        }
      );

      return dashboards;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListDashboards",
        awsAccountId,
        undefined,
        "Dashboard",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Describe a specific dashboard
   */
  async describeDashboard(
    awsAccountId: string,
    dashboardId: string
  ): Promise<QuickSightDashboard | null> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new DescribeDashboardCommand({
        AwsAccountId: awsAccountId,
        DashboardId: dashboardId,
      });

      const response = await this.quickSightClient.send(command);

      if (response.Dashboard) {
        const dashboard: QuickSightDashboard = {
          dashboardId: response.Dashboard.DashboardId || "",
          arn: response.Dashboard.Arn || "",
          name: response.Dashboard.Name || "",
          version: response.Dashboard.Version?.VersionNumber?.toString() || "1",
          status: "PUBLISHED",
          createdTime: response.Dashboard.CreatedTime
            ? new Date(response.Dashboard.CreatedTime)
            : undefined,
          lastUpdatedTime: response.Dashboard.LastUpdatedTime
            ? new Date(response.Dashboard.LastUpdatedTime)
            : undefined,
          description: (response.Dashboard as any).DashboardDescription,
          publishedVersionNumber: response.Dashboard.Version?.VersionNumber,
        };

        this.logOperation(
          "DescribeDashboard",
          awsAccountId,
          dashboardId,
          "Dashboard",
          true,
          undefined,
          {
            name: dashboard.name,
            version: dashboard.version,
          }
        );

        return dashboard;
      }

      return null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DescribeDashboard",
        awsAccountId,
        dashboardId,
        "Dashboard",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Create a new dashboard
   */
  async createDashboard(
    awsAccountId: string,
    dashboardId: string,
    name: string,
    options?: DashboardCreateOptions
  ): Promise<QuickSightDashboard> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new CreateDashboardCommand({
        AwsAccountId: awsAccountId,
        DashboardId: dashboardId,
        Name: name,
        SourceEntity: options?.sourceEntity as any,
        Tags: options?.tags ? Object.entries(options.tags).map(([key, value]) => ({ Key: key, Value: value })) : undefined,
        VersionDescription: options?.versionDescription,
        ThemeArn: options?.themeArn,
      });

      const response = await this.quickSightClient.send(command);

      const dashboard: QuickSightDashboard = {
        dashboardId: response.DashboardId || dashboardId,
        arn: response.Arn || "",
        name: name,
        version: response.VersionArn ? "1" : "0",
        status: "CREATED",
        createdTime: new Date(),
      };

      this.logOperation(
        "CreateDashboard",
        awsAccountId,
        dashboardId,
        "Dashboard",
        true,
        undefined,
        {
          name,
          hasSourceEntity: !!options?.sourceEntity,
        }
      );

      return dashboard;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateDashboard",
        awsAccountId,
        dashboardId,
        "Dashboard",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Delete a dashboard
   */
  async deleteDashboard(
    awsAccountId: string,
    dashboardId: string
  ): Promise<{ success: boolean; arn?: string }> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new DeleteDashboardCommand({
        AwsAccountId: awsAccountId,
        DashboardId: dashboardId,
      });

      const response = await this.quickSightClient.send(command);

      this.logOperation(
        "DeleteDashboard",
        awsAccountId,
        dashboardId,
        "Dashboard",
        true,
        undefined,
        {
          arn: response.Arn,
        }
      );

      return {
        success: true,
        arn: response.Arn,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DeleteDashboard",
        awsAccountId,
        dashboardId,
        "Dashboard",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * List all datasets in an AWS account
   */
  async listDataSets(awsAccountId: string): Promise<QuickSightDataSet[]> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new ListDataSetsCommand({
        AwsAccountId: awsAccountId,
      });

      const response = await this.quickSightClient.send(command);

      const dataSets: QuickSightDataSet[] = (response.DataSetSummaries || []).map((dataSet: any) => ({
        arn: dataSet.Arn || "",
        dataSetId: dataSet.DataSetId || "",
        name: dataSet.Name || "",
        type: "SPICE",
        createdTime: dataSet.CreatedTime ? new Date(dataSet.CreatedTime) : undefined,
        lastUpdatedTime: dataSet.LastUpdatedTime ? new Date(dataSet.LastUpdatedTime) : undefined,
      }));

      this.logOperation(
        "ListDataSets",
        awsAccountId,
        undefined,
        "DataSet",
        true,
        undefined,
        {
          dataSetCount: dataSets.length,
        }
      );

      return dataSets;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListDataSets",
        awsAccountId,
        undefined,
        "DataSet",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Describe a specific dataset
   */
  async describeDataSet(
    awsAccountId: string,
    dataSetId: string
  ): Promise<QuickSightDataSet | null> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new DescribeDataSetCommand({
        AwsAccountId: awsAccountId,
        DataSetId: dataSetId,
      });

      const response = await this.quickSightClient.send(command);

      if (response.DataSet) {
        const dataSet: QuickSightDataSet = {
          arn: response.DataSet.Arn || "",
          dataSetId: response.DataSet.DataSetId || "",
          name: response.DataSet.Name || "",
          type: "SPICE",
          createdTime: response.DataSet.CreatedTime
            ? new Date(response.DataSet.CreatedTime)
            : undefined,
          lastUpdatedTime: response.DataSet.LastUpdatedTime
            ? new Date(response.DataSet.LastUpdatedTime)
            : undefined,
          logicalTableMap: response.DataSet.LogicalTableMap as Record<string, unknown> | undefined,
          physicalTableMap: response.DataSet.PhysicalTableMap as Record<string, unknown> | undefined,
          dataSetUsageConfiguration: response.DataSet.DataSetUsageConfiguration as any,
        };

        this.logOperation(
          "DescribeDataSet",
          awsAccountId,
          dataSetId,
          "DataSet",
          true,
          undefined,
          {
            name: dataSet.name,
            type: dataSet.type,
          }
        );

        return dataSet;
      }

      return null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DescribeDataSet",
        awsAccountId,
        dataSetId,
        "DataSet",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * List all analyses in an AWS account
   */
  async listAnalyses(awsAccountId: string): Promise<QuickSightAnalysis[]> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new ListAnalysesCommand({
        AwsAccountId: awsAccountId,
      });

      const response = await this.quickSightClient.send(command);

      const analyses: QuickSightAnalysis[] = (response.AnalysisSummaryList || []).map(
        (analysis: any) => ({
          analysisId: analysis.AnalysisId || "",
          arn: analysis.Arn || "",
          name: analysis.Name || "",
          status: analysis.Status || "CREATED",
          createdTime: analysis.CreatedTime ? new Date(analysis.CreatedTime) : undefined,
          lastUpdatedTime: analysis.LastUpdatedTime
            ? new Date(analysis.LastUpdatedTime)
            : undefined,
        })
      );

      this.logOperation(
        "ListAnalyses",
        awsAccountId,
        undefined,
        "Analysis",
        true,
        undefined,
        {
          analysisCount: analyses.length,
        }
      );

      return analyses;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListAnalyses",
        awsAccountId,
        undefined,
        "Analysis",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Describe a specific analysis
   */
  async describeAnalysis(
    awsAccountId: string,
    analysisId: string
  ): Promise<QuickSightAnalysis | null> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new DescribeAnalysisCommand({
        AwsAccountId: awsAccountId,
        AnalysisId: analysisId,
      });

      const response = await this.quickSightClient.send(command);

      if (response.Analysis) {
        const analysis: QuickSightAnalysis = {
          analysisId: response.Analysis.AnalysisId || "",
          arn: response.Analysis.Arn || "",
          name: response.Analysis.Name || "",
          status: response.Analysis.Status || "CREATED",
          createdTime: response.Analysis.CreatedTime
            ? new Date(response.Analysis.CreatedTime)
            : undefined,
          lastUpdatedTime: response.Analysis.LastUpdatedTime
            ? new Date(response.Analysis.LastUpdatedTime)
            : undefined,
          sheets: (response.Analysis.Sheets || []).map((sheet: any) => ({
            sheetId: sheet.SheetId || "",
            name: sheet.Name || "",
          })),
        };

        this.logOperation(
          "DescribeAnalysis",
          awsAccountId,
          analysisId,
          "Analysis",
          true,
          undefined,
          {
            name: analysis.name,
            status: analysis.status,
            sheetCount: analysis.sheets?.length || 0,
          }
        );

        return analysis;
      }

      return null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DescribeAnalysis",
        awsAccountId,
        analysisId,
        "Analysis",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Generate embed URL for a registered user
   */
  async generateEmbedUrlForRegisteredUser(
    awsAccountId: string,
    sessionLifetimeMinutes: number,
    userArn: string,
    resourceArn?: string
  ): Promise<QuickSightEmbedUrl> {
    if (!this.quickSightClient) {
      throw new Error("[QuickSight] Service not initialized");
    }

    try {
      const command = new GenerateEmbedUrlForRegisteredUserCommand({
        AwsAccountId: awsAccountId,
        SessionLifetimeInMinutes: sessionLifetimeMinutes,
        UserArn: userArn,
        ExperienceConfiguration: {
          Dashboard: resourceArn
            ? {
                InitialDashboardId: resourceArn.split("/").pop(),
              }
            : undefined,
        },
      });

      const response = await this.quickSightClient.send(command);

      const embedUrl: QuickSightEmbedUrl = {
        embedUrl: response.EmbedUrl || "",
        status: response.$metadata?.httpStatusCode || 200,
        requestId: response.$metadata?.requestId || "",
        expiresIn: sessionLifetimeMinutes * 60,
      };

      this.logOperation(
        "GenerateEmbedUrlForRegisteredUser",
        awsAccountId,
        userArn,
        "EmbedUrl",
        true,
        undefined,
        {
          sessionLifetime: sessionLifetimeMinutes,
          hasResourceArn: !!resourceArn,
        }
      );

      return embedUrl;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GenerateEmbedUrlForRegisteredUser",
        awsAccountId,
        userArn,
        "EmbedUrl",
        false,
        errorMessage
      );
      throw error;
    }
  }
}

// Export as singleton
const awsQuickSightService = new AWSQuickSightService();

export { AWSQuickSightService };
export default awsQuickSightService;
