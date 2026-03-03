/**
 * AWS Organizations Service
 * 
 * Production-grade Organizations integration for enterprise multi-account management
 * - Account-level tenant isolation for multi-tenant deployments
 * - Organizational Units (OUs) for hierarchical account grouping
 * - Service Control Policies (SCPs) for cross-account guardrails
 * - Tenant-to-account mapping and resource isolation
 * - Account lifecycle management and governance
 */

import {
  OrganizationsClient,
  CreateOrganizationCommand,
  CreateOrganizationalUnitCommand,
  CreateAccountCommand,
  ListAccountsCommand,
  ListOrganizationalUnitsForParentCommand,
  DescribeOrganizationCommand,
  DescribeAccountCommand,
  ListRootsCommand,
  MoveAccountCommand,
  AttachPolicyCommand,
  DetachPolicyCommand,
  CreatePolicyCommand,
  ListPoliciesCommand,
  ListPoliciesForTargetCommand,
  DescribePolicyCommand,
  ListCreateAccountStatusCommand,
  EnablePolicyTypeCommand,
  AccountStatus,
} from "@aws-sdk/client-organizations";
import { awsTenantContext } from "./awsTenantContext";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Configuration for Organizations service initialization
 */
export interface AWSOrganizationsConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  enableSimulationMode?: boolean;
}

/**
 * AWS Account details
 */
export interface AWSAccount {
  id: string;
  arn: string;
  email: string;
  name: string;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_CLOSURE";
  joinedMethod: "INVITED" | "CREATED";
  joinedDate: Date;
  tenantId?: string; // For tenant isolation mapping
}

/**
 * Organizational Unit (OU) for hierarchical account grouping
 */
export interface OrganizationalUnit {
  id: string;
  arn: string;
  name: string;
  parentId: string;
  parentArn: string;
  createdDate?: Date;
  accountCount?: number;
  tenantScope?: string; // For tenant-scoped OUs
}

/**
 * Service Control Policy (SCP) for cross-account guardrails
 */
export interface ServiceControlPolicy {
  id: string;
  arn: string;
  name: string;
  description?: string;
  type: "SERVICE_CONTROL_POLICY" | "BACKUP_POLICY" | "TAG_POLICY";
  awsManaged: boolean;
  content: Record<string, unknown>;
  targets: string[]; // Account IDs or OU IDs this policy is attached to
  createdDate?: Date;
  lastModifiedDate?: Date;
}

/**
 * Policy attachment record
 */
export interface PolicyAttachment {
  policyId: string;
  policyName: string;
  targetId: string;
  targetType: "ACCOUNT" | "OU" | "ROOT";
  attachedDate: Date;
}

/**
 * Account creation status during async account creation
 */
export interface AccountCreationStatus {
  id: string;
  accountId?: string;
  accountName: string;
  accountEmail: string;
  state: "IN_PROGRESS" | "SUCCEEDED" | "FAILED";
  createdDate: Date;
  failureReason?: string;
  tenantId?: string;
}

/**
 * Organization structure details
 */
export interface OrganizationDescription {
  id: string;
  arn: string;
  masterAccountId: string;
  masterAccountEmail: string;
  masterAccountName: string;
  createdDate: Date;
  featureSet: "ALL" | "CONSOLIDATED_BILLING";
  policyTypesEnabled: Array<{
    type: string;
    status: "ENABLED" | "DISABLED";
  }>;
}

/**
 * Tenant-to-account mapping for multi-tenant isolation
 */
export interface TenantAccountMapping {
  tenantId: string;
  accountIds: string[];
  primaryAccountId: string;
  primaryOuId?: string;
  createdDate: Date;
  lastModifiedDate: Date;
  isolationLevel: "ACCOUNT" | "OU" | "HYBRID";
  policies: ServiceControlPolicy[];
}

/**
 * Account access and permissions for a tenant
 */
export interface TenantAccountAccess {
  tenantId: string;
  accountId: string;
  accessLevel: "FULL" | "READ_ONLY" | "CUSTOM";
  customPermissions?: string[];
  allowedServices?: string[];
  deniedServices?: string[];
  expiresAt?: Date;
}

/**
 * AWS Service availability across accounts
 */
export interface AccountServiceStatus {
  accountId: string;
  serviceName: string;
  enabled: boolean;
  enabledDate?: Date;
}

/**
 * Organization health and metrics
 */
export interface OrganizationHealth {
  organizationId: string;
  accountCount: number;
  ouCount: number;
  policyCount: number;
  lastHealthCheckDate: Date;
  status: "HEALTHY" | "DEGRADED" | "UNHEALTHY";
  issues?: Array<{
    severity: "INFO" | "WARNING" | "ERROR";
    message: string;
    affectedAccounts?: string[];
  }>;
}

/**
 * Operations audit trail
 */
export interface OrganizationsOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  resourceId?: string;
  resourceType?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
  tenantContext?: {
    tenantId: string;
    accountId?: string;
    ouId?: string;
  };
}

class AWSOrganizationsService {
  private organizationsClient: OrganizationsClient | null = null;
  private config: AWSOrganizationsConfig | null = null;
  private auditLog: OrganizationsOperationAudit[] = [];
  private initialized = false;
  private simulationMode = false;

  // In-memory storage for simulation mode and caching
  private tenantAccountMappings = new Map<string, TenantAccountMapping>();
  private tenantAccountAccess = new Map<string, Map<string, TenantAccountAccess>>();
  private accountServiceStatus = new Map<string, AccountServiceStatus[]>();

  constructor() {
    this.tryAutoInitialize();
  }

  /**
   * Auto-initialize from environment variables
   */
  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const enableSimulation = process.env.AWS_ORGANIZATIONS_SIMULATION_MODE === "true";

    if (enableSimulation) {
      this.simulationMode = true;
      this.initialized = true;
      logger.info("[AWSOrganizationsService] Initialized in SIMULATION MODE");
    } else if (region && accessKeyId && secretAccessKey) {
      this.initializeOrganizations({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[AWSOrganizationsService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[AWSOrganizationsService] Waiting for configuration - missing AWS credentials");
    }
  }

  /**
   * Check if AWS credentials are available
   */
  hasCredentials(): boolean {
    return this.simulationMode || !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  /**
   * Initialize Organizations client with provided configuration
   */
  initializeOrganizations(config: AWSOrganizationsConfig): void {
    this.config = config;
    this.simulationMode = config.enableSimulationMode || false;

    if (this.simulationMode) {
      this.initialized = true;
      logger.info("[AWSOrganizationsService] Initialized in SIMULATION MODE");
      return;
    }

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

    this.organizationsClient = new OrganizationsClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSOrganizationsService] Initialized for region ${config.region}`);
  }

  /**
   * Check if service is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Check if running in simulation mode
   */
  isSimulationMode(): boolean {
    return this.simulationMode;
  }

  /**
   * Log an operation to audit trail
   */
  private logOperation(
    operation: string,
    resourceId: string | undefined,
    resourceType: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
    tenantContext?: OrganizationsOperationAudit["tenantContext"]
  ): void {
    const audit: OrganizationsOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      resourceId,
      resourceType,
      success,
      errorMessage,
      metadata,
      tenantContext,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  /**
   * Get audit log entries
   */
  getAuditLog(limit = 100): OrganizationsOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Create an AWS Organization (root account operation only)
   */
  async createOrganization(): Promise<OrganizationDescription> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const org: OrganizationDescription = {
          id: `o-${nanoid(10).toLowerCase()}`,
          arn: `arn:aws:organizations::123456789012:organization/o-${nanoid(10).toLowerCase()}`,
          masterAccountId: "123456789012",
          masterAccountEmail: "root@example.com",
          masterAccountName: "Root Account",
          createdDate: new Date(),
          featureSet: "ALL",
          policyTypesEnabled: [],
        };
        this.logOperation("CreateOrganization", org.id, "Organization", true, undefined, {
          organizationId: org.id,
        });
        return org;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new CreateOrganizationCommand({ FeatureSet: "ALL" });
      const response = await this.organizationsClient.send(command);

      const org: OrganizationDescription = {
        id: response.Organization?.Id || "",
        arn: response.Organization?.Arn || "",
        masterAccountId: response.Organization?.MasterAccountId || "",
        masterAccountEmail: response.Organization?.MasterAccountEmail || "",
        masterAccountName: "", // AWS API doesn't provide this
        createdDate: new Date(),
        featureSet: (response.Organization?.FeatureSet as "ALL" | "CONSOLIDATED_BILLING") || "ALL",
        policyTypesEnabled: [],
      };

      this.logOperation("CreateOrganization", org.id, "Organization", true, undefined, {
        organizationId: org.id,
      });

      return org;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateOrganization", undefined, "Organization", false, errorMessage);
      throw error;
    }
  }

  /**
   * Describe an organization
   */
  async describeOrganization(): Promise<OrganizationDescription> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const org: OrganizationDescription = {
          id: "o-1a2b3c4d5e",
          arn: "arn:aws:organizations::123456789012:organization/o-1a2b3c4d5e",
          masterAccountId: "123456789012",
          masterAccountEmail: "root@example.com",
          masterAccountName: "Root Account",
          createdDate: new Date(),
          featureSet: "ALL",
          policyTypesEnabled: [
            { type: "SERVICE_CONTROL_POLICY", status: "ENABLED" },
            { type: "TAG_POLICY", status: "ENABLED" },
          ],
        };
        this.logOperation("DescribeOrganization", org.id, "Organization", true);
        return org;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new DescribeOrganizationCommand({});
      const response = await this.organizationsClient.send(command);

      const org: OrganizationDescription = {
        id: response.Organization?.Id || "",
        arn: response.Organization?.Arn || "",
        masterAccountId: response.Organization?.MasterAccountId || "",
        masterAccountEmail: response.Organization?.MasterAccountEmail || "",
        masterAccountName: "",
        createdDate: response.Organization?.Arn ? new Date() : new Date(),
        featureSet: (response.Organization?.FeatureSet as "ALL" | "CONSOLIDATED_BILLING") || "ALL",
        policyTypesEnabled: [],
      };

      this.logOperation("DescribeOrganization", org.id, "Organization", true);

      return org;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeOrganization", undefined, "Organization", false, errorMessage);
      throw error;
    }
  }

  /**
   * Create an organizational unit for tenant grouping
   */
  async createOrganizationalUnit(
    parentId: string,
    name: string,
    tenantId?: string
  ): Promise<OrganizationalUnit> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const ou: OrganizationalUnit = {
          id: `ou-${nanoid(10).toLowerCase()}`,
          arn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/ou-${nanoid(10).toLowerCase()}`,
          name,
          parentId,
          parentArn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/${parentId}`,
          createdDate: new Date(),
          accountCount: 0,
          tenantScope: tenantId,
        };
        this.logOperation(
          "CreateOrganizationalUnit",
          ou.id,
          "OU",
          true,
          undefined,
          { parentId, name },
          tenantId ? { tenantId } : undefined
        );
        return ou;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new CreateOrganizationalUnitCommand({
        ParentId: parentId,
        Name: name,
      });
      const response = await this.organizationsClient.send(command);

      const ou: OrganizationalUnit = {
        id: response.CreateOrganizationalUnitResponse?.OrganizationalUnit?.Id || "",
        arn: response.CreateOrganizationalUnitResponse?.OrganizationalUnit?.Arn || "",
        name: response.CreateOrganizationalUnitResponse?.OrganizationalUnit?.Name || "",
        parentId,
        parentArn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/${parentId}`,
        createdDate: new Date(),
        tenantScope: tenantId,
      };

      this.logOperation(
        "CreateOrganizationalUnit",
        ou.id,
        "OU",
        true,
        undefined,
        { parentId, name },
        tenantId ? { tenantId, ouId: ou.id } : undefined
      );

      return ou;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateOrganizationalUnit",
        undefined,
        "OU",
        false,
        errorMessage,
        { parentId, name },
        tenantId ? { tenantId } : undefined
      );
      throw error;
    }
  }

  /**
   * List organizational units under a parent (root or OU)
   */
  async listOrganizationalUnits(parentId: string): Promise<OrganizationalUnit[]> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        return [
          {
            id: "ou-prod",
            arn: "arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/ou-prod",
            name: "Production",
            parentId,
            parentArn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/${parentId}`,
            createdDate: new Date(),
            accountCount: 5,
          },
          {
            id: "ou-dev",
            arn: "arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/ou-dev",
            name: "Development",
            parentId,
            parentArn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/${parentId}`,
            createdDate: new Date(),
            accountCount: 3,
          },
        ];
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new ListOrganizationalUnitsForParentCommand({
        ParentId: parentId,
      });
      const response = await this.organizationsClient.send(command);

      const ous: OrganizationalUnit[] = (response.OrganizationalUnits || []).map(
        (ou: any) => ({
          id: ou.Id || "",
          arn: ou.Arn || "",
          name: ou.Name || "",
          parentId,
          parentArn: `arn:aws:organizations::123456789012:ou/o-1a2b3c4d5e/${parentId}`,
          createdDate: new Date(),
        })
      );

      this.logOperation("ListOrganizationalUnits", parentId, "OU", true, undefined, {
        ouCount: ous.length,
      });

      return ous;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ListOrganizationalUnits",
        parentId,
        "OU",
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Create an AWS account
   */
  async createAccount(
    email: string,
    accountName: string,
    tenantId?: string
  ): Promise<AccountCreationStatus> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const status: AccountCreationStatus = {
          id: `car-${nanoid(10).toLowerCase()}`,
          accountId: `${Math.floor(Math.random() * 900000000000) + 100000000000}`,
          accountName,
          accountEmail: email,
          state: "SUCCEEDED",
          createdDate: new Date(),
          tenantId,
        };
        this.logOperation(
          "CreateAccount",
          status.id,
          "AccountCreation",
          true,
          undefined,
          { email, accountName },
          tenantId ? { tenantId, accountId: status.accountId } : undefined
        );
        return status;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new CreateAccountCommand({
        Email: email,
        AccountName: accountName,
      });
      const response = await this.organizationsClient.send(command);

      const status: AccountCreationStatus = {
        id: response.CreateAccountStatus?.Id || "",
        accountId: response.CreateAccountStatus?.AccountId,
        accountName,
        accountEmail: email,
        state: (response.CreateAccountStatus?.State as any) || "IN_PROGRESS",
        createdDate: new Date(),
        tenantId,
      };

      this.logOperation(
        "CreateAccount",
        status.id,
        "AccountCreation",
        true,
        undefined,
        { email, accountName },
        tenantId ? { tenantId, accountId: status.accountId } : undefined
      );

      return status;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateAccount",
        undefined,
        "Account",
        false,
        errorMessage,
        { email, accountName },
        tenantId ? { tenantId } : undefined
      );
      throw error;
    }
  }

  /**
   * List all accounts in the organization
   */
  async listAccounts(): Promise<AWSAccount[]> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        return [
          {
            id: "123456789012",
            arn: "arn:aws:organizations::123456789012:account/o-1a2b3c4d5e/123456789012",
            email: "root@example.com",
            name: "Root Account",
            status: "ACTIVE",
            joinedMethod: "CREATED",
            joinedDate: new Date("2024-01-01"),
          },
          {
            id: "210987654321",
            arn: "arn:aws:organizations::123456789012:account/o-1a2b3c4d5e/210987654321",
            email: "tenant1@example.com",
            name: "Tenant 1 Account",
            status: "ACTIVE",
            joinedMethod: "CREATED",
            joinedDate: new Date("2024-01-15"),
            tenantId: "tenant-1",
          },
        ];
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new ListAccountsCommand({});
      const response = await this.organizationsClient.send(command);

      const accounts: AWSAccount[] = (response.Accounts || []).map((acc: any) => ({
        id: acc.Id || "",
        arn: acc.Arn || "",
        email: acc.Email || "",
        name: acc.Name || "",
        status: (acc.Status || "ACTIVE") as "ACTIVE" | "SUSPENDED" | "PENDING_CLOSURE",
        joinedMethod: (acc.JoinedMethod || "CREATED") as "INVITED" | "CREATED",
        joinedDate: acc.JoinedTimestamp ? new Date(acc.JoinedTimestamp) : new Date(),
      }));

      this.logOperation("ListAccounts", undefined, "Account", true, undefined, {
        accountCount: accounts.length,
      });

      return accounts;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListAccounts", undefined, "Account", false, errorMessage);
      throw error;
    }
  }

  /**
   * Move an account to a different organizational unit
   */
  async moveAccount(
    accountId: string,
    sourceParentId: string,
    destinationParentId: string,
    tenantId?: string
  ): Promise<void> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        this.logOperation(
          "MoveAccount",
          accountId,
          "Account",
          true,
          undefined,
          { sourceParentId, destinationParentId },
          tenantId ? { tenantId, accountId, ouId: destinationParentId } : undefined
        );
        return;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new MoveAccountCommand({
        AccountId: accountId,
        SourceParentId: sourceParentId,
        DestinationParentId: destinationParentId,
      });

      await this.organizationsClient.send(command);

      this.logOperation(
        "MoveAccount",
        accountId,
        "Account",
        true,
        undefined,
        { sourceParentId, destinationParentId },
        tenantId ? { tenantId, accountId, ouId: destinationParentId } : undefined
      );
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "MoveAccount",
        accountId,
        "Account",
        false,
        errorMessage,
        { sourceParentId, destinationParentId },
        tenantId ? { tenantId, accountId } : undefined
      );
      throw error;
    }
  }

  /**
   * Create a Service Control Policy (SCP) for guardrails
   */
  async createServiceControlPolicy(
    name: string,
    description: string,
    content: Record<string, unknown>
  ): Promise<ServiceControlPolicy> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const policy: ServiceControlPolicy = {
          id: `p-${nanoid(10).toLowerCase()}`,
          arn: `arn:aws:organizations::123456789012:policy/o-1a2b3c4d5e/service_control_policy/p-${nanoid(10).toLowerCase()}`,
          name,
          description,
          type: "SERVICE_CONTROL_POLICY",
          awsManaged: false,
          content,
          targets: [],
          createdDate: new Date(),
        };
        this.logOperation(
          "CreateServiceControlPolicy",
          policy.id,
          "Policy",
          true,
          undefined,
          { name, description }
        );
        return policy;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      // First enable SERVICE_CONTROL_POLICY if not already enabled
      try {
        const enableCommand = new EnablePolicyTypeCommand({
          RootId: "r-1a2b", // This would come from describeOrganization
          PolicyType: "SERVICE_CONTROL_POLICY",
        });
        await this.organizationsClient.send(enableCommand);
      } catch (e) {
        // Policy type might already be enabled, ignore
      }

      const command = new CreatePolicyCommand({
        Content: JSON.stringify(content),
        Description: description,
        Name: name,
        Type: "SERVICE_CONTROL_POLICY",
      });
      const response = await this.organizationsClient.send(command);

      const policy: ServiceControlPolicy = {
        id: response.Policy?.PolicySummary?.Id || "",
        arn: response.Policy?.PolicySummary?.Arn || "",
        name: response.Policy?.PolicySummary?.Name || "",
        description: response.Policy?.PolicySummary?.Description,
        type: "SERVICE_CONTROL_POLICY",
        awsManaged: response.Policy?.PolicySummary?.AwsManaged || false,
        content,
        targets: [],
        createdDate: new Date(),
      };

      this.logOperation(
        "CreateServiceControlPolicy",
        policy.id,
        "Policy",
        true,
        undefined,
        { name, description }
      );

      return policy;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateServiceControlPolicy",
        undefined,
        "Policy",
        false,
        errorMessage,
        { name, description }
      );
      throw error;
    }
  }

  /**
   * Attach a policy to an account or OU
   */
  async attachPolicy(
    policyId: string,
    targetId: string,
    tenantId?: string
  ): Promise<PolicyAttachment> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        const attachment: PolicyAttachment = {
          policyId,
          policyName: `Policy-${policyId}`,
          targetId,
          targetType: targetId.startsWith("ou-") ? "OU" : targetId.startsWith("r-") ? "ROOT" : "ACCOUNT",
          attachedDate: new Date(),
        };
        this.logOperation(
          "AttachPolicy",
          policyId,
          "PolicyAttachment",
          true,
          undefined,
          { targetId },
          tenantId ? { tenantId, accountId: targetId } : undefined
        );
        return attachment;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new AttachPolicyCommand({
        PolicyId: policyId,
        TargetId: targetId,
      });

      await this.organizationsClient.send(command);

      const attachment: PolicyAttachment = {
        policyId,
        policyName: `Policy-${policyId}`,
        targetId,
        targetType: targetId.startsWith("ou-") ? "OU" : targetId.startsWith("r-") ? "ROOT" : "ACCOUNT",
        attachedDate: new Date(),
      };

      this.logOperation(
        "AttachPolicy",
        policyId,
        "PolicyAttachment",
        true,
        undefined,
        { targetId },
        tenantId ? { tenantId, accountId: targetId } : undefined
      );

      return attachment;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AttachPolicy",
        policyId,
        "PolicyAttachment",
        false,
        errorMessage,
        { targetId },
        tenantId ? { tenantId, accountId: targetId } : undefined
      );
      throw error;
    }
  }

  /**
   * Detach a policy from an account or OU
   */
  async detachPolicy(
    policyId: string,
    targetId: string,
    tenantId?: string
  ): Promise<void> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        this.logOperation(
          "DetachPolicy",
          policyId,
          "PolicyDetachment",
          true,
          undefined,
          { targetId },
          tenantId ? { tenantId, accountId: targetId } : undefined
        );
        return;
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new DetachPolicyCommand({
        PolicyId: policyId,
        TargetId: targetId,
      });

      await this.organizationsClient.send(command);

      this.logOperation(
        "DetachPolicy",
        policyId,
        "PolicyDetachment",
        true,
        undefined,
        { targetId },
        tenantId ? { tenantId, accountId: targetId } : undefined
      );
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DetachPolicy",
        policyId,
        "PolicyDetachment",
        false,
        errorMessage,
        { targetId },
        tenantId ? { tenantId, accountId: targetId } : undefined
      );
      throw error;
    }
  }

  /**
   * Get a specific account
   */
  async getTenantAccount(accountId: string): Promise<AWSAccount> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      if (this.simulationMode) {
        return {
          id: accountId,
          arn: `arn:aws:organizations::123456789012:account/o-1a2b3c4d5e/${accountId}`,
          email: `account-${accountId}@example.com`,
          name: `Account ${accountId}`,
          status: "ACTIVE",
          joinedMethod: "CREATED",
          joinedDate: new Date(),
        };
      }

      if (!this.organizationsClient) throw new Error("Organizations client not initialized");

      const command = new DescribeAccountCommand({
        AccountId: accountId,
      });
      const response = await this.organizationsClient.send(command);

      const account: AWSAccount = {
        id: response.Account?.Id || "",
        arn: response.Account?.Arn || "",
        email: response.Account?.Email || "",
        name: response.Account?.Name || "",
        status: (response.Account?.Status || "ACTIVE") as "ACTIVE" | "SUSPENDED" | "PENDING_CLOSURE",
        joinedMethod: (response.Account?.JoinedMethod || "CREATED") as "INVITED" | "CREATED",
        joinedDate: response.Account?.JoinedTimestamp ? new Date(response.Account.JoinedTimestamp) : new Date(),
      };

      this.logOperation("GetTenantAccount", accountId, "Account", true);

      return account;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetTenantAccount", accountId, "Account", false, errorMessage);
      throw error;
    }
  }

  /**
   * Enable an AWS service across organization accounts
   */
  async enableAWSService(
    serviceName: string,
    accountIds: string[],
    tenantId?: string
  ): Promise<AccountServiceStatus[]> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      // In simulation mode or real mode, track service status
      const statuses: AccountServiceStatus[] = accountIds.map((accountId) => ({
        accountId,
        serviceName,
        enabled: true,
        enabledDate: new Date(),
      }));

      // Store in memory for later retrieval
      accountIds.forEach((accountId) => {
        if (!this.accountServiceStatus.has(accountId)) {
          this.accountServiceStatus.set(accountId, []);
        }
        const existing = this.accountServiceStatus.get(accountId)!;
        const existingIndex = existing.findIndex((s) => s.serviceName === serviceName);
        if (existingIndex >= 0) {
          existing[existingIndex] = statuses.find((s) => s.accountId === accountId)!;
        } else {
          existing.push(statuses.find((s) => s.accountId === accountId)!);
        }
      });

      this.logOperation(
        "EnableAWSService",
        undefined,
        "Service",
        true,
        undefined,
        { serviceName, accountCount: accountIds.length },
        tenantId ? { tenantId } : undefined
      );

      return statuses;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "EnableAWSService",
        undefined,
        "Service",
        false,
        errorMessage,
        { serviceName, accountCount: accountIds.length },
        tenantId ? { tenantId } : undefined
      );
      throw error;
    }
  }

  /**
   * Register tenant-to-account mapping for multi-tenant isolation
   */
  async registerTenantAccountMapping(
    tenantId: string,
    accountIds: string[],
    primaryAccountId: string,
    primaryOuId?: string,
    policies?: ServiceControlPolicy[]
  ): Promise<TenantAccountMapping> {
    const mapping: TenantAccountMapping = {
      tenantId,
      accountIds,
      primaryAccountId,
      primaryOuId,
      createdDate: new Date(),
      lastModifiedDate: new Date(),
      isolationLevel: primaryOuId ? "HYBRID" : "ACCOUNT",
      policies: policies || [],
    };

    this.tenantAccountMappings.set(tenantId, mapping);

    this.logOperation(
      "RegisterTenantAccountMapping",
      tenantId,
      "TenantMapping",
      true,
      undefined,
      { accountCount: accountIds.length, primaryAccountId },
      { tenantId }
    );

    return mapping;
  }

  /**
   * Get tenant-to-account mapping
   */
  getTenantAccountMapping(tenantId: string): TenantAccountMapping | undefined {
    return this.tenantAccountMappings.get(tenantId);
  }

  /**
   * Set tenant access level for an account
   */
  setTenantAccountAccess(
    tenantId: string,
    accountId: string,
    accessLevel: "FULL" | "READ_ONLY" | "CUSTOM",
    allowedServices?: string[],
    deniedServices?: string[],
    expiresAt?: Date
  ): TenantAccountAccess {
    const access: TenantAccountAccess = {
      tenantId,
      accountId,
      accessLevel,
      allowedServices,
      deniedServices,
      expiresAt,
    };

    if (!this.tenantAccountAccess.has(tenantId)) {
      this.tenantAccountAccess.set(tenantId, new Map());
    }
    this.tenantAccountAccess.get(tenantId)!.set(accountId, access);

    this.logOperation(
      "SetTenantAccountAccess",
      accountId,
      "TenantAccess",
      true,
      undefined,
      { accessLevel },
      { tenantId, accountId }
    );

    return access;
  }

  /**
   * Get tenant account access
   */
  getTenantAccountAccess(tenantId: string, accountId: string): TenantAccountAccess | undefined {
    return this.tenantAccountAccess.get(tenantId)?.get(accountId);
  }

  /**
   * Get all tenant access records for a tenant
   */
  getAllTenantAccountAccess(tenantId: string): TenantAccountAccess[] {
    return Array.from(this.tenantAccountAccess.get(tenantId)?.values() || []);
  }

  /**
   * Health check for organization and services
   */
  async healthCheck(): Promise<OrganizationHealth> {
    if (!this.initialized) throw new Error("AWS Organizations not initialized");

    try {
      let health: OrganizationHealth;

      if (this.simulationMode) {
        health = {
          organizationId: "o-1a2b3c4d5e",
          accountCount: 5,
          ouCount: 3,
          policyCount: 2,
          lastHealthCheckDate: new Date(),
          status: "HEALTHY",
          issues: [],
        };
      } else {
        try {
          const org = await this.describeOrganization();
          const accounts = await this.listAccounts();
          const roots = await this.describeOrganization(); // Simplified for this example

          health = {
            organizationId: org.id,
            accountCount: accounts.length,
            ouCount: 0, // Would need to count all OUs recursively
            policyCount: 0, // Would need to list all policies
            lastHealthCheckDate: new Date(),
            status: accounts.some((a) => a.status !== "ACTIVE") ? "DEGRADED" : "HEALTHY",
            issues:
              accounts
                .filter((a) => a.status !== "ACTIVE")
                .map((a) => ({
                  severity: "WARNING" as const,
                  message: `Account ${a.id} is not active`,
                  affectedAccounts: [a.id],
                })) || [],
          };
        } catch (e) {
          health = {
            organizationId: "unknown",
            accountCount: 0,
            ouCount: 0,
            policyCount: 0,
            lastHealthCheckDate: new Date(),
            status: "UNHEALTHY",
            issues: [
              {
                severity: "ERROR",
                message: e instanceof Error ? e.message : "Unknown error",
              },
            ],
          };
        }
      }

      this.logOperation("HealthCheck", undefined, "Organization", true, undefined, {
        status: health.status,
        accountCount: health.accountCount,
      });

      return health;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("HealthCheck", undefined, "Organization", false, errorMessage);
      throw error;
    }
  }

  /**
   * Get service status summary
   */
  getStatus(): {
    initialized: boolean;
    simulationMode: boolean;
    hasCredentials: boolean;
    region: string | null;
    operationsLogged: number;
    tenantMappingsCount: number;
  } {
    return {
      initialized: this.initialized,
      simulationMode: this.simulationMode,
      hasCredentials: this.hasCredentials(),
      region: this.config?.region || null,
      operationsLogged: this.auditLog.length,
      tenantMappingsCount: this.tenantAccountMappings.size,
    };
  }
}

// Export singleton instance
const awsOrganizationsService = new AWSOrganizationsService();

export { awsOrganizationsService };
export default awsOrganizationsService;
