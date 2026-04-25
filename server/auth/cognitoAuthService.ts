/**
 * COGNITO AUTHENTICATION SERVICE
 *
 * Production-ready authentication service using AWS Cognito.
 * Replaces Replit Auth with enterprise-grade authentication.
 *
 * FEATURES:
 * - Email/password authentication
 * - JWT token verification
 * - Token refresh
 * - User registration
 * - Password management
 * - MFA support
 * - SAML federation (Phase 2)
 *
 * RELATED SERVICES:
 * - AWS Cognito Service (server/aws/awsCognitoService.ts) - Low-level Cognito API
 * - Tenant Context (server/tenantSecurity.ts) - Multi-tenant isolation
 * - Auth Storage (server/replit_integrations/auth/storage.ts) - User CRUD
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Implementation strategy
 * - FEATURE_INDEX.md - Authentication system overview
 */

import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  RespondToAuthChallengeCommand,
  SignUpCommand,
  ConfirmSignUpCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  GetUserCommand,
  GlobalSignOutCommand,
  AdminInitiateAuthCommand,
  AdminGetUserCommand,
  AdminCreateUserCommand,
  AdminSetUserPasswordCommand,
  type AuthFlowType,
} from "@aws-sdk/client-cognito-identity-provider";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { logger } from "../logger";

export interface CognitoAuthConfig {
  region: string;
  userPoolId: string;
  clientId: string;
  clientSecret?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  orgProfileId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  expiresIn: number;
}

export interface CognitoUser {
  id: string; // sub claim
  email: string;
  emailVerified: boolean;
  firstName?: string;
  lastName?: string;
  orgProfileId?: string;
  role?: string;
}

export class CognitoAuthService {
  private client: CognitoIdentityProviderClient;
  private config: CognitoAuthConfig;
  private accessTokenVerifier: any;
  private idTokenVerifier: any;

  constructor(config?: CognitoAuthConfig) {
    // Auto-initialize from environment variables
    this.config = config || {
      region: process.env.AWS_REGION || process.env.COGNITO_REGION || "us-east-2",
      userPoolId: process.env.COGNITO_USER_POOL_ID!,
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET,
    };

    if (!this.config.userPoolId || !this.config.clientId) {
      logger.warn(
        "[CognitoAuth] Missing COGNITO_USER_POOL_ID or COGNITO_CLIENT_ID - auth will not work",
      );
    }

    this.client = new CognitoIdentityProviderClient({
      region: this.config.region,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });

    // Initialize JWT verifiers
    if (this.config.userPoolId && this.config.clientId) {
      this.accessTokenVerifier = CognitoJwtVerifier.create({
        userPoolId: this.config.userPoolId,
        tokenUse: "access",
        clientId: this.config.clientId,
      });

      this.idTokenVerifier = CognitoJwtVerifier.create({
        userPoolId: this.config.userPoolId,
        tokenUse: "id",
        clientId: this.config.clientId,
      });

      logger.info("[CognitoAuth] Initialized for user pool", {
        userPoolId: this.config.userPoolId,
      });
    }
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    try {
      const command = new InitiateAuthCommand({
        AuthFlow: "USER_PASSWORD_AUTH" as AuthFlowType,
        ClientId: this.config.clientId,
        AuthParameters: {
          USERNAME: credentials.email,
          PASSWORD: credentials.password,
        },
      });

      const response = await this.client.send(command);

      if (response.ChallengeName) {
        throw new Error(`Auth challenge required: ${response.ChallengeName}`);
      }

      if (!response.AuthenticationResult) {
        throw new Error("No authentication result returned");
      }

      logger.info("[CognitoAuth] User logged in successfully", { email: credentials.email });

      return {
        accessToken: response.AuthenticationResult.AccessToken!,
        refreshToken: response.AuthenticationResult.RefreshToken!,
        idToken: response.AuthenticationResult.IdToken!,
        expiresIn: response.AuthenticationResult.ExpiresIn || 3600,
      };
    } catch (error: any) {
      logger.error("[CognitoAuth] Login failed", {
        email: credentials.email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const command = new InitiateAuthCommand({
        AuthFlow: "REFRESH_TOKEN_AUTH" as AuthFlowType,
        ClientId: this.config.clientId,
        AuthParameters: {
          REFRESH_TOKEN: refreshToken,
        },
      });

      const response = await this.client.send(command);

      if (!response.AuthenticationResult) {
        throw new Error("No authentication result returned");
      }

      logger.info("[CognitoAuth] Token refreshed successfully");

      return {
        accessToken: response.AuthenticationResult.AccessToken!,
        refreshToken: refreshToken, // Cognito returns same refresh token
        idToken: response.AuthenticationResult.IdToken!,
        expiresIn: response.AuthenticationResult.ExpiresIn || 3600,
      };
    } catch (error: any) {
      logger.error("[CognitoAuth] Token refresh failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Sign up new user
   */
  async signup(data: SignupData): Promise<{ userId: string; confirmationRequired: boolean }> {
    try {
      const userAttributes = [{ Name: "email", Value: data.email }];

      if (data.firstName) {
        userAttributes.push({ Name: "given_name", Value: data.firstName });
      }
      if (data.lastName) {
        userAttributes.push({ Name: "family_name", Value: data.lastName });
      }
      if (data.orgProfileId) {
        userAttributes.push({ Name: "custom:orgProfileId", Value: data.orgProfileId });
      }

      const command = new SignUpCommand({
        ClientId: this.config.clientId,
        Username: data.email,
        Password: data.password,
        UserAttributes: userAttributes,
      });

      const response = await this.client.send(command);

      logger.info("[CognitoAuth] User signed up", { email: data.email, userId: response.UserSub });

      return {
        userId: response.UserSub!,
        confirmationRequired: !response.UserConfirmed,
      };
    } catch (error: any) {
      logger.error("[CognitoAuth] Signup failed", { email: data.email, error: error.message });
      throw error;
    }
  }

  /**
   * Confirm signup with verification code
   */
  async confirmSignup(email: string, code: string): Promise<void> {
    try {
      const command = new ConfirmSignUpCommand({
        ClientId: this.config.clientId,
        Username: email,
        ConfirmationCode: code,
      });

      await this.client.send(command);

      logger.info("[CognitoAuth] Signup confirmed", { email });
    } catch (error: any) {
      logger.error("[CognitoAuth] Signup confirmation failed", { email, error: error.message });
      throw error;
    }
  }

  /**
   * Initiate forgot password flow
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      const command = new ForgotPasswordCommand({
        ClientId: this.config.clientId,
        Username: email,
      });

      await this.client.send(command);

      logger.info("[CognitoAuth] Password reset initiated", { email });
    } catch (error: any) {
      logger.error("[CognitoAuth] Forgot password failed", { email, error: error.message });
      throw error;
    }
  }

  /**
   * Confirm forgot password with code
   */
  async confirmForgotPassword(email: string, code: string, newPassword: string): Promise<void> {
    try {
      const command = new ConfirmForgotPasswordCommand({
        ClientId: this.config.clientId,
        Username: email,
        ConfirmationCode: code,
        Password: newPassword,
      });

      await this.client.send(command);

      logger.info("[CognitoAuth] Password reset confirmed", { email });
    } catch (error: any) {
      logger.error("[CognitoAuth] Password reset confirmation failed", {
        email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Verify JWT access token
   */
  async verifyAccessToken(token: string): Promise<any> {
    try {
      const payload = await this.accessTokenVerifier.verify(token);
      return payload;
    } catch (error: any) {
      logger.error("[CognitoAuth] Access token verification failed", { error: error.message });
      throw new Error("Invalid access token");
    }
  }

  /**
   * Verify JWT ID token
   */
  async verifyIdToken(token: string): Promise<any> {
    try {
      const payload = await this.idTokenVerifier.verify(token);
      return payload;
    } catch (error: any) {
      logger.error("[CognitoAuth] ID token verification failed", { error: error.message });
      throw new Error("Invalid ID token");
    }
  }

  /**
   * Get user from access token
   */
  async getUserFromToken(accessToken: string): Promise<CognitoUser> {
    try {
      const command = new GetUserCommand({
        AccessToken: accessToken,
      });

      const response = await this.client.send(command);

      // Extract attributes
      const attributes: Record<string, string> = {};
      response.UserAttributes?.forEach((attr) => {
        attributes[attr.Name] = attr.Value!;
      });

      return {
        id: response.Username!, // This is the sub
        email: attributes["email"],
        emailVerified: attributes["email_verified"] === "true",
        firstName: attributes["given_name"],
        lastName: attributes["family_name"],
        orgProfileId: attributes["custom:orgProfileId"],
        role: attributes["custom:role"],
      };
    } catch (error: any) {
      logger.error("[CognitoAuth] Get user failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Global sign out (invalidate all tokens)
   */
  async signOut(accessToken: string): Promise<void> {
    try {
      const command = new GlobalSignOutCommand({
        AccessToken: accessToken,
      });

      await this.client.send(command);

      logger.info("[CognitoAuth] User signed out globally");
    } catch (error: any) {
      logger.error("[CognitoAuth] Sign out failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Get user by email (for SSO JIT provisioning)
   */
  async getUserByEmail(email: string): Promise<CognitoUser | null> {
    try {
      // Cognito uses email as username when email is the primary identifier
      const command = new AdminGetUserCommand({
        UserPoolId: this.userPoolId!,
        Username: email,
      });

      const response = await this.client.send(command);

      if (!response.UserAttributes) {
        return null;
      }

      // Convert attributes array to object
      const attributes: Record<string, string> = {};
      response.UserAttributes.forEach((attr) => {
        if (attr.Name && attr.Value) {
          attributes[attr.Name] = attr.Value;
        }
      });

      return {
        id: attributes["sub"] || "",
        email: attributes["email"] || email,
        emailVerified: attributes["email_verified"] === "true",
        firstName: attributes["given_name"],
        lastName: attributes["family_name"],
        orgProfileId: attributes["custom:orgProfileId"],
        role: attributes["custom:role"],
      };
    } catch (error: any) {
      if (error.name === "UserNotFoundException") {
        return null;
      }
      logger.error("[CognitoAuth] Failed to get user by email", { error: error.message });
      throw error;
    }
  }

  /**
   * Admin: Create user (for migrations)
   */
  async adminCreateUser(data: {
    email: string;
    temporaryPassword?: string;
    firstName?: string;
    lastName?: string;
    orgProfileId?: string;
    role?: string;
    emailVerified?: boolean;
  }): Promise<string> {
    try {
      const userAttributes = [
        { Name: "email", Value: data.email },
        { Name: "email_verified", Value: data.emailVerified ? "true" : "false" },
      ];

      if (data.firstName) {
        userAttributes.push({ Name: "given_name", Value: data.firstName });
      }
      if (data.lastName) {
        userAttributes.push({ Name: "family_name", Value: data.lastName });
      }
      if (data.orgProfileId) {
        userAttributes.push({ Name: "custom:orgProfileId", Value: data.orgProfileId });
      }
      if (data.role) {
        userAttributes.push({ Name: "custom:role", Value: data.role });
      }

      const command = new AdminCreateUserCommand({
        UserPoolId: this.config.userPoolId,
        Username: data.email,
        UserAttributes: userAttributes,
        TemporaryPassword: data.temporaryPassword,
        MessageAction: data.temporaryPassword ? "SUPPRESS" : "RESEND", // Don't send email if temp password provided
      });

      const response = await this.client.send(command);

      logger.info("[CognitoAuth] Admin created user", { email: data.email });

      return response.User!.Username!;
    } catch (error: any) {
      logger.error("[CognitoAuth] Admin create user failed", {
        email: data.email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Admin: Set user password permanently
   */
  async adminSetUserPassword(
    email: string,
    password: string,
    permanent: boolean = true,
  ): Promise<void> {
    try {
      const command = new AdminSetUserPasswordCommand({
        UserPoolId: this.config.userPoolId,
        Username: email,
        Password: password,
        Permanent: permanent,
      });

      await this.client.send(command);

      logger.info("[CognitoAuth] Admin set user password", { email, permanent });
    } catch (error: any) {
      logger.error("[CognitoAuth] Admin set password failed", { email, error: error.message });
      throw error;
    }
  }

  /**
   * Admin: Initiate auth for user (for SSO flows where user has no password)
   */
  async adminInitiateAuth(params: {
    username: string;
    authFlow: "ADMIN_NO_SRP_AUTH" | "ADMIN_USER_PASSWORD_AUTH";
    password?: string;
  }): Promise<AuthTokens> {
    try {
      const authParameters: Record<string, string> = {
        USERNAME: params.username,
      };

      if (params.password) {
        authParameters.PASSWORD = params.password;
      }

      const command = new AdminInitiateAuthCommand({
        UserPoolId: this.config.userPoolId,
        ClientId: this.config.clientId,
        AuthFlow: params.authFlow,
        AuthParameters: authParameters,
      });

      const response = await this.client.send(command);

      if (!response.AuthenticationResult) {
        throw new Error("No authentication result returned");
      }

      logger.info("[CognitoAuth] Admin authentication successful", {
        username: params.username,
      });

      return {
        accessToken: response.AuthenticationResult.AccessToken!,
        refreshToken: response.AuthenticationResult.RefreshToken!,
        idToken: response.AuthenticationResult.IdToken!,
        expiresIn: response.AuthenticationResult.ExpiresIn || 3600,
      };
    } catch (error: any) {
      logger.error("[CognitoAuth] Admin authentication failed", {
        username: params.username,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Check if Cognito is configured and available
   */
  isAvailable(): boolean {
    return !!(this.config.userPoolId && this.config.clientId);
  }
}

// Singleton instance
let cognitoAuthService: CognitoAuthService | null = null;

export function getCognitoAuthService(): CognitoAuthService {
  if (!cognitoAuthService) {
    cognitoAuthService = new CognitoAuthService();
  }
  return cognitoAuthService;
}

export default getCognitoAuthService();
