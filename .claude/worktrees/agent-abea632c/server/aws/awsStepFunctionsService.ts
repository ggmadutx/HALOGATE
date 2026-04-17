/**
 * AWS Step Functions Service
 * 
 * Production-grade Step Functions integration for workflow orchestration
 * - State machine management and execution
 * - Workflow automation for compliance and operational tasks
 * - Execution history tracking and monitoring
 * - Task success/failure callbacks for async workflows
 */

import {
  SFNClient,
  ListStateMachinesCommand,
  DescribeStateMachineCommand,
  StartExecutionCommand,
  DescribeExecutionCommand,
  ListExecutionsCommand,
  GetExecutionHistoryCommand,
  StopExecutionCommand,
  SendTaskSuccessCommand,
  SendTaskFailureCommand,
} from "@aws-sdk/client-sfn";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSStepFunctionsConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface StateMachineInfo {
  stateMachineArn: string;
  name: string;
  status: string;
  creationDate: Date;
  type?: string;
}

export interface ExecutionInfo {
  executionArn: string;
  stateMachineArn: string;
  name: string;
  status: "RUNNING" | "SUCCEEDED" | "FAILED" | "TIMED_OUT" | "ABORTED";
  startDate: Date;
  stopDate?: Date;
  input?: string;
  output?: string;
  error?: string;
  cause?: string;
}

export interface ExecutionHistoryEvent {
  id: number;
  type: string;
  timestamp: Date;
  previousEventId?: number;
  executionFailedEventDetails?: unknown;
  executionSucceededEventDetails?: unknown;
  executionAbortedEventDetails?: unknown;
  stateEnteredEventDetails?: unknown;
  stateExitedEventDetails?: unknown;
  taskFailedEventDetails?: unknown;
  taskSucceededEventDetails?: unknown;
  taskStartedEventDetails?: unknown;
  [key: string]: unknown;
}

export interface StepFunctionsOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resource?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSStepFunctionsService {
  private sfnClient: SFNClient | null = null;
  private config: AWSStepFunctionsConfig | null = null;
  private auditLog: StepFunctionsOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeStepFunctions({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(`[AWSStepFunctionsService] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[AWSStepFunctionsService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeStepFunctions(config: AWSStepFunctionsConfig): void {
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

    this.sfnClient = new SFNClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSStepFunctionsService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    resource: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: StepFunctionsOperationAudit = {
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

  getAuditLog(limit = 100): StepFunctionsOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // State Machine Operations
  async listStateMachines(): Promise<StateMachineInfo[]> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new ListStateMachinesCommand({});
      const response = await this.sfnClient.send(command);

      const stateMachines: StateMachineInfo[] = (response.stateMachines || []).map((sm) => ({
        stateMachineArn: sm.stateMachineArn!,
        name: sm.name!,
        status: "ACTIVE",
        creationDate: sm.creationDate!,
        type: sm.type,
      }));

      this.logOperation("ListStateMachines", undefined, true, undefined, {
        count: stateMachines.length,
      });

      return stateMachines;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListStateMachines", undefined, false, errorMessage);
      throw error;
    }
  }

  async describeStateMachine(stateMachineArn: string): Promise<{
    stateMachineArn: string;
    name: string;
    status: string;
    definition: string;
    roleArn: string;
    creationDate: Date;
    type?: string;
  } | null> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new DescribeStateMachineCommand({
        stateMachineArn,
      });
      const response = await this.sfnClient.send(command);

      const result = {
        stateMachineArn: response.stateMachineArn!,
        name: response.name!,
        status: response.status || "ACTIVE",
        definition: response.definition || "",
        roleArn: response.roleArn!,
        creationDate: response.creationDate!,
        type: response.type,
      };

      this.logOperation("DescribeStateMachine", stateMachineArn, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeStateMachine", stateMachineArn, false, errorMessage);
      throw error;
    }
  }

  // Execution Operations
  async startExecution(params: {
    stateMachineArn: string;
    input?: Record<string, unknown> | string;
    name?: string;
  }): Promise<{
    executionArn: string;
    startDate: Date;
  }> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    const executionName = params.name || `execution-${nanoid(8)}`;

    try {
      const command = new StartExecutionCommand({
        stateMachineArn: params.stateMachineArn,
        name: executionName,
        input: typeof params.input === "string" 
          ? params.input 
          : JSON.stringify(params.input || {}),
      });

      const response = await this.sfnClient.send(command);

      const result = {
        executionArn: response.executionArn!,
        startDate: response.startDate!,
      };

      this.logOperation("StartExecution", response.executionArn, true, undefined, {
        stateMachineArn: params.stateMachineArn,
        name: executionName,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StartExecution", params.stateMachineArn, false, errorMessage);
      throw error;
    }
  }

  async describeExecution(executionArn: string): Promise<ExecutionInfo | null> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new DescribeExecutionCommand({
        executionArn,
      });
      const response = await this.sfnClient.send(command);

      const result: ExecutionInfo = {
        executionArn: response.executionArn!,
        stateMachineArn: response.stateMachineArn!,
        name: response.name!,
        status: response.status as "RUNNING" | "SUCCEEDED" | "FAILED" | "TIMED_OUT" | "ABORTED",
        startDate: response.startDate!,
        stopDate: response.stopDate,
        input: response.input,
        output: response.output,
        error: response.error,
        cause: response.cause,
      };

      this.logOperation("DescribeExecution", executionArn, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeExecution", executionArn, false, errorMessage);
      throw error;
    }
  }

  async listExecutions(params: {
    stateMachineArn: string;
    statusFilter?: "RUNNING" | "SUCCEEDED" | "FAILED" | "TIMED_OUT" | "ABORTED";
    maxResults?: number;
  }): Promise<{
    executionArn: string;
    name: string;
    status: string;
    startDate: Date;
    stopDate?: Date;
  }[]> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new ListExecutionsCommand({
        stateMachineArn: params.stateMachineArn,
        statusFilter: params.statusFilter,
        maxResults: params.maxResults || 100,
      });

      const response = await this.sfnClient.send(command);

      const executions = (response.executions || []).map((exec) => ({
        executionArn: exec.executionArn!,
        name: exec.name!,
        status: exec.status!,
        startDate: exec.startDate!,
        stopDate: exec.stopDate,
      }));

      this.logOperation("ListExecutions", params.stateMachineArn, true, undefined, {
        count: executions.length,
        statusFilter: params.statusFilter,
      });

      return executions;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListExecutions", params.stateMachineArn, false, errorMessage);
      throw error;
    }
  }

  async getExecutionHistory(executionArn: string): Promise<ExecutionHistoryEvent[]> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new GetExecutionHistoryCommand({
        executionArn,
        maxResults: 1000,
      });

      const response = await this.sfnClient.send(command);

      const events: ExecutionHistoryEvent[] = (response.events || []).map((event) => ({
        id: event.id!,
        type: event.type!,
        timestamp: event.timestamp!,
        previousEventId: event.previousEventId,
        executionFailedEventDetails: event.executionFailedEventDetails,
        executionSucceededEventDetails: event.executionSucceededEventDetails,
        executionAbortedEventDetails: event.executionAbortedEventDetails,
        stateEnteredEventDetails: event.stateEnteredEventDetails,
        stateExitedEventDetails: event.stateExitedEventDetails,
        taskFailedEventDetails: event.taskFailedEventDetails,
        taskSucceededEventDetails: event.taskSucceededEventDetails,
        taskStartedEventDetails: event.taskStartedEventDetails,
      }));

      this.logOperation("GetExecutionHistory", executionArn, true, undefined, {
        eventCount: events.length,
      });

      return events;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetExecutionHistory", executionArn, false, errorMessage);
      throw error;
    }
  }

  async stopExecution(params: {
    executionArn: string;
    cause?: string;
  }): Promise<{
    stopDate: Date;
  }> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new StopExecutionCommand({
        executionArn: params.executionArn,
        cause: params.cause || "Manual stop requested",
      });

      const response = await this.sfnClient.send(command);

      const result = {
        stopDate: response.stopDate!,
      };

      this.logOperation("StopExecution", params.executionArn, true, undefined, {
        cause: params.cause,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StopExecution", params.executionArn, false, errorMessage);
      throw error;
    }
  }

  // Task Operations
  async sendTaskSuccess(params: {
    taskToken: string;
    output?: Record<string, unknown> | string;
  }): Promise<void> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new SendTaskSuccessCommand({
        taskToken: params.taskToken,
        output: typeof params.output === "string" 
          ? params.output 
          : JSON.stringify(params.output || {}),
      });

      await this.sfnClient.send(command);

      this.logOperation("SendTaskSuccess", params.taskToken, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SendTaskSuccess", params.taskToken, false, errorMessage);
      throw error;
    }
  }

  async sendTaskFailure(params: {
    taskToken: string;
    error?: string;
    cause?: string;
  }): Promise<void> {
    if (!this.sfnClient) throw new Error("AWS Step Functions not initialized");

    try {
      const command = new SendTaskFailureCommand({
        taskToken: params.taskToken,
        error: params.error || "TaskFailed",
        cause: params.cause || "Task execution failed",
      });

      await this.sfnClient.send(command);

      this.logOperation("SendTaskFailure", params.taskToken, true, undefined, {
        error: params.error,
        cause: params.cause,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SendTaskFailure", params.taskToken, false, errorMessage);
      throw error;
    }
  }

  // Status and Statistics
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

export const awsStepFunctionsService = new AWSStepFunctionsService();
