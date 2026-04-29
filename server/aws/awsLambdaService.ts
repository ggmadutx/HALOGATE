/**
 * AWS Lambda Service
 *
 * Production-grade Lambda integration for serverless functions
 * - Invoke Lambda functions synchronously and asynchronously
 * - Create, update, delete functions
 * - Manage function configurations and code
 * - List and monitor Lambda functions
 * - Track event source mappings
 */

import {
  LambdaClient,
  InvokeCommand,
  ListFunctionsCommand,
  GetFunctionCommand,
  GetFunctionConfigurationCommand,
  UpdateFunctionCodeCommand,
  CreateFunctionCommand,
  DeleteFunctionCommand,
  ListEventSourceMappingsCommand,
  InvokeCommandOutput,
  FunctionConfiguration,
  EventSourceMappingConfiguration,
  Layer,
  Runtime,
} from "@aws-sdk/client-lambda";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSLambdaConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface InvokeFunctionParams {
  functionName: string;
  payload?: Record<string, unknown>;
  invocationType?: "RequestResponse" | "Event" | "DryRun";
  qualifier?: string;
}

export interface CreateFunctionParams {
  functionName: string;
  runtime: Runtime;
  role: string;
  handler: string;
  code: {
    zipFile?: Buffer;
    s3Bucket?: string;
    s3Key?: string;
  };
  description?: string;
  timeout?: number;
  memorySize?: number;
  environment?: Record<string, string>;
  vpcConfig?: {
    subnetIds: string[];
    securityGroupIds: string[];
  };
  layers?: string[];
  tracingConfig?: {
    Mode: "Active" | "PassThrough";
  };
  publishVersion?: boolean;
}

export interface UpdateFunctionCodeParams {
  functionName: string;
  zipFile?: Buffer;
  s3Bucket?: string;
  s3Key?: string;
  s3ObjectVersion?: string;
  imageUri?: string;
  publish?: boolean;
}

export interface InvokeResult {
  statusCode: number;
  payload: Record<string, unknown>;
  functionVersion?: string;
  logResult?: string;
}

export interface FunctionInfo {
  functionName: string;
  functionArn: string;
  runtime?: string;
  role: string;
  handler?: string;
  codeSize: number;
  description?: string;
  timeout: number;
  memorySize: number;
  lastModified: string;
}

export interface FunctionConfigInfo extends FunctionInfo {
  environment?: Record<string, string>;
  vpcConfig?: {
    subnetIds: string[];
    securityGroupIds: string[];
  };
  layers?: string[];
}

export interface EventSourceMappingInfo {
  eventSourceArn?: string;
  eventSourceMappingArn: string;
  functionName: string;
  functionArn?: string;
  enabled: boolean;
  batchSize: number;
  state: string;
  stateTransitionReason?: string;
  lastModified: Date;
  maximumRetryAttempts?: number;
  maxmumBatchingWindowInSeconds?: number;
}

export interface LambdaOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  functionName?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSLambdaService {
  private lambdaClient: LambdaClient | null = null;
  private config: AWSLambdaConfig | null = null;
  private auditLog: LambdaOperationAudit[] = [];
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
        `[AWSLambdaService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[AWSLambdaService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSLambdaConfig): void {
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

    this.lambdaClient = new LambdaClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSLambdaService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    functionName: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: LambdaOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      functionName,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): LambdaOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Invoke Operations
  async invokeFunction(params: InvokeFunctionParams): Promise<InvokeResult> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new InvokeCommand({
        FunctionName: params.functionName,
        InvocationType: params.invocationType || "RequestResponse",
        Payload: params.payload ? JSON.stringify(params.payload) : undefined,
        Qualifier: params.qualifier,
      });

      const response = await this.lambdaClient.send(command);

      let payload: Record<string, unknown> = {};
      if (response.Payload) {
        const payloadStr = new TextDecoder().decode(response.Payload);
        try {
          payload = JSON.parse(payloadStr);
        } catch {
          payload = { raw: payloadStr };
        }
      }

      this.logOperation("InvokeFunction", params.functionName, true, undefined, {
        invocationType: params.invocationType || "RequestResponse",
        statusCode: response.StatusCode,
      });

      return {
        statusCode: response.StatusCode || 200,
        payload,
        logResult: response.LogResult,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("InvokeFunction", params.functionName, false, errorMessage);
      throw error;
    }
  }

  async invokeFunctionAsync(
    functionName: string,
    payload?: Record<string, unknown>
  ): Promise<string> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new InvokeCommand({
        FunctionName: functionName,
        InvocationType: "Event",
        Payload: payload ? JSON.stringify(payload) : undefined,
      });

      const response = await this.lambdaClient.send(command);

      this.logOperation("InvokeFunctionAsync", functionName, true, undefined, {
        statusCode: response.StatusCode,
      });

      return response.StatusCode?.toString() || "unknown";
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("InvokeFunctionAsync", functionName, false, errorMessage);
      throw error;
    }
  }

  // List Operations
  async listFunctions(): Promise<FunctionInfo[]> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new ListFunctionsCommand({});
      const response = await this.lambdaClient.send(command);

      const functions = (response.Functions || []).map((fn: FunctionConfiguration) => ({
        functionName: fn.FunctionName!,
        functionArn: fn.FunctionArn!,
        runtime: fn.Runtime,
        role: fn.Role!,
        handler: fn.Handler,
        codeSize: fn.CodeSize || 0,
        description: fn.Description,
        timeout: fn.Timeout || 0,
        memorySize: fn.MemorySize || 128,
        lastModified: fn.LastModified || "",
      }));

      this.logOperation("ListFunctions", undefined, true, undefined, {
        count: functions.length,
      });

      return functions;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFunctions", undefined, false, errorMessage);
      throw error;
    }
  }

  // Get Operations
  async getFunction(functionName: string): Promise<FunctionInfo> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new GetFunctionCommand({
        FunctionName: functionName,
      });

      const response = await this.lambdaClient.send(command);
      const config = response.Configuration;

      if (!config) throw new Error("No configuration returned");

      const result: FunctionInfo = {
        functionName: config.FunctionName!,
        functionArn: config.FunctionArn!,
        runtime: config.Runtime,
        role: config.Role!,
        handler: config.Handler,
        codeSize: config.CodeSize || 0,
        description: config.Description,
        timeout: config.Timeout || 0,
        memorySize: config.MemorySize || 128,
        lastModified: config.LastModified || "",
      };

      this.logOperation("GetFunction", functionName, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFunction", functionName, false, errorMessage);
      throw error;
    }
  }

  async getFunctionConfiguration(functionName: string): Promise<FunctionConfigInfo> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new GetFunctionConfigurationCommand({
        FunctionName: functionName,
      });

      const response = await this.lambdaClient.send(command);

      const result: FunctionConfigInfo = {
        functionName: response.FunctionName!,
        functionArn: response.FunctionArn!,
        runtime: response.Runtime,
        role: response.Role!,
        handler: response.Handler,
        codeSize: response.CodeSize || 0,
        description: response.Description,
        timeout: response.Timeout || 0,
        memorySize: response.MemorySize || 128,
        lastModified: response.LastModified || "",
        environment: response.Environment?.Variables,
        vpcConfig: response.VpcConfig
          ? {
              subnetIds: response.VpcConfig.SubnetIds || [],
              securityGroupIds: response.VpcConfig.SecurityGroupIds || [],
            }
          : undefined,
        layers: response.Layers?.map((l: Layer) => l.Arn || "") || [],
      };

      this.logOperation("GetFunctionConfiguration", functionName, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetFunctionConfiguration", functionName, false, errorMessage);
      throw error;
    }
  }

  // Create Operation
  async createFunction(params: CreateFunctionParams): Promise<FunctionInfo> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new CreateFunctionCommand({
        FunctionName: params.functionName,
        Runtime: params.runtime,
        Role: params.role,
        Handler: params.handler,
        Code: {
          ...(params.code.zipFile ? { ZipFile: params.code.zipFile } : {}),
          ...(params.code.s3Bucket && params.code.s3Key
            ? {
                S3Bucket: params.code.s3Bucket,
                S3Key: params.code.s3Key,
              }
            : {}),
        },
        Description: params.description,
        Timeout: params.timeout || 30,
        MemorySize: params.memorySize || 128,
        Environment: params.environment ? { Variables: params.environment } : undefined,
        VpcConfig: params.vpcConfig
          ? {
              SubnetIds: params.vpcConfig.subnetIds,
              SecurityGroupIds: params.vpcConfig.securityGroupIds,
            }
          : undefined,
        Layers: params.layers,
        TracingConfig: params.tracingConfig ? { Mode: params.tracingConfig.Mode } : undefined,
        Publish: params.publishVersion || false,
      });

      const response = await this.lambdaClient.send(command);

      const result: FunctionInfo = {
        functionName: response.FunctionName!,
        functionArn: response.FunctionArn!,
        runtime: response.Runtime,
        role: response.Role!,
        handler: response.Handler,
        codeSize: response.CodeSize || 0,
        description: response.Description,
        timeout: response.Timeout || 30,
        memorySize: response.MemorySize || 128,
        lastModified: response.LastModified || "",
      };

      this.logOperation("CreateFunction", params.functionName, true, undefined, {
        runtime: params.runtime,
        handler: params.handler,
        memorySize: params.memorySize,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateFunction", params.functionName, false, errorMessage);
      throw error;
    }
  }

  // Update Operation
  async updateFunctionCode(params: UpdateFunctionCodeParams): Promise<FunctionInfo> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new UpdateFunctionCodeCommand({
        FunctionName: params.functionName,
        ...(params.zipFile ? { ZipFile: params.zipFile } : {}),
        ...(params.s3Bucket && params.s3Key
          ? {
              S3Bucket: params.s3Bucket,
              S3Key: params.s3Key,
              S3ObjectVersion: params.s3ObjectVersion,
            }
          : {}),
        ...(params.imageUri ? { ImageUri: params.imageUri } : {}),
        Publish: params.publish || false,
      });

      const response = await this.lambdaClient.send(command);

      const result: FunctionInfo = {
        functionName: response.FunctionName!,
        functionArn: response.FunctionArn!,
        runtime: response.Runtime,
        role: response.Role!,
        handler: response.Handler,
        codeSize: response.CodeSize || 0,
        description: response.Description,
        timeout: response.Timeout || 0,
        memorySize: response.MemorySize || 128,
        lastModified: response.LastModified || "",
      };

      this.logOperation("UpdateFunctionCode", params.functionName, true, undefined, {
        publish: params.publish || false,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("UpdateFunctionCode", params.functionName, false, errorMessage);
      throw error;
    }
  }

  // Delete Operation
  async deleteFunction(functionName: string): Promise<void> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new DeleteFunctionCommand({
        FunctionName: functionName,
      });

      await this.lambdaClient.send(command);

      this.logOperation("DeleteFunction", functionName, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteFunction", functionName, false, errorMessage);
      throw error;
    }
  }

  // Event Source Mappings
  async listEventSourceMappings(functionName: string): Promise<EventSourceMappingInfo[]> {
    if (!this.lambdaClient) throw new Error("AWS Lambda not initialized");

    try {
      const command = new ListEventSourceMappingsCommand({
        FunctionName: functionName,
      });

      const response = await this.lambdaClient.send(command);

      const mappings = (response.EventSourceMappings || []).map((m: EventSourceMappingConfiguration) => ({
        eventSourceArn: m.EventSourceArn,
        eventSourceMappingArn: m.EventSourceMappingArn!,
        functionName: functionName,
        functionArn: m.FunctionArn,
        enabled: m.State === "Enabled",
        batchSize: m.BatchSize || 100,
        state: m.State || "Unknown",
        stateTransitionReason: m.StateTransitionReason,
        lastModified: m.LastModified!,
        maximumRetryAttempts: m.MaximumRetryAttempts,
        maxmumBatchingWindowInSeconds: m.MaximumBatchingWindowInSeconds,
      }));

      this.logOperation("ListEventSourceMappings", functionName, true, undefined, {
        count: mappings.length,
      });

      return mappings;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListEventSourceMappings", functionName, false, errorMessage);
      throw error;
    }
  }
}

// Export singleton instance
const awsLambdaService = new AWSLambdaService();

export default awsLambdaService;
