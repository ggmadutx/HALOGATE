/**
 * Centralized Validated Metrics - Single Source of Truth
 *
 * This file contains all verified platform metrics that are used across
 * marketing materials, documentation, and the platform UI.
 *
 * IMPORTANT: All values here have been verified and should be updated
 * when capabilities change. Marketing claims must reference these values.
 *
 * Last Verified: December 31, 2025
 */

export const PLATFORM_METRICS = {
  // Core Feature Counts
  features: {
    total: 108,
    description: "Total production-ready features across all domains",
    verified: "2025-12-31",
  },

  // Controls Library
  controls: {
    base: 1278,
    automationGapResolution: 40,
    total: 1318,
    description:
      "Total unique controls across SOC 2, ISO 27001, GDPR, HIPAA, MiCA, DORA, and blockchain frameworks",
    verified: "2025-12-31",
  },

  // Automation Engine
  connectors: {
    total: 54,
    tierGated: true,
    description: "Pre-built automation connectors with tier-based access",
    verified: "2025-12-31",
  },

  // Template Library
  templates: {
    total: 245,
    categories: ["policies", "procedures", "assessments", "reports", "contracts"],
    verified: "2025-12-31",
  },

  // Workflow Builder
  workflows: {
    prebuilt: 30,
    description: "Pre-built workflow templates for common compliance scenarios",
    verified: "2025-12-31",
  },

  // API Coverage
  api: {
    totalRoutes: 251,
    totalEndpoints: 583,
    domains: 6,
    description: "Production API routes across all service domains",
    verified: "2025-12-31",
  },

  // Regulatory Frameworks
  frameworks: {
    total: 26,
    primary: ["SOC 2 Type II", "ISO 27001", "ISO 27701", "GDPR", "CCPA", "HIPAA"],
    blockchain: ["MiCA", "DORA", "VASP Licensing", "Travel Rule", "Howey Test"],
    verified: "2025-12-31",
  },

  // RCSA Controls
  rcsa: {
    templates: 435,
    description: "Structured risk and control self-assessment templates",
    verified: "2025-12-31",
  },

  // Continuous Monitoring
  continuousMonitoring: {
    validators: 13,
    description: "Automated compliance validators for continuous monitoring",
    verified: "2025-12-31",
  },
} as const;

export const SUPPORT_POLICY = {
  teamSize: 3,
  supportModel: "reseller-first",
  escalationHandling: "Halogate team handles escalations only",
  responseTimelines: "prioritized by impact, within business hours",
  noSLACommitments: true,
  description: "Support prioritized by impact, no specific hour-based SLAs",
  verified: "2025-12-31",
} as const;

export const CERTIFICATION_CLAIMS = {
  soc2: "architected to meet",
  iso27001: "architected to meet",
  iso27701: "designed to meet",
  gdpr: "designed for compliance",
  hipaa: "designed for compliance",
  disclaimer:
    "Platform is architected to meet framework requirements - does not claim actual certification unless verified",
  verified: "2025-12-31",
} as const;

export const COMPETITIVE_CLAIMS = {
  pricing: "accessible pricing",
  pricingNote:
    "Use 'significantly lower cost' or 'accessible pricing' instead of specific percentages",
  uniqueness: "Avoid 'only platform' or 'first' claims unless verifiable",
  automation: "Use 'high automation' instead of specific percentages",
  verified: "2025-12-31",
} as const;

export type PlatformMetrics = typeof PLATFORM_METRICS;
export type SupportPolicy = typeof SUPPORT_POLICY;
export type CertificationClaims = typeof CERTIFICATION_CLAIMS;
export type CompetitiveClaims = typeof COMPETITIVE_CLAIMS;
