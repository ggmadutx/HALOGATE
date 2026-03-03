/**
 * AWS AppSync Service
 *
 * Production-grade AppSync integration for GraphQL API management
 * - Create, update, delete GraphQL APIs
 * - Manage data sources and resolvers
 * - Schema management and validation
 * - API authentication and authorization configuration
 * - API monitoring and health checks
 */

import {
  AppSyncClient,
  CreateGraphqlApiCommand,
  DeleteGraphqlApiCommand,
  GetGraphqlApiCommand,
  ListGraphqlApisCommand,
  CreateDataSourceCommand,
  DeleteDataSourceCommand,
  ListDataSourcesCommand,
  CreateResolverCommand,
  DeleteResolverCommand,
  ListResolversCommand,
  StartSchemaCreationCommand,
  GetSchemaCreationStatusCommand,
  GraphqlApi,
  DataSource,
  Resolver,
} from "@aws-sdk/client-appsync";
import { nanoid } from "nanoid";
import { logger } from "../logger";

// ============================================================================
// Configuration & Parameter Interfaces
// ============================================================================

export interface AWSAppSyncConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface CreateGraphqlApiParams {
  name: string;
  authenticationType: "API_KEY" | "AWS_IAM" | "AMAZON_COGNITO_USER_POOLS" | "OPENID_CONNECT" | "AWS_LAMBDA";
  logConfig?: {
    fieldLogLevel: "NONE" | "ERROR" | "ALL";
    cloudWatchLogsRoleArn: string;
  };
  additionalAuthenticationProviders?: Array<{
    authenticationType: "API_KEY" | "AWS_IAM" | "AMAZON_COGNITO_USER_POOLS" | "OPENID_CONNECT" | "AWS_LAMBDA";
  }>;
  xrayEnabled?: boolean;
  tags?: Record<string, string>;
}

export interface CreateDataSourceParams {
  apiId: string;
  name: string;
  type: "AWS_LAMBDA" | "AMAZON_DYNAMODB" | "AMAZON_ELASTICSEARCH" | "HTTP" | "AMAZON_OPENSEARCH_SERVICE" | "RELATIONAL_DATABASE";
  config?: {
    lambdaConfig?: {
      lambdaFunctionArn: string;
    };
    dynamodbConfig?: {
      tableName: string;
      awsRegion: string;
      useCallerCredentials?: boolean;
    };
    elasticsearchConfig?: {
      endpoint: string;
      awsRegion: string;
    };
    httpConfig?: {
      endpoint: string;
      authorizationConfig?: {
        authorizationType: "AWS_IAM";
        awsIamConfig?: {
          signingRegion: string;
          signingServiceName: string;
        };
        apiKeyConfig?: {
          apiKey: string;
        };
      };
    };
    relationalDatabaseConfig?: {
      rdsHttpEndpointConfig: {
        awsRegion: string;
        dbClusterIdentifier: string;
        databaseName?: string;
        schema?: string;
        awsSecretStoreArn: string;
      };
      relationalDatabaseSourceType: "RDS_HTTP_ENDPOINT";
    };
  };
  description?: string;
  serviceRoleArn?: string;
}

export interface CreateResolverParams {
  apiId: string;
  typeName: string;
  fieldName: string;
  dataSourceName: string;
  requestMappingTemplate?: string;
  responseMappingTemplate?: string;
  cachingConfig?: {
    ttl: number;
    cachingKeys?: string[];
  };
  kind?: "UNIT" | "PIPELINE";
  pipelineConfig?: {
    functions: string[];
  };
}

export interface StartSchemaCreationParams {
  apiId: string;
  definition: Buffer | string;
}

// ============================================================================
// Return Type Interfaces
// ============================================================================

export interface GraphqlApiInfo {
  apiId: string;
  name: string;
  authenticationType: string;
  arn: string;
  endpoint: string;
  creationTime: Date;
  lastModifiedTime?: Date;
  description?: string;
  xrayEnabled?: boolean;
}

export interface DataSourceInfo {
  dataSourceArn: string;
  name: string;
  type: string;
  description?: string;
  relationalDatabaseConfig?: unknown;
  dynamodbConfig?: unknown;
  lambdaConfig?: unknown;
  elasticsearchConfig?: unknown;
  httpConfig?: unknown;
  serviceRoleArn?: string;
}

export interface ResolverInfo {
  dataSourceName: string;
  typeName: string;
  fieldName: string;
  resolverArn: string;
  requestMappingTemplate?: string;
  responseMappingTemplate?: string;
  kind?: string;
}

export interface SchemaCreationStatusInfo {
  status: "PROCESSING" | "ACTIVE" | "DELETING" | "FAILED" | "SUCCESS" | "NOT_APPLICABLE";
  details?: string;
}

export interface HealthStatus {
  initialized: boolean;
  region: string | null;
  error?: string;
}

export interface AppSyncOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  apiId?: string;
  resource?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

// ============================================================================
// Service Class
// ============================================================================

class AWSAppSyncService {
  private appSyncClient: AppSyncClient | null = null;
  private config: AWSAppSyncConfig | null = null;
  private auditLog: AppSyncOperationAudit[] = [];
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
        `[AppSync] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[AppSync] Waiting for configuration - missing AWS credentials"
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

  initialize(config: AWSAppSyncConfig): void {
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

    this.appSyncClient = new AppSyncClient(clientConfig);
    this.initialized = true;

    logger.info(`[AppSync] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    apiId: string | undefined,
    resource: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: AppSyncOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      apiId,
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

  getAuditLog(limit = 100): AppSyncOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // =========================================================================
  // Health Check
  // =========================================================================

  async getHealth(): Promise<HealthStatus> {
    return {
      initialized: this.initialized,
      region: this.config?.region || null,
    };
  }

  // =========================================================================
  // GraphQL API Operations
  // =========================================================================

  async createGraphqlApi(params: CreateGraphqlApiParams): Promise<GraphqlApiInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new CreateGraphqlApiCommand({
        name: params.name,
        authenticationType: params.authenticationType,
        logConfig: params.logConfig,
        additionalAuthenticationProviders: params.additionalAuthenticationProviders,
        xrayEnabled: params.xrayEnabled,
        tags: params.tags,
      });

      const response = await this.appSyncClient.send(command);
      const api = response.graphqlApi!;

      const result: GraphqlApiInfo = {
        apiId: api.apiId!,
        name: api.name!,
        authenticationType: api.authenticationType!,
        arn: api.arn!,
        endpoint: api.uris?.GRAPHQL || "",
        creationTime: (api as any).createTime || (api as any).createdTime || new Date(),
        lastModifiedTime: (api as any).lastModifiedTime,
        xrayEnabled: api.xrayEnabled,
      };

      this.logOperation("CreateGraphqlApi", result.apiId, params.name, true, undefined, {
        authenticationType: params.authenticationType,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateGraphqlApi", undefined, params.name, false, errorMessage);
      throw error;
    }
  }

  async deleteGraphqlApi(apiId: string): Promise<void> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new DeleteGraphqlApiCommand({
        apiId,
      });

      await this.appSyncClient.send(command);

      this.logOperation("DeleteGraphqlApi", apiId, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteGraphqlApi", apiId, undefined, false, errorMessage);
      throw error;
    }
  }

  async getGraphqlApi(apiId: string): Promise<GraphqlApiInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new GetGraphqlApiCommand({
        apiId,
      });

      const response = await this.appSyncClient.send(command);
      const api = response.graphqlApi!;

      const result: GraphqlApiInfo = {
        apiId: api.apiId!,
        name: api.name!,
        authenticationType: api.authenticationType!,
        arn: api.arn!,
        endpoint: api.uris?.GRAPHQL || "",
        creationTime: (api as any).createTime || (api as any).createdTime || new Date(),
        lastModifiedTime: (api as any).lastModifiedTime,
        xrayEnabled: api.xrayEnabled,
      };

      this.logOperation("GetGraphqlApi", apiId, undefined, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetGraphqlApi", apiId, undefined, false, errorMessage);
      throw error;
    }
  }

  async listGraphqlApis(): Promise<GraphqlApiInfo[]> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new ListGraphqlApisCommand({
        maxResults: 100,
      });

      const response = await this.appSyncClient.send(command);

      const apis = (response.graphqlApis || []).map((api: GraphqlApi) => ({
        apiId: api.apiId!,
        name: api.name!,
        authenticationType: api.authenticationType!,
        arn: api.arn!,
        endpoint: api.uris?.GRAPHQL || "",
        creationTime: (api as any).createTime || (api as any).createdTime || new Date(),
        lastModifiedTime: (api as any).lastModifiedTime,
        xrayEnabled: api.xrayEnabled,
      }));

      this.logOperation("ListGraphqlApis", undefined, undefined, true, undefined, {
        count: apis.length,
      });

      return apis;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListGraphqlApis", undefined, undefined, false, errorMessage);
      throw error;
    }
  }

  // =========================================================================
  // Data Source Operations
  // =========================================================================

  async createDataSource(params: CreateDataSourceParams): Promise<DataSourceInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new CreateDataSourceCommand({
        apiId: params.apiId,
        name: params.name,
        type: params.type,
        description: params.description,
        serviceRoleArn: params.serviceRoleArn,
        lambdaConfig: params.config?.lambdaConfig,
        dynamodbConfig: params.config?.dynamodbConfig,
        elasticsearchConfig: params.config?.elasticsearchConfig,
        httpConfig: params.config?.httpConfig,
        relationalDatabaseConfig: params.config?.relationalDatabaseConfig,
      });

      const response = await this.appSyncClient.send(command);
      const ds = response.dataSource!;

      const result: DataSourceInfo = {
        dataSourceArn: ds.dataSourceArn!,
        name: ds.name!,
        type: ds.type!,
        description: ds.description,
        relationalDatabaseConfig: ds.relationalDatabaseConfig,
        dynamodbConfig: ds.dynamodbConfig,
        lambdaConfig: ds.lambdaConfig,
        elasticsearchConfig: ds.elasticsearchConfig,
        httpConfig: ds.httpConfig,
        serviceRoleArn: ds.serviceRoleArn,
      };

      this.logOperation("CreateDataSource", params.apiId, params.name, true, undefined, {
        type: params.type,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateDataSource", params.apiId, params.name, false, errorMessage);
      throw error;
    }
  }

  async deleteDataSource(apiId: string, name: string): Promise<void> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new DeleteDataSourceCommand({
        apiId,
        name,
      });

      await this.appSyncClient.send(command);

      this.logOperation("DeleteDataSource", apiId, name, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteDataSource", apiId, name, false, errorMessage);
      throw error;
    }
  }

  async listDataSources(apiId: string): Promise<DataSourceInfo[]> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new ListDataSourcesCommand({
        apiId,
        maxResults: 100,
      });

      const response = await this.appSyncClient.send(command);

      const dataSources = (response.dataSources || []).map((ds: DataSource) => ({
        dataSourceArn: ds.dataSourceArn!,
        name: ds.name!,
        type: ds.type!,
        description: ds.description,
        relationalDatabaseConfig: ds.relationalDatabaseConfig,
        dynamodbConfig: ds.dynamodbConfig,
        lambdaConfig: ds.lambdaConfig,
        elasticsearchConfig: ds.elasticsearchConfig,
        httpConfig: ds.httpConfig,
        serviceRoleArn: ds.serviceRoleArn,
      }));

      this.logOperation("ListDataSources", apiId, undefined, true, undefined, {
        count: dataSources.length,
      });

      return dataSources;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListDataSources", apiId, undefined, false, errorMessage);
      throw error;
    }
  }

  // =========================================================================
  // Resolver Operations
  // =========================================================================

  async createResolver(params: CreateResolverParams): Promise<ResolverInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new CreateResolverCommand({
        apiId: params.apiId,
        typeName: params.typeName,
        fieldName: params.fieldName,
        dataSourceName: params.dataSourceName,
        requestMappingTemplate: params.requestMappingTemplate,
        responseMappingTemplate: params.responseMappingTemplate,
        cachingConfig: params.cachingConfig,
        kind: params.kind,
        pipelineConfig: params.pipelineConfig,
      });

      const response = await this.appSyncClient.send(command);
      const resolver = response.resolver!;

      const result: ResolverInfo = {
        dataSourceName: resolver.dataSourceName!,
        typeName: resolver.typeName!,
        fieldName: resolver.fieldName!,
        resolverArn: resolver.resolverArn!,
        requestMappingTemplate: resolver.requestMappingTemplate,
        responseMappingTemplate: resolver.responseMappingTemplate,
        kind: resolver.kind,
      };

      this.logOperation(
        "CreateResolver",
        params.apiId,
        `${params.typeName}.${params.fieldName}`,
        true,
        undefined,
        { dataSourceName: params.dataSourceName }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateResolver",
        params.apiId,
        `${params.typeName}.${params.fieldName}`,
        false,
        errorMessage
      );
      throw error;
    }
  }

  async deleteResolver(apiId: string, typeName: string, fieldName: string): Promise<void> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new DeleteResolverCommand({
        apiId,
        typeName,
        fieldName,
      });

      await this.appSyncClient.send(command);

      this.logOperation("DeleteResolver", apiId, `${typeName}.${fieldName}`, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteResolver", apiId, `${typeName}.${fieldName}`, false, errorMessage);
      throw error;
    }
  }

  async listResolvers(apiId: string, typeName: string): Promise<ResolverInfo[]> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new ListResolversCommand({
        apiId,
        typeName,
        maxResults: 100,
      });

      const response = await this.appSyncClient.send(command);

      const resolvers = (response.resolvers || []).map((resolver: Resolver) => ({
        dataSourceName: resolver.dataSourceName!,
        typeName: resolver.typeName!,
        fieldName: resolver.fieldName!,
        resolverArn: resolver.resolverArn!,
        requestMappingTemplate: resolver.requestMappingTemplate,
        responseMappingTemplate: resolver.responseMappingTemplate,
        kind: resolver.kind,
      }));

      this.logOperation("ListResolvers", apiId, typeName, true, undefined, {
        count: resolvers.length,
      });

      return resolvers;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListResolvers", apiId, typeName, false, errorMessage);
      throw error;
    }
  }

  // =========================================================================
  // Schema Operations
  // =========================================================================

  async startSchemaCreation(params: StartSchemaCreationParams): Promise<SchemaCreationStatusInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      let definitionBytes: Uint8Array;
      if (typeof params.definition === "string") {
        definitionBytes = new TextEncoder().encode(params.definition);
      } else {
        definitionBytes = new Uint8Array(params.definition);
      }

      const command = new StartSchemaCreationCommand({
        apiId: params.apiId,
        definition: definitionBytes,
      });

      const response = await this.appSyncClient.send(command);

      const result: SchemaCreationStatusInfo = {
        status: (response.status || "PROCESSING") as SchemaCreationStatusInfo["status"],
        details: response.status,
      };

      this.logOperation("StartSchemaCreation", params.apiId, undefined, true, undefined, {
        definitionLength: definitionBytes.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StartSchemaCreation", params.apiId, undefined, false, errorMessage);
      throw error;
    }
  }

  async getSchemaCreationStatus(apiId: string): Promise<SchemaCreationStatusInfo> {
    if (!this.appSyncClient) throw new Error("AWS AppSync not initialized");

    try {
      const command = new GetSchemaCreationStatusCommand({
        apiId,
      });

      const response = await this.appSyncClient.send(command);

      const result: SchemaCreationStatusInfo = {
        status: (response.status || "NOT_APPLICABLE") as SchemaCreationStatusInfo["status"],
        details: response.details,
      };

      this.logOperation("GetSchemaCreationStatus", apiId, undefined, true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetSchemaCreationStatus", apiId, undefined, false, errorMessage);
      throw error;
    }
  }

  // =========================================================================
  // Status and Statistics
  // =========================================================================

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

// ============================================================================
// Export Singleton Instance
// ============================================================================

const awsAppSyncService = new AWSAppSyncService();

export default awsAppSyncService;
