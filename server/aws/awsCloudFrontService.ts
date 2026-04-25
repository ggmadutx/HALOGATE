/**
 * AWS CLOUDFRONT SERVICE
 *
 * Production-grade CDN service for global content delivery.
 * Provides distribution management, caching, SSL, and edge computing.
 *
 * FEATURES:
 * - Distribution creation and management
 * - Origin configuration (S3, custom origins)
 * - Cache behavior management
 * - SSL/TLS certificate integration
 * - Custom error responses
 * - Geographic restrictions
 * - Origin access identity
 * - Cache invalidation
 * - Real-time logging
 */

import {
  CloudFrontClient,
  CreateDistributionCommand,
  UpdateDistributionCommand,
  DeleteDistributionCommand,
  GetDistributionCommand,
  GetDistributionConfigCommand,
  ListDistributionsCommand,
  CreateInvalidationCommand,
  GetInvalidationCommand,
  ListInvalidationsCommand,
  CreateOriginAccessControlCommand,
  GetOriginAccessControlCommand,
  ListOriginAccessControlsCommand,
  DeleteOriginAccessControlCommand,
  CreateCachePolicyCommand,
  GetCachePolicyCommand,
  ListCachePoliciesCommand,
  CreateOriginRequestPolicyCommand,
  GetOriginRequestPolicyCommand,
  ListOriginRequestPoliciesCommand,
  CreateResponseHeadersPolicyCommand,
  GetResponseHeadersPolicyCommand,
  ListResponseHeadersPoliciesCommand,
  CreateFunctionCommand,
  UpdateFunctionCommand,
  DeleteFunctionCommand,
  GetFunctionCommand,
  ListFunctionsCommand,
  PublishFunctionCommand,
  DescribeFunctionCommand,
  TestFunctionCommand,
} from "@aws-sdk/client-cloudfront";
import { nanoid } from "nanoid";
import { awsTenantContext, requireTenantContext } from "./awsTenantContext";
import { logger } from "../logger";

export interface Distribution {
  id: string;
  arn: string;
  domainName: string;
  status: string;
  enabled: boolean;
  comment?: string;
  priceClass: string;
  aliases: string[];
  origins: Origin[];
  defaultCacheBehavior: CacheBehavior;
  cacheBehaviors: CacheBehavior[];
  customErrorResponses: CustomErrorResponse[];
  restrictions?: GeoRestriction;
  viewerCertificate?: ViewerCertificate;
  httpVersion: string;
  isIPV6Enabled: boolean;
  webACLId?: string;
  lastModifiedTime: Date;
}

export interface Origin {
  id: string;
  domainName: string;
  originPath?: string;
  connectionAttempts?: number;
  connectionTimeout?: number;
  originAccessControlId?: string;
  customHeaders?: Record<string, string>;
  s3OriginConfig?: {
    originAccessIdentity: string;
  };
  customOriginConfig?: {
    httpPort: number;
    httpsPort: number;
    originProtocolPolicy: "http-only" | "https-only" | "match-viewer";
    originSslProtocols: string[];
    originReadTimeout: number;
    originKeepaliveTimeout: number;
  };
}

export interface CacheBehavior {
  pathPattern?: string;
  targetOriginId: string;
  viewerProtocolPolicy: "allow-all" | "redirect-to-https" | "https-only";
  allowedMethods: string[];
  cachedMethods: string[];
  compress: boolean;
  cachePolicyId?: string;
  originRequestPolicyId?: string;
  responseHeadersPolicyId?: string;
  ttl?: {
    defaultTTL: number;
    maxTTL: number;
    minTTL: number;
  };
  functionAssociations?: FunctionAssociation[];
}

export interface FunctionAssociation {
  eventType: "viewer-request" | "viewer-response" | "origin-request" | "origin-response";
  functionArn: string;
}

export interface CustomErrorResponse {
  errorCode: number;
  responsePagePath?: string;
  responseCode?: number;
  errorCachingMinTTL?: number;
}

export interface GeoRestriction {
  restrictionType: "blacklist" | "whitelist" | "none";
  locations: string[];
}

export interface ViewerCertificate {
  cloudFrontDefaultCertificate?: boolean;
  acmCertificateArn?: string;
  sslSupportMethod?: "sni-only" | "vip";
  minimumProtocolVersion?: string;
}

export interface Invalidation {
  id: string;
  status: string;
  createTime: Date;
  paths: string[];
}

export interface OriginAccessControl {
  id: string;
  name: string;
  description?: string;
  signingProtocol: string;
  signingBehavior: string;
  originAccessControlOriginType: string;
}

export interface CachePolicy {
  id: string;
  name: string;
  comment?: string;
  defaultTTL: number;
  maxTTL: number;
  minTTL: number;
  headersConfig?: {
    headerBehavior: string;
    headers?: string[];
  };
  cookiesConfig?: {
    cookieBehavior: string;
    cookies?: string[];
  };
  queryStringsConfig?: {
    queryStringBehavior: string;
    queryStrings?: string[];
  };
}

export interface CloudFrontFunction {
  name: string;
  arn?: string;
  status: string;
  stage: "DEVELOPMENT" | "LIVE";
  comment?: string;
  runtime: string;
  code: string;
  createdTime?: Date;
  lastModifiedTime?: Date;
}

class AWSCloudFrontService {
  private static instance: AWSCloudFrontService;
  private client: CloudFrontClient | null = null;
  private initialized: boolean = false;
  private distributionCache: Map<string, Distribution> = new Map();
  private functionCache: Map<string, CloudFrontFunction> = new Map();

  private constructor() {
    this.initialize();
  }

  public static getInstance(): AWSCloudFrontService {
    if (!AWSCloudFrontService.instance) {
      AWSCloudFrontService.instance = new AWSCloudFrontService();
    }
    return AWSCloudFrontService.instance;
  }

  private initialize(): void {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (accessKeyId && secretAccessKey) {
      this.client = new CloudFrontClient({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.initialized = true;
      logger.info("[AWSCloudFrontService] Initialized with AWS credentials");
    } else {
      logger.info("[AWSCloudFrontService] Running in demo mode - AWS credentials not configured");
      this.initialized = false;
    }
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  private getTenantPrefix(): string {
    const context = awsTenantContext.getContext();
    if (context) {
      return `halogate-${context.environment}-${context.tenantId}`;
    }
    return "halogate-shared";
  }

  // ==================== DISTRIBUTION MANAGEMENT ====================

  public async createDistribution(config: {
    comment: string;
    origins: Origin[];
    defaultCacheBehavior: CacheBehavior;
    aliases?: string[];
    priceClass?: string;
    enabled?: boolean;
    viewerCertificate?: ViewerCertificate;
    restrictions?: GeoRestriction;
    webACLId?: string;
  }): Promise<Distribution> {
    const callerReference = `${this.getTenantPrefix()}-${nanoid(8)}`;

    if (!this.client) {
      const dist: Distribution = {
        id: `dist-${nanoid(8)}`,
        arn: `arn:aws:cloudfront::123456789012:distribution/${nanoid(8)}`,
        domainName: `${nanoid(8)}.cloudfront.net`,
        status: "Deployed",
        enabled: config.enabled !== false,
        comment: config.comment,
        priceClass: config.priceClass || "PriceClass_All",
        aliases: config.aliases || [],
        origins: config.origins,
        defaultCacheBehavior: config.defaultCacheBehavior,
        cacheBehaviors: [],
        customErrorResponses: [],
        restrictions: config.restrictions,
        viewerCertificate: config.viewerCertificate,
        httpVersion: "http2",
        isIPV6Enabled: true,
        webACLId: config.webACLId,
        lastModifiedTime: new Date(),
      };
      this.distributionCache.set(dist.id, dist);
      return dist;
    }

    try {
      const command = new CreateDistributionCommand({
        DistributionConfig: {
          CallerReference: callerReference,
          Comment: config.comment,
          Enabled: config.enabled !== false,
          PriceClass: config.priceClass || "PriceClass_All",
          Aliases: {
            Quantity: config.aliases?.length || 0,
            Items: config.aliases,
          },
          Origins: {
            Quantity: config.origins.length,
            Items: config.origins.map((o) => ({
              Id: o.id,
              DomainName: o.domainName,
              OriginPath: o.originPath || "",
              ConnectionAttempts: o.connectionAttempts,
              ConnectionTimeout: o.connectionTimeout,
              OriginAccessControlId: o.originAccessControlId,
              CustomHeaders: o.customHeaders
                ? {
                    Quantity: Object.keys(o.customHeaders).length,
                    Items: Object.entries(o.customHeaders).map(([name, value]) => ({
                      HeaderName: name,
                      HeaderValue: value,
                    })),
                  }
                : { Quantity: 0 },
              S3OriginConfig: o.s3OriginConfig
                ? { OriginAccessIdentity: o.s3OriginConfig.originAccessIdentity }
                : undefined,
              CustomOriginConfig: o.customOriginConfig
                ? {
                    HTTPPort: o.customOriginConfig.httpPort,
                    HTTPSPort: o.customOriginConfig.httpsPort,
                    OriginProtocolPolicy: o.customOriginConfig.originProtocolPolicy,
                    OriginSslProtocols: {
                      Quantity: o.customOriginConfig.originSslProtocols.length,
                      Items: o.customOriginConfig.originSslProtocols as any,
                    },
                    OriginReadTimeout: o.customOriginConfig.originReadTimeout,
                    OriginKeepaliveTimeout: o.customOriginConfig.originKeepaliveTimeout,
                  }
                : undefined,
            })),
          },
          DefaultCacheBehavior: this.convertCacheBehaviorToAWS(config.defaultCacheBehavior),
          HttpVersion: "http2",
          IsIPV6Enabled: true,
          WebACLId: config.webACLId,
          ViewerCertificate: config.viewerCertificate
            ? {
                CloudFrontDefaultCertificate: config.viewerCertificate.cloudFrontDefaultCertificate,
                ACMCertificateArn: config.viewerCertificate.acmCertificateArn,
                SSLSupportMethod: config.viewerCertificate.sslSupportMethod,
                MinimumProtocolVersion: config.viewerCertificate.minimumProtocolVersion,
              }
            : { CloudFrontDefaultCertificate: true },
          Restrictions: config.restrictions
            ? {
                GeoRestriction: {
                  RestrictionType: config.restrictions.restrictionType,
                  Quantity: config.restrictions.locations.length,
                  Items: config.restrictions.locations,
                },
              }
            : {
                GeoRestriction: {
                  RestrictionType: "none",
                  Quantity: 0,
                },
              },
        },
      });

      const response = await this.client.send(command);
      return this.convertDistributionFromAWS(response.Distribution!);
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error creating distribution:", error);
      throw error;
    }
  }

  public async getDistribution(id: string): Promise<Distribution> {
    if (!this.client) {
      const cached = this.distributionCache.get(id);
      if (cached) return cached;
      throw new Error(`Distribution ${id} not found in demo mode`);
    }

    try {
      const command = new GetDistributionCommand({ Id: id });
      const response = await this.client.send(command);
      return this.convertDistributionFromAWS(response.Distribution!);
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error getting distribution:", error);
      throw error;
    }
  }

  public async listDistributions(): Promise<
    Array<{ id: string; domainName: string; status: string; enabled: boolean }>
  > {
    if (!this.client) {
      return Array.from(this.distributionCache.values()).map((d) => ({
        id: d.id,
        domainName: d.domainName,
        status: d.status,
        enabled: d.enabled,
      }));
    }

    try {
      const command = new ListDistributionsCommand({});
      const response = await this.client.send(command);
      return (response.DistributionList?.Items || []).map((d) => ({
        id: d.Id!,
        domainName: d.DomainName!,
        status: d.Status!,
        enabled: d.Enabled!,
      }));
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error listing distributions:", error);
      return [];
    }
  }

  public async deleteDistribution(id: string, ifMatch: string): Promise<void> {
    if (!this.client) {
      this.distributionCache.delete(id);
      return;
    }

    try {
      const command = new DeleteDistributionCommand({
        Id: id,
        IfMatch: ifMatch,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error deleting distribution:", error);
      throw error;
    }
  }

  // ==================== CACHE INVALIDATION ====================

  public async createInvalidation(distributionId: string, paths: string[]): Promise<Invalidation> {
    const callerReference = nanoid(16);

    if (!this.client) {
      return {
        id: `inv-${nanoid(8)}`,
        status: "Completed",
        createTime: new Date(),
        paths,
      };
    }

    try {
      const command = new CreateInvalidationCommand({
        DistributionId: distributionId,
        InvalidationBatch: {
          CallerReference: callerReference,
          Paths: {
            Quantity: paths.length,
            Items: paths,
          },
        },
      });

      const response = await this.client.send(command);
      return {
        id: response.Invalidation?.Id!,
        status: response.Invalidation?.Status!,
        createTime: response.Invalidation?.CreateTime!,
        paths,
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error creating invalidation:", error);
      throw error;
    }
  }

  public async getInvalidation(
    distributionId: string,
    invalidationId: string,
  ): Promise<Invalidation | null> {
    if (!this.client) {
      return null;
    }

    try {
      const command = new GetInvalidationCommand({
        DistributionId: distributionId,
        Id: invalidationId,
      });
      const response = await this.client.send(command);
      return {
        id: response.Invalidation?.Id!,
        status: response.Invalidation?.Status!,
        createTime: response.Invalidation?.CreateTime!,
        paths: response.Invalidation?.InvalidationBatch?.Paths?.Items || [],
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error getting invalidation:", error);
      return null;
    }
  }

  public async listInvalidations(
    distributionId: string,
  ): Promise<Array<{ id: string; status: string; createTime: Date }>> {
    if (!this.client) return [];

    try {
      const command = new ListInvalidationsCommand({
        DistributionId: distributionId,
      });
      const response = await this.client.send(command);
      return (response.InvalidationList?.Items || []).map((i) => ({
        id: i.Id!,
        status: i.Status!,
        createTime: i.CreateTime!,
      }));
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error listing invalidations:", error);
      return [];
    }
  }

  // ==================== ORIGIN ACCESS CONTROL ====================

  public async createOriginAccessControl(
    name: string,
    description?: string,
    signingBehavior: "always" | "never" | "no-override" = "always",
  ): Promise<OriginAccessControl> {
    const fullName = `${this.getTenantPrefix()}-${name}`;

    if (!this.client) {
      return {
        id: `oac-${nanoid(8)}`,
        name: fullName,
        description,
        signingProtocol: "sigv4",
        signingBehavior,
        originAccessControlOriginType: "s3",
      };
    }

    try {
      const command = new CreateOriginAccessControlCommand({
        OriginAccessControlConfig: {
          Name: fullName,
          Description: description,
          SigningProtocol: "sigv4",
          SigningBehavior: signingBehavior,
          OriginAccessControlOriginType: "s3",
        },
      });

      const response = await this.client.send(command);
      const oac = response.OriginAccessControl!;
      return {
        id: oac.Id!,
        name: oac.OriginAccessControlConfig?.Name!,
        description: oac.OriginAccessControlConfig?.Description,
        signingProtocol: oac.OriginAccessControlConfig?.SigningProtocol!,
        signingBehavior: oac.OriginAccessControlConfig?.SigningBehavior!,
        originAccessControlOriginType:
          oac.OriginAccessControlConfig?.OriginAccessControlOriginType!,
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error creating origin access control:", error);
      throw error;
    }
  }

  public async listOriginAccessControls(): Promise<OriginAccessControl[]> {
    if (!this.client) return [];

    try {
      const command = new ListOriginAccessControlsCommand({});
      const response = await this.client.send(command);
      return (response.OriginAccessControlList?.Items || []).map((oac) => ({
        id: oac.Id!,
        name: oac.Name!,
        description: oac.Description,
        signingProtocol: oac.SigningProtocol!,
        signingBehavior: oac.SigningBehavior!,
        originAccessControlOriginType: oac.OriginAccessControlOriginType!,
      }));
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error listing origin access controls:", error);
      return [];
    }
  }

  // ==================== CLOUDFRONT FUNCTIONS ====================

  public async createFunction(
    name: string,
    code: string,
    comment?: string,
    runtime: string = "cloudfront-js-1.0",
  ): Promise<CloudFrontFunction> {
    const fullName = `${this.getTenantPrefix()}-${name}`;

    if (!this.client) {
      const fn: CloudFrontFunction = {
        name: fullName,
        arn: `arn:aws:cloudfront::123456789012:function/${fullName}`,
        status: "UNASSOCIATED",
        stage: "DEVELOPMENT",
        comment,
        runtime,
        code,
        createdTime: new Date(),
        lastModifiedTime: new Date(),
      };
      this.functionCache.set(fullName, fn);
      return fn;
    }

    try {
      const command = new CreateFunctionCommand({
        Name: fullName,
        FunctionConfig: {
          Comment: comment || "",
          Runtime: runtime as any,
        },
        FunctionCode: new TextEncoder().encode(code),
      });

      const response = await this.client.send(command);
      return {
        name: response.FunctionSummary?.Name!,
        arn: response.FunctionSummary?.FunctionMetadata?.FunctionARN,
        status: response.FunctionSummary?.Status!,
        stage: response.FunctionSummary?.FunctionMetadata?.Stage as any,
        comment: response.FunctionSummary?.FunctionConfig?.Comment,
        runtime: response.FunctionSummary?.FunctionConfig?.Runtime!,
        code,
        createdTime: response.FunctionSummary?.FunctionMetadata?.CreatedTime,
        lastModifiedTime: response.FunctionSummary?.FunctionMetadata?.LastModifiedTime,
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error creating function:", error);
      throw error;
    }
  }

  public async publishFunction(name: string, ifMatch: string): Promise<CloudFrontFunction> {
    if (!this.client) {
      const fn = this.functionCache.get(name);
      if (fn) fn.stage = "LIVE";
      return fn!;
    }

    try {
      const command = new PublishFunctionCommand({
        Name: name,
        IfMatch: ifMatch,
      });

      const response = await this.client.send(command);
      return {
        name: response.FunctionSummary?.Name!,
        arn: response.FunctionSummary?.FunctionMetadata?.FunctionARN,
        status: response.FunctionSummary?.Status!,
        stage: response.FunctionSummary?.FunctionMetadata?.Stage as any,
        comment: response.FunctionSummary?.FunctionConfig?.Comment,
        runtime: response.FunctionSummary?.FunctionConfig?.Runtime!,
        code: "",
        createdTime: response.FunctionSummary?.FunctionMetadata?.CreatedTime,
        lastModifiedTime: response.FunctionSummary?.FunctionMetadata?.LastModifiedTime,
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error publishing function:", error);
      throw error;
    }
  }

  public async testFunction(
    name: string,
    stage: "DEVELOPMENT" | "LIVE",
    eventObject: string,
  ): Promise<{
    computeUtilization: string;
    output: string;
    logs: string[];
  }> {
    if (!this.client) {
      return {
        computeUtilization: "10",
        output: JSON.stringify({ status: "200" }),
        logs: ["Function executed successfully"],
      };
    }

    try {
      const command = new TestFunctionCommand({
        Name: name,
        Stage: stage,
        EventObject: new TextEncoder().encode(eventObject),
      });

      const response = await this.client.send(command);
      return {
        computeUtilization: response.TestResult?.ComputeUtilization || "0",
        output: response.TestResult?.FunctionOutput || "",
        logs: response.TestResult?.FunctionExecutionLogs || [],
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error testing function:", error);
      throw error;
    }
  }

  public async listFunctions(): Promise<CloudFrontFunction[]> {
    if (!this.client) {
      return Array.from(this.functionCache.values());
    }

    try {
      const command = new ListFunctionsCommand({});
      const response = await this.client.send(command);
      return (response.FunctionList?.Items || []).map((f) => ({
        name: f.Name!,
        arn: f.FunctionMetadata?.FunctionARN,
        status: f.Status!,
        stage: f.FunctionMetadata?.Stage as any,
        comment: f.FunctionConfig?.Comment,
        runtime: f.FunctionConfig?.Runtime!,
        code: "",
        createdTime: f.FunctionMetadata?.CreatedTime,
        lastModifiedTime: f.FunctionMetadata?.LastModifiedTime,
      }));
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error listing functions:", error);
      return [];
    }
  }

  // ==================== CACHE POLICIES ====================

  public async createCachePolicy(policy: Omit<CachePolicy, "id">): Promise<CachePolicy> {
    const fullName = `${this.getTenantPrefix()}-${policy.name}`;

    if (!this.client) {
      return {
        ...policy,
        id: `policy-${nanoid(8)}`,
        name: fullName,
      };
    }

    try {
      const command = new CreateCachePolicyCommand({
        CachePolicyConfig: {
          Name: fullName,
          Comment: policy.comment,
          DefaultTTL: policy.defaultTTL,
          MaxTTL: policy.maxTTL,
          MinTTL: policy.minTTL,
          ParametersInCacheKeyAndForwardedToOrigin: {
            EnableAcceptEncodingGzip: true,
            EnableAcceptEncodingBrotli: true,
            HeadersConfig: {
              HeaderBehavior: (policy.headersConfig?.headerBehavior as any) || "none",
              Headers: policy.headersConfig?.headers
                ? {
                    Quantity: policy.headersConfig.headers.length,
                    Items: policy.headersConfig.headers,
                  }
                : undefined,
            },
            CookiesConfig: {
              CookieBehavior: (policy.cookiesConfig?.cookieBehavior as any) || "none",
              Cookies: policy.cookiesConfig?.cookies
                ? {
                    Quantity: policy.cookiesConfig.cookies.length,
                    Items: policy.cookiesConfig.cookies,
                  }
                : undefined,
            },
            QueryStringsConfig: {
              QueryStringBehavior:
                (policy.queryStringsConfig?.queryStringBehavior as any) || "none",
              QueryStrings: policy.queryStringsConfig?.queryStrings
                ? {
                    Quantity: policy.queryStringsConfig.queryStrings.length,
                    Items: policy.queryStringsConfig.queryStrings,
                  }
                : undefined,
            },
          },
        },
      });

      const response = await this.client.send(command);
      return {
        id: response.CachePolicy?.Id!,
        name: response.CachePolicy?.CachePolicyConfig?.Name!,
        comment: response.CachePolicy?.CachePolicyConfig?.Comment,
        defaultTTL: response.CachePolicy?.CachePolicyConfig?.DefaultTTL!,
        maxTTL: response.CachePolicy?.CachePolicyConfig?.MaxTTL!,
        minTTL: response.CachePolicy?.CachePolicyConfig?.MinTTL!,
      };
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error creating cache policy:", error);
      throw error;
    }
  }

  public async listCachePolicies(): Promise<Array<{ id: string; name: string }>> {
    if (!this.client) return [];

    try {
      const command = new ListCachePoliciesCommand({});
      const response = await this.client.send(command);
      return (response.CachePolicyList?.Items || []).map((p) => ({
        id: p.CachePolicy?.Id!,
        name: p.CachePolicy?.CachePolicyConfig?.Name!,
      }));
    } catch (error) {
      logger.error("[AWSCloudFrontService] Error listing cache policies:", error);
      return [];
    }
  }

  // ==================== COMPLIANCE HELPERS ====================

  public async createComplianceDistribution(
    originDomain: string,
    aliases?: string[],
    certificateArn?: string,
  ): Promise<Distribution> {
    const origins: Origin[] = [
      {
        id: "halogate-origin",
        domainName: originDomain,
        customOriginConfig: {
          httpPort: 80,
          httpsPort: 443,
          originProtocolPolicy: "https-only",
          originSslProtocols: ["TLSv1.2"],
          originReadTimeout: 30,
          originKeepaliveTimeout: 5,
        },
      },
    ];

    const defaultCacheBehavior: CacheBehavior = {
      targetOriginId: "halogate-origin",
      viewerProtocolPolicy: "redirect-to-https",
      allowedMethods: ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"],
      cachedMethods: ["GET", "HEAD"],
      compress: true,
      ttl: {
        defaultTTL: 86400,
        maxTTL: 31536000,
        minTTL: 0,
      },
    };

    return this.createDistribution({
      comment: `Halogate compliance platform - ${this.getTenantPrefix()}`,
      origins,
      defaultCacheBehavior,
      aliases,
      priceClass: "PriceClass_100",
      enabled: true,
      viewerCertificate: certificateArn
        ? {
            acmCertificateArn: certificateArn,
            sslSupportMethod: "sni-only",
            minimumProtocolVersion: "TLSv1.2_2021",
          }
        : { cloudFrontDefaultCertificate: true },
      restrictions: { restrictionType: "none", locations: [] },
    });
  }

  public async invalidateComplianceCache(distributionId: string): Promise<Invalidation> {
    return this.createInvalidation(distributionId, ["/*"]);
  }

  public async createSecurityHeadersFunction(): Promise<CloudFrontFunction> {
    const code = `
function handler(event) {
  var response = event.response;
  var headers = response.headers;
  
  headers['strict-transport-security'] = { value: 'max-age=31536000; includeSubDomains; preload' };
  headers['x-content-type-options'] = { value: 'nosniff' };
  headers['x-frame-options'] = { value: 'DENY' };
  headers['x-xss-protection'] = { value: '1; mode=block' };
  headers['referrer-policy'] = { value: 'strict-origin-when-cross-origin' };
  headers['content-security-policy'] = { value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';" };
  headers['permissions-policy'] = { value: 'geolocation=(), microphone=(), camera=()' };
  
  return response;
}`;

    return this.createFunction("security-headers", code, "Add security headers for compliance");
  }

  // ==================== HELPER METHODS ====================

  private convertCacheBehaviorToAWS(behavior: CacheBehavior): any {
    return {
      TargetOriginId: behavior.targetOriginId,
      ViewerProtocolPolicy: behavior.viewerProtocolPolicy,
      AllowedMethods: {
        Quantity: behavior.allowedMethods.length,
        Items: behavior.allowedMethods,
        CachedMethods: {
          Quantity: behavior.cachedMethods.length,
          Items: behavior.cachedMethods,
        },
      },
      Compress: behavior.compress,
      CachePolicyId: behavior.cachePolicyId || "658327ea-f89d-4fab-a63d-7e88639e58f6", // CachingOptimized
      OriginRequestPolicyId: behavior.originRequestPolicyId,
      ResponseHeadersPolicyId: behavior.responseHeadersPolicyId,
      FunctionAssociations: behavior.functionAssociations
        ? {
            Quantity: behavior.functionAssociations.length,
            Items: behavior.functionAssociations.map((f) => ({
              EventType: f.eventType,
              FunctionARN: f.functionArn,
            })),
          }
        : { Quantity: 0 },
    };
  }

  private convertDistributionFromAWS(dist: any): Distribution {
    return {
      id: dist.Id,
      arn: dist.ARN,
      domainName: dist.DomainName,
      status: dist.Status,
      enabled: dist.DistributionConfig?.Enabled || false,
      comment: dist.DistributionConfig?.Comment,
      priceClass: dist.DistributionConfig?.PriceClass || "PriceClass_All",
      aliases: dist.DistributionConfig?.Aliases?.Items || [],
      origins: (dist.DistributionConfig?.Origins?.Items || []).map((o: any) => ({
        id: o.Id,
        domainName: o.DomainName,
        originPath: o.OriginPath,
      })),
      defaultCacheBehavior: {
        targetOriginId: dist.DistributionConfig?.DefaultCacheBehavior?.TargetOriginId,
        viewerProtocolPolicy: dist.DistributionConfig?.DefaultCacheBehavior?.ViewerProtocolPolicy,
        allowedMethods: dist.DistributionConfig?.DefaultCacheBehavior?.AllowedMethods?.Items || [],
        cachedMethods:
          dist.DistributionConfig?.DefaultCacheBehavior?.AllowedMethods?.CachedMethods?.Items || [],
        compress: dist.DistributionConfig?.DefaultCacheBehavior?.Compress || false,
      },
      cacheBehaviors: [],
      customErrorResponses: [],
      httpVersion: dist.DistributionConfig?.HttpVersion || "http2",
      isIPV6Enabled: dist.DistributionConfig?.IsIPV6Enabled || false,
      webACLId: dist.DistributionConfig?.WebACLId,
      lastModifiedTime: dist.LastModifiedTime || new Date(),
    };
  }
}

export const awsCloudFrontService = AWSCloudFrontService.getInstance();
export default awsCloudFrontService;
