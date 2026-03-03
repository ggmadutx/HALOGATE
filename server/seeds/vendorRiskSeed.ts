/**
 * Vendor Risk Management Seed Data
 * 
 * Comprehensive seed for third-party vendor risk management in blockchain/crypto context.
 * Creates vendors, risk assessments, and security questionnaires for the customer portal.
 */

import { db } from "../db";
import { eq, or } from "drizzle-orm";
import {
  vendorRegistry,
  vendorAssessments,
  vendorQuestionnaires,
  type InsertVendorRegistryEntry,
  type InsertVendorAssessment,
  type InsertVendorQuestionnaire,
} from "@shared/schema";
import { addDays, subDays, addMonths, subMonths } from "date-fns";
import { nanoid } from "nanoid";
import { logger } from "../logger";

// ============================================
// VENDOR RECORDS - 18 sample vendors for vendorRegistry
// ============================================

const now = new Date();

const sampleVendors: Omit<InsertVendorRegistryEntry, 'id'>[] = [
  // Cloud Providers
  {
    name: "CloudSecure Inc",
    vendorType: "processor",
    category: "cloud_provider",
    riskLevel: "medium",
    riskScore: 45,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East", "US-West", "EU-Frankfurt"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 18),
    contractEndDate: addMonths(now, 18),
    contactName: "Sarah Mitchell",
    contactEmail: "privacy@cloudsecure.example",
    contactPhone: "+1-555-0101",
    website: "https://cloudsecure.example",
    description: "Enterprise cloud infrastructure provider specializing in secure blockchain node hosting and distributed ledger storage. Provides multi-region availability with SOC 2 Type II certification.",
    dataTypesProcessed: ["wallet_addresses", "transaction_data", "api_logs"],
    processingPurposes: ["infrastructure", "data_storage", "backup"],
    dataVolume: "high",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    lastAuditDate: subDays(now, 90),
    lastRiskAssessmentAt: subDays(now, 45),
    nextReviewDate: addDays(now, 320),
    onboardedAt: subMonths(now, 18),
    slaUptimePercentage: "99.95",
  },
  {
    name: "VaultStack Technologies",
    vendorType: "processor",
    category: "cloud_provider",
    riskLevel: "low",
    riskScore: 25,
    status: "approved",
    headquartersCountry: "Germany",
    dataProcessingLocations: ["EU-Frankfurt", "EU-Dublin"],
    transferMechanism: "adequacy",
    contractStartDate: subMonths(now, 24),
    contractEndDate: addMonths(now, 12),
    contactName: "Hans Weber",
    contactEmail: "dpo@vaultstack.example",
    contactPhone: "+49-30-555-0102",
    website: "https://vaultstack.example",
    description: "Secure cloud infrastructure with dedicated hardware security modules (HSM) for cryptographic key management. ISO 27001 and ISO 27701 certified.",
    dataTypesProcessed: ["encryption_keys", "wallet_metadata"],
    processingPurposes: ["key_management", "secure_storage"],
    dataVolume: "medium",
    certifications: ["ISO 27001", "ISO 27701", "SOC 2 Type II"],
    lastAuditDate: subDays(now, 120),
    lastRiskAssessmentAt: subDays(now, 90),
    nextReviewDate: addDays(now, 275),
    onboardedAt: subMonths(now, 24),
    slaUptimePercentage: "99.99",
  },
  
  // Payment Processors
  {
    name: "CryptoPayFlow Ltd",
    vendorType: "processor",
    category: "payment",
    riskLevel: "high",
    riskScore: 72,
    status: "approved",
    headquartersCountry: "United Kingdom",
    dataProcessingLocations: ["UK-London", "EU-Amsterdam"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 12),
    contractEndDate: addMonths(now, 24),
    contactName: "James Richardson",
    contactEmail: "compliance@cryptopayflow.example",
    contactPhone: "+44-20-555-0103",
    website: "https://cryptopayflow.example",
    description: "Multi-currency payment processing including fiat on/off ramps and cryptocurrency payment gateway. PCI DSS Level 1 compliant with real-time transaction monitoring.",
    dataTypesProcessed: ["payment_data", "bank_accounts", "transaction_history", "pii"],
    processingPurposes: ["payment_processing", "aml_compliance", "fraud_detection"],
    dataVolume: "high",
    certifications: ["PCI DSS Level 1", "SOC 2 Type II"],
    lastAuditDate: subDays(now, 60),
    lastRiskAssessmentAt: subDays(now, 30),
    nextReviewDate: addDays(now, 60),
    onboardedAt: subMonths(now, 12),
    slaUptimePercentage: "99.9",
  },
  {
    name: "SecureTrans Global",
    vendorType: "processor",
    category: "payment",
    riskLevel: "medium",
    riskScore: 55,
    status: "pending_review",
    headquartersCountry: "Singapore",
    dataProcessingLocations: ["SG-Singapore", "US-West"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 6),
    contractEndDate: addMonths(now, 30),
    contactName: "Wei Chen",
    contactEmail: "privacy@securetrans.example",
    contactPhone: "+65-6555-0104",
    website: "https://securetrans.example",
    description: "Cross-border payment solutions with integrated AML screening. Processes EUR/USD/GBP with cryptocurrency settlement options.",
    dataTypesProcessed: ["payment_data", "kyc_data", "transaction_history"],
    processingPurposes: ["cross_border_payments", "currency_conversion", "aml_screening"],
    dataVolume: "high",
    certifications: ["PCI DSS Level 2", "ISO 27001"],
    lastAuditDate: subDays(now, 200),
    lastRiskAssessmentAt: subDays(now, 180),
    nextReviewDate: subDays(now, 15), // Overdue assessment
    onboardedAt: subMonths(now, 6),
    slaUptimePercentage: "99.5",
  },
  
  // Blockchain Analytics
  {
    name: "ChainGuard Analytics",
    vendorType: "processor",
    category: "analytics",
    riskLevel: "medium",
    riskScore: 48,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East", "EU-Frankfurt"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 15),
    contractEndDate: addMonths(now, 21),
    contactName: "Michael Torres",
    contactEmail: "legal@chainguard.example",
    contactPhone: "+1-555-0105",
    website: "https://chainguard.example",
    description: "On-chain analytics platform for transaction monitoring, wallet risk scoring, and sanctions screening across 40+ blockchain networks.",
    dataTypesProcessed: ["wallet_addresses", "transaction_data", "risk_scores"],
    processingPurposes: ["transaction_monitoring", "sanctions_screening", "risk_assessment"],
    dataVolume: "high",
    certifications: ["SOC 2 Type II"],
    lastAuditDate: subDays(now, 90),
    lastRiskAssessmentAt: subDays(now, 60),
    nextReviewDate: addDays(now, 305),
    onboardedAt: subMonths(now, 15),
    slaUptimePercentage: "99.9",
  },
  {
    name: "BlockTrace Intelligence",
    vendorType: "processor",
    category: "analytics",
    riskLevel: "low",
    riskScore: 28,
    status: "approved",
    headquartersCountry: "Netherlands",
    dataProcessingLocations: ["EU-Amsterdam", "EU-Dublin"],
    transferMechanism: "adequacy",
    contractStartDate: subMonths(now, 20),
    contractEndDate: addMonths(now, 16),
    contactName: "Anna Van Der Berg",
    contactEmail: "dpo@blocktrace.example",
    contactPhone: "+31-20-555-0106",
    website: "https://blocktrace.example",
    description: "Blockchain forensics and compliance analytics with real-time OFAC screening integration. SOC 2 Type II certified with GDPR-compliant data processing.",
    dataTypesProcessed: ["wallet_addresses", "transaction_patterns"],
    processingPurposes: ["forensic_analysis", "compliance_reporting"],
    dataVolume: "medium",
    certifications: ["SOC 2 Type II", "ISO 27001", "ISO 27701"],
    lastAuditDate: subDays(now, 150),
    lastRiskAssessmentAt: subDays(now, 120),
    nextReviewDate: addDays(now, 245),
    onboardedAt: subMonths(now, 20),
    slaUptimePercentage: "99.95",
  },
  
  // Custody Providers
  {
    name: "FrostVault Custody",
    vendorType: "processor",
    category: "data_processor",
    riskLevel: "critical",
    riskScore: 85,
    status: "approved",
    headquartersCountry: "Switzerland",
    dataProcessingLocations: ["CH-Zurich", "LI-Vaduz"],
    transferMechanism: "adequacy",
    contractStartDate: subMonths(now, 24),
    contractEndDate: addMonths(now, 24),
    contactName: "Lucas Brunner",
    contactEmail: "compliance@frostvault.example",
    contactPhone: "+41-44-555-0107",
    website: "https://frostvault.example",
    description: "Institutional-grade digital asset custody with multi-signature cold storage. $500M insurance coverage, SOC 1/2 Type II, and ISO 27001 certified.",
    dataTypesProcessed: ["private_keys", "wallet_addresses", "asset_balances", "client_data"],
    processingPurposes: ["custody", "asset_management", "transaction_signing"],
    dataVolume: "high",
    certifications: ["SOC 1 Type II", "SOC 2 Type II", "ISO 27001"],
    lastAuditDate: subDays(now, 30),
    lastRiskAssessmentAt: subDays(now, 15),
    nextReviewDate: addDays(now, 75),
    onboardedAt: subMonths(now, 24),
    slaUptimePercentage: "99.99",
    contractValue: "250000",
  },
  {
    name: "SafeHaven Digital",
    vendorType: "processor",
    category: "data_processor",
    riskLevel: "high",
    riskScore: 68,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East", "US-West"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 10),
    contractEndDate: addMonths(now, 26),
    contactName: "Jennifer Martinez",
    contactEmail: "privacy@safehaven.example",
    contactPhone: "+1-555-0108",
    website: "https://safehaven.example",
    description: "Hybrid custody solution combining hot wallet convenience with cold storage security. MPC technology with hardware security modules.",
    dataTypesProcessed: ["private_keys", "wallet_addresses", "transaction_data"],
    processingPurposes: ["custody", "transaction_signing", "key_management"],
    dataVolume: "high",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    lastAuditDate: subDays(now, 60),
    lastRiskAssessmentAt: subDays(now, 45),
    nextReviewDate: addDays(now, 135),
    onboardedAt: subMonths(now, 10),
    slaUptimePercentage: "99.95",
  },
  
  // KYC/AML Providers
  {
    name: "VerifyChain Solutions",
    vendorType: "processor",
    category: "data_processor",
    riskLevel: "high",
    riskScore: 75,
    status: "approved",
    headquartersCountry: "United Kingdom",
    dataProcessingLocations: ["UK-London", "EU-Dublin", "US-East"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 14),
    contractEndDate: addMonths(now, 22),
    contactName: "David Thompson",
    contactEmail: "privacy@verifychain.example",
    contactPhone: "+44-20-555-0109",
    website: "https://verifychain.example",
    description: "End-to-end KYC/AML solution with identity verification, document authentication, and ongoing monitoring. Processes biometric data with GDPR and CCPA compliance.",
    dataTypesProcessed: ["pii", "biometric_data", "identity_documents", "sanctions_data"],
    processingPurposes: ["identity_verification", "aml_screening", "ongoing_monitoring"],
    dataVolume: "high",
    certifications: ["SOC 2 Type II", "ISO 27001", "ISO 27701"],
    lastAuditDate: subDays(now, 45),
    lastRiskAssessmentAt: subDays(now, 30),
    nextReviewDate: addDays(now, 60),
    onboardedAt: subMonths(now, 14),
    slaUptimePercentage: "99.9",
  },
  {
    name: "ComplianceFirst ID",
    vendorType: "processor",
    category: "data_processor",
    riskLevel: "medium",
    riskScore: 52,
    status: "approved",
    headquartersCountry: "Ireland",
    dataProcessingLocations: ["EU-Dublin", "EU-Frankfurt"],
    transferMechanism: "adequacy",
    contractStartDate: subMonths(now, 8),
    contractEndDate: addMonths(now, 28),
    contactName: "Emma O'Brien",
    contactEmail: "dpo@compliancefirst.example",
    contactPhone: "+353-1-555-0110",
    website: "https://compliancefirst.example",
    description: "AI-powered identity verification with liveness detection and sanctions screening. Supports 200+ countries with local regulatory compliance.",
    dataTypesProcessed: ["pii", "biometric_data", "identity_documents"],
    processingPurposes: ["identity_verification", "liveness_detection", "document_validation"],
    dataVolume: "medium",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    lastAuditDate: subDays(now, 90),
    lastRiskAssessmentAt: subDays(now, 75),
    nextReviewDate: addDays(now, 290),
    onboardedAt: subMonths(now, 8),
    slaUptimePercentage: "99.8",
  },
  
  // Data Center
  {
    name: "NexusCore Data",
    vendorType: "processor",
    category: "cloud_provider",
    riskLevel: "low",
    riskScore: 22,
    status: "approved",
    headquartersCountry: "Germany",
    dataProcessingLocations: ["EU-Frankfurt"],
    transferMechanism: "adequacy",
    contractStartDate: subMonths(now, 30),
    contractEndDate: addMonths(now, 6),
    contactName: "Klaus Schmidt",
    contactEmail: "security@nexuscore.example",
    contactPhone: "+49-69-555-0111",
    website: "https://nexuscore.example",
    description: "Tier IV colocation facility with dedicated blockchain infrastructure. EU-based with strict data residency controls and 99.999% uptime SLA.",
    dataTypesProcessed: ["infrastructure_data", "server_logs"],
    processingPurposes: ["colocation", "infrastructure_hosting"],
    dataVolume: "high",
    certifications: ["ISO 27001", "SOC 2 Type II", "ISAE 3402"],
    lastAuditDate: subDays(now, 200),
    lastRiskAssessmentAt: subDays(now, 180),
    nextReviewDate: addDays(now, 185),
    onboardedAt: subMonths(now, 30),
    slaUptimePercentage: "99.999",
  },
  
  // Marketing
  {
    name: "CryptoReach Marketing",
    vendorType: "processor",
    category: "marketing",
    riskLevel: "medium",
    riskScore: 42,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 6),
    contractEndDate: addMonths(now, 18),
    contactName: "Ashley Johnson",
    contactEmail: "privacy@cryptoreach.example",
    contactPhone: "+1-555-0112",
    website: "https://cryptoreach.example",
    description: "Web3 marketing automation platform with email campaigns, push notifications, and on-chain engagement analytics. GDPR-compliant consent management.",
    dataTypesProcessed: ["email_addresses", "marketing_preferences", "engagement_data"],
    processingPurposes: ["email_marketing", "analytics", "campaign_management"],
    dataVolume: "medium",
    certifications: ["SOC 2 Type II"],
    lastAuditDate: subDays(now, 120),
    lastRiskAssessmentAt: subDays(now, 90),
    nextReviewDate: addDays(now, 275),
    onboardedAt: subMonths(now, 6),
    slaUptimePercentage: "99.5",
  },
  {
    name: "BlockPulse Communications",
    vendorType: "processor",
    category: "marketing",
    riskLevel: "low",
    riskScore: 35,
    status: "suspended",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-West"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 12),
    contractEndDate: addMonths(now, 12),
    contactName: "Ryan Cooper",
    contactEmail: "contact@blockpulse.example",
    contactPhone: "+1-555-0113",
    website: "https://blockpulse.example",
    description: "Social media management and community engagement tools for blockchain projects. Currently under review due to DPA renewal requirements.",
    dataTypesProcessed: ["social_media_handles", "engagement_metrics"],
    processingPurposes: ["social_media_management", "community_engagement"],
    dataVolume: "low",
    certifications: [],
    lastAuditDate: subDays(now, 250),
    lastRiskAssessmentAt: subDays(now, 200),
    nextReviewDate: subDays(now, 20), // Overdue
    onboardedAt: subMonths(now, 12),
    slaUptimePercentage: "99.0",
  },
  
  // Legal
  {
    name: "CryptoLegal Partners",
    vendorType: "controller",
    category: "other",
    riskLevel: "low",
    riskScore: 18,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 36),
    contractEndDate: addMonths(now, 12),
    contactName: "Patricia Wells",
    contactEmail: "privacy@cryptolegal.example",
    contactPhone: "+1-555-0114",
    website: "https://cryptolegal.example",
    description: "Specialized legal firm for digital asset regulation, licensing applications, and regulatory compliance. Handles sensitive client documentation with attorney-client privilege.",
    dataTypesProcessed: ["legal_documents", "client_correspondence"],
    processingPurposes: ["legal_services", "regulatory_advice"],
    dataVolume: "low",
    certifications: [],
    lastAuditDate: null,
    lastRiskAssessmentAt: subDays(now, 150),
    nextReviewDate: addDays(now, 215),
    onboardedAt: subMonths(now, 36),
    slaUptimePercentage: null,
  },
  
  // Audit Firm
  {
    name: "BlockAudit & Associates",
    vendorType: "controller",
    category: "other",
    riskLevel: "low",
    riskScore: 20,
    status: "approved",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East", "UK-London"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 24),
    contractEndDate: addMonths(now, 12),
    contactName: "Robert Harrison",
    contactEmail: "compliance@blockaudit.example",
    contactPhone: "+1-555-0115",
    website: "https://blockaudit.example",
    description: "Big Four-affiliated audit firm specializing in crypto asset attestation, SOC 2 audits, and regulatory compliance reviews for digital asset businesses.",
    dataTypesProcessed: ["financial_records", "audit_evidence"],
    processingPurposes: ["financial_audit", "compliance_attestation"],
    dataVolume: "medium",
    certifications: ["PCAOB Registered"],
    lastAuditDate: null,
    lastRiskAssessmentAt: subDays(now, 60),
    nextReviewDate: addDays(now, 305),
    onboardedAt: subMonths(now, 24),
    slaUptimePercentage: null,
  },
  {
    name: "TrustAssurance Group",
    vendorType: "controller",
    category: "other",
    riskLevel: "low",
    riskScore: 22,
    status: "approved",
    headquartersCountry: "United Kingdom",
    dataProcessingLocations: ["UK-London", "EU-Frankfurt"],
    transferMechanism: "scc",
    contractStartDate: subMonths(now, 18),
    contractEndDate: addMonths(now, 18),
    contactName: "Catherine Moore",
    contactEmail: "privacy@trustassurance.example",
    contactPhone: "+44-20-555-0116",
    website: "https://trustassurance.example",
    description: "Independent audit and assurance services for smart contract security, proof of reserves, and regulatory compliance attestation.",
    dataTypesProcessed: ["audit_data", "smart_contract_code"],
    processingPurposes: ["security_audit", "assurance_services"],
    dataVolume: "low",
    certifications: ["ISO 27001"],
    lastAuditDate: subDays(now, 60),
    lastRiskAssessmentAt: subDays(now, 45),
    nextReviewDate: addDays(now, 320),
    onboardedAt: subMonths(now, 18),
    slaUptimePercentage: null,
  },
  
  // Pending/Rejected Vendors
  {
    name: "QuickNode Services",
    vendorType: "processor",
    category: "cloud_provider",
    riskLevel: "high",
    riskScore: 65,
    status: "pending_review",
    headquartersCountry: "United States",
    dataProcessingLocations: ["US-East", "EU-Frankfurt"],
    transferMechanism: "scc",
    contractStartDate: null,
    contractEndDate: null,
    contactName: "Mark Davidson",
    contactEmail: "info@quicknode.example",
    contactPhone: "+1-555-0117",
    website: "https://quicknode.example",
    description: "New vendor under evaluation for blockchain node infrastructure. Initial due diligence in progress.",
    dataTypesProcessed: ["api_data", "node_logs"],
    processingPurposes: ["node_infrastructure"],
    dataVolume: "high",
    certifications: ["SOC 2 Type I"],
    lastAuditDate: null,
    lastRiskAssessmentAt: null,
    nextReviewDate: null,
    onboardedAt: null,
    slaUptimePercentage: "99.9",
  },
  {
    name: "OffshoreData Ltd",
    vendorType: "processor",
    category: "cloud_provider",
    riskLevel: "critical",
    riskScore: 92,
    status: "terminated",
    headquartersCountry: "Belize",
    dataProcessingLocations: ["BZ-Belize City"],
    transferMechanism: null,
    contractStartDate: subMonths(now, 24),
    contractEndDate: subMonths(now, 6),
    contactName: "Unknown",
    contactEmail: "support@offshoredata.example",
    contactPhone: null,
    website: "https://offshoredata.example",
    description: "Former data hosting provider. Contract terminated due to failed security assessment and inadequate GDPR compliance measures.",
    dataTypesProcessed: ["backup_data"],
    processingPurposes: ["data_backup"],
    dataVolume: "medium",
    certifications: [],
    lastAuditDate: null,
    lastRiskAssessmentAt: subMonths(now, 8),
    nextReviewDate: null,
    onboardedAt: subMonths(now, 24),
    terminatedAt: subMonths(now, 6),
    terminationReason: "Failed security assessment and inadequate GDPR compliance",
    slaUptimePercentage: null,
  },
];

// ============================================
// VENDOR RISK ASSESSMENTS - 15 sample assessments
// ============================================

// We'll create assessments after inserting vendors and getting their IDs
interface AssessmentTemplate {
  vendorIndex: number;
  assessmentType: "initial" | "periodic" | "incident_triggered";
  overallScore: number;
  dataSecurityScore: number;
  privacyComplianceScore: number;
  contractualScore: number;
  status: "draft" | "completed" | "approved";
  findings: {
    category: string;
    severity: string;
    description: string;
    remediation: string;
  }[];
  recommendations: {
    priority: string;
    recommendation: string;
    dueDate?: string;
  }[];
}

const assessmentTemplates: AssessmentTemplate[] = [
  // CloudSecure Inc - Strong assessment
  {
    vendorIndex: 0,
    assessmentType: "periodic",
    overallScore: 85,
    dataSecurityScore: 88,
    privacyComplianceScore: 82,
    contractualScore: 85,
    status: "approved",
    findings: [
      {
        category: "Security",
        severity: "low",
        description: "Minor gap in logging retention policy - logs retained for 90 days instead of recommended 365 days.",
        remediation: "Vendor has agreed to extend log retention to 365 days by Q2 2026.",
      },
    ],
    recommendations: [
      {
        priority: "medium",
        recommendation: "Request updated SOC 2 Type II report when available (expires March 2026).",
        dueDate: addDays(now, 90).toISOString(),
      },
    ],
  },
  // VaultStack - Excellent
  {
    vendorIndex: 1,
    assessmentType: "periodic",
    overallScore: 94,
    dataSecurityScore: 96,
    privacyComplianceScore: 92,
    contractualScore: 94,
    status: "approved",
    findings: [],
    recommendations: [
      {
        priority: "low",
        recommendation: "Continue annual assessment cycle.",
      },
    ],
  },
  // CryptoPayFlow - High risk, needs attention
  {
    vendorIndex: 2,
    assessmentType: "periodic",
    overallScore: 68,
    dataSecurityScore: 72,
    privacyComplianceScore: 65,
    contractualScore: 67,
    status: "completed",
    findings: [
      {
        category: "Security",
        severity: "high",
        description: "Encryption at rest uses AES-128 instead of AES-256 for transaction data.",
        remediation: "Vendor must upgrade encryption standard by end of Q1 2026.",
      },
      {
        category: "Privacy",
        severity: "medium",
        description: "Data retention policy exceeds GDPR minimization requirements - retains transaction data for 10 years.",
        remediation: "Review with legal team to determine appropriate retention period.",
      },
      {
        category: "Operational",
        severity: "medium",
        description: "Incident response time SLA is 8 hours, below our 4-hour requirement.",
        remediation: "Negotiate improved SLA in contract renewal.",
      },
    ],
    recommendations: [
      {
        priority: "high",
        recommendation: "Escalate encryption upgrade requirement to vendor account manager.",
        dueDate: addDays(now, 30).toISOString(),
      },
      {
        priority: "medium",
        recommendation: "Schedule quarterly security review calls.",
        dueDate: addDays(now, 14).toISOString(),
      },
    ],
  },
  // SecureTrans - Under review
  {
    vendorIndex: 3,
    assessmentType: "periodic",
    overallScore: 72,
    dataSecurityScore: 75,
    privacyComplianceScore: 70,
    contractualScore: 71,
    status: "draft",
    findings: [
      {
        category: "Regulatory",
        severity: "medium",
        description: "SOC 2 Type II report is 14 months old, exceeding 12-month refresh requirement.",
        remediation: "Request updated SOC 2 report immediately.",
      },
    ],
    recommendations: [
      {
        priority: "high",
        recommendation: "Vendor status should remain 'under review' until updated SOC 2 report received.",
        dueDate: addDays(now, 45).toISOString(),
      },
    ],
  },
  // ChainGuard Analytics
  {
    vendorIndex: 4,
    assessmentType: "periodic",
    overallScore: 81,
    dataSecurityScore: 84,
    privacyComplianceScore: 78,
    contractualScore: 81,
    status: "approved",
    findings: [
      {
        category: "Privacy",
        severity: "low",
        description: "Privacy policy does not explicitly mention blockchain address processing.",
        remediation: "Request updated privacy policy with explicit blockchain data handling terms.",
      },
    ],
    recommendations: [
      {
        priority: "low",
        recommendation: "Review updated DPA when contract renews.",
      },
    ],
  },
  // BlockTrace Intelligence
  {
    vendorIndex: 5,
    assessmentType: "initial",
    overallScore: 91,
    dataSecurityScore: 93,
    privacyComplianceScore: 89,
    contractualScore: 91,
    status: "approved",
    findings: [],
    recommendations: [
      {
        priority: "low",
        recommendation: "Maintain current assessment schedule.",
      },
    ],
  },
  // FrostVault Custody - Critical vendor, thorough assessment
  {
    vendorIndex: 6,
    assessmentType: "periodic",
    overallScore: 89,
    dataSecurityScore: 95,
    privacyComplianceScore: 85,
    contractualScore: 87,
    status: "approved",
    findings: [
      {
        category: "Operational",
        severity: "low",
        description: "Business continuity test results not shared proactively.",
        remediation: "Include BC/DR test results sharing in quarterly review meetings.",
      },
    ],
    recommendations: [
      {
        priority: "medium",
        recommendation: "Request participation in next tabletop disaster recovery exercise.",
        dueDate: addDays(now, 60).toISOString(),
      },
    ],
  },
  // SafeHaven Digital
  {
    vendorIndex: 7,
    assessmentType: "periodic",
    overallScore: 76,
    dataSecurityScore: 80,
    privacyComplianceScore: 73,
    contractualScore: 75,
    status: "completed",
    findings: [
      {
        category: "Security",
        severity: "medium",
        description: "MPC key shard rotation occurs every 6 months instead of quarterly best practice.",
        remediation: "Discuss more frequent key rotation schedule.",
      },
      {
        category: "Financial",
        severity: "low",
        description: "Insurance coverage details not clearly documented in service agreement.",
        remediation: "Request certificate of insurance for review.",
      },
    ],
    recommendations: [
      {
        priority: "medium",
        recommendation: "Add key rotation requirements to contract addendum.",
        dueDate: addDays(now, 90).toISOString(),
      },
    ],
  },
  // VerifyChain Solutions
  {
    vendorIndex: 8,
    assessmentType: "periodic",
    overallScore: 79,
    dataSecurityScore: 82,
    privacyComplianceScore: 76,
    contractualScore: 79,
    status: "approved",
    findings: [
      {
        category: "Privacy",
        severity: "high",
        description: "Biometric data processed without explicit separate consent mechanism documented.",
        remediation: "Require vendor to implement granular consent for biometric processing.",
      },
      {
        category: "Reputational",
        severity: "low",
        description: "Minor negative press coverage regarding competitor data breach (not directly applicable).",
        remediation: "Monitor news for any developing issues.",
      },
    ],
    recommendations: [
      {
        priority: "high",
        recommendation: "Verify biometric consent flows before next assessment.",
        dueDate: addDays(now, 45).toISOString(),
      },
    ],
  },
  // ComplianceFirst ID
  {
    vendorIndex: 9,
    assessmentType: "initial",
    overallScore: 83,
    dataSecurityScore: 85,
    privacyComplianceScore: 81,
    contractualScore: 83,
    status: "approved",
    findings: [],
    recommendations: [
      {
        priority: "low",
        recommendation: "Schedule 6-month follow-up assessment as new vendor.",
        dueDate: addDays(now, 180).toISOString(),
      },
    ],
  },
  // NexusCore Data
  {
    vendorIndex: 10,
    assessmentType: "periodic",
    overallScore: 92,
    dataSecurityScore: 94,
    privacyComplianceScore: 90,
    contractualScore: 92,
    status: "approved",
    findings: [],
    recommendations: [
      {
        priority: "low",
        recommendation: "Renew contract before expiration in 6 months.",
        dueDate: addDays(now, 120).toISOString(),
      },
    ],
  },
  // CryptoReach Marketing
  {
    vendorIndex: 11,
    assessmentType: "periodic",
    overallScore: 77,
    dataSecurityScore: 75,
    privacyComplianceScore: 79,
    contractualScore: 77,
    status: "completed",
    findings: [
      {
        category: "Privacy",
        severity: "medium",
        description: "Email tracking pixels may conflict with ePrivacy requirements in EU.",
        remediation: "Review tracking practices with legal for EU compliance.",
      },
    ],
    recommendations: [
      {
        priority: "medium",
        recommendation: "Implement consent-based tracking for EU users.",
        dueDate: addDays(now, 60).toISOString(),
      },
    ],
  },
  // BlockPulse - Suspended vendor
  {
    vendorIndex: 12,
    assessmentType: "incident_triggered",
    overallScore: 52,
    dataSecurityScore: 48,
    privacyComplianceScore: 55,
    contractualScore: 53,
    status: "completed",
    findings: [
      {
        category: "Security",
        severity: "critical",
        description: "Failed to provide updated DPA within contractual timeframe.",
        remediation: "Vendor suspended until DPA renewal completed.",
      },
      {
        category: "Regulatory",
        severity: "high",
        description: "Unable to demonstrate GDPR Article 28 compliance.",
        remediation: "Require documented compliance evidence before reactivation.",
      },
    ],
    recommendations: [
      {
        priority: "critical",
        recommendation: "Do not reactivate vendor until all compliance gaps addressed.",
      },
      {
        priority: "high",
        recommendation: "Consider alternative vendor if not resolved within 30 days.",
        dueDate: addDays(now, 30).toISOString(),
      },
    ],
  },
  // CryptoLegal Partners
  {
    vendorIndex: 13,
    assessmentType: "periodic",
    overallScore: 95,
    dataSecurityScore: 94,
    privacyComplianceScore: 96,
    contractualScore: 95,
    status: "approved",
    findings: [],
    recommendations: [
      {
        priority: "low",
        recommendation: "Continue annual light-touch assessment.",
      },
    ],
  },
  // OffshoreData - Terminated vendor
  {
    vendorIndex: 17,
    assessmentType: "incident_triggered",
    overallScore: 35,
    dataSecurityScore: 28,
    privacyComplianceScore: 40,
    contractualScore: 37,
    status: "completed",
    findings: [
      {
        category: "Security",
        severity: "critical",
        description: "Failed penetration test with multiple critical vulnerabilities identified.",
        remediation: "Contract terminated - no remediation accepted.",
      },
      {
        category: "Privacy",
        severity: "critical",
        description: "Data residency requirements not met - data stored outside approved jurisdictions.",
        remediation: "Contract terminated - data migration completed.",
      },
      {
        category: "Regulatory",
        severity: "critical",
        description: "No valid GDPR compliance certification or evidence provided.",
        remediation: "Contract terminated.",
      },
    ],
    recommendations: [
      {
        priority: "critical",
        recommendation: "Vendor permanently blacklisted. Ensure all data migrated to approved provider.",
      },
    ],
  },
];

// ============================================
// VENDOR QUESTIONNAIRES - 12 sample questionnaires
// ============================================

interface QuestionnaireTemplate {
  vendorIndex: number;
  templateName: string;
  status: "sent" | "in_progress" | "completed";
  questions: {
    id: string;
    question: string;
    category: string;
    required: boolean;
  }[];
  responses: {
    questionId: string;
    answer: string;
    notes?: string;
  }[];
}

const securityQuestions = [
  { id: "sec-001", question: "Do you maintain SOC 2 Type II certification?", category: "Security", required: true },
  { id: "sec-002", question: "Do you maintain ISO 27001 certification?", category: "Security", required: true },
  { id: "sec-003", question: "What encryption standards are used for data at rest?", category: "Security", required: true },
  { id: "sec-004", question: "What encryption standards are used for data in transit?", category: "Security", required: true },
  { id: "sec-005", question: "Do you perform annual penetration testing?", category: "Security", required: true },
  { id: "sec-006", question: "What is your incident response time SLA?", category: "Security", required: true },
  { id: "sec-007", question: "Do you have a documented business continuity plan?", category: "Security", required: true },
  { id: "sec-008", question: "How is access to customer data controlled and monitored?", category: "Security", required: true },
];

const privacyQuestions = [
  { id: "priv-001", question: "Do you maintain a current Data Processing Agreement (DPA)?", category: "Privacy", required: true },
  { id: "priv-002", question: "What is your data retention policy?", category: "Privacy", required: true },
  { id: "priv-003", question: "Do you process personal data outside the EEA?", category: "Privacy", required: true },
  { id: "priv-004", question: "What data subject rights request processes do you have?", category: "Privacy", required: true },
  { id: "priv-005", question: "Do you use sub-processors? If yes, please list them.", category: "Privacy", required: true },
];

const operationalQuestions = [
  { id: "ops-001", question: "What is your guaranteed uptime SLA?", category: "Operational", required: true },
  { id: "ops-002", question: "Do you have redundant systems in multiple geographic locations?", category: "Operational", required: false },
  { id: "ops-003", question: "What is your change management process?", category: "Operational", required: false },
];

const allQuestions = [...securityQuestions, ...privacyQuestions, ...operationalQuestions];

const questionnaireTemplates: QuestionnaireTemplate[] = [
  // CloudSecure Inc - Completed questionnaire
  {
    vendorIndex: 0,
    templateName: "Annual Security & Privacy Assessment 2025",
    status: "completed",
    questions: allQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes", notes: "SOC 2 Type II report valid through March 2026." },
      { questionId: "sec-002", answer: "Yes", notes: "ISO 27001:2022 certified." },
      { questionId: "sec-003", answer: "AES-256 encryption for all customer data at rest." },
      { questionId: "sec-004", answer: "TLS 1.3 for all data in transit." },
      { questionId: "sec-005", answer: "Yes", notes: "Annual pentest by independent third party. Last completed November 2025." },
      { questionId: "sec-006", answer: "2 hours for critical incidents, 4 hours for high severity." },
      { questionId: "sec-007", answer: "Yes", notes: "BC/DR plan tested quarterly." },
      { questionId: "sec-008", answer: "Role-based access control with MFA required. All access logged and audited weekly." },
      { questionId: "priv-001", answer: "Yes", notes: "Standard DPA with EU SCCs attached." },
      { questionId: "priv-002", answer: "Data retained for contract duration plus 3 years for legal compliance." },
      { questionId: "priv-003", answer: "No", notes: "All data processed within EU/EEA only." },
      { questionId: "priv-004", answer: "Dedicated privacy team handles DSARs within 72 hours." },
      { questionId: "priv-005", answer: "Yes - see attached sub-processor list (3 sub-processors, all EU-based)." },
      { questionId: "ops-001", answer: "99.99% uptime guaranteed." },
      { questionId: "ops-002", answer: "Yes", notes: "3 data centers across EU with automatic failover." },
      { questionId: "ops-003", answer: "ITIL-based change management with CAB approval for production changes." },
    ],
  },
  // VaultStack - Completed
  {
    vendorIndex: 1,
    templateName: "HSM Security Assessment 2025",
    status: "completed",
    questions: securityQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes", notes: "SOC 2 Type II and SOC 1 Type II." },
      { questionId: "sec-002", answer: "Yes", notes: "ISO 27001 and ISO 27701 certified." },
      { questionId: "sec-003", answer: "AES-256-GCM with HSM-protected keys." },
      { questionId: "sec-004", answer: "TLS 1.3 with certificate pinning available." },
      { questionId: "sec-005", answer: "Yes", notes: "Quarterly penetration testing." },
      { questionId: "sec-006", answer: "15 minutes for critical security incidents." },
      { questionId: "sec-007", answer: "Yes", notes: "Disaster recovery tested monthly, full BC exercise annually." },
      { questionId: "sec-008", answer: "Zero-trust architecture with just-in-time access provisioning." },
    ],
  },
  // CryptoPayFlow - In progress
  {
    vendorIndex: 2,
    templateName: "PCI DSS Compliance Review 2025",
    status: "in_progress",
    questions: allQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes", notes: "SOC 2 Type II valid through June 2026." },
      { questionId: "sec-002", answer: "In progress", notes: "ISO 27001 certification expected Q2 2026." },
      { questionId: "sec-003", answer: "AES-128 for legacy systems, AES-256 for new implementations." },
      { questionId: "sec-004", answer: "TLS 1.2 and 1.3 supported." },
      { questionId: "sec-005", answer: "Yes", notes: "Annual pentest, last completed August 2025." },
      // Remaining responses pending
    ],
  },
  // ChainGuard Analytics - Completed
  {
    vendorIndex: 4,
    templateName: "Blockchain Analytics Vendor Assessment",
    status: "completed",
    questions: allQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes" },
      { questionId: "sec-002", answer: "Yes" },
      { questionId: "sec-003", answer: "AES-256 with key rotation every 90 days." },
      { questionId: "sec-004", answer: "TLS 1.3 mandatory." },
      { questionId: "sec-005", answer: "Yes", notes: "Bi-annual penetration testing." },
      { questionId: "sec-006", answer: "4 hours for all severity levels." },
      { questionId: "sec-007", answer: "Yes" },
      { questionId: "sec-008", answer: "SSO integration with customer IdP, audit logging enabled." },
      { questionId: "priv-001", answer: "Yes", notes: "GDPR-compliant DPA executed." },
      { questionId: "priv-002", answer: "On-chain data retained indefinitely (public blockchain). Off-chain metadata 2 years." },
      { questionId: "priv-003", answer: "Yes", notes: "Processing in US and EU. SCCs in place for cross-border transfers." },
      { questionId: "priv-004", answer: "Self-service data deletion available in dashboard." },
      { questionId: "priv-005", answer: "No sub-processors used." },
      { questionId: "ops-001", answer: "99.9% uptime SLA." },
      { questionId: "ops-002", answer: "Yes", notes: "US-East, US-West, and EU-Central regions." },
      { questionId: "ops-003", answer: "CI/CD with staged rollouts and automatic rollback." },
    ],
  },
  // FrostVault Custody - Completed
  {
    vendorIndex: 6,
    templateName: "Custody Provider Security Deep Dive 2025",
    status: "completed",
    questions: [...securityQuestions, ...operationalQuestions],
    responses: [
      { questionId: "sec-001", answer: "Yes", notes: "SOC 1 Type II, SOC 2 Type II." },
      { questionId: "sec-002", answer: "Yes", notes: "ISO 27001:2022 and ISO 27017 (cloud security)." },
      { questionId: "sec-003", answer: "AES-256 with customer-managed keys option available." },
      { questionId: "sec-004", answer: "TLS 1.3 with mutual TLS for API access." },
      { questionId: "sec-005", answer: "Yes", notes: "Quarterly pentests by two independent firms." },
      { questionId: "sec-006", answer: "Immediate response for custody incidents, 15-minute acknowledgment SLA." },
      { questionId: "sec-007", answer: "Yes", notes: "Cold storage recovery tested monthly." },
      { questionId: "sec-008", answer: "Multi-party computation with M-of-N key holders. All access requires video verification." },
      { questionId: "ops-001", answer: "99.999% for hot wallet operations, 99.9% for cold storage access." },
      { questionId: "ops-002", answer: "Yes", notes: "Geographically distributed across 5 continents." },
      { questionId: "ops-003", answer: "Hardware security module updates require board approval and dual control." },
    ],
  },
  // VerifyChain Solutions - Completed
  {
    vendorIndex: 8,
    templateName: "KYC/AML Provider Privacy Assessment",
    status: "completed",
    questions: [...privacyQuestions, ...securityQuestions],
    responses: [
      { questionId: "priv-001", answer: "Yes" },
      { questionId: "priv-002", answer: "Identity documents retained for 5 years per AML requirements." },
      { questionId: "priv-003", answer: "Yes", notes: "Processing in US, EU, Singapore. Appropriate safeguards in place." },
      { questionId: "priv-004", answer: "Automated DSAR portal with 30-day response guarantee." },
      { questionId: "priv-005", answer: "Yes", notes: "2 sub-processors for document OCR and liveness detection." },
      { questionId: "sec-001", answer: "Yes" },
      { questionId: "sec-002", answer: "Yes", notes: "Also ISO 27701 certified." },
      { questionId: "sec-003", answer: "AES-256 with hardware security modules for biometric templates." },
      { questionId: "sec-004", answer: "TLS 1.3 with certificate transparency monitoring." },
      { questionId: "sec-005", answer: "Yes" },
      { questionId: "sec-006", answer: "1 hour for security incidents." },
      { questionId: "sec-007", answer: "Yes" },
      { questionId: "sec-008", answer: "Strict need-to-know access, background checks required for all staff." },
    ],
  },
  // NexusCore Data - Completed
  {
    vendorIndex: 10,
    templateName: "Data Center Physical Security Review",
    status: "completed",
    questions: securityQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes", notes: "SOC 2 Type II for all facilities." },
      { questionId: "sec-002", answer: "Yes", notes: "ISO 27001 certified since 2018." },
      { questionId: "sec-003", answer: "Customer responsibility - we provide encrypted storage options." },
      { questionId: "sec-004", answer: "Private network interconnects available, TLS 1.3 for public traffic." },
      { questionId: "sec-005", answer: "Yes", notes: "Physical and network penetration testing annually." },
      { questionId: "sec-006", answer: "24/7 NOC with 15-minute response for facility incidents." },
      { questionId: "sec-007", answer: "Yes", notes: "N+1 redundancy for all critical systems. Generator backup for 72+ hours." },
      { questionId: "sec-008", answer: "Biometric access control, man-trap entry, 24/7 CCTV with 90-day retention." },
    ],
  },
  // BlockAudit - Completed
  {
    vendorIndex: 14,
    templateName: "Audit Firm Due Diligence",
    status: "completed",
    questions: [...privacyQuestions, { id: "sec-001", question: "Do you maintain SOC 2 Type II certification?", category: "Security", required: true }],
    responses: [
      { questionId: "priv-001", answer: "Yes", notes: "Standard professional services DPA." },
      { questionId: "priv-002", answer: "Working papers retained per professional standards (7 years)." },
      { questionId: "priv-003", answer: "No", notes: "All work performed by local EU team." },
      { questionId: "priv-004", answer: "Handled through firm's legal department." },
      { questionId: "priv-005", answer: "No sub-processors for client engagements." },
      { questionId: "sec-001", answer: "Yes", notes: "Firm-wide SOC 2 Type II certification." },
    ],
  },
  // QuickNode - Sent (pending vendor)
  {
    vendorIndex: 16,
    templateName: "Initial Vendor Security Questionnaire",
    status: "sent",
    questions: allQuestions,
    responses: [],
  },
  // CryptoReach Marketing - Completed
  {
    vendorIndex: 11,
    templateName: "Marketing Technology Privacy Review",
    status: "completed",
    questions: privacyQuestions,
    responses: [
      { questionId: "priv-001", answer: "Yes" },
      { questionId: "priv-002", answer: "Marketing data retained for 24 months, email lists until unsubscribe." },
      { questionId: "priv-003", answer: "Yes", notes: "Email delivery through US-based infrastructure. SCCs in place." },
      { questionId: "priv-004", answer: "One-click unsubscribe in all emails, data deletion within 30 days on request." },
      { questionId: "priv-005", answer: "Yes", notes: "3 sub-processors for email delivery, analytics, and A/B testing." },
    ],
  },
  // SecureTrans - In progress
  {
    vendorIndex: 3,
    templateName: "Annual Compliance Review 2025",
    status: "in_progress",
    questions: allQuestions,
    responses: [
      { questionId: "sec-001", answer: "Expired", notes: "Renewal in progress, expected within 30 days." },
      { questionId: "sec-002", answer: "Yes", notes: "ISO 27001 valid." },
    ],
  },
  // SafeHaven - Completed
  {
    vendorIndex: 7,
    templateName: "Custody Security Assessment",
    status: "completed",
    questions: securityQuestions,
    responses: [
      { questionId: "sec-001", answer: "Yes" },
      { questionId: "sec-002", answer: "In progress", notes: "Expected Q1 2026." },
      { questionId: "sec-003", answer: "AES-256 with MPC key shards distributed across 3 secure facilities." },
      { questionId: "sec-004", answer: "TLS 1.3 with additional signing layer for transaction requests." },
      { questionId: "sec-005", answer: "Yes" },
      { questionId: "sec-006", answer: "30 minutes for custody-related incidents." },
      { questionId: "sec-007", answer: "Yes" },
      { questionId: "sec-008", answer: "Multi-approval workflow with hardware tokens required for privileged actions." },
    ],
  },
];

// ============================================
// SEED FUNCTION
// ============================================

export async function seedVendorRiskData() {
  logger.info("🏢 Seeding vendor risk management data...");
  
  try {
    // Check if our specific seed vendors already exist in vendorRegistry
    const existingSeedVendors = await db.select().from(vendorRegistry)
      .where(
        or(
          eq(vendorRegistry.name, 'CloudSecure Inc'),
          eq(vendorRegistry.name, 'ChainGuard Analytics'),
          eq(vendorRegistry.name, 'FrostVault Custody')
        )
      );
    
    let vendorIdMap = new Map<number, string>();
    let insertedVendors: any[] = [];

    if (existingSeedVendors.length === 0) {
      // Insert vendors into vendorRegistry
      logger.info("📦 Inserting vendor records into vendor_registry...");
      insertedVendors = await db.insert(vendorRegistry).values(sampleVendors).returning();
      logger.info(`   ✅ Inserted ${insertedVendors.length} vendors`);

      // Create a map of vendor index to vendor ID
      insertedVendors.forEach((vendor, index) => {
        vendorIdMap.set(index, vendor.id);
      });
    } else {
      logger.info("⚠️  Vendor records already exist in vendor_registry, checking assessments/questionnaires...");
      
      // Get all existing seed vendors to build the map
      const allSeedVendors = await db.select().from(vendorRegistry)
        .where(
          or(
            eq(vendorRegistry.name, 'CloudSecure Inc'),
            eq(vendorRegistry.name, 'VaultStack Technologies'),
            eq(vendorRegistry.name, 'CryptoPayFlow Ltd'),
            eq(vendorRegistry.name, 'SecureTrans Global'),
            eq(vendorRegistry.name, 'ChainGuard Analytics'),
            eq(vendorRegistry.name, 'BlockTrace Intelligence'),
            eq(vendorRegistry.name, 'FrostVault Custody'),
            eq(vendorRegistry.name, 'SafeHaven Digital'),
            eq(vendorRegistry.name, 'VerifyChain Solutions'),
            eq(vendorRegistry.name, 'ComplianceFirst ID'),
            eq(vendorRegistry.name, 'NexusCore Data'),
            eq(vendorRegistry.name, 'CryptoReach Marketing'),
            eq(vendorRegistry.name, 'BlockPulse Communications'),
            eq(vendorRegistry.name, 'CryptoLegal Partners'),
            eq(vendorRegistry.name, 'BlockAudit & Associates'),
            eq(vendorRegistry.name, 'TrustAssurance Group'),
            eq(vendorRegistry.name, 'QuickNode Services'),
            eq(vendorRegistry.name, 'OffshoreData Ltd')
          )
        );
      
      // Build vendor name to id map, then map by expected index
      const vendorNameMap = new Map<string, string>();
      allSeedVendors.forEach(v => vendorNameMap.set(v.name, v.id));
      
      // Map indexes to IDs based on sampleVendors order
      sampleVendors.forEach((vendor, index) => {
        const vendorId = vendorNameMap.get(vendor.name);
        if (vendorId) {
          vendorIdMap.set(index, vendorId);
        }
      });
      
      insertedVendors = allSeedVendors;
    }

    // Check and insert assessments
    const cloudSecureId = vendorIdMap.get(0);
    let insertedAssessments: any[] = [];
    
    if (cloudSecureId) {
      const existingAssessments = await db.select().from(vendorAssessments)
        .where(eq(vendorAssessments.vendorId, cloudSecureId)).limit(1);
      
      if (existingAssessments.length === 0) {
        logger.info("📊 Inserting vendor risk assessments...");
        const assessmentsToInsert: Omit<InsertVendorAssessment, 'id'>[] = assessmentTemplates
          .filter(template => vendorIdMap.has(template.vendorIndex))
          .map((template) => ({
            vendorId: vendorIdMap.get(template.vendorIndex)!,
            assessmentType: template.assessmentType,
            assessmentDate: subDays(now, Math.floor(Math.random() * 90) + 15),
            overallScore: template.overallScore,
            dataSecurityScore: template.dataSecurityScore,
            privacyComplianceScore: template.privacyComplianceScore,
            contractualScore: template.contractualScore,
            status: template.status,
            findings: template.findings,
            recommendations: template.recommendations,
          }));

        insertedAssessments = await db.insert(vendorAssessments).values(assessmentsToInsert).returning();
        logger.info(`   ✅ Inserted ${insertedAssessments.length} risk assessments`);
      } else {
        logger.info("⚠️  Risk assessments already exist, skipping...");
      }
    }

    // Check and insert questionnaires
    let insertedQuestionnaires: any[] = [];
    
    if (cloudSecureId) {
      const existingQuestionnaires = await db.select().from(vendorQuestionnaires)
        .where(eq(vendorQuestionnaires.vendorId, cloudSecureId)).limit(1);
      
      if (existingQuestionnaires.length === 0) {
        logger.info("📋 Inserting vendor questionnaires...");
        const questionnairesToInsert: Omit<InsertVendorQuestionnaire, 'id'>[] = questionnaireTemplates
          .filter(template => vendorIdMap.has(template.vendorIndex))
          .map((template) => ({
            vendorId: vendorIdMap.get(template.vendorIndex)!,
            templateName: template.templateName,
            status: template.status,
            questions: template.questions,
            responses: template.responses,
            sentDate: subDays(now, Math.floor(Math.random() * 60) + 30),
            completedDate: template.status === "completed" ? subDays(now, Math.floor(Math.random() * 30)) : undefined,
          }));

        insertedQuestionnaires = await db.insert(vendorQuestionnaires).values(questionnairesToInsert).returning();
        logger.info(`   ✅ Inserted ${insertedQuestionnaires.length} questionnaires`);
      } else {
        logger.info("⚠️  Questionnaires already exist, skipping...");
      }
    }

    // Summary
    logger.info("\n📈 Vendor Risk Seed Summary:");
    logger.info(`   • Vendors: ${insertedVendors.length}`);
    logger.info(`     - Active: ${insertedVendors.filter(v => v.status === 'active').length}`);
    logger.info(`     - Under Review: ${insertedVendors.filter(v => v.status === 'under_review').length}`);
    logger.info(`     - Suspended: ${insertedVendors.filter(v => v.status === 'suspended').length}`);
    logger.info(`     - Terminated: ${insertedVendors.filter(v => v.status === 'terminated').length}`);
    logger.info(`   • Risk Levels:`);
    logger.info(`     - Low: ${insertedVendors.filter(v => v.riskLevel === 'low').length}`);
    logger.info(`     - Medium: ${insertedVendors.filter(v => v.riskLevel === 'medium').length}`);
    logger.info(`     - High: ${insertedVendors.filter(v => v.riskLevel === 'high').length}`);
    logger.info(`     - Critical: ${insertedVendors.filter(v => v.riskLevel === 'critical').length}`);
    logger.info(`   • Assessments: ${insertedAssessments.length}`);
    logger.info(`   • Questionnaires: ${insertedQuestionnaires.length}`);
    logger.info("\n✅ Vendor risk management seed completed successfully!");

  } catch (error) {
    logger.error("❌ Error seeding vendor risk data:", error);
    throw error;
  }
}

export default seedVendorRiskData;
