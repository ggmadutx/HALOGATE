/**
 * AWS EventBridge Service
 * 
 * Production-grade EventBridge integration for event-driven architecture
 * - Event publishing to event buses
 * - Rule creation, management, and scheduling
 * - Target management for rules
 * - Event bus management
 */

import {
  EventBridgeClient,
  PutEventsCommand,
  PutRuleCommand,
  DeleteRuleCommand,
  ListRulesCommand,
  DescribeRuleCommand,
  EnableRuleCommand,
  DisableRuleCommand,
  PutTargetsCommand,
  RemoveTargetsCommand,
  ListEventBusesCommand,
} from "@aws-sdk/client-eventbridge";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSEventBridgeConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface EventBridgeEvent {
  source: string;
  detailType: string;
  detail: Record<string, unknown>;
  resources?: string[];
  eventBus?: string;
}

export interface EventBridgeRule {
  name: string;
  eventPattern?: Record<string, unknown>;
  scheduleExpression?: string;
  state: "ENABLED" | "DISABLED";
  description?: string;
  eventBusName?: string;
}

export interface EventBridgeTarget {
  id: string;
  arn: string;
  roleArn?: string;
  input?: string;
  inputPath?: string;
  inputTransformer?: {
    inputPathsMap?: Record<string, string>;
    inputTemplate: string;
  };
  deadLetterConfig?: {
    arn: string;
  };
  retryPolicy?: {
    maximumEventAge: number;
    maximumRetryAttempts: number;
  };
}

export interface PutEventsResult {
  failedEntryCount: number;
  entries: {
    eventId?: string;
    errorCode?: string;
    errorMessage?: string;
  }[];
}

export interface ListRulesResult {
  rules: EventBridgeRule[];
  nextToken?: string;
}

export interface EventBus {
  name: string;
  arn: string;
  creationTime?: Date;
}

export interface EventBridgeOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resource?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSEventBridgeService {
  private eventBridgeClient: EventBridgeClient | null = null;
  private config: AWSEventBridgeConfig | null = null;
  private auditLog: EventBridgeOperationAudit[] = [];
  private initialized = false;
  private defaultEventBus: string = "default";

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
        `[AWSEventBridgeService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[AWSEventBridgeService] Waiting for configuration - missing AWS credentials"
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

  initialize(config: AWSEventBridgeConfig): void {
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

    this.eventBridgeClient = new EventBridgeClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSEventBridgeService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getDefaultEventBus(): string {
    return this.defaultEventBus;
  }

  setDefaultEventBus(eventBus: string): void {
    this.defaultEventBus = eventBus;
  }

  private logOperation(
    operation: string,
    resource: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: EventBridgeOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resource,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): EventBridgeOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Event Operations
  async putEvents(
    entries: EventBridgeEvent[],
    eventBusName?: string
  ): Promise<PutEventsResult> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    const bus = eventBusName || this.defaultEventBus;

    try {
      const command = new PutEventsCommand({
        Entries: entries.map((entry) => ({
          Source: entry.source,
          DetailType: entry.detailType,
          Detail: JSON.stringify(entry.detail),
          Resources: entry.resources,
          EventBusName: entry.eventBus || bus,
        })),
      });

      const response = await this.eventBridgeClient.send(command);

      const result: PutEventsResult = {
        failedEntryCount: response.FailedEntryCount || 0,
        entries: (response.Entries || []).map((entry: any) => ({
          eventId: entry.EventId,
          errorCode: entry.ErrorCode,
          errorMessage: entry.ErrorMessage,
        })),
      };

      this.logOperation("PutEvents", bus, result.failedEntryCount === 0, undefined, {
        entryCount: entries.length,
        failedCount: result.failedEntryCount,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PutEvents", bus, false, errorMessage, {
        entryCount: entries.length,
      });
      throw error;
    }
  }

  // Rule Operations
  async putRule(params: {
    name: string;
    eventPattern?: Record<string, unknown>;
    scheduleExpression?: string;
    description?: string;
    state?: "ENABLED" | "DISABLED";
    eventBusName?: string;
  }): Promise<string> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new PutRuleCommand({
        Name: params.name,
        EventPattern: params.eventPattern
          ? JSON.stringify(params.eventPattern)
          : undefined,
        ScheduleExpression: params.scheduleExpression,
        Description: params.description,
        State: params.state || "ENABLED",
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      const response = await this.eventBridgeClient.send(command);

      this.logOperation("PutRule", params.name, true, undefined, {
        eventBusName: params.eventBusName || this.defaultEventBus,
        hasEventPattern: !!params.eventPattern,
        hasSchedule: !!params.scheduleExpression,
      });

      return response.RuleArn!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PutRule", params.name, false, errorMessage);
      throw error;
    }
  }

  async deleteRule(params: {
    name: string;
    eventBusName?: string;
    force?: boolean;
  }): Promise<void> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new DeleteRuleCommand({
        Name: params.name,
        EventBusName: params.eventBusName || this.defaultEventBus,
        Force: params.force,
      });

      await this.eventBridgeClient.send(command);

      this.logOperation("DeleteRule", params.name, true, undefined, {
        eventBusName: params.eventBusName || this.defaultEventBus,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteRule", params.name, false, errorMessage);
      throw error;
    }
  }

  async listRules(params?: {
    eventBusName?: string;
    namePrefix?: string;
    limit?: number;
    nextToken?: string;
  }): Promise<ListRulesResult> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new ListRulesCommand({
        EventBusName: params?.eventBusName || this.defaultEventBus,
        NamePrefix: params?.namePrefix,
        Limit: params?.limit || 100,
        NextToken: params?.nextToken,
      });

      const response = await this.eventBridgeClient.send(command);

      const result: ListRulesResult = {
        rules: (response.Rules || []).map((rule: any) => ({
          name: rule.Name!,
          eventPattern: rule.EventPattern ? JSON.parse(rule.EventPattern) : undefined,
          scheduleExpression: rule.ScheduleExpression,
          state: (rule.State as "ENABLED" | "DISABLED") || "ENABLED",
          description: rule.Description,
          eventBusName: rule.EventBusName,
        })),
        nextToken: response.NextToken,
      };

      this.logOperation(
        "ListRules",
        params?.eventBusName || this.defaultEventBus,
        true,
        undefined,
        { count: result.rules.length }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListRules",
        params?.eventBusName || this.defaultEventBus,
        false,
        errorMessage
      );
      throw error;
    }
  }

  async describeRule(params: {
    name: string;
    eventBusName?: string;
  }): Promise<EventBridgeRule> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new DescribeRuleCommand({
        Name: params.name,
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      const response = await this.eventBridgeClient.send(command);

      const rule: EventBridgeRule = {
        name: response.Name!,
        eventPattern: response.EventPattern
          ? JSON.parse(response.EventPattern)
          : undefined,
        scheduleExpression: response.ScheduleExpression,
        state: (response.State as "ENABLED" | "DISABLED") || "ENABLED",
        description: response.Description,
        eventBusName: response.EventBusName,
      };

      this.logOperation("DescribeRule", params.name, true);

      return rule;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeRule", params.name, false, errorMessage);
      throw error;
    }
  }

  async enableRule(params: {
    name: string;
    eventBusName?: string;
  }): Promise<void> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new EnableRuleCommand({
        Name: params.name,
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      await this.eventBridgeClient.send(command);

      this.logOperation("EnableRule", params.name, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("EnableRule", params.name, false, errorMessage);
      throw error;
    }
  }

  async disableRule(params: {
    name: string;
    eventBusName?: string;
  }): Promise<void> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new DisableRuleCommand({
        Name: params.name,
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      await this.eventBridgeClient.send(command);

      this.logOperation("DisableRule", params.name, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DisableRule", params.name, false, errorMessage);
      throw error;
    }
  }

  // Target Operations
  async putTargets(params: {
    ruleName: string;
    targets: EventBridgeTarget[];
    eventBusName?: string;
  }): Promise<{ failedEntryCount: number; failedEntries: { id: string; error: string }[] }> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new PutTargetsCommand({
        Rule: params.ruleName,
        Targets: params.targets.map((target) => ({
          Id: target.id,
          Arn: target.arn,
          RoleArn: target.roleArn,
          Input: target.input,
          InputPath: target.inputPath,
          InputTransformer: target.inputTransformer
            ? {
                InputPathsMap: target.inputTransformer.inputPathsMap,
                InputTemplate: target.inputTransformer.inputTemplate,
              }
            : undefined,
          DeadLetterConfig: target.deadLetterConfig
            ? {
                Arn: target.deadLetterConfig.arn,
              }
            : undefined,
          RetryPolicy: target.retryPolicy
            ? {
                MaximumEventAge: target.retryPolicy.maximumEventAge,
                MaximumRetryAttempts: target.retryPolicy.maximumRetryAttempts,
              }
            : undefined,
        })),
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      const response = await this.eventBridgeClient.send(command);

      const result = {
        failedEntryCount: response.FailedEntryCount || 0,
        failedEntries: (response.FailedEntries || []).map((entry: any) => ({
          id: entry.TargetId!,
          error: entry.ErrorMessage || "Unknown error",
        })),
      };

      this.logOperation(
        "PutTargets",
        params.ruleName,
        result.failedEntryCount === 0,
        undefined,
        {
          targetCount: params.targets.length,
          failedCount: result.failedEntryCount,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PutTargets", params.ruleName, false, errorMessage, {
        targetCount: params.targets.length,
      });
      throw error;
    }
  }

  async removeTargets(params: {
    ruleName: string;
    targetIds: string[];
    eventBusName?: string;
  }): Promise<{ failedEntryCount: number; failedEntries: { id: string; error: string }[] }> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new RemoveTargetsCommand({
        Rule: params.ruleName,
        Ids: params.targetIds,
        EventBusName: params.eventBusName || this.defaultEventBus,
      });

      const response = await this.eventBridgeClient.send(command);

      const result = {
        failedEntryCount: response.FailedEntryCount || 0,
        failedEntries: (response.FailedEntries || []).map((entry: any) => ({
          id: entry.TargetId!,
          error: entry.ErrorMessage || "Unknown error",
        })),
      };

      this.logOperation(
        "RemoveTargets",
        params.ruleName,
        result.failedEntryCount === 0,
        undefined,
        {
          targetCount: params.targetIds.length,
          failedCount: result.failedEntryCount,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("RemoveTargets", params.ruleName, false, errorMessage, {
        targetCount: params.targetIds.length,
      });
      throw error;
    }
  }

  // Event Bus Operations
  async listEventBuses(params?: {
    namePrefix?: string;
    limit?: number;
    nextToken?: string;
  }): Promise<{ eventBuses: EventBus[]; nextToken?: string }> {
    if (!this.eventBridgeClient) throw new Error("AWS EventBridge not initialized");

    try {
      const command = new ListEventBusesCommand({
        NamePrefix: params?.namePrefix,
        Limit: params?.limit || 100,
        NextToken: params?.nextToken,
      });

      const response = await this.eventBridgeClient.send(command);

      const result = {
        eventBuses: (response.EventBuses || []).map((bus: any) => ({
          name: bus.Name!,
          arn: bus.Arn!,
          creationTime: bus.CreationTime,
        })),
        nextToken: response.NextToken,
      };

      this.logOperation("ListEventBuses", "all", true, undefined, {
        count: result.eventBuses.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListEventBuses", "all", false, errorMessage);
      throw error;
    }
  }

  // Status and diagnostics
  getStatus(): {
    initialized: boolean;
    hasCredentials: boolean;
    region: string | null;
    defaultEventBus: string;
    operationsLogged: number;
  } {
    return {
      initialized: this.initialized,
      hasCredentials: this.hasCredentials(),
      region: this.config?.region || null,
      defaultEventBus: this.defaultEventBus,
      operationsLogged: this.auditLog.length,
    };
  }
}

export const awsEventBridgeService = new AWSEventBridgeService();
