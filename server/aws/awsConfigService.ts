/**
 * AWS Config Service Client
 *
 * Production-grade AWS Config integration for compliance monitoring
 * - Get compliance details by config rule
 * - Retrieve compliance summaries across rules and resource types
 * - Describe config rules and compliance status
 * - Track resource configuration history
 * - List discovered resources
 * - Calculate aggregate compliance scores
 */

import {
  ConfigServiceClient,
  GetComplianceDetailsByConfigRuleCommand,
  GetComplianceSummaryByConfigRuleCommand,
  GetComplianceSummaryByResourceTypeCommand,
  DescribeConfigRulesCommand,
  DescribeComplianceByConfigRuleCommand,
  DescribeComplianceByResourceCommand,
  GetResourceConfigHistoryCommand,
  ListDiscoveredResourcesCommand,
} from "@aws-sdk/client-config-service";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSConfigConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface ComplianceDetail {
  evaluationResultIdentifier: string;
  compliance: {
    complianceType: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | "INSUFFICIENT_DATA";
    annotation?: string;
  };
  annotation?: string;
  configRuleInvokedEvent?: string;
}

export interface ComplianceSummary {
  compliantResourceCount?: {
    cappedCount?: number;
    capExceeded?: boolean;
  };
  nonCompliantResourceCount?: {
    cappedCount?: number;
    capExceeded?: boolean;
  };
  complianceSummaryByResourceType?: {
    compliantResourceCount?: {
      cappedCount?: number;
      capExceeded?: boolean;
    };
    nonCompliantResourceCount?: {
      cappedCount?: number;
      capExceeded?: boolean;
    };
  };
}

export interface ConfigRule {
  configRuleName: string;
  configRuleArn: string;
  configRuleId: string;
  description?: string;
  source: {
    sourceIdentifier: string;
    sourceDetails?: Array<{
      eventSource?: string;
      messageType?: string;
    }>;
  };
  scope?: {
    complianceResourceTypes?: string[];
    tagKey?: string;
    tagValue?: string;
  };
  createdBy?: string;
}

export interface ResourceConfigHistoryItem {
  configurationItemVersion: string;
  configurationItemMd5Hash?: string;
  configurationItem: {
    version?: string;
    configurationItemCaptureTime?: Date;
    configurationItemStatus?: string;
    configurationStateId?: string;
    configurationItemType?: string;
    arn?: string;
    resourceType?: string;
    resourceId?: string;
    resourceName?: string;
    awsRegion?: string;
    availabilityZone?: string;
    configuration?: Record<string, unknown>;
    supplementaryConfiguration?: Record<string, unknown>;
    tags?: Record<string, string>;
    relatedEvents?: string[];
    relationships?: Array<{
      relationshipName?: string;
      targetResourceType?: string;
      targetResourceId?: string;
    }>;
  };
}

export interface DiscoveredResource {
  resourceType: string;
  resourceId: string;
  resourceName?: string;
  region?: string;
}

export interface AggregateComplianceScore {
  totalResources: number;
  compliantResources: number;
  nonCompliantResources: number;
  compliancePercentage: number;
  timestamp: string;
}

export interface ConfigOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resourceName?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSConfigService {
  private configClient: ConfigServiceClient | null = null;
  private config: AWSConfigConfig | null = null;
  private auditLog: ConfigOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeConfig({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.debug(
        `[AWSConfigService] Auto-initialized from environment variables (region: ${region})`,
      );
    } else {
      logger.info("[AWSConfigService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeConfig(config: AWSConfigConfig): void {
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

    this.configClient = new ConfigServiceClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSConfigService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    resourceName: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const audit: ConfigOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resourceName,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): ConfigOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  async getComplianceDetailsByConfigRule(ruleName: string): Promise<ComplianceDetail[]> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new GetComplianceDetailsByConfigRuleCommand({
        ConfigRuleName: ruleName,
      });

      const response = await this.configClient.send(command);
      const details = (response.EvaluationResults || []).map((result: any) => ({
        evaluationResultIdentifier:
          result.EvaluationResultIdentifier?.EvaluationResultQualifier?.ConfigRuleName || "",
        compliance: {
          complianceType: (result.Compliance?.ComplianceType || "INSUFFICIENT_DATA") as
            | "COMPLIANT"
            | "NON_COMPLIANT"
            | "NOT_APPLICABLE"
            | "INSUFFICIENT_DATA",
          annotation: result.Compliance?.ComplianceByConfigRules?.Annotation,
        },
        annotation: result.Annotation,
        configRuleInvokedEvent: result.ConfigRuleInvokedEvent,
      }));

      this.logOperation("GetComplianceDetailsByConfigRule", ruleName, true, undefined, {
        resultCount: details.length,
      });

      return details;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetComplianceDetailsByConfigRule", ruleName, false, errorMessage);
      throw error;
    }
  }

  async getComplianceSummaryByConfigRule(): Promise<ComplianceSummary> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new GetComplianceSummaryByConfigRuleCommand({});

      const response = await this.configClient.send(command);
      const summary: ComplianceSummary = {
        compliantResourceCount: response.ComplianceSummary?.CompliantResourceCount
          ? {
              cappedCount: response.ComplianceSummary.CompliantResourceCount.CappedCount,
              capExceeded: response.ComplianceSummary.CompliantResourceCount.CapExceeded,
            }
          : undefined,
        nonCompliantResourceCount: response.ComplianceSummary?.NonCompliantResourceCount
          ? {
              cappedCount: response.ComplianceSummary.NonCompliantResourceCount.CappedCount,
              capExceeded: response.ComplianceSummary.NonCompliantResourceCount.CapExceeded,
            }
          : undefined,
      };

      this.logOperation("GetComplianceSummaryByConfigRule", undefined, true, undefined, {
        compliant: summary.compliantResourceCount?.cappedCount,
        nonCompliant: summary.nonCompliantResourceCount?.cappedCount,
      });

      return summary;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetComplianceSummaryByConfigRule", undefined, false, errorMessage);
      throw error;
    }
  }

  async getComplianceSummaryByResourceType(): Promise<
    Record<string, { compliant: number; nonCompliant: number }>
  > {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new GetComplianceSummaryByResourceTypeCommand({});

      const response = await this.configClient.send(command);
      const summaryByResourceType: Record<string, { compliant: number; nonCompliant: number }> = {};

      (response.ComplianceSummariesByResourceType || []).forEach((item: any) => {
        if (item.ResourceType) {
          summaryByResourceType[item.ResourceType] = {
            compliant: item.ComplianceSummary?.CompliantResourceCount?.CappedCount || 0,
            nonCompliant: item.ComplianceSummary?.NonCompliantResourceCount?.CappedCount || 0,
          };
        }
      });

      this.logOperation("GetComplianceSummaryByResourceType", undefined, true, undefined, {
        resourceTypeCount: Object.keys(summaryByResourceType).length,
      });

      return summaryByResourceType;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetComplianceSummaryByResourceType", undefined, false, errorMessage);
      throw error;
    }
  }

  async describeConfigRules(): Promise<ConfigRule[]> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new DescribeConfigRulesCommand({});

      const response = await this.configClient.send(command);
      const rules = (response.ConfigRules || []).map((rule: any) => ({
        configRuleName: rule.ConfigRuleName || "",
        configRuleArn: rule.ConfigRuleArn || "",
        configRuleId: rule.ConfigRuleId || "",
        description: rule.Description,
        source: {
          sourceIdentifier: rule.Source?.SourceIdentifier || "",
          sourceDetails: rule.Source?.SourceDetails,
        },
        scope: rule.Scope,
        createdBy: rule.CreatedBy,
      }));

      this.logOperation("DescribeConfigRules", undefined, true, undefined, {
        ruleCount: rules.length,
      });

      return rules;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeConfigRules", undefined, false, errorMessage);
      throw error;
    }
  }

  async describeComplianceByConfigRule(): Promise<
    Array<{
      configRuleName: string;
      compliance: {
        complianceType: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | "INSUFFICIENT_DATA";
      };
    }>
  > {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new DescribeComplianceByConfigRuleCommand({});

      const response = await this.configClient.send(command);
      const complianceByRule = (response.ComplianceByConfigRules || []).map((item: any) => ({
        configRuleName: item.ConfigRuleName || "",
        compliance: {
          complianceType: (item.Compliance?.ComplianceType || "INSUFFICIENT_DATA") as
            | "COMPLIANT"
            | "NON_COMPLIANT"
            | "NOT_APPLICABLE"
            | "INSUFFICIENT_DATA",
        },
      }));

      this.logOperation("DescribeComplianceByConfigRule", undefined, true, undefined, {
        ruleCount: complianceByRule.length,
      });

      return complianceByRule;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeComplianceByConfigRule", undefined, false, errorMessage);
      throw error;
    }
  }

  async describeComplianceByResource(
    resourceType: string,
    resourceId?: string,
  ): Promise<
    Array<{
      resourceType: string;
      resourceId: string;
      compliance: {
        complianceType: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | "INSUFFICIENT_DATA";
      };
      configRuleList?: string[];
    }>
  > {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new DescribeComplianceByResourceCommand({
        ResourceType: resourceType as any,
        ResourceId: resourceId,
      });

      const response = await this.configClient.send(command);
      const complianceByResource = (response.ComplianceByResources || []).map((item: any) => ({
        resourceType: item.ResourceType || "",
        resourceId: item.ResourceId || "",
        compliance: {
          complianceType: (item.Compliance?.ComplianceType || "INSUFFICIENT_DATA") as
            | "COMPLIANT"
            | "NON_COMPLIANT"
            | "NOT_APPLICABLE"
            | "INSUFFICIENT_DATA",
        },
        configRuleList: item.Compliance?.ComplianceByConfigRules
          ? Object.keys(item.Compliance.ComplianceByConfigRules)
          : undefined,
      }));

      this.logOperation(
        "DescribeComplianceByResource",
        `${resourceType}/${resourceId || "all"}`,
        true,
        undefined,
        {
          resourceCount: complianceByResource.length,
        },
      );

      return complianceByResource;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DescribeComplianceByResource",
        `${resourceType}/${resourceId || "all"}`,
        false,
        errorMessage,
      );
      throw error;
    }
  }

  async getResourceConfigHistory(
    resourceType: string,
    resourceId: string,
  ): Promise<ResourceConfigHistoryItem[]> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new GetResourceConfigHistoryCommand({
        resourceType: resourceType as any,
        resourceId,
      });

      const response = await this.configClient.send(command);
      const history = (response.configurationItems || []).map((item: any) => ({
        configurationItemVersion: item.version || "",
        configurationItemMd5Hash: item.configurationItemMD5Hash,
        configurationItem: {
          version: item.version,
          configurationItemCaptureTime: item.configurationItemCaptureTime,
          configurationItemStatus: item.configurationItemStatus,
          configurationStateId: item.configurationStateId,
          configurationItemType: item.resourceType,
          arn: item.arn,
          resourceType: item.resourceType,
          resourceId: item.resourceId,
          resourceName: item.resourceName,
          awsRegion: item.awsRegion,
          availabilityZone: item.availabilityZone,
          configuration: item.configuration ? JSON.parse(item.configuration) : undefined,
          supplementaryConfiguration: item.supplementaryConfiguration,
          tags: item.tags,
          relatedEvents: item.relatedEvents,
          relationships: item.relationships,
        },
      }));

      this.logOperation(
        "GetResourceConfigHistory",
        `${resourceType}/${resourceId}`,
        true,
        undefined,
        {
          historyCount: history.length,
        },
      );

      return history;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetResourceConfigHistory",
        `${resourceType}/${resourceId}`,
        false,
        errorMessage,
      );
      throw error;
    }
  }

  async listDiscoveredResources(resourceType?: string): Promise<DiscoveredResource[]> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const command = new ListDiscoveredResourcesCommand({
        resourceType: resourceType as any,
      });

      const response = await this.configClient.send(command);
      const resources = (response.resourceIdentifiers || []).map((item: any) => ({
        resourceType: item.resourceType || "",
        resourceId: item.resourceId || "",
        resourceName: item.resourceName,
        region: item.awsRegion,
      }));

      this.logOperation("ListDiscoveredResources", resourceType, true, undefined, {
        resourceCount: resources.length,
      });

      return resources;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListDiscoveredResources", resourceType, false, errorMessage);
      throw error;
    }
  }

  async getAggregateComplianceScore(): Promise<AggregateComplianceScore> {
    if (!this.configClient) throw new Error("AWS Config not initialized");

    try {
      const summaryByResourceType = await this.getComplianceSummaryByResourceType();

      let totalResources = 0;
      let compliantResources = 0;
      let nonCompliantResources = 0;

      Object.values(summaryByResourceType).forEach((summary) => {
        const compliant = summary.compliant || 0;
        const nonCompliant = summary.nonCompliant || 0;
        totalResources += compliant + nonCompliant;
        compliantResources += compliant;
        nonCompliantResources += nonCompliant;
      });

      const compliancePercentage =
        totalResources > 0 ? (compliantResources / totalResources) * 100 : 0;

      const score: AggregateComplianceScore = {
        totalResources,
        compliantResources,
        nonCompliantResources,
        compliancePercentage: Math.round(compliancePercentage * 100) / 100,
        timestamp: new Date().toISOString(),
      };

      this.logOperation("GetAggregateComplianceScore", undefined, true, undefined, {
        totalResources,
        compliant: compliantResources,
        nonCompliant: nonCompliantResources,
        percentage: score.compliancePercentage,
      });

      return score;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetAggregateComplianceScore", undefined, false, errorMessage);
      throw error;
    }
  }
}

const awsConfigService = new AWSConfigService();

export { awsConfigService };
export default awsConfigService;
