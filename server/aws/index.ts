/**
 * AWS Services Index
 * Centralizes all AWS service exports for Halogate platform
 * 
 * Services organized by category (40 total):
 * - Security (10): WAF, Macie, GuardDuty, Security Hub, Config, Inspector, KMS, Secrets Manager, Network Firewall, CloudHSM
 * - Compliance & Audit (3): Audit Manager, Artifact, CloudTrail
 * - AI/ML (3): Bedrock, Textract, Comprehend
 * - Analytics & BI (5): QuickSight, Athena, Glue, X-Ray, Clean Rooms
 * - Infrastructure (9): Lambda, Step Functions, EventBridge, SNS, SQS, AppSync, DocumentDB, Cognito, SES
 * - Networking & CDN (2): PrivateLink, CloudFront
 * - Identity & Governance (4): IAM Identity Center, Organizations, Control Tower, Nitro Enclaves
 * - Streaming (1): Kinesis
 * - Storage (1): S3 (configured separately)
 * 
 * Portal Segregation:
 * - Customer Portal: Tenant-scoped access to compliance data
 * - Admin Portal: Full access for Halogate operations
 * - Infrastructure: Backend-only, no direct portal access
 * 
 * All services auto-initialize from environment variables:
 * - AWS_ACCESS_KEY_ID
 * - AWS_SECRET_ACCESS_KEY  
 * - AWS_REGION
 * 
 * AWS Startups Program: $1K-$1M credits coverage for 2-5+ years
 */

// Security & Compliance Services
import awsMacieService from './awsMacieService';
import guardDutyService from './awsGuardDutyService';
import awsSecurityHubService from './awsSecurityHubService';
import awsConfigService from './awsConfigService';
import inspectorService from './awsInspectorService';
import xrayService from './awsXRayService';
import cloudTrailService from './awsCloudTrailService';
import awsWAFService from './awsWAFService';

// Compliance & Audit Services
import awsAuditManagerService from './awsAuditManagerService';
import awsArtifactService from './awsArtifactService';

// Encryption & Secrets Management
import awsKMSService from './awsKMSService';
import awsSecretsManagerService from './awsSecretsManagerService';

// Secure Compute (Nitro Enclaves)
import awsNitroEnclavesService from './awsNitroEnclavesService';

// Email Delivery
import awsSESService from './awsSESService';

// CDN & Edge Computing
import awsCloudFrontService from './awsCloudFrontService';

// Networking Services
import awsPrivateLinkService from './awsPrivateLinkService';

// Network Security - Deep Packet Inspection & PII Leak Prevention
import awsNetworkFirewallService from './awsNetworkFirewallService';

// Hardware Security Modules - FIPS 140-2 Level 3
import awsCloudHSMService from './awsCloudHSMService';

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
} from './awsPortalSegregation';

// AI/ML Services
import awsBedrockService from './awsBedrockService';
import textractService from './awsTextractService';
import awsComprehendService from './awsComprehendService';

// Analytics & Reporting Services
import awsQuickSightService from './awsQuickSightService';
import athenaService from './awsAthenaService';

// Privacy-Preserving Analytics & Multi-Tenant Collaboration
import awsCleanRoomsService from './awsCleanRoomsService';

// Infrastructure Services
import awsLambdaService from './awsLambdaService';
import { awsStepFunctionsService } from './awsStepFunctionsService';
import { awsEventBridgeService } from './awsEventBridgeService';
import { awsSNSService } from './awsSNSService';
import { awsSQSService } from './awsSQSService';
import cognitoService from './awsCognitoService';
import appSyncService from './awsAppSyncService';

// Identity & Access Management Services
import awsIAMIdentityCenterService from './awsIAMIdentityCenterService';
import awsOrganizationsService from './awsOrganizationsService';

// Multi-Account Governance Services
import awsControlTowerService from './awsControlTowerService';

// Database Services
import awsDocumentDBService from './awsDocumentDBService';

// Data & ETL Services
import { awsGlueService } from './awsGlueService';

// Streaming Services
import { awsKinesisService } from './awsKinesisService';

// Tenant Context & Multi-Tenant Isolation
import awsTenantContext, { 
  withTenantContext, 
  withTenantContextAsync,
  requireTenantContext,
  validateTenantAccess,
  type TenantContext,
  type TenantResourceConfig,
  type TenantIsolationPolicy
} from './awsTenantContext';

// Re-export with consistent naming
export {
  // Security & Compliance (7): Macie, GuardDuty, Security Hub, Config, Inspector, CloudTrail, WAF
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
  
  // Networking & Security (3): PrivateLink, Network Firewall, CloudHSM
  awsPrivateLinkService,
  awsNetworkFirewallService,
  awsCloudHSMService,
  
  // AI/ML (3): Bedrock, Textract, Comprehend
  awsBedrockService,
  textractService as awsTextractService,
  awsComprehendService,
  
  // Analytics & BI (5): QuickSight, Athena, Glue, X-Ray, Clean Rooms
  awsQuickSightService,
  athenaService as awsAthenaService,
  awsGlueService,
  xrayService as awsXRayService,
  awsCleanRoomsService,
  
  // Infrastructure (8): Lambda, Step Functions, EventBridge, SNS, SQS, Cognito, AppSync, DocumentDB
  awsLambdaService,
  awsStepFunctionsService,
  awsEventBridgeService,
  awsSNSService,
  awsSQSService,
  cognitoService as awsCognitoService,
  appSyncService as awsAppSyncService,
  awsDocumentDBService,
  
  // Identity & Access Management (1): IAM Identity Center
  awsIAMIdentityCenterService,
  
  // Organizations & Multi-Account Management (2): Organizations, Control Tower
  awsOrganizationsService,
  awsControlTowerService,
  
  // Streaming (1): Kinesis
  awsKinesisService,
  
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
} from './awsIAMIdentityCenterService';

// Service status summary
export interface AWSServiceStatus {
  name: string;
  category: 'security' | 'compliance' | 'ai-ml' | 'infrastructure' | 'analytics' | 'networking' | 'streaming';
  initialized: boolean;
  description: string;
  monthlyCostEstimate: string;
  freeTier?: string;
  portalAccess?: PortalAccess;
}

export async function getAWSServicesStatus(): Promise<AWSServiceStatus[]> {
  return [
    // Security & Compliance (8 services)
    {
      name: 'AWS Macie',
      category: 'security',
      initialized: awsMacieService.isInitialized(),
      description: 'Automated PII/sensitive data discovery in S3',
      monthlyCostEstimate: '$15-30',
      freeTier: '1GB/month free'
    },
    {
      name: 'AWS GuardDuty',
      category: 'security',
      initialized: guardDutyService.isInitialized(),
      description: 'Intelligent threat detection and monitoring',
      monthlyCostEstimate: '$15-40',
      freeTier: '30-day trial'
    },
    {
      name: 'AWS Security Hub',
      category: 'security',
      initialized: awsSecurityHubService.isInitialized(),
      description: 'Centralized security and compliance dashboard',
      monthlyCostEstimate: '$10-25',
      freeTier: '30-day trial'
    },
    {
      name: 'AWS Config',
      category: 'security',
      initialized: awsConfigService.isInitialized(),
      description: 'Continuous compliance monitoring and resource tracking',
      monthlyCostEstimate: '$3-8'
    },
    {
      name: 'AWS Inspector',
      category: 'security',
      initialized: inspectorService.isInitialized(),
      description: 'Automated vulnerability scanning for containers/Lambda',
      monthlyCostEstimate: '$5-15'
    },
    {
      name: 'AWS WAF',
      category: 'security',
      initialized: awsWAFService.isInitialized(),
      description: 'Web application firewall with managed rules and DDoS protection',
      monthlyCostEstimate: '$5-50',
      freeTier: 'Pay per rule/request',
      portalAccess: 'admin'
    },
    
    // Compliance & Audit (3 services)
    {
      name: 'AWS CloudTrail',
      category: 'compliance',
      initialized: cloudTrailService.isInitialized(),
      description: 'API activity logging for comprehensive audit trails',
      monthlyCostEstimate: '$2-10',
      freeTier: '90 days history free',
      portalAccess: 'both'
    },
    {
      name: 'AWS Audit Manager',
      category: 'compliance',
      initialized: awsAuditManagerService.isInitialized(),
      description: 'Automated compliance assessments for SOC 2, ISO 27001',
      monthlyCostEstimate: '$5-25',
      portalAccess: 'both'
    },
    {
      name: 'AWS Artifact',
      category: 'compliance',
      initialized: awsArtifactService.isInitialized(),
      description: 'Access to AWS compliance reports (SOC, ISO, PCI, HIPAA)',
      monthlyCostEstimate: '$0 (free)',
      freeTier: 'Always free',
      portalAccess: 'both'
    },
    
    // Encryption & Secrets Management (2 services)
    {
      name: 'AWS KMS',
      category: 'security',
      initialized: awsKMSService.isInitialized(),
      description: 'BYOK encryption with customer master keys and envelope encryption',
      monthlyCostEstimate: '$1-10',
      freeTier: '20K requests/month free',
      portalAccess: 'admin'
    },
    {
      name: 'AWS Secrets Manager',
      category: 'security',
      initialized: awsSecretsManagerService.isInitialized(),
      description: 'Centralized secrets management with automatic rotation',
      monthlyCostEstimate: '$0.40/secret/month',
      freeTier: '30-day trial',
      portalAccess: 'admin'
    },
    
    // Email Delivery (1 service)
    {
      name: 'AWS SES',
      category: 'infrastructure',
      initialized: awsSESService.isInitialized(),
      description: 'Production email delivery for compliance notifications',
      monthlyCostEstimate: '$0.10/1K emails',
      freeTier: '3K messages/month free (from EC2)',
      portalAccess: 'infrastructure'
    },
    
    // CDN & Edge Computing (1 service)
    {
      name: 'AWS CloudFront',
      category: 'networking',
      initialized: awsCloudFrontService.isInitialized(),
      description: 'Global CDN with edge computing and security headers',
      monthlyCostEstimate: '$0-50',
      freeTier: '1TB transfer/month free (12 months)',
      portalAccess: 'admin'
    },
    
    // Networking (1 service)
    {
      name: 'AWS PrivateLink',
      category: 'networking',
      initialized: awsPrivateLinkService.isInitialized(),
      description: 'VPC endpoint management for enterprise network isolation',
      monthlyCostEstimate: '$10-100',
      portalAccess: 'admin'
    },
    
    // Network Security (1 service)
    {
      name: 'AWS Network Firewall',
      category: 'security',
      initialized: awsNetworkFirewallService.isInitialized(),
      description: 'Deep packet inspection and PII leak prevention with tenant-scoped rules',
      monthlyCostEstimate: '$25-200',
      portalAccess: 'admin'
    },
    
    // Hardware Security Modules (1 service)
    {
      name: 'AWS CloudHSM',
      category: 'security',
      initialized: awsCloudHSMService.isInitialized(),
      description: 'FIPS 140-2 Level 3 validated hardware security modules for key sovereignty',
      monthlyCostEstimate: '$1.60/hour (~$1,150/month)',
      portalAccess: 'admin'
    },
    
    // AI/ML (3 services)
    {
      name: 'AWS Bedrock',
      category: 'ai-ml',
      initialized: awsBedrockService.isInitialized(),
      description: 'Foundation models for AI compliance assistance',
      monthlyCostEstimate: '$15-40'
    },
    {
      name: 'AWS Textract',
      category: 'ai-ml',
      initialized: textractService.isInitialized(),
      description: 'OCR and document analysis for compliance documents',
      monthlyCostEstimate: '$1.50-15',
      freeTier: '1,000 pages/month (3 months)'
    },
    {
      name: 'AWS Comprehend',
      category: 'ai-ml',
      initialized: awsComprehendService.isInitialized(),
      description: 'NLP for PII detection and text analysis',
      monthlyCostEstimate: '$5-15',
      freeTier: '50K units/month (12 months)'
    },
    
    // Analytics (4 services)
    {
      name: 'AWS QuickSight',
      category: 'analytics',
      initialized: awsQuickSightService.isInitialized(),
      description: 'Business intelligence dashboards for compliance reporting',
      monthlyCostEstimate: '$10-30',
      freeTier: '1 author/month'
    },
    {
      name: 'AWS Athena',
      category: 'analytics',
      initialized: athenaService.isInitialized(),
      description: 'SQL queries on S3 audit logs for compliance analysis',
      monthlyCostEstimate: '$5-20',
      freeTier: '$5/TB scanned'
    },
    {
      name: 'AWS Glue',
      category: 'analytics',
      initialized: awsGlueService.isInitialized(),
      description: 'ETL service and data catalog for compliance data processing',
      monthlyCostEstimate: '$5-30',
      freeTier: '1M DPU hours/month (12 months)'
    },
    {
      name: 'AWS X-Ray',
      category: 'analytics',
      initialized: xrayService.isInitialized(),
      description: 'Distributed tracing and service performance analysis',
      monthlyCostEstimate: '$5-15',
      freeTier: '100K traces/month'
    },
    {
      name: 'AWS Clean Rooms',
      category: 'analytics',
      initialized: awsCleanRoomsService.isInitialized(),
      description: 'Privacy-preserving multi-tenant analytics with differential privacy',
      monthlyCostEstimate: '$10-50',
      portalAccess: 'both'
    },
    
    // Infrastructure (7 services)
    {
      name: 'AWS Lambda',
      category: 'infrastructure',
      initialized: awsLambdaService.isInitialized(),
      description: 'Serverless compute for background compliance jobs',
      monthlyCostEstimate: '$10-20',
      freeTier: '1M requests/month forever'
    },
    {
      name: 'AWS Step Functions',
      category: 'infrastructure',
      initialized: awsStepFunctionsService.isInitialized(),
      description: 'Visual workflow orchestration for compliance processes',
      monthlyCostEstimate: '$1-3',
      freeTier: '4,000 transitions/month forever'
    },
    {
      name: 'AWS EventBridge',
      category: 'infrastructure',
      initialized: awsEventBridgeService.isInitialized(),
      description: 'Event-driven triggers for automated compliance actions',
      monthlyCostEstimate: '$0.50-1',
      freeTier: '14M events/month forever'
    },
    {
      name: 'AWS SNS',
      category: 'infrastructure',
      initialized: awsSNSService.isInitialized(),
      description: 'Push notifications for compliance alerts',
      monthlyCostEstimate: '$0.50-2',
      freeTier: '1M publishes/month forever'
    },
    {
      name: 'AWS SQS',
      category: 'infrastructure',
      initialized: awsSQSService.isInitialized(),
      description: 'Message queuing for DSAR and workflow automation',
      monthlyCostEstimate: '$0.50-2',
      freeTier: '1M requests/month forever'
    },
    {
      name: 'AWS AppSync',
      category: 'infrastructure',
      initialized: appSyncService.isInitialized(),
      description: 'GraphQL API for real-time compliance dashboards',
      monthlyCostEstimate: '$1-10',
      freeTier: '250K requests/month (12 months)'
    },
    {
      name: 'AWS DocumentDB',
      category: 'infrastructure',
      initialized: awsDocumentDBService.isInitialized(),
      description: 'MongoDB-compatible document database for compliance data',
      monthlyCostEstimate: '$20-100',
      freeTier: '750 hours/month (12 months)'
    },
    {
      name: 'AWS Cognito',
      category: 'infrastructure',
      initialized: cognitoService.isInitialized(),
      description: 'User pool management and identity federation',
      monthlyCostEstimate: '$0-5',
      freeTier: '50K MAUs free'
    },
    
    // Multi-Account Governance (1 service)
    {
      name: 'AWS Control Tower',
      category: 'governance',
      initialized: awsControlTowerService.isInitialized(),
      description: 'Multi-account governance with automated guardrails and compliance',
      monthlyCostEstimate: '$100-500',
      portalAccess: 'admin'
    },
    
    // Streaming (1 service)
    {
      name: 'AWS Kinesis',
      category: 'streaming',
      initialized: awsKinesisService.isInitialized(),
      description: 'Real-time blockchain event streaming and processing',
      monthlyCostEstimate: '$5-20',
      freeTier: 'Pay per shard-hour'
    }
  ];
}

export const AWS_SERVICE_CATEGORIES = {
  security: {
    name: 'Security',
    icon: 'Shield',
    color: 'blue',
    services: ['Macie', 'GuardDuty', 'Security Hub', 'Config', 'Inspector', 'WAF', 'KMS', 'Secrets Manager', 'Network Firewall', 'CloudHSM'],
    monthlyCostRange: '$55-1500',
    serviceCount: 10,
    portalAccess: 'admin' as PortalAccess
  },
  compliance: {
    name: 'Compliance & Audit',
    icon: 'ClipboardCheck',
    color: 'emerald',
    services: ['CloudTrail', 'Audit Manager', 'Artifact'],
    monthlyCostRange: '$7-35',
    serviceCount: 3,
    portalAccess: 'both' as PortalAccess
  },
  'ai-ml': {
    name: 'AI/ML',
    icon: 'Brain',
    color: 'purple',
    services: ['Bedrock', 'Textract', 'Comprehend'],
    monthlyCostRange: '$22-70',
    serviceCount: 3,
    portalAccess: 'both' as PortalAccess
  },
  analytics: {
    name: 'Analytics & BI',
    icon: 'BarChart',
    color: 'cyan',
    services: ['QuickSight', 'Athena', 'Glue', 'X-Ray', 'Clean Rooms'],
    monthlyCostRange: '$35-145',
    serviceCount: 5,
    portalAccess: 'both' as PortalAccess
  },
  infrastructure: {
    name: 'Infrastructure',
    icon: 'Server',
    color: 'green',
    services: ['Lambda', 'Step Functions', 'EventBridge', 'SNS', 'SQS', 'AppSync', 'DocumentDB', 'Cognito', 'SES'],
    serviceCount: 9,
    monthlyCostRange: '$34-145',
    portalAccess: 'infrastructure' as PortalAccess
  },
  networking: {
    name: 'Networking & CDN',
    icon: 'Network',
    color: 'slate',
    services: ['PrivateLink', 'CloudFront'],
    monthlyCostRange: '$10-150',
    serviceCount: 2,
    portalAccess: 'admin' as PortalAccess
  },
  governance: {
    name: 'Governance & Multi-Account',
    icon: 'Building2',
    color: 'indigo',
    services: ['Organizations', 'Control Tower', 'IAM Identity Center', 'Nitro Enclaves'],
    monthlyCostRange: '$100-700',
    serviceCount: 4,
    portalAccess: 'admin' as PortalAccess
  },
  streaming: {
    name: 'Streaming',
    icon: 'Activity',
    color: 'orange',
    services: ['Kinesis'],
    monthlyCostRange: '$5-20',
    serviceCount: 1,
    portalAccess: 'infrastructure' as PortalAccess
  }
};

// Total: 39 AWS services with full SDK integration in TypeScript
// Additional services (S3 configured separately): +1
// Includes 6 new security services: Network Firewall, CloudHSM, IAM Identity Center, Organizations, Control Tower, Clean Rooms
export const TOTAL_AWS_SERVICES = 40;

export const TOTAL_MONTHLY_COST_ESTIMATE = {
  startup: '$100/month (covered 2+ years by AWS Startups $1K credits)',
  growth: '$250/month (covered 4+ years by AWS Startups $1K credits)',
  scale: '$450/month (covered 2+ years by AWS Startups $1K credits)',
  enterprise: '$750+/month (covered by AWS Startups $1M credits tier)'
};
