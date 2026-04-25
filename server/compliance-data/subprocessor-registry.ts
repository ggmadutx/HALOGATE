/**
 * Sub-Processor Registry for Halogate
 *
 * Public registry of data sub-processors as required by GDPR Article 28(2)
 * and referenced in Data Processing Agreements.
 *
 * Available at: https://halogate.io/legal/subprocessors
 * Last Updated: 2026-01-26
 *
 * AUTHENTICITY NOTE: This registry lists ONLY actual sub-processors currently
 * in use by Halogate. We do not fabricate or embellish our vendor relationships.
 *
 * DATE NOTE: All "2025-01-01" dates represent platform launch baseline.
 * As a pre-launch platform, these are the sub-processors integrated from
 * the initial development phase. Customer notification processes will begin
 * when we have active customers.
 */

export interface SubProcessor {
  id: string;
  name: string;
  description: string;
  category: "infrastructure" | "analytics" | "payment" | "ai" | "security" | "communications";
  location: string;
  dataProcessed: string[];
  safeguards: string[];
  addedDate: string;
  effectiveDate: string;
  dpaLink?: string;
  privacyPolicyLink: string;
  certifications: string[];
}

export const subProcessors: SubProcessor[] = [
  {
    id: "replit",
    name: "Replit, Inc.",
    description:
      "Cloud development and hosting platform providing application infrastructure, compute resources, and managed PostgreSQL database (via Neon)",
    category: "infrastructure",
    location: "United States",
    dataProcessed: [
      "All customer data stored on the platform",
      "Application code and configuration",
      "PostgreSQL database contents",
      "User session data",
    ],
    safeguards: [
      "Data encrypted in transit using TLS 1.2+",
      "Database encryption at rest",
      "Isolated development and production environments",
      "SOC 2 Type II certified",
      "Automated security patching",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://replit.com/site/privacy",
    privacyPolicyLink: "https://replit.com/site/privacy",
    certifications: ["SOC 2 Type II"],
  },
  {
    id: "openai",
    name: "OpenAI, L.L.C.",
    description:
      "AI-powered features including document analysis, policy generation assistance, and natural language compliance queries",
    category: "ai",
    location: "United States",
    dataProcessed: [
      "User queries for AI assistance features",
      "Document content submitted for analysis",
      "Policy draft generation requests",
    ],
    safeguards: [
      "Zero Data Retention (ZDR) API configuration",
      "Data not used for model training",
      "Data encrypted in transit (TLS 1.2+)",
      "GDPR-compliant Data Processing Agreement",
      "Personal data filtered before AI processing where possible",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://openai.com/policies/data-processing-addendum",
    privacyPolicyLink: "https://openai.com/policies/privacy-policy",
    certifications: ["SOC 2 Type II"],
  },
  {
    id: "anthropic",
    name: "Anthropic PBC",
    description:
      "AI-powered compliance assistance using Claude models for document analysis and policy recommendations",
    category: "ai",
    location: "United States",
    dataProcessed: [
      "User queries for AI assistance features",
      "Document content submitted for analysis",
      "Compliance question and answer interactions",
    ],
    safeguards: [
      "Data not used for model training without consent",
      "Data encrypted in transit (TLS 1.2+)",
      "Constitutional AI safety measures",
      "Enterprise-grade API security",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://www.anthropic.com/legal/commercial-terms",
    privacyPolicyLink: "https://www.anthropic.com/privacy",
    certifications: ["SOC 2 Type II"],
  },
  {
    id: "aws-ses",
    name: "Amazon Web Services (AWS SES)",
    description:
      "Transactional email delivery for notifications, alerts, and system communications via Amazon Simple Email Service",
    category: "communications",
    location: "United States (with regional options)",
    dataProcessed: [
      "Email addresses of recipients",
      "Email content (notifications, alerts)",
      "Delivery status and metadata",
    ],
    safeguards: [
      "Data encrypted in transit (TLS 1.2+)",
      "SOC 2 Type II certified",
      "ISO 27001 certified",
      "GDPR-compliant processing",
      "Configurable data retention policies",
    ],
    addedDate: "2026-01-26",
    effectiveDate: "2026-01-26",
    dpaLink: "https://aws.amazon.com/compliance/data-processing-addendum/",
    privacyPolicyLink: "https://aws.amazon.com/privacy/",
    certifications: ["SOC 2 Type II", "ISO 27001", "ISO 27017", "ISO 27018"],
  },
  {
    id: "sentry",
    name: "Sentry (Functional Software, Inc.)",
    description: "Application error monitoring and performance tracking for platform reliability",
    category: "analytics",
    location: "United States",
    dataProcessed: [
      "Application error logs and stack traces",
      "Performance metrics",
      "User session context (anonymized where possible)",
      "Browser and device metadata",
    ],
    safeguards: [
      "Personal data scrubbing enabled",
      "Data encrypted in transit (TLS 1.2+) and at rest",
      "SOC 2 Type II certified",
      "Configurable data retention policies",
      "GDPR-compliant Data Processing Agreement",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://sentry.io/legal/dpa/",
    privacyPolicyLink: "https://sentry.io/privacy/",
    certifications: ["SOC 2 Type II", "ISO 27001"],
  },
  {
    id: "aws-kms",
    name: "Amazon Web Services (AWS KMS)",
    description:
      "Key Management Service for customer-managed encryption keys and crypto-shredding capabilities",
    category: "security",
    location: "United States (configurable by customer region preference)",
    dataProcessed: [
      "Encryption key metadata",
      "Key usage audit logs",
      "No customer data content - only key operations",
    ],
    safeguards: [
      "FIPS 140-2 validated hardware security modules",
      "Customer-controlled key policies",
      "Automatic key rotation available",
      "ISO 27001, SOC 2 Type II certified",
      "GDPR-compliant data processing terms",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://aws.amazon.com/service-terms/",
    privacyPolicyLink: "https://aws.amazon.com/privacy/",
    certifications: ["ISO 27001", "SOC 2 Type II", "FIPS 140-2", "FedRAMP"],
  },
  {
    id: "redis",
    name: "Redis (Managed Service via Replit)",
    description:
      "In-memory caching and session storage for application performance, provided through Replit's managed infrastructure",
    category: "infrastructure",
    location: "United States",
    dataProcessed: [
      "Session tokens and temporary cache data",
      "Rate limiting counters",
      "Temporary application state",
    ],
    safeguards: [
      "Data encrypted in transit (TLS 1.2+)",
      "Automatic data expiration",
      "Managed by Replit infrastructure security",
      "No persistent storage of personal data",
    ],
    addedDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    dpaLink: "https://replit.com/site/privacy",
    privacyPolicyLink: "https://replit.com/site/privacy",
    certifications: ["Via Replit SOC 2"],
  },
];

/**
 * Get all active sub-processors
 */
export function getActiveSubProcessors(): SubProcessor[] {
  return subProcessors.filter((sp) => new Date(sp.effectiveDate) <= new Date());
}

/**
 * Get sub-processors by category
 */
export function getSubProcessorsByCategory(category: SubProcessor["category"]): SubProcessor[] {
  return subProcessors.filter((sp) => sp.category === category);
}

/**
 * Get sub-processor change history
 */
export interface SubProcessorChange {
  id: string;
  changeType: "added" | "modified" | "removed";
  subProcessorName: string;
  changeDate: string;
  effectiveDate: string;
  description: string;
  notificationSent: boolean;
}

// Change history - all entries marked as "Platform Launch Baseline" since
// Halogate is pre-launch. Customer notifications will begin with first customers.
export const subProcessorChangeHistory: SubProcessorChange[] = [
  {
    id: "change-001",
    changeType: "added",
    subProcessorName: "Replit, Inc.",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - hosting and database",
    notificationSent: false,
  },
  {
    id: "change-002",
    changeType: "added",
    subProcessorName: "OpenAI, L.L.C.",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - AI compliance features",
    notificationSent: false,
  },
  {
    id: "change-003",
    changeType: "added",
    subProcessorName: "Anthropic PBC",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - AI compliance assistance",
    notificationSent: false,
  },
  {
    id: "change-004",
    changeType: "removed",
    subProcessorName: "Resend, Inc.",
    changeDate: "2026-01-26",
    effectiveDate: "2026-01-26",
    description: "Email delivery migrated to AWS SES - Resend integration discontinued",
    notificationSent: false,
  },
  {
    id: "change-008",
    changeType: "added",
    subProcessorName: "Amazon Web Services (AWS SES)",
    changeDate: "2026-01-26",
    effectiveDate: "2026-01-26",
    description: "Email delivery consolidated to AWS SES for infrastructure consistency",
    notificationSent: false,
  },
  {
    id: "change-005",
    changeType: "added",
    subProcessorName: "Sentry (Functional Software, Inc.)",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - error monitoring",
    notificationSent: false,
  },
  {
    id: "change-006",
    changeType: "added",
    subProcessorName: "Amazon Web Services (AWS KMS)",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - key management",
    notificationSent: false,
  },
  {
    id: "change-007",
    changeType: "added",
    subProcessorName: "Redis (Managed via Replit)",
    changeDate: "2025-01-01",
    effectiveDate: "2025-01-01",
    description: "Platform launch baseline - caching",
    notificationSent: false,
  },
];

/**
 * Notice requirements for sub-processor changes
 */
export const SUBPROCESSOR_NOTICE_REQUIREMENTS = {
  advanceNoticeDays: 30,
  objectionPeriodDays: 14,
  notificationMethod: "Email to designated data protection contact and dashboard notification",
  objectionProcess:
    "Customers may object by submitting written notice via privacy@halogate.io within 14 days of notification. If objection cannot be resolved, customer may terminate affected services without penalty.",
  documentationRetention: "Notification records retained for 7 years for audit purposes",
};

/**
 * Sub-processor objection handling
 */
export interface SubProcessorObjection {
  id: string;
  customerId: string;
  subProcessorId: string;
  subProcessorName: string;
  objectionDate: string;
  objectionReason: string;
  status: "pending" | "resolved" | "service_terminated";
  resolution?: string;
  resolutionDate?: string;
}

// No objections recorded - platform is pre-launch
export const subProcessorObjections: SubProcessorObjection[] = [];
