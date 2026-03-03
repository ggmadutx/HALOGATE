/**
 * AWS X-Ray Service
 * 
 * Production-grade X-Ray integration for distributed tracing
 * - Submit and retrieve trace segments
 * - Analyze trace summaries and service graphs
 * - Manage trace groups and sampling rules
 * - Get insights on trace data
 * - Track service performance and dependencies
 */

import {
  XRayClient,
  PutTraceSegmentsCommand,
  GetTraceSummariesCommand,
  BatchGetTracesCommand,
  GetServiceGraphCommand,
  GetTimeSeriesServiceStatisticsCommand,
  GetInsightSummariesCommand,
  GetInsightCommand,
  CreateGroupCommand,
  DeleteGroupCommand,
  GetGroupsCommand,
  CreateSamplingRuleCommand,
} from "@aws-sdk/client-xray";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSXRayConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface TraceSegment {
  traceId: string;
  id: string;
  startTime: number;
  endTime?: number;
  name: string;
  service?: string;
  user?: string;
  error?: boolean;
  throttle?: boolean;
  fault?: boolean;
  annotations?: Record<string, string | number | boolean>;
  metadata?: Record<string, Record<string, unknown>>;
  namespace?: string;
  parent_id?: string;
  http?: {
    method?: string;
    url?: string;
    status?: number;
    client_ip?: string;
  };
  aws?: Record<string, unknown>;
  subsegments?: TraceSegment[];
}

export interface TraceSegmentInput {
  traceId: string;
  id: string;
  startTime: number;
  endTime?: number;
  name: string;
  namespace?: string;
  [key: string]: unknown;
}

export interface TraceSummary {
  traceId: string;
  duration?: number;
  responseTime?: number;
  hasError?: boolean;
  hasFault?: boolean;
  hasThrottle?: boolean;
  isPartial?: boolean;
  http?: {
    httpMethod?: string;
    httpStatus?: number;
    clientIp?: string;
    userAgent?: string;
    httpUrl?: string;
  };
  annotations?: Record<string, string[] | number[]>;
  users?: Array<{ userName: string; id: string }>;
  serviceIds?: Array<{ name: string; accountId: string; type: string }>;
  resourceArns?: string[];
  matchedSamplingRule?: string;
  availabilityZones?: Array<{ name: string }>;
  entryPoint?: { name: string; accountId: string; type: string };
}

export interface TraceSummaryFilter {
  startTime?: Date;
  endTime?: Date;
  sampling?: boolean;
  serviceName?: string;
  filterExpression?: string;
  maxResults?: number;
  nextToken?: string;
}

export interface FullTrace {
  traceId: string;
  segments: TraceSegment[];
  duration?: number;
  startTime?: number;
}

export interface ServiceNode {
  referenceId: number;
  name: string;
  type?: string;
  accountId: string;
  metadata?: Record<string, unknown>;
  annotations?: Record<string, unknown[]>;
  aws?: Record<string, unknown>;
}

export interface ServiceEdge {
  referenceId: number;
  startTime: Date;
  endTime: Date;
  summaryStatistics?: {
    okCount: number;
    errorStatistics?: { throttleCount: number; otherCount: number };
    faultStatistics?: { otherCount: number };
    totalCount: number;
    totalResponseTime: number;
  };
  responseTimeHistogram?: Array<{ value: number; count: number }>;
  aliases?: Array<{ name: string; names: string[]; accountId: string }>;
}

export interface ServiceGraph {
  startTime: Date;
  endTime: Date;
  nodes: ServiceNode[];
  edges: ServiceEdge[];
  nextToken?: string;
}

export interface TimeSeriesServiceStatistics {
  timestamp: Date;
  okCount: number;
  errorStatistics?: {
    throttleCount: number;
    otherCount: number;
  };
  faultStatistics?: {
    otherCount: number;
  };
  totalCount: number;
  totalResponseTime: number;
}

export interface TimeSeriesData {
  service?: { name: string };
  timeSeriesStatistics: TimeSeriesServiceStatistics[];
  nextToken?: string;
}

export interface InsightSummary {
  insightId: string;
  startTime: Date;
  endTime?: Date;
  category?: string;
  state: "ACTIVE" | "CLOSED";
  rootCauseServiceId?: { name: string; accountId: string; type: string };
  summary?: string;
  clientRequestCount: number;
  rootCauseStatusCode?: number;
  topAnomalousServices?: Array<{
    serviceName: string;
    accountId: string;
    type: string;
  }>;
}

export interface InsightDetail extends InsightSummary {
  events: Array<{
    summary: string;
    eventTime: Date;
  }>;
  rootCauseException?: {
    name: string;
    message: string;
  };
}

export interface TraceGroup {
  groupName: string;
  groupArn: string;
  filterExpression?: string;
  insightsConfiguration?: {
    insightsEnabled: boolean;
    notificationsEnabled?: boolean;
  };
  creationTime?: Date;
}

export interface SamplingRule {
  ruleName: string;
  ruleArn?: string;
  priority: number;
  fixedRate: number;
  reservoirSize: number;
  serviceName?: string;
  serviceType?: string;
  host?: string;
  httpMethod?: string;
  urlPath?: string;
  version?: number;
  createdTime?: Date;
  modifiedTime?: Date;
}

export interface XRayOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

export interface HealthStatus {
  initialized: boolean;
  region?: string;
  error?: string;
}

class AWSXRayService {
  private xrayClient: XRayClient | null = null;
  private config: AWSXRayConfig | null = null;
  private auditLog: XRayOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeXRay({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[X-Ray] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[X-Ray] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeXRay(config: AWSXRayConfig): void {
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

    this.xrayClient = new XRayClient(clientConfig);
    this.initialized = true;

    logger.info(`[X-Ray] Initialized for region ${config.region}`);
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
    const audit: XRayOperationAudit = {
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

  getAuditLog(limit = 100): XRayOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Get service health status
   */
  getHealth(): HealthStatus {
    if (this.initialized && this.config) {
      return {
        initialized: true,
        region: this.config.region,
      };
    }

    return {
      initialized: false,
      error: this.hasCredentials() ? undefined : "Missing AWS credentials",
    };
  }

  /**
   * Submit trace segments to X-Ray
   */
  async putTraceSegments(
    traceSegmentDocuments: TraceSegmentInput[]
  ): Promise<{
    failedCount: number;
    successful: number;
  }> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    if (traceSegmentDocuments.length === 0) {
      return { failedCount: 0, successful: 0 };
    }

    try {
      const command = new PutTraceSegmentsCommand({
        TraceSegmentDocuments: traceSegmentDocuments.map((doc) =>
          JSON.stringify(doc)
        ),
      });

      const response = await this.xrayClient.send(command);

      this.logOperation("PutTraceSegments", true, undefined, {
        segmentCount: traceSegmentDocuments.length,
        failedCount: response.UnprocessedTraceSegments?.length || 0,
      });

      return {
        failedCount: response.UnprocessedTraceSegments?.length || 0,
        successful: traceSegmentDocuments.length - (response.UnprocessedTraceSegments?.length || 0),
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PutTraceSegments", false, errorMessage, {
        segmentCount: traceSegmentDocuments.length,
      });
      throw error;
    }
  }

  /**
   * Get trace summaries
   */
  async getTraceSummaries(
    startTime: Date,
    endTime: Date,
    options?: TraceSummaryFilter
  ): Promise<{
    traceSummaries: TraceSummary[];
    nextToken?: string;
    approximate: boolean;
  }> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetTraceSummariesCommand({
        StartTime: startTime,
        EndTime: endTime,
        Sampling: options?.sampling,
        FilterExpression: options?.filterExpression,
        MaxResults: options?.maxResults || 50,
        NextToken: options?.nextToken,
      });

      const response = await this.xrayClient.send(command);

      const summaries: TraceSummary[] = (response.TraceSummaries || []).map(
        (summary) => ({
          traceId: summary.Id || "",
          duration: summary.Duration,
          responseTime: summary.ResponseTime,
          hasError: summary.HasError,
          hasFault: summary.HasFault,
          hasThrottle: summary.HasThrottle,
          isPartial: summary.IsPartial,
          http: summary.Http,
          annotations: summary.Annotations,
          users: summary.Users,
          serviceIds: summary.ServiceIds,
          resourceArns: summary.ResourceARNs,
          matchedSamplingRule: summary.MatchedSamplingRule,
          availabilityZones: summary.AvailabilityZones,
          entryPoint: summary.EntryPoint,
        })
      );

      this.logOperation("GetTraceSummaries", true, undefined, {
        summaryCount: summaries.length,
        timeRange: {
          start: startTime.toISOString(),
          end: endTime.toISOString(),
        },
      });

      return {
        traceSummaries: summaries,
        nextToken: response.NextToken,
        approximate: response.Approximate || false,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetTraceSummaries", false, errorMessage, {
        timeRange: {
          start: startTime.toISOString(),
          end: endTime.toISOString(),
        },
      });
      throw error;
    }
  }

  /**
   * Get full trace details by trace IDs
   */
  async batchGetTraces(traceIds: string[]): Promise<{
    traces: FullTrace[];
    unprocessedTraceIds: string[];
  }> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    if (traceIds.length === 0) {
      return { traces: [], unprocessedTraceIds: [] };
    }

    try {
      // Batch get traces has a limit, so chunk if needed
      const maxBatchSize = 5;
      const chunks: string[][] = [];
      for (let i = 0; i < traceIds.length; i += maxBatchSize) {
        chunks.push(traceIds.slice(i, i + maxBatchSize));
      }

      const allTraces: FullTrace[] = [];
      const allUnprocessed: string[] = [];

      for (const traceBatch of chunks) {
        const command = new BatchGetTracesCommand({
          TraceIds: traceBatch,
        });

        const response = await this.xrayClient.send(command);

        if (response.Traces) {
          allTraces.push(
            ...response.Traces.map((trace) => ({
              traceId: trace.Id || "",
              segments: trace.Segments || [],
              duration: trace.Duration,
              startTime: trace.StartTime,
            }))
          );
        }

        if (response.UnprocessedTraceIds) {
          allUnprocessed.push(...response.UnprocessedTraceIds);
        }
      }

      this.logOperation("BatchGetTraces", true, undefined, {
        requestedCount: traceIds.length,
        retrievedCount: allTraces.length,
        unprocessedCount: allUnprocessed.length,
      });

      return {
        traces: allTraces,
        unprocessedTraceIds: allUnprocessed,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("BatchGetTraces", false, errorMessage, {
        requestedCount: traceIds.length,
      });
      throw error;
    }
  }

  /**
   * Get service graph
   */
  async getServiceGraph(
    startTime: Date,
    endTime: Date,
    groupName?: string
  ): Promise<ServiceGraph> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetServiceGraphCommand({
        StartTime: startTime,
        EndTime: endTime,
        GroupName: groupName,
      });

      const response = await this.xrayClient.send(command);

      const serviceGraph: ServiceGraph = {
        startTime: response.StartTime || startTime,
        endTime: response.EndTime || endTime,
        nodes: (response.Services || []).map((service) => ({
          referenceId: service.ReferenceId,
          name: service.Name || "",
          type: service.Type,
          accountId: service.AccountId || "",
          metadata: service.Metadata,
          annotations: service.Annotations,
          aws: service.Aws,
        })),
        edges: (response.Services || []).flatMap((service) =>
          (service.Edges || []).map((edge) => ({
            referenceId: edge.ReferenceId,
            startTime: edge.StartTime || startTime,
            endTime: edge.EndTime || endTime,
            summaryStatistics: edge.SummaryStatistics,
            responseTimeHistogram: edge.ResponseTimeHistogram,
            aliases: edge.Aliases,
          }))
        ),
        nextToken: response.NextToken,
      };

      this.logOperation("GetServiceGraph", true, undefined, {
        nodeCount: serviceGraph.nodes.length,
        edgeCount: serviceGraph.edges.length,
        groupName,
      });

      return serviceGraph;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetServiceGraph", false, errorMessage, {
        groupName,
        timeRange: {
          start: startTime.toISOString(),
          end: endTime.toISOString(),
        },
      });
      throw error;
    }
  }

  /**
   * Get time series service statistics
   */
  async getTimeSeriesServiceStatistics(
    startTime: Date,
    endTime: Date,
    entitySelectorExpression?: string
  ): Promise<TimeSeriesData[]> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetTimeSeriesServiceStatisticsCommand({
        StartTime: startTime,
        EndTime: endTime,
        EntitySelectorExpression: entitySelectorExpression,
      });

      const response = await this.xrayClient.send(command);

      const timeSeriesData: TimeSeriesData[] = (response.TimeSeriesServiceStatistics || []).map(
        (series) => ({
          service: series.Service,
          timeSeriesStatistics: (series.TimeSeries || []).map((ts) => ({
            timestamp: ts.Timestamp,
            okCount: ts.EdgeSummaryStatistics?.OkCount || 0,
            errorStatistics: ts.EdgeSummaryStatistics?.ErrorStatistics,
            faultStatistics: ts.EdgeSummaryStatistics?.FaultStatistics,
            totalCount: ts.EdgeSummaryStatistics?.TotalCount || 0,
            totalResponseTime: ts.EdgeSummaryStatistics?.TotalResponseTime || 0,
          })),
          nextToken: response.NextToken,
        })
      );

      this.logOperation("GetTimeSeriesServiceStatistics", true, undefined, {
        seriesCount: timeSeriesData.length,
        entitySelector: entitySelectorExpression,
      });

      return timeSeriesData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetTimeSeriesServiceStatistics", false, errorMessage, {
        entitySelector: entitySelectorExpression,
      });
      throw error;
    }
  }

  /**
   * Get insight summaries
   */
  async getInsightSummaries(
    startTime: Date,
    endTime: Date,
    states?: Array<"ACTIVE" | "CLOSED">
  ): Promise<{
    insightSummaries: InsightSummary[];
    nextToken?: string;
  }> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetInsightSummariesCommand({
        StartTime: startTime,
        EndTime: endTime,
        States: states,
      });

      const response = await this.xrayClient.send(command);

      const summaries: InsightSummary[] = (response.InsightSummaries || []).map(
        (insight) => ({
          insightId: insight.InsightId || "",
          startTime: insight.StartTime || startTime,
          endTime: insight.EndTime,
          category: insight.Categories?.[0],
          state: insight.State as "ACTIVE" | "CLOSED",
          rootCauseServiceId: insight.RootCauseServiceId,
          summary: insight.Summary,
          clientRequestCount: insight.ClientRequestCount || 0,
          rootCauseStatusCode: insight.RootCauseStatusCode,
          topAnomalousServices: insight.TopAnomalousServices,
        })
      );

      this.logOperation("GetInsightSummaries", true, undefined, {
        insightCount: summaries.length,
        states,
      });

      return {
        insightSummaries: summaries,
        nextToken: response.NextToken,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetInsightSummaries", false, errorMessage, {
        states,
      });
      throw error;
    }
  }

  /**
   * Get insight details
   */
  async getInsight(insightId: string): Promise<InsightDetail | null> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetInsightCommand({
        InsightId: insightId,
      });

      const response = await this.xrayClient.send(command);

      if (!response.Insight) {
        return null;
      }

      const insight = response.Insight;
      const detail: InsightDetail = {
        insightId: insight.InsightId || "",
        startTime: insight.StartTime || new Date(),
        endTime: insight.EndTime,
        category: insight.Categories?.[0],
        state: insight.State as "ACTIVE" | "CLOSED",
        rootCauseServiceId: insight.RootCauseServiceId,
        summary: insight.Summary,
        clientRequestCount: insight.ClientRequestCount || 0,
        rootCauseStatusCode: insight.RootCauseStatusCode,
        topAnomalousServices: insight.TopAnomalousServices,
        events: (insight.Events || []).map((event) => ({
          summary: event.Summary || "",
          eventTime: event.EventTime || new Date(),
        })),
        rootCauseException: insight.RootCauseException,
      };

      this.logOperation("GetInsight", true, undefined, {
        insightId,
        state: detail.state,
      });

      return detail;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetInsight", false, errorMessage, {
        insightId,
      });
      throw error;
    }
  }

  /**
   * Create a trace group
   */
  async createGroup(
    groupName: string,
    filterExpression?: string
  ): Promise<TraceGroup> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new CreateGroupCommand({
        GroupName: groupName,
        FilterExpression: filterExpression,
        InsightsConfiguration: {
          InsightsEnabled: true,
        },
      });

      const response = await this.xrayClient.send(command);

      const group: TraceGroup = {
        groupName: response.Group?.GroupName || "",
        groupArn: response.Group?.GroupARN || "",
        filterExpression: response.Group?.FilterExpression,
        insightsConfiguration: response.Group?.InsightsConfiguration,
        creationTime: response.Group?.CreationTime,
      };

      this.logOperation("CreateGroup", true, undefined, {
        groupName,
        hasFilter: !!filterExpression,
      });

      return group;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateGroup", false, errorMessage, {
        groupName,
      });
      throw error;
    }
  }

  /**
   * Delete a trace group
   */
  async deleteGroup(groupName: string): Promise<void> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new DeleteGroupCommand({
        GroupName: groupName,
      });

      await this.xrayClient.send(command);

      this.logOperation("DeleteGroup", true, undefined, {
        groupName,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteGroup", false, errorMessage, {
        groupName,
      });
      throw error;
    }
  }

  /**
   * Get all trace groups
   */
  async getGroups(): Promise<{
    groups: TraceGroup[];
    nextToken?: string;
  }> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new GetGroupsCommand({});

      const response = await this.xrayClient.send(command);

      const groups: TraceGroup[] = (response.Groups || []).map((group: any) => ({
        groupName: group.GroupName || "",
        groupArn: group.GroupARN || "",
        filterExpression: group.FilterExpression,
        insightsConfiguration: group.InsightsConfiguration,
        creationTime: group.CreationTime,
      }));

      this.logOperation("GetGroups", true, undefined, {
        groupCount: groups.length,
      });

      return {
        groups,
        nextToken: response.NextToken,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetGroups", false, errorMessage);
      throw error;
    }
  }

  /**
   * Create a sampling rule
   */
  async createSamplingRule(
    ruleName: string,
    priority: number,
    reservoirSize: number,
    fixedRate: number
  ): Promise<SamplingRule> {
    if (!this.xrayClient) {
      throw new Error("[X-Ray] X-Ray not initialized");
    }

    try {
      const command = new CreateSamplingRuleCommand({
        SamplingRule: {
          RuleName: ruleName,
          Priority: priority,
          ReservoirSize: reservoirSize,
          FixedRate: fixedRate,
          ServiceName: "*",
          ServiceType: "*",
          Host: "*",
          HTTPMethod: "*",
          URLPath: "*",
          Version: 1,
        },
      });

      const response = await this.xrayClient.send(command);

      const rule: SamplingRule = {
        ruleName: response.SamplingRuleRecord?.SamplingRule?.RuleName || "",
        ruleArn: response.SamplingRuleRecord?.SamplingRule?.RuleARN,
        priority: response.SamplingRuleRecord?.SamplingRule?.Priority || priority,
        fixedRate: response.SamplingRuleRecord?.SamplingRule?.FixedRate || fixedRate,
        reservoirSize: response.SamplingRuleRecord?.SamplingRule?.ReservoirSize || reservoirSize,
        serviceName: response.SamplingRuleRecord?.SamplingRule?.ServiceName,
        serviceType: response.SamplingRuleRecord?.SamplingRule?.ServiceType,
        host: response.SamplingRuleRecord?.SamplingRule?.Host,
        httpMethod: response.SamplingRuleRecord?.SamplingRule?.HTTPMethod,
        urlPath: response.SamplingRuleRecord?.SamplingRule?.URLPath,
        version: response.SamplingRuleRecord?.SamplingRule?.Version,
        createdTime: response.SamplingRuleRecord?.CreationTime,
        modifiedTime: response.SamplingRuleRecord?.LastModifiedTime,
      };

      this.logOperation("CreateSamplingRule", true, undefined, {
        ruleName,
        priority,
        reservoirSize,
        fixedRate,
      });

      return rule;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateSamplingRule", false, errorMessage, {
        ruleName,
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
const xrayService = new AWSXRayService();

export default xrayService;
