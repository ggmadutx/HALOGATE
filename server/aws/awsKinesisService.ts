/**
 * AWS Kinesis Service
 * 
 * Production-grade Kinesis integration for streaming data
 * - Stream creation and management
 * - Record publishing (single and batch)
 * - Shard iteration and record retrieval
 * - Stream description and listing
 */

import {
  KinesisClient,
  CreateStreamCommand,
  DeleteStreamCommand,
  DescribeStreamCommand,
  ListStreamsCommand,
  PutRecordCommand,
  PutRecordsCommand,
  GetShardIteratorCommand,
  GetRecordsCommand,
  StreamDescription,
} from "@aws-sdk/client-kinesis";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSKinesisConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface KinesisRecord {
  data: string | Buffer;
  partitionKey: string;
  explicitHashKey?: string;
  sequenceNumberForOrdering?: string;
}

export interface PutRecordResult {
  shardId: string;
  sequenceNumber: string;
  encryptionType?: string;
}

export interface PutRecordsResult {
  failedRecordCount: number;
  records: {
    shardId?: string;
    sequenceNumber?: string;
    errorCode?: string;
    errorMessage?: string;
  }[];
}

export interface ShardIteratorParams {
  streamName: string;
  shardId: string;
  shardIteratorType:
    | "TRIM_HORIZON"
    | "LATEST"
    | "AT_TIMESTAMP"
    | "AFTER_SEQUENCE_NUMBER"
    | "AT_SEQUENCE_NUMBER";
  timestamp?: Date;
  startingSequenceNumber?: string;
}

export interface GetRecordsResult {
  records: {
    sequenceNumber: string;
    approximateArrivalTimestamp?: Date;
    data: Buffer;
    partitionKey: string;
    encryptionType?: string;
  }[];
  nextShardIterator?: string;
  millisBehindLatest: number;
}

export interface StreamInfo {
  streamName: string;
  streamStatus: string;
  streamArn: string;
  creationTimestamp?: Date;
  shardCount: number;
  retentionPeriod: number;
  streamModeDetails?: {
    streamMode: "PROVISIONED" | "ON_DEMAND";
  };
}

export interface KinesisOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  streamName?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSKinesisService {
  private kinesisClient: KinesisClient | null = null;
  private config: AWSKinesisConfig | null = null;
  private auditLog: KinesisOperationAudit[] = [];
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
        `[Kinesis] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[Kinesis] Waiting for configuration - missing AWS credentials"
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

  initialize(config: AWSKinesisConfig): void {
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

    this.kinesisClient = new KinesisClient(clientConfig);
    this.initialized = true;

    logger.info(`[Kinesis] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    streamName: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: KinesisOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      streamName,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): KinesisOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Stream Operations
  async createStream(params: {
    streamName: string;
    shardCount?: number;
    streamModeDetails?: {
      streamMode: "PROVISIONED" | "ON_DEMAND";
      desiredBelowMaximumShardCount?: number;
    };
  }): Promise<void> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new CreateStreamCommand({
        StreamName: params.streamName,
        ShardCount: params.shardCount,
        StreamModeDetails: params.streamModeDetails
          ? {
              StreamMode: params.streamModeDetails.streamMode,
              DesiredBelowMaximumShardCount: params.streamModeDetails.desiredBelowMaximumShardCount,
            }
          : undefined,
      });

      await this.kinesisClient.send(command);

      this.logOperation("CreateStream", params.streamName, true, undefined, {
        shardCount: params.shardCount,
        streamMode: params.streamModeDetails?.streamMode || "PROVISIONED",
      });
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateStream",
        params.streamName,
        false,
        errorMessage
      );
      throw error;
    }
  }

  async deleteStream(params: {
    streamName: string;
    enforceConsumerDeletion?: boolean;
    streamSelectionCriteria?: {
      streamCreationTimestamp?: Date;
    };
  }): Promise<void> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new DeleteStreamCommand({
        StreamName: params.streamName,
        EnforceConsumerDeletion: params.enforceConsumerDeletion,
        StreamSelectionCriteria: params.streamSelectionCriteria,
      });

      await this.kinesisClient.send(command);

      this.logOperation("DeleteStream", params.streamName, true);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DeleteStream",
        params.streamName,
        false,
        errorMessage
      );
      throw error;
    }
  }

  async describeStream(streamName: string): Promise<StreamInfo> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new DescribeStreamCommand({
        StreamName: streamName,
      });

      const response = await this.kinesisClient.send(command);
      const stream = response.StreamDescription;

      if (!stream) {
        throw new Error("Stream not found");
      }

      const streamInfo: StreamInfo = {
        streamName: stream.StreamName!,
        streamStatus: stream.StreamStatus!,
        streamArn: stream.StreamARN!,
        creationTimestamp: stream.StreamCreationTimestamp,
        shardCount: stream.Shards?.length || 0,
        retentionPeriod: stream.RetentionPeriodHours || 24,
        streamModeDetails: stream.StreamModeDetails
          ? {
              streamMode: stream.StreamModeDetails.StreamMode as
                | "PROVISIONED"
                | "ON_DEMAND",
            }
          : undefined,
      };

      this.logOperation(
        "DescribeStream",
        streamName,
        true,
        undefined,
        {
          status: stream.StreamStatus,
          shardCount: streamInfo.shardCount,
        }
      );

      return streamInfo;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DescribeStream",
        streamName,
        false,
        errorMessage
      );
      throw error;
    }
  }

  async listStreams(params?: {
    limit?: number;
    exclusiveStartStreamName?: string;
    nextToken?: string;
  }): Promise<{ streamNames: string[]; nextToken?: string }> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new ListStreamsCommand({
        Limit: params?.limit || 100,
        ExclusiveStartStreamName: params?.exclusiveStartStreamName,
        NextToken: params?.nextToken,
      });

      const response = await this.kinesisClient.send(command);

      const result = {
        streamNames: response.StreamNames || [],
        nextToken: response.NextToken,
      };

      this.logOperation("ListStreams", undefined, true, undefined, {
        count: result.streamNames.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListStreams", undefined, false, errorMessage);
      throw error;
    }
  }

  // Record Operations - Single Record
  async putRecord(params: {
    streamName: string;
    data: string | Buffer;
    partitionKey: string;
    explicitHashKey?: string;
    sequenceNumberForOrdering?: string;
  }): Promise<PutRecordResult> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const data =
        typeof params.data === "string"
          ? Buffer.from(params.data)
          : params.data;

      const command = new PutRecordCommand({
        StreamName: params.streamName,
        Data: data,
        PartitionKey: params.partitionKey,
        ExplicitHashKey: params.explicitHashKey,
        SequenceNumberForOrdering: params.sequenceNumberForOrdering,
      });

      const response = await this.kinesisClient.send(command);

      const result: PutRecordResult = {
        shardId: response.ShardId!,
        sequenceNumber: response.SequenceNumber!,
        encryptionType: response.EncryptionType,
      };

      this.logOperation("PutRecord", params.streamName, true, undefined, {
        shardId: result.shardId,
        dataSize: data.length,
        partitionKey: params.partitionKey,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "PutRecord",
        params.streamName,
        false,
        errorMessage,
        {
          partitionKey: params.partitionKey,
        }
      );
      throw error;
    }
  }

  // Record Operations - Multiple Records
  async putRecords(params: {
    streamName: string;
    records: KinesisRecord[];
  }): Promise<PutRecordsResult> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new PutRecordsCommand({
        StreamName: params.streamName,
        Records: params.records.map((record) => ({
          Data:
            typeof record.data === "string"
              ? Buffer.from(record.data)
              : record.data,
          PartitionKey: record.partitionKey,
          ExplicitHashKey: record.explicitHashKey,
          SequenceNumberForOrdering: record.sequenceNumberForOrdering,
        })),
      });

      const response = await this.kinesisClient.send(command);

      const result: PutRecordsResult = {
        failedRecordCount: response.FailedRecordCount || 0,
        records: (response.Records || []).map((record) => ({
          shardId: record.ShardId,
          sequenceNumber: record.SequenceNumber,
          errorCode: record.ErrorCode,
          errorMessage: record.ErrorMessage,
        })),
      };

      this.logOperation(
        "PutRecords",
        params.streamName,
        result.failedRecordCount === 0,
        undefined,
        {
          recordCount: params.records.length,
          failedCount: result.failedRecordCount,
          totalDataSize: params.records.reduce(
            (sum, r) =>
              sum +
              (typeof r.data === "string"
                ? Buffer.from(r.data).length
                : r.data.length),
            0
          ),
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "PutRecords",
        params.streamName,
        false,
        errorMessage,
        {
          recordCount: params.records.length,
        }
      );
      throw error;
    }
  }

  // Shard Iterator Operations
  async getShardIterator(
    params: ShardIteratorParams
  ): Promise<string> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new GetShardIteratorCommand({
        StreamName: params.streamName,
        ShardId: params.shardId,
        ShardIteratorType: params.shardIteratorType,
        Timestamp: params.timestamp,
        StartingSequenceNumber: params.startingSequenceNumber,
      });

      const response = await this.kinesisClient.send(command);
      const shardIterator = response.ShardIterator!;

      this.logOperation(
        "GetShardIterator",
        params.streamName,
        true,
        undefined,
        {
          shardId: params.shardId,
          iteratorType: params.shardIteratorType,
        }
      );

      return shardIterator;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetShardIterator",
        params.streamName,
        false,
        errorMessage,
        {
          shardId: params.shardId,
          iteratorType: params.shardIteratorType,
        }
      );
      throw error;
    }
  }

  // Get Records Operations
  async getRecords(params: {
    shardIterator: string;
    limit?: number;
  }): Promise<GetRecordsResult> {
    if (!this.kinesisClient)
      throw new Error("AWS Kinesis not initialized");

    try {
      const command = new GetRecordsCommand({
        ShardIterator: params.shardIterator,
        Limit: params.limit || 100,
      });

      const response = await this.kinesisClient.send(command);

      const result: GetRecordsResult = {
        records: (response.Records || []).map((record) => ({
          sequenceNumber: record.SequenceNumber!,
          approximateArrivalTimestamp:
            record.ApproximateArrivalTimestamp,
          data: record.Data,
          partitionKey: record.PartitionKey!,
          encryptionType: record.EncryptionType,
        })),
        nextShardIterator: response.NextShardIterator,
        millisBehindLatest: response.MillisBehindLatest || 0,
      };

      this.logOperation(
        "GetRecords",
        undefined,
        true,
        undefined,
        {
          recordCount: result.records.length,
          millisBehindLatest: result.millisBehindLatest,
          hasNextIterator: !!result.nextShardIterator,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetRecords", undefined, false, errorMessage);
      throw error;
    }
  }

  // Health and Status
  async getHealth(): Promise<{
    initialized: boolean;
    region: string | null;
    error?: string;
  }> {
    if (!this.initialized) {
      return {
        initialized: false,
        region: null,
        error: "Kinesis service not initialized",
      };
    }

    if (!this.kinesisClient) {
      return {
        initialized: false,
        region: this.config?.region || null,
        error: "Kinesis client not available",
      };
    }

    try {
      // Test connectivity by listing streams
      await this.kinesisClient.send(
        new ListStreamsCommand({ Limit: 1 })
      );

      return {
        initialized: true,
        region: this.config?.region || null,
      };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        initialized: true,
        region: this.config?.region || null,
        error: errorMessage,
      };
    }
  }

  // Status and diagnostics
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

export const awsKinesisService = new AWSKinesisService();
