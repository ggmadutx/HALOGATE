/**
 * AWS DocumentDB Service Client
 * 
 * Production-grade AWS DocumentDB integration for document database management
 * - Create and manage DB clusters
 * - Create and manage DB instances
 * - Modify cluster and instance configurations
 * - Monitor cluster and instance status
 * - Manage tags for resources
 * - Track database operations and health
 */

import {
  DocDBClient,
  CreateDBClusterCommand,
  DeleteDBClusterCommand,
  DescribeDBClustersCommand,
  ModifyDBClusterCommand,
  CreateDBInstanceCommand,
  DeleteDBInstanceCommand,
  DescribeDBInstancesCommand,
  RebootDBInstanceCommand,
  ListTagsForResourceCommand,
  AddTagsToResourceCommand,
} from "@aws-sdk/client-docdb";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSDocumentDBConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface DBClusterInfo {
  clusterIdentifier: string;
  arn: string;
  status: string;
  endpoint?: string;
  readerEndpoint?: string;
  port?: number;
  masterUsername?: string;
  engine?: string;
  engineVersion?: string;
  databaseName?: string;
  backupRetentionPeriod?: number;
  preferredBackupWindow?: string;
  preferredMaintenanceWindow?: string;
  availabilityZones?: string[];
  dbClusterMembers?: Array<{
    dbInstanceIdentifier: string;
    isClusterWriter: boolean;
    dbInstanceStatus?: string;
    promotionTier?: number;
  }>;
  tags?: Record<string, string>;
  createdAt?: Date;
}

export interface DBInstanceInfo {
  instanceIdentifier: string;
  arn: string;
  status: string;
  dbInstanceClass?: string;
  engine?: string;
  engineVersion?: string;
  dbClusterIdentifier?: string;
  endpoint?: {
    address?: string;
    port?: number;
  };
  allocatedStorage?: number;
  preferredMaintenanceWindow?: string;
  preferredBackupWindow?: string;
  pendingModifiedValues?: Record<string, unknown>;
  tags?: Record<string, string>;
  createdAt?: Date;
}

export interface TagInfo {
  key: string;
  value: string;
}

export interface DBClusterOptions {
  engine?: string;
  engineVersion?: string;
  databaseName?: string;
  backupRetentionPeriod?: number;
  preferredBackupWindow?: string;
  preferredMaintenanceWindow?: string;
  availabilityZones?: string[];
  kmsKeyId?: string;
  tags?: Record<string, string>;
  enableCloudwatchLogsExports?: string[];
  storageEncrypted?: boolean;
  dbSubnetGroupName?: string;
  vpcSecurityGroupIds?: string[];
  enableIAMDatabaseAuthentication?: boolean;
}

export interface DBClusterModifications {
  masterUserPassword?: string;
  backupRetentionPeriod?: number;
  preferredBackupWindow?: string;
  preferredMaintenanceWindow?: string;
  enableCloudwatchLogsExports?: string[];
  disableCloudwatchLogsExports?: string[];
  applyImmediately?: boolean;
  deletionProtection?: boolean;
}

export interface HealthStatus {
  initialized: boolean;
  region?: string;
  error?: string;
  clustersCount?: number;
  instancesCount?: number;
  timestamp: string;
}

export interface DocumentDBOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resourceIdentifier?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSDocumentDBService {
  private docDBClient: DocDBClient | null = null;
  private config: AWSDocumentDBConfig | null = null;
  private auditLog: DocumentDBOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeDocumentDB({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[DocumentDB] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[DocumentDB] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeDocumentDB(config: AWSDocumentDBConfig): void {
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

    this.docDBClient = new DocDBClient(clientConfig);
    this.initialized = true;

    logger.info(`[DocumentDB] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    resourceIdentifier: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: DocumentDBOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resourceIdentifier,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): DocumentDBOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  async getHealth(): Promise<HealthStatus> {
    const status: HealthStatus = {
      initialized: this.initialized,
      region: this.config?.region,
      timestamp: new Date().toISOString(),
    };

    if (!this.docDBClient) {
      status.error = "DocumentDB client not initialized";
      return status;
    }

    try {
      const clusters = await this.describeDBClusters();
      const instances = await this.describeDBInstances();

      status.clustersCount = clusters.length;
      status.instancesCount = instances.length;

      this.logOperation("GetHealth", undefined, true, undefined, {
        clusters: clusters.length,
        instances: instances.length,
      });

      return status;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      status.error = errorMessage;
      this.logOperation("GetHealth", undefined, false, errorMessage);
      return status;
    }
  }

  async createDBCluster(
    clusterIdentifier: string,
    masterUsername: string,
    masterPassword: string,
    options?: DBClusterOptions
  ): Promise<DBClusterInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new CreateDBClusterCommand({
        DBClusterIdentifier: clusterIdentifier,
        Engine: options?.engine || "docdb",
        MasterUsername: masterUsername,
        MasterUserPassword: masterPassword,
        EngineVersion: options?.engineVersion,
        BackupRetentionPeriod: options?.backupRetentionPeriod,
        PreferredBackupWindow: options?.preferredBackupWindow,
        PreferredMaintenanceWindow: options?.preferredMaintenanceWindow,
        AvailabilityZones: options?.availabilityZones,
        KmsKeyId: options?.kmsKeyId,
        Tags: options?.tags
          ? Object.entries(options.tags).map(([key, value]) => ({
              Key: key,
              Value: value,
            }))
          : undefined,
        EnableCloudwatchLogsExports: options?.enableCloudwatchLogsExports,
        StorageEncrypted: options?.storageEncrypted,
        DBSubnetGroupName: options?.dbSubnetGroupName,
        VpcSecurityGroupIds: options?.vpcSecurityGroupIds,
        EnableIAMDatabaseAuthentication: options?.enableIAMDatabaseAuthentication,
      });

      const response = await this.docDBClient.send(command);
      const cluster = response.DBCluster;

      const clusterInfo: DBClusterInfo = {
        clusterIdentifier: cluster?.DBClusterIdentifier || clusterIdentifier,
        arn: cluster?.DBClusterArn || "",
        status: cluster?.Status || "unknown",
        endpoint: cluster?.Endpoint,
        readerEndpoint: cluster?.ReaderEndpoint,
        port: cluster?.Port,
        masterUsername: cluster?.MasterUsername,
        engine: cluster?.Engine,
        engineVersion: cluster?.EngineVersion,
        backupRetentionPeriod: cluster?.BackupRetentionPeriod,
        preferredBackupWindow: cluster?.PreferredBackupWindow,
        preferredMaintenanceWindow: cluster?.PreferredMaintenanceWindow,
        availabilityZones: cluster?.AvailabilityZones,
        dbClusterMembers: cluster?.DBClusterMembers?.map((member: any) => ({
          dbInstanceIdentifier: member.DBInstanceIdentifier || "",
          isClusterWriter: member.IsClusterWriter || false,
          dbInstanceStatus: member.DBInstanceStatus,
          promotionTier: member.PromotionTier,
        })),
        createdAt: cluster?.ClusterCreateTime,
      };

      this.logOperation("CreateDBCluster", clusterIdentifier, true, undefined, {
        status: clusterInfo.status,
        engine: clusterInfo.engine,
      });

      return clusterInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateDBCluster", clusterIdentifier, false, errorMessage);
      throw error;
    }
  }

  async deleteDBCluster(
    clusterIdentifier: string,
    skipFinalSnapshot?: boolean
  ): Promise<DBClusterInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new DeleteDBClusterCommand({
        DBClusterIdentifier: clusterIdentifier,
        SkipFinalSnapshot: skipFinalSnapshot || true,
      });

      const response = await this.docDBClient.send(command);
      const cluster = response.DBCluster;

      const clusterInfo: DBClusterInfo = {
        clusterIdentifier: cluster?.DBClusterIdentifier || clusterIdentifier,
        arn: cluster?.DBClusterArn || "",
        status: cluster?.Status || "deleting",
        endpoint: cluster?.Endpoint,
        readerEndpoint: cluster?.ReaderEndpoint,
        port: cluster?.Port,
        masterUsername: cluster?.MasterUsername,
        engine: cluster?.Engine,
        engineVersion: cluster?.EngineVersion,
        backupRetentionPeriod: cluster?.BackupRetentionPeriod,
        preferredBackupWindow: cluster?.PreferredBackupWindow,
        preferredMaintenanceWindow: cluster?.PreferredMaintenanceWindow,
        availabilityZones: cluster?.AvailabilityZones,
        dbClusterMembers: cluster?.DBClusterMembers?.map((member: any) => ({
          dbInstanceIdentifier: member.DBInstanceIdentifier || "",
          isClusterWriter: member.IsClusterWriter || false,
          dbInstanceStatus: member.DBInstanceStatus,
          promotionTier: member.PromotionTier,
        })),
        createdAt: cluster?.ClusterCreateTime,
      };

      this.logOperation("DeleteDBCluster", clusterIdentifier, true, undefined, {
        status: clusterInfo.status,
      });

      return clusterInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteDBCluster", clusterIdentifier, false, errorMessage);
      throw error;
    }
  }

  async describeDBClusters(clusterIdentifier?: string): Promise<DBClusterInfo[]> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new DescribeDBClustersCommand({
        DBClusterIdentifier: clusterIdentifier,
      });

      const response = await this.docDBClient.send(command);
      const clusters = (response.DBClusters || []).map((cluster: any) => ({
        clusterIdentifier: cluster.DBClusterIdentifier || "",
        arn: cluster.DBClusterArn || "",
        status: cluster.Status || "unknown",
        endpoint: cluster.Endpoint,
        readerEndpoint: cluster.ReaderEndpoint,
        port: cluster.Port,
        masterUsername: cluster.MasterUsername,
        engine: cluster.Engine,
        engineVersion: cluster.EngineVersion,
        backupRetentionPeriod: cluster.BackupRetentionPeriod,
        preferredBackupWindow: cluster.PreferredBackupWindow,
        preferredMaintenanceWindow: cluster.PreferredMaintenanceWindow,
        availabilityZones: cluster.AvailabilityZones,
        dbClusterMembers: cluster.DBClusterMembers?.map((member: any) => ({
          dbInstanceIdentifier: member.DBInstanceIdentifier || "",
          isClusterWriter: member.IsClusterWriter || false,
          dbInstanceStatus: member.DBInstanceStatus,
          promotionTier: member.PromotionTier,
        })),
        tags: cluster.Tags
          ? Object.fromEntries(cluster.Tags.map((t: any) => [t.Key, t.Value]))
          : undefined,
        createdAt: cluster.ClusterCreateTime,
      }));

      this.logOperation("DescribeDBClusters", clusterIdentifier, true, undefined, {
        clusterCount: clusters.length,
      });

      return clusters;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeDBClusters", clusterIdentifier, false, errorMessage);
      throw error;
    }
  }

  async modifyDBCluster(
    clusterIdentifier: string,
    modifications: DBClusterModifications
  ): Promise<DBClusterInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new ModifyDBClusterCommand({
        DBClusterIdentifier: clusterIdentifier,
        MasterUserPassword: modifications.masterUserPassword,
        BackupRetentionPeriod: modifications.backupRetentionPeriod,
        PreferredBackupWindow: modifications.preferredBackupWindow,
        PreferredMaintenanceWindow: modifications.preferredMaintenanceWindow,
        CloudwatchLogsExportConfiguration: {
          EnableLogTypes: modifications.enableCloudwatchLogsExports,
          DisableLogTypes: modifications.disableCloudwatchLogsExports,
        },
        ApplyImmediately: modifications.applyImmediately,
        DeletionProtection: modifications.deletionProtection,
      });

      const response = await this.docDBClient.send(command);
      const cluster = response.DBCluster;

      const clusterInfo: DBClusterInfo = {
        clusterIdentifier: cluster?.DBClusterIdentifier || clusterIdentifier,
        arn: cluster?.DBClusterArn || "",
        status: cluster?.Status || "unknown",
        endpoint: cluster?.Endpoint,
        readerEndpoint: cluster?.ReaderEndpoint,
        port: cluster?.Port,
        masterUsername: cluster?.MasterUsername,
        engine: cluster?.Engine,
        engineVersion: cluster?.EngineVersion,
        backupRetentionPeriod: cluster?.BackupRetentionPeriod,
        preferredBackupWindow: cluster?.PreferredBackupWindow,
        preferredMaintenanceWindow: cluster?.PreferredMaintenanceWindow,
        availabilityZones: cluster?.AvailabilityZones,
        dbClusterMembers: cluster?.DBClusterMembers?.map((member: any) => ({
          dbInstanceIdentifier: member.DBInstanceIdentifier || "",
          isClusterWriter: member.IsClusterWriter || false,
          dbInstanceStatus: member.DBInstanceStatus,
          promotionTier: member.PromotionTier,
        })),
        createdAt: cluster?.ClusterCreateTime,
      };

      this.logOperation("ModifyDBCluster", clusterIdentifier, true, undefined, {
        status: clusterInfo.status,
      });

      return clusterInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ModifyDBCluster", clusterIdentifier, false, errorMessage);
      throw error;
    }
  }

  async createDBInstance(
    instanceIdentifier: string,
    clusterIdentifier: string,
    instanceClass: string
  ): Promise<DBInstanceInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new CreateDBInstanceCommand({
        DBInstanceIdentifier: instanceIdentifier,
        DBInstanceClass: instanceClass,
        Engine: "docdb",
        DBClusterIdentifier: clusterIdentifier,
        AutoMinorVersionUpgrade: true,
      });

      const response = await this.docDBClient.send(command);
      const instance = response.DBInstance;

      const instanceInfo: DBInstanceInfo = {
        instanceIdentifier: instance?.DBInstanceIdentifier || instanceIdentifier,
        arn: instance?.DBInstanceArn || "",
        status: instance?.DBInstanceStatus || "creating",
        dbInstanceClass: instance?.DBInstanceClass,
        engine: instance?.Engine,
        engineVersion: instance?.EngineVersion,
        dbClusterIdentifier: instance?.DBClusterIdentifier,
        endpoint: instance?.Endpoint
          ? {
              address: instance.Endpoint.Address,
              port: instance.Endpoint.Port,
            }
          : undefined,
        preferredMaintenanceWindow: instance?.PreferredMaintenanceWindow,
        preferredBackupWindow: instance?.PreferredBackupWindow,
        createdAt: instance?.InstanceCreateTime,
      };

      this.logOperation("CreateDBInstance", instanceIdentifier, true, undefined, {
        cluster: clusterIdentifier,
        instanceClass: instanceClass,
        status: instanceInfo.status,
      });

      return instanceInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateDBInstance", instanceIdentifier, false, errorMessage);
      throw error;
    }
  }

  async deleteDBInstance(instanceIdentifier: string): Promise<DBInstanceInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new DeleteDBInstanceCommand({
        DBInstanceIdentifier: instanceIdentifier,
      });

      const response = await this.docDBClient.send(command);
      const instance = response.DBInstance;

      const instanceInfo: DBInstanceInfo = {
        instanceIdentifier: instance?.DBInstanceIdentifier || instanceIdentifier,
        arn: instance?.DBInstanceArn || "",
        status: instance?.DBInstanceStatus || "deleting",
        dbInstanceClass: instance?.DBInstanceClass,
        engine: instance?.Engine,
        engineVersion: instance?.EngineVersion,
        dbClusterIdentifier: instance?.DBClusterIdentifier,
        endpoint: instance?.Endpoint
          ? {
              address: instance.Endpoint.Address,
              port: instance.Endpoint.Port,
            }
          : undefined,
        preferredMaintenanceWindow: instance?.PreferredMaintenanceWindow,
        preferredBackupWindow: instance?.PreferredBackupWindow,
        createdAt: instance?.InstanceCreateTime,
      };

      this.logOperation("DeleteDBInstance", instanceIdentifier, true, undefined, {
        status: instanceInfo.status,
      });

      return instanceInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteDBInstance", instanceIdentifier, false, errorMessage);
      throw error;
    }
  }

  async describeDBInstances(instanceIdentifier?: string): Promise<DBInstanceInfo[]> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new DescribeDBInstancesCommand({
        DBInstanceIdentifier: instanceIdentifier,
      });

      const response = await this.docDBClient.send(command);
      const instances = (response.DBInstances || []).map((instance: any) => ({
        instanceIdentifier: instance.DBInstanceIdentifier || "",
        arn: instance.DBInstanceArn || "",
        status: instance.DBInstanceStatus || "unknown",
        dbInstanceClass: instance.DBInstanceClass,
        engine: instance.Engine,
        engineVersion: instance.EngineVersion,
        dbClusterIdentifier: instance.DBClusterIdentifier,
        endpoint: instance.Endpoint
          ? {
              address: instance.Endpoint.Address,
              port: instance.Endpoint.Port,
            }
          : undefined,
        preferredMaintenanceWindow: instance.PreferredMaintenanceWindow,
        preferredBackupWindow: instance.PreferredBackupWindow,
        pendingModifiedValues: instance.PendingModifiedValues,
        tags: instance.TagList
          ? Object.fromEntries(instance.TagList.map((t: any) => [t.Key, t.Value]))
          : undefined,
        createdAt: instance.InstanceCreateTime,
      }));

      this.logOperation("DescribeDBInstances", instanceIdentifier, true, undefined, {
        instanceCount: instances.length,
      });

      return instances;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeDBInstances", instanceIdentifier, false, errorMessage);
      throw error;
    }
  }

  async rebootDBInstance(instanceIdentifier: string): Promise<DBInstanceInfo> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new RebootDBInstanceCommand({
        DBInstanceIdentifier: instanceIdentifier,
      });

      const response = await this.docDBClient.send(command);
      const instance = response.DBInstance;

      const instanceInfo: DBInstanceInfo = {
        instanceIdentifier: instance?.DBInstanceIdentifier || instanceIdentifier,
        arn: instance?.DBInstanceArn || "",
        status: instance?.DBInstanceStatus || "rebooting",
        dbInstanceClass: instance?.DBInstanceClass,
        engine: instance?.Engine,
        engineVersion: instance?.EngineVersion,
        dbClusterIdentifier: instance?.DBClusterIdentifier,
        endpoint: instance?.Endpoint
          ? {
              address: instance.Endpoint.Address,
              port: instance.Endpoint.Port,
            }
          : undefined,
        preferredMaintenanceWindow: instance?.PreferredMaintenanceWindow,
        preferredBackupWindow: instance?.PreferredBackupWindow,
        createdAt: instance?.InstanceCreateTime,
      };

      this.logOperation("RebootDBInstance", instanceIdentifier, true, undefined, {
        status: instanceInfo.status,
      });

      return instanceInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("RebootDBInstance", instanceIdentifier, false, errorMessage);
      throw error;
    }
  }

  async listTagsForResource(resourceArn: string): Promise<TagInfo[]> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new ListTagsForResourceCommand({
        ResourceName: resourceArn,
      });

      const response = await this.docDBClient.send(command);
      const tags = (response.TagList || []).map((tag: any) => ({
        key: tag.Key || "",
        value: tag.Value || "",
      }));

      this.logOperation("ListTagsForResource", resourceArn, true, undefined, {
        tagCount: tags.length,
      });

      return tags;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListTagsForResource", resourceArn, false, errorMessage);
      throw error;
    }
  }

  async addTagsToResource(
    resourceArn: string,
    tags: Record<string, string>
  ): Promise<TagInfo[]> {
    if (!this.docDBClient) throw new Error("DocumentDB client not initialized");

    try {
      const command = new AddTagsToResourceCommand({
        ResourceName: resourceArn,
        Tags: Object.entries(tags).map(([key, value]) => ({
          Key: key,
          Value: value,
        })),
      });

      await this.docDBClient.send(command);

      const tagsList: TagInfo[] = Object.entries(tags).map(([key, value]) => ({
        key,
        value,
      }));

      this.logOperation("AddTagsToResource", resourceArn, true, undefined, {
        tagCount: Object.keys(tags).length,
      });

      return tagsList;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("AddTagsToResource", resourceArn, false, errorMessage);
      throw error;
    }
  }
}

const awsDocumentDBService = new AWSDocumentDBService();

export { awsDocumentDBService };
export default awsDocumentDBService;
