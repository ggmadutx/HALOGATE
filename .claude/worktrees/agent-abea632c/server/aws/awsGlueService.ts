/**
 * AWS Glue Service
 *
 * Production-grade Glue integration for ETL and data catalog
 * - Database and table management for the data catalog
 * - ETL job creation, management, and execution
 * - Crawler configuration and management
 * - Job run tracking and monitoring
 */

import {
  GlueClient,
  CreateDatabaseCommand,
  DeleteDatabaseCommand,
  GetDatabaseCommand,
  GetDatabasesCommand,
  CreateTableCommand,
  DeleteTableCommand,
  GetTableCommand,
  GetTablesCommand,
  CreateJobCommand,
  DeleteJobCommand,
  GetJobCommand,
  GetJobsCommand,
  StartJobRunCommand,
  GetJobRunCommand,
  GetCrawlersCommand,
  StartCrawlerCommand,
  type Database,
  type Table,
  type Job,
  type Crawler,
  type Column,
  type ExecutionProperty,
} from "@aws-sdk/client-glue";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSGlueConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface DatabaseInput {
  name: string;
  description?: string;
  locationUri?: string;
  parameters?: Record<string, string>;
}

export interface DatabaseInfo {
  name: string;
  description?: string;
  locationUri?: string;
  parameters?: Record<string, string>;
  createTime?: Date;
}

export interface TableInput {
  name: string;
  storageDescriptor: {
    columns: Array<{
      name: string;
      type: string;
      comment?: string;
    }>;
    location?: string;
    inputFormat?: string;
    outputFormat?: string;
    serdeInfo?: {
      serializationLibrary: string;
      parameters?: Record<string, string>;
    };
  };
  partitionKeys?: Array<{
    name: string;
    type: string;
    comment?: string;
  }>;
  parameters?: Record<string, string>;
  description?: string;
}

export interface TableInfo {
  name: string;
  databaseName: string;
  owner?: string;
  createTime?: Date;
  updateTime?: Date;
  storageDescriptor: {
    columns: Array<{
      name: string;
      type: string;
      comment?: string;
    }>;
    location?: string;
    inputFormat?: string;
    outputFormat?: string;
  };
  partitionKeys?: Array<{
    name: string;
    type: string;
  }>;
  parameters?: Record<string, string>;
  description?: string;
}

export interface JobInput {
  name: string;
  role: string;
  command: {
    name: "glueetl" | "pythonshell" | "ray";
    scriptLocation: string;
    pythonVersion?: string;
  };
  description?: string;
  executionProperty?: {
    maxConcurrentRuns?: number;
  };
  defaultArguments?: Record<string, string>;
  nonOverridableArguments?: Record<string, string>;
  timeout?: number;
  maxRetries?: number;
  glueVersion?: string;
  tags?: Record<string, string>;
  workerType?: "G.1X" | "G.2X" | "G.025X";
  numberOfWorkers?: number;
}

export interface JobInfo {
  name: string;
  role: string;
  command: {
    name: string;
    scriptLocation: string;
    pythonVersion?: string;
  };
  description?: string;
  createdOn?: Date;
  lastModifiedOn?: Date;
  executionProperty?: {
    maxConcurrentRuns?: number;
  };
  defaultArguments?: Record<string, string>;
  timeout?: number;
  maxRetries?: number;
}

export interface JobRunInfo {
  jobName: string;
  runId: string;
  status: "SUCCEEDED" | "FAILED" | "STOPPED" | "TIMEOUT" | "RUNNING" | "WAITING";
  startedOn?: Date;
  completedOn?: Date;
  jobRunState: string;
  errorMessage?: string;
  executionTime?: number;
  glueVersion?: string;
}

export interface CrawlerInfo {
  name: string;
  role: string;
  databaseName?: string;
  status?: string;
  crawlState?: "READY" | "RUNNING" | "STOPPING";
  lastCrawl?: {
    status: "SUCCEEDED" | "FAILED" | "CANCELLED";
    errorMessage?: string;
    logGroup?: string;
    logStream?: string;
  };
  lastUpdatedOn?: Date;
}

export interface GlueOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resource?: string;
  resourceType?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSGlueService {
  private glueClient: GlueClient | null = null;
  private config: AWSGlueConfig | null = null;
  private auditLog: GlueOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeGlue({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(`[Glue] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[Glue] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeGlue(config: AWSGlueConfig): void {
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

    this.glueClient = new GlueClient(clientConfig);
    this.initialized = true;

    logger.info(`[Glue] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    resource: string | undefined,
    resourceType: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: GlueOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resource,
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

  getAuditLog(limit = 100): GlueOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Database Operations
  async createDatabase(params: {
    databaseName: string;
    description?: string;
    locationUri?: string;
  }): Promise<{ databaseName: string }> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new CreateDatabaseCommand({
        DatabaseInput: {
          Name: params.databaseName,
          Description: params.description,
          LocationUri: params.locationUri,
        },
      });

      await this.glueClient.send(command);

      this.logOperation("CreateDatabase", params.databaseName, "Database", true, undefined, {
        description: params.description ? "provided" : "not provided",
      });

      return { databaseName: params.databaseName };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateDatabase", params.databaseName, "Database", false, errorMessage);
      throw error;
    }
  }

  async deleteDatabase(databaseName: string): Promise<void> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new DeleteDatabaseCommand({
        Name: databaseName,
      });

      await this.glueClient.send(command);

      this.logOperation("DeleteDatabase", databaseName, "Database", true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteDatabase", databaseName, "Database", false, errorMessage);
      throw error;
    }
  }

  async getDatabases(): Promise<DatabaseInfo[]> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetDatabasesCommand({});
      const response = await this.glueClient.send(command);

      const databases: DatabaseInfo[] = (response.DatabaseList || []).map((db: Database) => ({
        name: db.Name!,
        description: db.Description,
        locationUri: db.LocationUri,
        parameters: db.Parameters,
        createTime: db.CreateTime,
      }));

      this.logOperation("GetDatabases", undefined, "Database", true, undefined, {
        count: databases.length,
      });

      return databases;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetDatabases", undefined, "Database", false, errorMessage);
      throw error;
    }
  }

  async getDatabase(databaseName: string): Promise<DatabaseInfo | null> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetDatabaseCommand({
        Name: databaseName,
      });
      const response = await this.glueClient.send(command);

      if (!response.Database) {
        this.logOperation("GetDatabase", databaseName, "Database", true);
        return null;
      }

      const result: DatabaseInfo = {
        name: response.Database.Name!,
        description: response.Database.Description,
        locationUri: response.Database.LocationUri,
        parameters: response.Database.Parameters,
        createTime: response.Database.CreateTime,
      };

      this.logOperation("GetDatabase", databaseName, "Database", true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetDatabase", databaseName, "Database", false, errorMessage);
      throw error;
    }
  }

  // Table Operations
  async createTable(params: {
    databaseName: string;
    tableInput: TableInput;
  }): Promise<{ tableName: string; databaseName: string }> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new CreateTableCommand({
        DatabaseName: params.databaseName,
        TableInput: {
          Name: params.tableInput.name,
          StorageDescriptor: {
            Columns: params.tableInput.storageDescriptor.columns.map(col => ({
              Name: col.name,
              Type: col.type,
              Comment: col.comment,
            })),
            Location: params.tableInput.storageDescriptor.location,
            InputFormat: params.tableInput.storageDescriptor.inputFormat,
            OutputFormat: params.tableInput.storageDescriptor.outputFormat,
            SerdeInfo: params.tableInput.storageDescriptor.serdeInfo
              ? {
                  SerializationLibrary: params.tableInput.storageDescriptor.serdeInfo.serializationLibrary,
                  Parameters: params.tableInput.storageDescriptor.serdeInfo.parameters,
                }
              : undefined,
          },
          PartitionKeys: params.tableInput.partitionKeys?.map(pk => ({
            Name: pk.name,
            Type: pk.type,
            Comment: pk.comment,
          })),
          Parameters: params.tableInput.parameters,
          Description: params.tableInput.description,
        },
      });

      await this.glueClient.send(command);

      const resourceName = `${params.databaseName}.${params.tableInput.name}`;
      this.logOperation("CreateTable", resourceName, "Table", true, undefined, {
        columnCount: params.tableInput.storageDescriptor.columns.length,
      });

      return {
        tableName: params.tableInput.name,
        databaseName: params.databaseName,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const resourceName = `${params.databaseName}.${params.tableInput.name}`;
      this.logOperation("CreateTable", resourceName, "Table", false, errorMessage);
      throw error;
    }
  }

  async deleteTable(params: {
    databaseName: string;
    tableName: string;
  }): Promise<void> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new DeleteTableCommand({
        DatabaseName: params.databaseName,
        Name: params.tableName,
      });

      await this.glueClient.send(command);

      const resourceName = `${params.databaseName}.${params.tableName}`;
      this.logOperation("DeleteTable", resourceName, "Table", true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const resourceName = `${params.databaseName}.${params.tableName}`;
      this.logOperation("DeleteTable", resourceName, "Table", false, errorMessage);
      throw error;
    }
  }

  async getTables(databaseName: string): Promise<TableInfo[]> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetTablesCommand({
        DatabaseName: databaseName,
      });
      const response = await this.glueClient.send(command);

      const tables: TableInfo[] = (response.TableList || []).map((table: Table) => ({
        name: table.Name!,
        databaseName: databaseName,
        owner: table.Owner,
        createTime: table.CreateTime,
        updateTime: table.UpdateTime,
        storageDescriptor: {
          columns: (table.StorageDescriptor?.Columns || []).map((col: Column) => ({
            name: col.Name!,
            type: col.Type!,
            comment: col.Comment,
          })),
          location: table.StorageDescriptor?.Location,
          inputFormat: table.StorageDescriptor?.InputFormat,
          outputFormat: table.StorageDescriptor?.OutputFormat,
        },
        partitionKeys: (table.PartitionKeys || []).map((pk: Column) => ({
          name: pk.Name!,
          type: pk.Type!,
        })),
        parameters: table.Parameters,
        description: table.Description,
      }));

      this.logOperation("GetTables", databaseName, "Table", true, undefined, {
        count: tables.length,
      });

      return tables;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetTables", databaseName, "Table", false, errorMessage);
      throw error;
    }
  }

  async getTable(params: {
    databaseName: string;
    tableName: string;
  }): Promise<TableInfo | null> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetTableCommand({
        DatabaseName: params.databaseName,
        Name: params.tableName,
      });
      const response = await this.glueClient.send(command);

      if (!response.Table) {
        const resourceName = `${params.databaseName}.${params.tableName}`;
        this.logOperation("GetTable", resourceName, "Table", true);
        return null;
      }

      const table = response.Table;
      const result: TableInfo = {
        name: table.Name!,
        databaseName: params.databaseName,
        owner: table.Owner,
        createTime: table.CreateTime,
        updateTime: table.UpdateTime,
        storageDescriptor: {
          columns: (table.StorageDescriptor?.Columns || []).map((col: Column) => ({
            name: col.Name!,
            type: col.Type!,
            comment: col.Comment,
          })),
          location: table.StorageDescriptor?.Location,
          inputFormat: table.StorageDescriptor?.InputFormat,
          outputFormat: table.StorageDescriptor?.OutputFormat,
        },
        partitionKeys: (table.PartitionKeys || []).map((pk: Column) => ({
          name: pk.Name!,
          type: pk.Type!,
        })),
        parameters: table.Parameters,
        description: table.Description,
      };

      const resourceName = `${params.databaseName}.${params.tableName}`;
      this.logOperation("GetTable", resourceName, "Table", true);

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const resourceName = `${params.databaseName}.${params.tableName}`;
      this.logOperation("GetTable", resourceName, "Table", false, errorMessage);
      throw error;
    }
  }

  // Job Operations
  async createJob(params: JobInput): Promise<{ jobName: string }> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new CreateJobCommand({
        Name: params.name,
        Role: params.role,
        Command: {
          Name: params.command.name,
          ScriptLocation: params.command.scriptLocation,
          PythonVersion: params.command.pythonVersion,
        },
        Description: params.description,
        ExecutionProperty: params.executionProperty
          ? {
              MaxConcurrentRuns: params.executionProperty.maxConcurrentRuns,
            }
          : undefined,
        DefaultArguments: params.defaultArguments,
        NonOverridableArguments: params.nonOverridableArguments,
        Timeout: params.timeout,
        MaxRetries: params.maxRetries,
        GlueVersion: params.glueVersion,
        Tags: params.tags,
        WorkerType: params.workerType,
        NumberOfWorkers: params.numberOfWorkers,
      });

      await this.glueClient.send(command);

      this.logOperation("CreateJob", params.name, "Job", true, undefined, {
        commandName: params.command.name,
        glueVersion: params.glueVersion,
      });

      return { jobName: params.name };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateJob", params.name, "Job", false, errorMessage);
      throw error;
    }
  }

  async deleteJob(jobName: string): Promise<void> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new DeleteJobCommand({
        JobName: jobName,
      });

      await this.glueClient.send(command);

      this.logOperation("DeleteJob", jobName, "Job", true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteJob", jobName, "Job", false, errorMessage);
      throw error;
    }
  }

  async getJobs(): Promise<JobInfo[]> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetJobsCommand({});
      const response = await this.glueClient.send(command);

      const jobs: JobInfo[] = (response.Jobs || []).map((job: Job) => ({
        name: job.Name!,
        role: job.Role!,
        command: {
          name: job.Command?.Name || "",
          scriptLocation: job.Command?.ScriptLocation || "",
          pythonVersion: job.Command?.PythonVersion,
        },
        description: job.Description,
        createdOn: job.CreatedOn,
        lastModifiedOn: job.LastModifiedOn,
        executionProperty: job.ExecutionProperty
          ? {
              maxConcurrentRuns: job.ExecutionProperty.MaxConcurrentRuns,
            }
          : undefined,
        defaultArguments: job.DefaultArguments,
        timeout: job.Timeout,
        maxRetries: job.MaxRetries,
      }));

      this.logOperation("GetJobs", undefined, "Job", true, undefined, {
        count: jobs.length,
      });

      return jobs;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetJobs", undefined, "Job", false, errorMessage);
      throw error;
    }
  }

  async startJobRun(params: {
    jobName: string;
    arguments?: Record<string, string>;
    jobRunId?: string;
  }): Promise<{ jobRunId: string }> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new StartJobRunCommand({
        JobName: params.jobName,
        Arguments: params.arguments,
        JobRunId: params.jobRunId,
      });

      const response = await this.glueClient.send(command);

      const jobRunId = response.JobRunId!;

      this.logOperation("StartJobRun", params.jobName, "JobRun", true, undefined, {
        jobRunId,
      });

      return { jobRunId };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StartJobRun", params.jobName, "JobRun", false, errorMessage);
      throw error;
    }
  }

  async getJobRun(params: {
    jobName: string;
    runId: string;
  }): Promise<JobRunInfo | null> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetJobRunCommand({
        JobName: params.jobName,
        RunId: params.runId,
      });

      const response = await this.glueClient.send(command);

      if (!response.JobRun) {
        const resourceName = `${params.jobName}/${params.runId}`;
        this.logOperation("GetJobRun", resourceName, "JobRun", true);
        return null;
      }

      const jobRun = response.JobRun;
      const result: JobRunInfo = {
        jobName: params.jobName,
        runId: params.runId,
        status: (jobRun.JobRunState as "SUCCEEDED" | "FAILED" | "STOPPED" | "TIMEOUT" | "RUNNING" | "WAITING") || "RUNNING",
        startedOn: jobRun.StartedOn,
        completedOn: jobRun.CompletedOn,
        jobRunState: jobRun.JobRunState || "UNKNOWN",
        errorMessage: jobRun.ErrorMessage,
        executionTime: jobRun.ExecutionTime,
        glueVersion: jobRun.GlueVersion,
      };

      const resourceName = `${params.jobName}/${params.runId}`;
      this.logOperation("GetJobRun", resourceName, "JobRun", true, undefined, {
        status: result.status,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const resourceName = `${params.jobName}/${params.runId}`;
      this.logOperation("GetJobRun", resourceName, "JobRun", false, errorMessage);
      throw error;
    }
  }

  // Crawler Operations
  async getCrawlers(): Promise<CrawlerInfo[]> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new GetCrawlersCommand({});
      const response = await this.glueClient.send(command);

      const crawlers: CrawlerInfo[] = (response.Crawlers || []).map((crawler: Crawler) => ({
        name: crawler.Name!,
        role: crawler.Role!,
        databaseName: crawler.DatabaseName,
        status: crawler.Status,
        crawlState: (crawler.CrawlState as "READY" | "RUNNING" | "STOPPING") || "READY",
        lastCrawl: crawler.LastCrawl
          ? {
              status: (crawler.LastCrawl.Status as "SUCCEEDED" | "FAILED" | "CANCELLED") || "SUCCEEDED",
              errorMessage: crawler.LastCrawl.ErrorMessage,
              logGroup: crawler.LastCrawl.LogGroup,
              logStream: crawler.LastCrawl.LogStream,
            }
          : undefined,
        lastUpdatedOn: crawler.LastUpdatedOn,
      }));

      this.logOperation("GetCrawlers", undefined, "Crawler", true, undefined, {
        count: crawlers.length,
      });

      return crawlers;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetCrawlers", undefined, "Crawler", false, errorMessage);
      throw error;
    }
  }

  async startCrawler(crawlerName: string): Promise<void> {
    if (!this.glueClient) throw new Error("AWS Glue not initialized");

    try {
      const command = new StartCrawlerCommand({
        Name: crawlerName,
      });

      await this.glueClient.send(command);

      this.logOperation("StartCrawler", crawlerName, "Crawler", true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StartCrawler", crawlerName, "Crawler", false, errorMessage);
      throw error;
    }
  }

  // Health and Status
  async getHealth(): Promise<{
    initialized: boolean;
    region: string | null;
    error: string | null;
  }> {
    try {
      if (!this.initialized) {
        return {
          initialized: false,
          region: null,
          error: "AWS Glue service not initialized",
        };
      }

      // Try a simple operation to verify connectivity
      await this.getDatabases();

      return {
        initialized: true,
        region: this.config?.region || null,
        error: null,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return {
        initialized: true,
        region: this.config?.region || null,
        error: errorMessage,
      };
    }
  }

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

export const awsGlueService = new AWSGlueService();
