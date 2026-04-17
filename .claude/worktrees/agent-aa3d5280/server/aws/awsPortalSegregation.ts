/**
 * AWS Portal Segregation Configuration
 * 
 * Defines access control for all AWS services across:
 * - Customer Portal: Tenant-facing features
 * - Admin Portal: Halogate internal operations
 * - Both: Shared infrastructure with tenant isolation
 * 
 * Access Levels:
 * - "customer": Available to customer portal only (tenant-scoped)
 * - "admin": Available to admin portal only (Halogate operations)
 * - "both": Available to both with proper tenant isolation
 * - "infrastructure": Backend-only, no direct portal access
 */

export type PortalAccess = "customer" | "admin" | "both" | "infrastructure";

export type AWSServiceCategory = 
  | "security"
  | "compliance"
  | "data_protection"
  | "compute"
  | "storage"
  | "messaging"
  | "analytics"
  | "ai_ml"
  | "networking"
  | "monitoring"
  | "identity";

export interface AWSServiceConfig {
  serviceId: string;
  serviceName: string;
  category: AWSServiceCategory;
  portalAccess: PortalAccess;
  description: string;
  customerFeatures?: string[];
  adminFeatures?: string[];
  tenantIsolation: boolean;
  requiresCredentials: boolean;
  complianceRelevance: string[];
}

export const AWS_SERVICES_REGISTRY: AWSServiceConfig[] = [
  // ============================================
  // SECURITY SERVICES
  // ============================================
  {
    serviceId: "aws-guardduty",
    serviceName: "AWS GuardDuty",
    category: "security",
    portalAccess: "admin",
    description: "Intelligent threat detection and continuous security monitoring",
    adminFeatures: [
      "View threat findings across all tenants",
      "Configure detection rules",
      "Manage threat intelligence feeds",
      "Security incident correlation"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "NIST CSF", "PCI DSS"]
  },
  {
    serviceId: "aws-security-hub",
    serviceName: "AWS Security Hub",
    category: "security",
    portalAccess: "admin",
    description: "Centralized security and compliance dashboard",
    adminFeatures: [
      "Aggregate security findings",
      "Compliance score tracking",
      "Security standards validation",
      "Cross-account visibility"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "CIS Controls", "PCI DSS"]
  },
  {
    serviceId: "aws-inspector",
    serviceName: "AWS Inspector",
    category: "security",
    portalAccess: "admin",
    description: "Automated vulnerability scanning and assessment",
    adminFeatures: [
      "Infrastructure vulnerability scans",
      "Container image scanning",
      "Network exposure analysis",
      "CVE tracking and remediation"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "PCI DSS", "HIPAA"]
  },
  {
    serviceId: "aws-waf",
    serviceName: "AWS WAF",
    category: "security",
    portalAccess: "infrastructure",
    description: "Web Application Firewall for API and application protection",
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "PCI DSS", "OWASP"]
  },

  // ============================================
  // COMPLIANCE & AUDIT SERVICES
  // ============================================
  {
    serviceId: "aws-config",
    serviceName: "AWS Config",
    category: "compliance",
    portalAccess: "admin",
    description: "Continuous compliance monitoring and resource configuration tracking",
    adminFeatures: [
      "Resource configuration history",
      "Compliance rule evaluation",
      "Configuration drift detection",
      "Multi-account compliance views"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR", "HIPAA"]
  },
  {
    serviceId: "aws-cloudtrail",
    serviceName: "AWS CloudTrail",
    category: "compliance",
    portalAccess: "both",
    description: "API activity logging and audit trail",
    customerFeatures: [
      "View tenant-specific API activity",
      "Download audit logs for external auditors",
      "Compliance evidence export"
    ],
    adminFeatures: [
      "Cross-tenant activity monitoring",
      "Security investigation",
      "Anomaly detection"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR", "HIPAA", "PCI DSS"]
  },
  {
    serviceId: "aws-audit-manager",
    serviceName: "AWS Audit Manager",
    category: "compliance",
    portalAccess: "both",
    description: "Automated audit evidence collection and assessment",
    customerFeatures: [
      "View audit assessments for their organization",
      "Download evidence packages",
      "Track control implementation status",
      "Generate audit-ready reports"
    ],
    adminFeatures: [
      "Create and manage assessment frameworks",
      "Cross-tenant compliance dashboards",
      "Custom control mapping",
      "Bulk evidence collection"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR", "PCI DSS", "HIPAA", "FedRAMP"]
  },
  {
    serviceId: "aws-artifact",
    serviceName: "AWS Artifact",
    category: "compliance",
    portalAccess: "both",
    description: "On-demand access to AWS compliance reports and agreements",
    customerFeatures: [
      "Download AWS SOC reports",
      "Access AWS ISO certifications",
      "View compliance attestations",
      "Evidence for customer audits"
    ],
    adminFeatures: [
      "Manage artifact distribution",
      "Track customer access",
      "Compliance documentation library"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "PCI DSS", "HIPAA", "FedRAMP"]
  },

  // ============================================
  // DATA PROTECTION SERVICES
  // ============================================
  {
    serviceId: "aws-macie",
    serviceName: "AWS Macie",
    category: "data_protection",
    portalAccess: "both",
    description: "Automated PII and sensitive data discovery",
    customerFeatures: [
      "View PII findings for tenant data",
      "Data classification reports",
      "Sensitive data inventory",
      "GDPR/CCPA compliance evidence"
    ],
    adminFeatures: [
      "Configure detection patterns",
      "Cross-tenant data discovery",
      "Bulk classification jobs",
      "Data residency monitoring"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["GDPR", "CCPA", "HIPAA", "SOC 2", "ISO 27701"]
  },
  {
    serviceId: "aws-kms",
    serviceName: "AWS KMS",
    category: "data_protection",
    portalAccess: "both",
    description: "Key management for encryption and crypto-shredding",
    customerFeatures: [
      "BYOK key registration",
      "Key rotation scheduling",
      "Crypto-shredding execution",
      "Encryption status monitoring"
    ],
    adminFeatures: [
      "Master key management",
      "Cross-tenant key policies",
      "Key usage auditing",
      "Emergency key revocation"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["GDPR", "SOC 2", "ISO 27001", "PCI DSS", "HIPAA"]
  },
  {
    serviceId: "aws-secrets-manager",
    serviceName: "AWS Secrets Manager",
    category: "data_protection",
    portalAccess: "infrastructure",
    description: "Centralized secrets and credentials management",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "PCI DSS"]
  },
  {
    serviceId: "aws-nitro-enclaves",
    serviceName: "AWS Nitro Enclaves",
    category: "compute",
    portalAccess: "both",
    description: "Secure isolated compute environments for PII processing with cryptographic attestation",
    customerFeatures: [
      "Secure PII tokenization",
      "Attestation-verified processing",
      "Crypto-shredding support",
      "Privacy-preserving data operations"
    ],
    adminFeatures: [
      "Enclave lifecycle management",
      "Attestation policy configuration",
      "Cross-tenant enclave monitoring",
      "Secure key derivation management"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["GDPR", "CCPA", "HIPAA", "SOC 2", "PCI DSS", "MiCA"]
  },

  // ============================================
  // AI/ML SERVICES
  // ============================================
  {
    serviceId: "aws-bedrock",
    serviceName: "AWS Bedrock",
    category: "ai_ml",
    portalAccess: "both",
    description: "Generative AI for compliance document drafting",
    customerFeatures: [
      "AI-assisted policy generation",
      "Compliance gap analysis",
      "Document summarization",
      "Control recommendations"
    ],
    adminFeatures: [
      "Model configuration",
      "Usage monitoring",
      "Cost allocation",
      "Prompt template management"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["AI Governance", "GDPR Art. 22", "EU AI Act"]
  },
  {
    serviceId: "aws-comprehend",
    serviceName: "AWS Comprehend",
    category: "ai_ml",
    portalAccess: "both",
    description: "NLP for PII detection and policy analysis",
    customerFeatures: [
      "Document PII scanning",
      "Sentiment analysis for reviews",
      "Entity extraction"
    ],
    adminFeatures: [
      "Custom entity recognition",
      "Batch processing jobs",
      "Model training"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["GDPR", "CCPA", "HIPAA"]
  },
  {
    serviceId: "aws-textract",
    serviceName: "AWS Textract",
    category: "ai_ml",
    portalAccess: "customer",
    description: "Document OCR for compliance document extraction",
    customerFeatures: [
      "Scan and digitize compliance documents",
      "Extract data from forms",
      "Table extraction from policies"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["Document Management", "Records Retention"]
  },

  // ============================================
  // STORAGE SERVICES
  // ============================================
  {
    serviceId: "aws-s3",
    serviceName: "AWS S3",
    category: "storage",
    portalAccess: "both",
    description: "Secure document and evidence storage",
    customerFeatures: [
      "Upload compliance documents",
      "Evidence artifact storage",
      "Policy document management",
      "Audit report storage"
    ],
    adminFeatures: [
      "Bucket lifecycle management",
      "Cross-region replication",
      "Storage analytics",
      "Data residency enforcement"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR", "HIPAA"]
  },

  // ============================================
  // COMPUTE SERVICES
  // ============================================
  {
    serviceId: "aws-lambda",
    serviceName: "AWS Lambda",
    category: "compute",
    portalAccess: "infrastructure",
    description: "Serverless compute for automation workflows",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },
  {
    serviceId: "aws-step-functions",
    serviceName: "AWS Step Functions",
    category: "compute",
    portalAccess: "admin",
    description: "Workflow orchestration for compliance processes",
    adminFeatures: [
      "DSAR workflow automation",
      "Breach notification workflows",
      "Audit preparation workflows",
      "Evidence collection pipelines"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR"]
  },

  // ============================================
  // MESSAGING SERVICES
  // ============================================
  {
    serviceId: "aws-eventbridge",
    serviceName: "AWS EventBridge",
    category: "messaging",
    portalAccess: "infrastructure",
    description: "Event-driven job scheduling and automation triggers",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },
  {
    serviceId: "aws-sns",
    serviceName: "AWS SNS",
    category: "messaging",
    portalAccess: "both",
    description: "Push notifications and alerts",
    customerFeatures: [
      "Compliance deadline reminders",
      "Breach notification alerts",
      "DSAR status updates"
    ],
    adminFeatures: [
      "System-wide announcements",
      "Incident escalation",
      "Cross-tenant notifications"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },
  {
    serviceId: "aws-sqs",
    serviceName: "AWS SQS",
    category: "messaging",
    portalAccess: "infrastructure",
    description: "Message queuing for async processing",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  },
  {
    serviceId: "aws-ses",
    serviceName: "AWS SES",
    category: "messaging",
    portalAccess: "both",
    description: "Email delivery for notifications and reports",
    customerFeatures: [
      "Compliance report delivery",
      "DSAR status emails",
      "Breach notifications"
    ],
    adminFeatures: [
      "Email template management",
      "Delivery analytics",
      "Bounce handling"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "GDPR"]
  },

  // ============================================
  // NETWORKING SERVICES
  // ============================================
  {
    serviceId: "aws-privatelink",
    serviceName: "AWS PrivateLink",
    category: "networking",
    portalAccess: "admin",
    description: "Private connectivity for enterprise network isolation",
    adminFeatures: [
      "Configure private endpoints for enterprise customers",
      "VPC endpoint management",
      "Network traffic isolation",
      "Private API access for regulated industries"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "HIPAA", "PCI DSS", "FedRAMP"]
  },
  {
    serviceId: "aws-cloudfront",
    serviceName: "AWS CloudFront",
    category: "networking",
    portalAccess: "infrastructure",
    description: "CDN for content delivery",
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  },

  // ============================================
  // ANALYTICS SERVICES
  // ============================================
  {
    serviceId: "aws-athena",
    serviceName: "AWS Athena",
    category: "analytics",
    portalAccess: "admin",
    description: "SQL analytics for compliance data",
    adminFeatures: [
      "Cross-tenant compliance reporting",
      "Audit log analysis",
      "Custom compliance dashboards"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },
  {
    serviceId: "aws-quicksight",
    serviceName: "AWS QuickSight",
    category: "analytics",
    portalAccess: "both",
    description: "Business intelligence and compliance dashboards",
    customerFeatures: [
      "Compliance score trends",
      "Control implementation progress",
      "Risk assessment visualizations"
    ],
    adminFeatures: [
      "Multi-tenant analytics",
      "Executive dashboards",
      "Custom report builder"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },
  {
    serviceId: "aws-glue",
    serviceName: "AWS Glue",
    category: "analytics",
    portalAccess: "infrastructure",
    description: "ETL for compliance data integration",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  },
  {
    serviceId: "aws-kinesis",
    serviceName: "AWS Kinesis",
    category: "analytics",
    portalAccess: "infrastructure",
    description: "Real-time data streaming for compliance events",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  },

  // ============================================
  // MONITORING SERVICES
  // ============================================
  {
    serviceId: "aws-xray",
    serviceName: "AWS X-Ray",
    category: "monitoring",
    portalAccess: "admin",
    description: "Distributed tracing and performance monitoring",
    adminFeatures: [
      "Request tracing",
      "Performance bottleneck identification",
      "Error analysis"
    ],
    tenantIsolation: false,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  },

  // ============================================
  // IDENTITY SERVICES
  // ============================================
  {
    serviceId: "aws-cognito",
    serviceName: "AWS Cognito",
    category: "identity",
    portalAccess: "both",
    description: "User authentication and identity management",
    customerFeatures: [
      "SSO integration",
      "MFA configuration",
      "User directory access"
    ],
    adminFeatures: [
      "Identity pool management",
      "Federation configuration",
      "User provisioning"
    ],
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001", "GDPR"]
  },

  // ============================================
  // DATABASE SERVICES
  // ============================================
  {
    serviceId: "aws-documentdb",
    serviceName: "AWS DocumentDB",
    category: "storage",
    portalAccess: "infrastructure",
    description: "Document database for unstructured compliance data",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2", "ISO 27001"]
  },

  // ============================================
  // INTEGRATION SERVICES
  // ============================================
  {
    serviceId: "aws-appsync",
    serviceName: "AWS AppSync",
    category: "compute",
    portalAccess: "infrastructure",
    description: "GraphQL API for real-time data synchronization",
    tenantIsolation: true,
    requiresCredentials: true,
    complianceRelevance: ["SOC 2"]
  }
];

// ============================================
// ACCESS CONTROL HELPERS
// ============================================

export function getServicesForPortal(portal: "customer" | "admin"): AWSServiceConfig[] {
  return AWS_SERVICES_REGISTRY.filter(service => 
    service.portalAccess === portal || service.portalAccess === "both"
  );
}

export function getCustomerPortalServices(): AWSServiceConfig[] {
  return getServicesForPortal("customer");
}

export function getAdminPortalServices(): AWSServiceConfig[] {
  return getServicesForPortal("admin");
}

export function getInfrastructureServices(): AWSServiceConfig[] {
  return AWS_SERVICES_REGISTRY.filter(service => service.portalAccess === "infrastructure");
}

export function getServicesByCategory(category: AWSServiceCategory): AWSServiceConfig[] {
  return AWS_SERVICES_REGISTRY.filter(service => service.category === category);
}

export function getServiceById(serviceId: string): AWSServiceConfig | undefined {
  return AWS_SERVICES_REGISTRY.find(service => service.serviceId === serviceId);
}

export function isServiceAccessibleByPortal(serviceId: string, portal: "customer" | "admin"): boolean {
  const service = getServiceById(serviceId);
  if (!service) return false;
  return service.portalAccess === portal || service.portalAccess === "both";
}

export function requiresTenantIsolation(serviceId: string): boolean {
  const service = getServiceById(serviceId);
  return service?.tenantIsolation ?? true;
}

// ============================================
// PORTAL ACCESS SUMMARY
// ============================================

export function getPortalAccessSummary() {
  const customerOnly = AWS_SERVICES_REGISTRY.filter(s => s.portalAccess === "customer");
  const adminOnly = AWS_SERVICES_REGISTRY.filter(s => s.portalAccess === "admin");
  const both = AWS_SERVICES_REGISTRY.filter(s => s.portalAccess === "both");
  const infrastructure = AWS_SERVICES_REGISTRY.filter(s => s.portalAccess === "infrastructure");
  
  return {
    totalServices: AWS_SERVICES_REGISTRY.length,
    customerPortal: {
      exclusive: customerOnly.map(s => s.serviceName),
      shared: both.map(s => s.serviceName),
      total: customerOnly.length + both.length
    },
    adminPortal: {
      exclusive: adminOnly.map(s => s.serviceName),
      shared: both.map(s => s.serviceName),
      total: adminOnly.length + both.length
    },
    infrastructureOnly: infrastructure.map(s => s.serviceName),
    byCategory: {
      security: getServicesByCategory("security").length,
      compliance: getServicesByCategory("compliance").length,
      data_protection: getServicesByCategory("data_protection").length,
      ai_ml: getServicesByCategory("ai_ml").length,
      storage: getServicesByCategory("storage").length,
      compute: getServicesByCategory("compute").length,
      messaging: getServicesByCategory("messaging").length,
      analytics: getServicesByCategory("analytics").length,
      networking: getServicesByCategory("networking").length,
      monitoring: getServicesByCategory("monitoring").length,
      identity: getServicesByCategory("identity").length
    }
  };
}

// ============================================
// COMPLIANCE RELEVANCE HELPERS
// ============================================

export function getServicesForFramework(framework: string): AWSServiceConfig[] {
  return AWS_SERVICES_REGISTRY.filter(service => 
    service.complianceRelevance.some(f => 
      f.toLowerCase().includes(framework.toLowerCase())
    )
  );
}

export function getComplianceMatrix(): Record<string, string[]> {
  const matrix: Record<string, string[]> = {};
  
  AWS_SERVICES_REGISTRY.forEach(service => {
    service.complianceRelevance.forEach(framework => {
      if (!matrix[framework]) {
        matrix[framework] = [];
      }
      matrix[framework].push(service.serviceName);
    });
  });
  
  return matrix;
}
