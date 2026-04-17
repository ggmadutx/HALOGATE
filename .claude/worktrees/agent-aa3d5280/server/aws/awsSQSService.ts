/**
 * AWS SQS Service
 *
 * Production-grade SQS integration for message queuing
 * - Queue creation and management (standard and FIFO)
 * - Message sending and receiving
 * - Batch message operations
 * - Queue attribute management
 * - Message deletion and purging
 */

import {
  SQSClient,
  CreateQueueCommand,
  DeleteQueueCommand,
  ListQueuesCommand,
  GetQueueUrlCommand,
  SendMessageCommand,
  SendMessageBatchCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  DeleteMessageBatchCommand,
  GetQueueAttributesCommand,
  PurgeQueueCommand,
  Message,
  SendMessageBatchRequestEntry,
  DeleteMessageBatchRequestEntry,
} from "@aws-sdk/client-sqs";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSSQSConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface CreateQueueOptions {
  delaySeconds?: number;
  messageRetentionSeconds?: number;
  visibilityTimeout?: number;
  maxMessageBytes?: number;
  fifoQueue?: boolean;
  contentBasedDeduplication?: boolean;
  deduplicationScope?: "queue" | "messageGroup";
  fifoThroughputLimit?: "perQueue" | "perMessageGroupId";
  tags?: Record<string, string>;
}

export interface SendMessageOptions {
  delaySeconds?: number;
  messageGroupId?: string;
  messageDeduplicationId?: string;
  attributes?: Record<string, { StringValue?: string; BinaryValue?: Buffer; DataType: string }>;
}

export interface SendMessageBatchEntry extends SendMessageBatchRequestEntry {
  // Extends AWS SDK type
}

export interface DeleteMessageBatchEntry extends DeleteMessageBatchRequestEntry {
  // Extends AWS SDK type
}

export interface ReceivedMessage {
  messageId?: string;
  receiptHandle?: string;
  body?: string;
  attributes?: Record<string, string>;
  messageAttributes?: Record<string, { stringValue?: string; binaryValue?: Buffer; dataType: string }>;
  md5OfBody?: string;
}

export interface QueueInfo {
  queueUrl: string;
  queueArn?: string;
}

export interface SQSOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  queueUrl?: string;
  queueName?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

export interface HealthStatus {
  initialized: boolean;
  region?: string;
  error?: string;
}

export interface SendMessageResult {
  messageId: string;
  md5OfMessageBody: string;
  sequenceNumber?: string;
}

export interface SendMessageBatchResult {
  successful: SendMessageResult[];
  failed: Array<{
    id: string;
    code: string;
    message: string;
    senderFault: boolean;
  }>;
}

export interface DeleteMessageBatchResult {
  successful: Array<{ id: string }>;
  failed: Array<{
    id: string;
    code: string;
    message: string;
    senderFault: boolean;
  }>;
}

class AWSSQSService {
  private sqsClient: SQSClient | null = null;
  private config: AWSSQSConfig | null = null;
  private auditLog: SQSOperationAudit[] = [];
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
      logger.info(`[SQS] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[SQS] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSSQSConfig): void {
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

    this.sqsClient = new SQSClient(clientConfig);
    this.initialized = true;

    logger.info(`[SQS] Initialized for region ${config.region}`);
  }

  initializeSQS(config: AWSSQSConfig): void {
    this.initialize(config);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async getHealth(): Promise<HealthStatus> {
    return {
      initialized: this.initialized,
      region: this.config?.region,
      error: this.initialized ? undefined : "SQS service not initialized",
    };
  }

  private logOperation(
    operation: string,
    queueUrl: string | undefined,
    queueName: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: SQSOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      queueUrl,
      queueName,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): SQSOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Queue Operations
  async createQueue(queueName: string, options?: CreateQueueOptions): Promise<string> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const attributes: Record<string, string> = {};

      if (options?.delaySeconds !== undefined) {
        attributes["DelaySeconds"] = options.delaySeconds.toString();
      }
      if (options?.messageRetentionSeconds !== undefined) {
        attributes["MessageRetentionPeriod"] = options.messageRetentionSeconds.toString();
      }
      if (options?.visibilityTimeout !== undefined) {
        attributes["VisibilityTimeout"] = options.visibilityTimeout.toString();
      }
      if (options?.maxMessageBytes !== undefined) {
        attributes["MaximumMessageSize"] = options.maxMessageBytes.toString();
      }
      if (options?.fifoQueue) {
        attributes["FifoQueue"] = "true";
      }
      if (options?.contentBasedDeduplication) {
        attributes["ContentBasedDeduplication"] = "true";
      }
      if (options?.deduplicationScope) {
        attributes["DeduplicationScope"] = options.deduplicationScope;
      }
      if (options?.fifoThroughputLimit) {
        attributes["FifoThroughputLimit"] = options.fifoThroughputLimit;
      }

      const command = new CreateQueueCommand({
        QueueName: queueName,
        Attributes: Object.keys(attributes).length > 0 ? attributes : undefined,
        tags: options?.tags,
      });

      const response = await this.sqsClient.send(command);
      const queueUrl = response.QueueUrl!;

      this.logOperation("CreateQueue", queueUrl, queueName, true, undefined, {
        fifo: options?.fifoQueue || false,
        hasAttributes: Object.keys(attributes).length > 0,
      });

      return queueUrl;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateQueue", undefined, queueName, false, errorMessage);
      throw error;
    }
  }

  async deleteQueue(queueUrl: string): Promise<void> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new DeleteQueueCommand({
        QueueUrl: queueUrl,
      });
      await this.sqsClient.send(command);

      this.logOperation("DeleteQueue", queueUrl, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteQueue", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }

  async listQueues(prefix?: string): Promise<QueueInfo[]> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new ListQueuesCommand({
        QueueNamePrefix: prefix,
      });
      const response = await this.sqsClient.send(command);

      const queues: QueueInfo[] = (response.QueueUrls || []).map((url: string) => ({
        queueUrl: url,
      }));

      this.logOperation("ListQueues", undefined, undefined, true, undefined, {
        count: queues.length,
        prefix: prefix || "none",
      });

      return queues;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListQueues", undefined, undefined, false, errorMessage);
      throw error;
    }
  }

  async getQueueUrl(queueName: string): Promise<string> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new GetQueueUrlCommand({
        QueueName: queueName,
      });
      const response = await this.sqsClient.send(command);
      const queueUrl = response.QueueUrl!;

      this.logOperation("GetQueueUrl", queueUrl, queueName, true);

      return queueUrl;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetQueueUrl", undefined, queueName, false, errorMessage);
      throw error;
    }
  }

  // Message Operations
  async sendMessage(
    queueUrl: string,
    messageBody: string,
    options?: SendMessageOptions
  ): Promise<SendMessageResult> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: messageBody,
        DelaySeconds: options?.delaySeconds,
        MessageGroupId: options?.messageGroupId,
        MessageDeduplicationId: options?.messageDeduplicationId,
        MessageAttributes: options?.attributes,
      });

      const response = await this.sqsClient.send(command);

      this.logOperation("SendMessage", queueUrl, undefined, true, undefined, {
        messageId: response.MessageId,
        hasDelay: !!options?.delaySeconds,
        isFifo: !!options?.messageGroupId,
      });

      return {
        messageId: response.MessageId!,
        md5OfMessageBody: response.MD5OfMessageBody!,
        sequenceNumber: response.SequenceNumber,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SendMessage", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }

  async sendMessageBatch(
    queueUrl: string,
    messages: SendMessageBatchEntry[]
  ): Promise<SendMessageBatchResult> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new SendMessageBatchCommand({
        QueueUrl: queueUrl,
        Entries: messages,
      });

      const response = await this.sqsClient.send(command);

      const result: SendMessageBatchResult = {
        successful: (response.Successful || []).map((item: any) => ({
          messageId: item.MessageId!,
          md5OfMessageBody: item.MD5OfMessageBody!,
          sequenceNumber: item.SequenceNumber,
        })),
        failed: (response.Failed || []).map((item: any) => ({
          id: item.Id!,
          code: item.Code!,
          message: item.Message!,
          senderFault: item.SenderFault!,
        })),
      };

      this.logOperation("SendMessageBatch", queueUrl, undefined, true, undefined, {
        totalMessages: messages.length,
        successful: result.successful.length,
        failed: result.failed.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SendMessageBatch", queueUrl, undefined, false, errorMessage, {
        messageCount: messages.length,
      });
      throw error;
    }
  }

  async receiveMessages(
    queueUrl: string,
    maxMessages?: number,
    waitTimeSeconds?: number
  ): Promise<ReceivedMessage[]> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: maxMessages || 1,
        WaitTimeSeconds: waitTimeSeconds || 0,
        AttributeNames: ["All"],
        MessageAttributeNames: ["All"],
      });

      const response = await this.sqsClient.send(command);

      const messages: ReceivedMessage[] = (response.Messages || []).map((msg: Message) => ({
        messageId: msg.MessageId,
        receiptHandle: msg.ReceiptHandle,
        body: msg.Body,
        attributes: msg.Attributes,
        messageAttributes: msg.MessageAttributes as any,
        md5OfBody: msg.MD5OfBody,
      }));

      this.logOperation("ReceiveMessages", queueUrl, undefined, true, undefined, {
        count: messages.length,
        maxMessages: maxMessages || 1,
        waitTimeSeconds: waitTimeSeconds || 0,
      });

      return messages;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ReceiveMessages", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }

  async deleteMessage(queueUrl: string, receiptHandle: string): Promise<void> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: receiptHandle,
      });
      await this.sqsClient.send(command);

      this.logOperation("DeleteMessage", queueUrl, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteMessage", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }

  async deleteMessageBatch(
    queueUrl: string,
    entries: DeleteMessageBatchEntry[]
  ): Promise<DeleteMessageBatchResult> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new DeleteMessageBatchCommand({
        QueueUrl: queueUrl,
        Entries: entries,
      });

      const response = await this.sqsClient.send(command);

      const result: DeleteMessageBatchResult = {
        successful: (response.Successful || []).map((item: any) => ({
          id: item.Id!,
        })),
        failed: (response.Failed || []).map((item: any) => ({
          id: item.Id!,
          code: item.Code!,
          message: item.Message!,
          senderFault: item.SenderFault!,
        })),
      };

      this.logOperation("DeleteMessageBatch", queueUrl, undefined, true, undefined, {
        totalMessages: entries.length,
        successful: result.successful.length,
        failed: result.failed.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteMessageBatch", queueUrl, undefined, false, errorMessage, {
        messageCount: entries.length,
      });
      throw error;
    }
  }

  // Queue Attributes
  async getQueueAttributes(queueUrl: string): Promise<Record<string, string>> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new GetQueueAttributesCommand({
        QueueUrl: queueUrl,
        AttributeNames: ["All"],
      });

      const response = await this.sqsClient.send(command);
      const attributes = response.Attributes || {};

      this.logOperation("GetQueueAttributes", queueUrl, undefined, true, undefined, {
        attributeCount: Object.keys(attributes).length,
      });

      return attributes;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetQueueAttributes", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }

  // Queue Management
  async purgeQueue(queueUrl: string): Promise<void> {
    if (!this.sqsClient) throw new Error("AWS SQS not initialized");

    try {
      const command = new PurgeQueueCommand({
        QueueUrl: queueUrl,
      });
      await this.sqsClient.send(command);

      this.logOperation("PurgeQueue", queueUrl, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PurgeQueue", queueUrl, undefined, false, errorMessage);
      throw error;
    }
  }
}

// Export singleton instance
export const awsSQSService = new AWSSQSService();
export default awsSQSService;
