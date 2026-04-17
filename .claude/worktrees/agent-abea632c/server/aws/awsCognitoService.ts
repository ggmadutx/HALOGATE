/**
 * AWS Cognito Identity Provider Service
 * 
 * Production-grade Cognito integration for user pool and identity management
 * - Create and manage user pools
 * - Create and configure app clients
 * - Manage users (create, delete, retrieve, list)
 * - Set user passwords and attributes
 * - Audit logging of all operations
 */

import {
  CognitoIdentityProviderClient,
  CreateUserPoolCommand,
  DeleteUserPoolCommand,
  ListUserPoolsCommand,
  DescribeUserPoolCommand,
  CreateUserPoolClientCommand,
  ListUserPoolClientsCommand,
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminGetUserCommand,
  ListUsersCommand,
  AdminSetUserPasswordCommand,
  UserType,
  UserPoolType,
  UserPoolClientType,
} from "@aws-sdk/client-cognito-identity-provider";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSCognitoConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface UserPoolPolicies {
  PasswordPolicy?: {
    MinimumLength?: number;
    RequireUppercase?: boolean;
    RequireLowercase?: boolean;
    RequireNumbers?: boolean;
    RequireSymbols?: boolean;
  };
}

export interface UserPoolClientOptions {
  GenerateSecret?: boolean;
  ExplicitAuthFlows?: string[];
  AllowedOAuthFlows?: string[];
  AllowedOAuthScopes?: string[];
  CallbackURLs?: string[];
  LogoutURLs?: string[];
  AllowedOAuthFlowsUserPoolClient?: boolean;
  ReadAttributes?: string[];
  WriteAttributes?: string[];
}

export interface UserAttributes {
  [key: string]: string;
}

export interface UserListFilter {
  limit?: number;
  paginationToken?: string;
  filter?: string;
}

export interface CognitoUserPool {
  id: string;
  name: string;
  status: "Active" | "Deleting";
  createdAt?: Date;
  updatedAt?: Date;
  lambdaConfig?: Record<string, unknown>;
  policies?: UserPoolPolicies;
  schema?: Record<string, unknown>;
}

export interface CognitoUserPoolClient {
  clientId: string;
  userPoolId: string;
  clientName: string;
  createdAt?: Date;
  updatedAt?: Date;
  refreshTokenValidity?: number;
  accessTokenValidity?: number;
  idTokenValidity?: number;
  tokenValidityUnits?: Record<string, unknown>;
  readAttributes?: string[];
  writeAttributes?: string[];
  explicitAuthFlows?: string[];
}

export interface CognitoUser {
  username: string;
  userPoolId: string;
  attributes: Record<string, string>;
  enabled: boolean;
  userStatus: string;
  mfaOptions?: Array<{
    deliveryMedium: "SMS" | "EMAIL";
    attributeName: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CognitoUsersList {
  users: CognitoUser[];
  paginationToken?: string;
  total: number;
}

export interface CognitoHealthStatus {
  initialized: boolean;
  region: string | null;
  hasCredentials: boolean;
  error?: string;
}

export interface CognitoOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  userPoolId?: string;
  userId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSCognitoService {
  private cognitoClient: CognitoIdentityProviderClient | null = null;
  private config: AWSCognitoConfig | null = null;
  private auditLog: CognitoOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initializeCognito({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[Cognito] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[Cognito] Waiting for configuration - missing AWS credentials"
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

  initializeCognito(config: AWSCognitoConfig): void {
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

    this.cognitoClient = new CognitoIdentityProviderClient(clientConfig);
    this.initialized = true;

    logger.info(`[Cognito] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
    userPoolId?: string,
    userId?: string
  ): void {
    const audit: CognitoOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      userPoolId,
      userId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): CognitoOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Get health status of the Cognito service
   */
  async getHealth(): Promise<CognitoHealthStatus> {
    return {
      initialized: this.initialized,
      region: this.config?.region || null,
      hasCredentials: this.hasCredentials(),
      error: !this.initialized ? "Cognito service not initialized" : undefined,
    };
  }

  /**
   * Create a new user pool
   */
  async createUserPool(
    poolName: string,
    policies?: UserPoolPolicies
  ): Promise<CognitoUserPool> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new CreateUserPoolCommand({
        PoolName: poolName,
        Policies: policies?.PasswordPolicy
          ? {
              PasswordPolicy: {
                MinimumLength: policies.PasswordPolicy.MinimumLength,
                RequireUppercase: policies.PasswordPolicy.RequireUppercase,
                RequireLowercase: policies.PasswordPolicy.RequireLowercase,
                RequireNumbers: policies.PasswordPolicy.RequireNumbers,
                RequireSymbols: policies.PasswordPolicy.RequireSymbols,
              },
            }
          : undefined,
      });

      const response = await this.cognitoClient.send(command);
      const pool = response.UserPool as UserPoolType;

      const userPool: CognitoUserPool = {
        id: pool.Id || "",
        name: pool.Name || "",
        status: pool.Status as "Active" | "Deleting",
        createdAt: pool.CreationDate ? new Date(pool.CreationDate) : undefined,
        updatedAt: pool.LastModifiedDate
          ? new Date(pool.LastModifiedDate)
          : undefined,
        policies: policies,
      };

      this.logOperation("CreateUserPool", true, undefined, {
        poolName,
        poolId: userPool.id,
      });

      return userPool;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateUserPool", false, errorMessage, { poolName });
      throw error;
    }
  }

  /**
   * Delete a user pool
   */
  async deleteUserPool(userPoolId: string): Promise<void> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new DeleteUserPoolCommand({
        UserPoolId: userPoolId,
      });

      await this.cognitoClient.send(command);

      this.logOperation("DeleteUserPool", true, undefined, {}, userPoolId);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteUserPool", false, errorMessage, {}, userPoolId);
      throw error;
    }
  }

  /**
   * List all user pools
   */
  async listUserPools(maxResults?: number): Promise<CognitoUserPool[]> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new ListUserPoolsCommand({
        MaxResults: maxResults || 60,
      });

      const response = await this.cognitoClient.send(command);

      const pools: CognitoUserPool[] = (response.UserPools || []).map(
        (pool: UserPoolType) => ({
          id: pool.Id || "",
          name: pool.Name || "",
          status: pool.Status as "Active" | "Deleting",
          createdAt: pool.CreationDate ? new Date(pool.CreationDate) : undefined,
          updatedAt: pool.LastModifiedDate
            ? new Date(pool.LastModifiedDate)
            : undefined,
        })
      );

      this.logOperation("ListUserPools", true, undefined, {
        count: pools.length,
      });

      return pools;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListUserPools", false, errorMessage);
      throw error;
    }
  }

  /**
   * Describe a user pool
   */
  async describeUserPool(userPoolId: string): Promise<CognitoUserPool> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new DescribeUserPoolCommand({
        UserPoolId: userPoolId,
      });

      const response = await this.cognitoClient.send(command);
      const pool = response.UserPool as UserPoolType;

      const policies: UserPoolPolicies | undefined = pool.Policies
        ? {
            PasswordPolicy: {
              MinimumLength: pool.Policies.PasswordPolicy?.MinimumLength,
              RequireUppercase: pool.Policies.PasswordPolicy?.RequireUppercase,
              RequireLowercase: pool.Policies.PasswordPolicy?.RequireLowercase,
              RequireNumbers: pool.Policies.PasswordPolicy?.RequireNumbers,
              RequireSymbols: pool.Policies.PasswordPolicy?.RequireSymbols,
            },
          }
        : undefined;

      const userPool: CognitoUserPool = {
        id: pool.Id || "",
        name: pool.Name || "",
        status: pool.Status as "Active" | "Deleting",
        createdAt: pool.CreationDate ? new Date(pool.CreationDate) : undefined,
        updatedAt: pool.LastModifiedDate
          ? new Date(pool.LastModifiedDate)
          : undefined,
        policies,
      };

      this.logOperation("DescribeUserPool", true, undefined, {}, userPoolId);

      return userPool;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DescribeUserPool", false, errorMessage, {}, userPoolId);
      throw error;
    }
  }

  /**
   * Create a user pool client (app client)
   */
  async createUserPoolClient(
    userPoolId: string,
    clientName: string,
    options?: UserPoolClientOptions
  ): Promise<CognitoUserPoolClient> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new CreateUserPoolClientCommand({
        UserPoolId: userPoolId,
        ClientName: clientName,
        GenerateSecret: options?.GenerateSecret,
        ExplicitAuthFlows: options?.ExplicitAuthFlows as any,
        AllowedOAuthFlows: options?.AllowedOAuthFlows as any,
        AllowedOAuthScopes: options?.AllowedOAuthScopes,
        CallbackURLs: options?.CallbackURLs,
        LogoutURLs: options?.LogoutURLs,
        AllowedOAuthFlowsUserPoolClient: options?.AllowedOAuthFlowsUserPoolClient,
        ReadAttributes: options?.ReadAttributes,
        WriteAttributes: options?.WriteAttributes,
      });

      const response = await this.cognitoClient.send(command);
      const client = response.UserPoolClient as UserPoolClientType;

      const userPoolClient: CognitoUserPoolClient = {
        clientId: client.ClientId || "",
        userPoolId: userPoolId,
        clientName: client.ClientName || "",
        createdAt: client.CreationDate ? new Date(client.CreationDate) : undefined,
        updatedAt: client.LastModifiedDate
          ? new Date(client.LastModifiedDate)
          : undefined,
        refreshTokenValidity: client.RefreshTokenValidity,
        accessTokenValidity: client.AccessTokenValidity,
        idTokenValidity: client.IdTokenValidity,
      };

      this.logOperation("CreateUserPoolClient", true, undefined, {
        clientName,
        clientId: userPoolClient.clientId,
      }, userPoolId);

      return userPoolClient;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "CreateUserPoolClient",
        false,
        errorMessage,
        { clientName },
        userPoolId
      );
      throw error;
    }
  }

  /**
   * List user pool clients
   */
  async listUserPoolClients(userPoolId: string): Promise<CognitoUserPoolClient[]> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new ListUserPoolClientsCommand({
        UserPoolId: userPoolId,
        MaxResults: 60,
      });

      const response = await this.cognitoClient.send(command);

      const clients: CognitoUserPoolClient[] = (response.UserPoolClients || []).map(
        (client) => ({
          clientId: client.ClientId || "",
          userPoolId: userPoolId,
          clientName: client.ClientName || "",
        })
      );

      this.logOperation("ListUserPoolClients", true, undefined, {
        count: clients.length,
      }, userPoolId);

      return clients;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListUserPoolClients", false, errorMessage, {}, userPoolId);
      throw error;
    }
  }

  /**
   * Admin create user
   */
  async adminCreateUser(
    userPoolId: string,
    username: string,
    attributes?: UserAttributes
  ): Promise<CognitoUser> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const userAttributes = attributes
        ? Object.entries(attributes).map(([name, value]) => ({
            Name: name,
            Value: value,
          }))
        : [];

      const command = new AdminCreateUserCommand({
        UserPoolId: userPoolId,
        Username: username,
        UserAttributes: userAttributes,
        TemporaryPassword: "TempPassword123!",
        MessageAction: "SUPPRESS",
      });

      const response = await this.cognitoClient.send(command);
      const user = response.User as UserType;

      const cognitoUser: CognitoUser = {
        username: user.Username || "",
        userPoolId: userPoolId,
        attributes: (user.Attributes || []).reduce((acc, attr) => {
          acc[attr.Name || ""] = attr.Value || "";
          return acc;
        }, {} as Record<string, string>),
        enabled: user.Enabled ?? true,
        userStatus: user.UserStatus || "FORCE_CHANGE_PASSWORD",
        createdAt: user.UserCreateDate ? new Date(user.UserCreateDate) : undefined,
        updatedAt: user.UserLastModifiedDate
          ? new Date(user.UserLastModifiedDate)
          : undefined,
      };

      this.logOperation("AdminCreateUser", true, undefined, {
        username,
      }, userPoolId, username);

      return cognitoUser;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AdminCreateUser",
        false,
        errorMessage,
        { username },
        userPoolId,
        username
      );
      throw error;
    }
  }

  /**
   * Admin delete user
   */
  async adminDeleteUser(userPoolId: string, username: string): Promise<void> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new AdminDeleteUserCommand({
        UserPoolId: userPoolId,
        Username: username,
      });

      await this.cognitoClient.send(command);

      this.logOperation("AdminDeleteUser", true, undefined, {}, userPoolId, username);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AdminDeleteUser",
        false,
        errorMessage,
        {},
        userPoolId,
        username
      );
      throw error;
    }
  }

  /**
   * Admin get user
   */
  async adminGetUser(userPoolId: string, username: string): Promise<CognitoUser> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new AdminGetUserCommand({
        UserPoolId: userPoolId,
        Username: username,
      });

      const response = await this.cognitoClient.send(command);

      const cognitoUser: CognitoUser = {
        username: response.Username || "",
        userPoolId: userPoolId,
        attributes: (response.UserAttributes || []).reduce((acc, attr) => {
          acc[attr.Name || ""] = attr.Value || "";
          return acc;
        }, {} as Record<string, string>),
        enabled: response.Enabled ?? true,
        userStatus: response.UserStatus || "",
        mfaOptions: response.MFAOptions?.map((mfa) => ({
          deliveryMedium: mfa.DeliveryMedium as "SMS" | "EMAIL",
          attributeName: mfa.AttributeName || "",
        })),
        createdAt: response.UserCreateDate ? new Date(response.UserCreateDate) : undefined,
        updatedAt: response.UserLastModifiedDate
          ? new Date(response.UserLastModifiedDate)
          : undefined,
      };

      this.logOperation("AdminGetUser", true, undefined, {}, userPoolId, username);

      return cognitoUser;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AdminGetUser",
        false,
        errorMessage,
        {},
        userPoolId,
        username
      );
      throw error;
    }
  }

  /**
   * List users in a user pool
   */
  async listUsers(
    userPoolId: string,
    filter?: UserListFilter
  ): Promise<CognitoUsersList> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new ListUsersCommand({
        UserPoolId: userPoolId,
        Limit: filter?.limit || 60,
        PaginationToken: filter?.paginationToken,
        Filter: filter?.filter,
      });

      const response = await this.cognitoClient.send(command);

      const users: CognitoUser[] = (response.Users || []).map((user: UserType) => ({
        username: user.Username || "",
        userPoolId: userPoolId,
        attributes: (user.Attributes || []).reduce((acc, attr) => {
          acc[attr.Name || ""] = attr.Value || "";
          return acc;
        }, {} as Record<string, string>),
        enabled: user.Enabled ?? true,
        userStatus: user.UserStatus || "",
        createdAt: user.UserCreateDate ? new Date(user.UserCreateDate) : undefined,
        updatedAt: user.UserLastModifiedDate
          ? new Date(user.UserLastModifiedDate)
          : undefined,
      }));

      const usersList: CognitoUsersList = {
        users,
        paginationToken: response.PaginationToken,
        total: users.length,
      };

      this.logOperation("ListUsers", true, undefined, {
        count: users.length,
      }, userPoolId);

      return usersList;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListUsers", false, errorMessage, {}, userPoolId);
      throw error;
    }
  }

  /**
   * Admin set user password
   */
  async adminSetUserPassword(
    userPoolId: string,
    username: string,
    password: string
  ): Promise<void> {
    if (!this.cognitoClient) throw new Error("AWS Cognito not initialized");

    try {
      const command = new AdminSetUserPasswordCommand({
        UserPoolId: userPoolId,
        Username: username,
        Password: password,
        Permanent: true,
      });

      await this.cognitoClient.send(command);

      this.logOperation("AdminSetUserPassword", true, undefined, {}, userPoolId, username);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AdminSetUserPassword",
        false,
        errorMessage,
        {},
        userPoolId,
        username
      );
      throw error;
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

// Export singleton instance
const awsCognitoService = new AWSCognitoService();

export { awsCognitoService };
export default awsCognitoService;
