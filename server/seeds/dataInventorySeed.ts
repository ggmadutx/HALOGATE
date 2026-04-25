/**
 * Data Inventory Seed
 * Comprehensive seed for data assets, data flows, and ROPA records
 * Designed for blockchain/crypto company compliance portal
 */

import { db } from "../db";
import { logger } from "../logger";
import {
  dataInventory,
  dataFlowConnections,
  ropaRecords,
  type InsertDataInventoryItem,
  type InsertDataFlowConnection,
  type InsertRopaRecord,
} from "@shared/schema";

// ============================================
// DATA INVENTORY ITEMS - 25 sample records
// ============================================

const sampleDataInventoryItems: Omit<InsertDataInventoryItem, "id">[] = [
  // Customer Personal Data Category
  {
    category: "Customer Personal Data",
    dataType: "Customer Identity Information",
    examples: "Full name, email address, phone number, residential address, date of birth",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "7 years after account closure",
    legalBasis: "Contract performance and legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "Account creation, identity verification, customer communication, regulatory compliance",
  },
  {
    category: "Customer Personal Data",
    dataType: "Wallet Addresses",
    examples: "Ethereum addresses, Bitcoin addresses, Polygon addresses, Solana public keys",
    storageLocation: "hybrid",
    classification: "internal",
    retentionPeriod: "Permanent (blockchain immutability)",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Transaction execution, portfolio tracking, compliance monitoring",
  },
  {
    category: "Customer Personal Data",
    dataType: "Account Credentials",
    examples: "Hashed passwords, 2FA secrets, recovery keys, session tokens",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "Duration of account + 30 days",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Authentication, account security, access control",
  },
  {
    category: "Customer Personal Data",
    dataType: "Customer Communication Records",
    examples: "Support tickets, email correspondence, chat logs, phone call recordings",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "5 years from last interaction",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Customer support, dispute resolution, service improvement",
  },

  // Transaction Data Category
  {
    category: "Transaction Data",
    dataType: "Blockchain Transaction Records",
    examples:
      "Transaction hashes, gas fees, block numbers, smart contract interactions, token transfers",
    storageLocation: "on_chain",
    classification: "internal",
    retentionPeriod: "Permanent (blockchain immutability)",
    legalBasis: "Contract performance",
    dataController: "Distributed (public blockchain)",
    processingPurpose: "Transaction execution, portfolio valuation, tax reporting",
  },
  {
    category: "Transaction Data",
    dataType: "Fiat Transfer Records",
    examples: "Bank account details, wire transfer records, credit card transactions, ACH payments",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "7 years for tax/regulatory compliance",
    legalBasis: "Legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Fiat on/off-ramp, AML compliance, financial reporting",
  },
  {
    category: "Transaction Data",
    dataType: "Order History",
    examples: "Buy/sell orders, limit orders, stop orders, order timestamps, execution prices",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "7 years",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Trade execution, historical reporting, dispute resolution",
  },
  {
    category: "Transaction Data",
    dataType: "DeFi Protocol Interactions",
    examples:
      "Liquidity pool deposits, yield farming positions, lending/borrowing records, staking transactions",
    storageLocation: "hybrid",
    classification: "internal",
    retentionPeriod: "Permanent (blockchain) + 5 years (metadata)",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd / Protocol DAOs",
    processingPurpose: "DeFi service delivery, yield tracking, risk monitoring",
  },

  // KYC/AML Data Category
  {
    category: "KYC/AML Data",
    dataType: "Identity Documents",
    examples: "Passport scans, driver's license, national ID, utility bills, bank statements",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "5 years after business relationship ends",
    legalBasis: "Legal obligation (AML regulations)",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Customer due diligence, identity verification, regulatory compliance",
  },
  {
    category: "KYC/AML Data",
    dataType: "Verification Records",
    examples:
      "Liveness check results, document authenticity scores, PEP/sanctions screening results",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "5 years after verification",
    legalBasis: "Legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "AML compliance, risk assessment, audit trail",
  },
  {
    category: "KYC/AML Data",
    dataType: "Source of Funds Documentation",
    examples:
      "Employment verification, business ownership documents, inheritance records, investment statements",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "5 years after last transaction",
    legalBasis: "Legal obligation (AML regulations)",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "Enhanced due diligence, large transaction justification, regulatory reporting",
  },
  {
    category: "KYC/AML Data",
    dataType: "Transaction Monitoring Alerts",
    examples:
      "Suspicious activity reports, threshold alerts, pattern detection flags, investigation notes",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "7 years",
    legalBasis: "Legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "AML monitoring, regulatory reporting, law enforcement cooperation",
  },

  // Marketing Data Category
  {
    category: "Marketing Data",
    dataType: "Marketing Preferences",
    examples:
      "Email opt-in status, SMS preferences, push notification settings, channel preferences",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "Duration of consent + 2 years",
    legalBasis: "Consent",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Marketing communications, preference management, consent compliance",
  },
  {
    category: "Marketing Data",
    dataType: "Consent Records",
    examples: "Consent timestamps, consent versions, withdrawal records, proof of consent",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "7 years for legal defense",
    legalBasis: "Legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Consent management, regulatory compliance, legal defense",
  },
  {
    category: "Marketing Data",
    dataType: "Campaign Analytics",
    examples: "Email open rates, click-through rates, conversion metrics, A/B test results",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "3 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Marketing optimization, ROI measurement, campaign planning",
  },
  {
    category: "Marketing Data",
    dataType: "Referral Program Data",
    examples: "Referral codes, referrer/referee relationships, bonus calculations, payout records",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "5 years",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Referral tracking, bonus distribution, fraud prevention",
  },

  // Employee Data Category
  {
    category: "Employee Data",
    dataType: "HR Records",
    examples: "Employment contracts, salary information, performance reviews, disciplinary records",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "7 years after employment ends",
    legalBasis: "Contract performance and legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "HR management, payroll processing, legal compliance",
  },
  {
    category: "Employee Data",
    dataType: "Access Logs",
    examples:
      "System login records, VPN connections, database queries, admin actions, file access logs",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "2 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Security monitoring, insider threat detection, audit compliance",
  },
  {
    category: "Employee Data",
    dataType: "Training Records",
    examples:
      "Compliance training completion, security awareness certifications, professional development logs",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "Duration of employment + 3 years",
    legalBasis: "Legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Training compliance, professional development, regulatory audits",
  },
  {
    category: "Employee Data",
    dataType: "Background Check Results",
    examples: "Criminal record checks, credit checks, employment verification, reference checks",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "Duration of employment + 1 year",
    legalBasis: "Consent and legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Pre-employment screening, regulatory compliance, risk management",
  },

  // Vendor Data Category
  {
    category: "Vendor Data",
    dataType: "Vendor Contracts",
    examples: "Service agreements, DPAs, NDAs, SLAs, pricing terms, contract amendments",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "10 years after contract expiration",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Vendor management, contract enforcement, audit compliance",
  },
  {
    category: "Vendor Data",
    dataType: "Due Diligence Records",
    examples:
      "Security questionnaires, SOC 2 reports, penetration test results, compliance certifications",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of relationship + 5 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Vendor risk assessment, ongoing monitoring, regulatory compliance",
  },
  {
    category: "Vendor Data",
    dataType: "Subprocessor Registry",
    examples: "Subprocessor names, locations, data types processed, security measures",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "Duration of relationship + 3 years",
    legalBasis: "Legal obligation (GDPR)",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "GDPR compliance, customer transparency, supply chain management",
  },

  // Technical/Operational Data Category
  {
    category: "Technical Data",
    dataType: "API Usage Logs",
    examples: "API call records, rate limiting data, error logs, response times, endpoint usage",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "1 year",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "System monitoring, performance optimization, abuse prevention",
  },
  {
    category: "Technical Data",
    dataType: "Security Event Logs",
    examples: "Failed login attempts, IP addresses, device fingerprints, security incident records",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "3 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Security monitoring, incident response, forensic analysis",
  },

  // Asset-Based Inventory (Additional records to meet specific asset type requirements)
  {
    category: "Customer Database",
    dataType: "Primary Customer Data Store",
    examples: "Customer profiles, account settings, verification status, risk ratings, tier levels",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of account + 7 years",
    legalBasis: "Contract performance and legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Customer data management, regulatory compliance, service personalization",
  },
  {
    category: "Analytics Platform",
    dataType: "Business Intelligence Data",
    examples:
      "Trading volumes, user engagement metrics, conversion rates, cohort analysis, revenue analytics",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "5 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Business intelligence, strategic planning, performance monitoring",
  },
  {
    category: "CRM System",
    dataType: "Customer Relationship Data",
    examples:
      "Lead records, opportunity stages, sales interactions, customer satisfaction scores, NPS responses",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of relationship + 5 years",
    legalBasis: "Legitimate interests",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Sales management, customer relationship tracking, retention strategies",
  },
  {
    category: "Payment Processor",
    dataType: "Fiat Payment Data",
    examples:
      "Credit card tokens, bank account references, payment confirmations, chargeback records",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "7 years for financial records",
    legalBasis: "Contract performance and legal obligation",
    dataController: "Halogate Platform Ltd / Payment Processor",
    processingPurpose:
      "Fiat payment processing, refunds, fraud prevention, financial reconciliation",
  },
  {
    category: "Blockchain Wallet",
    dataType: "Hot Wallet Infrastructure",
    examples:
      "Wallet addresses, transaction signing keys (encrypted), multi-sig configurations, gas reserves",
    storageLocation: "hybrid",
    classification: "secret",
    retentionPeriod: "Permanent (operational requirement)",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Transaction execution, liquidity management, real-time transfers",
  },
  {
    category: "Cold Storage",
    dataType: "Secure Asset Custody",
    examples:
      "Offline wallet addresses, HSM-protected keys, vault access logs, withdrawal approval records",
    storageLocation: "hybrid",
    classification: "secret",
    retentionPeriod: "Permanent (custody requirement)",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Long-term asset custody, security preservation, institutional storage",
  },
  {
    category: "Trading Platform",
    dataType: "Order Management System",
    examples:
      "Order books, trade executions, price feeds, matching engine logs, settlement records",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "7 years",
    legalBasis: "Contract performance and legal obligation",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Trade execution, market making, price discovery, regulatory reporting",
  },
  {
    category: "Email System",
    dataType: "Transactional Communications",
    examples: "Transaction confirmations, security alerts, password resets, account notifications",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "3 years",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose: "Customer communications, security notifications, account management",
  },
  {
    category: "Marketing Automation",
    dataType: "Campaign Management Data",
    examples:
      "Email lists, segmentation rules, automation workflows, A/B test configurations, delivery metrics",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "Duration of consent + 2 years",
    legalBasis: "Consent",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "Marketing campaigns, lead nurturing, customer engagement, conversion optimization",
  },
  {
    category: "Authentication Data",
    dataType: "Identity Verification Records",
    examples:
      "OAuth tokens, SSO sessions, WebAuthn credentials, device trust scores, session fingerprints",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "Session duration + 30 days",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "User authentication, session management, device verification, fraud prevention",
  },
  {
    category: "Behavioral Data",
    dataType: "User Interaction Analytics",
    examples: "Click patterns, feature usage, navigation paths, session recordings, heatmaps",
    storageLocation: "off_chain",
    classification: "internal",
    retentionPeriod: "26 months",
    legalBasis: "Consent",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "UX optimization, product improvement, personalization, conversion funnel analysis",
  },
  {
    category: "Partner Data",
    dataType: "Institutional Partner Records",
    examples:
      "Partner agreements, API credentials, integration configurations, revenue shares, SLA metrics",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of partnership + 7 years",
    legalBasis: "Contract performance",
    dataController: "Halogate Platform Ltd",
    processingPurpose:
      "Partner management, API integrations, revenue tracking, compliance verification",
  },
];

// ============================================
// DATA FLOW CONNECTIONS - 15 sample records
// Transfer mechanisms: API, SFTP, Manual, Blockchain
// ============================================

const sampleDataFlowConnections: Omit<InsertDataFlowConnection, "id">[] = [
  // Customer Data Flows
  {
    sourceId: "customer_onboarding",
    sourceName: "Customer Onboarding Portal",
    sourceType: "web_application",
    destinationType: "internal",
    targetId: "customer_database",
    targetName: "Customer Database",
    targetType: "database",
    flowType: "collection",
    description:
      "[API] Personal data collected during customer registration including name, email, and wallet addresses via RESTful API",
    legalBasis: "Contract performance",
    isActive: true,
  },
  {
    sourceId: "customer_database",
    sourceName: "Customer Database",
    sourceType: "database",
    destinationType: "external",
    targetId: "kyc_provider",
    targetName: "Jumio KYC Provider",
    targetType: "third_party_service",
    flowType: "transfer",
    description:
      "[API] Identity documents sent for verification during KYC process via secure REST API. Cross-border transfer to US data center.",
    legalBasis: "Legal obligation (AML)",
    isActive: true,
  },
  {
    sourceId: "kyc_provider",
    sourceName: "Jumio KYC Provider",
    sourceType: "third_party_service",
    destinationType: "internal",
    targetId: "customer_database",
    targetName: "Customer Database",
    targetType: "database",
    flowType: "collection",
    description:
      "[API] Verification results and risk scores returned from KYC provider via webhook callback API",
    legalBasis: "Legal obligation (AML)",
    isActive: true,
  },

  // Transaction Data Flows
  {
    sourceId: "trading_engine",
    sourceName: "Trading Engine",
    sourceType: "application",
    destinationType: "internal",
    targetId: "blockchain_node",
    targetName: "Blockchain Node Cluster",
    targetType: "infrastructure",
    flowType: "transfer",
    description:
      "[API] Transaction requests submitted to blockchain node via JSON-RPC API for execution",
    legalBasis: "Contract performance",
    isActive: true,
  },
  {
    sourceId: "blockchain_node",
    sourceName: "Blockchain Node Cluster",
    sourceType: "infrastructure",
    destinationType: "external",
    targetId: "public_blockchain",
    targetName: "Ethereum Mainnet",
    targetType: "public_network",
    flowType: "transfer",
    description:
      "[Blockchain] Signed transactions broadcast to public blockchain network via P2P protocol. Immutable on-chain storage.",
    legalBasis: "Contract performance",
    isActive: true,
  },
  {
    sourceId: "customer_database",
    sourceName: "Customer Database",
    sourceType: "database",
    destinationType: "external",
    targetId: "banking_partner",
    targetName: "Fiat Banking Partner",
    targetType: "financial_institution",
    flowType: "transfer",
    description:
      "[SFTP] Customer banking details for fiat deposit/withdrawal processing via encrypted SFTP channel. Cross-border transfer to Singapore.",
    legalBasis: "Contract performance",
    isActive: true,
  },

  // Compliance Data Flows
  {
    sourceId: "transaction_monitoring",
    sourceName: "Transaction Monitoring System",
    sourceType: "application",
    destinationType: "external",
    targetId: "chainalysis",
    targetName: "Chainalysis Reactor",
    targetType: "compliance_service",
    flowType: "transfer",
    description:
      "[API] Wallet addresses and transaction data sent for AML screening via REST API. Cross-border transfer to US.",
    legalBasis: "Legal obligation",
    isActive: true,
  },
  {
    sourceId: "customer_database",
    sourceName: "Customer Database",
    sourceType: "database",
    destinationType: "external",
    targetId: "sanctions_provider",
    targetName: "World-Check Sanctions Screening",
    targetType: "compliance_service",
    flowType: "transfer",
    description:
      "[API] Customer data screened against global sanctions lists via real-time API integration. Cross-border transfer to UK.",
    legalBasis: "Legal obligation",
    isActive: true,
  },

  // Marketing Data Flows
  {
    sourceId: "website_analytics",
    sourceName: "Website Analytics",
    sourceType: "tracking_system",
    destinationType: "internal",
    targetId: "analytics_database",
    targetName: "Analytics Data Warehouse",
    targetType: "database",
    flowType: "collection",
    description:
      "[API] Anonymized user behavior data collected from website interactions via JavaScript tracking API",
    legalBasis: "Consent",
    isActive: true,
  },
  {
    sourceId: "marketing_platform",
    sourceName: "Marketing Automation Platform",
    sourceType: "application",
    destinationType: "external",
    targetId: "email_provider",
    targetName: "SendGrid Email Service",
    targetType: "third_party_service",
    flowType: "transfer",
    description:
      "[API] Customer email addresses transferred for marketing communications via REST API. Cross-border transfer to US.",
    legalBasis: "Consent",
    isActive: true,
  },

  // Employee Data Flows
  {
    sourceId: "hr_system",
    sourceName: "HR Management System",
    sourceType: "application",
    destinationType: "external",
    targetId: "payroll_provider",
    targetName: "Payroll Processing Service",
    targetType: "third_party_service",
    flowType: "transfer",
    description:
      "[SFTP] Employee salary and banking data for payroll processing via scheduled SFTP batch transfer",
    legalBasis: "Contract performance",
    isActive: true,
  },
  {
    sourceId: "access_control",
    sourceName: "Access Control System",
    sourceType: "security_system",
    destinationType: "internal",
    targetId: "siem_platform",
    targetName: "SIEM Platform",
    targetType: "security_infrastructure",
    flowType: "processing",
    description:
      "[API] Employee access logs aggregated for security monitoring via syslog and API integration",
    legalBasis: "Legitimate interests",
    isActive: true,
  },

  // Cross-Border Transfers
  {
    sourceId: "eu_database",
    sourceName: "EU Customer Database",
    sourceType: "database",
    destinationType: "external",
    targetId: "us_backup",
    targetName: "US Disaster Recovery Site",
    targetType: "infrastructure",
    flowType: "storage",
    description:
      "[API] EU customer data replicated to US data center via encrypted replication API with SCCs in place. Cross-border EU to US transfer.",
    legalBasis: "Contract performance with SCCs",
    isActive: true,
  },
  {
    sourceId: "customer_database",
    sourceName: "Customer Database",
    sourceType: "database",
    destinationType: "external",
    targetId: "analytics_ai",
    targetName: "AI Analytics Platform (US)",
    targetType: "third_party_service",
    flowType: "processing",
    description:
      "[API] Pseudonymized transaction data for fraud detection ML models via secure API. Cross-border transfer with SCCs.",
    legalBasis: "Legitimate interests with SCCs",
    isActive: true,
  },

  // Vendor Data Flows
  {
    sourceId: "vendor_portal",
    sourceName: "Vendor Management Portal",
    sourceType: "web_application",
    destinationType: "internal",
    targetId: "vendor_database",
    targetName: "Vendor Registry Database",
    targetType: "database",
    flowType: "collection",
    description:
      "[Manual] Vendor due diligence documents and security questionnaire responses uploaded via secure portal",
    legalBasis: "Legitimate interests",
    isActive: true,
  },

  // Additional Data Flows for Blockchain Operations
  {
    sourceId: "cold_storage",
    sourceName: "Cold Storage Vault",
    sourceType: "hardware_security_module",
    destinationType: "internal",
    targetId: "hot_wallet",
    targetName: "Hot Wallet System",
    targetType: "application",
    flowType: "transfer",
    description:
      "[Manual] Manual multi-signature withdrawal process from cold storage to hot wallet with offline approval workflow",
    legalBasis: "Contract performance",
    isActive: true,
  },
  {
    sourceId: "regulatory_reporting",
    sourceName: "Regulatory Reporting System",
    sourceType: "application",
    destinationType: "external",
    targetId: "financial_regulator",
    targetName: "Financial Conduct Authority",
    targetType: "government_authority",
    flowType: "transfer",
    description:
      "[SFTP] Regulatory reports and suspicious activity reports submitted via secure government portal. Cross-border to UK.",
    legalBasis: "Legal obligation",
    isActive: true,
  },
];

// ============================================
// ROPA RECORDS - 10 sample records
// ============================================

const sampleRopaRecords: Omit<InsertRopaRecord, "id">[] = [
  {
    processingActivityName: "Customer Account Management",
    description:
      "Management of customer accounts including registration, profile maintenance, and account closure for cryptocurrency trading platform",
    department: "Customer Operations",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "privacy@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["retail_customers", "institutional_customers", "prospects"],
    categoriesOfPersonalData: [
      "identity_data",
      "contact_data",
      "wallet_addresses",
      "account_credentials",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for the performance of the trading services contract with customers",
    processingPurposes: [
      "account_creation",
      "identity_verification",
      "customer_communication",
      "service_delivery",
    ],
    categoriesOfRecipients: ["kyc_providers", "banking_partners", "regulators"],
    thirdCountryTransfers: true,
    transferCountries: ["United States", "Singapore"],
    transferSafeguards: "scc",
    retentionPeriod: "7 years after account closure",
    retentionJustification:
      "Regulatory requirement for financial records retention under AML regulations",
    technicalMeasures: [
      "encryption_at_rest",
      "encryption_in_transit",
      "access_control",
      "audit_logging",
    ],
    organizationalMeasures: [
      "privacy_training",
      "data_access_policies",
      "regular_audits",
      "incident_response_plan",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
  },
  {
    processingActivityName: "KYC/AML Compliance Processing",
    description:
      "Collection and verification of customer identity documents and ongoing transaction monitoring for anti-money laundering compliance",
    department: "Compliance",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "compliance@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["retail_customers", "institutional_customers", "beneficial_owners"],
    categoriesOfPersonalData: [
      "government_id",
      "proof_of_address",
      "source_of_funds",
      "biometric_data",
      "transaction_history",
    ],
    specialCategoryData: true,
    specialCategoryTypes: ["biometric_data"],
    legalBasis: "legal_obligation",
    legalBasisDescription:
      "Processing required under AMLD, FinCEN regulations, and MiCA requirements",
    processingPurposes: [
      "identity_verification",
      "aml_screening",
      "sanctions_checking",
      "transaction_monitoring",
      "regulatory_reporting",
    ],
    categoriesOfRecipients: ["jumio_kyc", "chainalysis", "regulators", "law_enforcement"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "5 years after business relationship ends",
    retentionJustification:
      "Required under 5AMLD and equivalent regulations for customer due diligence records",
    technicalMeasures: [
      "encryption_at_rest",
      "secure_document_storage",
      "access_control",
      "data_masking",
    ],
    organizationalMeasures: [
      "aml_training",
      "four_eyes_principle",
      "escalation_procedures",
      "regular_audits",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
  },
  {
    processingActivityName: "Cryptocurrency Transaction Execution",
    description:
      "Processing of buy, sell, and transfer orders for cryptocurrencies on behalf of customers",
    department: "Trading Operations",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "trading@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["retail_customers", "institutional_customers"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "transaction_data",
      "order_history",
      "ip_addresses",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary to execute customer trading orders as per service agreement",
    processingPurposes: ["order_execution", "settlement", "portfolio_tracking", "tax_reporting"],
    categoriesOfRecipients: ["blockchain_networks", "liquidity_providers", "tax_authorities"],
    thirdCountryTransfers: true,
    transferCountries: ["Global (public blockchain)"],
    transferSafeguards: "derogation",
    retentionPeriod: "Permanent for on-chain data; 7 years for off-chain records",
    retentionJustification: "Blockchain immutability and tax/regulatory requirements",
    technicalMeasures: [
      "hardware_security_modules",
      "multi_sig_wallets",
      "cold_storage",
      "transaction_signing",
    ],
    organizationalMeasures: [
      "segregation_of_duties",
      "approval_workflows",
      "transaction_limits",
      "regular_audits",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
  },
  {
    processingActivityName: "Marketing Communications",
    description:
      "Sending promotional emails, newsletters, and targeted marketing communications to opted-in customers and prospects",
    department: "Marketing",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "marketing@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["customers", "newsletter_subscribers", "event_attendees"],
    categoriesOfPersonalData: ["email_address", "name", "marketing_preferences", "engagement_data"],
    specialCategoryData: false,
    legalBasis: "consent",
    legalBasisDescription:
      "Explicit opt-in consent obtained during registration or via preference center",
    processingPurposes: [
      "email_marketing",
      "personalization",
      "campaign_analytics",
      "customer_retention",
    ],
    categoriesOfRecipients: ["sendgrid", "analytics_platforms"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "Until consent withdrawal + 2 years",
    retentionJustification: "Retention for consent proof and legal defense purposes",
    technicalMeasures: [
      "preference_center",
      "unsubscribe_links",
      "consent_logging",
      "email_encryption",
    ],
    organizationalMeasures: [
      "consent_management_process",
      "marketing_guidelines",
      "regular_list_hygiene",
    ],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Employee HR Management",
    description:
      "Processing employee personal data for human resources purposes including payroll, benefits administration, and performance management",
    department: "Human Resources",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "hr@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["employees", "contractors", "job_applicants"],
    categoriesOfPersonalData: [
      "identity_data",
      "financial_data",
      "employment_history",
      "performance_data",
      "health_data",
    ],
    specialCategoryData: true,
    specialCategoryTypes: ["health_data"],
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for employment contract performance and HR administration",
    processingPurposes: [
      "payroll_processing",
      "benefits_administration",
      "performance_management",
      "legal_compliance",
    ],
    categoriesOfRecipients: ["payroll_provider", "benefits_providers", "tax_authorities"],
    thirdCountryTransfers: false,
    retentionPeriod: "7 years after employment ends",
    retentionJustification: "Legal requirements for employment and tax records",
    technicalMeasures: [
      "role_based_access",
      "hr_system_encryption",
      "audit_trails",
      "secure_file_storage",
    ],
    organizationalMeasures: [
      "hr_confidentiality_policy",
      "need_to_know_access",
      "regular_access_reviews",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Vendor Risk Management",
    description:
      "Processing vendor and subprocessor information for due diligence, contract management, and ongoing risk monitoring",
    department: "Procurement",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "procurement@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["vendor_contacts", "vendor_employees"],
    categoriesOfPersonalData: ["contact_data", "professional_information", "financial_information"],
    specialCategoryData: false,
    legalBasis: "legitimate_interests",
    legalBasisDescription:
      "Legitimate interest in ensuring vendor security and compliance standards",
    legitimateInterestAssessment:
      "Balancing test conducted - vendor due diligence is proportionate and expected",
    processingPurposes: [
      "due_diligence",
      "contract_management",
      "risk_monitoring",
      "compliance_verification",
    ],
    categoriesOfRecipients: ["auditors", "legal_advisors"],
    thirdCountryTransfers: false,
    retentionPeriod: "Duration of relationship + 5 years",
    retentionJustification: "Contract dispute limitation period and audit requirements",
    technicalMeasures: ["vendor_portal_security", "document_encryption", "access_controls"],
    organizationalMeasures: ["vendor_assessment_process", "annual_reviews", "dpa_requirements"],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Security Monitoring and Incident Response",
    description:
      "Continuous monitoring of systems and networks for security threats, and response to security incidents",
    department: "Information Security",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "security@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["employees", "customers", "system_users"],
    categoriesOfPersonalData: [
      "ip_addresses",
      "access_logs",
      "device_information",
      "behavioral_data",
    ],
    specialCategoryData: false,
    legalBasis: "legitimate_interests",
    legalBasisDescription:
      "Legitimate interest in protecting information assets and detecting security threats",
    legitimateInterestAssessment:
      "Essential for platform security; minimal privacy impact with proper safeguards",
    processingPurposes: [
      "threat_detection",
      "incident_response",
      "forensic_analysis",
      "security_improvement",
    ],
    categoriesOfRecipients: ["siem_provider", "security_consultants", "law_enforcement"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "3 years for security logs",
    retentionJustification: "Forensic analysis requirements and incident investigation needs",
    technicalMeasures: [
      "siem_platform",
      "intrusion_detection",
      "log_aggregation",
      "threat_intelligence",
    ],
    organizationalMeasures: [
      "incident_response_plan",
      "security_training",
      "regular_penetration_testing",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Customer Support Services",
    description:
      "Handling customer inquiries, complaints, and support requests across multiple channels",
    department: "Customer Support",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "support@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["customers", "prospects"],
    categoriesOfPersonalData: [
      "contact_data",
      "account_data",
      "communication_records",
      "ticket_history",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription: "Necessary for providing customer support as part of service delivery",
    processingPurposes: [
      "issue_resolution",
      "service_improvement",
      "quality_assurance",
      "dispute_resolution",
    ],
    categoriesOfRecipients: ["support_platform_provider"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "5 years from last interaction",
    retentionJustification: "Dispute resolution and service improvement purposes",
    technicalMeasures: ["ticket_encryption", "access_controls", "call_recording_notification"],
    organizationalMeasures: ["support_training", "escalation_procedures", "quality_monitoring"],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Regulatory Reporting",
    description:
      "Preparation and submission of regulatory reports to financial authorities and data protection regulators",
    department: "Compliance",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "compliance@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["customers", "employees", "vendors"],
    categoriesOfPersonalData: [
      "identity_data",
      "transaction_data",
      "compliance_records",
      "incident_data",
    ],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription:
      "Required under MiCA, GDPR, AML regulations, and financial services laws",
    processingPurposes: [
      "regulatory_compliance",
      "auditor_reporting",
      "supervisory_requests",
      "annual_returns",
    ],
    categoriesOfRecipients: [
      "financial_regulators",
      "data_protection_authorities",
      "external_auditors",
    ],
    thirdCountryTransfers: false,
    retentionPeriod: "10 years",
    retentionJustification: "Regulatory requirement for maintaining compliance records",
    technicalMeasures: ["report_encryption", "secure_submission_channels", "access_logging"],
    organizationalMeasures: [
      "reporting_calendar",
      "four_eyes_review",
      "regulatory_liaison_process",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Website Analytics and Optimization",
    description:
      "Collection and analysis of website usage data to optimize user experience and platform performance",
    department: "Product",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "product@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["website_visitors", "customers"],
    categoriesOfPersonalData: ["device_data", "browsing_behavior", "ip_addresses", "session_data"],
    specialCategoryData: false,
    legalBasis: "consent",
    legalBasisDescription: "Consent obtained via cookie banner for analytics cookies",
    processingPurposes: [
      "website_optimization",
      "user_experience_improvement",
      "conversion_tracking",
      "a_b_testing",
    ],
    categoriesOfRecipients: ["analytics_platform", "optimization_tools"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "26 months",
    retentionJustification: "Standard analytics retention period for trend analysis",
    technicalMeasures: ["ip_anonymization", "cookie_controls", "consent_management_platform"],
    organizationalMeasures: ["cookie_policy", "privacy_notice", "consent_refresh_procedures"],
    status: "active",
    riskLevel: "low",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Cold Storage Asset Custody",
    description:
      "Secure offline storage of customer cryptocurrency assets in hardware security modules and air-gapped systems",
    department: "Treasury Operations",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "treasury@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["institutional_customers", "retail_customers"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "asset_balances",
      "withdrawal_authorizations",
      "multi_sig_approvals",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for secure custody of customer assets as per custody agreement",
    processingPurposes: [
      "asset_custody",
      "security_preservation",
      "withdrawal_processing",
      "audit_compliance",
    ],
    categoriesOfRecipients: ["external_auditors", "insurance_providers"],
    thirdCountryTransfers: false,
    retentionPeriod: "Duration of custody + 7 years",
    retentionJustification: "Financial services record-keeping requirements",
    technicalMeasures: [
      "hsm_protection",
      "air_gapped_systems",
      "multi_signature_requirements",
      "geographic_distribution",
    ],
    organizationalMeasures: [
      "dual_control",
      "key_ceremony_procedures",
      "quarterly_audits",
      "disaster_recovery_drills",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
  },
  {
    processingActivityName: "DeFi Protocol Integration",
    description:
      "Connecting customer wallets to decentralized finance protocols for yield farming, lending, and liquidity provision",
    department: "DeFi Products",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "defi@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["retail_customers", "institutional_customers"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "transaction_data",
      "smart_contract_interactions",
      "yield_positions",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary to provide DeFi integration services as requested by customer",
    processingPurposes: [
      "defi_service_delivery",
      "yield_optimization",
      "risk_monitoring",
      "position_tracking",
    ],
    categoriesOfRecipients: ["defi_protocols", "oracle_providers", "blockchain_networks"],
    thirdCountryTransfers: true,
    transferCountries: ["Global (public blockchain)"],
    transferSafeguards: "derogation",
    retentionPeriod: "Permanent (on-chain) + 5 years (off-chain metadata)",
    retentionJustification: "Blockchain immutability and tax reporting requirements",
    technicalMeasures: [
      "smart_contract_audits",
      "slippage_protection",
      "gas_optimization",
      "real_time_monitoring",
    ],
    organizationalMeasures: [
      "protocol_vetting",
      "risk_limits",
      "user_education",
      "incident_response",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
  },
  {
    processingActivityName: "Partner API Integration Management",
    description:
      "Management of API integrations with institutional partners, exchanges, and service providers",
    department: "Business Development",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "partnerships@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["partner_contacts", "partner_technical_staff"],
    categoriesOfPersonalData: [
      "contact_data",
      "api_credentials",
      "integration_logs",
      "usage_metrics",
    ],
    specialCategoryData: false,
    legalBasis: "contract",
    legalBasisDescription:
      "Processing necessary for partner integration and service delivery agreements",
    processingPurposes: [
      "api_management",
      "partner_onboarding",
      "usage_monitoring",
      "billing_reconciliation",
    ],
    categoriesOfRecipients: ["partner_organizations", "technical_support_providers"],
    thirdCountryTransfers: true,
    transferCountries: ["United States", "Singapore", "United Kingdom"],
    transferSafeguards: "scc",
    retentionPeriod: "Duration of partnership + 5 years",
    retentionJustification: "Contract dispute limitation and audit requirements",
    technicalMeasures: [
      "api_key_rotation",
      "rate_limiting",
      "encryption_in_transit",
      "access_logging",
    ],
    organizationalMeasures: [
      "partner_agreements",
      "security_requirements",
      "regular_reviews",
      "incident_procedures",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Tax Reporting and Documentation",
    description:
      "Generation of tax documentation and reporting for customer cryptocurrency transactions and capital gains",
    department: "Finance",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "finance@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["customers", "institutional_customers"],
    categoriesOfPersonalData: [
      "identity_data",
      "transaction_history",
      "cost_basis_data",
      "tax_identification_numbers",
    ],
    specialCategoryData: false,
    legalBasis: "legal_obligation",
    legalBasisDescription:
      "Required under tax reporting regulations including CARF, FATCA, and local tax laws",
    processingPurposes: [
      "tax_report_generation",
      "regulatory_filing",
      "customer_documentation",
      "audit_support",
    ],
    categoriesOfRecipients: ["tax_authorities", "external_auditors", "tax_software_providers"],
    thirdCountryTransfers: true,
    transferCountries: ["United States", "European Union member states"],
    transferSafeguards: "adequacy",
    retentionPeriod: "7 years",
    retentionJustification: "Tax record retention requirements in major jurisdictions",
    technicalMeasures: [
      "data_encryption",
      "secure_report_generation",
      "access_controls",
      "audit_trails",
    ],
    organizationalMeasures: [
      "tax_compliance_training",
      "regulatory_monitoring",
      "annual_reviews",
      "documentation_procedures",
    ],
    status: "active",
    riskLevel: "medium",
    dpiaRequired: false,
  },
  {
    processingActivityName: "Blockchain Fraud Detection",
    description:
      "Real-time analysis of blockchain transactions to detect fraudulent activity, wash trading, and market manipulation",
    department: "Risk Management",
    role: "controller",
    controllerName: "Halogate Platform Ltd",
    controllerContact: "risk@halogate.io",
    dpoContact: "dpo@halogate.io",
    categoriesOfDataSubjects: ["customers", "external_wallets"],
    categoriesOfPersonalData: [
      "wallet_addresses",
      "transaction_patterns",
      "behavioral_data",
      "risk_scores",
    ],
    specialCategoryData: false,
    legalBasis: "legitimate_interests",
    legalBasisDescription:
      "Legitimate interest in preventing fraud and protecting platform integrity and customer assets",
    legitimateInterestAssessment:
      "Balancing test conducted - fraud prevention is essential and proportionate",
    processingPurposes: [
      "fraud_detection",
      "market_manipulation_prevention",
      "wash_trading_detection",
      "risk_scoring",
    ],
    categoriesOfRecipients: ["chainalysis", "elliptic", "regulators", "law_enforcement"],
    thirdCountryTransfers: true,
    transferCountries: ["United States"],
    transferSafeguards: "scc",
    retentionPeriod: "5 years",
    retentionJustification: "Regulatory investigation timeline requirements",
    technicalMeasures: [
      "ml_models",
      "real_time_monitoring",
      "pattern_detection",
      "risk_scoring_algorithms",
    ],
    organizationalMeasures: [
      "fraud_investigation_team",
      "escalation_procedures",
      "law_enforcement_cooperation",
      "regular_model_review",
    ],
    status: "active",
    riskLevel: "high",
    dpiaRequired: true,
  },
];

// ============================================
// SEED FUNCTION
// ============================================

export async function seedDataInventory() {
  logger.info("🔄 Seeding data inventory...");

  try {
    // Seed Data Inventory Items
    logger.info("  → Seeding data inventory items...");
    for (const item of sampleDataInventoryItems) {
      await db.insert(dataInventory).values(item).onConflictDoNothing();
    }
    logger.info(`  ✓ Seeded ${sampleDataInventoryItems.length} data inventory items`);

    // Seed Data Flow Connections
    logger.info("  → Seeding data flow connections...");
    for (const flow of sampleDataFlowConnections) {
      await db.insert(dataFlowConnections).values(flow).onConflictDoNothing();
    }
    logger.info(`  ✓ Seeded ${sampleDataFlowConnections.length} data flow connections`);

    // Seed ROPA Records
    logger.info("  → Seeding ROPA records...");
    for (const ropa of sampleRopaRecords) {
      await db.insert(ropaRecords).values(ropa).onConflictDoNothing();
    }
    logger.info(`  ✓ Seeded ${sampleRopaRecords.length} ROPA records`);

    logger.info("✅ Data inventory seeding complete!");
    return {
      dataInventoryItems: sampleDataInventoryItems.length,
      dataFlowConnections: sampleDataFlowConnections.length,
      ropaRecords: sampleRopaRecords.length,
    };
  } catch (error) {
    logger.error("❌ Error seeding data inventory:", error);
    throw error;
  }
}
