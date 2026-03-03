/**
 * AWS Athena SQL Query Service
 * 
 * Production-grade SQL query execution and management service
 * - Query execution (synchronous and asynchronous)
 * - Query status and result retrieval
 * - Workgroup management
 * - Named query management
 * - Query history and audit logging
 */

import {
  AthenaClient,
  StartQueryExecutionCommand,
  GetQueryExecutionCommand,
  GetQueryResultsCommand,
  StopQueryExecutionCommand,
  ListQueryExecutionsCommand,
  CreateWorkGroupCommand,
  DeleteWorkGroupCommand,
  GetWorkGroupCommand,
  ListWorkGroupsCommand,
  CreateNamedQueryCommand,
  DeleteNamedQueryCommand,
  ListNamedQueriesCommand,
  GetNamedQueryCommand,
  QueryExecutionStatus,
  Row,
  ColumnInfo,
  WorkGroup,
  NamedQuery,
} from "@aws-sdk/client-athena";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSAthenaConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface QueryExecutionResult {
  queryExecutionId: string;
  status: string;
  stateChangeReason?: string;
  submissionDateTime?: Date;
  completionDateTime?: Date;
  dataScannedInBytes?: number;
  engineExecutionTimeInMillis?: number;
  resultReuseInformation?: {
    reusedPreviousResult: boolean;
  };
}

export interface QueryResultData {
  queryExecutionId: string;
  nextToken?: string;
  rows: Array<Record<string, unknown>>;
  columnMetadata: Array<{
    name: string;
    type: string;
    label?: string;
    precision?: number;
    scale?: number;
  }>;
  resultSetMetadata?: {
    resultSetCount?: number;
  };
}

export interface WorkGroupConfig {
  name: string;
  configuration: Record<string, unknown>;
  description?: string;
  state?: string;
  creationTime?: Date;
  lastUpdated?: Date;
}

export interface QueryExecutionDetails {
  queryExecutionId: string;
  query: string;
  statementType?: string;
  resultConfiguration?: {
    outputLocation: string;
    encryptionConfiguration?: {
      encryptionOption: string;
      kmsKey?: string;
    };
  };
  resultReuseConfiguration?: {
    resultReuseByAgeConfiguration?: {
      enabled: boolean;
      maxAgeInMinutes?: number;
    };
  };
  executionParameters?: string[];
  substatementType?: string;
  queryExecutionContext?: {
    database?: string;
    catalog?: string;
  };
  status?: {
    state?: string;
    stateChangeReason?: string;
    submissionDateTime?: Date;
    completionDateTime?: Date;
  };
  statistics?: {
    engineExecutionTimeInMillis?: number;
    dataScannedInBytes?: number;
    dataManifestLocation?: string;
    resultReuseInformation?: {
      reusedPreviousResult: boolean;
    };
  };
  workGroup?: string;
}

export interface NamedQueryDetails {
  namedQueryId: string;
  name: string;
  description?: string;
  database: string;
  queryString: string;
  workGroup?: string;
  creationTime?: Date;
}

export interface ListQueryExecutionsResult {
  queryExecutionIds: string[];
  nextToken?: string;
}

export interface ListWorkGroupsResult {
  workGroups: Array<{
    name: string;
    state?: string;
    description?: string;
    creationTime?: Date;
  }>;
  nextToken?: string;
}

export interface ListNamedQueriesResult {
  namedQueryIds: string[];
  nextToken?: string;
}

export interface AthenaOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  queryExecutionId?: string;
  workGroupName?: string;
  namedQueryId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

export interface HealthStatus {
  initialized: boolean;
  region?: string;
  error?: string;
}

class AWSAthenaService {
  private athenaClient: AthenaClient | null = null;
  private config: AWSAthenaConfig | null = null;
  private auditLog: AthenaOperationAudit[] = [];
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
        `[Athena] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[Athena] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSAthenaConfig): void {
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

    this.athenaClient = new AthenaClient(clientConfig);
    this.initialized = true;

    logger.info(`[Athena] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    queryExecutionId: string | undefined,
    workGroupName: string | undefined,
    namedQueryId: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: AthenaOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      queryExecutionId,
      workGroupName,
      namedQueryId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): AthenaOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Get health status of Athena service
   */
  async getHealth(): Promise<HealthStatus> {
    try {
      if (!this.isInitialized()) {
        return {
          initialized: false,
          error: "Athena service not initialized",
        };
      }

      return {
        initialized: true,
        region: this.config?.region,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return {
        initialized: false,
        region: this.config?.region,
        error: errorMessage,
      };
    }
  }

  /**
   * Start a query execution
   */
  async startQueryExecution(
    query: string,
    database: string,
    outputLocation: string,
    workgroup?: string
  ): Promise<QueryExecutionResult> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new StartQueryExecutionCommand({
        QueryString: query,
        QueryExecutionContext: {
          Database: database,
        },
        ResultConfiguration: {
          OutputLocation: outputLocation,
        },
        ...(workgroup && { WorkGroup: workgroup }),
      });

      const response = await this.athenaClient.send(command);

      const result: QueryExecutionResult = {
        queryExecutionId: response.QueryExecutionId || "",
        status: "SUBMITTED",
      };

      this.logOperation(
        "StartQueryExecution",
        result.queryExecutionId,
        workgroup,
        undefined,
        true,
        undefined,
        {
          database,
          queryLength: query.length,
          workgroup,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "StartQueryExecution",
        undefined,
        workgroup,
        undefined,
        false,
        errorMessage,
        { database }
      );
      throw error;
    }
  }

  /**
   * Get query execution details and status
   */
  async getQueryExecution(queryExecutionId: string): Promise<QueryExecutionDetails> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new GetQueryExecutionCommand({
        QueryExecutionId: queryExecutionId,
      });

      const response = await this.athenaClient.send(command);
      const exec = response.QueryExecution || {};

      const result: QueryExecutionDetails = {
        queryExecutionId,
        query: exec.Query || "",
        statementType: exec.StatementType,
        resultConfiguration: exec.ResultConfiguration
          ? {
              outputLocation: exec.ResultConfiguration.OutputLocation || "",
              encryptionConfiguration: exec.ResultConfiguration.EncryptionConfiguration
                ? {
                    encryptionOption:
                      exec.ResultConfiguration.EncryptionConfiguration.EncryptionOption ||
                      "",
                    kmsKey:
                      exec.ResultConfiguration.EncryptionConfiguration.KmsKey,
                  }
                : undefined,
            }
          : undefined,
        resultReuseConfiguration: exec.ResultReuseConfiguration
          ? {
              resultReuseByAgeConfiguration: exec.ResultReuseConfiguration
                .ResultReuseByAgeConfiguration
                ? {
                    enabled:
                      exec.ResultReuseConfiguration.ResultReuseByAgeConfiguration
                        .Enabled || false,
                    maxAgeInMinutes:
                      exec.ResultReuseConfiguration.ResultReuseByAgeConfiguration
                        .MaxAgeInMinutes,
                  }
                : undefined,
            }
          : undefined,
        executionParameters: exec.ExecutionParameters,
        substatementType: exec.SubstatementType,
        queryExecutionContext: exec.QueryExecutionContext
          ? {
              database: exec.QueryExecutionContext.Database,
              catalog: exec.QueryExecutionContext.Catalog,
            }
          : undefined,
        status: exec.Status
          ? {
              state: exec.Status.State,
              stateChangeReason: exec.Status.StateChangeReason,
              submissionDateTime: exec.Status.SubmissionDateTime,
              completionDateTime: exec.Status.CompletionDateTime,
            }
          : undefined,
        statistics: exec.Statistics
          ? {
              engineExecutionTimeInMillis:
                exec.Statistics.EngineExecutionTimeInMillis,
              dataScannedInBytes: exec.Statistics.DataScannedInBytes,
              dataManifestLocation: exec.Statistics.DataManifestLocation,
              resultReuseInformation: exec.Statistics.ResultReuseInformation
                ? {
                    reusedPreviousResult:
                      exec.Statistics.ResultReuseInformation.ReusedPreviousResult ||
                      false,
                  }
                : undefined,
            }
          : undefined,
        workGroup: exec.WorkGroup,
      };

      this.logOperation(
        "GetQueryExecution",
        queryExecutionId,
        result.workGroup,
        undefined,
        true,
        undefined,
        {
          status: result.status?.state,
          database: result.queryExecutionContext?.database,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetQueryExecution",
        queryExecutionId,
        undefined,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Get query results
   */
  async getQueryResults(
    queryExecutionId: string,
    maxResults?: number
  ): Promise<QueryResultData> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new GetQueryResultsCommand({
        QueryExecutionId: queryExecutionId,
        MaxResults: maxResults || 1000,
      });

      const response = await this.athenaClient.send(command);

      const columnMetadata: Array<{
        name: string;
        type: string;
        label?: string;
        precision?: number;
        scale?: number;
      }> = [];

      if (response.ResultSet?.ResultSetMetadata?.ColumnInfo) {
        for (const col of response.ResultSet.ResultSetMetadata.ColumnInfo) {
          columnMetadata.push({
            name: col.Name || "",
            type: col.Type || "",
            label: col.Label,
            precision: col.Precision,
            scale: col.Scale,
          });
        }
      }

      const rows: Array<Record<string, unknown>> = [];
      if (response.ResultSet?.Rows) {
        for (const row of response.ResultSet.Rows) {
          const rowData: Record<string, unknown> = {};
          if (row.Data) {
            for (let i = 0; i < row.Data.length; i++) {
              const colName = columnMetadata[i]?.name || `column_${i}`;
              rowData[colName] = row.Data[i]?.VarCharValue;
            }
          }
          rows.push(rowData);
        }
      }

      const result: QueryResultData = {
        queryExecutionId,
        nextToken: response.NextToken,
        rows,
        columnMetadata,
        resultSetMetadata: response.ResultSet?.ResultSetMetadata
          ? {
              resultSetCount: undefined,
            }
          : undefined,
      };

      this.logOperation(
        "GetQueryResults",
        queryExecutionId,
        undefined,
        undefined,
        true,
        undefined,
        {
          rowCount: rows.length,
          columnCount: columnMetadata.length,
          hasNextToken: !!response.NextToken,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetQueryResults",
        queryExecutionId,
        undefined,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Stop a query execution
   */
  async stopQueryExecution(queryExecutionId: string): Promise<void> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new StopQueryExecutionCommand({
        QueryExecutionId: queryExecutionId,
      });

      await this.athenaClient.send(command);

      this.logOperation(
        "StopQueryExecution",
        queryExecutionId,
        undefined,
        undefined,
        true,
        undefined,
        {}
      );
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "StopQueryExecution",
        queryExecutionId,
        undefined,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * List query executions
   */
  async listQueryExecutions(
    workgroup?: string,
    maxResults?: number
  ): Promise<ListQueryExecutionsResult> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new ListQueryExecutionsCommand({
        ...(workgroup && { WorkGroup: workgroup }),
        MaxResults: maxResults || 50,
      });

      const response = await this.athenaClient.send(command);

      const result: ListQueryExecutionsResult = {
        queryExecutionIds: response.QueryExecutionIds || [],
        nextToken: response.NextToken,
      };

      this.logOperation(
        "ListQueryExecutions",
        undefined,
        workgroup,
        undefined,
        true,
        undefined,
        {
          count: result.queryExecutionIds.length,
          workgroup,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListQueryExecutions",
        undefined,
        workgroup,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Create a workgroup
   */
  async createWorkGroup(
    name: string,
    configuration: Record<string, unknown>,
    description?: string
  ): Promise<string> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new CreateWorkGroupCommand({
        Name: name,
        Description: description,
        Configuration: configuration as any,
      });

      const response = await this.athenaClient.send(command);

      this.logOperation(
        "CreateWorkGroup",
        undefined,
        name,
        undefined,
        true,
        undefined,
        {
          description,
        }
      );

      return name;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateWorkGroup",
        undefined,
        name,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Delete a workgroup
   */
  async deleteWorkGroup(name: string): Promise<void> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new DeleteWorkGroupCommand({
        WorkGroup: name,
      });

      await this.athenaClient.send(command);

      this.logOperation(
        "DeleteWorkGroup",
        undefined,
        name,
        undefined,
        true,
        undefined,
        {}
      );
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DeleteWorkGroup",
        undefined,
        name,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Get workgroup details
   */
  async getWorkGroup(name: string): Promise<WorkGroupConfig> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new GetWorkGroupCommand({
        WorkGroup: name,
      });

      const response = await this.athenaClient.send(command);
      const wg: WorkGroup = (response.WorkGroup || {}) as WorkGroup;

      const result: WorkGroupConfig = {
        name: wg.Name || name,
        configuration: (wg.Configuration || {}) as Record<string, unknown>,
        description: wg.Description,
        state: wg.State,
        creationTime: wg.CreationTime,
        lastUpdated: (wg as any).LastUpdated,
      };

      this.logOperation(
        "GetWorkGroup",
        undefined,
        name,
        undefined,
        true,
        undefined,
        {
          state: result.state,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetWorkGroup",
        undefined,
        name,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * List workgroups
   */
  async listWorkGroups(): Promise<ListWorkGroupsResult> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new ListWorkGroupsCommand({});

      const response = await this.athenaClient.send(command);

      const workGroups = (response.WorkGroups || []).map((wg: any) => ({
        name: wg.Name || "",
        state: wg.State,
        description: wg.Description,
        creationTime: wg.CreationTime,
      }));

      const result: ListWorkGroupsResult = {
        workGroups,
        nextToken: response.NextToken,
      };

      this.logOperation(
        "ListWorkGroups",
        undefined,
        undefined,
        undefined,
        true,
        undefined,
        {
          count: workGroups.length,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListWorkGroups",
        undefined,
        undefined,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Create a named query
   */
  async createNamedQuery(
    name: string,
    database: string,
    queryString: string,
    description?: string,
    workgroup?: string
  ): Promise<string> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new CreateNamedQueryCommand({
        Name: name,
        Database: database,
        QueryString: queryString,
        Description: description,
        ...(workgroup && { WorkGroup: workgroup }),
      });

      const response = await this.athenaClient.send(command);

      this.logOperation(
        "CreateNamedQuery",
        undefined,
        workgroup,
        response.NamedQueryId,
        true,
        undefined,
        {
          database,
          description,
        }
      );

      return response.NamedQueryId || "";
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateNamedQuery",
        undefined,
        workgroup,
        undefined,
        false,
        errorMessage,
        { database }
      );
      throw error;
    }
  }

  /**
   * Delete a named query
   */
  async deleteNamedQuery(namedQueryId: string): Promise<void> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new DeleteNamedQueryCommand({
        NamedQueryId: namedQueryId,
      });

      await this.athenaClient.send(command);

      this.logOperation(
        "DeleteNamedQuery",
        undefined,
        undefined,
        namedQueryId,
        true,
        undefined,
        {}
      );
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DeleteNamedQuery",
        undefined,
        undefined,
        namedQueryId,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Get named query details
   */
  async getNamedQuery(namedQueryId: string): Promise<NamedQueryDetails> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new GetNamedQueryCommand({
        NamedQueryId: namedQueryId,
      });

      const response = await this.athenaClient.send(command);
      const nq: any = response.NamedQuery || {};

      const result: NamedQueryDetails = {
        namedQueryId,
        name: nq.Name || "",
        description: nq.Description,
        database: nq.Database || "",
        queryString: nq.QueryString || "",
        workGroup: nq.WorkGroup,
        creationTime: nq.CreateTime,
      };

      this.logOperation(
        "GetNamedQuery",
        undefined,
        result.workGroup,
        namedQueryId,
        true,
        undefined,
        {
          database: result.database,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetNamedQuery",
        undefined,
        undefined,
        namedQueryId,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * List named queries
   */
  async listNamedQueries(): Promise<ListNamedQueriesResult> {
    if (!this.athenaClient) throw new Error("AWS Athena not initialized");

    try {
      const command = new ListNamedQueriesCommand({});

      const response = await this.athenaClient.send(command);

      const result: ListNamedQueriesResult = {
        namedQueryIds: response.NamedQueryIds || [],
        nextToken: response.NextToken,
      };

      this.logOperation(
        "ListNamedQueries",
        undefined,
        undefined,
        undefined,
        true,
        undefined,
        {
          count: result.namedQueryIds.length,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListNamedQueries",
        undefined,
        undefined,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }
}

const awsAthenaService = new AWSAthenaService();

export default awsAthenaService;
