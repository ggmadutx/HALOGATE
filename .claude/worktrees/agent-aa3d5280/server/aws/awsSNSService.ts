/**
 * AWS SNS Service
 * 
 * Production-grade SNS integration for push notifications
 * - Topic creation and management
 * - Message publishing to topics and endpoints
 * - Subscription management
 * - Platform endpoint notifications
 */

import {
  SNSClient,
  PublishCommand,
  CreateTopicCommand,
  DeleteTopicCommand,
  ListTopicsCommand,
  SubscribeCommand,
  UnsubscribeCommand,
  ListSubscriptionsByTopicCommand,
  SetSubscriptionAttributesCommand,
  ConfirmSubscriptionCommand,
  Topic,
  Subscription,
} from "@aws-sdk/client-sns";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSSNSConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface SNSPublishParams {
  topicArn: string;
  message: string;
  subject?: string;
  attributes?: Record<string, { DataType: string; StringValue?: string; BinaryValue?: Buffer }>;
}

export interface SNSPublishToTargetParams {
  targetArn: string;
  message: string;
  attributes?: Record<string, { DataType: string; StringValue?: string; BinaryValue?: Buffer }>;
}

export interface SNSTopicInfo {
  topicArn: string;
  displayName?: string;
  createdAt?: Date;
}

export interface SNSSubscriptionInfo {
  subscriptionArn: string;
  topicArn: string;
  protocol: string;
  endpoint: string;
  owner: string;
}

export interface SNSOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  topicArn?: string;
  subscriptionArn?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSSNSService {
  private snsClient: SNSClient | null = null;
  private config: AWSSNSConfig | null = null;
  private auditLog: SNSOperationAudit[] = [];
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
      logger.info(`[AWSSNSService] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[AWSSNSService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSSNSConfig): void {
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

    this.snsClient = new SNSClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSSNSService] Initialized for region ${config.region}`);
  }

  initializeSNS(config: AWSSNSConfig): void {
    this.initialize(config);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    topicArn: string | undefined,
    subscriptionArn: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: SNSOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      topicArn,
      subscriptionArn,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): SNSOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Topic Operations
  async createTopic(name: string, attributes?: Record<string, string>): Promise<string> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new CreateTopicCommand({
        Name: name,
        Attributes: attributes,
      });
      const response = await this.snsClient.send(command);
      const topicArn = response.TopicArn!;

      this.logOperation("CreateTopic", topicArn, undefined, true, undefined, {
        name,
        attributeCount: Object.keys(attributes || {}).length,
      });

      return topicArn;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateTopic", undefined, undefined, false, errorMessage, { name });
      throw error;
    }
  }

  async deleteTopic(topicArn: string): Promise<void> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new DeleteTopicCommand({
        TopicArn: topicArn,
      });
      await this.snsClient.send(command);

      this.logOperation("DeleteTopic", topicArn, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteTopic", topicArn, undefined, false, errorMessage);
      throw error;
    }
  }

  async listTopics(): Promise<SNSTopicInfo[]> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new ListTopicsCommand({});
      const response = await this.snsClient.send(command);

      const topics: SNSTopicInfo[] = (response.Topics || []).map((t: Topic) => ({
        topicArn: t.TopicArn!,
      }));

      this.logOperation("ListTopics", undefined, undefined, true, undefined, {
        count: topics.length,
      });

      return topics;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListTopics", undefined, undefined, false, errorMessage);
      throw error;
    }
  }

  // Publishing Operations
  async publish(params: SNSPublishParams): Promise<string> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new PublishCommand({
        TopicArn: params.topicArn,
        Message: params.message,
        Subject: params.subject,
        MessageAttributes: params.attributes,
      });
      const response = await this.snsClient.send(command);
      const messageId = response.MessageId!;

      this.logOperation("Publish", params.topicArn, undefined, true, undefined, {
        messageId,
        hasSubject: !!params.subject,
        attributeCount: Object.keys(params.attributes || {}).length,
      });

      return messageId;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("Publish", params.topicArn, undefined, false, errorMessage);
      throw error;
    }
  }

  async publishToTarget(params: SNSPublishToTargetParams): Promise<string> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new PublishCommand({
        TargetArn: params.targetArn,
        Message: params.message,
        MessageAttributes: params.attributes,
      });
      const response = await this.snsClient.send(command);
      const messageId = response.MessageId!;

      this.logOperation("PublishToTarget", undefined, undefined, true, undefined, {
        messageId,
        targetArn: params.targetArn,
        attributeCount: Object.keys(params.attributes || {}).length,
      });

      return messageId;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("PublishToTarget", undefined, undefined, false, errorMessage, {
        targetArn: params.targetArn,
      });
      throw error;
    }
  }

  // Subscription Operations
  async subscribe(topicArn: string, protocol: string, endpoint: string): Promise<string> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new SubscribeCommand({
        TopicArn: topicArn,
        Protocol: protocol,
        Endpoint: endpoint,
      });
      const response = await this.snsClient.send(command);
      const subscriptionArn = response.SubscriptionArn!;

      this.logOperation("Subscribe", topicArn, subscriptionArn, true, undefined, {
        protocol,
        endpoint,
      });

      return subscriptionArn;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("Subscribe", topicArn, undefined, false, errorMessage, {
        protocol,
        endpoint,
      });
      throw error;
    }
  }

  async unsubscribe(subscriptionArn: string): Promise<void> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new UnsubscribeCommand({
        SubscriptionArn: subscriptionArn,
      });
      await this.snsClient.send(command);

      this.logOperation("Unsubscribe", undefined, subscriptionArn, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("Unsubscribe", undefined, subscriptionArn, false, errorMessage);
      throw error;
    }
  }

  async listSubscriptionsByTopic(topicArn: string): Promise<SNSSubscriptionInfo[]> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new ListSubscriptionsByTopicCommand({
        TopicArn: topicArn,
      });
      const response = await this.snsClient.send(command);

      const subscriptions: SNSSubscriptionInfo[] = (response.Subscriptions || []).map((s: Subscription) => ({
        subscriptionArn: s.SubscriptionArn!,
        topicArn: s.TopicArn!,
        protocol: s.Protocol!,
        endpoint: s.Endpoint!,
        owner: s.Owner!,
      }));

      this.logOperation("ListSubscriptionsByTopic", topicArn, undefined, true, undefined, {
        count: subscriptions.length,
      });

      return subscriptions;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListSubscriptionsByTopic", topicArn, undefined, false, errorMessage);
      throw error;
    }
  }

  async setSubscriptionAttributes(
    subscriptionArn: string,
    attributeName: string,
    value: string
  ): Promise<void> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new SetSubscriptionAttributesCommand({
        SubscriptionArn: subscriptionArn,
        AttributeName: attributeName,
        AttributeValue: value,
      });
      await this.snsClient.send(command);

      this.logOperation("SetSubscriptionAttributes", undefined, subscriptionArn, true, undefined, {
        attributeName,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SetSubscriptionAttributes", undefined, subscriptionArn, false, errorMessage, {
        attributeName,
      });
      throw error;
    }
  }

  async confirmSubscription(topicArn: string, token: string): Promise<string> {
    if (!this.snsClient) throw new Error("AWS SNS not initialized");

    try {
      const command = new ConfirmSubscriptionCommand({
        TopicArn: topicArn,
        Token: token,
      });
      const response = await this.snsClient.send(command);
      const subscriptionArn = response.SubscriptionArn!;

      this.logOperation("ConfirmSubscription", topicArn, subscriptionArn, true);

      return subscriptionArn;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ConfirmSubscription", topicArn, undefined, false, errorMessage);
      throw error;
    }
  }
}

// Export singleton instance
export const awsSNSService = new AWSSNSService();
export default awsSNSService;
