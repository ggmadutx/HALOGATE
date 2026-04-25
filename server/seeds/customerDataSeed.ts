/**
 * Seed data for Customer Privacy Program
 * Comprehensive seed for consent records, RoPA records, and compliance calendar events
 * Designed for blockchain/crypto company context
 */

import { db } from "../db";
import { logger } from "../logger";
import {
  consentRecords,
  ropaRecords,
  complianceEvents,
  type InsertConsentRecord,
  type InsertRopaRecord,
  type InsertComplianceEvent,
} from "@shared/schema";

// ============================================
// CONSENT RECORDS - 18 sample records
// ============================================

const sampleConsentRecords: Omit<InsertConsentRecord, "id">[] = [
  // Marketing consent records
  {
    dataSubjectId: "DS-001",
    purpose: "marketing",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I agree to receive marketing communications including newsletters, product updates, and promotional offers via email.",
    version: "v2.1",
    collectionMethod: "web_form",
    collectionPoint: "/signup",
    preferences: { email: true, sms: false, push: true },
    grantedAt: new Date("2025-09-15T10:30:00Z"),
    expiresAt: new Date("2027-09-15T10:30:00Z"),
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  },
  {
    dataSubjectId: "DS-002",
    purpose: "marketing",
    status: "withdrawn",
    legalBasis: "consent",
    consentText:
      "I agree to receive marketing communications including newsletters, product updates, and promotional offers via email.",
    version: "v2.0",
    collectionMethod: "checkbox",
    collectionPoint: "/account/preferences",
    preferences: { email: false, sms: false, push: false },
    grantedAt: new Date("2025-06-20T14:45:00Z"),
    withdrawnAt: new Date("2025-11-10T09:15:00Z"),
    ipAddress: "10.0.0.45",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
  },
  {
    dataSubjectId: "DS-003",
    purpose: "marketing",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to receiving promotional materials and updates about new crypto products and services.",
    version: "v2.1",
    collectionMethod: "web_form",
    collectionPoint: "/onboarding/step-3",
    preferences: { email: true, sms: true, push: true },
    grantedAt: new Date("2025-10-01T08:00:00Z"),
    expiresAt: new Date("2027-10-01T08:00:00Z"),
    ipAddress: "172.16.0.50",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
  },

  // Analytics consent records
  {
    dataSubjectId: "DS-004",
    purpose: "analytics",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to the collection and processing of my usage data for platform analytics and service improvement purposes.",
    version: "v1.0",
    collectionMethod: "checkbox",
    collectionPoint: "/cookie-preferences",
    preferences: { performance: true, functional: true },
    grantedAt: new Date("2025-08-12T16:20:00Z"),
    expiresAt: new Date("2026-08-12T16:20:00Z"),
    ipAddress: "192.168.2.75",
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
  },
  {
    dataSubjectId: "DS-005",
    purpose: "analytics",
    status: "expired",
    legalBasis: "consent",
    consentText:
      "I consent to the collection of anonymized usage statistics to improve our blockchain services.",
    version: "v1.0",
    collectionMethod: "web_form",
    collectionPoint: "/privacy-center",
    preferences: { performance: true, functional: false },
    grantedAt: new Date("2024-11-01T12:00:00Z"),
    expiresAt: new Date("2025-11-01T12:00:00Z"),
    ipAddress: "203.0.113.50",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  },
  {
    dataSubjectId: "DS-006",
    purpose: "analytics",
    status: "pending",
    legalBasis: "consent",
    consentText: "I consent to analytics tracking for service optimization.",
    version: "v2.0",
    collectionMethod: "checkbox",
    collectionPoint: "/settings/privacy",
    preferences: null,
    ipAddress: "198.51.100.25",
    userAgent: "Mozilla/5.0 (Android 13; Mobile)",
  },

  // Personalization consent records
  {
    dataSubjectId: "DS-007",
    purpose: "personalization",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I agree to personalized content and recommendations based on my trading activity and portfolio preferences.",
    version: "v1.0",
    collectionMethod: "web_form",
    collectionPoint: "/dashboard/customize",
    preferences: { recommendations: true, dashboardCustomization: true },
    grantedAt: new Date("2025-07-22T11:30:00Z"),
    expiresAt: new Date("2027-07-22T11:30:00Z"),
    ipAddress: "192.0.2.100",
    userAgent: "Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)",
  },
  {
    dataSubjectId: "DS-008",
    purpose: "personalization",
    status: "denied",
    legalBasis: "consent",
    consentText: "I agree to personalized content and recommendations based on my activity.",
    version: "v1.0",
    collectionMethod: "checkbox",
    collectionPoint: "/onboarding/preferences",
    preferences: { recommendations: false, dashboardCustomization: false },
    ipAddress: "203.0.113.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  },

  // Third-party sharing consent records
  {
    dataSubjectId: "DS-009",
    purpose: "third_party_sharing",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to sharing my data with trusted third-party partners for enhanced services including fiat on-ramp providers and DeFi protocols.",
    version: "v2.0",
    collectionMethod: "web_form",
    collectionPoint: "/integrations/connect",
    preferences: { fiatProviders: true, defiProtocols: true, analyticsPartners: false },
    grantedAt: new Date("2025-08-30T15:45:00Z"),
    expiresAt: new Date("2026-08-30T15:45:00Z"),
    ipAddress: "10.10.10.50",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    proofOfConsent: "consent_recording_ref_2025083015450",
  },
  {
    dataSubjectId: "DS-010",
    purpose: "third_party_sharing",
    status: "withdrawn",
    legalBasis: "consent",
    consentText: "I consent to sharing my data with third-party service providers.",
    version: "v1.0",
    collectionMethod: "verbal",
    collectionPoint: "customer_support_call",
    preferences: { fiatProviders: false, defiProtocols: false },
    grantedAt: new Date("2025-05-15T10:00:00Z"),
    withdrawnAt: new Date("2025-10-20T14:30:00Z"),
    proofOfConsent: "call_recording_ref_20250515",
  },

  // KYC Verification consent records
  {
    dataSubjectId: "DS-011",
    purpose: "kyc_verification",
    status: "granted",
    legalBasis: "legal_obligation",
    consentText:
      "I consent to the processing of my identity documents and personal information for KYC/AML verification as required by applicable regulations.",
    version: "v3.0",
    collectionMethod: "web_form",
    collectionPoint: "/kyc/submit",
    preferences: { documentRetention: true, thirdPartyVerification: true },
    grantedAt: new Date("2025-09-05T09:00:00Z"),
    ipAddress: "172.20.0.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    proofOfConsent: "kyc_consent_screenshot_DS011",
  },
  {
    dataSubjectId: "DS-012",
    purpose: "kyc_verification",
    status: "granted",
    legalBasis: "legal_obligation",
    consentText:
      "I acknowledge and consent to identity verification processing for regulatory compliance purposes.",
    version: "v3.0",
    collectionMethod: "written",
    collectionPoint: "institutional_onboarding",
    preferences: { documentRetention: true, thirdPartyVerification: true },
    grantedAt: new Date("2025-10-10T14:00:00Z"),
    proofOfConsent: "signed_agreement_DS012.pdf",
  },

  // Wallet Linking consent records
  {
    dataSubjectId: "DS-013",
    purpose: "wallet_linking",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to linking my external wallet addresses to my account for portfolio tracking and transaction monitoring.",
    version: "v1.0",
    collectionMethod: "web_form",
    collectionPoint: "/wallets/connect",
    preferences: { multiChain: true, historicalSync: true },
    grantedAt: new Date("2025-11-01T16:00:00Z"),
    expiresAt: new Date("2027-11-01T16:00:00Z"),
    ipAddress: "192.168.5.25",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
  },
  {
    dataSubjectId: "DS-014",
    purpose: "wallet_linking",
    status: "pending",
    legalBasis: "consent",
    consentText: "I consent to wallet address association for enhanced platform features.",
    version: "v1.0",
    collectionMethod: "checkbox",
    collectionPoint: "/connect-wallet",
    preferences: null,
    ipAddress: "10.20.30.40",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
  },

  // Cross-border transfer consent records
  {
    dataSubjectId: "DS-015",
    purpose: "cross_border_transfer",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to the transfer of my personal data to our service providers located outside the European Economic Area, subject to appropriate safeguards including Standard Contractual Clauses.",
    version: "v2.0",
    collectionMethod: "web_form",
    collectionPoint: "/account/data-transfers",
    preferences: { usTransfer: true, asiaTransfer: false },
    grantedAt: new Date("2025-08-15T10:30:00Z"),
    expiresAt: new Date("2027-08-15T10:30:00Z"),
    ipAddress: "185.220.100.50",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    proofOfConsent: "transfer_consent_confirmation_DS015",
  },

  // Biometric processing consent records
  {
    dataSubjectId: "DS-016",
    purpose: "biometric_processing",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to the processing of my biometric data (facial recognition) for enhanced account security and identity verification.",
    version: "v1.0",
    collectionMethod: "web_form",
    collectionPoint: "/security/biometrics",
    preferences: { facialRecognition: true, fingerprint: false },
    grantedAt: new Date("2025-09-20T13:00:00Z"),
    expiresAt: new Date("2026-09-20T13:00:00Z"),
    ipAddress: "192.168.10.100",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
    proofOfConsent: "biometric_consent_video_DS016",
  },

  // Profiling consent records
  {
    dataSubjectId: "DS-017",
    purpose: "profiling",
    status: "granted",
    legalBasis: "consent",
    consentText:
      "I consent to profiling activities to assess my risk profile, trading behavior, and suitability for advanced trading features.",
    version: "v1.0",
    collectionMethod: "checkbox",
    collectionPoint: "/trading/advanced-features",
    preferences: { riskProfiling: true, behavioralAnalysis: true },
    grantedAt: new Date("2025-10-05T11:00:00Z"),
    expiresAt: new Date("2027-10-05T11:00:00Z"),
    ipAddress: "172.16.50.25",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
  },

  // Automated decisions consent records
  {
    dataSubjectId: "DS-018",
    purpose: "automated_decisions",
    status: "withdrawn",
    legalBasis: "consent",
    consentText:
      "I consent to automated decision-making processes for transaction approvals and account limits based on my verified identity and activity history.",
    version: "v1.0",
    collectionMethod: "web_form",
    collectionPoint: "/account/automation",
    preferences: { transactionApprovals: false, limitAdjustments: false },
    grantedAt: new Date("2025-06-01T09:00:00Z"),
    withdrawnAt: new Date("2025-12-01T16:30:00Z"),
    ipAddress: "203.0.113.200",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  },
];

// ============================================
// ROPA RECORDS - 12 sample processing activities
// ============================================

const sampleRopaRecords: Omit<InsertRopaRecord, "id">[] = [
  {
    processingActivityName: "Customer Account Management",
    description:
      "Processing of customer personal data for account creation, maintenance, authentication, and profile management on the crypto exchange platform.",
    department: "Customer Operations",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "dataprotection@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    representativeContact: "eu-rep@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "account_holders", "traders"],
    categoriesOfPersonalData: [
      "name",
      "email",
      "phone",
      "date_of_birth",
      "address",
      "nationality",
      "wallet_addresses",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for the performance of the service agreement with the customer",
    processingPurposes: [
      "account_creation",
      "authentication",
      "profile_management",
      "customer_communication",
    ],
    categoriesOfRecipients: ["internal_teams", "cloud_providers", "email_service_providers"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "7 years after account closure",
    retentionJustification:
      "Regulatory requirement for financial record retention under AML regulations",
    technicalMeasures: [
      "encryption_at_rest",
      "encryption_in_transit",
      "access_controls",
      "mfa",
      "audit_logging",
    ],
    organizationalMeasures: [
      "privacy_training",
      "access_reviews",
      "data_handling_policy",
      "incident_response_plan",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-06-01"),
  },
  {
    processingActivityName: "KYC/AML Verification",
    description:
      "Identity verification and anti-money laundering checks including document verification, sanctions screening, PEP checks, and ongoing transaction monitoring.",
    department: "Compliance",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "compliance@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    representativeContact: "eu-rep@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "beneficial_owners", "authorized_representatives"],
    categoriesOfPersonalData: [
      "identity_documents",
      "biometric_data",
      "proof_of_address",
      "source_of_funds",
      "tax_identification",
    ],
    specialCategoryData: true,
    specialCategoryTypes: ["biometric"],
    legalBasis: "legal_obligation",
    legalBasisDescription:
      "Processing required under MiCA, 5AMLD/6AMLD, and local financial regulations",
    processingPurposes: [
      "identity_verification",
      "sanctions_screening",
      "pep_checks",
      "risk_assessment",
      "regulatory_reporting",
    ],
    categoriesOfRecipients: [
      "kyc_providers",
      "sanctions_databases",
      "regulators",
      "law_enforcement",
    ],
    thirdCountryTransfers: true,
    transferCountries: ["United States", "United Kingdom"],
    transferSafeguards: "scc",
    retentionPeriod: "10 years after relationship termination",
    retentionJustification:
      "MiCA and AML directive requirements for customer due diligence records",
    technicalMeasures: [
      "encryption_at_rest",
      "pseudonymization",
      "access_controls",
      "secure_document_storage",
      "audit_trails",
    ],
    organizationalMeasures: [
      "aml_training",
      "four_eyes_principle",
      "compliance_procedures",
      "regular_audits",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
    dpiaId: "DPIA-KYC-2025-001",
    nextReviewDate: new Date("2026-03-01"),
  },
  {
    processingActivityName: "Transaction Monitoring",
    description:
      "Real-time and batch monitoring of cryptocurrency and fiat transactions for suspicious activity detection, compliance with travel rule, and regulatory reporting.",
    department: "Compliance",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "compliance@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "transaction_counterparties"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "transaction_amounts",
      "transaction_timestamps",
      "ip_addresses",
      "device_fingerprints",
    ],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription: "Required under MiCA Travel Rule and anti-money laundering regulations",
    processingPurposes: [
      "suspicious_activity_detection",
      "travel_rule_compliance",
      "regulatory_reporting",
      "fraud_prevention",
    ],
    categoriesOfRecipients: ["blockchain_analytics_providers", "counterparty_vasps", "regulators"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "10 years from transaction date",
    retentionJustification: "AML regulations require retention of transaction records",
    technicalMeasures: [
      "real_time_monitoring",
      "machine_learning_detection",
      "blockchain_analytics",
      "encrypted_storage",
    ],
    organizationalMeasures: [
      "compliance_procedures",
      "alert_investigation_process",
      "escalation_protocols",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
    dpiaId: "DPIA-TXN-MON-2025-001",
    nextReviewDate: new Date("2026-03-01"),
  },
  {
    processingActivityName: "Marketing Communications",
    description:
      "Processing of customer data for marketing purposes including newsletters, promotional campaigns, product announcements, and personalized recommendations.",
    department: "Marketing",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "marketing@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "newsletter_subscribers", "prospects"],
    categoriesOfPersonalData: ["name", "email", "marketing_preferences", "engagement_metrics"],
    specialCategoryData: false,
    legalBasis: "consent",
    legalBasisDescription:
      "Processing based on explicit opt-in consent for marketing communications",
    processingPurposes: [
      "newsletter_delivery",
      "promotional_campaigns",
      "product_announcements",
      "personalized_recommendations",
    ],
    categoriesOfRecipients: ["email_service_providers", "analytics_platforms"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "Until consent withdrawal + 30 days",
    retentionJustification:
      "Retained only while consent is valid; removed within 30 days of withdrawal",
    technicalMeasures: [
      "consent_management",
      "preference_center",
      "unsubscribe_mechanisms",
      "data_minimization",
    ],
    organizationalMeasures: [
      "marketing_guidelines",
      "consent_verification",
      "suppression_list_management",
    ],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-09-01"),
  },
  {
    processingActivityName: "Employee Data Processing",
    description:
      "Processing of employee personal data for HR management, payroll, benefits administration, performance management, and workplace compliance.",
    department: "Human Resources",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "hr@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["employees", "contractors", "job_applicants"],
    categoriesOfPersonalData: [
      "name",
      "contact_details",
      "national_id",
      "bank_details",
      "salary_information",
      "performance_data",
    ],
    specialCategoryData: true,
    specialCategoryTypes: ["health"],
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for employment contract performance and legal obligations",
    processingPurposes: [
      "payroll",
      "benefits_administration",
      "performance_management",
      "legal_compliance",
      "training_records",
    ],
    categoriesOfRecipients: [
      "payroll_providers",
      "benefits_providers",
      "tax_authorities",
      "pension_providers",
    ],
    thirdCountryTransfers: false,
    retentionPeriod: "7 years after employment termination",
    retentionJustification: "Legal requirements for employment and tax records retention",
    technicalMeasures: [
      "access_controls",
      "encrypted_storage",
      "role_based_access",
      "audit_logging",
    ],
    organizationalMeasures: [
      "hr_policies",
      "confidentiality_agreements",
      "background_checks",
      "training_programs",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-06-01"),
  },
  {
    processingActivityName: "Vendor Management",
    description:
      "Processing of vendor and third-party service provider data for procurement, contract management, due diligence, and ongoing relationship management.",
    department: "Procurement",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "procurement@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["vendor_contacts", "supplier_representatives"],
    categoriesOfPersonalData: [
      "business_contact_details",
      "contractual_information",
      "due_diligence_records",
    ],
    specialCategoryData: false,
    legalBasis: "legitimate_interests",
    legalBasisDescription:
      "Legitimate interest in managing vendor relationships and ensuring service quality",
    legitimateInterestAssessment:
      "LIA completed - vendor management is necessary for business operations; minimal privacy impact on business contacts",
    processingPurposes: [
      "vendor_onboarding",
      "contract_management",
      "due_diligence",
      "payment_processing",
      "performance_monitoring",
    ],
    categoriesOfRecipients: ["internal_teams", "auditors"],
    thirdCountryTransfers: false,
    retentionPeriod: "Duration of contract + 6 years",
    retentionJustification: "Contract law statute of limitations and audit requirements",
    technicalMeasures: ["access_controls", "contract_management_system", "secure_storage"],
    organizationalMeasures: [
      "vendor_assessment_process",
      "contract_review_procedures",
      "regular_vendor_reviews",
    ],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-12-01"),
  },
  {
    processingActivityName: "Wallet Analytics and Risk Scoring",
    description:
      "On-chain analysis of wallet addresses for risk scoring, sanctions screening, and compliance with MiCA requirements for crypto-asset transactions.",
    department: "Compliance",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "compliance@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "transaction_counterparties"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "transaction_history",
      "risk_scores",
      "sanctions_flags",
    ],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription: "Required under MiCA and AML regulations for CASP operations",
    processingPurposes: [
      "risk_assessment",
      "sanctions_screening",
      "compliance_monitoring",
      "fraud_detection",
    ],
    categoriesOfRecipients: ["chainalysis", "elliptic", "regulators"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "10 years from analysis date",
    retentionJustification: "AML record retention requirements",
    technicalMeasures: [
      "blockchain_analytics_integration",
      "automated_screening",
      "secure_api_connections",
      "encrypted_storage",
    ],
    organizationalMeasures: [
      "risk_assessment_procedures",
      "escalation_protocols",
      "analyst_training",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
    dpiaId: "DPIA-WALLET-2025-001",
    nextReviewDate: new Date("2026-03-01"),
  },
  {
    processingActivityName: "Customer Support",
    description:
      "Processing of customer data for support ticket management, inquiry resolution, and service quality improvement.",
    department: "Customer Support",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "support@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "platform_users"],
    categoriesOfPersonalData: [
      "name",
      "email",
      "account_id",
      "support_history",
      "chat_transcripts",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary to provide customer support as part of service agreement",
    processingPurposes: [
      "ticket_resolution",
      "inquiry_handling",
      "service_improvement",
      "quality_assurance",
    ],
    categoriesOfRecipients: ["support_platform_provider", "internal_teams"],
    thirdCountryTransfers: false,
    retentionPeriod: "3 years after ticket closure",
    retentionJustification: "Customer service quality and dispute resolution requirements",
    technicalMeasures: ["ticketing_system_security", "access_controls", "chat_encryption"],
    organizationalMeasures: ["support_training", "quality_monitoring", "escalation_procedures"],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-09-01"),
  },
  {
    processingActivityName: "Stablecoin Reserve Reporting",
    description:
      "Processing and reporting of reserve asset data for stablecoin issuance in compliance with MiCA requirements for asset-referenced tokens.",
    department: "Treasury",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "treasury@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["token_holders", "institutional_investors"],
    categoriesOfPersonalData: ["holder_addresses", "holding_amounts", "redemption_records"],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription: "MiCA requirements for asset-referenced token issuers",
    processingPurposes: ["reserve_attestation", "regulatory_reporting", "holder_communication"],
    categoriesOfRecipients: ["auditors", "regulators", "custodians"],
    thirdCountryTransfers: false,
    retentionPeriod: "10 years from report date",
    retentionJustification: "MiCA regulatory record retention",
    technicalMeasures: ["secure_reporting_systems", "encrypted_storage", "access_controls"],
    organizationalMeasures: ["attestation_procedures", "audit_trail", "segregation_of_duties"],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-06-01"),
  },
  {
    processingActivityName: "ICT Risk Management",
    description:
      "Processing of system and user data for ICT risk management, incident detection, and digital operational resilience testing under DORA requirements.",
    department: "Information Security",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "security@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["employees", "system_users", "administrators"],
    categoriesOfPersonalData: ["user_ids", "access_logs", "security_events", "system_activities"],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription: "Required under DORA for ICT risk management framework",
    processingPurposes: [
      "security_monitoring",
      "incident_detection",
      "resilience_testing",
      "vulnerability_management",
    ],
    categoriesOfRecipients: ["siem_providers", "security_auditors", "regulators"],
    thirdCountryTransfers: false,
    retentionPeriod: "5 years from event date",
    retentionJustification: "DORA requirements for ICT incident records",
    technicalMeasures: ["siem", "intrusion_detection", "log_aggregation", "automated_alerting"],
    organizationalMeasures: [
      "incident_response_plan",
      "security_training",
      "penetration_testing",
      "tabletop_exercises",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
    dpiaId: "DPIA-ICT-2025-001",
    nextReviewDate: new Date("2026-01-01"),
  },
  {
    processingActivityName: "DAO Governance Participation",
    description:
      "Processing of participant data for decentralized governance voting, proposal management, and community participation tracking.",
    department: "Product",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "product@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["token_holders", "governance_participants"],
    categoriesOfPersonalData: ["wallet_addresses", "voting_history", "proposal_submissions"],
    specialCategoryData: false,
    legalBasis: "consent",
    legalBasisDescription: "Consent-based participation in governance activities",
    processingPurposes: ["governance_voting", "proposal_management", "participation_tracking"],
    categoriesOfRecipients: ["governance_platform_providers"],
    thirdCountryTransfers: false,
    retentionPeriod: "Duration of governance participation + 2 years",
    retentionJustification: "Governance record integrity and dispute resolution",
    technicalMeasures: ["on_chain_voting", "signature_verification", "audit_trail"],
    organizationalMeasures: ["governance_procedures", "proposal_review_process"],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-12-01"),
  },
  {
    processingActivityName: "Regulatory Reporting and Submissions",
    description:
      "Preparation and submission of regulatory reports to supervisory authorities including MiCA notifications, suspicious activity reports, and periodic compliance filings.",
    department: "Compliance",
    role: "controller",
    controllerName: "CryptoVault Exchange Ltd",
    controllerContact: "regulatory@cryptovault.example",
    dpoContact: "dpo@cryptovault.example",
    categoriesOfDataSubjects: ["customers", "employees", "transaction_parties"],
    categoriesOfPersonalData: [
      "aggregated_data",
      "suspicious_activity_details",
      "compliance_metrics",
    ],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription: "Required regulatory reporting under MiCA, DORA, and AML directives",
    processingPurposes: [
      "regulatory_compliance",
      "suspicious_activity_reporting",
      "periodic_filings",
      "audit_support",
    ],
    categoriesOfRecipients: ["regulators", "fiu", "supervisory_authorities"],
    thirdCountryTransfers: false,
    retentionPeriod: "10 years from submission",
    retentionJustification: "Regulatory record retention requirements",
    technicalMeasures: ["secure_submission_channels", "encrypted_storage", "access_controls"],
    organizationalMeasures: ["reporting_procedures", "review_workflows", "quality_checks"],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
    nextReviewDate: new Date("2026-03-01"),
  },
];

// ============================================
// COMPLIANCE CALENDAR EVENTS - 25 events
// ============================================

const sampleComplianceEvents: Omit<InsertComplianceEvent, "id">[] = [
  // MiCA Transition Deadlines
  {
    title: "MiCA Full Application - CASPs",
    description:
      "Markets in Crypto-Assets Regulation fully applies to Crypto-Asset Service Providers. All CASPs must be authorized under MiCA to continue operations in the EU.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-06-30"),
    isAllDay: true,
    isRecurring: false,
    status: "upcoming",
  },
  {
    title: "MiCA Stablecoin Compliance Deadline",
    description:
      "Asset-referenced token and e-money token issuers must fully comply with MiCA reserve requirements and operational standards.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-06-30"),
    isAllDay: true,
    isRecurring: false,
    status: "upcoming",
  },
  {
    title: "MiCA Authorization Application Submission",
    description:
      "Final deadline to submit CASP authorization application to competent authority to ensure approval before transition period ends.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-03-31"),
    isAllDay: true,
    isRecurring: false,
    status: "upcoming",
  },
  {
    title: "MiCA Travel Rule Implementation Review",
    description:
      "Internal review of travel rule implementation including VASP connectivity, data fields, and threshold monitoring.",
    eventType: "policy_review",
    startDate: new Date("2026-02-15"),
    isAllDay: true,
    isRecurring: false,
    status: "upcoming",
  },

  // DORA Compliance Deadlines
  {
    title: "DORA Full Application Date",
    description:
      "Digital Operational Resilience Act becomes fully applicable. All financial entities must have ICT risk management frameworks, incident reporting, and resilience testing in place.",
    eventType: "compliance_deadline",
    startDate: new Date("2025-01-17"),
    isAllDay: true,
    isRecurring: false,
    status: "completed",
  },
  {
    title: "DORA Third-Party ICT Provider Register Update",
    description:
      "Quarterly update of the register of third-party ICT service providers including contractual arrangements and criticality assessments.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-04-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    status: "upcoming",
  },
  {
    title: "DORA Threat-Led Penetration Testing",
    description:
      "Annual TLPT exercise as required for significant financial entities under DORA. Engage approved testing provider.",
    eventType: "audit",
    startDate: new Date("2026-05-01"),
    endDate: new Date("2026-05-31"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "DORA ICT Incident Reporting Drill",
    description:
      "Tabletop exercise to test ICT incident classification and reporting procedures within 4-hour and 24-hour windows.",
    eventType: "training_deadline",
    startDate: new Date("2026-03-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=6;BYMONTH=3,9",
    status: "upcoming",
  },

  // SOC 2 Audit Dates
  {
    title: "SOC 2 Type II Audit - Fieldwork Start",
    description:
      "External auditor begins SOC 2 Type II fieldwork examining security, availability, and confidentiality controls over the audit period.",
    eventType: "audit",
    startDate: new Date("2026-02-01"),
    endDate: new Date("2026-02-28"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "SOC 2 Evidence Collection Deadline",
    description:
      "All control evidence and documentation must be compiled for SOC 2 audit submission. Coordinate with all control owners.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-01-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "SOC 2 Report Issuance Expected",
    description:
      "Expected date for receipt of final SOC 2 Type II audit report from external auditors.",
    eventType: "audit",
    startDate: new Date("2026-04-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },

  // ISO 27001 Recertification
  {
    title: "ISO 27001 Surveillance Audit",
    description:
      "Annual surveillance audit by certification body to maintain ISO 27001 certification. Prepare ISMS documentation and control evidence.",
    eventType: "audit",
    startDate: new Date("2026-07-15"),
    endDate: new Date("2026-07-17"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "ISO 27001 Recertification Audit",
    description:
      "Three-year recertification audit for ISO 27001. Full scope assessment of ISMS including all Annex A controls.",
    eventType: "audit",
    startDate: new Date("2027-07-01"),
    endDate: new Date("2027-07-05"),
    isAllDay: false,
    isRecurring: false,
    status: "upcoming",
  },
  {
    title: "ISO 27001 Management Review Meeting",
    description:
      "Annual ISMS management review covering security objectives, risk treatment plans, audit findings, and continuous improvement.",
    eventType: "policy_review",
    startDate: new Date("2026-06-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },

  // GDPR Annual Reviews
  {
    title: "GDPR Article 30 RoPA Annual Review",
    description:
      "Annual review and update of Records of Processing Activities to ensure accuracy and completeness of all processing activity documentation.",
    eventType: "policy_review",
    startDate: new Date("2026-01-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "Data Protection Impact Assessment Review",
    description:
      "Annual review of existing DPIAs for high-risk processing activities. Update assessments for any processing changes.",
    eventType: "policy_review",
    startDate: new Date("2026-03-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "Vendor Data Processing Agreement Review",
    description:
      "Annual review of all Data Processing Agreements with third-party processors. Verify SCC updates and transfer impact assessments.",
    eventType: "vendor_assessment",
    startDate: new Date("2026-04-01"),
    endDate: new Date("2026-04-30"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "Privacy Notice Annual Update",
    description:
      "Annual review and update of external privacy notices and internal privacy policies to reflect current processing activities.",
    eventType: "policy_review",
    startDate: new Date("2026-02-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },

  // Privacy Training Deadlines
  {
    title: "Annual Privacy Awareness Training",
    description:
      "Mandatory privacy and data protection awareness training for all employees. Track completion rates and issue reminders.",
    eventType: "training_deadline",
    startDate: new Date("2026-01-31"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "DSAR Handling Training - Customer Support",
    description:
      "Specialized training for customer support team on Data Subject Access Request identification, escalation, and handling procedures.",
    eventType: "training_deadline",
    startDate: new Date("2026-02-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=6;BYMONTH=2,8",
    status: "upcoming",
  },
  {
    title: "Incident Response Tabletop Exercise",
    description:
      "Privacy incident response tabletop exercise for the incident response team. Practice breach notification procedures and timelines.",
    eventType: "training_deadline",
    startDate: new Date("2026-05-20"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=6;BYMONTH=5,11",
    status: "upcoming",
  },

  // Policy Review Dates
  {
    title: "Information Security Policy Annual Review",
    description:
      "Annual review of information security policy suite including acceptable use, access control, and incident response policies.",
    eventType: "policy_review",
    startDate: new Date("2026-01-01"),
    endDate: new Date("2026-01-31"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },
  {
    title: "AML/KYC Policy Review",
    description:
      "Annual review of anti-money laundering and KYC policies to incorporate regulatory updates and lessons learned.",
    eventType: "policy_review",
    startDate: new Date("2026-03-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    status: "upcoming",
  },

  // Quarterly Board Reporting
  {
    title: "Q1 2026 Board Compliance Report",
    description:
      "Quarterly compliance and privacy program status report to the Board of Directors including KPIs, incidents, and regulatory updates.",
    eventType: "custom",
    startDate: new Date("2026-04-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "board_report",
    status: "upcoming",
  },
  {
    title: "Q2 2026 Board Compliance Report",
    description:
      "Quarterly compliance and privacy program status report to the Board of Directors including KPIs, incidents, and regulatory updates.",
    eventType: "custom",
    startDate: new Date("2026-07-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "board_report",
    status: "upcoming",
  },
];

// ============================================
// SEED FUNCTION
// ============================================

export async function seedCustomerData(): Promise<{
  consent: { seeded: number; skipped: number };
  ropa: { seeded: number; skipped: number };
  calendar: { seeded: number; skipped: number };
}> {
  logger.info("[Seed] Starting customer data seeding...");

  const results = {
    consent: { seeded: 0, skipped: 0 },
    ropa: { seeded: 0, skipped: 0 },
    calendar: { seeded: 0, skipped: 0 },
  };

  // Seed Consent Records
  logger.info("[Seed] Seeding consent records...");
  for (const record of sampleConsentRecords) {
    try {
      const existing = await db.query.consentRecords.findFirst({
        where: (cr, { and, eq }) =>
          and(eq(cr.dataSubjectId, record.dataSubjectId), eq(cr.purpose, record.purpose)),
      });

      if (existing) {
        logger.info(
          `[Seed] Consent record already exists: ${record.dataSubjectId} - ${record.purpose}`,
        );
        results.consent.skipped++;
        continue;
      }

      await db.insert(consentRecords).values(record as any);
      logger.info(`[Seed] Created consent record: ${record.dataSubjectId} - ${record.purpose}`);
      results.consent.seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed consent record: ${record.dataSubjectId}`, error);
    }
  }

  // Seed RoPA Records
  logger.info("[Seed] Seeding RoPA records...");
  for (const record of sampleRopaRecords) {
    try {
      const existing = await db.query.ropaRecords.findFirst({
        where: (rr, { eq }) => eq(rr.processingActivityName, record.processingActivityName),
      });

      if (existing) {
        logger.info(
          `[Seed] RoPA record already exists: ${record.processingActivityName.substring(0, 40)}...`,
        );
        results.ropa.skipped++;
        continue;
      }

      await db.insert(ropaRecords).values(record as any);
      logger.info(
        `[Seed] Created RoPA record: ${record.processingActivityName.substring(0, 40)}...`,
      );
      results.ropa.seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed RoPA record: ${record.processingActivityName}`, error);
    }
  }

  // Seed Compliance Calendar Events
  logger.info("[Seed] Seeding compliance calendar events...");
  for (const event of sampleComplianceEvents) {
    try {
      const existing = await db.query.complianceEvents.findFirst({
        where: (ce, { and, eq }) =>
          and(eq(ce.title, event.title), eq(ce.startDate, event.startDate)),
      });

      if (existing) {
        logger.info(`[Seed] Calendar event already exists: ${event.title.substring(0, 40)}...`);
        results.calendar.skipped++;
        continue;
      }

      await db.insert(complianceEvents).values(event as any);
      logger.info(`[Seed] Created calendar event: ${event.title.substring(0, 40)}...`);
      results.calendar.seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed calendar event: ${event.title}`, error);
    }
  }

  logger.info("[Seed] Customer data seeding complete.");
  logger.info(
    `[Seed] Consent records - Seeded: ${results.consent.seeded}, Skipped: ${results.consent.skipped}`,
  );
  logger.info(
    `[Seed] RoPA records - Seeded: ${results.ropa.seeded}, Skipped: ${results.ropa.skipped}`,
  );
  logger.info(
    `[Seed] Calendar events - Seeded: ${results.calendar.seeded}, Skipped: ${results.calendar.skipped}`,
  );

  return results;
}
