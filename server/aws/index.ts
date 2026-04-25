/**
 * AWS Services Index
 * Centralizes all AWS service exports for Halogate platform
 *
 * Services organized by category (22 total):
 * - Security (4): WAF, Macie, GuardDuty, Security Hub
 * - Compliance & Audit (4): Config, Inspector, Audit Manager, Artifact, CloudTrail
 * - AI/ML (1): Bedrock
 * - Encryption (3): KMS, Secrets Manager, Nitro Enclaves
 * - Email & CDN (2): SES, CloudFront
 * - Infrastructure (2): EventBridge (used by job scheduler), Cognito
 * - Identity & Governance (3): IAM Identity Center, Organizations, Control Tower
 *
 * Tier 4 services pruned (Apr 2026): Textract, Comprehend, QuickSight, Athena,
 * Glue, Kinesis, DocumentDB, Clean Rooms, Lambda, Step Functions, SNS, SQS,
 * AppSync, Network Firewall, CloudHSM, PrivateLink, X-Ray. None had call sites.
 *
 * Tier 3 services boot quietly (debug-level init log) — they construct lazily
 * when an AWS account is connected via the AWS portal.
 */

// Security & Compliance Services
import awsMacieService from "./awsMacieService";
import guardDutyService from "./awsGuardDutyService";
import awsSecurityHubService from "./awsSecurityHubService";
import awsConfigService from "./awsConfigService";
import inspectorService from "./awsInspectorService";
import cloudTrailService from "./awsCloudTrailService";
import awsWAFService from "./awsWAFService";

// Compliance & Audit Services
import awsAuditManagerService from "./awsAuditManagerService";
import awsArtifactService from "./awsArtifactService";

// Encryption & Secrets Management
import awsKMSService from "./awsKMSService";
import awsSecretsManagerService from "./awsSecretsManagerService";

// Secure Compute (Nitro Enclaves)
import awsNitroEnclavesService from "./awsNitroEnclavesService";

// Email Delivery
import awsSESService from "./awsSESService";

// CDN & Edge Computing
import awsCloudFrontService from "./awsCloudFrontService";

// Portal Segregation Configuration
import {
  AWS_SERVICES_REGISTRY,
  getCustomerPortalServices,
  getAdminPortalServices,
  getInfrastructureServices,
  getPortalAccessSummary,
  getServicesForFramework,
  getComplianceMatrix,
  isServiceAccessibleByPortal,
  requiresTenantIsolation,
  type PortalAccess,
  type AWSServiceCategory,
  type AWSServiceConfig,
} from "./awsPortalSegregation";

// AI/ML Services
import awsBedrockService from "./awsBedrockService";

// Infrastructure Services
import { awsEventBridgeService } from "./awsEventBridgeService";
import cognitoService from "./awsCognitoService";

// Identity & Access Management Services
import awsIAMIdentityCenterService from "./awsIAMIdentityCenterService";
import awsOrganizationsService from "./awsOrganizationsService";

// Multi-Account Governance Services
import awsControlTowerService from "./awsControlTowerService";

// Tenant Context & Multi-Tenant Isolation
import awsTenantContext, {
  withTenantContext,
  withTenantContextAsync,
  requireTenantContext,
  validateTenantAccess,
  type TenantContext,
  type TenantResourceConfig,
  type TenantIsolationPolicy,
} from "./awsTenantContext";

// Re-export with consistent naming
export {
  // Security & Compliance (6): Macie, GuardDuty, Security Hub, Config, Inspector, CloudTrail, WAF
  awsMacieService,
  guardDutyService as awsGuardDutyService,
  awsSecurityHubService,
  awsConfigService,
  inspectorService as awsInspectorService,
  cloudTrailService as awsCloudTrailService,
  awsWAFService,

  // Compliance & Audit (2): Audit Manager, Artifact
  awsAuditManagerService,
  awsArtifactService,

  // Encryption & Secrets Management (2): KMS, Secrets Manager
  awsKMSService,
  awsSecretsManagerService,

  // Secure Compute (1): Nitro Enclaves for PII processing
  awsNitroEnclavesService,

  // Email Delivery (1): SES
  awsSESService,

  // CDN & Edge Computing (1): CloudFront
  awsCloudFrontService,

  // AI/ML (1): Bedrock
  awsBedrockService,

  // Infrastructure (2): EventBridge (job scheduler), Cognito
  awsEventBridgeService,
  cognitoService as awsCognitoService,

  // Identity & Access Management (1): IAM Identity Center
  awsIAMIdentityCenterService,

  // Organizations & Multi-Account Management (2): Organizations, Control Tower
  awsOrganizationsService,
  awsControlTowerService,

  // Tenant Context & Multi-Tenant Isolation
  awsTenantContext,
  withTenantContext,
  withTenantContextAsync,
  requireTenantContext,
  validateTenantAccess,

  // Portal Segregation (Access Control)
  AWS_SERVICES_REGISTRY,
  getCustomerPortalServices,
  getAdminPortalServices,
  getInfrastructureServices,
  getPortalAccessSummary,
  getServicesForFramework,
  getComplianceMatrix,
  isServiceAccessibleByPortal,
  requiresTenantIsolation,
};

// Export types
export type { TenantContext, TenantResourceConfig, TenantIsolationPolicy };
export type { PortalAccess, AWSServiceCategory, AWSServiceConfig };
export type {
  IdentityStoreConfig,
  IdentityStore,
  IdentityUser,
  IdentityGroup,
  PermissionSet,
  SAMLProviderConfig,
  OIDCProviderConfig,
  AccountAssignment,
  IdentityStoreMetrics,
  IdentityHealthStatus,
  SyncResult,
} from "./awsIAMIdentityCenterService";

// Service status summary
export interface AWSServiceStatus {
  name: string;
  category: "security" | "compliance" | "ai-ml" | "infrastructure" | "networking" | "governance";
  initialized: boolean;
  description: string;
  monthlyCostEstimate: string;
  freeTier?: string;
  portalAccess?: PortalAccess;
}

export async function getAWSServicesStatus(): Promise<AWSServiceStatus[]> {
  return [
    // Security & Compliance
    {
      name: "AWS Macie",
      category: "security",
      initialized: awsMacieService.isInitialized(),
      description: "Automated PII/sensitive data discovery in S3",
      monthlyCostEstimate: "$15-30",
      freeTier: "1GB/month free",
    },
    {
      name: "AWS GuardDuty",
      category: "security",
      initialized: guardDutyService.isInitialized(),
      description: "Intelligent threat detection and monitoring",
      monthlyCostEstimate: "$15-40",
      freeTier: "30-day trial",
    },
    {
      name: "AWS Security Hub",
      category: "security",
      initialized: awsSecurityHubService.isInitialized(),
      description: "Centralized security and compliance dashboard",
      monthlyCostEstimate: "$10-25",
      freeTier: "30-day trial",
    },
    {
      name: "AWS Config",
      category: "security",
      initialized: awsConfigService.isInitialized(),
      description: "Continuous compliance monitoring and resource tracking",
      monthlyCostEstimate: "$3-8",
    },
    {
      name: "AWS Inspector",
      category: "security",
      initialized: inspectorService.isInitialized(),
      description: "Automated vulnerability scanning for containers/Lambda",
      monthlyCostEstimate: "$5-15",
    },
    {
      name: "AWS WAF",
      category: "security",
      initialized: awsWAFService.isInitialized(),
      description: "Web application firewall with managed rules and DDoS protection",
      monthlyCostEstimate: "$5-50",
      freeTier: "Pay per rule/request",
      portalAccess: "admin",
    },

    // Compliance & Audit
    {
      name: "AWS CloudTrail",
      category: "compliance",
      initialized: cloudTrailService.isInitialized(),
      description: "API activity logging for comprehensive audit trails",
      monthlyCostEstimate: "$2-10",
      freeTier: "90 days history free",
      portalAccess: "both",
    },
    {
      name: "AWS Audit Manager",
      category: "compliance",
      initialized: awsAuditManagerService.isInitialized(),
      description: "Automated compliance assessments for SOC 2, ISO 27001",
      monthlyCostEstimate: "$5-25",
      portalAccess: "both",
    },
    {
      name: "AWS Artifact",
      category: "compliance",
      initialized: awsArtifactService.isInitialized(),
      description: "Access to AWS compliance reports (SOC, ISO, PCI, HIPAA)",
      monthlyCostEstimate: "$0 (free)",
      freeTier: "Always free",
      portalAccess: "both",
    },

    // Encryption & Secrets Management
    {
      name: "AWS KMS",
      category: "security",
      initialized: awsKMSService.isInitialized(),
      description: "BYOK encryption with customer master keys and envelope encryption",
      monthlyCostEstimate: "$1-10",
      freeTier: "20K requests/month free",
      portalAccess: "admin",
    },
    {
      name: "AWS Secrets Manager",
      category: "security",
      initialized: awsSecretsManagerService.isInitialized(),
      description: "Centralized secrets management with automatic rotation",
      monthlyCostEstimate: "$0.40/secret/month",
      freeTier: "30-day trial",
      portalAccess: "admin",
    },

    // Secure Compute
    {
      name: "AWS Nitro Enclaves",
      category: "governance",
      initialized: awsNitroEnclavesService.isInitialized(),
      description: "Isolated compute environments for confidential PII processing",
      monthlyCostEstimate: "$10-50",
      portalAccess: "admin",
    },

    // Email Delivery
    {
      name: "AWS SES",
      category: "infrastructure",
      initialized: awsSESService.isInitialized(),
      description: "Production email delivery for compliance notifications",
      monthlyCostEstimate: "$0.10/1K emails",
      freeTier: "3K messages/month free (from EC2)",
    },

    // CDN
    {
      name: "AWS CloudFront",
      category: "networking",
      initialized: awsCloudFrontService.isInitialized(),
      description: "Global CDN with edge computing and security headers",
      monthlyCostEstimate: "$0-50",
      freeTier: "1TB transfer/month free (12 months)",
      portalAccess: "admin",
    },

    // AI/ML
    {
      name: "AWS Bedrock",
      category: "ai-ml",
      initialized: awsBedrockService.isInitialized(),
      description: "Foundation models for AI compliance assistance",
      monthlyCostEstimate: "$15-40",
    },

    // Infrastructure
    {
      name: "AWS EventBridge",
      category: "infrastructure",
      initialized: awsEventBridgeService.isInitialized(),
      description: "Event-driven triggers for cron jobs and automated compliance actions",
      monthlyCostEstimate: "$0.50-1",
      freeTier: "14M events/month forever",
    },
    {
      name: "AWS Cognito",
      category: "infrastructure",
      initialized: cognitoService.isInitialized(),
      description: "User pool management and identity federation",
      monthlyCostEstimate: "$0-5",
      freeTier: "50K MAUs free",
    },

    // Governance
    {
      name: "AWS IAM Identity Center",
      category: "governance",
      initialized: awsIAMIdentityCenterService.isInitialized(),
      description: "SSO and SAML/OIDC identity federation",
      monthlyCostEstimate: "$0-5",
      portalAccess: "admin",
    },
    {
      name: "AWS Organizations",
      category: "governance",
      initialized: awsOrganizationsService.isInitialized(),
      description: "Multi-account governance and policy management",
      monthlyCostEstimate: "$0 (free)",
      freeTier: "Always free",
      portalAccess: "admin",
    },
    {
      name: "AWS Control Tower",
      category: "governance",
      initialized: awsControlTowerService.isInitialized(),
      description: "Multi-account governance with automated guardrails and compliance",
      monthlyCostEstimate: "$100-500",
      portalAccess: "admin",
    },
  ];
}

export const AWS_SERVICE_CATEGORIES = {
  security: {
    name: "Security",
    icon: "Shield",
    color: "blue",
    services: [
      "Macie",
      "GuardDuty",
      "Security Hub",
      "Config",
      "Inspector",
      "WAF",
      "KMS",
      "Secrets Manager",
    ],
    monthlyCostRange: "$54-188",
    serviceCount: 8,
    portalAccess: "admin" as PortalAccess,
  },
  compliance: {
    name: "Compliance & Audit",
    icon: "ClipboardCheck",
    color: "emerald",
    services: ["CloudTrail", "Audit Manager", "Artifact"],
    monthlyCostRange: "$7-35",
    serviceCount: 3,
    portalAccess: "both" as PortalAccess,
  },
  "ai-ml": {
    name: "AI/ML",
    icon: "Brain",
    color: "purple",
    services: ["Bedrock"],
    monthlyCostRange: "$15-40",
    serviceCount: 1,
    portalAccess: "both" as PortalAccess,
  },
  infrastructure: {
    name: "Infrastructure",
    icon: "Server",
    color: "green",
    services: ["EventBridge", "Cognito", "SES"],
    serviceCount: 3,
    monthlyCostRange: "$0.60-6",
    portalAccess: "infrastructure" as PortalAccess,
  },
  networking: {
    name: "Networking & CDN",
    icon: "Network",
    color: "slate",
    services: ["CloudFront"],
    monthlyCostRange: "$0-50",
    serviceCount: 1,
    portalAccess: "admin" as PortalAccess,
  },
  governance: {
    name: "Governance & Multi-Account",
    icon: "Building2",
    color: "indigo",
    services: ["Organizations", "Control Tower", "IAM Identity Center", "Nitro Enclaves"],
    monthlyCostRange: "$100-555",
    serviceCount: 4,
    portalAccess: "admin" as PortalAccess,
  },
};

// Total: 20 actively-used AWS services + S3 (configured separately) = 21
export const TOTAL_AWS_SERVICES = 21;

export const TOTAL_MONTHLY_COST_ESTIMATE = {
  startup: "$80/month (covered 2+ years by AWS Startups $1K credits)",
  growth: "$200/month (covered 4+ years by AWS Startups $1K credits)",
  scale: "$400/month (covered 2+ years by AWS Startups $1K credits)",
  enterprise: "$700+/month (covered by AWS Startups $1M credits tier)",
};
