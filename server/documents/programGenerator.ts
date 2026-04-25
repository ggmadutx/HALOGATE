/**
 * Privacy Program Generator
 * Automatically creates a complete privacy program based on onboarding inputs
 */

import { storage } from "../storage";
import OpenAI from "openai";
import type {
  OrgProfile,
  InsertPolicy,
  InsertDataInventoryItem,
  InsertPrivacyImpactAssessment,
  InsertLifecycleTask,
} from "@shared/schema";

function getOpenAIClient(): OpenAI | null {
  if (process.env.OPENAI_API_KEY) {
    return new OpenAI();
  }
  return null;
}

// Global Privacy Regulations with Halogate Pivot Challenges
// These define the specific technical compliance requirements for each law
export const GLOBAL_REGULATIONS: Record<
  string,
  {
    name: string;
    region: string;
    scope: string;
    halogateChallenge: string;
    consentModel: "opt_in" | "opt_out";
    dataLocalization: "low" | "medium" | "high" | "very_high";
    breachWindow: number; // hours
    shredRequired: boolean;
  }
> = {
  // European "Gold Standards"
  GDPR: {
    name: "General Data Protection Regulation",
    region: "Europe",
    scope: "Protects all residents in the EEA and UK",
    halogateChallenge:
      "Right to Erasure: Forces the use of the Crypto-Shredder for wallet-identity link destruction",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  "EU AI Act": {
    name: "EU Artificial Intelligence Act",
    region: "Europe",
    scope: "Regulates AI models and high-risk algorithmic scoring",
    halogateChallenge:
      "Algorithmic Transparency: Requires explainability for automated data processing decisions",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  "DMA/DSA": {
    name: "Digital Markets Act / Digital Services Act",
    region: "Europe",
    scope: "Regulates gatekeeper platforms and content moderation",
    halogateChallenge: "Consent Gating: Bans dark patterns and forces interoperability",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  ePrivacy: {
    name: "ePrivacy Directive",
    region: "Europe",
    scope: "Specific rules for cookies, trackers, and metadata",
    halogateChallenge: "Cookie Gating: Requires consent wrapper implementation for all tracking",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  // Americas
  CCPA: {
    name: "California Consumer Privacy Act / CPRA",
    region: "Americas",
    scope: "Broadest US rights; includes Do Not Sell/Share",
    halogateChallenge:
      "Opt-Out Rights: Requires Global Privacy Control signal detection in browser",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  MODPA: {
    name: "Maryland Online Data Privacy Act",
    region: "Americas",
    scope: "Bans the sale of sensitive data entirely (2025)",
    halogateChallenge: "Vault Isolation: Sensitive fields must be locked in Tier 3 with no egress",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  "Law 25": {
    name: "Quebec Law 25",
    region: "Americas",
    scope: "Mandatory Privacy Impact Assessments for Quebec",
    halogateChallenge:
      "Automation: Requires Intelligence Engine to generate PIA reports automatically",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  LGPD: {
    name: "Lei Geral de Proteção de Dados (Brazil)",
    region: "Americas",
    scope: "Modeled on GDPR but with distinct DPO requirements",
    halogateChallenge:
      "Local Representation: Requires a named Data Officer in the Brazil jurisdiction",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  // Asia-Pacific
  PIPL: {
    name: "Personal Information Protection Law (China)",
    region: "Asia-Pacific",
    scope: "Extreme cross-border transfer restrictions",
    halogateChallenge: "Data Residency: Requires China Node where PII never leaves the border",
    consentModel: "opt_in",
    dataLocalization: "very_high",
    breachWindow: 72,
    shredRequired: true,
  },
  DPDPA: {
    name: "Digital Personal Data Protection Act (India)",
    region: "Asia-Pacific",
    scope: "Heavy penalties; focuses on Data Fiduciaries (2025)",
    halogateChallenge:
      "Strict Notification: Mandatory 72-hour reporting for any breach, even low-impact",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  APPI: {
    name: "Act on Protection of Personal Information (Japan)",
    region: "Asia-Pacific",
    scope: "Focuses on pseudonymized information",
    halogateChallenge:
      "Tier 2 Vaulting: Heavily relies on Salted Hashing to meet Japanese standards",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  "Privacy Act AU": {
    name: "Privacy Act (Australia)",
    region: "Asia-Pacific",
    scope: "Recently updated (2024/25) for serious invasions of privacy",
    halogateChallenge: "Private Right of Action: Increases legal risk for mismanaged DSARs",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  // Africa & Middle East
  POPIA: {
    name: "Protection of Personal Information Act (South Africa)",
    region: "Africa",
    scope: "Focuses on the Responsible Party, similar to GDPR",
    halogateChallenge:
      "Direct Marketing Rules: Unique consent requirements for marketing communications",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  NDPA: {
    name: "Nigeria Data Protection Act 2023",
    region: "Africa",
    scope: "Protects Nigerian citizens regardless of where data is processed",
    halogateChallenge:
      "Extraterritorial Reach: Must track data subjects by citizenship not location",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPL: {
    name: "Personal Data Protection Law (Saudi Arabia/Qatar)",
    region: "Middle East",
    scope: "Significant focus on data localization and national interest",
    halogateChallenge:
      "Data Localization: National interest exemptions require careful data routing",
    consentModel: "opt_in",
    dataLocalization: "very_high",
    breachWindow: 48,
    shredRequired: true,
  },
  // Frameworks
  SOC2: {
    name: "SOC 2 Type II",
    region: "Global",
    scope: "Trust services criteria for service organizations",
    halogateChallenge: "Continuous Monitoring: Requires ongoing control evidence collection",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  "ISO 27001": {
    name: "ISO/IEC 27001",
    region: "Global",
    scope: "Information security management systems",
    halogateChallenge: "ISMS Implementation: Requires documented risk treatment plan",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  MiCA: {
    name: "Markets in Crypto-Assets Regulation",
    region: "Europe",
    scope: "EU framework for crypto-asset service providers",
    halogateChallenge: "Wallet Attribution: Requires enhanced due diligence on self-hosted wallets",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  // Europe/UK Additions
  UK_GDPR: {
    name: "UK General Data Protection Regulation",
    region: "Europe",
    scope: "Post-Brexit UK data protection framework mirroring EU GDPR",
    halogateChallenge:
      "Dual Compliance: Requires parallel EU/UK data handling for cross-border operations",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  FADP_CH: {
    name: "Swiss Federal Act on Data Protection (2023)",
    region: "Europe",
    scope: "Swiss data protection law updated to align with GDPR standards",
    halogateChallenge:
      "Adequacy Bridge: Switzerland requires explicit consent mechanisms despite adequacy status",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  NIS2: {
    name: "Network and Information Security Directive 2",
    region: "Europe",
    scope: "EU cybersecurity directive for essential and important entities",
    halogateChallenge: "Rapid Notification: 24-hour initial incident notification to authorities",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 24,
    shredRequired: false,
  },
  DORA: {
    name: "Digital Operational Resilience Act",
    region: "Europe",
    scope: "EU financial sector ICT risk management and incident reporting",
    halogateChallenge:
      "Resilience Testing: Mandatory threat-led penetration testing for crypto platforms",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 24,
    shredRequired: false,
  },
  // US State Privacy Laws
  VCDPA: {
    name: "Virginia Consumer Data Protection Act",
    region: "Americas",
    scope: "Virginia residents with opt-out rights for data sales/targeted advertising",
    halogateChallenge:
      "Opt-Out Mechanism: Requires 45-day response window with opt-out preference signals",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  CPA: {
    name: "Colorado Privacy Act",
    region: "Americas",
    scope: "Colorado residents with universal opt-out mechanism requirement",
    halogateChallenge: "Universal Opt-Out: Must honor browser-based opt-out signals within 45 days",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  CTDPA: {
    name: "Connecticut Data Privacy Act",
    region: "Americas",
    scope: "Connecticut residents with data minimization requirements",
    halogateChallenge:
      "Data Minimization: Strict purpose limitation requires granular consent collection",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  UCPA: {
    name: "Utah Consumer Privacy Act",
    region: "Americas",
    scope: "Utah residents with business-friendly opt-out framework",
    halogateChallenge: "Threshold Compliance: Only applies above revenue/data volume thresholds",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  TDPSA: {
    name: "Texas Data Privacy and Security Act",
    region: "Americas",
    scope: "Texas residents with broad small business exemptions (effective 2024)",
    halogateChallenge: "Scale Exemptions: Must track entity size for exemption applicability",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  MTCDPA: {
    name: "Montana Consumer Data Privacy Act",
    region: "Americas",
    scope: "Montana residents with lower threshold applicability (effective 2024)",
    halogateChallenge: "Low Threshold: Applies to smaller entities than other state laws",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  OCPA: {
    name: "Oregon Consumer Privacy Act",
    region: "Americas",
    scope: "Oregon residents with non-profit inclusion (effective 2024)",
    halogateChallenge: "Non-Profit Scope: Extends to non-profits unlike most state privacy laws",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  ICDPA: {
    name: "Iowa Consumer Data Protection Act",
    region: "Americas",
    scope: "Iowa residents with extended 90-day response window (effective 2025)",
    halogateChallenge: "Extended Timeline: 90-day response window allows batched DSAR processing",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  DPDPA_DE: {
    name: "Delaware Personal Data Privacy Act",
    region: "Americas",
    scope: "Delaware residents with corporate-friendly provisions (effective 2025)",
    halogateChallenge:
      "Corporate Hub: High volume of incorporated entities requires scaled compliance",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  // APAC Region Additions
  PDPA_SG: {
    name: "Singapore Personal Data Protection Act",
    region: "Asia-Pacific",
    scope: "Singapore-based data collection with DNC registry requirements",
    halogateChallenge:
      "DNC Registry: Must integrate with national Do Not Call registry for marketing",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPA_TH: {
    name: "Thailand Personal Data Protection Act",
    region: "Asia-Pacific",
    scope: "Thai residents with GDPR-inspired consent requirements",
    halogateChallenge: "Consent Granularity: Requires purpose-specific consent similar to GDPR",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPD_VN: {
    name: "Vietnam Personal Data Protection Decree",
    region: "Asia-Pacific",
    scope: "Vietnamese citizens with strict localization requirements",
    halogateChallenge: "Data Localization: Requires local storage for Vietnamese citizen data",
    consentModel: "opt_in",
    dataLocalization: "high",
    breachWindow: 72,
    shredRequired: true,
  },
  DPA_PH: {
    name: "Philippines Data Privacy Act 2012",
    region: "Asia-Pacific",
    scope: "Philippine citizens with NPC registration requirements",
    halogateChallenge: "NPC Registration: Mandatory registration with National Privacy Commission",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPA_MY: {
    name: "Malaysia Personal Data Protection Act",
    region: "Asia-Pacific",
    scope: "Malaysian residents with 7-day breach notification",
    halogateChallenge: "Rapid Breach Response: 7-day (168-hour) breach notification window",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 168,
    shredRequired: true,
  },
  PDP_ID: {
    name: "Indonesia Personal Data Protection Law",
    region: "Asia-Pacific",
    scope: "Indonesian residents with data sovereignty requirements",
    halogateChallenge: "Sovereign Storage: Strategic data must remain within Indonesian borders",
    consentModel: "opt_in",
    dataLocalization: "high",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPO_HK: {
    name: "Hong Kong Personal Data Privacy Ordinance",
    region: "Asia-Pacific",
    scope: "Hong Kong residents with direct marketing restrictions",
    halogateChallenge: "Immediate Breach: ASAP breach notification without fixed window",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 24,
    shredRequired: true,
  },
  // Africa Additions
  DPA_NG: {
    name: "Nigeria Data Protection Act 2023",
    region: "Africa",
    scope: "Nigerian citizens with NDPC oversight (supersedes former NDPR)",
    halogateChallenge:
      "NDPC Registration: Requires registration with Nigeria Data Protection Commission",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  DPA_KE: {
    name: "Kenya Data Protection Act",
    region: "Africa",
    scope: "Kenyan residents with ODPC registration requirements",
    halogateChallenge: "ODPC Compliance: Must register with Office of Data Protection Commissioner",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  Law_09_08_MA: {
    name: "Morocco Law 09-08 on Personal Data Protection",
    region: "Africa",
    scope: "Moroccan residents with CNDP authorization requirements",
    halogateChallenge:
      "CNDP Authorization: Prior authorization required for sensitive data processing",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 48,
    shredRequired: true,
  },
  PDPL_EG: {
    name: "Egypt Personal Data Protection Law",
    region: "Africa",
    scope: "Egyptian residents with strict localization for sensitive data",
    halogateChallenge:
      "Sensitive Data Localization: Biometric and financial data must stay in Egypt",
    consentModel: "opt_in",
    dataLocalization: "high",
    breachWindow: 72,
    shredRequired: true,
  },
  // Middle East Additions
  DP_AE: {
    name: "UAE Federal Data Protection Law",
    region: "Middle East",
    scope: "UAE residents and free zone entities with sector-specific rules",
    halogateChallenge: "Free Zone Complexity: Different rules for DIFC, ADGM, and mainland UAE",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  PDPL_BH: {
    name: "Bahrain Personal Data Protection Law",
    region: "Middle East",
    scope: "Bahraini residents with PDPA oversight",
    halogateChallenge:
      "Cross-Border Controls: Requires adequacy assessment for international transfers",
    consentModel: "opt_in",
    dataLocalization: "medium",
    breachWindow: 72,
    shredRequired: true,
  },
  // Crypto/Blockchain Specific Regulations
  TFR: {
    name: "EU Transfer of Funds Regulation (Travel Rule)",
    region: "Europe",
    scope: "All crypto transfers within EU with no de minimis threshold",
    halogateChallenge: "Zero Threshold: Must collect originator/beneficiary data for all transfers",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  BSA_FinCEN: {
    name: "Bank Secrecy Act / FinCEN Travel Rule",
    region: "Americas",
    scope: "US crypto transactions above $3000 threshold with SAR requirements",
    halogateChallenge: "SAR Filing: Suspicious Activity Reports required for anomalous patterns",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  SEC_Framework: {
    name: "SEC Digital Asset Framework",
    region: "Americas",
    scope: "Digital assets potentially classified as securities under Howey Test",
    halogateChallenge: "Securities Classification: Must assess token classification before listing",
    consentModel: "opt_out",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  AUSTRAC_AU: {
    name: "Australian AML/CTF Regime (AUSTRAC)",
    region: "Asia-Pacific",
    scope: "Australian digital currency exchanges with Travel Rule implementation",
    halogateChallenge: "DCE Registration: Mandatory AUSTRAC registration for crypto exchanges",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: true,
  },
  // Additional Frameworks
  NIST_PF: {
    name: "NIST Privacy Framework",
    region: "Global",
    scope: "Voluntary risk-based privacy framework with 5 core functions",
    halogateChallenge: "Risk Mapping: Requires privacy risk assessment mapped to business context",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  ISO_29100: {
    name: "ISO/IEC 29100 Privacy Framework",
    region: "Global",
    scope: "International standard with 11 privacy principles",
    halogateChallenge:
      "Principle Alignment: Must map controls to 11 standardized privacy principles",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
  CIS_v8: {
    name: "CIS Controls Version 8.1",
    region: "Global",
    scope: "18 security control categories with implementation groups",
    halogateChallenge:
      "Implementation Groups: Must assess maturity level (IG1/IG2/IG3) for prioritization",
    consentModel: "opt_in",
    dataLocalization: "low",
    breachWindow: 72,
    shredRequired: false,
  },
};

// Policy templates mapped to regulations
const POLICY_TEMPLATES: Record<string, { title: string; type: string; regulations: string[] }[]> = {
  // Core/Baseline Documents (always included)
  Core: [
    { title: "Privacy Program Charter", type: "governance", regulations: ["ISO 27701", "NIST"] },
    {
      title: "Privacy Roles and Responsibilities Matrix",
      type: "governance",
      regulations: ["ISO 27701", "GDPR"],
    },
    {
      title: "Data Classification Standard",
      type: "governance",
      regulations: ["ISO 27001", "SOC2"],
    },
    {
      title: "Privacy by Design Checklist",
      type: "governance",
      regulations: ["GDPR", "ISO 27701"],
    },
    {
      title: "Data Retention Schedule Template",
      type: "governance",
      regulations: ["GDPR", "CCPA"],
    },
    {
      title: "Annual Privacy Report Template",
      type: "governance",
      regulations: ["ISO 27701", "SOC2"],
    },
    { title: "Data Processing Agreement Template", type: "governance", regulations: ["GDPR"] },
    {
      title: "Vendor Privacy Risk Assessment Questionnaire",
      type: "governance",
      regulations: ["ISO 27001", "SOC2"],
    },
    { title: "Privacy Audit Checklist", type: "governance", regulations: ["ISO 27701", "SOC2"] },
    {
      title: "Compliance Self-Assessment Questionnaire",
      type: "governance",
      regulations: ["GDPR", "CCPA", "SOC2"],
    },
    {
      title: "On-Chain Data Assessment Checklist",
      type: "governance",
      regulations: ["GDPR", "MiCA"],
    },
    {
      title: "Smart Contract Privacy Review Template",
      type: "governance",
      regulations: ["GDPR", "MiCA"],
    },
    {
      title: "Data Protection Committee Terms of Reference",
      type: "governance",
      regulations: ["ISO 27701", "GDPR"],
    },
    {
      title: "Privacy Maturity Assessment Framework",
      type: "governance",
      regulations: ["ISO 27701", "NIST"],
    },
    {
      title: "Access Request Escalation Procedure",
      type: "operational_sop",
      regulations: ["GDPR", "CCPA"],
    },
    {
      title: "Privacy Exception Request Process",
      type: "operational_sop",
      regulations: ["ISO 27701", "SOC2"],
    },
    { title: "Sub-processor Register Template", type: "vendor_management", regulations: ["GDPR"] },
    {
      title: "Standard Contractual Clauses Addendum",
      type: "vendor_management",
      regulations: ["GDPR"],
    },
    {
      title: "Data Flow Diagram Template",
      type: "technical_documentation",
      regulations: ["GDPR", "ISO 27701"],
    },
    {
      title: "Privacy Architecture Documentation",
      type: "technical_documentation",
      regulations: ["ISO 27001", "NIST"],
    },
    {
      title: "API Privacy Specification",
      type: "technical_documentation",
      regulations: ["GDPR", "CCPA"],
    },
    {
      title: "Encryption Standards Reference",
      type: "technical_documentation",
      regulations: ["NIST", "ISO 27001"],
    },
    {
      title: "Evidence Collection Guide",
      type: "audit_compliance",
      regulations: ["SOC2", "ISO 27001"],
    },
  ],
  // European Regulations
  GDPR: [
    {
      title: "Data Privacy Governance Policy",
      type: "internal_data_protection",
      regulations: ["GDPR"],
    },
    { title: "Data Subject Rights Procedure", type: "external_privacy", regulations: ["GDPR"] },
    { title: "Data Breach Notification Policy", type: "incident_response", regulations: ["GDPR"] },
    { title: "Cross-Border Data Transfer Policy", type: "data_retention", regulations: ["GDPR"] },
    { title: "Consent Management Policy", type: "external_privacy", regulations: ["GDPR"] },
    { title: "Crypto-Shredding Execution Policy", type: "data_retention", regulations: ["GDPR"] },
  ],
  "EU AI Act": [
    {
      title: "AI System Transparency Policy",
      type: "external_privacy",
      regulations: ["EU AI Act"],
    },
    {
      title: "Algorithmic Impact Assessment Procedure",
      type: "internal_data_protection",
      regulations: ["EU AI Act"],
    },
    {
      title: "Automated Decision-Making Policy",
      type: "external_privacy",
      regulations: ["EU AI Act"],
    },
  ],
  "DMA/DSA": [
    { title: "Platform Interoperability Policy", type: "acceptable_use", regulations: ["DMA/DSA"] },
    {
      title: "Dark Pattern Prevention Guidelines",
      type: "external_privacy",
      regulations: ["DMA/DSA"],
    },
  ],
  ePrivacy: [
    {
      title: "Cookie and Tracker Consent Policy",
      type: "external_privacy",
      regulations: ["ePrivacy"],
    },
    {
      title: "Metadata Processing Policy",
      type: "internal_data_protection",
      regulations: ["ePrivacy"],
    },
  ],
  // Americas Regulations
  CCPA: [
    {
      title: "California Consumer Privacy Notice",
      type: "external_privacy",
      regulations: ["CCPA"],
    },
    { title: "Do Not Sell My Information Policy", type: "external_privacy", regulations: ["CCPA"] },
    {
      title: "Global Privacy Control Implementation",
      type: "internal_data_protection",
      regulations: ["CCPA"],
    },
  ],
  MODPA: [
    {
      title: "Sensitive Data Handling Policy",
      type: "internal_data_protection",
      regulations: ["MODPA"],
    },
    { title: "Vault Isolation Procedure", type: "data_retention", regulations: ["MODPA"] },
  ],
  "Law 25": [
    {
      title: "Quebec Privacy Impact Assessment Policy",
      type: "internal_data_protection",
      regulations: ["Law 25"],
    },
    { title: "Quebec Data Handling Notice", type: "external_privacy", regulations: ["Law 25"] },
  ],
  LGPD: [
    { title: "Brazil Data Protection Notice", type: "external_privacy", regulations: ["LGPD"] },
    {
      title: "Data Protection Officer Designation",
      type: "internal_data_protection",
      regulations: ["LGPD"],
    },
    {
      title: "Brazil Data Subject Rights Procedure",
      type: "external_privacy",
      regulations: ["LGPD"],
    },
  ],
  // Asia-Pacific Regulations
  PIPL: [
    { title: "China Data Localization Policy", type: "data_retention", regulations: ["PIPL"] },
    {
      title: "Cross-Border Transfer Assessment",
      type: "internal_data_protection",
      regulations: ["PIPL"],
    },
    { title: "PIPL Data Subject Rights Notice", type: "external_privacy", regulations: ["PIPL"] },
  ],
  DPDPA: [
    {
      title: "India Data Fiduciary Obligations",
      type: "internal_data_protection",
      regulations: ["DPDPA"],
    },
    {
      title: "Mandatory Breach Notification Procedure",
      type: "incident_response",
      regulations: ["DPDPA"],
    },
  ],
  APPI: [
    {
      title: "Japan Pseudonymization Policy",
      type: "internal_data_protection",
      regulations: ["APPI"],
    },
    { title: "APPI Data Subject Rights Notice", type: "external_privacy", regulations: ["APPI"] },
  ],
  "Privacy Act AU": [
    {
      title: "Australia Privacy Notice",
      type: "external_privacy",
      regulations: ["Privacy Act AU"],
    },
    {
      title: "DSAR Management Procedure",
      type: "internal_data_protection",
      regulations: ["Privacy Act AU"],
    },
  ],
  // Africa & Middle East
  POPIA: [
    { title: "South Africa Privacy Notice", type: "external_privacy", regulations: ["POPIA"] },
    { title: "Direct Marketing Consent Policy", type: "external_privacy", regulations: ["POPIA"] },
  ],
  NDPA: [
    { title: "Nigeria Data Protection Notice", type: "external_privacy", regulations: ["NDPA"] },
    {
      title: "Nigerian Citizen Data Handling",
      type: "internal_data_protection",
      regulations: ["NDPA"],
    },
  ],
  PDPL: [
    {
      title: "Middle East Data Localization Policy",
      type: "data_retention",
      regulations: ["PDPL"],
    },
    {
      title: "National Interest Exemption Procedure",
      type: "internal_data_protection",
      regulations: ["PDPL"],
    },
  ],
  // Frameworks
  SOC2: [
    {
      title: "Information Security Policy",
      type: "internal_data_protection",
      regulations: ["SOC2"],
    },
    { title: "Access Control Policy", type: "internal_data_protection", regulations: ["SOC2"] },
    { title: "Incident Response Plan", type: "incident_response", regulations: ["SOC2"] },
    { title: "Change Management Policy", type: "acceptable_use", regulations: ["SOC2"] },
    { title: "Risk Assessment Policy", type: "internal_data_protection", regulations: ["SOC2"] },
  ],
  "ISO 27001": [
    { title: "ISMS Policy", type: "internal_data_protection", regulations: ["ISO 27001"] },
    { title: "Asset Management Policy", type: "data_retention", regulations: ["ISO 27001"] },
    { title: "Risk Treatment Plan", type: "internal_data_protection", regulations: ["ISO 27001"] },
  ],
  MiCA: [
    { title: "Crypto Asset Privacy Policy", type: "external_privacy", regulations: ["MiCA"] },
    { title: "Wallet Data Handling Policy", type: "data_retention", regulations: ["MiCA"] },
    {
      title: "Self-Hosted Wallet Due Diligence",
      type: "internal_data_protection",
      regulations: ["MiCA"],
    },
  ],
};

// Data inventory templates based on data categories
const DATA_INVENTORY_TEMPLATES: Record<string, Partial<InsertDataInventoryItem>> = {
  wallet_addresses: {
    category: "Blockchain Identity",
    dataType: "Wallet Addresses",
    examples: "0x123..., bc1q..., SOL addresses",
    storageLocation: "hybrid",
    classification: "confidential",
    retentionPeriod: "Duration of service + 7 years",
    legalBasis: "Contract performance",
    processingPurpose: "Transaction processing and account management",
  },
  transaction_history: {
    category: "Blockchain Activity",
    dataType: "Transaction History",
    examples: "Transfers, swaps, staking activities",
    storageLocation: "on_chain",
    classification: "internal",
    retentionPeriod: "Permanent (on-chain)",
    legalBasis: "Legal obligation",
    processingPurpose: "Compliance, audit trail, dispute resolution",
  },
  kyc_data: {
    category: "Identity Verification",
    dataType: "KYC Data",
    examples: "Government ID, proof of address, selfies",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "5 years after relationship ends",
    legalBasis: "Legal obligation",
    processingPurpose: "AML/KYC compliance, identity verification",
  },
  ip_addresses: {
    category: "Technical Data",
    dataType: "IP Addresses",
    examples: "IPv4, IPv6 addresses",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "90 days",
    legalBasis: "Legitimate interest",
    processingPurpose: "Security, fraud prevention",
  },
  device_fingerprints: {
    category: "Technical Data",
    dataType: "Device Fingerprints",
    examples: "Browser fingerprint, device ID",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "90 days",
    legalBasis: "Legitimate interest",
    processingPurpose: "Fraud prevention, security",
  },
  api_keys: {
    category: "Access Credentials",
    dataType: "API Keys",
    examples: "REST API keys, WebSocket tokens",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "Until revoked",
    legalBasis: "Contract performance",
    processingPurpose: "API access control",
  },
  private_keys: {
    category: "Cryptographic Material",
    dataType: "Private Keys",
    examples: "Wallet private keys, signing keys",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "Until account closure",
    legalBasis: "Contract performance",
    processingPurpose: "Transaction signing, wallet access",
  },
  seed_phrases: {
    category: "Cryptographic Material",
    dataType: "Seed Phrases",
    examples: "12/24 word recovery phrases",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "User-controlled",
    legalBasis: "Contract performance",
    processingPurpose: "Wallet recovery",
  },
  biometric_data: {
    category: "Biometric Data",
    dataType: "Biometric Identifiers",
    examples: "Facial geometry, fingerprints (if collected)",
    storageLocation: "off_chain",
    classification: "secret",
    retentionPeriod: "3 years or until consent withdrawal",
    legalBasis: "Explicit consent",
    processingPurpose: "Identity verification (KYC)",
  },
  email_addresses: {
    category: "Contact Information",
    dataType: "Email Addresses",
    examples: "user@example.com",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of service + 3 years",
    legalBasis: "Contract performance",
    processingPurpose: "Account management, notifications",
  },
  phone_numbers: {
    category: "Contact Information",
    dataType: "Phone Numbers",
    examples: "+1-555-123-4567",
    storageLocation: "off_chain",
    classification: "confidential",
    retentionPeriod: "Duration of service + 3 years",
    legalBasis: "Contract performance",
    processingPurpose: "2FA, account recovery",
  },
};

// Playbook mapping based on company type - all 12 playbooks
const PLAYBOOK_MAPPING: Record<string, string[]> = {
  defi_protocol: [
    "chainlinkage",
    "consent-gate",
    "smart-contract-privacy",
    "defi-compliance",
    "zkp-kyc",
  ],
  nft_marketplace: ["consent-gate", "privacy-analytics", "smart-contract-privacy"],
  custody_provider: [
    "chainlinkage",
    "breach-response",
    "ma-due-diligence",
    "tradfi-onramp",
    "post-quantum",
  ],
  exchange: ["chainlinkage", "breach-response", "consent-gate", "zkp-kyc", "defi-compliance"],
  payment_processor: ["consent-gate", "privacy-analytics", "breach-response", "tradfi-onramp"],
  infrastructure: ["smart-contract-privacy", "privacy-analytics", "post-quantum", "agentic-ai"],
  other: ["consent-gate", "employee-privacy"],
};

// Regulation-based playbook recommendations (auto-determines next steps)
const REGULATION_PLAYBOOK_MAPPING: Record<string, string[]> = {
  // EU MiCA requires identity verification but allows privacy
  MiCA: ["zkp-kyc", "defi-compliance", "consent-gate"],
  // GDPR requires breach response and individual rights
  GDPR: ["breach-response", "consent-gate", "privacy-analytics", "employee-privacy"],
  // US regulations (GENIUS Act requires identity for DeFi)
  CCPA: ["consent-gate", "privacy-analytics", "breach-response"],
  // UAE regulations for crypto
  PDPL: ["defi-compliance", "zkp-kyc", "tradfi-onramp"],
  // China PIPL has strict localization
  PIPL: ["chainlinkage", "consent-gate", "post-quantum"],
  // Brazil LGPD
  LGPD: ["consent-gate", "breach-response", "privacy-analytics"],
  // SOC 2 requires incident response and governance
  SOC2: ["breach-response", "ma-due-diligence", "employee-privacy"],
  // ISO 27001 security framework
  "ISO 27001": ["post-quantum", "breach-response", "smart-contract-privacy"],
  // India data protection
  DPDPA: ["consent-gate", "breach-response", "privacy-analytics"],
  // South Africa
  POPIA: ["consent-gate", "breach-response", "privacy-analytics"],
  // AI-specific regulations
  "EU AI Act": ["agentic-ai", "privacy-analytics", "smart-contract-privacy"],
};

// Privacy control domains based on regulations
const CONTROL_DOMAINS: Record<string, string[]> = {
  // Europe
  GDPR: ["governance", "data_management", "individual_rights", "security", "data_transfers"],
  "EU AI Act": ["governance", "transparency", "individual_rights"],
  "DMA/DSA": ["governance", "transparency", "individual_rights"],
  ePrivacy: ["consent_management", "data_management"],
  MiCA: ["governance", "data_management", "security"],
  // Americas
  CCPA: ["individual_rights", "governance", "consent_management"],
  MODPA: ["data_management", "security"],
  "Law 25": ["governance", "individual_rights"],
  LGPD: ["governance", "data_management", "individual_rights", "security"],
  // Asia-Pacific
  PIPL: ["governance", "data_management", "data_transfers", "security"],
  DPDPA: ["governance", "incident_management", "individual_rights"],
  APPI: ["data_management", "individual_rights"],
  "Privacy Act AU": ["individual_rights", "governance"],
  // Africa & Middle East
  POPIA: ["governance", "individual_rights", "consent_management"],
  NDPA: ["governance", "data_management"],
  PDPL: ["data_transfers", "data_management", "security"],
  // Frameworks
  SOC2: ["governance", "security", "data_management", "incident_management"],
  "ISO 27001": ["governance", "security", "data_management"],
};

/**
 * Get the "Most Stringent Path" compliance settings based on selected regulations
 * Following the Universal Compliance Strategy from the Global Regulations document
 */
export function getMostStringentCompliance(regulations: string[]): {
  consentModel: "opt_in" | "opt_out";
  breachWindowHours: number;
  shredRequired: boolean;
  dataLocalization: "low" | "medium" | "high" | "very_high";
  applicableRegulations: (typeof GLOBAL_REGULATIONS)[string][];
} {
  let consentModel: "opt_in" | "opt_out" = "opt_out";
  let breachWindowHours = 72;
  let shredRequired = false;
  let dataLocalization: "low" | "medium" | "high" | "very_high" = "low";
  const applicableRegulations: (typeof GLOBAL_REGULATIONS)[string][] = [];

  const localizationOrder = ["low", "medium", "high", "very_high"];

  for (const reg of regulations) {
    const regData = GLOBAL_REGULATIONS[reg];
    if (regData) {
      applicableRegulations.push(regData);

      // If any law requires opt-in, use opt-in globally
      if (regData.consentModel === "opt_in") {
        consentModel = "opt_in";
      }

      // Use the shortest breach window
      if (regData.breachWindow < breachWindowHours) {
        breachWindowHours = regData.breachWindow;
      }

      // If any law requires shredding, apply globally
      if (regData.shredRequired) {
        shredRequired = true;
      }

      // Use the most stringent data localization requirement
      const currentIdx = localizationOrder.indexOf(dataLocalization);
      const newIdx = localizationOrder.indexOf(regData.dataLocalization);
      if (newIdx > currentIdx) {
        dataLocalization = regData.dataLocalization;
      }
    }
  }

  return {
    consentModel,
    breachWindowHours,
    shredRequired,
    dataLocalization,
    applicableRegulations,
  };
}

export interface ProgramGenerationResult {
  orgProfileId: string;
  generated: {
    policies: number;
    dataInventoryItems: number;
    pias: number;
    playbooks: string[];
    privacyControls: number;
    trainingModules: number;
    lifecycleTasks: number;
    ropaRecords: number;
    cookieCategories: number;
    vendorTemplates: number;
    privacyRisks: number;
  };
  manifest: GenerationManifest;
}

export interface GenerationManifest {
  generatedAt: Date;
  orgProfileId: string;
  inputSummary: {
    companyType: string;
    regulations: string[];
    dataCategories: string[];
    priorityAreas: string[];
    riskAppetite: string;
  };
  artifacts: {
    type: string;
    id: string;
    title: string;
    reason: string;
  }[];
}

/**
 * Generate a complete privacy program based on onboarding data
 */
export async function generatePrivacyProgram(
  profile: OrgProfile,
): Promise<ProgramGenerationResult> {
  const manifest: GenerationManifest = {
    generatedAt: new Date(),
    orgProfileId: profile.id,
    inputSummary: {
      companyType: profile.companyType || "other",
      regulations: (profile.regulations as string[]) || [],
      dataCategories: (profile.dataCategories as string[]) || [],
      priorityAreas: (profile.priorityAreas as string[]) || [],
      riskAppetite: profile.riskTolerance || "moderate",
    },
    artifacts: [],
  };

  const result: ProgramGenerationResult = {
    orgProfileId: profile.id,
    generated: {
      policies: 0,
      dataInventoryItems: 0,
      pias: 0,
      playbooks: [],
      privacyControls: 0,
      trainingModules: 0,
      lifecycleTasks: 0,
      ropaRecords: 0,
      cookieCategories: 0,
      vendorTemplates: 0,
      privacyRisks: 0,
    },
    manifest,
  };

  // 1. Generate Policies based on regulations
  const generatedPolicies = await generatePolicies(profile, manifest);
  result.generated.policies = generatedPolicies.length;

  // 2. Generate Data Inventory based on data categories
  const generatedInventory = await generateDataInventory(profile, manifest);
  result.generated.dataInventoryItems = generatedInventory.length;

  // 3. Generate PIAs for high-risk processing activities
  const generatedPias = await generatePIAs(profile, manifest);
  result.generated.pias = generatedPias.length;

  // 4. Spawn relevant Playbooks based on company type
  const spawnedPlaybooks = await spawnPlaybooks(profile, manifest);
  result.generated.playbooks = spawnedPlaybooks;

  // 5. Seed Privacy Controls based on compliance targets
  const generatedControls = await generatePrivacyControls(profile, manifest);
  result.generated.privacyControls = generatedControls;

  // 6. Create Training Modules and initial assignments
  const generatedTraining = await generateTraining(profile, manifest);
  result.generated.trainingModules = generatedTraining;

  // 7. Create prioritized Lifecycle Tasks
  const generatedTasks = await generateLifecycleTasks(profile, manifest);
  result.generated.lifecycleTasks = generatedTasks.length;

  // 8. Generate RoPA records based on data categories
  const generatedRopa = await generateRopaRecords(profile, manifest);
  result.generated.ropaRecords = generatedRopa.length;

  // 9. Generate Cookie Categories for consent management
  const generatedCookies = await generateCookieCategories(manifest);
  result.generated.cookieCategories = generatedCookies.length;

  // 10. Generate Vendor Templates based on company type
  const generatedVendors = await generateVendorTemplates(profile, manifest);
  result.generated.vendorTemplates = generatedVendors.length;

  // 11. Generate Privacy Risk Register entries
  const generatedRisks = await generatePrivacyRisks(profile, manifest);
  result.generated.privacyRisks = generatedRisks.length;

  // 12. Update org profile to assessment stage
  await storage.updateOrgProfile(profile.id, {
    currentStage: "assessment",
  });

  return result;
}

// Note: AI policy generation is deprecated in favor of pre-filled industry templates
// This function is kept for reference but all policy generation now uses getPrefilledPolicyContent
async function generateAIPolicyContent(
  policyTitle: string,
  policyType: string,
  orgName: string,
  companyType: string,
  regulations: string[],
  _dataCategories: string[],
): Promise<string> {
  // Use pre-filled templates directly - they provide industry-standard content
  // without requiring AI API calls, making the system more reliable and cost-effective
  return getPrefilledPolicyContent(policyTitle, orgName, companyType, regulations);
}

// ============================================
// COMPREHENSIVE POLICY CONTENT TEMPLATES
// Industry-standard language with placeholders
// ============================================

const POLICY_CONTENT_TEMPLATES: Record<string, string> = {
  "Data Privacy Governance Policy": `# Data Privacy Governance Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-DPG-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose and Scope

### 1.1 Purpose
This policy establishes [ORGANIZATION_NAME]'s comprehensive framework for privacy governance in accordance with ISO 27701:2019 Privacy Information Management System (PIMS) requirements and the NIST Privacy Framework. It defines the organizational structure, roles, responsibilities, and processes necessary to ensure lawful, fair, and transparent processing of personal data.

### 1.2 Scope
This policy applies to:
- All personal data processed by [ORGANIZATION_NAME], whether on-chain or off-chain
- All employees, contractors, vendors, and third parties with access to personal data
- All systems, applications, and processes that collect, store, process, or transmit personal data
- All blockchain-related operations including wallet management, transaction processing, and smart contract interactions

### 1.3 Regulatory Framework
This policy supports compliance with:
- General Data Protection Regulation (GDPR)
- California Consumer Privacy Act (CCPA/CPRA)
- [ADDITIONAL_REGULATIONS]

## 2. Definitions

| Term | Definition |
|------|------------|
| **Personal Data** | Any information relating to an identified or identifiable natural person |
| **Data Subject** | An individual whose personal data is processed |
| **Processing** | Any operation performed on personal data, including collection, storage, modification, or deletion |
| **Controller** | Entity that determines the purposes and means of processing |
| **Processor** | Entity that processes personal data on behalf of the controller |
| **Crypto-Shredding** | Technique for rendering personal data unrecoverable by securely destroying encryption keys |
| **Wallet-Identity Link** | The association between a blockchain wallet address and a natural person's identity |

## 3. Privacy Governance Structure

### 3.1 Data Protection Officer (DPO)
The DPO is responsible for:
- Overseeing data protection strategy and implementation
- Serving as the point of contact for supervisory authorities and data subjects
- Monitoring compliance with privacy regulations
- Advising on Privacy Impact Assessments (PIAs) and Data Protection Impact Assessments (DPIAs)
- Reporting to executive leadership on privacy matters

**DPO Contact**: [DPO_EMAIL]

### 3.2 Privacy Steering Committee
The Privacy Steering Committee meets [FREQUENCY] and comprises:
- Data Protection Officer (Chair)
- Chief Information Security Officer
- Chief Technology Officer
- Legal Counsel
- Representatives from Engineering, Product, and Compliance

### 3.3 Department Privacy Champions
Each department shall designate a Privacy Champion responsible for:
- Implementing privacy requirements within their department
- Escalating privacy concerns to the DPO
- Participating in privacy training and awareness programs

## 4. Privacy Principles

[ORGANIZATION_NAME] adheres to the following foundational privacy principles:

### 4.1 Lawfulness, Fairness, and Transparency
- All processing activities shall have a valid legal basis
- Data subjects shall be informed about processing activities through clear privacy notices
- Processing shall not be conducted in ways that are detrimental to data subjects

### 4.2 Purpose Limitation
- Personal data shall only be collected for specified, explicit, and legitimate purposes
- Further processing must be compatible with original purposes or have a separate legal basis

### 4.3 Data Minimization
- Only personal data that is necessary for the specified purpose shall be collected
- Regular reviews shall identify and remove unnecessary data

### 4.4 Accuracy
- Personal data shall be accurate and kept up to date
- Inaccurate data shall be rectified or erased without delay

### 4.5 Storage Limitation
- Personal data shall be retained only as long as necessary for the processing purpose
- Retention schedules shall be documented and enforced

### 4.6 Integrity and Confidentiality
- Appropriate technical and organizational measures shall protect personal data
- Measures shall protect against unauthorized access, loss, or destruction

### 4.7 Accountability
- [ORGANIZATION_NAME] shall demonstrate compliance with privacy principles
- Documentation shall be maintained for all processing activities

## 5. Blockchain-Specific Privacy Considerations

### 5.1 On-Chain Data Management
Given the immutable nature of blockchain data:
- Personal data shall NOT be stored directly on-chain unless absolutely necessary
- Where on-chain storage is required, data shall be encrypted with recoverable keys subject to Crypto-Shredding
- Wallet addresses shall be treated as pseudonymous personal data when linked to identity

### 5.2 Crypto-Shredding Procedures
To enable the right to erasure for on-chain data:
- Encryption keys for on-chain personal data shall be managed through the Key Management System
- Upon valid erasure request, relevant encryption keys shall be securely destroyed
- This renders associated on-chain data unrecoverable, achieving functional deletion

### 5.3 Wallet-Identity Link Protection
- Associations between wallet addresses and personal identities are Tier 3 (Confidential) data
- These links shall be stored off-chain with encryption
- Access to wallet-identity mappings requires multi-party authorization

## 6. Compliance and Monitoring

### 6.1 Privacy Audits
- Internal privacy audits shall be conducted [AUDIT_FREQUENCY]
- External audits may be required for regulatory or certification purposes
- Audit findings shall be tracked and remediated within defined timeframes

### 6.2 Metrics and Reporting
The following metrics shall be tracked and reported:
- Number and status of data subject requests (DSARs)
- Privacy incidents and breaches
- Training completion rates
- Audit findings and remediation status

### 6.3 Continuous Improvement
- Privacy controls shall be reviewed and updated based on:
  - Audit findings
  - Regulatory changes
  - Industry best practices
  - Incident lessons learned

## 7. Related Documents

- Data Subject Rights Procedure (POL-DSR-001)
- Data Breach Notification Policy (POL-DBN-001)
- Crypto-Shredding Execution Policy (POL-CSE-001)
- Privacy Impact Assessment Procedure (POL-PIA-001)

## 8. Policy Review

This policy shall be reviewed annually or upon significant changes to:
- Applicable regulations
- Business operations
- Technology infrastructure
- Organizational structure

---
**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| CEO | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Data Subject Rights Procedure": `# Data Subject Rights Procedure

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-DSR-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This procedure establishes [ORGANIZATION_NAME]'s process for receiving, verifying, and fulfilling Data Subject Access Requests (DSARs) in compliance with applicable privacy regulations including GDPR Articles 15-22 and CCPA/CPRA requirements.

## 2. Scope

This procedure covers the following data subject rights:
- **Right of Access** (Article 15 GDPR) - Obtain confirmation and copies of personal data
- **Right to Rectification** (Article 16 GDPR) - Correct inaccurate personal data
- **Right to Erasure** (Article 17 GDPR) - Request deletion of personal data ("right to be forgotten")
- **Right to Restriction** (Article 18 GDPR) - Limit processing of personal data
- **Right to Data Portability** (Article 20 GDPR) - Receive data in machine-readable format
- **Right to Object** (Article 21 GDPR) - Object to processing based on legitimate interests
- **Rights related to Automated Decision-Making** (Article 22 GDPR)

## 3. Request Submission Channels

Data subjects may submit requests through:
- **Online Portal**: [DSAR_PORTAL_URL]
- **Email**: [PRIVACY_EMAIL]
- **Mail**: [MAILING_ADDRESS]
- **In-App Request**: Settings > Privacy > Submit Request

## 4. Request Handling Process

### 4.1 Receipt and Acknowledgment (T+0 to T+3 days)
1. Log request in DSAR tracking system with unique reference number
2. Send acknowledgment to data subject within 3 business days
3. Include expected response timeline and any additional information needed

### 4.2 Identity Verification (T+3 to T+7 days)
**Standard Verification (Low-Risk Requests)**:
- Confirm email address matches account on file
- Verify account credentials or send verification code

**Enhanced Verification (High-Risk Requests - Erasure, Bulk Access)**:
- Request government-issued ID
- Match against KYC records on file
- Video verification may be required for high-value accounts

**Anti-Social Engineering Measures**:
- Never confirm account existence to unverified requestors
- Require out-of-band verification for account changes
- Flag suspicious patterns (multiple requests, unusual timing)

### 4.3 Request Processing (T+7 to T+25 days)
1. Identify all systems containing subject's personal data
2. Collect and compile data from:
   - User database
   - Transaction records
   - Communication logs
   - Analytics systems
   - Third-party processors
   - On-chain wallet associations

3. For **Access Requests**:
   - Compile data inventory report
   - Include data sources, retention periods, and recipients
   - Redact third-party personal data

4. For **Erasure Requests**:
   - Evaluate against retention requirements and legal holds
   - Process deletion across all systems
   - Initiate Crypto-Shredding for on-chain data links
   - Document deletion confirmation from all systems

5. For **Portability Requests**:
   - Export data in JSON or CSV format
   - Provide secure download link with time-limited access

### 4.4 Response and Delivery (T+25 to T+30 days)
1. Prepare response letter with:
   - Summary of actions taken
   - Data inventory (for access requests)
   - Explanation of any partial fulfillment or denial
   - Appeal rights and contact information

2. Deliver through secure channel matching request method
3. Log completion in DSAR tracking system

## 5. Timelines

| Request Type | Standard Timeline | Extended Timeline (Complex) |
|--------------|------------------|----------------------------|
| Access | 30 days | 60 days (with notification) |
| Rectification | 30 days | 60 days (with notification) |
| Erasure | 30 days | 60 days (with notification) |
| Portability | 30 days | 60 days (with notification) |
| Objection | 30 days | N/A |

## 6. Exceptions and Limitations

Requests may be denied or limited when:
- Identity cannot be verified
- Request is manifestly unfounded or excessive
- Retention is required for legal compliance (AML, tax)
- Data is necessary for legal claims defense
- Third-party rights would be adversely affected

## 7. Documentation and Audit Trail

All DSAR activities shall be logged including:
- Request receipt timestamp
- Verification steps taken
- Systems searched
- Data provided or actions taken
- Response delivery confirmation
- Staff involved in processing

Records shall be retained for [RETENTION_PERIOD] years.

## 8. Escalation

Complex or disputed requests shall be escalated to:
1. Data Protection Officer
2. Legal Counsel
3. Privacy Steering Committee (if required)`,

  "Data Breach Notification Policy": `# Data Breach Notification Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-DBN-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This policy establishes [ORGANIZATION_NAME]'s procedures for detecting, assessing, containing, and reporting personal data breaches in compliance with GDPR Article 33/34, CCPA breach notification requirements, and other applicable regulations.

## 2. Definition of Personal Data Breach

A personal data breach is a security incident leading to:
- **Unauthorized access** to personal data
- **Unauthorized disclosure** of personal data
- **Loss** of personal data
- **Alteration** of personal data
- **Destruction** of personal data

This includes but is not limited to:
- Cyber attacks (ransomware, phishing, SQL injection)
- Lost or stolen devices containing personal data
- Unauthorized employee access
- Accidental disclosure via email or misconfiguration
- Vendor/third-party security incidents
- Compromise of wallet-identity linking systems

## 3. Breach Response Timeline

### T+0: Detection and Initial Response
**Immediate Actions (0-2 hours)**:
- Activate Incident Response Team
- Preserve evidence and forensic data
- Initiate containment measures
- Document initial findings

### T+2: Containment and Assessment
**Assessment Phase (2-12 hours)**:
- Determine scope and affected data types
- Identify affected data subjects
- Assess risk level using criteria in Section 4
- Engage external forensics if required

### T+12: Investigation and Documentation
**Investigation Phase (12-48 hours)**:
- Complete forensic analysis
- Document attack vector and timeline
- Prepare breach assessment report
- Draft regulatory notification

### T+48: Notification Preparation
**Notification Phase (48-72 hours)**:
- DPO final review of breach assessment
- Legal review of notification language
- Prepare regulatory authority notification
- Prepare data subject notification (if required)

### T+72: Regulatory Notification (GDPR Deadline)
- Submit notification to Lead Supervisory Authority
- Include all required elements per Section 5

## 4. Risk Assessment Criteria

### 4.1 Severity Classification

**Critical (Notify within 24 hours)**:
- Financial data (bank accounts, card numbers) exposed
- Credentials compromised
- Private keys or seed phrases exposed
- Large-scale KYC document breach (>1,000 subjects)
- Wallet-identity links exposed with financial impact

**High (Notify within 72 hours)**:
- KYC documents exposed (<1,000 subjects)
- Email and personal contact information exposed
- Transaction history with identifiable links
- Internal system access compromised

**Medium (Document and Monitor)**:
- Pseudonymous data exposed (wallet addresses only)
- Encrypted data exposed (keys not compromised)
- Limited scope, quickly contained

**Low (Document Only)**:
- Public data inadvertently disclosed
- Data exposed to authorized personnel only
- Immediately detected and reversed

### 4.2 Risk Factors
Consider the following when assessing risk:
- Type and sensitivity of data
- Number of affected individuals
- Potential consequences (identity theft, financial loss, discrimination)
- Special categories of data involved
- Ease of identification from the data

## 5. Notification Requirements

### 5.1 Regulatory Authority Notification (GDPR Art. 33)
Required when breach is likely to result in risk to rights and freedoms.

**Content Requirements**:
1. Nature of the breach including:
   - Categories of data subjects affected
   - Approximate number of subjects
   - Categories of personal data
   - Approximate number of records
2. DPO contact information
3. Likely consequences of the breach
4. Measures taken or proposed to address the breach

**Submit to**: [SUPERVISORY_AUTHORITY]
**Portal**: [NOTIFICATION_PORTAL_URL]

### 5.2 Data Subject Notification (GDPR Art. 34)
Required when breach is likely to result in **high risk** to rights and freedoms.

**Content Requirements**:
1. Clear, plain language description of the breach
2. DPO contact information
3. Likely consequences
4. Measures taken to address the breach
5. Recommendations for individuals to protect themselves

**Exemptions** (notification not required if):
- Data was encrypted and keys not compromised
- Subsequent measures ensure high risk no longer likely
- Disproportionate effort required (use public notice instead)

### 5.3 CCPA/CPRA Notification Requirements
- Notify California Attorney General if >500 California residents affected
- Notify affected individuals by mail or email
- Offer 12 months of identity theft protection services

## 6. Post-Breach Activities

### 6.1 Lessons Learned Review
Within 30 days of breach closure:
- Conduct root cause analysis
- Identify control failures
- Document lessons learned
- Update security controls

### 6.2 Regulatory Follow-Up
- Respond to authority inquiries within required timeframes
- Provide additional information as requested
- Implement required remediation measures

### 6.3 Documentation Retention
Maintain breach records for minimum [RETENTION_PERIOD] years including:
- Incident timeline
- Evidence collected
- Decisions made and rationale
- Notifications sent
- Remediation actions taken

## 7. Contact Information

| Role | Contact | Availability |
|------|---------|--------------|
| Security Operations | [SECURITY_EMAIL] | 24/7 |
| Data Protection Officer | [DPO_EMAIL] | Business Hours |
| Legal Counsel | [LEGAL_EMAIL] | Business Hours |
| Executive Escalation | [EXEC_EMAIL] | As Needed |`,

  "Consent Management Policy": `# Consent Management Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CMP-001 |
| Version | 1.0 |
| Classification | Public/Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This policy establishes [ORGANIZATION_NAME]'s framework for obtaining, recording, and managing consent for the processing of personal data in compliance with GDPR, ePrivacy Directive, CCPA/CPRA, and other applicable regulations.

## 2. Scope

This policy applies to all consent collection and management activities including:
- Marketing and promotional communications
- Cookie and tracking technology deployment
- Third-party data sharing
- Profiling and automated decision-making
- Processing of special categories of data
- Cross-border data transfers

## 3. Consent Principles

### 3.1 Freely Given
- Consent must be a genuine choice with no detriment for refusal
- Service access shall not be conditional on unnecessary consent
- Separate consent shall be obtained for different processing purposes
- Power imbalances shall be considered (employer-employee, service provider)

### 3.2 Specific
- Consent requests shall clearly identify:
  - The data controller(s)
  - Each purpose for which consent is sought
  - Types of processing activities
  - Third parties who may receive data

### 3.3 Informed
- Privacy notices shall be provided before or at time of consent
- Information shall be provided in clear, plain language
- All material information shall be disclosed

### 3.4 Unambiguous
- Consent shall be obtained through clear affirmative action
- Pre-ticked boxes, silence, or inactivity do NOT constitute consent
- Consent shall be as easy to withdraw as to give

## 4. Consent Collection Methods

### 4.1 Website/App Registration
**Checkboxes for**:
- [ ] I accept the Terms of Service and Privacy Policy (required)
- [ ] I consent to receiving marketing communications (optional)
- [ ] I consent to my data being used for analytics and personalization (optional)

**Implementation Requirements**:
- Checkboxes must be unchecked by default
- Links to full policies must be accessible
- Consent must be recorded with timestamp and version

### 4.2 Cookie Consent Banner
Implement a compliant cookie consent mechanism with:

**Layer 1 (Banner)**:
- Brief explanation of cookie usage
- Accept All / Reject All / Manage Preferences buttons
- Link to Cookie Policy

**Layer 2 (Preference Center)**:
- Necessary cookies (always active, no consent required)
- Functional cookies (optional)
- Analytics cookies (optional)
- Marketing cookies (optional)

**Technical Implementation**:
- Block non-essential cookies until consent obtained
- Store consent preferences in first-party cookie
- Respect Global Privacy Control (GPC) signals
- Provide "Do Not Sell" link for CCPA compliance

### 4.3 In-App Consent Flows
For specific features requiring additional consent:
- Just-in-time consent prompts explaining the specific use
- Clear accept/decline options
- Ability to change preferences in settings

## 5. Consent Records

### 5.1 Record Requirements
For each consent, record:
- Data subject identifier (user ID, email hash)
- Timestamp of consent
- Version of consent text/policy shown
- Method of consent (checkbox, button, signature)
- Specific purposes consented to
- IP address (where applicable)
- Source URL or application context

### 5.2 Record Retention
- Consent records shall be retained for duration of processing plus [RETENTION_PERIOD] years
- Records shall be immediately accessible for DSAR responses
- Audit trail of consent changes must be maintained

## 6. Consent Withdrawal

### 6.1 Withdrawal Mechanisms
Data subjects may withdraw consent via:
- Account settings preference center
- Unsubscribe links in marketing emails
- Cookie consent banner (re-accessible via footer link)
- DSAR portal or direct contact with DPO

### 6.2 Processing Upon Withdrawal
- Withdrawal shall be processed within 24 hours
- Processing based on withdrawn consent shall cease immediately
- Alternative legal bases may allow continued processing
- Prior processing remains lawful

## 7. Special Categories

### 7.1 Biometric Data Consent
For facial recognition or fingerprint processing:
- Explicit, granular consent required
- Written record of consent
- Clear explanation of biometric template usage
- Immediate deletion option

### 7.2 Minor's Consent
For services directed at children:
- Age verification mechanisms required
- Parental consent required for users under [AGE_OF_CONSENT]
- Simplified, child-friendly privacy notices

## 8. Consent Refresh

Consent shall be refreshed:
- Every [CONSENT_REFRESH_PERIOD] months for marketing consent
- When processing purposes materially change
- When new third parties are added
- When privacy policy undergoes significant updates

## 9. Related Documents

- Cookie Policy (POL-CKP-001)
- Privacy Notice (POL-PN-001)
- Marketing Communications Policy (POL-MCP-001)`,

  "Crypto-Shredding Execution Policy": `# Crypto-Shredding Execution Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CSE-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] / [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This policy establishes [ORGANIZATION_NAME]'s procedures for achieving effective data erasure through cryptographic key destruction (Crypto-Shredding), enabling compliance with the right to erasure under GDPR Article 17 while maintaining blockchain data integrity.

## 2. Background: The Immutability Paradox

Blockchain technology creates an inherent conflict between:
- **Immutability**: Data written to blockchain cannot be altered or deleted
- **Right to Erasure**: Privacy regulations require deletion upon valid request

**Crypto-Shredding resolves this by**:
- Encrypting personal data before any on-chain storage
- Storing encryption keys separately from encrypted data
- Destroying keys upon erasure request, rendering data unrecoverable

## 3. Scope

This policy applies to:
- All personal data with on-chain components
- Wallet-identity linking data
- Transaction metadata containing personal identifiers
- Any encrypted personal data requiring deletion capability

## 4. Encryption Architecture

### 4.1 Key Hierarchy
\`\`\`
Master Key (HSM-Protected)
    └── Data Encryption Keys (DEKs)
        └── Per-User Keys
            ├── Wallet-Identity Link Key
            ├── KYC Document Key
            └── Transaction Metadata Key
\`\`\`

### 4.2 Key Generation
- Keys shall be generated using NIST-approved algorithms
- Minimum key length: AES-256 for symmetric, RSA-2048/ECDSA-256 for asymmetric
- Keys shall be generated within HSM or FIPS 140-2 validated modules

### 4.3 Key Storage
- Master keys stored in Hardware Security Module (HSM)
- Data Encryption Keys stored in encrypted key vault
- Per-user keys derived and stored separately from encrypted data
- Geographic separation between encrypted data and key storage

## 5. Crypto-Shredding Procedure

### 5.1 Pre-Shredding Checklist
Before initiating Crypto-Shredding:
- [ ] Valid erasure request received and verified
- [ ] Identity verification completed (enhanced verification for high-risk)
- [ ] No legal holds or retention requirements prevent deletion
- [ ] Backup copies identified for key destruction
- [ ] Multi-party authorization obtained (Section 6)

### 5.2 Execution Steps

**Step 1: Key Identification**
\`\`\`
1. Retrieve user record from identity database
2. Query Key Management System for associated keys:
   - Key IDs
   - Key types (wallet-link, KYC, metadata)
   - Associated encrypted data locations
3. Document all keys to be destroyed
\`\`\`

**Step 2: Key Destruction**
\`\`\`
1. Initiate multi-party authorization workflow
2. Upon approval, execute key destruction:
   - Remove key from active key store
   - Overwrite key material using secure deletion
   - Update key status to "DESTROYED"
3. Propagate destruction to backup systems within 24 hours
\`\`\`

**Step 3: Verification**
\`\`\`
1. Attempt to decrypt sample of associated data
2. Confirm decryption failure (expected)
3. Generate destruction certificate with:
   - Key IDs destroyed
   - Timestamp of destruction
   - Authorizing parties
   - Verification results
\`\`\`

**Step 4: Audit Logging**
\`\`\`
1. Log destruction event with immutable timestamp
2. Store destruction certificate
3. Update DSAR tracking system
4. Retain audit log for [RETENTION_PERIOD] years
\`\`\`

## 6. Authorization Requirements

### 6.1 Single-User Keys
- Two-party authorization required
- Parties must be from different departments (e.g., Privacy + Security)

### 6.2 Bulk Key Destruction (>10 users)
- Three-party authorization required
- Must include DPO or delegate
- 24-hour cooling-off period before execution

### 6.3 Master Key Rotation/Destruction
- Executive authorization required
- Board notification required
- Full backup verification before execution

## 7. Technical Specifications

### 7.1 Approved Cryptographic Standards
| Purpose | Algorithm | Minimum Key Length |
|---------|-----------|-------------------|
| Symmetric Encryption | AES-GCM | 256 bits |
| Key Wrapping | AES-KW | 256 bits |
| Digital Signatures | ECDSA | P-256 |
| Hash Functions | SHA-256 or SHA-3 | N/A |

### 7.2 Secure Deletion Standards
Key material shall be destroyed according to NIST SP 800-88 Rev. 1:
- Clear: Logical overwrite (minimum)
- Purge: Cryptographic erase or physical destruction
- Destroy: Physical destruction of media (for decommissioned HSMs)

## 8. Limitations and Disclosures

### 8.1 Disclosure to Data Subjects
Upon Crypto-Shredding completion, inform data subjects:
- On-chain data remains but is cryptographically inaccessible
- Associated metadata and encryption keys have been destroyed
- The data is functionally equivalent to deleted for all practical purposes

### 8.2 Known Limitations
- Transaction values on public blockchains remain visible (not personal data)
- Block explorers may cache historical data (third-party responsibility)
- Smart contract events may contain pseudonymous identifiers

## 9. Post-Quantum Considerations

In preparation for quantum computing threats:
- Monitor NIST Post-Quantum Cryptography standardization
- Plan migration path to ML-KEM (Kyber) and ML-DSA (Dilithium)
- Conduct annual cryptographic inventory reviews
- Implement crypto-agility in key management systems

## 10. Related Documents

- Key Management Policy (POL-KM-001)
- Data Retention Schedule (POL-DRS-001)
- DSAR Fulfillment Procedure (POL-DSR-001)`,

  "Cross-Border Data Transfer Policy": `# Cross-Border Data Transfer Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CBDT-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This policy governs [ORGANIZATION_NAME]'s transfer of personal data across international borders in compliance with GDPR Chapter V, Schrems II requirements, and other applicable data localization laws.

## 2. Scope

This policy applies to all transfers of personal data:
- From the EEA to third countries
- Between jurisdictions with different data protection standards
- To third-party processors located outside the originating jurisdiction
- Via cloud services with data centers in multiple jurisdictions

## 3. Transfer Mechanism Hierarchy

### 3.1 Adequacy Decisions (Preferred)
Transfers to countries with EU adequacy decisions require no additional safeguards:
- Andorra, Argentina, Canada (commercial), Faroe Islands, Guernsey
- Isle of Man, Israel, Japan, Jersey, New Zealand
- Republic of Korea, Switzerland, United Kingdom, Uruguay
- United States (Data Privacy Framework participants only)

### 3.2 Standard Contractual Clauses (SCCs)
For transfers without adequacy:
- Use EU Commission-approved SCCs (2021 version)
- Complete Transfer Impact Assessment (TIA) per Schrems II
- Implement supplementary measures where required

### 3.3 Binding Corporate Rules (BCRs)
For intra-group transfers:
- Approved BCRs from Lead Supervisory Authority
- Annual BCR compliance reviews
- BCR training for all personnel with data access

### 3.4 Derogations (Exceptional Use Only)
Limited use for:
- Explicit consent for occasional transfers
- Necessary for contract performance
- Important public interest grounds
- Legal claims establishment or defense

## 4. Transfer Impact Assessment (TIA)

### 4.1 Assessment Triggers
Conduct TIA for all transfers relying on SCCs to countries without adequacy.

### 4.2 TIA Components

**Step 1: Transfer Mapping**
- Identify personal data categories transferred
- Document transfer recipients and purposes
- Map data flow from origin to destination

**Step 2: Destination Country Assessment**
Evaluate:
- Surveillance laws and practices
- Government access to data
- Data protection authority effectiveness
- Judicial remedies available
- Rule of law indicators

**Step 3: Risk Evaluation**
- Assess likelihood of government access
- Evaluate impact on data subjects
- Consider data sensitivity and volume

**Step 4: Supplementary Measures**
If risks identified, implement:
- Technical measures (encryption, pseudonymization)
- Organizational measures (policies, training)
- Contractual measures (additional clauses)

### 4.3 TIA Documentation
Maintain records of:
- Assessment date and assessor
- Data flows analyzed
- Country assessment findings
- Risk conclusions
- Supplementary measures implemented
- Review schedule

## 5. Supplementary Measures Catalog

### 5.1 Technical Measures
| Measure | Description | Effectiveness |
|---------|-------------|---------------|
| End-to-end encryption | Data encrypted before transfer, keys retained in EEA | High |
| Pseudonymization | Re-identification data kept in EEA | Medium-High |
| Split processing | Sensitive processing in EEA only | Medium |
| Transport encryption | TLS 1.3 for data in transit | Low (insufficient alone) |

### 5.2 Organizational Measures
- Data minimization reviews
- Access control restrictions
- Staff training and awareness
- Incident response procedures
- Regular compliance audits

### 5.3 Contractual Measures
- Enhanced SCC annexes
- Transparency obligations for government requests
- Notification requirements
- Audit rights

## 6. US-Specific Transfers

### 6.1 Data Privacy Framework
For transfers to US:
- Verify recipient's DPF certification at dataprivacyframework.gov
- Confirm certification covers relevant data types
- Monitor for certification lapses

### 6.2 Additional Safeguards for US Transfers
Even with DPF certification, consider:
- Data minimization before transfer
- Pseudonymization where feasible
- Encryption with EEA-based key management
- Limiting access to US-based personnel

## 7. Cloud Service Considerations

### 7.1 Cloud Provider Assessment
Before engaging cloud providers:
- Review data center locations
- Understand data routing and replication
- Assess government access policies
- Verify appropriate transfer mechanisms

### 7.2 Contractual Requirements
Cloud provider agreements shall include:
- SCCs as applicable
- Notification of government access requests
- Data localization options where required
- Audit rights

## 8. Monitoring and Review

- Annual review of adequacy decisions status
- Quarterly review of high-risk transfers
- Immediate review upon regulatory guidance changes
- TIA updates when circumstances change

## 9. Related Documents

- Transfer Impact Assessment Template (TMP-TIA-001)
- Standard Contractual Clauses (executed versions)
- Vendor Risk Assessment Procedure (POL-VRA-001)`,

  "Cookie and Tracker Consent Policy": `# Cookie and Tracker Consent Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CTC-001 |
| Version | 1.0 |
| Classification | Public |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |

## 1. Purpose

This policy describes how [ORGANIZATION_NAME] uses cookies, pixels, and similar tracking technologies on our website and applications, and how users can control these technologies.

## 2. What Are Cookies and Trackers?

**Cookies** are small text files stored on your device when you visit our website. They help us:
- Remember your preferences and settings
- Understand how you use our services
- Improve your experience
- Provide relevant content

**Other Tracking Technologies** include:
- **Web beacons/pixels**: Tiny images that track page views and email opens
- **Local storage**: Browser storage for larger data amounts
- **Session replay tools**: Record user interactions for UX improvement
- **Fingerprinting**: Device identification (we do NOT use this)

## 3. Categories of Cookies We Use

### 3.1 Strictly Necessary Cookies
**These cookies are essential for the website to function and cannot be disabled.**

| Cookie Name | Purpose | Duration |
|-------------|---------|----------|
| session_id | Maintains your login session | Session |
| csrf_token | Prevents cross-site request forgery attacks | Session |
| cookie_consent | Stores your cookie preferences | 12 months |
| auth_token | Authenticates API requests | 24 hours |

### 3.2 Functional Cookies
**These cookies enable enhanced functionality and personalization.**

| Cookie Name | Purpose | Duration |
|-------------|---------|----------|
| language_preference | Remembers your language selection | 12 months |
| theme_preference | Remembers dark/light mode choice | 12 months |
| timezone | Adjusts times to your local zone | 12 months |

### 3.3 Analytics Cookies
**These cookies help us understand how visitors interact with our website.**

| Cookie Name | Purpose | Duration | Provider |
|-------------|---------|----------|----------|
| _ga | Distinguishes unique users | 2 years | Google Analytics |
| _gid | Distinguishes unique users | 24 hours | Google Analytics |
| _gat | Throttles request rate | 1 minute | Google Analytics |

**Data collected**: Pages visited, time spent, referral source, device type, geographic region (not precise location).

**Data NOT collected**: Personal identifiers, financial data, precise location.

### 3.4 Marketing Cookies
**These cookies are used to deliver relevant advertisements.**

| Cookie Name | Purpose | Duration | Provider |
|-------------|---------|----------|----------|
| _fbp | Facebook pixel for ad tracking | 90 days | Meta |
| ads_tracking | Tracks ad campaign performance | 30 days | [AD_PROVIDER] |

**Note**: We only use marketing cookies with your explicit consent.

## 4. Your Cookie Choices

### 4.1 Consent Management
When you first visit our website, you will see a cookie consent banner with options to:
- **Accept All**: Enable all cookies
- **Reject All**: Enable only strictly necessary cookies
- **Manage Preferences**: Choose which categories to enable

### 4.2 Changing Your Preferences
You can change your cookie preferences at any time by:
- Clicking the "Cookie Settings" link in our website footer
- Using your browser settings to delete or block cookies
- Using the preference center in your account settings

### 4.3 Global Privacy Control (GPC)
We honor the Global Privacy Control signal. If your browser sends a GPC signal:
- Marketing cookies will be disabled by default
- Analytics may be limited to essential usage data
- We will treat this as a "Do Not Sell/Share" request under CCPA

### 4.4 Browser Settings
You can also control cookies through your browser:
- **Chrome**: Settings > Privacy and security > Cookies
- **Firefox**: Settings > Privacy & Security > Cookies
- **Safari**: Preferences > Privacy > Cookies
- **Edge**: Settings > Cookies and site permissions

**Note**: Blocking all cookies may impact website functionality.

## 5. Third-Party Cookies

Some cookies are placed by third-party services we use:

| Service | Purpose | Privacy Policy |
|---------|---------|----------------|
| Google Analytics | Website analytics | [policies.google.com/privacy](https://policies.google.com/privacy) |
| [OTHER_SERVICES] | [PURPOSES] | [PRIVACY_URLS] |

We require all third-party providers to:
- Process data in accordance with our instructions
- Implement appropriate security measures
- Not use data for their own purposes without consent

## 6. Data Retention

| Cookie Category | Retention Period |
|-----------------|------------------|
| Session cookies | Deleted when browser closes |
| Functional cookies | 12 months |
| Analytics cookies | 26 months |
| Marketing cookies | 90 days |

## 7. Updates to This Policy

We may update this policy to reflect changes in our practices or regulations. The "Effective Date" at the top indicates when the policy was last updated. Significant changes will be communicated through our website or email notification.

## 8. Contact Us

For questions about our use of cookies:
- **Email**: [PRIVACY_EMAIL]
- **Portal**: [DSAR_PORTAL_URL]
- **Data Protection Officer**: [DPO_NAME], [DPO_EMAIL]`,

  "California Consumer Privacy Notice": `# California Consumer Privacy Notice

**Effective Date**: [EFFECTIVE_DATE]
**Last Updated**: [EFFECTIVE_DATE]

This California Consumer Privacy Notice supplements [ORGANIZATION_NAME]'s Privacy Policy and applies solely to California residents ("consumers" or "you"). We adopt this notice to comply with the California Consumer Privacy Act of 2018 (CCPA) as amended by the California Privacy Rights Act of 2020 (CPRA).

## Information We Collect

In the preceding 12 months, we have collected the following categories of personal information:

| Category | Examples | Collected | Source | Purpose |
|----------|----------|-----------|--------|---------|
| **A. Identifiers** | Name, email, wallet address, IP address | Yes | Direct from you, automatic collection | Account creation, transaction processing |
| **B. CA Customer Records** | Name, address, payment information | Yes | Direct from you | KYC compliance, payment processing |
| **C. Protected Classifications** | Age, citizenship (for KYC) | Yes | Direct from you | Regulatory compliance |
| **D. Commercial Information** | Transaction history, token holdings | Yes | Automatic collection | Service provision, analytics |
| **E. Biometric Information** | Facial recognition (if used for KYC) | [YES/NO] | Direct from you | Identity verification |
| **F. Internet Activity** | Browsing history, interactions | Yes | Automatic collection | Service improvement, security |
| **G. Geolocation Data** | Approximate location from IP | Yes | Automatic collection | Fraud prevention, localization |
| **H. Sensory Data** | Audio recordings (support calls) | [YES/NO] | Direct from you | Customer support |
| **I. Professional Information** | Employment for institutional clients | [YES/NO] | Direct from you | Account verification |
| **J. Education Information** | Not collected | No | N/A | N/A |
| **K. Inferences** | Preferences, characteristics | Yes | Internal analysis | Personalization |
| **L. Sensitive Personal Information** | Government ID, precise geolocation | Yes | Direct from you | KYC compliance, security |

## How We Use Personal Information

We use personal information for the following business purposes:
- Providing our services and processing transactions
- Account creation and maintenance
- Identity verification and fraud prevention
- Customer support
- Marketing (with consent)
- Legal compliance (AML, tax reporting)
- Research and analytics

## Disclosure of Personal Information

In the preceding 12 months, we have disclosed the following categories of personal information for a business purpose:

| Category | Recipients | Purpose |
|----------|------------|---------|
| Identifiers | KYC/AML providers, payment processors | Compliance, payment processing |
| Transaction data | Blockchain networks, analytics providers | Service provision, compliance |
| Device information | Security vendors | Fraud prevention |

## Sale and Sharing of Personal Information

**We do NOT sell your personal information for monetary consideration.**

**Sharing for Cross-Context Behavioral Advertising**: [YES/NO]
- If YES: We share identifiers and internet activity with advertising partners
- You may opt out by clicking "Do Not Sell or Share My Personal Information" on our website

## Your California Privacy Rights

### Right to Know (Access)
You have the right to request disclosure of:
- Categories of personal information collected
- Categories of sources
- Business purposes for collection
- Categories of third parties with whom we share
- Specific pieces of personal information collected

### Right to Delete
You have the right to request deletion of personal information we have collected, subject to certain exceptions (legal obligations, ongoing transactions, security).

### Right to Correct
You have the right to request correction of inaccurate personal information.

### Right to Opt-Out of Sale/Sharing
You have the right to opt out of the sale or sharing of your personal information for cross-context behavioral advertising.

### Right to Limit Use of Sensitive Personal Information
You have the right to limit our use of sensitive personal information to purposes necessary for providing our services.

### Right to Non-Discrimination
We will not discriminate against you for exercising your privacy rights.

## How to Exercise Your Rights

**Submit a Request**:
- Online: [DSAR_PORTAL_URL]
- Email: [PRIVACY_EMAIL]
- Phone: [PHONE_NUMBER]

**Verification**: We will verify your identity before processing requests using:
- Email verification
- Account authentication
- Additional documentation for high-risk requests

**Authorized Agents**: You may designate an authorized agent to make requests on your behalf. We require written authorization and identity verification.

**Response Timing**: We will respond to verifiable requests within 45 days. We may extend by an additional 45 days if necessary, with notice.

## Contact for Questions

Data Protection Officer: [DPO_NAME]
Email: [DPO_EMAIL]
Address: [MAILING_ADDRESS]

## Changes to This Notice

We may update this notice periodically. The "Last Updated" date indicates when changes were last made.`,

  "Privacy Program Charter": `# Privacy Program Charter

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | CHR-PPG-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose and Scope

### 1.1 Purpose
This Privacy Program Charter establishes the formal mandate, governance structure, and operational framework for [ORGANIZATION_NAME]'s enterprise privacy program. It defines the organization's commitment to protecting personal data, ensuring regulatory compliance, and embedding privacy into all business operations.

### 1.2 Scope
This Charter applies to:
- All personal data processing activities conducted by [ORGANIZATION_NAME]
- All employees, contractors, vendors, and third parties acting on behalf of the organization
- All systems, applications, and processes that collect, store, process, or transmit personal data
- All jurisdictions in which [ORGANIZATION_NAME] operates or processes personal data
- All blockchain-related operations including on-chain and off-chain data management

---

## 2. Privacy Vision and Mission

### 2.1 Privacy Vision
"To be recognized as a trusted leader in privacy protection, where individuals have confidence that their personal data is handled with the highest standards of care, transparency, and security."

### 2.2 Privacy Mission
[ORGANIZATION_NAME] is committed to:
- Protecting the privacy rights of all individuals whose data we process
- Embedding privacy-by-design principles into all products, services, and operations
- Maintaining transparent data practices that empower data subjects
- Achieving and maintaining compliance with all applicable privacy regulations
- Fostering a culture of privacy awareness throughout the organization
- Implementing blockchain-specific privacy controls that balance transparency with individual rights

---

## 3. Governance Structure

### 3.1 Privacy Steering Committee
The Privacy Steering Committee provides strategic oversight and governance for the privacy program.

**Composition:**
- Data Protection Officer (Chair)
- Chief Information Security Officer
- Chief Technology Officer
- General Counsel / Chief Legal Officer
- Chief Compliance Officer
- Head of Human Resources
- Business Unit Representatives (rotating)

**Meeting Frequency:** [FREQUENCY]

**Responsibilities:**
- Approve privacy policies and standards
- Review privacy risk assessments and mitigation strategies
- Allocate resources for privacy initiatives
- Monitor regulatory developments and compliance status
- Approve material changes to data processing activities
- Review major privacy incidents and remediation actions

### 3.2 Data Protection Officer (DPO)
The DPO serves as the independent privacy advocate and regulatory liaison.

**DPO Contact:** [DPO_NAME] | [DPO_EMAIL]

**Key Responsibilities:**
- Lead the development and implementation of the privacy program
- Serve as the point of contact for supervisory authorities
- Advise on Privacy Impact Assessments and Data Protection Impact Assessments
- Monitor compliance with privacy regulations and internal policies
- Coordinate training and awareness programs
- Report to executive leadership and the Board on privacy matters
- Maintain independence from business unit influence on privacy decisions

### 3.3 CISO Coordination
The Chief Information Security Officer collaborates with the DPO to ensure technical controls support privacy objectives.

**CISO Contact:** [CISO_NAME]

**Joint Responsibilities:**
- Align security and privacy controls
- Coordinate incident response for privacy breaches
- Implement technical measures for data protection
- Conduct joint risk assessments

### 3.4 Privacy Champions Network
Each business unit designates a Privacy Champion to:
- Implement privacy requirements within their department
- Escalate privacy concerns to the DPO
- Participate in privacy training programs
- Support Privacy Impact Assessments for departmental projects

---

## 4. Regulatory Scope

### 4.1 Applicable Regulations
[ORGANIZATION_NAME]'s privacy program is designed to comply with:

**Primary Regulations:**
- General Data Protection Regulation (GDPR) - European Union
- California Consumer Privacy Act / California Privacy Rights Act (CCPA/CPRA)
- [ADDITIONAL_REGULATIONS]

**Sector-Specific Requirements:**
- Markets in Crypto-Assets Regulation (MiCA) - for blockchain operations
- Anti-Money Laundering (AML) / Know Your Customer (KYC) requirements
- Financial services privacy requirements as applicable

**International Standards:**
- ISO/IEC 27701:2019 Privacy Information Management
- NIST Privacy Framework
- ISO/IEC 27001 Information Security Management

### 4.2 Regulatory Monitoring
The privacy program includes ongoing monitoring of:
- New and amended privacy legislation
- Regulatory guidance and enforcement actions
- Industry best practices and standards updates
- Emerging privacy technologies and controls

---

## 5. Program Objectives

### 5.1 Annual Goals (Current Year)
| Objective | Target | Metric | Owner |
|-----------|--------|--------|-------|
| Complete enterprise data mapping | Q2 | 100% of systems inventoried | Privacy Manager |
| Achieve DSAR response SLA | Ongoing | <25 days average response time | DSAR Team |
| Conduct annual PIA reviews | Q4 | 100% of high-risk processing reviewed | DPO |
| Complete privacy training | Q3 | 95% employee completion rate | HR / Privacy |
| Implement vendor privacy assessments | Q2 | 100% of Tier 1 vendors assessed | Procurement / Privacy |
| Reduce privacy incidents | Ongoing | 20% reduction year-over-year | Security / Privacy |

### 5.2 Maturity Targets
The privacy program uses a 5-level maturity model:

| Level | Description | Target Timeline |
|-------|-------------|-----------------|
| Level 1 - Initial | Ad hoc privacy practices | Baseline |
| Level 2 - Developing | Basic policies and controls in place | Year 1 |
| Level 3 - Defined | Documented processes, consistent execution | Year 2 |
| Level 4 - Managed | Metrics-driven, measured and controlled | Year 3 |
| Level 5 - Optimizing | Continuous improvement, industry leading | Year 4+ |

**Current Maturity Level:** [To be assessed]
**Target Maturity Level (3-year):** Level 4 - Managed

---

## 6. Roles and Responsibilities Summary

| Role | Primary Responsibilities |
|------|-------------------------|
| **Board of Directors** | Oversight of privacy program, approve Charter |
| **Executive Leadership** | Allocate resources, set privacy culture |
| **Data Protection Officer** | Lead privacy program, regulatory liaison |
| **CISO** | Technical controls, security coordination |
| **Legal Counsel** | Regulatory interpretation, contract review |
| **Privacy Manager** | Day-to-day program operations |
| **Privacy Champions** | Departmental privacy implementation |
| **IT/Engineering** | Implement technical privacy controls |
| **HR** | Employee privacy, training coordination |
| **Procurement** | Vendor privacy assessments |
| **All Employees** | Comply with privacy policies, report concerns |

---

## 7. Program Elements

### 7.1 Policies and Standards
- Privacy Policy Suite (internal and external-facing)
- Data Classification Standard
- Data Retention Schedule
- Cross-Border Transfer Policy
- Incident Response Policy
- Vendor Privacy Assessment Procedures

### 7.2 Assessments
- Privacy Impact Assessments (PIAs)
- Data Protection Impact Assessments (DPIAs)
- Vendor Privacy Risk Assessments
- Annual Privacy Program Audits
- Third-Party Compliance Assessments (SOC 2, ISO 27001)

### 7.3 Training and Awareness
- Annual privacy training for all employees
- Role-specific training for high-risk roles (HR, Engineering, Support)
- Privacy Champion certification program
- Ongoing awareness campaigns and communications
- New employee privacy onboarding

### 7.4 Incident Response
- Privacy Incident Response Plan
- Breach notification procedures
- Regulatory reporting workflows
- Post-incident review and lessons learned
- Tabletop exercises and simulations

### 7.5 Data Subject Rights
- DSAR intake and fulfillment process
- Identity verification procedures
- Response tracking and SLA monitoring
- Crypto-shredding procedures for blockchain data

---

## 8. Metrics and Reporting

### 8.1 Key Performance Indicators (KPIs)

| Category | KPI | Target | Frequency |
|----------|-----|--------|-----------|
| **DSARs** | Average response time | <25 days | Monthly |
| **DSARs** | Completion rate | 100% | Monthly |
| **Incidents** | Time to detection | <24 hours | Quarterly |
| **Incidents** | Time to notification | <72 hours | Quarterly |
| **Training** | Completion rate | 95% | Quarterly |
| **Assessments** | PIAs completed on time | 100% | Quarterly |
| **Vendors** | High-risk vendors assessed | 100% | Annually |
| **Audits** | Finding remediation rate | 95% | Quarterly |

### 8.2 Board Reporting Requirements
The DPO shall provide reports to the Board of Directors:

**Quarterly Reports:**
- Privacy program status and key metrics
- Regulatory developments and compliance status
- Significant incidents and remediation actions
- Resource utilization and budget status

**Annual Reports:**
- Comprehensive privacy program assessment
- Maturity progression and benchmarking
- Strategic recommendations
- Multi-year roadmap and resource planning

---

## 9. Review and Update Cadence

### 9.1 Charter Review
This Charter shall be reviewed and updated:
- Annually as part of the privacy program review cycle
- Upon significant changes to applicable regulations
- Upon material changes to business operations or data processing
- Following significant privacy incidents requiring program changes

### 9.2 Policy Review Schedule
| Document Type | Review Frequency | Owner |
|--------------|-----------------|-------|
| Privacy Program Charter | Annual | DPO / Board |
| Privacy Policies | Annual | DPO |
| Standards and Procedures | Annual | Privacy Manager |
| Data Inventory | Semi-annual | Privacy Manager |
| Retention Schedules | Annual | Legal / Privacy |

---

## 10. Approval

This Privacy Program Charter is approved by the undersigned, authorizing the establishment and operation of [ORGANIZATION_NAME]'s privacy program as described herein.

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Board Representative | ____________ | __________ | [EFFECTIVE_DATE] |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial Charter |`,

  "Privacy Roles and Responsibilities Matrix": `# Privacy Roles and Responsibilities Matrix

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | MTX-PRR-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This Privacy Roles and Responsibilities Matrix defines the specific duties, accountabilities, and authority levels for privacy-related functions within [ORGANIZATION_NAME]. It ensures clear ownership of privacy activities and establishes escalation paths for privacy matters.

---

## 2. Role Definitions

### 2.1 Data Protection Officer (DPO)
**Reports to:** CEO / Board of Directors (with independence protections)
**Contact:** [DPO_EMAIL]

**Primary Responsibilities:**
- Serve as the organization's privacy subject matter expert
- Act as the point of contact for supervisory authorities and data subjects
- Advise on and monitor compliance with privacy regulations
- Lead Privacy Impact Assessments and DPIAs for high-risk processing
- Report to executive leadership and the Board on privacy matters
- Maintain independence from business unit influence on privacy decisions
- Coordinate privacy training and awareness programs
- Review and approve privacy policies and procedures

**Authority:**
- Access to all data processing activities and systems
- Authority to halt processing activities that pose unacceptable privacy risk
- Direct reporting line to executive leadership/Board
- Budget authority for privacy program operations

### 2.2 Privacy Manager
**Reports to:** Data Protection Officer
**Contact:** privacy@[ORGANIZATION_DOMAIN]

**Primary Responsibilities:**
- Execute day-to-day privacy program operations
- Manage the DSAR fulfillment process
- Coordinate privacy assessments and audits
- Maintain the data inventory and processing records
- Track and report on privacy metrics
- Support vendor privacy assessments
- Administer privacy training programs
- Manage privacy program documentation

### 2.3 Privacy Champions
**Reports to:** Department Head (with dotted line to DPO)

**Primary Responsibilities:**
- Serve as the privacy point of contact within their business unit
- Identify and escalate privacy concerns to the Privacy team
- Support PIAs for departmental projects and initiatives
- Promote privacy awareness within their department
- Ensure department compliance with privacy policies
- Participate in Privacy Champion training and meetings

**Privacy Champion Network:**
| Department | Champion Role |
|------------|--------------|
| Engineering | Engineering Privacy Champion |
| Product | Product Privacy Champion |
| Marketing | Marketing Privacy Champion |
| HR | HR Privacy Champion |
| Finance | Finance Privacy Champion |
| Customer Support | Support Privacy Champion |
| Legal | Legal Privacy Liaison |

### 2.4 IT Security / CISO
**Reports to:** CTO / CEO
**Contact:** [SECURITY_EMAIL]

**Primary Responsibilities:**
- Implement technical security controls that protect personal data
- Coordinate security incident response with privacy implications
- Manage encryption, access controls, and security monitoring
- Conduct security assessments and penetration testing
- Maintain security policies aligned with privacy requirements
- Collaborate on security and privacy risk assessments
- Implement data loss prevention (DLP) controls

### 2.5 Legal Counsel
**Reports to:** General Counsel / CEO
**Contact:** [LEGAL_EMAIL]

**Primary Responsibilities:**
- Interpret privacy regulations and provide legal guidance
- Review data processing agreements and vendor contracts
- Advise on cross-border data transfer mechanisms
- Support regulatory inquiries and enforcement actions
- Review privacy notices and consent language
- Advise on legal holds and litigation preservation
- Support DSAR responses with legal complexity

### 2.6 Human Resources
**Reports to:** Chief People Officer / CEO

**Primary Responsibilities:**
- Manage employee personal data in compliance with privacy policies
- Coordinate privacy training enrollment and tracking
- Handle employee DSARs and privacy requests
- Ensure HR systems comply with data minimization principles
- Support background check and pre-employment screening compliance
- Manage employee consent for internal data processing
- Coordinate with Legal on employment law privacy requirements

### 2.7 Business Units
**Accountability:** Department Heads

**Primary Responsibilities:**
- Identify and document data processing activities within the unit
- Complete Privacy Impact Assessments for new projects
- Ensure vendors meet privacy requirements before engagement
- Respond to DSARs within their data domain
- Report privacy incidents and concerns promptly
- Comply with data retention and deletion requirements
- Participate in privacy training and awareness programs

---

## 3. RACI Responsibility Matrix

**Legend:**
- **R** = Responsible (does the work)
- **A** = Accountable (final decision authority)
- **C** = Consulted (provides input)
- **I** = Informed (kept updated)

### 3.1 Policy and Governance

| Activity | DPO | Privacy Mgr | Legal | CISO | HR | Bus. Units | Board |
|----------|-----|-------------|-------|------|----|-----------:|-------|
| Privacy Policy Development | A | R | C | C | C | C | I |
| Policy Approval | R | C | C | C | C | I | A |
| Policy Communication | A | R | C | I | R | I | I |
| Privacy Program Strategy | A | R | C | C | C | C | I |
| Regulatory Monitoring | A | R | R | I | I | I | I |
| Annual Program Review | A | R | C | C | C | C | I |
| Privacy Budget Approval | R | C | I | I | I | I | A |

### 3.2 Privacy Impact Assessments (PIA/DPIA)

| Activity | DPO | Privacy Mgr | Legal | CISO | HR | Bus. Units | Champions |
|----------|-----|-------------|-------|------|----|-----------:|-----------|
| PIA Initiation | C | A | I | I | I | R | R |
| PIA Completion | C | A | C | C | C | R | R |
| PIA Review | A | R | C | C | I | C | I |
| DPIA Threshold Determination | A | R | C | C | I | C | I |
| DPIA Completion | A | R | C | R | C | R | C |
| DPIA Approval | A | R | C | C | I | I | I |
| Risk Mitigation Implementation | C | C | I | R | C | R | R |
| Regulatory Consultation Decision | A | R | R | I | I | I | I |

### 3.3 Data Subject Access Requests (DSARs)

| Activity | DPO | Privacy Mgr | Legal | CISO | HR | Bus. Units | Support |
|----------|-----|-------------|-------|------|----|-----------:|---------|
| DSAR Intake | C | A | I | I | I | I | R |
| Identity Verification | C | A | C | R | I | I | R |
| Data Collection | C | A | I | C | R | R | C |
| Response Preparation | C | A | C | I | C | C | R |
| Response Approval | A | R | C | I | I | I | I |
| Complex Request Escalation | A | R | R | C | C | C | I |
| Appeal Handling | A | R | R | I | I | I | I |

### 3.4 Training and Awareness

| Activity | DPO | Privacy Mgr | Legal | CISO | HR | Bus. Units | Champions |
|----------|-----|-------------|-------|------|----|-----------:|-----------|
| Training Content Development | A | R | C | C | C | I | C |
| Training Delivery | C | R | I | I | R | I | C |
| Training Tracking | C | A | I | I | R | I | I |
| Role-Specific Training | A | R | C | R | R | C | R |
| Privacy Awareness Campaigns | A | R | I | C | R | I | R |
| New Hire Onboarding | C | C | I | I | A | I | I |

### 3.5 Incident Response

| Activity | DPO | Privacy Mgr | Legal | CISO | HR | Bus. Units | Exec |
|----------|-----|-------------|-------|------|----|-----------:|------|
| Incident Detection | C | C | I | R | I | R | I |
| Initial Assessment | A | R | C | R | C | C | I |
| Containment | C | C | I | A | I | R | I |
| Breach Determination | A | R | R | C | I | I | I |
| Regulatory Notification | A | R | R | I | I | I | I |
| Data Subject Notification | A | R | R | I | I | C | I |
| Post-Incident Review | A | R | C | R | I | C | I |
| Executive Notification | A | R | C | R | I | I | R |

### 3.6 Vendor Assessment

| Activity | DPO | Privacy Mgr | Legal | CISO | Procurement | Bus. Units |
|----------|-----|-------------|-------|------|-------------|-----------|
| Vendor Privacy Risk Assessment | C | A | C | C | R | R |
| DPA Negotiation | C | C | A | C | R | I |
| Vendor Approval | A | R | R | R | C | I |
| Ongoing Vendor Monitoring | C | A | C | C | R | I |
| Vendor Audit Coordination | C | A | C | R | R | I |
| Subprocessor Approval | A | R | R | C | C | I |

---

## 4. Escalation Paths

### 4.1 Standard Escalation
\`\`\`
Level 1: Privacy Champion / Department Manager
    ↓
Level 2: Privacy Manager
    ↓
Level 3: Data Protection Officer
    ↓
Level 4: Privacy Steering Committee
    ↓
Level 5: CEO / Board of Directors
\`\`\`

### 4.2 Incident Escalation
\`\`\`
Detection: Any Employee → Security Operations
    ↓
Assessment: Security + Privacy Manager (within 2 hours)
    ↓
Severity Determination: DPO + CISO (within 4 hours)
    ↓
Critical Incidents: Executive Leadership (within 12 hours)
    ↓
Regulatory Notification: DPO (within 72 hours if required)
\`\`\`

### 4.3 DSAR Escalation
\`\`\`
Standard Requests: Support → Privacy Manager
    ↓
Complex Requests: Privacy Manager → DPO
    ↓
Legal Complexity: DPO → Legal Counsel
    ↓
Disputed Requests: Legal Counsel → Privacy Steering Committee
\`\`\`

---

## 5. Decision Authority Matrix

| Decision Type | Authority Level |
|---------------|-----------------|
| Routine DSAR approval | Privacy Manager |
| DSAR denial or partial fulfillment | DPO |
| PIA approval (low risk) | Privacy Manager |
| DPIA approval | DPO |
| New high-risk processing approval | Privacy Steering Committee |
| Policy exception approval | DPO (temporary) / Committee (permanent) |
| Incident classification | DPO + CISO |
| Regulatory notification decision | DPO |
| Vendor privacy approval | DPO |
| Cross-border transfer approval | DPO + Legal |
| Privacy program budget | Privacy Steering Committee |

---

## 6. Contact Directory

| Role | Name | Email | Phone |
|------|------|-------|-------|
| Data Protection Officer | [DPO_NAME] | [DPO_EMAIL] | [DPO_PHONE] |
| Privacy Manager | [PRIVACY_MANAGER_NAME] | [PRIVACY_EMAIL] | [PRIVACY_PHONE] |
| CISO | [CISO_NAME] | [SECURITY_EMAIL] | [SECURITY_PHONE] |
| Legal Counsel | [LEGAL_COUNSEL_NAME] | [LEGAL_EMAIL] | [LEGAL_PHONE] |
| HR Privacy Contact | [HR_PRIVACY_NAME] | [HR_EMAIL] | [HR_PHONE] |
| Privacy Hotline | - | privacy@[ORGANIZATION_DOMAIN] | [PRIVACY_HOTLINE] |

---

## 7. Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial Matrix |`,

  "Data Classification Standard": `# Data Classification Standard

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | STD-DCL-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose and Scope

### 1.1 Purpose
This Data Classification Standard establishes [ORGANIZATION_NAME]'s framework for categorizing data based on its sensitivity and the impact of unauthorized disclosure, modification, or loss. Proper classification ensures appropriate handling, storage, and protection measures are applied to all data assets.

### 1.2 Scope
This standard applies to:
- All data created, collected, processed, or stored by [ORGANIZATION_NAME]
- All data formats including electronic, paper, and verbal communications
- All storage locations including on-chain, off-chain, cloud, and physical storage
- All employees, contractors, and third parties handling [ORGANIZATION_NAME] data
- All systems and applications processing organizational data

---

## 2. Classification Levels

[ORGANIZATION_NAME] uses a four-tier data classification system:

### 2.1 Level 1: Public
**Definition:** Information that is intended for public disclosure or whose disclosure would have no adverse impact on the organization, its operations, or individuals.

**Examples:**
- Published marketing materials
- Press releases
- Public website content
- Published financial statements
- Open-source code repositories
- Public blockchain transaction hashes (without identity links)

**Handling:** No special controls required. May be freely shared.

### 2.2 Level 2: Internal
**Definition:** Information intended for use within the organization that is not meant for public disclosure. Unauthorized disclosure could cause minor inconvenience but no significant harm.

**Examples:**
- Internal policies and procedures
- Organizational charts
- Internal communications
- Non-sensitive business metrics
- Aggregated analytics data
- General project documentation

**Handling:** Share within the organization as needed. External sharing requires management approval.

### 2.3 Level 3: Confidential
**Definition:** Sensitive information whose unauthorized disclosure could cause significant harm to the organization, its customers, or individuals. Includes most personal data under privacy regulations.

**Examples:**
- Personal data (names, emails, phone numbers)
- Customer account information
- Wallet addresses linked to user accounts
- Non-public financial information
- Vendor contracts and pricing
- Business strategies and roadmaps
- System architecture documentation
- API keys and access credentials
- Transaction history with user attribution

**Handling:** Access restricted to authorized personnel. Encryption required for storage and transmission. Logging and monitoring required.

### 2.4 Level 4: Secret/Restricted
**Definition:** Highly sensitive information whose unauthorized disclosure could cause severe harm to the organization, individuals, or national interests. Subject to strict regulatory requirements.

**Examples:**
- KYC documents (government IDs, proof of address)
- Private keys and seed phrases
- Wallet-identity linking tables
- Biometric data
- Special category personal data (health, religion, political views)
- Encryption master keys
- Security incident forensic data
- Trade secrets and proprietary algorithms
- Board and executive confidential communications

**Handling:** Access strictly limited. Strong encryption mandatory. Multi-factor authentication required. Activity logging with alerting. May require physical security controls.

---

## 3. Classification Criteria

### 3.1 Decision Matrix

| Factor | Public | Internal | Confidential | Secret |
|--------|--------|----------|--------------|--------|
| **Business Impact of Disclosure** | None | Low | Moderate-High | Severe |
| **Regulatory Requirements** | None | Minimal | Privacy laws apply | Special categories |
| **Financial Loss Potential** | None | <$10K | $10K-$1M | >$1M |
| **Reputational Impact** | None | Minimal | Significant | Critical |
| **Contains Personal Data** | No | Minimal | Yes | Sensitive PII |
| **Legal/Contractual Obligations** | None | Standard | NDA/Privacy | Regulatory mandate |

### 3.2 Classification Questions
When classifying data, consider:
1. Would disclosure cause harm to individuals?
2. Is this information subject to privacy regulations?
3. Does a contract or NDA restrict this information?
4. Could disclosure provide competitive advantage to others?
5. Is this information publicly available elsewhere?
6. What is the potential financial impact of unauthorized disclosure?

---

## 4. Handling Requirements by Classification Level

### 4.1 Storage Requirements

| Requirement | Public | Internal | Confidential | Secret |
|-------------|--------|----------|--------------|--------|
| **Encryption at Rest** | Not required | Recommended | Required (AES-256) | Required (AES-256 + HSM) |
| **Access Control** | Open | Role-based | Need-to-know | Explicit authorization |
| **Storage Location** | Any | Approved systems | Approved secure systems | Designated secure systems |
| **Backup Requirements** | Standard | Standard | Encrypted backups | Encrypted, segregated backups |
| **Physical Security** | Standard | Standard | Secured areas | Restricted access areas |

### 4.2 Transmission Requirements

| Requirement | Public | Internal | Confidential | Secret |
|-------------|--------|----------|--------------|--------|
| **Email** | Unrestricted | Internal or encrypted | Encrypted only | Encrypted with recipient verification |
| **File Transfer** | Any method | Approved systems | SFTP/Encrypted channels | Secure channels with logging |
| **Cloud Sharing** | Approved platforms | Approved platforms | Enterprise-controlled | Prohibited or air-gapped |
| **Verbal Communication** | Unrestricted | Private settings | Private settings, no recording | Secure facilities only |

### 4.3 Access Control Requirements

| Requirement | Public | Internal | Confidential | Secret |
|-------------|--------|----------|--------------|--------|
| **Authentication** | None | SSO | SSO + MFA | MFA + additional verification |
| **Authorization** | Open | Role-based | Need-to-know | Explicit approval |
| **Access Reviews** | Not required | Annual | Semi-annual | Quarterly |
| **Activity Logging** | Not required | Basic | Detailed | Comprehensive with alerting |
| **Third-Party Access** | Allowed | With NDA | With DPA | Case-by-case, DPO approval |

### 4.4 Retention and Disposal Requirements

| Requirement | Public | Internal | Confidential | Secret |
|-------------|--------|----------|--------------|--------|
| **Retention Schedule** | Business discretion | Per retention schedule | Per retention schedule | Minimum necessary |
| **Disposal Method** | Standard deletion | Secure deletion | Secure deletion + verification | Cryptographic erasure, certificate |
| **Disposal Logging** | Not required | Recommended | Required | Required with attestation |

---

## 5. Blockchain-Specific Classifications

### 5.1 On-Chain Data Classification

| Data Type | Classification | Rationale |
|-----------|---------------|-----------|
| Transaction hashes | Public | Publicly visible on blockchain |
| Wallet addresses (unlinked) | Public | Pseudonymous, no identity link |
| Smart contract code | Public/Internal | Depends on deployment status |
| Encrypted on-chain data | Confidential | Requires key for decryption |
| Wallet-identity associations | Secret | Links pseudonymous to identified |

### 5.2 Off-Chain Data Classification

| Data Type | Classification | Rationale |
|-----------|---------------|-----------|
| User account data | Confidential | Personal data under privacy law |
| KYC documents | Secret | Sensitive identity documents |
| Transaction metadata | Confidential | Links users to activity |
| Encryption keys | Secret | Controls access to encrypted data |
| Audit logs | Confidential | Contains access patterns |

### 5.3 Hybrid Considerations
When data exists in both on-chain and off-chain forms:
- Apply the **higher** classification level
- Treat linking data (wallet-identity maps) as Secret
- Crypto-shredding procedures apply to Secret blockchain data

---

## 6. Labeling Requirements

### 6.1 Document Labeling
All documents classified as Confidential or Secret must include:
- Classification label in header or footer
- Handling instructions where appropriate
- Owner contact information for Secret documents

**Label Format:**
\`\`\`
Classification: [CONFIDENTIAL / SECRET]
Owner: [Department/Individual]
Handling: [Brief instruction]
\`\`\`

### 6.2 System Labeling
Systems storing classified data must be:
- Registered in the asset inventory with classification level
- Tagged in monitoring systems
- Included in appropriate security controls

### 6.3 Exemptions
Labeling exemptions may be granted for:
- Automated system-to-system data transfers
- High-volume transactional data
- Public-facing applications (where labeling would disclose internal structure)

Exemptions require DPO approval and compensating controls documentation.

---

## 7. Reclassification Procedures

### 7.1 Upgrade (Lower to Higher Classification)
1. Data owner identifies need for higher classification
2. Apply new classification label
3. Move to appropriately secured storage
4. Update access controls
5. Notify current data accessors of handling changes

### 7.2 Downgrade (Higher to Lower Classification)
1. Data owner requests downgrade with justification
2. Privacy/Security review for approval
3. DPO approval required for Secret → any lower level
4. Remove or update classification labels
5. Document the downgrade decision

### 7.3 Automatic Reclassification Triggers
| Trigger | Action |
|---------|--------|
| Data anonymization complete | May downgrade to Internal/Public |
| Retention period expired | Archive or destroy per schedule |
| Public disclosure | Reclassify as Public |
| Regulatory requirement change | Review and update as needed |
| Wallet-identity link destroyed | Linked data may be downgraded |

---

## 8. Compliance Mapping

### 8.1 GDPR Article 9 - Special Categories
The following data types automatically classify as **Secret**:
- Racial or ethnic origin
- Political opinions
- Religious or philosophical beliefs
- Trade union membership
- Genetic data
- Biometric data for identification purposes
- Health data
- Sex life or sexual orientation

### 8.2 Regulatory Classification Requirements

| Regulation | Classification Requirement |
|------------|---------------------------|
| GDPR | Personal data = Confidential minimum |
| GDPR Art. 9 | Special categories = Secret |
| CCPA | Sensitive personal information = Secret |
| MiCA | Wallet-identity links = Secret |
| SOC 2 | Classification scheme required |
| ISO 27001 | Asset classification required |

---

## 9. Roles and Responsibilities

| Role | Responsibility |
|------|---------------|
| **Data Owner** | Assign initial classification, review periodically |
| **Data Custodian** | Implement technical controls per classification |
| **Data Users** | Handle data per classification requirements |
| **Privacy Manager** | Maintain classification standard, provide guidance |
| **DPO** | Approve Secret classifications, oversee compliance |
| **Security Team** | Implement and monitor security controls |

---

## 10. Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial Standard |`,

  "Privacy by Design Checklist": `# Privacy by Design Checklist

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | CHK-PBD-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This Privacy by Design Checklist ensures that privacy considerations are embedded into all new products, features, systems, and processes from the earliest stages of development. It operationalizes the seven foundational principles of Privacy by Design and applicable regulatory requirements.

---

## 2. When to Use This Checklist

**This checklist is MANDATORY for:**
- New product or service development
- New feature development involving personal data
- Changes to existing data processing activities
- New vendor/third-party integrations processing personal data
- System migrations or major upgrades
- New blockchain/smart contract deployments
- New AI/ML model implementations
- Changes to data collection, storage, or sharing practices

**Submit completed checklists to:** [PRIVACY_EMAIL]

---

## 3. Project Information

| Field | Response |
|-------|----------|
| **Project Name** | _________________________ |
| **Project Lead** | _________________________ |
| **Engineering Lead** | _________________________ |
| **Start Date** | _________________________ |
| **Target Launch Date** | _________________________ |
| **Business Unit** | _________________________ |
| **Checklist Completed By** | _________________________ |
| **Completion Date** | _________________________ |

---

## 4. Pre-Development Phase

Complete these items before development begins.

### 4.1 Data Necessity Assessment
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 4.1.1 | Have you identified all personal data that will be collected or processed? | [ ] | [ ] | [ ] | |
| 4.1.2 | Is the collection of each data element necessary for the stated purpose? | [ ] | [ ] | [ ] | |
| 4.1.3 | Have you documented the legal basis for processing each data type? | [ ] | [ ] | [ ] | |
| 4.1.4 | Have you considered using anonymous or pseudonymous data instead? | [ ] | [ ] | [ ] | |
| 4.1.5 | Have you mapped the data flow from collection to deletion? | [ ] | [ ] | [ ] | |

### 4.2 Privacy Impact Threshold
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 4.2.1 | Does the project involve large-scale processing of personal data? | [ ] | [ ] | [ ] | |
| 4.2.2 | Does the project involve sensitive/special category data? | [ ] | [ ] | [ ] | |
| 4.2.3 | Does the project involve systematic monitoring of individuals? | [ ] | [ ] | [ ] | |
| 4.2.4 | Does the project involve automated decision-making with legal effects? | [ ] | [ ] | [ ] | |
| 4.2.5 | Does the project involve innovative technology or novel data use? | [ ] | [ ] | [ ] | |
| 4.2.6 | Does the project involve cross-border data transfers? | [ ] | [ ] | [ ] | |
| 4.2.7 | Does the project involve blockchain storage of personal data? | [ ] | [ ] | [ ] | |

**If YES to any items 4.2.1-4.2.7:** A Data Protection Impact Assessment (DPIA) is required. Contact [DPO_EMAIL].

---

## 5. Design Phase

Complete these items during system/feature design.

### 5.1 Data Minimization
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 5.1.1 | Is only the minimum necessary data collected for the stated purpose? | [ ] | [ ] | [ ] | |
| 5.1.2 | Have optional fields been clearly distinguished from required fields? | [ ] | [ ] | [ ] | |
| 5.1.3 | Is data aggregated or anonymized where individual-level data is not needed? | [ ] | [ ] | [ ] | |
| 5.1.4 | Are data retention periods defined and technically enforced? | [ ] | [ ] | [ ] | |
| 5.1.5 | Is unnecessary data automatically purged after the retention period? | [ ] | [ ] | [ ] | |

### 5.2 Purpose Limitation
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 5.2.1 | Are purposes for data collection specific and documented? | [ ] | [ ] | [ ] | |
| 5.2.2 | Are technical controls in place to prevent secondary use without consent? | [ ] | [ ] | [ ] | |
| 5.2.3 | Is data siloed appropriately to prevent purpose creep? | [ ] | [ ] | [ ] | |
| 5.2.4 | Are audit logs in place to track data access by purpose? | [ ] | [ ] | [ ] | |

### 5.3 Consent Management
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 5.3.1 | Is consent collected before processing where required? | [ ] | [ ] | [ ] | |
| 5.3.2 | Is consent freely given, specific, informed, and unambiguous? | [ ] | [ ] | [ ] | |
| 5.3.3 | Can users easily withdraw consent? | [ ] | [ ] | [ ] | |
| 5.3.4 | Is consent withdrawal as easy as giving consent? | [ ] | [ ] | [ ] | |
| 5.3.5 | Are consent records stored with timestamp and version? | [ ] | [ ] | [ ] | |
| 5.3.6 | Does the UI avoid dark patterns that manipulate consent? | [ ] | [ ] | [ ] | |

### 5.4 Data Retention
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 5.4.1 | Are retention periods defined for all data categories? | [ ] | [ ] | [ ] | |
| 5.4.2 | Is automated deletion implemented for expired data? | [ ] | [ ] | [ ] | |
| 5.4.3 | Is crypto-shredding planned for on-chain linked data? | [ ] | [ ] | [ ] | |
| 5.4.4 | Are backup retention periods aligned with primary data retention? | [ ] | [ ] | [ ] | |

---

## 6. Development Phase

Complete these items during implementation.

### 6.1 Encryption and Security
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 6.1.1 | Is personal data encrypted at rest (AES-256 minimum)? | [ ] | [ ] | [ ] | |
| 6.1.2 | Is personal data encrypted in transit (TLS 1.2+ minimum)? | [ ] | [ ] | [ ] | |
| 6.1.3 | Are encryption keys managed separately from encrypted data? | [ ] | [ ] | [ ] | |
| 6.1.4 | Is key rotation implemented for long-lived keys? | [ ] | [ ] | [ ] | |
| 6.1.5 | Are Secret-classified data keys stored in HSM or secure key vault? | [ ] | [ ] | [ ] | |

### 6.2 Access Controls
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 6.2.1 | Is access control implemented on a need-to-know basis? | [ ] | [ ] | [ ] | |
| 6.2.2 | Is role-based access control (RBAC) implemented? | [ ] | [ ] | [ ] | |
| 6.2.3 | Is multi-factor authentication required for sensitive data access? | [ ] | [ ] | [ ] | |
| 6.2.4 | Are service accounts limited to minimum necessary permissions? | [ ] | [ ] | [ ] | |
| 6.2.5 | Is privileged access logged and monitored? | [ ] | [ ] | [ ] | |

### 6.3 Audit Logging
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 6.3.1 | Are data access events logged with user, timestamp, and action? | [ ] | [ ] | [ ] | |
| 6.3.2 | Are data modification events logged? | [ ] | [ ] | [ ] | |
| 6.3.3 | Are logs protected from tampering? | [ ] | [ ] | [ ] | |
| 6.3.4 | Is log retention aligned with regulatory requirements? | [ ] | [ ] | [ ] | |
| 6.3.5 | Are alerting mechanisms in place for suspicious access patterns? | [ ] | [ ] | [ ] | |

### 6.4 Data Subject Rights Enablement
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 6.4.1 | Can user data be exported in a machine-readable format? | [ ] | [ ] | [ ] | |
| 6.4.2 | Can user data be deleted upon request? | [ ] | [ ] | [ ] | |
| 6.4.3 | Can user data be corrected/updated? | [ ] | [ ] | [ ] | |
| 6.4.4 | Can processing be restricted without deleting data? | [ ] | [ ] | [ ] | |
| 6.4.5 | Is there a process to respond to DSARs within 30 days? | [ ] | [ ] | [ ] | |

---

## 7. Testing Phase

Complete these items before deployment.

### 7.1 Privacy Testing
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 7.1.1 | Has security testing (penetration testing, vulnerability scanning) been completed? | [ ] | [ ] | [ ] | |
| 7.1.2 | Has the data flow been verified against the documented design? | [ ] | [ ] | [ ] | |
| 7.1.3 | Have data subject rights functions been tested? | [ ] | [ ] | [ ] | |
| 7.1.4 | Has consent management been tested (grant, withdraw, re-consent)? | [ ] | [ ] | [ ] | |
| 7.1.5 | Has data retention and deletion been tested? | [ ] | [ ] | [ ] | |

### 7.2 PIA/DPIA Completion
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 7.2.1 | Has the Privacy Impact Assessment been completed? | [ ] | [ ] | [ ] | |
| 7.2.2 | Have all identified risks been mitigated or accepted? | [ ] | [ ] | [ ] | |
| 7.2.3 | Has the DPO reviewed and approved the assessment? | [ ] | [ ] | [ ] | |
| 7.2.4 | Have residual risks been documented and accepted by stakeholders? | [ ] | [ ] | [ ] | |

---

## 8. Deployment Phase

Complete these items before go-live.

### 8.1 Privacy Notices and Documentation
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 8.1.1 | Has the privacy notice been updated to reflect new processing? | [ ] | [ ] | [ ] | |
| 8.1.2 | Have data processing records (RoPA) been updated? | [ ] | [ ] | [ ] | |
| 8.1.3 | Have cookie/tracking disclosures been updated if applicable? | [ ] | [ ] | [ ] | |
| 8.1.4 | Have third-party processors been added to disclosures? | [ ] | [ ] | [ ] | |

### 8.2 Training and Awareness
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 8.2.1 | Have relevant team members received training on privacy requirements? | [ ] | [ ] | [ ] | |
| 8.2.2 | Is support staff trained to handle privacy-related inquiries? | [ ] | [ ] | [ ] | |
| 8.2.3 | Are incident response procedures updated for new data processing? | [ ] | [ ] | [ ] | |

### 8.3 Vendor and Third-Party
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 8.3.1 | Are Data Processing Agreements in place with all processors? | [ ] | [ ] | [ ] | |
| 8.3.2 | Have vendor security assessments been completed? | [ ] | [ ] | [ ] | |
| 8.3.3 | Are cross-border transfer mechanisms in place (SCCs, adequacy)? | [ ] | [ ] | [ ] | |

---

## 9. Blockchain-Specific Considerations

Complete if the project involves blockchain technology.

### 9.1 On-Chain Data Assessment
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 9.1.1 | Is personal data stored on-chain? If so, is it encrypted? | [ ] | [ ] | [ ] | |
| 9.1.2 | Has the immutability of on-chain data been considered for data subject rights? | [ ] | [ ] | [ ] | |
| 9.1.3 | Is crypto-shredding implemented for on-chain erasure compliance? | [ ] | [ ] | [ ] | |
| 9.1.4 | Are wallet addresses treated as personal data when linked to identity? | [ ] | [ ] | [ ] | |
| 9.1.5 | Is the wallet-identity linking table stored off-chain with Secret classification? | [ ] | [ ] | [ ] | |

### 9.2 Smart Contract Privacy
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 9.2.1 | Have smart contracts been audited for privacy implications? | [ ] | [ ] | [ ] | |
| 9.2.2 | Are event logs reviewed for unintended personal data exposure? | [ ] | [ ] | [ ] | |
| 9.2.3 | Is metadata minimized in blockchain transactions? | [ ] | [ ] | [ ] | |

### 9.3 Decentralization Considerations
| # | Checklist Item | Yes | No | N/A | Notes |
|---|---------------|-----|----|----|-------|
| 9.3.1 | Have controller/processor roles been clearly defined for decentralized systems? | [ ] | [ ] | [ ] | |
| 9.3.2 | Is there a clear process for exercising data subject rights across the network? | [ ] | [ ] | [ ] | |
| 9.3.3 | Are cross-border implications of public blockchain addressed? | [ ] | [ ] | [ ] | |

---

## 10. Sign-Off

### 10.1 Project Team Approval
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Project Lead | ________________ | __________ | _______ |
| Engineering Lead | ________________ | __________ | _______ |
| Privacy Champion | ________________ | __________ | _______ |

### 10.2 Privacy Team Approval
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Privacy Manager | ________________ | __________ | _______ |
| DPO (if DPIA required) | [DPO_NAME] | __________ | _______ |

### 10.3 Approval Decision
| Decision | Selected |
|----------|----------|
| [ ] | **APPROVED** - Project may proceed |
| [ ] | **APPROVED WITH CONDITIONS** - Project may proceed with noted remediation |
| [ ] | **NOT APPROVED** - Significant privacy issues must be addressed |

**Conditions/Notes:**
___________________________________________________________________
___________________________________________________________________
___________________________________________________________________

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial Checklist |`,

  "Data Retention Schedule Template": `# Data Retention Schedule

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SCH-DRS-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This Data Retention Schedule establishes [ORGANIZATION_NAME]'s official retention periods for all categories of personal and business data. It ensures compliance with legal requirements while supporting data minimization principles and enabling timely data destruction.

---

## 2. How to Use This Schedule

### 2.1 General Principles
1. **Retain data only as long as necessary** for the stated purpose or legal requirement
2. **Apply the longest applicable retention period** when multiple requirements apply
3. **Initiate destruction procedures** when retention period expires unless a legal hold applies
4. **Document exceptions** and obtain DPO approval for any deviation
5. **Review this schedule annually** to ensure alignment with current regulations

### 2.2 Retention Period Start Date
Retention periods begin from the **triggering event** specified for each data category, such as:
- End of customer relationship
- Transaction completion date
- Employee termination date
- Contract expiration date
- Date of last activity/access

### 2.3 Legal Holds
When litigation is anticipated or pending, data subject to legal hold must be preserved regardless of normal retention periods. Contact Legal ([LEGAL_EMAIL]) for guidance.

---

## 3. Data Retention Schedule

### 3.1 Customer Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **Account Information** | Name, email, phone, address | Service term + 3 years | Account closure | Contract, Legal obligation | Secure deletion | Customer Success |
| **Transaction History** | Purchase records, order details | 7 years | Transaction date | Tax, AML regulations | Secure deletion | Finance |
| **Payment Information** | Card tokens (not full numbers), billing address | Service term + 7 years | Last transaction | PCI-DSS, Tax law | Secure deletion | Finance |
| **KYC Documents** | Government ID, proof of address, selfies | 5 years | Relationship end | AML regulations | Crypto-shredding + secure deletion | Compliance |
| **Communication Records** | Support tickets, emails, chat logs | 3 years | Ticket closure | Business need | Secure deletion | Support |
| **Consent Records** | Consent text, timestamp, version | Consent term + 3 years | Consent withdrawal | GDPR Art. 7 | Secure deletion | Privacy |
| **DSAR Records** | Request details, responses | 6 years | Request completion | Regulatory evidence | Secure deletion | Privacy |

### 3.2 Employee Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **Recruitment Records** | Applications, resumes, interview notes | 2 years (unsuccessful), Employment + 3 years (successful) | Application date / Termination | Legal claims | Secure deletion | HR |
| **Employment Records** | Contracts, performance reviews, compensation | Employment + 7 years | Termination date | Tax, Employment law | Secure deletion | HR |
| **Payroll Records** | Salary, deductions, tax forms | 7 years | Tax year end | Tax regulations | Secure deletion | Finance |
| **Benefits Records** | Healthcare enrollment, retirement plans | Employment + 7 years | Termination date | ERISA, Tax law | Secure deletion | HR |
| **Training Records** | Completion certificates, scores | Employment + 5 years | Termination date | Regulatory evidence | Secure deletion | HR |
| **Disciplinary Records** | Warnings, investigations | Employment + 7 years | Termination date | Legal claims | Secure deletion | HR |
| **Background Checks** | Criminal, credit, reference checks | 2 years | Check date | Legal claims | Secure deletion | HR |

### 3.3 Financial Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **General Ledger** | Journal entries, account balances | 7 years | Fiscal year end | Tax, SEC regulations | Secure deletion | Finance |
| **Tax Records** | Returns, supporting documentation | 7 years | Filing date | Tax regulations | Secure deletion | Finance |
| **Accounts Payable** | Invoices, payment records | 7 years | Payment date | Tax regulations | Secure deletion | Finance |
| **Accounts Receivable** | Invoices, collection records | 7 years | Invoice date | Tax regulations | Secure deletion | Finance |
| **Audit Records** | Internal/external audit workpapers | 7 years | Audit completion | SOX, Regulatory | Secure deletion | Finance |
| **Bank Statements** | Account statements, reconciliations | 7 years | Statement date | Tax regulations | Secure deletion | Finance |

### 3.4 Marketing Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **Marketing Consent** | Opt-in records, preferences | Consent term + 3 years | Consent withdrawal | GDPR, CAN-SPAM | Secure deletion | Marketing |
| **Email Campaign Data** | Send logs, opens, clicks | 3 years | Campaign date | Business need | Secure deletion | Marketing |
| **Lead Information** | Contact details, source, status | 2 years from last contact | Last activity | Legitimate interest | Secure deletion | Marketing |
| **Website Analytics** | Page views, sessions, referrers | 26 months | Collection date | Analytics purpose | Automatic purge | Marketing |
| **Cookie Data** | Session, preference cookies | Per cookie policy | See Cookie Policy | ePrivacy | Automatic expiry | IT |

### 3.5 Log and Technical Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **Access Logs** | User login/logout, IP addresses | 90 days | Log date | Security | Automatic rotation | IT |
| **Security Logs** | Intrusion detection, firewall logs | 1 year | Log date | Security, Compliance | Secure deletion | Security |
| **Audit Logs** | Data access, modifications | 7 years | Log date | Regulatory compliance | Secure deletion | Security |
| **Error Logs** | Application errors, stack traces | 30 days | Log date | Operations | Automatic rotation | IT |
| **Backup Data** | System backups | 90 days (rolling) | Backup date | Business continuity | Overwrite | IT |
| **API Logs** | Request/response logs | 30 days | Log date | Debugging | Automatic rotation | IT |

### 3.6 Legal and Contractual Data

| Data Category | Data Elements | Retention Period | Retention Start | Legal Basis | Destruction Method | Owner |
|--------------|--------------|-----------------|-----------------|-------------|-------------------|-------|
| **Contracts** | Signed agreements | Contract term + 7 years | Expiration/termination | Legal obligation | Secure deletion | Legal |
| **Litigation Files** | Case documents, evidence | Litigation + 10 years | Case closure | Legal obligation | Secure deletion | Legal |
| **Corporate Records** | Board minutes, resolutions | Permanent | N/A | Corporate law | N/A | Legal |
| **Insurance Records** | Policies, claims | Policy term + 10 years | Policy expiration | Legal claims | Secure deletion | Legal |
| **IP Records** | Patents, trademarks, copyrights | IP term + 7 years | IP expiration | IP law | Secure deletion | Legal |

---

## 4. Blockchain-Specific Retention

### 4.1 On-Chain Data Permanence
Data written to public blockchains is **permanent and immutable**. For data subject rights compliance:

| On-Chain Data Type | Retention Approach | Erasure Method |
|-------------------|-------------------|----------------|
| Transaction hashes | Permanent | Not erasable (pseudonymous) |
| Wallet addresses (unlinked) | Permanent | No action required |
| Encrypted on-chain data | Permanent | Crypto-shredding (destroy keys) |
| Smart contract data | Permanent | Crypto-shredding if applicable |

### 4.2 Off-Chain Retention for Blockchain Systems

| Data Category | Retention Period | Crypto-Shredding |
|--------------|-----------------|------------------|
| Wallet-Identity Links | Service term + crypto-shredding | Required on erasure request |
| KYC Documents | 5 years + crypto-shredding | Required on erasure request |
| Transaction Metadata | 7 years | Required if identity-linked |
| Encryption Keys (for erasure) | Per associated data | Destroy = functional erasure |

### 4.3 Crypto-Shredding Applicability
Crypto-shredding **must** be used when:
- Data subject exercises right to erasure
- Identity-linked on-chain data retention expires
- Account closure with on-chain data linkage

**Crypto-shredding procedure:** See Crypto-Shredding Execution Policy (POL-CSE-001)

---

## 5. Destruction Methods

### 5.1 Secure Deletion Standards

| Data Classification | Destruction Method | Standard |
|--------------------|-------------------|----------|
| Public | Standard deletion | N/A |
| Internal | Secure file deletion | NIST 800-88 Clear |
| Confidential | Cryptographic erase or multi-pass overwrite | NIST 800-88 Purge |
| Secret | Cryptographic erase + destruction certificate | NIST 800-88 Purge + attestation |

### 5.2 Media Destruction

| Media Type | Destruction Method |
|-----------|-------------------|
| HDD | Degaussing or physical destruction |
| SSD | Cryptographic erase (ATA Secure Erase) |
| Paper | Cross-cut shredding (DIN 66399 P-4 minimum) |
| Optical media | Physical destruction |
| Cloud storage | Provider-certified deletion |

### 5.3 Destruction Documentation
For Confidential and Secret data, generate destruction certificates including:
- Data categories destroyed
- Destruction date and method
- Authorizing party
- Verification of destruction
- Retention of certificate for [RETENTION_PERIOD] years

---

## 6. Review Schedule

### 6.1 Schedule Review
This Data Retention Schedule shall be reviewed:
- **Annually** as part of the privacy program review
- Upon **regulatory changes** affecting retention requirements
- Upon **business changes** (new data categories, new jurisdictions)
- Upon **audit findings** related to data retention

### 6.2 Review Responsibilities
| Activity | Frequency | Owner |
|----------|-----------|-------|
| Full schedule review | Annual | Privacy Manager |
| Regulatory update check | Quarterly | Legal / Privacy |
| Business unit consultation | Annual | Privacy + Business Units |
| Destruction verification | Quarterly | IT / Privacy |

---

## 7. Exceptions and Approvals

### 7.1 Retention Extensions
Extensions beyond scheduled retention require:
1. Written justification
2. DPO approval
3. Legal review for litigation/regulatory implications
4. Documentation in data inventory
5. New destruction date

### 7.2 Early Destruction
Early destruction (before scheduled period) requires:
1. Confirmation no legal hold applies
2. Privacy Manager approval
3. Business owner acknowledgment
4. Destruction certificate

---

## 8. Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| General Counsel | [LEGAL_COUNSEL_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial Schedule |`,

  "Annual Privacy Report Template": `# Annual Privacy Report

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | RPT-APR-001 |
| Version | 1.0 |
| Classification | Confidential - Board |
| Prepared By | [DPO_NAME] |
| Reporting Period | [REPORTING_PERIOD_START] to [REPORTING_PERIOD_END] |
| Report Date | [REPORT_DATE] |
| Distribution | Board of Directors, Executive Leadership, Privacy Steering Committee |

---

## Executive Summary

### Purpose
This Annual Privacy Report provides the Board of Directors and Executive Leadership with a comprehensive assessment of [ORGANIZATION_NAME]'s privacy program performance, compliance status, and strategic recommendations for the coming year.

### Key Highlights

| Category | Status | Trend |
|----------|--------|-------|
| **Overall Program Maturity** | [Level X - Description] | [Improving/Stable/Declining] |
| **Regulatory Compliance** | [Compliant/Partially Compliant/At Risk] | [Improving/Stable/Declining] |
| **Privacy Incidents** | [X] incidents ([X] reportable) | [Improving/Stable/Declining] |
| **DSAR Performance** | [X]% within SLA | [Improving/Stable/Declining] |
| **Training Completion** | [X]% completion rate | [Improving/Stable/Declining] |

### Top Priorities for Coming Year
1. [Priority 1]
2. [Priority 2]
3. [Priority 3]

---

## 1. Program Maturity Assessment

### 1.1 Maturity Model Overview
[ORGANIZATION_NAME] uses a 5-level privacy maturity model aligned with NIST Privacy Framework and ISO 27701.

| Level | Description | Characteristics |
|-------|-------------|-----------------|
| 1 - Initial | Ad hoc | Reactive, undocumented practices |
| 2 - Developing | Basic | Foundational policies, inconsistent execution |
| 3 - Defined | Standardized | Documented processes, consistent execution |
| 4 - Managed | Measured | Metrics-driven, controlled processes |
| 5 - Optimizing | Leading | Continuous improvement, industry leading |

### 1.2 Current Maturity Assessment

| Domain | Previous Year | Current Year | Target | Status |
|--------|--------------|--------------|--------|--------|
| **Governance** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Data Inventory** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Individual Rights** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Consent Management** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Incident Response** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Vendor Management** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Training & Awareness** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Technical Controls** | [X] | [X] | [X] | [On Track/Behind/Ahead] |
| **Overall Maturity** | [X.X] | [X.X] | [X.X] | [On Track/Behind/Ahead] |

### 1.3 Year-over-Year Comparison
[Chart placeholder: Radar chart showing maturity across domains, current vs. previous year]

---

## 2. Key Performance Metrics

### 2.1 Data Subject Access Requests (DSARs)

| Metric | Q1 | Q2 | Q3 | Q4 | YTD | Target | Status |
|--------|----|----|----|----|-----|--------|--------|
| Total DSARs Received | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Access Requests | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Erasure Requests | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Portability Requests | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Avg. Response Time (days) | [X] | [X] | [X] | [X] | [X] | <25 | [Met/Not Met] |
| % Completed Within SLA | [X]% | [X]% | [X]% | [X]% | [X]% | 100% | [Met/Not Met] |
| Denials/Partial Fulfillment | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Appeals Received | [X] | [X] | [X] | [X] | [X] | N/A | N/A |

**DSAR Trends:**
- [Key observation 1]
- [Key observation 2]
- [Recommendations]

### 2.2 Privacy Impact Assessments (PIAs/DPIAs)

| Metric | Q1 | Q2 | Q3 | Q4 | YTD | Target | Status |
|--------|----|----|----|----|-----|--------|--------|
| PIAs Initiated | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| PIAs Completed | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| DPIAs Required | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| DPIAs Completed | [X] | [X] | [X] | [X] | [X] | N/A | N/A |
| Avg. Completion Time (days) | [X] | [X] | [X] | [X] | [X] | <30 | [Met/Not Met] |
| High-Risk Findings | [X] | [X] | [X] | [X] | [X] | 0 | [Met/Not Met] |
| Findings Remediated | [X] | [X] | [X] | [X] | [X] | 100% | [Met/Not Met] |

### 2.3 Privacy Incidents

| Metric | Q1 | Q2 | Q3 | Q4 | YTD | Previous Year |
|--------|----|----|----|----|-----|---------------|
| Total Incidents | [X] | [X] | [X] | [X] | [X] | [X] |
| Critical Severity | [X] | [X] | [X] | [X] | [X] | [X] |
| High Severity | [X] | [X] | [X] | [X] | [X] | [X] |
| Medium Severity | [X] | [X] | [X] | [X] | [X] | [X] |
| Low Severity | [X] | [X] | [X] | [X] | [X] | [X] |
| Regulatory Notifications | [X] | [X] | [X] | [X] | [X] | [X] |
| Data Subject Notifications | [X] | [X] | [X] | [X] | [X] | [X] |
| Avg. Detection Time (hours) | [X] | [X] | [X] | [X] | [X] | [X] |
| Avg. Notification Time (hours) | [X] | [X] | [X] | [X] | [X] | [X] |

### 2.4 Training Completion

| Training Module | Assigned | Completed | Completion Rate | Target | Status |
|----------------|----------|-----------|-----------------|--------|--------|
| Annual Privacy Awareness | [X] | [X] | [X]% | 95% | [Met/Not Met] |
| Role-Specific: Engineering | [X] | [X] | [X]% | 95% | [Met/Not Met] |
| Role-Specific: HR | [X] | [X] | [X]% | 95% | [Met/Not Met] |
| Role-Specific: Support | [X] | [X] | [X]% | 95% | [Met/Not Met] |
| Privacy Champions | [X] | [X] | [X]% | 100% | [Met/Not Met] |
| Incident Response | [X] | [X] | [X]% | 95% | [Met/Not Met] |
| **Overall Completion** | [X] | [X] | **[X]%** | **95%** | **[Met/Not Met]** |

### 2.5 Vendor Privacy Assessments

| Metric | YTD | Previous Year | Change |
|--------|-----|---------------|--------|
| New Vendors Assessed | [X] | [X] | [+/-X%] |
| Existing Vendor Reviews | [X] | [X] | [+/-X%] |
| High-Risk Vendors | [X] | [X] | [+/-X%] |
| Vendors with DPAs | [X]% | [X]% | [+/-X%] |
| Subprocessor Reviews | [X] | [X] | [+/-X%] |

---

## 3. Regulatory Developments

### 3.1 Key Regulatory Changes

| Regulation | Change | Effective Date | Impact | Status |
|------------|--------|----------------|--------|--------|
| [Regulation 1] | [Description] | [Date] | [High/Medium/Low] | [Compliant/In Progress/Gap] |
| [Regulation 2] | [Description] | [Date] | [High/Medium/Low] | [Compliant/In Progress/Gap] |
| [Regulation 3] | [Description] | [Date] | [High/Medium/Low] | [Compliant/In Progress/Gap] |

### 3.2 Regulatory Enforcement Trends
- [Trend 1 with implications]
- [Trend 2 with implications]
- [Trend 3 with implications]

### 3.3 Regulatory Interactions
| Authority | Interaction Type | Outcome |
|-----------|-----------------|---------|
| [Authority] | [Inquiry/Audit/Complaint] | [Resolved/Ongoing/Pending] |

---

## 4. Incident Summary

### 4.1 Significant Incidents

| Incident ID | Date | Description | Severity | Root Cause | Remediation Status |
|-------------|------|-------------|----------|------------|-------------------|
| INC-[NNN] | [Date] | [Brief description] | [Critical/High] | [Category] | [Complete/Ongoing] |
| INC-[NNN] | [Date] | [Brief description] | [Critical/High] | [Category] | [Complete/Ongoing] |

### 4.2 Root Cause Analysis Summary

| Root Cause Category | Count | % of Total | Trend |
|--------------------|-------|------------|-------|
| Human Error | [X] | [X]% | [Up/Down/Stable] |
| Process Failure | [X] | [X]% | [Up/Down/Stable] |
| Technical Failure | [X] | [X]% | [Up/Down/Stable] |
| Third-Party | [X] | [X]% | [Up/Down/Stable] |
| Malicious Actor | [X] | [X]% | [Up/Down/Stable] |

### 4.3 Lessons Learned
- [Key lesson 1]
- [Key lesson 2]
- [Control improvements implemented]

---

## 5. Audit Findings

### 5.1 Internal Audits

| Audit | Date | Findings | Critical | High | Medium | Low | Remediated |
|-------|------|----------|----------|------|--------|-----|------------|
| [Audit Name] | [Date] | [X] | [X] | [X] | [X] | [X] | [X]% |
| [Audit Name] | [Date] | [X] | [X] | [X] | [X] | [X] | [X]% |

### 5.2 External Audits/Certifications

| Certification | Status | Last Audit | Next Audit | Findings |
|---------------|--------|------------|------------|----------|
| SOC 2 Type II | [Current/In Progress/Expired] | [Date] | [Date] | [X] |
| ISO 27001 | [Current/In Progress/Expired] | [Date] | [Date] | [X] |
| ISO 27701 | [Current/In Progress/N/A] | [Date] | [Date] | [X] |

### 5.3 Open Finding Status

| Priority | Open | Overdue | % Overdue |
|----------|------|---------|-----------|
| Critical | [X] | [X] | [X]% |
| High | [X] | [X] | [X]% |
| Medium | [X] | [X] | [X]% |
| Low | [X] | [X] | [X]% |

---

## 6. Budget and Resources

### 6.1 Privacy Program Budget

| Category | Allocated | Spent | Variance | Notes |
|----------|-----------|-------|----------|-------|
| Personnel | $[X] | $[X] | [+/-$X] | |
| Technology/Tools | $[X] | $[X] | [+/-$X] | |
| Training | $[X] | $[X] | [+/-$X] | |
| External Services (Legal, Audit) | $[X] | $[X] | [+/-$X] | |
| Certifications | $[X] | $[X] | [+/-$X] | |
| Contingency | $[X] | $[X] | [+/-$X] | |
| **Total** | **$[X]** | **$[X]** | **[+/-$X]** | |

### 6.2 Resource Utilization

| Role | FTE Allocated | FTE Utilized | Gap |
|------|--------------|--------------|-----|
| DPO | [X] | [X] | [X] |
| Privacy Manager | [X] | [X] | [X] |
| Privacy Analysts | [X] | [X] | [X] |
| Privacy Champions (part-time) | [X] | [X] | [X] |
| **Total** | **[X]** | **[X]** | **[X]** |

### 6.3 Budget Request for Coming Year

| Initiative | Investment | Expected Outcome | Priority |
|------------|------------|------------------|----------|
| [Initiative 1] | $[X] | [Outcome] | [High/Medium] |
| [Initiative 2] | $[X] | [Outcome] | [High/Medium] |
| [Initiative 3] | $[X] | [Outcome] | [High/Medium] |
| **Total Request** | **$[X]** | | |

---

## 7. Strategic Initiatives

### 7.1 Completed Initiatives

| Initiative | Target Date | Completion Date | Outcome |
|------------|-------------|-----------------|---------|
| [Initiative 1] | [Date] | [Date] | [Success/Partial/Deferred] |
| [Initiative 2] | [Date] | [Date] | [Success/Partial/Deferred] |
| [Initiative 3] | [Date] | [Date] | [Success/Partial/Deferred] |

### 7.2 In-Progress Initiatives

| Initiative | Target Date | Progress | Risk Level | Notes |
|------------|-------------|----------|------------|-------|
| [Initiative 1] | [Date] | [X]% | [Green/Yellow/Red] | |
| [Initiative 2] | [Date] | [X]% | [Green/Yellow/Red] | |

### 7.3 Planned Initiatives for Coming Year

| Initiative | Priority | Target Quarter | Resource Requirement | Business Value |
|------------|----------|----------------|---------------------|----------------|
| [Initiative 1] | [High/Medium] | Q[X] | [Description] | [Value statement] |
| [Initiative 2] | [High/Medium] | Q[X] | [Description] | [Value statement] |
| [Initiative 3] | [High/Medium] | Q[X] | [Description] | [Value statement] |

---

## 8. Recommendations

### 8.1 Immediate Priorities (0-90 days)
| # | Recommendation | Rationale | Resource Impact |
|---|----------------|-----------|-----------------|
| 1 | [Recommendation] | [Why needed] | [Impact] |
| 2 | [Recommendation] | [Why needed] | [Impact] |

### 8.2 Short-Term Priorities (90-180 days)
| # | Recommendation | Rationale | Resource Impact |
|---|----------------|-----------|-----------------|
| 1 | [Recommendation] | [Why needed] | [Impact] |
| 2 | [Recommendation] | [Why needed] | [Impact] |

### 8.3 Strategic Priorities (6-12 months)
| # | Recommendation | Rationale | Resource Impact |
|---|----------------|-----------|-----------------|
| 1 | [Recommendation] | [Why needed] | [Impact] |
| 2 | [Recommendation] | [Why needed] | [Impact] |

### 8.4 Board Action Items
| # | Requested Action | Decision Required By |
|---|-----------------|---------------------|
| 1 | [Action item] | [Date] |
| 2 | [Action item] | [Date] |

---

## 9. Appendices

### Appendix A: Glossary of Terms
| Term | Definition |
|------|------------|
| DSAR | Data Subject Access Request |
| PIA | Privacy Impact Assessment |
| DPIA | Data Protection Impact Assessment |
| DPO | Data Protection Officer |
| DPA | Data Processing Agreement |
| RoPA | Record of Processing Activities |
| SLA | Service Level Agreement |

### Appendix B: Regulatory Reference
| Regulation | Full Name | Jurisdiction |
|------------|-----------|--------------|
| GDPR | General Data Protection Regulation | EU/EEA |
| CCPA/CPRA | California Consumer Privacy Act / California Privacy Rights Act | California, USA |
| [Additional as applicable] | | |

### Appendix C: Detailed Metrics Dashboard
[Link to live privacy metrics dashboard if available]

### Appendix D: Supporting Documentation
- Privacy Program Charter (CHR-PPG-001)
- Privacy Policy Suite Index
- Audit Reports Summary
- Incident Post-Mortem Reports

---

**Report Prepared By:**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [REPORT_DATE] |

**Report Reviewed By:**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Privacy Steering Committee Chair | ____________ | __________ | [DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [DATE] |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [REPORT_DATE] | [DPO_NAME] | Annual Report |`,

  "Data Processing Agreement Template": `# Data Processing Agreement (DPA)

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | AGR-DPA-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## Parties to this Agreement

**Data Controller:**
- Organization Name: [ORGANIZATION_NAME] ("Controller")
- Registered Address: [MAILING_ADDRESS]
- Contact Person: [DPO_NAME]
- Contact Email: [DPO_EMAIL]

**Data Processor:**
- Organization Name: _________________________ ("Processor")
- Registered Address: _________________________
- Contact Person: _________________________
- Contact Email: _________________________

---

## 1. Definitions

| Term | Definition |
|------|------------|
| **Controller** | The natural or legal person, public authority, agency or other body which, alone or jointly with others, determines the purposes and means of the processing of personal data |
| **Processor** | A natural or legal person, public authority, agency or other body which processes personal data on behalf of the controller |
| **Sub-processor** | Any processor engaged by the Processor to carry out specific processing activities on behalf of the Controller |
| **Personal Data** | Any information relating to an identified or identifiable natural person ('data subject') |
| **Data Subject** | An identifiable natural person who can be identified, directly or indirectly, by reference to an identifier |
| **Processing** | Any operation or set of operations performed on personal data, whether or not by automated means |
| **Personal Data Breach** | A breach of security leading to the accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to, personal data |
| **Special Categories of Personal Data** | Personal data revealing racial or ethnic origin, political opinions, religious or philosophical beliefs, trade union membership, genetic data, biometric data, data concerning health, or data concerning sex life or sexual orientation |
| **Technical and Organizational Measures** | Measures designed to implement data protection principles and safeguard data subject rights |

---

## 2. Subject Matter and Duration

### 2.1 Subject Matter
This Data Processing Agreement ("DPA") governs the processing of personal data by the Processor on behalf of the Controller in connection with the following services:

**Service Description:** _________________________

### 2.2 Duration
This DPA shall remain in effect for the duration of the underlying service agreement between the parties, commencing on [EFFECTIVE_DATE] and continuing until:
- Termination of the service agreement, or
- Written termination by either party with [X] days' notice, or
- Upon completion of all data processing activities and secure deletion/return of personal data

---

## 3. Nature and Purpose of Processing

### 3.1 Nature of Processing
The Processor shall process personal data on behalf of the Controller for the following purposes:

| Processing Activity | Purpose |
|--------------------| --------|
| [Activity 1] | [Purpose] |
| [Activity 2] | [Purpose] |
| [Activity 3] | [Purpose] |

### 3.2 Processing Operations
The processing operations include but are not limited to:
- [ ] Collection
- [ ] Recording
- [ ] Organization
- [ ] Structuring
- [ ] Storage
- [ ] Adaptation or alteration
- [ ] Retrieval
- [ ] Consultation
- [ ] Use
- [ ] Disclosure by transmission
- [ ] Dissemination or otherwise making available
- [ ] Alignment or combination
- [ ] Restriction
- [ ] Erasure or destruction

---

## 4. Type of Personal Data Processed

### 4.1 Categories of Personal Data
The following categories of personal data may be processed under this Agreement:

| Category | Examples | Sensitivity Level |
|----------|----------|-------------------|
| Identity Data | Name, username, government ID numbers | High |
| Contact Data | Email address, phone number, postal address | Medium |
| Financial Data | Bank account details, payment card information | High |
| Transaction Data | Purchase history, payment records | Medium |
| Technical Data | IP address, device identifiers, browser type | Medium |
| Blockchain Data | Wallet addresses, transaction hashes, smart contract interactions | High |
| KYC/AML Data | Identity verification documents, source of funds | Very High |
| Biometric Data | Facial geometry (if collected for verification) | Very High |

### 4.2 Special Categories
- [ ] This Agreement involves processing of special categories of personal data
- [ ] This Agreement does NOT involve special categories of personal data

If special categories are processed, specify: _________________________

---

## 5. Categories of Data Subjects

The personal data processed under this Agreement relates to the following categories of data subjects:

- [ ] Customers/End Users
- [ ] Employees of the Controller
- [ ] Business Partners
- [ ] Website Visitors
- [ ] Wallet Holders
- [ ] API Users
- [ ] Other: _________________________

Estimated number of data subjects: _________________________

---

## 6. Obligations of the Processor (GDPR Article 28(3))

### 6.1 General Obligations
The Processor shall:

a) Process personal data only on documented instructions from the Controller, including with regard to transfers of personal data to a third country or international organization, unless required to do so by Union or Member State law to which the Processor is subject

b) Ensure that persons authorized to process personal data have committed themselves to confidentiality or are under an appropriate statutory obligation of confidentiality

c) Take all measures required pursuant to Article 32 of the GDPR (security of processing)

d) Respect the conditions for engaging another processor as set out in Article 28(2) and (4) of the GDPR

e) Taking into account the nature of the processing, assist the Controller by appropriate technical and organizational measures, insofar as this is possible, for the fulfillment of the Controller's obligation to respond to requests for exercising data subject rights

f) Assist the Controller in ensuring compliance with the obligations pursuant to Articles 32 to 36 of the GDPR, taking into account the nature of processing and the information available to the Processor

g) At the choice of the Controller, delete or return all personal data to the Controller after the end of the provision of services relating to processing, and delete existing copies unless Union or Member State law requires storage of the personal data

h) Make available to the Controller all information necessary to demonstrate compliance with the obligations laid down in Article 28 of the GDPR and allow for and contribute to audits, including inspections, conducted by the Controller or another auditor mandated by the Controller

### 6.2 Documentation Requirements
The Processor shall maintain records of:
- All categories of processing activities carried out on behalf of the Controller
- Transfers to third countries or international organizations
- General description of technical and organizational security measures
- Any sub-processors engaged

---

## 7. Security Measures

### 7.1 Technical Measures
The Processor shall implement and maintain the following technical security measures:

| Control Category | Measure | Status |
|-----------------|---------|--------|
| **Encryption** | AES-256 encryption at rest | [ ] Implemented |
| **Encryption** | TLS 1.3 for data in transit | [ ] Implemented |
| **Access Control** | Role-based access control (RBAC) | [ ] Implemented |
| **Access Control** | Multi-factor authentication for privileged access | [ ] Implemented |
| **Monitoring** | Real-time security event monitoring | [ ] Implemented |
| **Monitoring** | Audit logging with tamper protection | [ ] Implemented |
| **Testing** | Annual penetration testing | [ ] Implemented |
| **Testing** | Quarterly vulnerability assessments | [ ] Implemented |
| **Backup** | Encrypted backups with tested recovery | [ ] Implemented |
| **Network** | Network segmentation and firewalls | [ ] Implemented |

### 7.2 Organizational Measures
The Processor shall implement and maintain the following organizational security measures:

| Control Category | Measure | Status |
|-----------------|---------|--------|
| **Personnel** | Background checks for personnel with data access | [ ] Implemented |
| **Training** | Annual security and privacy training | [ ] Implemented |
| **Policies** | Information security policy | [ ] Implemented |
| **Policies** | Acceptable use policy | [ ] Implemented |
| **Incident Response** | Documented incident response plan | [ ] Implemented |
| **Business Continuity** | Business continuity and disaster recovery plan | [ ] Implemented |
| **Physical Security** | Access controls for data centers | [ ] Implemented |

### 7.3 Blockchain-Specific Security (if applicable)
| Control | Description | Status |
|---------|-------------|--------|
| **Key Management** | Hardware security modules (HSMs) for cryptographic keys | [ ] Implemented |
| **Wallet Security** | Multi-signature requirements for sensitive operations | [ ] Implemented |
| **Smart Contract Audit** | Third-party security audits of smart contracts | [ ] Implemented |
| **On-Chain Privacy** | Measures to prevent wallet-identity linkability | [ ] Implemented |

---

## 8. Sub-processing

### 8.1 General Authorization
- [ ] **Specific Authorization**: Processor requires specific written authorization for each sub-processor
- [ ] **General Authorization**: Controller provides general authorization subject to the conditions below

### 8.2 Conditions for Sub-processing
Where the Processor engages a sub-processor:

a) The Processor shall provide the Controller with prior written notice of intended changes concerning the addition or replacement of sub-processors, giving the Controller the opportunity to object to such changes

b) The Processor shall impose the same data protection obligations on the sub-processor as set out in this DPA by way of a contract

c) The Processor shall remain fully liable to the Controller for the performance of the sub-processor's obligations

### 8.3 Current Sub-processors
| Sub-processor Name | Processing Activity | Location | Safeguards |
|-------------------|---------------------|----------|------------|
| [Name] | [Activity] | [Country] | [SCCs/Adequacy/BCRs] |
| [Name] | [Activity] | [Country] | [SCCs/Adequacy/BCRs] |
| [Name] | [Activity] | [Country] | [SCCs/Adequacy/BCRs] |

### 8.4 Objection Process
The Controller may object to new sub-processors within [X] days of receiving notice. If the Controller objects and the parties cannot resolve the objection, the Controller may terminate the affected services.

---

## 9. Assistance with Data Subject Rights

### 9.1 Data Subject Requests
The Processor shall:

a) Promptly notify the Controller upon receiving any request from a data subject

b) Not respond directly to data subject requests unless authorized by the Controller

c) Provide reasonable assistance to enable the Controller to comply with data subject requests within legal timeframes

### 9.2 Supported Rights
The Processor shall assist with the following data subject rights:
- Right of access (Article 15 GDPR)
- Right to rectification (Article 16 GDPR)
- Right to erasure (Article 17 GDPR)
- Right to restriction (Article 18 GDPR)
- Right to data portability (Article 20 GDPR)
- Right to object (Article 21 GDPR)

### 9.3 Response Timeline
The Processor shall respond to Controller requests for assistance within [X] business days.

---

## 10. Return and Deletion of Data

### 10.1 Upon Termination
Upon termination of the service agreement or upon request by the Controller:

- [ ] **Return Option**: The Processor shall return all personal data to the Controller in a structured, commonly used, machine-readable format

- [ ] **Deletion Option**: The Processor shall securely delete all personal data within [X] days

### 10.2 Deletion Certification
Upon request, the Processor shall provide written certification that all personal data has been securely deleted from:
- Primary production systems
- Backup systems (within [X] days)
- Sub-processor systems
- Any other storage media

### 10.3 Exceptions
Data may be retained where required by applicable law, in which case the Processor shall:
- Inform the Controller of the legal requirement
- Limit processing to that required by law
- Maintain confidentiality of retained data
- Delete data upon expiration of the legal retention period

---

## 11. Audits and Inspections

### 11.1 Audit Rights
The Controller, or an auditor mandated by the Controller, may conduct audits and inspections to verify the Processor's compliance with this DPA.

### 11.2 Audit Procedures
a) The Controller shall provide the Processor with reasonable advance notice (minimum [X] days) of any audit

b) Audits shall be conducted during normal business hours with minimal disruption

c) The auditor shall comply with the Processor's reasonable security and confidentiality requirements

d) The Controller shall bear its own costs for audits, unless the audit reveals material non-compliance

### 11.3 Third-Party Certifications
In lieu of direct audits, the Controller may accept:
- [ ] SOC 2 Type II reports
- [ ] ISO 27001 certification
- [ ] ISO 27701 certification
- [ ] Other: _________________________

The Processor shall provide current certifications upon request.

---

## 12. Data Breach Notification

### 12.1 Notification Timeline
The Processor shall notify the Controller without undue delay and in any event within [X] hours of becoming aware of a personal data breach.

### 12.2 Notification Content
The notification shall include, at minimum:
- Description of the nature of the breach
- Categories and approximate number of data subjects concerned
- Categories and approximate number of personal data records concerned
- Name and contact details of the Processor's data protection officer or other contact
- Likely consequences of the breach
- Measures taken or proposed to address the breach

### 12.3 Cooperation
The Processor shall:
- Cooperate with the Controller in investigating the breach
- Take immediate steps to mitigate the breach and prevent recurrence
- Preserve evidence relevant to the breach
- Assist with any regulatory notifications required

---

## 13. International Data Transfers

### 13.1 Transfer Restrictions
The Processor shall not transfer personal data to a country outside the EEA/UK unless:

a) The destination country has an adequacy decision from the European Commission

b) Appropriate safeguards are in place (Standard Contractual Clauses, Binding Corporate Rules)

c) A derogation applies under Article 49 of the GDPR

### 13.2 Transfer Mechanisms
For transfers to non-adequate countries, the following mechanism applies:
- [ ] EU Standard Contractual Clauses (Module 2: Controller to Processor)
- [ ] EU Standard Contractual Clauses (Module 3: Processor to Processor)
- [ ] Binding Corporate Rules
- [ ] Other: _________________________

### 13.3 Transfer Impact Assessment
For transfers relying on SCCs, the Processor shall:
- Conduct a transfer impact assessment
- Implement supplementary measures where required
- Document the assessment and measures

---

## 14. Liability and Indemnification

### 14.1 Liability
Each party shall be liable for damages caused by processing that infringes the GDPR or this DPA.

### 14.2 Indemnification
The Processor shall indemnify and hold harmless the Controller from and against:

a) Any fines or penalties imposed by a supervisory authority arising from the Processor's breach of this DPA or the GDPR

b) Claims by data subjects arising from the Processor's processing in breach of this DPA

c) Any costs, damages, or expenses arising from the Processor's material breach of this DPA

### 14.3 Limitation of Liability
[Insert any agreed limitation of liability provisions]

---

## 15. Standard Contractual Clauses

### 15.1 Incorporation
Where personal data is transferred to countries without an adequacy decision, the EU Standard Contractual Clauses (Commission Implementing Decision (EU) 2021/914) are incorporated into this DPA by reference.

### 15.2 Annexes
The following annexes to the SCCs are completed as set out in the schedules to this DPA:
- Annex I.A: List of Parties
- Annex I.B: Description of Transfer
- Annex I.C: Competent Supervisory Authority
- Annex II: Technical and Organizational Measures
- Annex III: List of Sub-processors (if applicable)

---

## 16. General Provisions

### 16.1 Governing Law
This DPA shall be governed by the laws of [JURISDICTION].

### 16.2 Dispute Resolution
Any disputes arising under this DPA shall be resolved in accordance with the dispute resolution provisions of the underlying service agreement.

### 16.3 Amendments
This DPA may only be amended in writing signed by both parties.

### 16.4 Severability
If any provision of this DPA is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect.

### 16.5 Entire Agreement
This DPA, together with the underlying service agreement and any schedules or annexes, constitutes the entire agreement between the parties regarding the processing of personal data.

---

## Signatures

**For the Controller ([ORGANIZATION_NAME])**

| Field | Value |
|-------|-------|
| Signature | _________________________________ |
| Name | [DPO_NAME] |
| Title | Data Protection Officer |
| Date | [EFFECTIVE_DATE] |

**For the Processor**

| Field | Value |
|-------|-------|
| Signature | _________________________________ |
| Name | _________________________________ |
| Title | _________________________________ |
| Date | _________________________________ |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "Vendor Privacy Risk Assessment Questionnaire": `# Vendor Privacy Risk Assessment Questionnaire

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | QST-VRA-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## Purpose

This questionnaire is used by [ORGANIZATION_NAME] to assess the privacy and security practices of vendors and third parties who will process personal data on our behalf or have access to our systems containing personal data. Completion of this questionnaire is mandatory for vendor onboarding and periodic reassessment.

---

## Section 1: Vendor Information

### 1.1 Company Details
| Field | Response |
|-------|----------|
| Company Legal Name | |
| Trading Name (if different) | |
| Company Registration Number | |
| Registered Address | |
| Country of Incorporation | |
| Website URL | |
| Primary Contact Name | |
| Primary Contact Email | |
| Primary Contact Phone | |
| Data Protection Officer/Privacy Contact | |
| DPO Email | |

### 1.2 Business Overview
| Question | Response |
|----------|----------|
| Brief description of services provided to [ORGANIZATION_NAME] | |
| Number of employees | |
| Years in business | |
| Annual revenue (approximate range) | |
| Industries primarily served | |
| Publicly traded? (Y/N) | |

### 1.3 Assessment Information
| Field | Response |
|-------|----------|
| Questionnaire Completed By | |
| Title/Role | |
| Completion Date | |
| Previous Assessment Date (if applicable) | |

---

## Section 2: Data Processing Details

### 2.1 Data Categories
**What categories of personal data will you process on behalf of [ORGANIZATION_NAME]?**

| Data Category | Yes/No | Details |
|--------------|--------|---------|
| Identity Data (name, username, government IDs) | | |
| Contact Data (email, phone, address) | | |
| Financial Data (bank accounts, payment cards) | | |
| Transaction Data (purchase history, payments) | | |
| Technical Data (IP address, device info, logs) | | |
| Behavioral Data (usage patterns, preferences) | | |
| Biometric Data (facial geometry, fingerprints) | | |
| Health Data | | |
| Location Data | | |
| Blockchain/Crypto Data (wallet addresses, transactions) | | |
| KYC/AML Data (identity documents, source of funds) | | |
| Children's Data (under 16/18) | | |
| Other Special Category Data | | |

### 2.2 Processing Purposes
**For what purposes will you process personal data?**

| Purpose | Yes/No | Details |
|---------|--------|---------|
| Service delivery | | |
| Customer support | | |
| Analytics/reporting | | |
| Marketing | | |
| Fraud prevention | | |
| Identity verification (KYC) | | |
| Legal/regulatory compliance | | |
| Product improvement | | |
| Other (specify) | | |

### 2.3 Data Volume and Subjects
| Question | Response |
|----------|----------|
| Estimated number of data subjects affected | |
| Categories of data subjects (customers, employees, etc.) | |
| Estimated volume of personal data records | |
| Frequency of data processing | |

### 2.4 Data Storage and Processing Locations
| Question | Response |
|----------|----------|
| Primary data storage location (country) | |
| Backup storage location (country) | |
| All countries where data is processed | |
| Data center provider(s) used | |
| Cloud service provider(s) used | |

---

## Section 3: Security Controls Assessment

### 3.1 Access Control
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.1.1 | Do you implement role-based access control (RBAC)? | | | | | |
| 3.1.2 | Is access granted on a least-privilege basis? | | | | | |
| 3.1.3 | Do you require multi-factor authentication (MFA) for privileged access? | | | | | |
| 3.1.4 | Do you require MFA for all remote access? | | | | | |
| 3.1.5 | Are access rights reviewed at least quarterly? | | | | | |
| 3.1.6 | Is user access promptly revoked upon termination? | | | | | |
| 3.1.7 | Do you maintain unique user accounts (no shared accounts)? | | | | | |
| 3.1.8 | Are passwords required to meet complexity standards? | | | | | |

### 3.2 Encryption
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.2.1 | Is data encrypted at rest using AES-256 or equivalent? | | | | | |
| 3.2.2 | Is data encrypted in transit using TLS 1.2+? | | | | | |
| 3.2.3 | Are encryption keys managed securely (HSM, KMS)? | | | | | |
| 3.2.4 | Is key rotation implemented? | | | | | |
| 3.2.5 | Are backup tapes/media encrypted? | | | | | |
| 3.2.6 | Is end-to-end encryption available for sensitive communications? | | | | | |

### 3.3 Network Security
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.3.1 | Are firewalls deployed at network boundaries? | | | | | |
| 3.3.2 | Is network segmentation implemented? | | | | | |
| 3.3.3 | Are intrusion detection/prevention systems (IDS/IPS) deployed? | | | | | |
| 3.3.4 | Are VPNs required for remote access to sensitive systems? | | | | | |
| 3.3.5 | Are web application firewalls (WAF) deployed? | | | | | |
| 3.3.6 | Is DDoS protection implemented? | | | | | |

### 3.4 Endpoint Security
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.4.1 | Is endpoint detection and response (EDR) deployed? | | | | | |
| 3.4.2 | Are endpoints encrypted (full disk encryption)? | | | | | |
| 3.4.3 | Are software and OS patches applied within 30 days of release? | | | | | |
| 3.4.4 | Is mobile device management (MDM) implemented for company devices? | | | | | |
| 3.4.5 | Are personal devices (BYOD) prohibited from accessing sensitive data? | | | | | |

### 3.5 Logging and Monitoring
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.5.1 | Are security events logged comprehensively? | | | | | |
| 3.5.2 | Are logs retained for at least 12 months? | | | | | |
| 3.5.3 | Are logs protected from tampering? | | | | | |
| 3.5.4 | Is a SIEM or equivalent monitoring solution deployed? | | | | | |
| 3.5.5 | Is 24/7 security monitoring in place? | | | | | |
| 3.5.6 | Are anomalies and alerts investigated promptly? | | | | | |

### 3.6 Vulnerability Management
| # | Control Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|-----------------|-----|-----|---------|-----|-------------------|
| 3.6.1 | Are vulnerability scans performed at least quarterly? | | | | | |
| 3.6.2 | Are penetration tests performed at least annually? | | | | | |
| 3.6.3 | Is there a process to remediate critical vulnerabilities within 30 days? | | | | | |
| 3.6.4 | Are third-party security assessments performed? | | | | | |

---

## Section 4: Privacy Program Assessment

### 4.1 Governance
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 4.1.1 | Do you have a designated Data Protection Officer (DPO)? | | | | | |
| 4.1.2 | Do you have a documented privacy policy? | | | | | |
| 4.1.3 | Do you maintain a Record of Processing Activities (RoPA)? | | | | | |
| 4.1.4 | Is privacy training provided to all employees annually? | | | | | |
| 4.1.5 | Do you conduct Privacy Impact Assessments (PIAs) for new processing? | | | | | |

### 4.2 Data Subject Rights
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 4.2.1 | Do you have a process to respond to access requests within 30 days? | | | | | |
| 4.2.2 | Can you fulfill erasure/deletion requests? | | | | | |
| 4.2.3 | Can you provide data in a portable format upon request? | | | | | |
| 4.2.4 | Do you verify the identity of requestors before fulfilling requests? | | | | | |

### 4.3 Data Retention
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 4.3.1 | Do you have a documented data retention policy? | | | | | |
| 4.3.2 | Is personal data deleted/anonymized when no longer needed? | | | | | |
| 4.3.3 | Are retention periods aligned with legal requirements? | | | | | |
| 4.3.4 | Is secure destruction used for data disposal? | | | | | |

---

## Section 5: Sub-processor Management

### 5.1 Sub-processors
| # | Question | Response |
|---|----------|----------|
| 5.1.1 | Do you use sub-processors for [ORGANIZATION_NAME] data? | Yes / No |
| 5.1.2 | If yes, list all sub-processors: | |

| Sub-processor Name | Service Provided | Location | DPA in Place? |
|-------------------|------------------|----------|---------------|
| | | | |
| | | | |
| | | | |

### 5.2 Sub-processor Controls
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 5.2.1 | Do you have written agreements with all sub-processors? | | | | | |
| 5.2.2 | Do sub-processor agreements include equivalent data protection obligations? | | | | | |
| 5.2.3 | Do you assess sub-processor security before engagement? | | | | | |
| 5.2.4 | Will you notify us before adding/changing sub-processors? | | | | | |
| 5.2.5 | Do you remain liable for sub-processor actions? | | | | | |

---

## Section 6: Incident Response

### 6.1 Incident Response Capabilities
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 6.1.1 | Do you have a documented incident response plan? | | | | | |
| 6.1.2 | Is the incident response team available 24/7? | | | | | |
| 6.1.3 | Are incident response procedures tested at least annually? | | | | | |
| 6.1.4 | Can you notify us of a data breach within 24 hours? | | | | | |
| 6.1.5 | Do you have cyber insurance? | | | | | |
| 6.1.6 | Coverage amount (if applicable): | | | | | |

### 6.2 Breach History
| # | Question | Response |
|---|----------|----------|
| 6.2.1 | Have you experienced any data breaches in the past 3 years? | Yes / No |
| 6.2.2 | If yes, provide details (date, nature, impact, remediation): | |

---

## Section 7: Cross-Border Transfers

### 7.1 International Transfers
| # | Question | Yes | No | Partial | N/A | Evidence/Comments |
|---|----------|-----|-----|---------|-----|-------------------|
| 7.1.1 | Will personal data be transferred outside the EEA? | | | | | |
| 7.1.2 | Are Standard Contractual Clauses (SCCs) in place for such transfers? | | | | | |
| 7.1.3 | Have you conducted Transfer Impact Assessments (TIAs)? | | | | | |
| 7.1.4 | Are supplementary measures implemented where required? | | | | | |
| 7.1.5 | Is data stored/processed in countries with government access laws (e.g., US CLOUD Act, China PIPL)? | | | | | |

---

## Section 8: Certifications and Audit Evidence

### 8.1 Certifications
| Certification | Held? | Scope | Valid Until | Provide Copy? |
|--------------|-------|-------|-------------|---------------|
| SOC 2 Type II | Yes / No | | | |
| ISO 27001 | Yes / No | | | |
| ISO 27701 | Yes / No | | | |
| PCI DSS | Yes / No | | | |
| HIPAA/HITECH | Yes / No | | | |
| FedRAMP | Yes / No | | | |
| Other: _______ | Yes / No | | | |

### 8.2 Audit History
| # | Question | Response |
|---|----------|----------|
| 8.2.1 | Date of last third-party security audit: | |
| 8.2.2 | Auditing firm: | |
| 8.2.3 | Summary of findings (if applicable): | |
| 8.2.4 | Open findings from last audit: | |

---

## Section 9: Blockchain/Crypto-Specific Questions

**Complete this section only if vendor handles blockchain data or cryptocurrency operations**

### 9.1 Blockchain Operations
| # | Question | Yes | No | N/A | Evidence/Comments |
|---|----------|-----|-----|-----|-------------------|
| 9.1.1 | Do you handle cryptocurrency wallet addresses? | | | | |
| 9.1.2 | Do you process private keys or seed phrases? | | | | |
| 9.1.3 | Do you interact with smart contracts? | | | | |
| 9.1.4 | Do you provide blockchain analytics services? | | | | |
| 9.1.5 | Do you perform on-chain transactions? | | | | |

### 9.2 Key Management
| # | Question | Yes | No | N/A | Evidence/Comments |
|---|----------|-----|-----|-----|-------------------|
| 9.2.1 | Are cryptographic keys stored in hardware security modules (HSMs)? | | | | |
| 9.2.2 | Is multi-signature (multi-sig) required for sensitive operations? | | | | |
| 9.2.3 | Is there segregation of key material access? | | | | |
| 9.2.4 | Are key ceremony procedures documented and followed? | | | | |
| 9.2.5 | Is there a key recovery/backup process? | | | | |

### 9.3 Wallet Privacy
| # | Question | Yes | No | N/A | Evidence/Comments |
|---|----------|-----|-----|-----|-------------------|
| 9.3.1 | Do you maintain wallet-to-identity mappings? | | | | |
| 9.3.2 | Are wallet-identity links encrypted and access-controlled? | | | | |
| 9.3.3 | Can you implement crypto-shredding to destroy wallet links? | | | | |
| 9.3.4 | Do you have measures to prevent wallet address correlation? | | | | |

### 9.4 Smart Contract Security
| # | Question | Yes | No | N/A | Evidence/Comments |
|---|----------|-----|-----|-----|-------------------|
| 9.4.1 | Are smart contracts audited by third parties before deployment? | | | | |
| 9.4.2 | Do smart contracts emit personal data in event logs? | | | | |
| 9.4.3 | Are upgrade mechanisms in place for contract vulnerabilities? | | | | |
| 9.4.4 | Do you monitor for smart contract exploits? | | | | |

---

## Section 10: Risk Scoring

### 10.1 Risk Assessment Methodology
Based on the responses provided, [ORGANIZATION_NAME] will calculate a risk score using the following methodology:

| Category | Weight | Score (1-5) | Weighted Score |
|----------|--------|-------------|----------------|
| Data Sensitivity | 25% | | |
| Data Volume | 10% | | |
| Security Controls | 25% | | |
| Privacy Program Maturity | 15% | | |
| Incident History | 10% | | |
| Certifications/Audits | 10% | | |
| Blockchain Risk (if applicable) | 5% | | |
| **Total Weighted Score** | **100%** | | |

### 10.2 Scoring Legend
| Score | Rating | Description |
|-------|--------|-------------|
| 4.0 - 5.0 | Low Risk | Vendor meets or exceeds requirements |
| 3.0 - 3.9 | Medium Risk | Acceptable with monitoring/conditions |
| 2.0 - 2.9 | High Risk | Requires remediation plan before approval |
| 1.0 - 1.9 | Critical Risk | Not acceptable; do not proceed |

---

## Section 11: Approval Thresholds

| Risk Rating | Approval Authority | Additional Requirements |
|-------------|-------------------|------------------------|
| Low Risk | Procurement Manager | Standard DPA required |
| Medium Risk | Privacy Manager | Enhanced DPA, annual reassessment |
| High Risk | DPO and Legal | Remediation plan, enhanced DPA, quarterly monitoring |
| Critical Risk | Privacy Steering Committee | Full remediation required before approval |

---

## Section 12: Declaration and Signature

### Declaration
I hereby declare that the information provided in this questionnaire is true, accurate, and complete to the best of my knowledge. I understand that [ORGANIZATION_NAME] will rely on this information in making decisions regarding vendor engagement.

I confirm that:
- [ ] All responses are based on current practices and capabilities
- [ ] Evidence is available to support responses marked "Yes"
- [ ] I am authorized to complete this questionnaire on behalf of my organization
- [ ] I will notify [ORGANIZATION_NAME] of any material changes to the information provided

### Signature

| Field | Value |
|-------|-------|
| Name | |
| Title | |
| Company | |
| Signature | |
| Date | |

---

## For [ORGANIZATION_NAME] Use Only

### Assessment Summary
| Field | Value |
|-------|-------|
| Assessed By | |
| Assessment Date | |
| Overall Risk Rating | Low / Medium / High / Critical |
| Calculated Risk Score | /5.0 |
| Recommendation | Approve / Approve with Conditions / Reject |

### Conditions (if applicable)
| Condition | Due Date | Status |
|-----------|----------|--------|
| | | |
| | | |

### Approval

| Role | Name | Signature | Date | Decision |
|------|------|-----------|------|----------|
| Privacy Manager | | | | Approve / Reject |
| DPO | | | | Approve / Reject |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "Privacy Audit Checklist": `# Privacy Audit Checklist

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | CHK-PAC-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## 1. Purpose and Scope

### 1.1 Purpose
This checklist provides a comprehensive framework for conducting internal privacy audits at [ORGANIZATION_NAME]. It is designed to:
- Verify compliance with applicable privacy regulations (GDPR, CCPA, etc.)
- Assess the effectiveness of privacy controls
- Identify gaps and areas for improvement
- Document evidence of compliance
- Support continuous improvement of the privacy program

### 1.2 Scope
This audit covers:
- All personal data processing activities
- Privacy governance and policies
- Technical and organizational measures
- Data subject rights fulfillment
- Vendor management
- Incident response capabilities
- Blockchain-specific privacy controls

### 1.3 Audit Frequency
| Audit Type | Frequency | Scope |
|------------|-----------|-------|
| Full Privacy Audit | Annual | All domains |
| Targeted Audit | Quarterly | Selected high-risk areas |
| Ad-hoc Audit | As needed | Triggered by incidents or changes |

---

## 2. Pre-Audit Preparation

### 2.1 Documentation to Gather
| # | Document | Owner | Status |
|---|----------|-------|--------|
| 2.1.1 | Privacy policies and procedures | DPO | [ ] Obtained |
| 2.1.2 | Record of Processing Activities (RoPA) | DPO | [ ] Obtained |
| 2.1.3 | Data inventory and data flow diagrams | Privacy Team | [ ] Obtained |
| 2.1.4 | Privacy Impact Assessments (PIAs/DPIAs) | Privacy Team | [ ] Obtained |
| 2.1.5 | DSAR logs and response records | Privacy Team | [ ] Obtained |
| 2.1.6 | Incident response logs | Security Team | [ ] Obtained |
| 2.1.7 | Training records and completion reports | HR/Privacy Team | [ ] Obtained |
| 2.1.8 | Vendor agreements and DPAs | Legal/Procurement | [ ] Obtained |
| 2.1.9 | Technical security documentation | Security Team | [ ] Obtained |
| 2.1.10 | Previous audit reports and remediation status | Audit Team | [ ] Obtained |

### 2.2 Audit Team
| Role | Name | Department |
|------|------|------------|
| Lead Auditor | | |
| Technical Auditor | | |
| Process Auditor | | |
| DPO Observer | | |

### 2.3 Audit Schedule
| Phase | Dates | Activities |
|-------|-------|------------|
| Planning | | Document review, scope confirmation |
| Fieldwork | | Interviews, evidence collection, testing |
| Analysis | | Finding development, risk rating |
| Reporting | | Draft report, management response |
| Follow-up | | Remediation verification |

---

## 3. Governance Audit Items

### 3.1 Policies and Procedures

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 3.1.1 | Privacy policy is documented, approved, and current (within 12 months) | Policy document, approval records | [ ] Yes [ ] No [ ] Partial | |
| 3.1.2 | Privacy policy is accessible to all employees | Intranet link, acknowledgment records | [ ] Yes [ ] No [ ] Partial | |
| 3.1.3 | External privacy notice is published and accurate | Website review, notice content | [ ] Yes [ ] No [ ] Partial | |
| 3.1.4 | Data retention policy exists with defined retention periods | Retention schedule | [ ] Yes [ ] No [ ] Partial | |
| 3.1.5 | DSAR procedure is documented with defined timelines | Procedure document | [ ] Yes [ ] No [ ] Partial | |
| 3.1.6 | Breach notification procedure is documented | Procedure document | [ ] Yes [ ] No [ ] Partial | |
| 3.1.7 | Policies are reviewed and updated at least annually | Review records, version history | [ ] Yes [ ] No [ ] Partial | |

### 3.2 Roles and Responsibilities

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 3.2.1 | DPO is formally appointed (if required) | Appointment letter, registration | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 3.2.2 | DPO has direct reporting line to senior management | Org chart, reporting evidence | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 3.2.3 | DPO independence is maintained (no conflicts of interest) | Role description, interview | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 3.2.4 | Privacy responsibilities are defined in relevant job descriptions | HR documentation | [ ] Yes [ ] No [ ] Partial | |
| 3.2.5 | Privacy Champions/coordinators designated per department | Champion list, assignments | [ ] Yes [ ] No [ ] Partial | |
| 3.2.6 | Privacy Steering Committee meets regularly | Meeting minutes | [ ] Yes [ ] No [ ] Partial | |

### 3.3 Training and Awareness

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 3.3.1 | Privacy training is provided to all new employees | Training records, onboarding materials | [ ] Yes [ ] No [ ] Partial | |
| 3.3.2 | Annual privacy refresher training is completed by all staff | Completion reports | [ ] Yes [ ] No [ ] Partial | |
| 3.3.3 | Role-specific training provided for high-risk roles | Training curriculum, completion records | [ ] Yes [ ] No [ ] Partial | |
| 3.3.4 | Training content covers applicable regulations | Training materials review | [ ] Yes [ ] No [ ] Partial | |
| 3.3.5 | Training completion rate meets target (>95%) | Metrics report | [ ] Yes [ ] No [ ] Partial | |
| 3.3.6 | Training effectiveness is assessed (quiz/assessment) | Quiz results | [ ] Yes [ ] No [ ] Partial | |

---

## 4. Data Inventory Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 4.1 | Complete Record of Processing Activities (RoPA) exists | RoPA document | [ ] Yes [ ] No [ ] Partial | |
| 4.2 | RoPA is updated when processing activities change | Change records, version history | [ ] Yes [ ] No [ ] Partial | |
| 4.3 | Data flows are documented (sources, recipients) | Data flow diagrams | [ ] Yes [ ] No [ ] Partial | |
| 4.4 | Legal basis is documented for each processing activity | RoPA, consent records | [ ] Yes [ ] No [ ] Partial | |
| 4.5 | Data classification scheme is applied consistently | Classification labels, system configs | [ ] Yes [ ] No [ ] Partial | |
| 4.6 | Sensitive/special category data is identified and controlled | Data inventory, access controls | [ ] Yes [ ] No [ ] Partial | |
| 4.7 | Data retention periods are defined and enforced | Retention schedule, deletion logs | [ ] Yes [ ] No [ ] Partial | |
| 4.8 | Cross-border transfers are documented with safeguards | RoPA, SCCs, TIAs | [ ] Yes [ ] No [ ] Partial | |

---

## 5. Consent Management Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 5.1 | Consent mechanisms are clear and unambiguous | UI screenshots, consent forms | [ ] Yes [ ] No [ ] Partial | |
| 5.2 | Consent is freely given (no pre-ticked boxes) | UI testing | [ ] Yes [ ] No [ ] Partial | |
| 5.3 | Consent is specific to each purpose | Consent forms, granular options | [ ] Yes [ ] No [ ] Partial | |
| 5.4 | Consent records are maintained with timestamp | Consent database, logs | [ ] Yes [ ] No [ ] Partial | |
| 5.5 | Withdrawal of consent is as easy as giving it | UI testing, procedure | [ ] Yes [ ] No [ ] Partial | |
| 5.6 | Consent refreshed when purposes change | Change records, re-consent logs | [ ] Yes [ ] No [ ] Partial | |
| 5.7 | Cookie consent banner implemented correctly | Website testing | [ ] Yes [ ] No [ ] Partial | |
| 5.8 | Non-essential cookies blocked until consent | Technical testing | [ ] Yes [ ] No [ ] Partial | |
| 5.9 | Cookie preferences can be modified at any time | UI testing | [ ] Yes [ ] No [ ] Partial | |

---

## 6. DSAR Process Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 6.1 | DSAR intake channels are accessible and documented | Portal, email, procedures | [ ] Yes [ ] No [ ] Partial | |
| 6.2 | Acknowledgment sent within 3 business days | Response logs | [ ] Yes [ ] No [ ] Partial | |
| 6.3 | Identity verification performed before fulfillment | Verification records | [ ] Yes [ ] No [ ] Partial | |
| 6.4 | Requests completed within 30-day deadline | DSAR logs, metrics | [ ] Yes [ ] No [ ] Partial | |
| 6.5 | Extensions (if used) properly justified and communicated | Extension notices | [ ] Yes [ ] No [ ] Partial | |
| 6.6 | All data sources searched and included in response | System inventory, search logs | [ ] Yes [ ] No [ ] Partial | |
| 6.7 | Third-party data properly redacted from responses | Response samples | [ ] Yes [ ] No [ ] Partial | |
| 6.8 | Erasure requests result in actual deletion | Deletion confirmation logs | [ ] Yes [ ] No [ ] Partial | |
| 6.9 | DSAR metrics are tracked and reported | Metrics dashboard | [ ] Yes [ ] No [ ] Partial | |
| 6.10 | Appeals process exists and is communicated | Procedure, response letters | [ ] Yes [ ] No [ ] Partial | |

---

## 7. Incident Response Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 7.1 | Incident response plan is documented and current | IRP document | [ ] Yes [ ] No [ ] Partial | |
| 7.2 | Incident response team is defined with contact info | Contact list, escalation paths | [ ] Yes [ ] No [ ] Partial | |
| 7.3 | Breach assessment criteria are defined (notification thresholds) | IRP, assessment matrix | [ ] Yes [ ] No [ ] Partial | |
| 7.4 | 72-hour regulatory notification capability exists | Procedure, templates | [ ] Yes [ ] No [ ] Partial | |
| 7.5 | Data subject notification templates are prepared | Templates, translation | [ ] Yes [ ] No [ ] Partial | |
| 7.6 | Tabletop exercises conducted at least annually | Exercise records, lessons learned | [ ] Yes [ ] No [ ] Partial | |
| 7.7 | All incidents are logged regardless of severity | Incident log | [ ] Yes [ ] No [ ] Partial | |
| 7.8 | Root cause analysis performed for significant incidents | RCA reports | [ ] Yes [ ] No [ ] Partial | |
| 7.9 | Remediation actions tracked to completion | Action tracker | [ ] Yes [ ] No [ ] Partial | |

---

## 8. Vendor Management Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 8.1 | Vendor inventory includes all data processors | Vendor list | [ ] Yes [ ] No [ ] Partial | |
| 8.2 | Risk assessment performed before vendor engagement | Assessment records | [ ] Yes [ ] No [ ] Partial | |
| 8.3 | DPAs in place with all data processors | DPA copies | [ ] Yes [ ] No [ ] Partial | |
| 8.4 | DPAs include GDPR Article 28 requirements | DPA review | [ ] Yes [ ] No [ ] Partial | |
| 8.5 | Sub-processor list maintained and current | Sub-processor registry | [ ] Yes [ ] No [ ] Partial | |
| 8.6 | Periodic vendor reassessments conducted | Assessment schedule, records | [ ] Yes [ ] No [ ] Partial | |
| 8.7 | Vendor breaches trigger contractual notifications | DPA provisions, incident logs | [ ] Yes [ ] No [ ] Partial | |
| 8.8 | Vendor termination includes data return/deletion | Termination checklist, certificates | [ ] Yes [ ] No [ ] Partial | |

---

## 9. Technical Controls Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 9.1 | Data encrypted at rest (AES-256 or equivalent) | Configuration, policy | [ ] Yes [ ] No [ ] Partial | |
| 9.2 | Data encrypted in transit (TLS 1.2+) | Certificate review, testing | [ ] Yes [ ] No [ ] Partial | |
| 9.3 | Access control based on least privilege | Access reviews, RBAC config | [ ] Yes [ ] No [ ] Partial | |
| 9.4 | Multi-factor authentication for sensitive systems | MFA config, login testing | [ ] Yes [ ] No [ ] Partial | |
| 9.5 | Access logs maintained and reviewed | Log samples, review records | [ ] Yes [ ] No [ ] Partial | |
| 9.6 | Data loss prevention (DLP) controls implemented | DLP config, incident logs | [ ] Yes [ ] No [ ] Partial | |
| 9.7 | Pseudonymization/anonymization applied where appropriate | Technical implementation | [ ] Yes [ ] No [ ] Partial | |
| 9.8 | Secure deletion verified for data disposal | Deletion procedures, certificates | [ ] Yes [ ] No [ ] Partial | |
| 9.9 | Backup encryption and access controls | Backup config | [ ] Yes [ ] No [ ] Partial | |
| 9.10 | Privacy settings default to most restrictive | Default configuration review | [ ] Yes [ ] No [ ] Partial | |

---

## 10. Blockchain-Specific Audit Items

| # | Audit Item | Evidence Required | Compliant | Finding/Notes |
|---|------------|-------------------|-----------|---------------|
| 10.1 | On-chain personal data is minimized or avoided | Smart contract review, data flow | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.2 | Wallet-identity links encrypted and access-controlled | Technical implementation | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.3 | Crypto-shredding capability implemented for erasure | Key management system, procedure | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.4 | Private keys/seed phrases protected with HSMs | HSM deployment, key ceremonies | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.5 | Smart contract events reviewed for PII exposure | Contract audit reports | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.6 | Multi-signature controls for sensitive operations | Multi-sig config | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.7 | Blockchain analytics do not create privacy risks | Analytics policy, vendor review | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.8 | IPFS/metadata storage privacy assessed | Storage architecture review | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.9 | Layer 2/sidechain privacy controls evaluated | Architecture documentation | [ ] Yes [ ] No [ ] Partial [ ] N/A | |
| 10.10 | Privacy-enhancing technologies evaluated/implemented | Technology assessment | [ ] Yes [ ] No [ ] Partial [ ] N/A | |

---

## 11. Evidence Requirements

### 11.1 Evidence Types
| Evidence Type | Description | Retention |
|--------------|-------------|-----------|
| **Policy Documents** | Approved policies with version history | Duration of policy + 3 years |
| **Training Records** | Completion certificates, quiz scores | 7 years |
| **DSAR Logs** | Request records, responses, timelines | 7 years |
| **Consent Records** | Consent capture with timestamp | Duration of processing + 7 years |
| **Audit Logs** | System access and change logs | 12 months minimum |
| **Incident Reports** | Breach reports, RCAs, remediation | 7 years |
| **Vendor Assessments** | Risk assessments, DPAs | Duration of contract + 7 years |
| **Screenshots/Exports** | System configuration evidence | Duration of audit + 3 years |
| **Interview Notes** | Documented interviews with personnel | Duration of audit + 1 year |

### 11.2 Evidence Collection Guidelines
- Evidence should be dated and attributed to source
- Screenshots should include timestamp and system identification
- Interviews should be documented with attendee sign-off
- Electronic evidence should be stored securely with access controls
- Chain of custody maintained for sensitive evidence

---

## 12. Findings Classification

### 12.1 Severity Levels

| Severity | Definition | Remediation Timeline |
|----------|------------|---------------------|
| **Critical** | Immediate risk of regulatory action, data breach, or significant harm to data subjects. Fundamental control failure. | Immediate (24-48 hours) |
| **High** | Significant non-compliance that could lead to regulatory scrutiny or material privacy risk. | 30 days |
| **Medium** | Non-compliance or control weakness with moderate privacy risk. | 60 days |
| **Low** | Minor deviation from best practice or documentation gap with minimal risk. | 90 days |
| **Observation** | Improvement opportunity, not a compliance issue. | Next review cycle |

### 12.2 Finding Template

| Field | Content |
|-------|---------|
| **Finding ID** | AUD-[YEAR]-[NUMBER] |
| **Title** | Brief descriptive title |
| **Domain** | Governance / Data Inventory / Consent / DSAR / Incident / Vendor / Technical / Blockchain |
| **Severity** | Critical / High / Medium / Low / Observation |
| **Requirement** | Regulatory or policy requirement |
| **Condition** | What was found |
| **Cause** | Why the gap exists |
| **Risk/Impact** | Potential consequences |
| **Recommendation** | Remediation action |
| **Management Response** | Owner, action plan, target date |

---

## 13. Post-Audit Reporting

### 13.1 Audit Report Contents
1. Executive Summary
2. Audit Scope and Methodology
3. Summary of Findings by Severity
4. Detailed Findings with Evidence
5. Comparison to Previous Audit
6. Management Action Plan
7. Appendices (evidence, interviews, supporting documents)

### 13.2 Report Distribution
| Recipient | Report Version |
|-----------|----------------|
| DPO | Full report with all findings |
| Privacy Steering Committee | Full report |
| Executive Leadership | Executive summary + critical/high findings |
| Board/Audit Committee | Executive summary |
| Department Managers | Findings relevant to their area |

### 13.3 Follow-up Schedule
| Activity | Timeline |
|----------|----------|
| Draft report issued | Audit completion + 5 days |
| Management response due | Draft + 10 days |
| Final report issued | Management response + 5 days |
| Critical finding verification | Within remediation deadline |
| High finding verification | Within remediation deadline + 10 days |
| Full follow-up audit | Next scheduled audit or 6 months |

---

## Audit Sign-off

### Audit Completion

| Field | Value |
|-------|-------|
| Audit Period | |
| Total Items Audited | |
| Compliant Items | |
| Findings Identified | |
| Critical Findings | |
| High Findings | |
| Medium Findings | |
| Low Findings | |
| Observations | |

### Signatures

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Lead Auditor | | | |
| DPO | [DPO_NAME] | | |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "Compliance Self-Assessment Questionnaire": `# Compliance Self-Assessment Questionnaire

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | QST-CSA-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## 1. Purpose

This Compliance Self-Assessment Questionnaire enables [ORGANIZATION_NAME] to conduct periodic internal reviews of privacy and data protection compliance. It supports:
- Continuous monitoring of compliance posture
- Early identification of gaps before formal audits
- Tracking progress toward compliance targets
- Evidence of ongoing compliance efforts for regulators

---

## 2. Assessment Information

| Field | Response |
|-------|----------|
| Assessment Period | |
| Assessed By | |
| Title/Role | |
| Assessment Date | |
| Previous Assessment Date | |
| Review Approved By | |

---

## 3. Assessment Frequency

| Assessment Type | Frequency | Scope |
|-----------------|-----------|-------|
| Full Self-Assessment | Quarterly | All compliance domains |
| Targeted Assessment | Monthly | High-risk areas, recent changes |
| Pre-Audit Assessment | As needed | Prior to external/internal audits |

---

## 4. GDPR Compliance Section

### 4.1 Lawful Basis and Transparency

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.1.1 | Legal basis documented for each processing activity | [ ] Full [ ] Partial [ ] None | | |
| 4.1.2 | Privacy notice published and accessible | [ ] Full [ ] Partial [ ] None | | |
| 4.1.3 | Privacy notice covers all required elements (Art. 13/14) | [ ] Full [ ] Partial [ ] None | | |
| 4.1.4 | Privacy notice provided at time of data collection | [ ] Full [ ] Partial [ ] None | | |
| 4.1.5 | Just-in-time notices used for context-specific processing | [ ] Full [ ] Partial [ ] None | | |

### 4.2 Consent Management

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.2.1 | Consent obtained before processing (where required) | [ ] Full [ ] Partial [ ] None | | |
| 4.2.2 | Consent is freely given, specific, informed, unambiguous | [ ] Full [ ] Partial [ ] None | | |
| 4.2.3 | No pre-ticked boxes or implied consent | [ ] Full [ ] Partial [ ] None | | |
| 4.2.4 | Withdrawal of consent is as easy as giving it | [ ] Full [ ] Partial [ ] None | | |
| 4.2.5 | Consent records maintained with timestamps | [ ] Full [ ] Partial [ ] None | | |
| 4.2.6 | Consent refreshed when purposes change | [ ] Full [ ] Partial [ ] None | | |

### 4.3 Data Subject Rights

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.3.1 | Process for access requests (Art. 15) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.2 | Process for rectification requests (Art. 16) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.3 | Process for erasure requests (Art. 17) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.4 | Process for restriction requests (Art. 18) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.5 | Process for portability requests (Art. 20) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.6 | Process for objection requests (Art. 21) | [ ] Full [ ] Partial [ ] None | | |
| 4.3.7 | Automated decision-making rights supported (Art. 22) | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 4.3.8 | Requests fulfilled within 30 days | [ ] Full [ ] Partial [ ] None | | |
| 4.3.9 | Identity verification before fulfillment | [ ] Full [ ] Partial [ ] None | | |

### 4.4 Data Protection Principles

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.4.1 | Purpose limitation enforced | [ ] Full [ ] Partial [ ] None | | |
| 4.4.2 | Data minimization practiced | [ ] Full [ ] Partial [ ] None | | |
| 4.4.3 | Accuracy maintained, correction processes exist | [ ] Full [ ] Partial [ ] None | | |
| 4.4.4 | Retention periods defined and enforced | [ ] Full [ ] Partial [ ] None | | |
| 4.4.5 | Storage limitation - data deleted when no longer needed | [ ] Full [ ] Partial [ ] None | | |

### 4.5 Security and Breach Management

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.5.1 | Appropriate technical and organizational measures (Art. 32) | [ ] Full [ ] Partial [ ] None | | |
| 4.5.2 | Encryption at rest and in transit | [ ] Full [ ] Partial [ ] None | | |
| 4.5.3 | Access controls and authentication | [ ] Full [ ] Partial [ ] None | | |
| 4.5.4 | Breach notification process (72 hours to authority) | [ ] Full [ ] Partial [ ] None | | |
| 4.5.5 | Data subject breach notification process | [ ] Full [ ] Partial [ ] None | | |
| 4.5.6 | Breach register maintained | [ ] Full [ ] Partial [ ] None | | |

### 4.6 Accountability

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.6.1 | DPO appointed (if required) | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 4.6.2 | Record of Processing Activities (RoPA) maintained | [ ] Full [ ] Partial [ ] None | | |
| 4.6.3 | DPIAs conducted for high-risk processing | [ ] Full [ ] Partial [ ] None | | |
| 4.6.4 | Privacy by design and default implemented | [ ] Full [ ] Partial [ ] None | | |
| 4.6.5 | Staff training completed | [ ] Full [ ] Partial [ ] None | | |
| 4.6.6 | Policies documented and approved | [ ] Full [ ] Partial [ ] None | | |

### 4.7 International Transfers

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 4.7.1 | Transfers only to adequate countries or with safeguards | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 4.7.2 | SCCs executed for non-adequate country transfers | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 4.7.3 | Transfer Impact Assessments completed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 4.7.4 | Supplementary measures implemented where needed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |

---

## 5. CCPA/CPRA Compliance Section

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 5.1 | Privacy policy discloses categories of PI collected | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.2 | Privacy policy discloses purposes of collection | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.3 | "Do Not Sell or Share My Personal Information" link displayed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.4 | Opt-out mechanism for sale/sharing functional | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.5 | Global Privacy Control (GPC) signal honored | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.6 | Right to know requests processed within 45 days | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.7 | Right to delete requests processed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.8 | Right to correct requests processed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.9 | Right to limit use of sensitive PI | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.10 | Non-discrimination for exercising rights | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.11 | Service provider/contractor agreements in place | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 5.12 | Financial incentive notices (if applicable) | [ ] Full [ ] Partial [ ] None [ ] N/A | | |

---

## 6. Blockchain Compliance Section

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 6.1 | Personal data not stored directly on-chain | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.2 | Wallet addresses treated as personal data when linkable | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.3 | Wallet-identity mappings encrypted | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.4 | Crypto-shredding capability for right to erasure | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.5 | Smart contract events reviewed for PII exposure | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.6 | Private keys/seed phrases in HSM or secure enclave | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.7 | Multi-sig controls for sensitive operations | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.8 | Blockchain analytics privacy risks assessed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.9 | IPFS/off-chain metadata privacy considered | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 6.10 | MiCA compliance measures (if applicable) | [ ] Full [ ] Partial [ ] None [ ] N/A | | |

---

## 7. AI/ML Compliance Section

| # | Requirement | Status | Evidence | Gap/Action |
|---|-------------|--------|----------|------------|
| 7.1 | AI systems inventory maintained | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.2 | Risk classification per EU AI Act (if applicable) | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.3 | Transparency about automated decision-making | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.4 | Human oversight for significant decisions | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.5 | Bias monitoring and mitigation | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.6 | Training data provenance documented | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.7 | Model explainability measures | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.8 | AI-specific incident response | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.9 | Opt-out from profiling available | [ ] Full [ ] Partial [ ] None [ ] N/A | | |
| 7.10 | Third-party AI services assessed | [ ] Full [ ] Partial [ ] None [ ] N/A | | |

---

## 8. SOC 2 Controls Mapping

### Trust Services Criteria Alignment

| TSC | Description | Privacy Relevance | Status | Evidence |
|-----|-------------|-------------------|--------|----------|
| **CC1** | Control Environment | Privacy governance, tone at top | [ ] Meets [ ] Partial [ ] Gap | |
| **CC2** | Communication and Information | Privacy notices, training | [ ] Meets [ ] Partial [ ] Gap | |
| **CC3** | Risk Assessment | PIAs, privacy risk management | [ ] Meets [ ] Partial [ ] Gap | |
| **CC5** | Control Activities | Privacy controls, DPAs | [ ] Meets [ ] Partial [ ] Gap | |
| **CC6** | Logical and Physical Access | Access controls, encryption | [ ] Meets [ ] Partial [ ] Gap | |
| **CC7** | System Operations | Monitoring, incident detection | [ ] Meets [ ] Partial [ ] Gap | |
| **CC8** | Change Management | Privacy review of changes | [ ] Meets [ ] Partial [ ] Gap | |
| **CC9** | Risk Mitigation | Vendor management, DPAs | [ ] Meets [ ] Partial [ ] Gap | |
| **P1** | Notice | Privacy notices provided | [ ] Meets [ ] Partial [ ] Gap | |
| **P2** | Choice and Consent | Consent mechanisms | [ ] Meets [ ] Partial [ ] Gap | |
| **P3** | Collection | Data minimization | [ ] Meets [ ] Partial [ ] Gap | |
| **P4** | Use, Retention, Disposal | Retention, secure deletion | [ ] Meets [ ] Partial [ ] Gap | |
| **P5** | Access | Data subject access rights | [ ] Meets [ ] Partial [ ] Gap | |
| **P6** | Disclosure | Third-party sharing controls | [ ] Meets [ ] Partial [ ] Gap | |
| **P7** | Quality | Data accuracy | [ ] Meets [ ] Partial [ ] Gap | |
| **P8** | Monitoring and Enforcement | Compliance monitoring | [ ] Meets [ ] Partial [ ] Gap | |

---

## 9. Scoring Methodology

### 9.1 Status Definitions
| Status | Score | Definition |
|--------|-------|------------|
| Full | 3 | Requirement fully met with evidence |
| Partial | 1 | Requirement partially met, gaps exist |
| None | 0 | Requirement not met |
| N/A | - | Not applicable (excluded from scoring) |

### 9.2 Domain Scoring

| Domain | Applicable Items | Full | Partial | None | Score | Max | % |
|--------|-----------------|------|---------|------|-------|-----|---|
| GDPR - Lawful Basis | | | | | | | |
| GDPR - Consent | | | | | | | |
| GDPR - Data Subject Rights | | | | | | | |
| GDPR - Principles | | | | | | | |
| GDPR - Security | | | | | | | |
| GDPR - Accountability | | | | | | | |
| GDPR - Transfers | | | | | | | |
| CCPA/CPRA | | | | | | | |
| Blockchain | | | | | | | |
| AI/ML | | | | | | | |
| SOC 2 | | | | | | | |
| **TOTAL** | | | | | | | |

### 9.3 Compliance Rating Scale

| Score Range | Rating | Status |
|-------------|--------|--------|
| 90-100% | Excellent | Minor improvements only |
| 75-89% | Good | Some gaps to address |
| 60-74% | Needs Improvement | Significant gaps, action required |
| Below 60% | Critical | Major compliance issues |

---

## 10. Gap Identification

### 10.1 Critical Gaps (Immediate Action Required)
| # | Domain | Item | Current State | Required State | Priority |
|---|--------|------|---------------|----------------|----------|
| 1 | | | | | Critical |
| 2 | | | | | Critical |

### 10.2 High Priority Gaps (30-Day Remediation)
| # | Domain | Item | Current State | Required State | Priority |
|---|--------|------|---------------|----------------|----------|
| 1 | | | | | High |
| 2 | | | | | High |

### 10.3 Medium Priority Gaps (60-Day Remediation)
| # | Domain | Item | Current State | Required State | Priority |
|---|--------|------|---------------|----------------|----------|
| 1 | | | | | Medium |
| 2 | | | | | Medium |

---

## 11. Remediation Planning Template

### 11.1 Remediation Actions

| Gap ID | Description | Remediation Action | Owner | Target Date | Status | Notes |
|--------|-------------|-------------------|-------|-------------|--------|-------|
| | | | | | Not Started / In Progress / Complete | |
| | | | | | Not Started / In Progress / Complete | |
| | | | | | Not Started / In Progress / Complete | |

### 11.2 Resource Requirements
| Action | Resources Needed | Budget Estimate | Approval Status |
|--------|-----------------|-----------------|-----------------|
| | | | |
| | | | |

### 11.3 Remediation Progress Tracking
| Review Date | Actions Complete | Actions In Progress | Actions Outstanding | Overall Status |
|-------------|-----------------|--------------------|--------------------|----------------|
| | | | | On Track / At Risk / Behind |

---

## 12. Executive Summary

### 12.1 Assessment Overview
| Metric | Value |
|--------|-------|
| Assessment Date | |
| Assessment Period | |
| Overall Compliance Score | % |
| Compliance Rating | Excellent / Good / Needs Improvement / Critical |
| Critical Gaps Identified | |
| High Priority Gaps Identified | |
| Comparison to Last Assessment | Improved / Unchanged / Declined |

### 12.2 Key Findings
1. **Strengths:**
   - 
   - 
   - 

2. **Areas Requiring Attention:**
   - 
   - 
   - 

3. **Immediate Actions Required:**
   - 
   - 

### 12.3 Recommendations
| Priority | Recommendation | Impact | Effort |
|----------|----------------|--------|--------|
| 1 | | High/Medium/Low | High/Medium/Low |
| 2 | | High/Medium/Low | High/Medium/Low |
| 3 | | High/Medium/Low | High/Medium/Low |

### 12.4 Next Steps
| Action | Owner | Due Date |
|--------|-------|----------|
| Address critical gaps | | |
| Implement remediation plan | | |
| Schedule follow-up assessment | | |
| Report to leadership | | |

---

## Signatures

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Assessor | | | |
| Reviewer | | | |
| DPO | [DPO_NAME] | | |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "On-Chain Data Assessment Checklist": `# On-Chain Data Assessment Checklist

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | CHK-OCA-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## 1. Purpose

This checklist provides [ORGANIZATION_NAME] with a systematic framework for assessing privacy risks associated with blockchain and on-chain data. It is designed to:
- Identify personal data that may be stored on or linked to blockchain
- Assess the privacy implications of blockchain immutability
- Evaluate wallet-identity linkability risks
- Ensure compliance with privacy regulations in blockchain contexts
- Guide decisions on crypto-shredding and privacy-enhancing technologies

---

## 2. When to Use This Checklist

This assessment should be conducted:
- [ ] Before deploying any new smart contract
- [ ] When integrating new blockchain networks or protocols
- [ ] During privacy impact assessments involving blockchain components
- [ ] When onboarding new blockchain-related vendors
- [ ] Following any significant change to blockchain data handling
- [ ] As part of annual privacy audit cycle
- [ ] Prior to regulatory examinations or audits

---

## 3. Assessment Information

| Field | Response |
|-------|----------|
| Project/System Name | |
| Blockchain Network(s) | |
| Assessment Date | |
| Assessed By | |
| Role/Title | |
| Review Status | Draft / Under Review / Approved |

---

## 4. Smart Contract Review

### 4.1 Contract Inventory

| Contract Name | Address | Network | Purpose | Deployed Date | Last Audit |
|--------------|---------|---------|---------|---------------|------------|
| | | | | | |
| | | | | | |
| | | | | | |

### 4.2 Contract Data Assessment

| # | Assessment Item | Yes | No | N/A | Risk | Notes/Evidence |
|---|----------------|-----|-----|-----|------|----------------|
| 4.2.1 | Contract stores data that could identify natural persons | | | | H/M/L | |
| 4.2.2 | Contract stores wallet addresses in mappings or arrays | | | | H/M/L | |
| 4.2.3 | Contract stores hashes of personal data | | | | H/M/L | |
| 4.2.4 | Contract stores encrypted personal data | | | | H/M/L | |
| 4.2.5 | Contract emits events containing identifiable data | | | | H/M/L | |
| 4.2.6 | Contract has been audited for privacy considerations | | | | H/M/L | |
| 4.2.7 | Contract has upgrade mechanism for privacy fixes | | | | H/M/L | |

---

## 5. Data Emission Analysis

### 5.1 Types of Data That May Be On-Chain

| Data Type | Present? | Location | Sensitivity | Mitigation |
|-----------|----------|----------|-------------|------------|
| Wallet addresses | [ ] Yes [ ] No | | Low / Medium / High | |
| Transaction amounts | [ ] Yes [ ] No | | Low / Medium / High | |
| Transaction timestamps | [ ] Yes [ ] No | | Low / Medium / High | |
| Token balances | [ ] Yes [ ] No | | Low / Medium / High | |
| NFT ownership/metadata | [ ] Yes [ ] No | | Low / Medium / High | |
| Hashed identifiers | [ ] Yes [ ] No | | Low / Medium / High | |
| Encrypted user data | [ ] Yes [ ] No | | Low / Medium / High | |
| Plaintext user data | [ ] Yes [ ] No | | Low / Medium / High | |
| IP addresses in metadata | [ ] Yes [ ] No | | Low / Medium / High | |
| Usernames/handles | [ ] Yes [ ] No | | Low / Medium / High | |
| Email addresses | [ ] Yes [ ] No | | Low / Medium / High | |
| Other PII (specify) | [ ] Yes [ ] No | | Low / Medium / High | |

### 5.2 Event Log Review

| Event Name | Parameters | Contains PII? | Indexed? | Risk Level | Mitigation Required |
|------------|------------|---------------|----------|------------|---------------------|
| | | | | | |
| | | | | | |
| | | | | | |

### 5.3 Questions for Event Analysis

| # | Question | Yes | No | Notes |
|---|----------|-----|-----|-------|
| 5.3.1 | Are any wallet addresses logged in events? | | | |
| 5.3.2 | Are transaction parties identifiable from events? | | | |
| 5.3.3 | Do events log user actions that could be sensitive? | | | |
| 5.3.4 | Are events indexed, making them easily searchable? | | | |
| 5.3.5 | Can event logs be correlated to identify individuals? | | | |

---

## 6. Wallet-Identity Linkability Assessment

### 6.1 Linkability Risk Factors

| # | Risk Factor | Present? | Risk Level | Mitigation Status |
|---|-------------|----------|------------|-------------------|
| 6.1.1 | Wallet addresses linked to KYC records | [ ] Yes [ ] No | H/M/L | |
| 6.1.2 | Wallet addresses linked to email addresses | [ ] Yes [ ] No | H/M/L | |
| 6.1.3 | Wallet addresses publicly associated with identities | [ ] Yes [ ] No | H/M/L | |
| 6.1.4 | ENS or similar naming service associations | [ ] Yes [ ] No | H/M/L | |
| 6.1.5 | Wallet used for payments to known merchants | [ ] Yes [ ] No | H/M/L | |
| 6.1.6 | Wallet linked via exchange deposits/withdrawals | [ ] Yes [ ] No | H/M/L | |
| 6.1.7 | Wallet IP addresses logged | [ ] Yes [ ] No | H/M/L | |
| 6.1.8 | Transaction patterns revealing identity | [ ] Yes [ ] No | H/M/L | |

### 6.2 Linkability Storage Assessment

| # | Question | Response | Risk | Mitigation |
|---|----------|----------|------|------------|
| 6.2.1 | Where are wallet-identity links stored? | On-chain / Off-chain / Hybrid | | |
| 6.2.2 | Are links encrypted at rest? | [ ] Yes [ ] No [ ] Partial | | |
| 6.2.3 | Who has access to wallet-identity mappings? | | | |
| 6.2.4 | Is access to mappings logged and monitored? | [ ] Yes [ ] No | | |
| 6.2.5 | Can links be destroyed (crypto-shredding)? | [ ] Yes [ ] No [ ] Partial | | |

---

## 7. Transaction Privacy Analysis

### 7.1 Transaction Visibility

| # | Assessment Item | Status | Risk | Notes |
|---|----------------|--------|------|-------|
| 7.1.1 | Transaction senders are publicly visible | [ ] Yes [ ] No [ ] Partial | H/M/L | |
| 7.1.2 | Transaction recipients are publicly visible | [ ] Yes [ ] No [ ] Partial | H/M/L | |
| 7.1.3 | Transaction amounts are publicly visible | [ ] Yes [ ] No [ ] Partial | H/M/L | |
| 7.1.4 | Transaction history is permanently accessible | [ ] Yes [ ] No [ ] Partial | H/M/L | |
| 7.1.5 | Transaction metadata reveals purpose | [ ] Yes [ ] No [ ] Partial | H/M/L | |

### 7.2 Transaction Pattern Analysis

| # | Question | Yes | No | Risk | Notes |
|---|----------|-----|-----|------|-------|
| 7.2.1 | Can regular payment patterns identify individuals? | | | | |
| 7.2.2 | Can timing analysis reveal user behavior? | | | | |
| 7.2.3 | Can address clustering techniques be applied? | | | | |
| 7.2.4 | Are transactions between known entities traceable? | | | | |
| 7.2.5 | Do gas fees or network patterns reveal information? | | | | |

---

## 8. IPFS/Metadata Storage Review

### 8.1 Off-Chain Storage Assessment

| Storage Type | Used? | Contains PII? | Encrypted? | Mutable? | Retention Control? |
|--------------|-------|---------------|------------|----------|-------------------|
| IPFS | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No |
| Arweave | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No |
| Filecoin | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No |
| Centralized cloud | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No |
| Other: _______ | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No | [ ] Yes [ ] No |

### 8.2 Metadata Privacy

| # | Question | Yes | No | N/A | Notes |
|---|----------|-----|-----|-----|-------|
| 8.2.1 | Does NFT metadata contain personal data? | | | | |
| 8.2.2 | Is metadata linked on-chain via permanent hashes? | | | | |
| 8.2.3 | Can metadata be modified or deleted? | | | | |
| 8.2.4 | Are metadata storage locations decentralized? | | | | |
| 8.2.5 | Is user consent obtained for permanent metadata? | | | | |

---

## 9. Immutability vs. Right to Erasure Analysis

### 9.1 Erasure Capability Assessment

| Data Category | Location | Erasure Possible? | Method | Residual Risk |
|--------------|----------|-------------------|--------|---------------|
| Wallet addresses | On-chain | [ ] Yes [ ] No [ ] Partial | | |
| Transaction history | On-chain | [ ] Yes [ ] No [ ] Partial | | |
| Smart contract storage | On-chain | [ ] Yes [ ] No [ ] Partial | | |
| Event logs | On-chain | [ ] Yes [ ] No [ ] Partial | | |
| Wallet-identity links | Off-chain | [ ] Yes [ ] No [ ] Partial | | |
| User metadata | Off-chain/IPFS | [ ] Yes [ ] No [ ] Partial | | |

### 9.2 Right to Erasure Compliance

| # | Requirement | Status | Gap | Remediation |
|---|-------------|--------|-----|-------------|
| 9.2.1 | Can on-chain personal data be rendered inaccessible? | [ ] Yes [ ] No [ ] Partial | | |
| 9.2.2 | Is crypto-shredding implemented for encrypted on-chain data? | [ ] Yes [ ] No [ ] N/A | | |
| 9.2.3 | Can wallet-identity links be destroyed? | [ ] Yes [ ] No [ ] Partial | | |
| 9.2.4 | Are users informed of blockchain data limitations? | [ ] Yes [ ] No | | |
| 9.2.5 | Is explicit consent obtained for permanent data? | [ ] Yes [ ] No [ ] Partial | | |
| 9.2.6 | Can off-chain components be fully deleted? | [ ] Yes [ ] No [ ] Partial | | |

---

## 10. Crypto-Shredding Applicability

### 10.1 Crypto-Shredding Assessment

| # | Question | Yes | No | N/A | Notes |
|---|----------|-----|-----|-----|-------|
| 10.1.1 | Is personal data encrypted before on-chain storage? | | | | |
| 10.1.2 | Are encryption keys managed separately from data? | | | | |
| 10.1.3 | Can encryption keys be securely destroyed? | | | | |
| 10.1.4 | Is there a key-to-data-subject mapping? | | | | |
| 10.1.5 | Will key destruction render data unrecoverable? | | | | |
| 10.1.6 | Is the key destruction process documented? | | | | |
| 10.1.7 | Can key destruction be verified/audited? | | | | |

### 10.2 Key Management for Crypto-Shredding

| Key Type | Storage Location | Access Controls | Destruction Method | Audit Trail |
|----------|-----------------|-----------------|-------------------|-------------|
| | | | | |
| | | | | |

---

## 11. Layer 2/Sidechain Considerations

### 11.1 Layer 2 Solutions in Use

| Solution | Type | Data Stored | Privacy Features | Finality to L1 |
|----------|------|-------------|------------------|----------------|
| | Rollup/State Channel/Plasma/Other | | | |
| | | | | |

### 11.2 Layer 2 Privacy Assessment

| # | Question | Yes | No | N/A | Notes |
|---|----------|-----|-----|-----|-------|
| 11.2.1 | Does L2 solution store personal data? | | | | |
| 11.2.2 | Is L2 data eventually committed to L1? | | | | |
| 11.2.3 | Can L2 data be deleted independently of L1? | | | | |
| 11.2.4 | Does L2 offer enhanced privacy features? | | | | |
| 11.2.5 | Are L2 operators GDPR-compliant? | | | | |
| 11.2.6 | Is data availability separate from execution? | | | | |

---

## 12. Privacy-Enhancing Technology Recommendations

### 12.1 PET Assessment

| Technology | Applicable? | Currently Used? | Implementation Priority | Notes |
|------------|-------------|-----------------|------------------------|-------|
| Zero-Knowledge Proofs (ZKPs) | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Mixers/Tumblers | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Ring Signatures | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Stealth Addresses | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Homomorphic Encryption | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Secure Multi-Party Computation | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Off-chain Computation | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |
| Encrypted Mempools | [ ] Yes [ ] No | [ ] Yes [ ] No | High/Medium/Low/N/A | |

### 12.2 Privacy Improvement Recommendations

| # | Recommendation | Impact | Effort | Priority | Owner |
|---|----------------|--------|--------|----------|-------|
| 1 | | High/Medium/Low | High/Medium/Low | | |
| 2 | | High/Medium/Low | High/Medium/Low | | |
| 3 | | High/Medium/Low | High/Medium/Low | | |
| 4 | | High/Medium/Low | High/Medium/Low | | |
| 5 | | High/Medium/Low | High/Medium/Low | | |

---

## 13. Risk Rating Methodology

### 13.1 Risk Scoring

| Factor | Weight | Score (1-5) | Weighted Score |
|--------|--------|-------------|----------------|
| Volume of personal data on-chain | 20% | | |
| Sensitivity of data | 20% | | |
| Wallet-identity linkability | 20% | | |
| Erasure capability | 15% | | |
| Privacy controls in place | 15% | | |
| Regulatory exposure | 10% | | |
| **Overall Risk Score** | **100%** | | |

### 13.2 Risk Rating Scale

| Score | Rating | Action Required |
|-------|--------|-----------------|
| 4.0 - 5.0 | Critical | Immediate remediation, consider suspension |
| 3.0 - 3.9 | High | Remediation within 30 days |
| 2.0 - 2.9 | Medium | Remediation within 90 days |
| 1.0 - 1.9 | Low | Monitor and address in normal cycle |

### 13.3 Assessment Summary

| Metric | Value |
|--------|-------|
| Overall Risk Score | /5.0 |
| Risk Rating | Critical / High / Medium / Low |
| Key Risk Areas | |
| Recommended Actions | |

---

## 14. Sign-off Section

### 14.1 Assessment Completion

| Field | Value |
|-------|-------|
| Assessment Completed | [ ] Yes [ ] No |
| All Sections Reviewed | [ ] Yes [ ] No |
| Evidence Documented | [ ] Yes [ ] No |
| Findings Communicated | [ ] Yes [ ] No |
| Remediation Plan Created | [ ] Yes [ ] No [ ] N/A |

### 14.2 Approval Signatures

| Role | Name | Signature | Date | Approval |
|------|------|-----------|------|----------|
| Assessor | | | | Completed |
| Technical Reviewer | | | | Approved / Rejected |
| Privacy Manager | | | | Approved / Rejected |
| DPO | [DPO_NAME] | | | Approved / Rejected |

### 14.3 Next Review

| Field | Value |
|-------|-------|
| Next Scheduled Review | |
| Trigger Events for Earlier Review | |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "Smart Contract Privacy Review Template": `# Smart Contract Privacy Review Template

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | REV-SCP-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

---

## 1. Purpose

This template provides [ORGANIZATION_NAME] with a structured framework for conducting privacy reviews of smart contracts before deployment. It ensures:
- Personal data is not inadvertently stored on-chain
- Privacy by Design principles are applied to blockchain development
- Regulatory compliance is maintained (GDPR, CCPA, etc.)
- Crypto-shredding and erasure capabilities are preserved
- Events and logs do not expose sensitive information

---

## 2. Contract Information

### 2.1 General Information

| Field | Value |
|-------|-------|
| Contract Name | |
| Contract Version | |
| Contract Address (if deployed) | |
| Review Date | |
| Reviewer Name | |
| Reviewer Role | |
| Development Team | |
| Product Owner | |

### 2.2 Network Information

| Network | Deployment Status | Contract Address |
|---------|------------------|------------------|
| Ethereum Mainnet | [ ] Planned [ ] Deployed [ ] N/A | |
| Ethereum Goerli/Sepolia | [ ] Planned [ ] Deployed [ ] N/A | |
| Polygon | [ ] Planned [ ] Deployed [ ] N/A | |
| Arbitrum | [ ] Planned [ ] Deployed [ ] N/A | |
| Optimism | [ ] Planned [ ] Deployed [ ] N/A | |
| BNB Chain | [ ] Planned [ ] Deployed [ ] N/A | |
| Other: _______ | [ ] Planned [ ] Deployed [ ] N/A | |

### 2.3 Contract Purpose

| Field | Description |
|-------|-------------|
| Business Purpose | |
| Primary Functionality | |
| User Interactions | |
| Data Processed | |
| Integration Points | |

---

## 3. Data Processing Analysis

### 3.1 Data Flow Overview

| Data Element | Source | Storage Location | Visibility | Retention | Legal Basis |
|-------------|--------|------------------|------------|-----------|-------------|
| | On-chain/Off-chain | Contract/Event/External | Public/Restricted | Permanent/Timed | |
| | | | | | |
| | | | | | |

### 3.2 Personal Data Identification

| # | Question | Yes | No | Details |
|---|----------|-----|-----|---------|
| 3.2.1 | Does the contract store wallet addresses? | | | |
| 3.2.2 | Are wallet addresses linked to off-chain identities? | | | |
| 3.2.3 | Does the contract store any hashed identifiers? | | | |
| 3.2.4 | Does the contract store encrypted personal data? | | | |
| 3.2.5 | Does the contract store any plaintext personal data? | | | |
| 3.2.6 | Does the contract process financial amounts tied to identities? | | | |
| 3.2.7 | Does the contract store timestamps that could identify behavior? | | | |
| 3.2.8 | Does the contract reference external data containing PII? | | | |
| 3.2.9 | Does the contract store any user-generated content? | | | |
| 3.2.10 | Does the contract process special category data? | | | |

---

## 4. Function-by-Function Privacy Assessment

### 4.1 Function Inventory

| Function Name | Visibility | State-Changing | Parameters | Privacy Risk | Notes |
|--------------|------------|----------------|------------|--------------|-------|
| | public/external/internal/private | Yes/No | | High/Medium/Low | |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |

### 4.2 Detailed Function Analysis

**Function: ________________________**

| Assessment Area | Finding | Risk Level | Recommendation |
|-----------------|---------|------------|----------------|
| Input parameters containing PII | | H/M/L | |
| State changes storing PII | | H/M/L | |
| Events emitted with PII | | H/M/L | |
| Return values exposing PII | | H/M/L | |
| External calls with PII | | H/M/L | |

**Function: ________________________**

| Assessment Area | Finding | Risk Level | Recommendation |
|-----------------|---------|------------|----------------|
| Input parameters containing PII | | H/M/L | |
| State changes storing PII | | H/M/L | |
| Events emitted with PII | | H/M/L | |
| Return values exposing PII | | H/M/L | |
| External calls with PII | | H/M/L | |

*(Duplicate as needed for additional functions)*

---

## 5. Event Emissions Review

### 5.1 Event Inventory

| Event Name | Parameters | Indexed? | Contains PII? | Risk Level | Mitigation |
|------------|------------|----------|---------------|------------|------------|
| | | | | | |
| | | | | | |
| | | | | | |

### 5.2 Event Privacy Assessment

| # | Question | Yes | No | Details |
|---|----------|-----|-----|---------|
| 5.2.1 | Do any events emit wallet addresses? | | | |
| 5.2.2 | Do any events emit identifiable amounts? | | | |
| 5.2.3 | Do any events emit timestamps that could track behavior? | | | |
| 5.2.4 | Are any potentially identifying parameters indexed? | | | |
| 5.2.5 | Can events be correlated to identify individuals? | | | |
| 5.2.6 | Do events reveal business logic that could identify users? | | | |

### 5.3 Event Recommendations

| Event | Current State | Recommended Change | Priority |
|-------|--------------|-------------------|----------|
| | | | |
| | | | |

---

## 6. Storage Variables Review

### 6.1 Storage Variable Inventory

| Variable Name | Type | Visibility | Contains PII? | Deletion Possible? | Notes |
|--------------|------|------------|---------------|-------------------|-------|
| | | public/private/internal | | | |
| | | | | | |
| | | | | | |

### 6.2 Public vs. Private Storage Assessment

| # | Question | Yes | No | Details |
|---|----------|-----|-----|---------|
| 6.2.1 | Are any state variables unnecessarily public? | | | |
| 6.2.2 | Can private variables be accessed via storage slot reads? | | | |
| 6.2.3 | Are mappings with user addresses publicly queryable? | | | |
| 6.2.4 | Can array contents reveal personal data? | | | |
| 6.2.5 | Is there a mechanism to delete/reset stored data? | | | |

### 6.3 Storage Privacy Recommendations

| Variable | Current Visibility | Recommended Change | Rationale |
|----------|-------------------|-------------------|-----------|
| | | | |
| | | | |

---

## 7. Access Control Review

### 7.1 Access Control Mechanisms

| Mechanism | Implemented? | Description | Audit Status |
|-----------|-------------|-------------|--------------|
| Owner/Admin roles | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |
| Role-based access (RBAC) | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |
| Multi-signature requirements | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |
| Timelock on sensitive functions | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |
| Pausable functionality | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |
| Access to PII limited by role | [ ] Yes [ ] No | | [ ] Reviewed [ ] Pending |

### 7.2 Access Control Assessment

| # | Question | Yes | No | Details |
|---|----------|-----|-----|---------|
| 7.2.1 | Are admin functions properly protected? | | | |
| 7.2.2 | Can only authorized addresses access user data? | | | |
| 7.2.3 | Is there separation of duties for sensitive operations? | | | |
| 7.2.4 | Are access control roles documented? | | | |
| 7.2.5 | Can access be revoked if needed? | | | |

---

## 8. Oracle/External Data Review

### 8.1 External Dependencies

| Oracle/External Source | Data Retrieved | Privacy Implications | Risk Level |
|-----------------------|----------------|---------------------|------------|
| | | | |
| | | | |

### 8.2 Oracle Privacy Assessment

| # | Question | Yes | No | N/A | Details |
|---|----------|-----|-----|-----|---------|
| 8.2.1 | Does the contract use oracles for user data? | | | | |
| 8.2.2 | Could oracle requests reveal user activity? | | | | |
| 8.2.3 | Is oracle data cached on-chain? | | | | |
| 8.2.4 | Could oracle failures expose user data? | | | | |
| 8.2.5 | Are oracle providers privacy-compliant? | | | | |

---

## 9. Key Management Assessment

### 9.1 Cryptographic Key Usage

| Key Type | Purpose | Storage | Management | Recovery Process |
|----------|---------|---------|------------|-----------------|
| Admin keys | | | | |
| Signing keys | | | | |
| Encryption keys | | | | |
| User private keys | | | | |

### 9.2 Key Management Assessment

| # | Question | Yes | No | N/A | Details |
|---|----------|-----|-----|-----|---------|
| 9.2.1 | Are cryptographic keys stored in HSMs? | | | | |
| 9.2.2 | Is multi-sig required for key operations? | | | | |
| 9.2.3 | Are key ceremonies documented? | | | | |
| 9.2.4 | Can encryption keys be destroyed for crypto-shredding? | | | | |
| 9.2.5 | Is there key rotation capability? | | | | |
| 9.2.6 | Are backup keys secured appropriately? | | | | |

---

## 10. Upgradeability Implications

### 10.1 Upgrade Mechanism

| Field | Response |
|-------|----------|
| Upgrade Pattern Used | [ ] Proxy [ ] Diamond [ ] Beacon [ ] Not Upgradeable |
| Upgrade Admin | |
| Timelock Period | |
| Governance Process | |

### 10.2 Upgradeability Privacy Assessment

| # | Question | Yes | No | N/A | Details |
|---|----------|-----|-----|-----|---------|
| 10.2.1 | Can privacy issues be fixed via upgrade? | | | | |
| 10.2.2 | Would upgrade preserve historical data? | | | | |
| 10.2.3 | Can data be migrated with consent refresh? | | | | |
| 10.2.4 | Is upgrade process audited before deployment? | | | | |
| 10.2.5 | Could upgrade introduce new privacy risks? | | | | |

---

## 11. Privacy by Design Compliance

### 11.1 Privacy by Design Principles

| Principle | Implemented? | Evidence | Gap |
|-----------|-------------|----------|-----|
| **Proactive not Reactive** - Privacy measures built in from start | [ ] Yes [ ] Partial [ ] No | | |
| **Privacy as Default** - Maximum privacy without user action | [ ] Yes [ ] Partial [ ] No | | |
| **Privacy Embedded** - Privacy integral to design | [ ] Yes [ ] Partial [ ] No | | |
| **Full Functionality** - No privacy/functionality trade-off | [ ] Yes [ ] Partial [ ] No | | |
| **End-to-End Security** - Lifecycle protection | [ ] Yes [ ] Partial [ ] No | | |
| **Visibility and Transparency** - Clear data practices | [ ] Yes [ ] Partial [ ] No | | |
| **Respect for User Privacy** - User-centric design | [ ] Yes [ ] Partial [ ] No | | |

### 11.2 Data Minimization Verification

| # | Question | Yes | No | Details |
|---|----------|-----|-----|---------|
| 11.2.1 | Is only necessary data stored on-chain? | | | |
| 11.2.2 | Could any on-chain data be moved off-chain? | | | |
| 11.2.3 | Are data fields minimized (e.g., hashes vs. full data)? | | | |
| 11.2.4 | Is data aggregated or anonymized where possible? | | | |
| 11.2.5 | Are retention periods implemented? | | | |

---

## 12. DPIA Trigger Assessment

### 12.1 High-Risk Processing Indicators

| Indicator | Present? | Impact |
|-----------|----------|--------|
| Large-scale processing of personal data | [ ] Yes [ ] No | |
| Systematic monitoring of individuals | [ ] Yes [ ] No | |
| Processing of special category data | [ ] Yes [ ] No | |
| Automated decision-making with legal effects | [ ] Yes [ ] No | |
| Processing of data concerning vulnerable subjects | [ ] Yes [ ] No | |
| Innovative use of technology | [ ] Yes [ ] No | |
| Processing that prevents exercising rights | [ ] Yes [ ] No | |
| Cross-border data transfers | [ ] Yes [ ] No | |

### 12.2 DPIA Determination

| Question | Response |
|----------|----------|
| Does this contract trigger DPIA requirement? | [ ] Yes [ ] No |
| If yes, DPIA Reference Number | |
| DPIA Status | [ ] Not Started [ ] In Progress [ ] Complete |
| DPIA Approval Date | |

---

## 13. Recommendations and Mitigations

### 13.1 Critical Issues (Must Fix Before Deployment)

| # | Issue | Risk | Recommendation | Owner | Target Date |
|---|-------|------|----------------|-------|-------------|
| 1 | | Critical | | | |
| 2 | | Critical | | | |

### 13.2 High Priority Issues (Fix Within 30 Days)

| # | Issue | Risk | Recommendation | Owner | Target Date |
|---|-------|------|----------------|-------|-------------|
| 1 | | High | | | |
| 2 | | High | | | |

### 13.3 Medium Priority Issues (Fix Within 90 Days)

| # | Issue | Risk | Recommendation | Owner | Target Date |
|---|-------|------|----------------|-------|-------------|
| 1 | | Medium | | | |
| 2 | | Medium | | | |

### 13.4 Observations and Improvements

| # | Observation | Recommendation | Priority |
|---|-------------|----------------|----------|
| 1 | | | Low |
| 2 | | | Low |

---

## 14. Approval for Deployment

### 14.1 Pre-Deployment Checklist

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 14.1.1 | Privacy review completed | [ ] Complete [ ] Pending | |
| 14.1.2 | All critical issues resolved | [ ] Complete [ ] Pending [ ] N/A | |
| 14.1.3 | All high issues resolved or accepted | [ ] Complete [ ] Pending [ ] N/A | |
| 14.1.4 | Security audit completed | [ ] Complete [ ] Pending | |
| 14.1.5 | DPIA completed (if required) | [ ] Complete [ ] Pending [ ] N/A | |
| 14.1.6 | Legal review completed | [ ] Complete [ ] Pending | |
| 14.1.7 | Privacy notice updated (if needed) | [ ] Complete [ ] Pending [ ] N/A | |
| 14.1.8 | Consent mechanisms updated (if needed) | [ ] Complete [ ] Pending [ ] N/A | |
| 14.1.9 | Documentation updated | [ ] Complete [ ] Pending | |
| 14.1.10 | Monitoring/alerting configured | [ ] Complete [ ] Pending | |

### 14.2 Deployment Decision

| Decision | Recommendation |
|----------|----------------|
| [ ] **APPROVED** | Contract may proceed to deployment |
| [ ] **APPROVED WITH CONDITIONS** | Contract may deploy with noted conditions/timeline |
| [ ] **NOT APPROVED** | Contract must not deploy until issues resolved |

### 14.3 Conditions (if applicable)

| Condition | Required By | Owner |
|-----------|-------------|-------|
| | | |
| | | |

---

## 15. Signature Block

### 15.1 Review Completion

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Privacy Reviewer | | | |
| Technical Reviewer | | | |
| Security Reviewer | | | |

### 15.2 Approval Signatures

| Role | Name | Signature | Date | Decision |
|------|------|-----------|------|----------|
| Privacy Manager | | | | Approve / Reject |
| DPO | [DPO_NAME] | | | Approve / Reject |
| Engineering Lead | | | | Approve / Reject |
| Product Owner | | | | Approve / Reject |

### 15.3 Final Approval

| Approver | Name | Signature | Date |
|----------|------|-----------|------|
| Final Approval Authority | | | |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [EFFECTIVE_DATE] | [DPO_NAME] | Initial version |`,

  "Data Protection Committee Terms of Reference": `# Data Protection Committee Terms of Reference

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | TOR-DPC-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose and Scope

### 1.1 Purpose
This document establishes [ORGANIZATION_NAME]'s Data Protection Committee (DPC) Terms of Reference, defining its mandate, composition, responsibilities, and operating procedures in accordance with ISO 27701 and GDPR requirements.

### 1.2 Scope
The DPC has oversight of all privacy and data protection matters including:
- Strategic privacy direction and policy approval
- Privacy risk oversight and escalation management
- Regulatory compliance monitoring
- Data breach response governance
- Blockchain-specific privacy considerations including wallet-identity management

## 2. Committee Composition

### 2.1 Core Members
| Role | Responsibility | Voting |
|------|----------------|--------|
| Data Protection Officer (Chair) | Chair meetings, set agenda, report to Board | Yes |
| Chief Information Security Officer | Technical security oversight | Yes |
| Chief Technology Officer | Technology strategy and implementation | Yes |
| Legal Counsel | Legal and regulatory guidance | Yes |
| Chief Operating Officer | Operational implementation | Yes |
| Compliance Manager | Regulatory monitoring | Yes |

### 2.2 Quorum
A quorum of at least four (4) voting members, including the Chair or Deputy Chair, is required for decisions.

## 3. Meeting Cadence

| Meeting Type | Frequency | Duration | Purpose |
|--------------|-----------|----------|---------|
| Strategic Review | Quarterly | 2 hours | Policy review, risk assessment, compliance status |
| Operational | Monthly | 1 hour | Incident review, DSAR status, operational matters |
| Ad-Hoc Emergency | As required | As needed | Critical incidents, regulatory enforcement |

## 4. Responsibilities

### 4.1 Strategic Oversight
- Approve and review privacy policies and standards
- Set privacy risk appetite and tolerance levels
- Allocate resources for privacy program implementation

### 4.2 Risk Management
- Review and approve Privacy Impact Assessments (PIAs)
- Oversee privacy risk register and mitigation activities
- Approve exceptions to privacy policies

### 4.3 Blockchain-Specific Governance
- Approve wallet-identity linking policies
- Oversee crypto-shredding procedures and key destruction
- Review on-chain data minimization strategies

## 5. Decision-Making

- Decisions require simple majority of voting members present
- Chair has casting vote in case of tie

## 6. Documentation

- Agenda distributed 5 business days before meeting
- Minutes circulated within 5 business days after meeting
- Records retained for minimum 7 years

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Board Chair | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Privacy Maturity Assessment Framework": `# Privacy Maturity Assessment Framework

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | FRM-PMA-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose and Scope

### 1.1 Purpose
This framework establishes [ORGANIZATION_NAME]'s Privacy Maturity Assessment Model, aligned with ISO 27701:2019 and NIST Privacy Framework.

## 2. Five-Level Maturity Scale

| Level | Name | Description |
|-------|------|-------------|
| **1** | Initial | Ad-hoc, reactive processes; no formal program |
| **2** | Developing | Basic policies exist; inconsistent implementation |
| **3** | Defined | Documented processes; organization-wide standards |
| **4** | Managed | Measured and controlled; continuous monitoring |
| **5** | Optimized | Continuous improvement; industry-leading practices |

## 3. Assessment Domains

| Domain | ISO 27701 Reference | NIST Framework Function |
|--------|---------------------|------------------------|
| Governance | 5.2, 5.3 | Govern-P |
| Data Management | 6.x | Control-P |
| Individual Rights | 7.x | Communicate-P |
| Security Controls | 6.9, 6.10 | Protect-P |
| Third-Party Management | 6.12, 7.5 | Govern-P |
| Incident Response | 6.13 | Respond-P |
| Blockchain Privacy | Custom | Custom |

## 4. Domain Criteria Examples

### 4.1 Governance
- Level 1: No formal privacy governance
- Level 3: Formal DPO and Committee structure
- Level 5: Privacy as competitive advantage

### 4.2 Blockchain Privacy
- Level 1: No wallet-identity separation
- Level 3: Formal 3-tier data vault
- Level 5: Zero-knowledge proofs for identity

## 5. Assessment Schedule

| Assessment Type | Frequency | Conducted By |
|-----------------|-----------|--------------|
| Self-Assessment | Quarterly | Privacy Team |
| Internal Audit | Annually | Internal Audit |
| External Assessment | Bi-annually | Third-party |

## 6. Gap Analysis Template

| Domain | Current | Target | Gap | Priority |
|--------|---------|--------|-----|----------|
| Governance | | | | |
| Data Management | | | | |
| Individual Rights | | | | |
| Security Controls | | | | |
| Blockchain Privacy | | | | |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| CISO | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Access Request Escalation Procedure": `# Access Request Escalation Procedure

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-ARE-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This SOP establishes [ORGANIZATION_NAME]'s escalation paths for DSARs to ensure timely resolution within regulatory deadlines (30 days GDPR/CCPA).

## 2. Escalation Tiers

| Tier | Handler | Response Time | Authority |
|------|---------|---------------|-----------|
| **Tier 1** | Privacy Analyst | 0-5 days | Standard requests |
| **Tier 2** | Senior Privacy Analyst | 5-10 days | Complex requests |
| **Tier 3** | Privacy Manager | 10-15 days | High-risk requests |
| **Tier 4** | DPO | 15-25 days | Regulatory/Legal impact |
| **Tier 5** | DPC/Legal | 25-30 days | Board-level decisions |

## 3. Escalation Triggers

### Tier 2 Triggers
- Data spans multiple systems (>3 sources)
- Wallet address data included
- Historical data requests (>2 years)

### Tier 3 Triggers
- Erasure requests involving on-chain data
- Crypto-shredding required
- High-profile individuals

### Tier 4 Triggers
- Request denial under legal exception
- Regulatory authority involvement
- Smart contract audit requirements

## 4. Regulatory Deadlines

| Regulation | Standard | Extended |
|------------|----------|----------|
| GDPR | 30 days | 90 days |
| CCPA | 45 days | 90 days |
| LGPD | 15 days | N/A |
| PIPL | 15 days | 30 days |

## 5. Blockchain-Specific Escalation

### Wallet Data - Automatic Tier 2
### Crypto-Shredding - Automatic Tier 3

## 6. Metrics

| Metric | Target | Alert |
|--------|--------|-------|
| Average Resolution | <20 days | >25 days |
| On-Time Completion | >95% | <90% |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Privacy Exception Request Process": `# Privacy Exception Request Process

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-PER-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This procedure establishes [ORGANIZATION_NAME]'s process for requesting, reviewing, and documenting exceptions to privacy policies.

## 2. Exception Categories

| Category | Description | Approval | Max Duration |
|----------|-------------|----------|--------------|
| **A - Minor** | Low risk, temporary | Privacy Manager | 30 days |
| **B - Standard** | Moderate risk | DPO | 90 days |
| **C - Significant** | High risk | DPC | 180 days |
| **D - Critical** | Regulatory risk | DPC + Legal | 365 days |

## 3. Request Process

1. Complete Privacy Exception Request Form
2. Identify exception category
3. Document business justification
4. Propose compensating controls
5. Define exit strategy

## 4. Compensating Controls

| Category | Minimum Controls |
|----------|------------------|
| A | Enhanced logging, review at expiration |
| B | Additional access restrictions, weekly review |
| C | Real-time monitoring, bi-weekly review |
| D | Continuous monitoring, weekly reporting |

## 5. Blockchain-Specific Controls

| Exception Type | Required Controls |
|----------------|------------------|
| On-chain PII storage | Encryption, key escrow, shredding plan |
| Wallet linkage extension | Enhanced access logging |
| Crypto-shredding delay | Legal hold documentation |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Sub-processor Register Template": `# Sub-processor Register Template

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | REG-SPR-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This register documents all sub-processors engaged by [ORGANIZATION_NAME] per GDPR Article 28 requirements.

## 2. Change Notification Process

1. New sub-processor assessed
2. Register updated
3. Customer notification (30 days advance)
4. Objection period (14 days)
5. Sub-processor engaged if no valid objection

## 3. Register Format

### Infrastructure & Hosting
| Sub-processor | Location | Processing Activity | Data Types | DPA Status | Assessment Date |
|---------------|----------|---------------------|------------|------------|-----------------|
| | | | | [ ] Complete | |

### Analytics & Monitoring
| Sub-processor | Location | Processing Activity | Data Types | DPA Status | Assessment Date |
|---------------|----------|---------------------|------------|------------|-----------------|
| | | | | [ ] Complete | |

### Blockchain Infrastructure
| Sub-processor | Location | Processing Activity | Data Types | DPA Status | Assessment Date |
|---------------|----------|---------------------|------------|------------|-----------------|
| | | | | [ ] Complete | |

## 4. Assessment Requirements

- [ ] Privacy risk assessment completed
- [ ] Security questionnaire completed
- [ ] DPA/SCCs executed
- [ ] TIA completed (if international)
- [ ] DPO approval obtained

## 5. Ongoing Monitoring

| Activity | Frequency |
|----------|-----------|
| Security certification check | Annual |
| DPA renewal review | 30 days before expiry |
| Full re-assessment | Every 2 years |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Standard Contractual Clauses Addendum": `# Standard Contractual Clauses Addendum

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | AGR-SCC-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

This addendum incorporates EU SCCs (Decision 2021/914) into [ORGANIZATION_NAME]'s DPAs for international transfers.

## 2. Module Selection

| Module | Transfer Type | Exporter | Importer |
|--------|--------------|----------|----------|
| **Module 1** | C-to-C | Controller | Controller |
| **Module 2** | C-to-P | Controller | Processor |
| **Module 3** | P-to-P | Processor | Sub-processor |
| **Module 4** | P-to-C | Processor | Controller |

## 3. Parties (Annex I)

**Data Exporter**
| Field | Value |
|-------|-------|
| Name | [ORGANIZATION_NAME] |
| Contact | [DPO_NAME] |
| Email | [PRIVACY_EMAIL] |
| Role | [ ] Controller [ ] Processor |

**Data Importer**
| Field | Value |
|-------|-------|
| Name | [To be completed] |
| Role | [ ] Controller [ ] Processor |

## 4. Clause Options

**Clause 7 - Docking**: [ ] Included [ ] Not included
**Clause 9(a)**: [ ] Specific authorization [ ] General authorization
**Clause 17 - Governing Law**: ___________________
**Clause 18(b) - Courts**: ___________________

## 5. Security Measures (Annex II)

| Category | Measure |
|----------|---------|
| Access Control | |
| Encryption | |
| Availability | |
| Incident Response | |

## 6. Blockchain-Specific Measures

| Measure | Implementation |
|---------|----------------|
| Wallet-identity separation | |
| Crypto-shredding capability | |

## 7. UK Addendum

| UK Addendum Required | [ ] Yes [ ] No |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Data Flow Diagram Template": `# Data Flow Diagram Template

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | TMP-DFD-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

Standardized approach for creating DFDs to visualize personal data processing at [ORGANIZATION_NAME].

## 2. DFD Symbols

| Symbol | Name | Description |
|--------|------|-------------|
| Rectangle | External Entity | Data sources/destinations |
| Rounded Rectangle | Process | Operations transforming data |
| Open Rectangle | Data Store | Databases, files |
| Arrow | Data Flow | Data movement |
| Cloud | External System | Third-party services |
| Chain | Blockchain | On-chain storage |

## 3. Data Classification Colors

| Color | Classification |
|-------|---------------|
| Green | Public |
| Yellow | Internal |
| Orange | Confidential |
| Red | Secret |

## 4. Location Indicators

| Indicator | Location | Erasure |
|-----------|----------|---------|
| [OFF] | Off-chain | Standard |
| [ON] | On-chain | Crypto-shredding |
| [HYB] | Hybrid | Complex |
| [EXT] | External | Third-party |

## 5. Blockchain Patterns

### Identity-Transaction Separation
Identity Store [OFF] -> Reference Table [OFF/ENC] -> Blockchain [ON]
(Crypto-shredding breaks link)

### Zero-Knowledge Integration
Full Identity [OFF] -> ZK Proof Generator -> Verifier Contract [ON]
(Only proof on-chain)

## 6. Flow Inventory

| Flow ID | Source | Destination | Data | Classification | Location |
|---------|--------|-------------|------|----------------|----------|
| DF-001 | | | | | |

## 7. Privacy Annotations

| Annotation | Meaning |
|------------|---------|
| [!HIGH-VOL] | DPIA required |
| [!CROSS-BORDER] | TIA required |
| [!IMMUTABLE] | Crypto-shredding |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Privacy Architecture Documentation": `# Privacy Architecture Documentation

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | DOC-PAD-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

Defines [ORGANIZATION_NAME]'s technical privacy architecture aligned with ISO 27001 and NIST Privacy Framework.

## 2. Privacy-by-Design Principles

| Principle | Implementation |
|-----------|----------------|
| Proactive | Privacy in design phase |
| Default | Restrictive settings by default |
| Embedded | Integral to architecture |
| End-to-End | Lifecycle protection |

## 3. Three-Tier Vault Model

| Tier | Data Types | Encryption | Access |
|------|-----------|------------|--------|
| 3 - Secret | Private Keys, KYC, ID Links | AES-256 + HSM | MPC (M-of-N) |
| 2 - Confidential | Email, Wallets, Transactions | AES-256 | RBAC + MFA |
| 1 - Internal | Analytics, Logs | TLS | Role-based |

## 4. Key Management

### Hierarchy
- Root KEK (HSM Protected)
- DEK per Tier
- TKE for Crypto-Shredding

### Rotation Schedule
| Key Type | Period |
|----------|--------|
| KEK | 2 years |
| DEK (Tier 3) | 1 year |
| TLS Certs | 1 year |

## 5. Access Control

| Role | Tier 1 | Tier 2 | Tier 3 |
|------|--------|--------|--------|
| User | Own | Own | None |
| Privacy Team | Full | Full | Read w/approval |
| DPO | Full | Full | Full |

## 6. Blockchain Privacy

### Wallet-Identity Separation
- Off-chain: Identity Store (Tier 3)
- Link Table: Encrypted (Tier 3)
- On-chain: Public addresses only

### Smart Contract Controls
| Control | Description |
|---------|-------------|
| Event Minimization | Limit PII in events |
| Access Control | Role-based functions |
| Upgradability | Privacy fixes deployable |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| CISO | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "API Privacy Specification": `# API Privacy Specification

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SPC-API-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

Defines [ORGANIZATION_NAME]'s API privacy requirements for developers.

## 2. Privacy Principles

| Principle | Requirement |
|-----------|-------------|
| Data Minimization | Return only necessary fields |
| Purpose Limitation | Document use cases |
| Transparency | Clear documentation |
| Security | Encryption, auth |
| Accountability | Audit logging |

## 3. Rate Limits

| Data Type | Limit | Window |
|-----------|-------|--------|
| Public | 1000 req | Per minute |
| Own profile | 100 req | Per minute |
| Bulk export | 10 req | Per hour |
| Sensitive | 10 req | Per minute |

## 4. Data Minimization

### Field Selection
\`GET /api/users/{id}?fields=id,username,avatar\`

### Expansion (requires scope + purpose)
\`GET /api/users/{id}?expand=email,phone\`

## 5. OAuth2 Scopes

| Scope | Access |
|-------|--------|
| profile:read | Username, avatar |
| profile:read:email | Email |
| wallet:read | Own wallets |
| identity:read | KYC status |

## 6. Blockchain API

| Endpoint | Requirement |
|----------|-------------|
| GET /wallets | Own wallets only |
| DELETE /wallets/{addr} | Crypto-shredding workflow |

## 7. Required Headers

\`\`\`
X-Data-Classification: confidential
X-Purpose: user-initiated
Cache-Control: private, no-store
\`\`\`

## 8. Audit Logging

| Field | Required |
|-------|----------|
| timestamp | Yes |
| requestId | Yes |
| userId | Yes |
| endpoint | Yes |
| dataClassification | Yes |
| purpose | Yes |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Encryption Standards Reference": `# Encryption Standards Reference

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | REF-ENC-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

Establishes [ORGANIZATION_NAME]'s cryptographic standards aligned with NIST SP 800-57, FIPS 140-2/140-3.

## 2. Symmetric Encryption

| Algorithm | Key | Mode | Standard |
|-----------|-----|------|----------|
| AES-256 | 256-bit | GCM | FIPS 197 |
| ChaCha20-Poly1305 | 256-bit | AEAD | RFC 8439 |

**Prohibited**: DES, 3DES, RC4, Blowfish, AES-ECB

## 3. Asymmetric Encryption

| Algorithm | Key | Standard |
|-----------|-----|----------|
| RSA-OAEP | 4096-bit | FIPS 186-5 |
| ECDH | P-384 | SP 800-56A |

**Minimum RSA**: 2048-bit
**Minimum EC**: P-256

## 4. Hashing

| Algorithm | Output | Standard |
|-----------|--------|----------|
| SHA-3-256 | 256-bit | FIPS 202 |
| SHA-256 | 256-bit | FIPS 180-4 |

**Prohibited**: MD5, SHA-1

## 5. Password Hashing

| Algorithm | Parameters |
|-----------|------------|
| Argon2id | m=64MB, t=3, p=4 |
| bcrypt | cost=12 |
| PBKDF2-SHA256 | 310,000 iterations |

## 6. TLS Configuration

| Version | Status |
|---------|--------|
| TLS 1.3 | **Required** |
| TLS 1.2 | Allowed |
| TLS 1.1/1.0 | **Prohibited** |

### TLS 1.3 Suites
- TLS_AES_256_GCM_SHA384
- TLS_CHACHA20_POLY1305_SHA256

## 7. Key Rotation

| Key Type | Period |
|----------|--------|
| KEK | 2 years |
| DEK | 1 year |
| TLS Certs | 1 year |
| API Keys | 90 days |

## 8. Blockchain Cryptography

| Component | Algorithm |
|-----------|-----------|
| Private Key | secp256k1 |
| HD Wallet | BIP-32/39/44 |
| Signing | ECDSA/EdDSA |

## 9. Post-Quantum Readiness

| Phase | Timeline |
|-------|----------|
| Assessment | Now |
| Hybrid | 2024-2025 |
| Migration | 2025-2027 |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| CISO | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,

  "Evidence Collection Guide": `# Evidence Collection Guide

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | GDE-EVC-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Review Date | [REVIEW_DATE] |

## 1. Purpose

Provides [ORGANIZATION_NAME] with procedures for collecting audit evidence (SOC 2, ISO 27001/27701).

## 2. Evidence Categories

| Category | Description | Retention |
|----------|-------------|-----------|
| Governance | Policies, charters, minutes | 7 years |
| Operational | Procedures, logs | 5 years |
| Technical | Configs, scans | 3 years |
| Training | Completion records | 3 years |
| Incidents | Reports, remediation | 7 years |
| Vendor | Assessments, contracts | Duration + 3 years |

## 3. Governance Evidence Checklist

- [ ] Privacy Program Charter (signed)
- [ ] DPO appointment documentation
- [ ] Privacy Committee ToR
- [ ] Organizational chart
- [ ] Annual privacy reports
- [ ] Risk appetite statement

## 4. DSAR Evidence

| Type | Sample Size |
|------|-------------|
| Request logs | 100% |
| Response letters | 25 samples |
| Timeline tracking | All |
| Verification records | 25 samples |
| Escalations | All |

## 5. Technical Evidence

### Access Control
| Control | Frequency |
|---------|-----------|
| RBAC implementation | Quarterly |
| Access reviews | Semi-annual |
| Privileged access | Monthly |

### Encryption
| Control | Format |
|---------|--------|
| At-rest config | Screenshots |
| TLS config | SSL Labs scan |
| Key management | HSM logs |
| Crypto-shredding | Key destruction logs |

### Blockchain-Specific
| Control | Evidence |
|---------|----------|
| Wallet-identity separation | Architecture docs |
| On-chain data audit | Classification report |
| Smart contract reviews | Audit reports |

## 6. Audit Preparation (4 weeks before)

- [ ] Confirm scope
- [ ] Identify control owners
- [ ] Review prior findings
- [ ] Update evidence inventory
- [ ] Schedule availability
- [ ] Prepare repository

## 7. Repository Structure

| Folder | Contents |
|--------|----------|
| /01-Governance | Policies, charters |
| /02-Operations | Procedures, logs |
| /03-Technical | Configs, scans |
| /04-Training | Records |
| /05-Incidents | Reports |
| /06-Vendors | Assessments |
| /07-Blockchain | Reviews |
| /08-Samples | DSAR samples |

## 8. Retention Schedule

| Evidence | Retention |
|----------|-----------|
| Governance | 7 years |
| Audit packages | 7 years |
| DSAR records | 7 years |
| Incident records | 7 years |
| Training records | 3 years |
| Technical scans | 3 years |

---

**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,
};

// Function to substitute organization-specific values into templates
function substituteTemplateValues(
  template: string,
  orgName: string,
  companyType: string,
  regulations: string[],
  additionalValues: Record<string, string> = {},
): string {
  const today = new Date();
  const reviewDate = new Date(today);
  reviewDate.setFullYear(reviewDate.getFullYear() + 1);

  const defaultValues: Record<string, string> = {
    "[ORGANIZATION_NAME]": orgName,
    "[ORGANIZATION_NAME]'s": `${orgName}'s`,
    "[COMPANY_TYPE]": companyType,
    "[EFFECTIVE_DATE]": today.toISOString().split("T")[0],
    "[REVIEW_DATE]": reviewDate.toISOString().split("T")[0],
    "[DPO_NAME]": "[To be assigned - Data Protection Officer]",
    "[DPO_EMAIL]": "dpo@" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com",
    "[CEO_NAME]": "[To be assigned - Chief Executive Officer]",
    "[CISO_NAME]": "[To be assigned - Chief Information Security Officer]",
    "[PRIVACY_EMAIL]": "privacy@" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com",
    "[SECURITY_EMAIL]": "security@" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com",
    "[LEGAL_EMAIL]": "legal@" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com",
    "[EXEC_EMAIL]": "executive@" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com",
    "[DSAR_PORTAL_URL]":
      "https://" + orgName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com/privacy/requests",
    "[MAILING_ADDRESS]": "[Organization Address - To be completed]",
    "[PHONE_NUMBER]": "[Organization Phone - To be completed]",
    "[ADDITIONAL_REGULATIONS]":
      regulations.filter((r) => !["GDPR", "CCPA"].includes(r)).join(", ") || "None additional",
    "[FREQUENCY]": "quarterly",
    "[AUDIT_FREQUENCY]": "annually",
    "[RETENTION_PERIOD]": "7",
    "[CONSENT_REFRESH_PERIOD]": "24",
    "[AGE_OF_CONSENT]": "16",
    "[SUPERVISORY_AUTHORITY]": "[Lead Supervisory Authority - based on main EU establishment]",
    "[NOTIFICATION_PORTAL_URL]": "[Supervisory Authority Portal URL]",
    "[AD_PROVIDER]": "[Advertising Provider - if applicable]",
    "[OTHER_SERVICES]": "[Additional third-party services]",
    "[PURPOSES]": "[Service purposes]",
    "[PRIVACY_URLS]": "[Third-party privacy policy URLs]",
    ...additionalValues,
  };

  let result = template;
  for (const [placeholder, value] of Object.entries(defaultValues)) {
    result = result.split(placeholder).join(value);
  }

  return result;
}

export function getPrefilledPolicyContent(
  policyTitle: string,
  orgName: string,
  companyType: string,
  regulations: string[],
): string {
  const template = POLICY_CONTENT_TEMPLATES[policyTitle];

  if (template) {
    return substituteTemplateValues(template, orgName, companyType, regulations);
  }

  // Fall back to generic template for policies not yet fully templated
  return getGenericPolicyContent(policyTitle, orgName, companyType, regulations);
}

function getGenericPolicyContent(
  policyTitle: string,
  orgName: string,
  companyType: string,
  regulations: string[],
): string {
  const today = new Date().toISOString().split("T")[0];
  const reviewDate = new Date();
  reviewDate.setFullYear(reviewDate.getFullYear() + 1);

  return `# ${policyTitle}

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-AUTO-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | Data Protection Officer |
| Effective Date | ${today} |
| Review Date | ${reviewDate.toISOString().split("T")[0]} |

## 1. Purpose and Scope

### 1.1 Purpose
This policy establishes ${orgName}'s framework for ${policyTitle.toLowerCase()} in accordance with applicable privacy regulations and industry best practices.

### 1.2 Scope
This policy applies to:
- All personal data processed by ${orgName}
- All employees, contractors, and third parties with data access
- All systems and processes handling personal data
- Operations specific to ${companyType} activities

### 1.3 Regulatory Framework
This policy supports compliance with:
${regulations.map((r) => `- ${r}`).join("\n")}

## 2. Policy Statement

${orgName} is committed to maintaining the highest standards of privacy and data protection. This policy outlines requirements and procedures to ensure compliance with applicable regulations while supporting our ${companyType} operations.

### 2.1 Key Principles
- **Lawfulness**: All processing has a valid legal basis
- **Transparency**: Clear communication about data practices
- **Purpose Limitation**: Data used only for specified purposes
- **Data Minimization**: Collect only necessary data
- **Accuracy**: Keep data accurate and up to date
- **Storage Limitation**: Retain only as long as needed
- **Security**: Protect against unauthorized access

## 3. Roles and Responsibilities

### 3.1 Data Protection Officer (DPO)
- Overall responsibility for policy implementation
- Point of contact for supervisory authorities
- Oversight of compliance monitoring
- Advisory role on privacy matters

### 3.2 Department Heads
- Ensure team compliance with this policy
- Report privacy concerns to DPO
- Maintain awareness of department data processing

### 3.3 All Staff
- Adhere to policy requirements
- Complete required training
- Report incidents immediately

## 4. Procedures and Controls

### 4.1 Implementation Requirements
Specific procedures supporting this policy include:
1. Regular privacy training for all staff
2. Data processing activity documentation
3. Third-party vendor assessments
4. Regular compliance audits
5. Incident response procedures

### 4.2 Blockchain-Specific Considerations
For ${companyType} operations:
- On-chain data minimization
- Crypto-shredding capabilities for erasure requests
- Wallet-identity link protection
- Transaction metadata handling

## 5. Compliance and Monitoring

### 5.1 Audit and Review
- Annual policy review and update
- Periodic compliance assessments
- Incident trend analysis
- Regulatory change monitoring

### 5.2 Metrics
Key metrics tracked include:
- Data subject request volumes and resolution times
- Privacy incidents and breach statistics
- Training completion rates
- Audit findings and remediation status

## 6. Enforcement

Violations of this policy may result in:
- Disciplinary action up to and including termination
- Reporting to relevant authorities where required
- Civil or criminal liability where applicable

## 7. Related Documents

- Data Privacy Governance Policy
- Data Subject Rights Procedure
- Data Breach Notification Policy
- Vendor Risk Assessment Procedure

## 8. Review and Updates

This policy will be reviewed:
- Annually as a minimum
- Upon significant regulatory changes
- Following major business changes
- After significant privacy incidents

---
**Approval**

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DPO | [To be assigned] | __________ | ${today} |
| CEO | [To be assigned] | __________ | ${today} |

*This policy was automatically generated based on ${orgName}'s compliance requirements for ${regulations.join(", ")}. Review and customize placeholders marked with [ ] before finalizing.*`;
}

async function generatePolicies(profile: OrgProfile, manifest: GenerationManifest): Promise<any[]> {
  const regulations = (profile.regulations as string[]) || [];
  const companyType = profile.companyType || "blockchain company";
  const orgName = profile.name || "Organization";

  const policiesToCreate: Set<string> = new Set();
  const policyDetails: { title: string; type: string; reason: string }[] = [];

  // Always include Core/Baseline governance documents first
  const coreTemplates = POLICY_TEMPLATES["Core"] || [];
  for (const template of coreTemplates) {
    if (!policiesToCreate.has(template.title)) {
      policiesToCreate.add(template.title);
      policyDetails.push({
        title: template.title,
        type: template.type,
        reason: "Core governance document for privacy program maturity",
      });
    }
  }

  // Collect unique policies from all applicable regulations
  for (const reg of regulations) {
    const templates = POLICY_TEMPLATES[reg] || [];
    for (const template of templates) {
      if (!policiesToCreate.has(template.title)) {
        policiesToCreate.add(template.title);
        policyDetails.push({
          title: template.title,
          type: template.type,
          reason: `Required for ${reg} compliance`,
        });
      }
    }
  }

  // Create policies with pre-filled industry-standard templates
  const created: any[] = [];
  for (const policy of policyDetails) {
    try {
      // Use pre-filled templates with organization-specific substitutions
      const policyContent = getPrefilledPolicyContent(
        policy.title,
        orgName,
        companyType,
        regulations,
      );

      const newPolicy = await storage.createPolicy({
        title: policy.title,
        type: policy.type,
        content: policyContent,
        version: "1.0",
        status: "draft",
      });
      created.push(newPolicy);
      manifest.artifacts.push({
        type: "policy_document",
        id: newPolicy.id,
        title: policy.title,
        reason: policy.reason,
      });
    } catch (e) {
      // Policy might already exist, skip
    }
  }

  return created;
}

async function generateDataInventory(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<any[]> {
  const dataCategories = (profile.dataCategories as string[]) || [];
  const created: any[] = [];

  for (const category of dataCategories) {
    const template = DATA_INVENTORY_TEMPLATES[category];
    if (template) {
      try {
        const item = await storage.createDataInventoryItem({
          category: template.category || "Other",
          dataType: template.dataType || category,
          examples: template.examples || "",
          storageLocation: template.storageLocation || "off_chain",
          classification: template.classification || "internal",
          retentionPeriod: template.retentionPeriod || "To be determined",
          legalBasis: template.legalBasis || "To be determined",
          dataController: profile.name || "Organization",
          processingPurpose: template.processingPurpose || "To be determined",
        } as InsertDataInventoryItem);
        created.push(item);
        manifest.artifacts.push({
          type: "data_inventory",
          id: item.id,
          title: template.dataType || category,
          reason: `Processing ${category} data`,
        });
      } catch (e) {
        // Item might already exist
      }
    }
  }

  return created;
}

function getPIATemplateContent(
  activityType: string,
  orgName: string,
  crossBorder: boolean = false,
): Partial<InsertPrivacyImpactAssessment> {
  const activityDisplayName =
    DATA_INVENTORY_TEMPLATES[activityType]?.dataType || activityType.replace(/_/g, " ");
  const isBlockchainRelated = [
    "wallet_addresses",
    "transaction_hashes",
    "private_keys",
    "seed_phrases",
  ].includes(activityType);
  const isKycRelated = ["kyc_data", "biometric_data"].includes(activityType);

  const blockchainGuidance = isBlockchainRelated
    ? `
### Blockchain-Specific Considerations
- **On-Chain vs Off-Chain Separation**: Document which data elements are stored on-chain (immutable) vs off-chain (deletable)
- **Wallet-to-Identity Linkability**: Assess the risk of correlating wallet addresses to real-world identities through transaction patterns or third-party services
- **Immutability Impact**: Blockchain data cannot be modified or deleted; ensure no PII is written directly to the ledger
- **Smart Contract Data Emission**: Review smart contract events and logs for unintended PII exposure
- **Crypto-Shredding Readiness**: Confirm off-chain data is encrypted with keys that can be destroyed to achieve cryptographic erasure
`
    : "";

  const kycGuidance = isKycRelated
    ? `
### KYC/AML Compliance Considerations
- **Regulatory Retention Requirements**: Balance GDPR erasure rights with AML record-keeping obligations (typically 5-7 years)
- **Identity Document Handling**: Assess storage and transmission security for identity verification documents
- **Third-Party KYC Providers**: Document data sharing with identity verification vendors and their sub-processors
- **Biometric Template Storage**: If applicable, document biometric template generation, storage, and deletion procedures
`
    : "";

  return {
    projectDescription: `## 1. Purpose and Scope

This Privacy Impact Assessment evaluates the privacy implications of ${activityDisplayName} processing activities for ${orgName}.

### 1.1 Business Objective
[Describe the specific business objective this data processing supports. What problem does it solve? What value does it provide?]

### 1.2 Processing Overview
- **Data Controller**: ${orgName}
- **Processing Activity**: ${activityDisplayName}
- **Data Subjects**: [Identify categories: customers, employees, partners, etc.]
- **Geographic Scope**: ${crossBorder ? "International (cross-border transfers involved)" : "To be determined"}

### 1.3 Data Flow Overview
[Describe how personal data flows through this processing activity from collection to deletion]

1. **Collection Point**: [Where/how is data collected?]
2. **Processing Systems**: [Which systems process this data?]
3. **Storage Location**: [Where is data stored? On-chain vs off-chain?]
4. **Access Points**: [Who can access this data?]
5. **Retention & Deletion**: [How long is data kept and how is it deleted?]

## 2. Regulatory Context

This assessment is aligned with the following frameworks:

| Framework | Applicable Requirement |
|-----------|----------------------|
| GDPR Article 35 | Data Protection Impact Assessment |
| ISO 27701:2019 | Privacy Information Management System |
| NIST Privacy Framework | Identify, Govern, Control, Communicate, Protect |
| ISO 29100:2024 | Privacy Framework Principles |
${isBlockchainRelated ? "| MiCA Regulation | Crypto-Asset Service Provider Requirements |" : ""}
${isKycRelated ? "| FATF Guidelines | AML/CFT Compliance for Virtual Assets |" : ""}

## 3. Processing Lawful Basis

**Selected Lawful Basis**: [Select: Consent / Contract / Legal Obligation / Vital Interests / Public Task / Legitimate Interests]

**Justification**: [Provide detailed justification for the selected lawful basis]
${blockchainGuidance}${kycGuidance}
## 4. Third-Party Data Sharing

| Recipient | Purpose | Data Shared | Safeguards |
|-----------|---------|-------------|------------|
| [Vendor Name] | [Purpose] | [Data types] | [DPA/SCCs/etc.] |

## 5. Review and Approval

This assessment requires review by the Data Protection Officer before processing activities commence. Material changes to the processing require re-assessment.`,

    checkMinimizationNotes: `Data Minimization Assessment (ISO 27701:2019 Section 7.4.1):

- [ ] Only data strictly necessary for the stated purpose is collected
- [ ] No "nice to have" data fields are included
- [ ] Data collection forms have been reviewed to eliminate optional fields that create unnecessary risk
- [ ] For blockchain applications: Only hashes/references are stored on-chain, never raw PII
- [ ] Pseudonymization or anonymization has been applied where feasible

**Minimization Verification**: [Document how minimization was verified - e.g., field-by-field review, data mapping exercise]`,

    checkOnChainNotes: `On-Chain Data Assessment (Blockchain Privacy Check):

CRITICAL: No Personally Identifiable Information (PII) strings may be written to any public blockchain ledger. This includes:

- [ ] Names, email addresses, phone numbers
- [ ] Government IDs (SSN, passport numbers, national IDs)
- [ ] Physical addresses
- [ ] Biometric data or templates
- [ ] Any data that could identify an individual directly or through correlation

**Verification Method**: 
- Smart contract code review completed: [Date]
- Event/log emission audit completed: [Date]
- Transaction payload analysis completed: [Date]

**Approved On-Chain Data**: Only the following may be stored on-chain:
- Cryptographic hashes of off-chain data
- Wallet addresses (with documented linkability risk assessment)
- Transaction amounts (where required for protocol functionality)
- Timestamps and block references`,

    checkEncryptionNotes: `Encryption Standards Assessment (NIST SP 800-175B):

**At Rest Encryption**:
- [ ] AES-256-GCM for database encryption
- [ ] HSM-backed key management for production environments
- [ ] Encryption keys rotated according to schedule: [Specify rotation period]

**In Transit Encryption**:
- [ ] TLS 1.3 for all API communications
- [ ] mTLS for service-to-service communication (if applicable)
- [ ] Certificate pinning implemented for mobile applications

**Key Management**:
- [ ] Key hierarchy documented (KEK -> DEK structure)
- [ ] Key custodian roles assigned
- [ ] Key destruction procedure tested for crypto-shredding readiness

**Blockchain-Specific Encryption**: 
- [ ] Private keys stored in secure enclaves or HSMs
- [ ] Seed phrases never stored in plaintext
- [ ] Wallet encryption standards documented`,

    checkAccessControlNotes: `Access Control Assessment (ISO 27001 Annex A.9):

**Least Privilege Verification**:
- [ ] Role-based access control (RBAC) implemented
- [ ] No shared administrative accounts
- [ ] Service accounts have minimum required permissions
- [ ] Access reviewed quarterly

**Access Matrix**:
| Role | Read Access | Write Access | Admin Access |
|------|-------------|--------------|--------------|
| [Role 1] | [Yes/No] | [Yes/No] | [Yes/No] |

**Privileged Access Management**:
- [ ] Multi-factor authentication required for privileged access
- [ ] Just-in-time access for administrative functions
- [ ] Access logs retained for: [Specify period]

**Blockchain Wallet Access**:
- [ ] Multi-signature requirements documented
- [ ] Key ceremony procedures established
- [ ] Cold storage procedures verified`,

    checkDeletionNotes: `Data Deletion & Crypto-Shredding Assessment (GDPR Article 17 / ISO 27701 Section 7.4.7):

**Erasure Capability Verification**:
- [ ] Data subject access request (DSAR) workflow tested
- [ ] Deletion propagates to all systems within: [Specify SLA]
- [ ] Backup retention and deletion procedures documented

**Crypto-Shredding Implementation** (for blockchain-related data):
Since on-chain data is immutable, crypto-shredding is the primary erasure mechanism:

1. **Encryption Architecture**: All PII linked to wallet addresses is encrypted with user-specific keys
2. **Key Destruction**: Upon erasure request, the encryption key is securely destroyed
3. **Verification**: Encrypted data becomes cryptographically irrecoverable
4. **Certificate of Destruction**: Generated upon successful key destruction

**Procedure Verified**:
- [ ] Crypto-shredding tested in staging environment: [Date]
- [ ] Recovery attempt confirmed unsuccessful: [Date]
- [ ] Destruction certificate generation verified: [Date]

**Exceptions and Legal Holds**:
[Document any data that cannot be deleted due to legal or regulatory requirements]`,

    aiSystemDescription: `AI System Assessment Template (EU AI Act / NIST AI RMF):

**System Identification**:
- System Name: [Name of AI/ML system]
- Vendor/Developer: [Internal / External vendor name]
- Version: [Current version number]
- Deployment Date: [Date or "Not yet deployed"]

**Functional Description**:
[Describe what the AI system does, including input data, processing logic, and output decisions]

**Integration Points**:
- Data inputs: [List data sources feeding into the AI system]
- Decision outputs: [Describe how AI outputs affect data subjects]
- Human touchpoints: [Where human review occurs in the workflow]`,

    aiModelPurpose: `**Purpose Statement**:
[Clearly state the intended purpose of the AI model]

**Use Case Categories** (EU AI Act classification):
- [ ] Prohibited AI practice (Article 5) - If checked, processing must STOP
- [ ] High-risk AI system (Annex III) - Full conformity assessment required
- [ ] Limited risk AI system - Transparency obligations apply
- [ ] Minimal risk AI system - Standard governance applies

**Intended Users**:
[Who uses the AI system outputs? Internal staff, automated systems, end users?]

**NOT Intended For**:
[Explicitly document prohibited or out-of-scope uses]`,

    aiHumanOversight: `Human Oversight Measures (EU AI Act Article 14):

**Oversight Architecture**:
- [ ] Fully automated (no human review) - Requires additional safeguards
- [ ] Human-in-the-loop (human reviews all decisions)
- [ ] Human-on-the-loop (human monitors and can intervene)
- [ ] Human-in-command (human makes final decision)

**Intervention Capability**:
- Operator can override AI decision: [Yes/No]
- Process for escalating edge cases: [Describe escalation path]
- Rollback capability for AI-driven changes: [Describe]

**Training Requirements**:
- Staff training on AI oversight: [Completed/Pending]
- Training refresh frequency: [Specify]`,

    aiBiasMonitoring: `Bias Monitoring Framework (NIST AI RMF / ISO/IEC TR 24027):

**Protected Characteristics Monitored**:
- [ ] Race/Ethnicity
- [ ] Gender
- [ ] Age
- [ ] Disability status
- [ ] Geographic location
- [ ] Socioeconomic status
- [ ] Other: [Specify]

**Fairness Metrics**:
- Demographic parity: [Measured/Not applicable]
- Equalized odds: [Measured/Not applicable]
- Disparate impact ratio: [Current value]

**Monitoring Frequency**: [Real-time / Daily / Weekly / Monthly]

**Remediation Process**:
[Describe the process when bias is detected, including thresholds that trigger review]

**Historical Bias Incidents**:
| Date | Issue Detected | Root Cause | Remediation |
|------|----------------|------------|-------------|
| [Date] | [Description] | [Cause] | [Action taken] |`,

    necessityAnalysis: `Necessity Analysis (GDPR Article 35(7)(b) / ISO 29100):

**Guiding Questions**:

1. **Why is this processing necessary?**
[Explain why the processing cannot be achieved without collecting this personal data]

2. **Could the objective be achieved with less data?**
[Demonstrate that you have considered and rejected less privacy-invasive alternatives]

3. **Could the objective be achieved with anonymized/pseudonymized data?**
[Explain why full identifiability is required, or document pseudonymization measures]

4. **Is the processing proportionate to the objective?**
[Balance the benefit to the organization against the impact on data subjects]

**Alternative Analysis**:
| Alternative Considered | Reason Rejected |
|-----------------------|-----------------|
| [Alternative 1] | [Reason] |
| [Alternative 2] | [Reason] |

**Conclusion**: [Necessity confirmed / Further analysis required / Processing not justified]`,

    proportionalityAnalysis: `Proportionality Analysis (GDPR Recital 39 / ISO 27701 Section 6.1):

**Balancing Test**:

**Interests of the Controller/Organization**:
- Business interest: [Describe the legitimate business interest]
- Necessity for contract: [If applicable, describe contractual requirement]
- Legal obligation: [If applicable, cite specific legal requirement]

**Interests/Rights of Data Subjects**:
- Reasonable expectations: [What would data subjects reasonably expect?]
- Potential impact: [Describe potential negative effects on data subjects]
- Vulnerability factors: [Are any data subjects children or otherwise vulnerable?]

**Safeguards Applied to Ensure Proportionality**:
- [ ] Data minimization implemented
- [ ] Purpose limitation enforced
- [ ] Retention periods defined
- [ ] Access controls implemented
- [ ] Transparency provided
- [ ] Opt-out mechanisms available

**Proportionality Conclusion**:
[Based on the above analysis, confirm that processing is proportionate or document required adjustments]`,

    riskIdentification: [
      {
        risk: "Unauthorized access to personal data",
        impact: "High",
        mitigation:
          "Implement role-based access control (RBAC), multi-factor authentication, and access logging per ISO 27001 Annex A.9",
      },
      {
        risk: isBlockchainRelated
          ? "Wallet-to-identity correlation attack"
          : "Personal data breach through external attack",
        impact: "High",
        mitigation: isBlockchainRelated
          ? "Implement address rotation, privacy-preserving transaction techniques, and minimize on-chain linkable data"
          : "Deploy defense-in-depth security controls, encryption at rest and in transit, and intrusion detection systems",
      },
      {
        risk: isBlockchainRelated
          ? "Immutable PII exposure on blockchain"
          : "Excessive data retention beyond necessity",
        impact: isBlockchainRelated ? "Critical" : "Medium",
        mitigation: isBlockchainRelated
          ? "Pre-deployment smart contract audit, event emission review, and mandatory crypto-shredding architecture for off-chain data"
          : "Implement automated retention policies with data lifecycle management and scheduled deletion jobs",
      },
      {
        risk: "Third-party vendor data exposure",
        impact: "Medium",
        mitigation:
          "Conduct vendor privacy assessments, require DPAs with sub-processor clauses, and implement data processing audit rights",
      },
      {
        risk: crossBorder
          ? "Cross-border transfer compliance failure"
          : "Inadequate consent management",
        impact: "Medium",
        mitigation: crossBorder
          ? "Implement Standard Contractual Clauses (SCCs), Transfer Impact Assessments, and data localization where required"
          : "Deploy granular consent management system with version control and withdrawal mechanisms",
      },
      {
        risk: "DSAR fulfillment failure",
        impact: "Medium",
        mitigation:
          "Implement automated DSAR workflow with 30-day SLA tracking, data mapping for complete response, and verification procedures",
      },
    ],

    dataLifecycleMapping: [
      {
        dataElement: activityDisplayName,
        type: DATA_INVENTORY_TEMPLATES[activityType]?.classification || "confidential",
        source: `${orgName} - Direct collection`,
        storageLocation: DATA_INVENTORY_TEMPLATES[activityType]?.storageLocation || "off_chain",
        retentionPeriod:
          DATA_INVENTORY_TEMPLATES[activityType]?.retentionPeriod ||
          "To be determined per regulatory requirements",
      },
      ...(isBlockchainRelated
        ? [
            {
              dataElement: "Transaction References",
              type: "internal",
              source: "Blockchain Protocol",
              storageLocation: "on_chain",
              retentionPeriod: "Immutable - on-chain data cannot be deleted",
            },
          ]
        : []),
      ...(isKycRelated
        ? [
            {
              dataElement: "Identity Verification Records",
              type: "confidential",
              source: "KYC Provider / Direct Upload",
              storageLocation: "off_chain",
              retentionPeriod: "5-7 years per AML regulations, then crypto-shredded",
            },
          ]
        : []),
    ],
  };
}

async function generatePIAs(profile: OrgProfile, manifest: GenerationManifest): Promise<any[]> {
  const dataCategories = (profile.dataCategories as string[]) || [];
  const piiVolume = profile.piiVolume || "minimal";
  const crossBorder = profile.crossBorderTransfers || false;
  const orgName = profile.name || "Organization";
  const created: any[] = [];

  const highRiskCategories = ["kyc_data", "biometric_data", "private_keys", "seed_phrases"];
  const needsPia = dataCategories.filter((c) => highRiskCategories.includes(c));

  if (piiVolume === "high" || piiVolume === "critical" || crossBorder) {
    needsPia.push("general_processing");
  }

  const uniquePias = Array.from(new Set(needsPia));
  let piaCounter = 1;

  for (const activity of uniquePias) {
    const title =
      activity === "general_processing"
        ? "General Data Processing Assessment"
        : `${DATA_INVENTORY_TEMPLATES[activity]?.dataType || activity} Processing Assessment`;

    const year = new Date().getFullYear();
    const assessmentNumber = `PIA-${year}-${String(piaCounter).padStart(3, "0")}`;

    const templateContent = getPIATemplateContent(activity, orgName, crossBorder);

    try {
      const pia = await storage.createPrivacyImpactAssessment({
        assessmentNumber,
        projectName: title,
        productLead: "To be assigned",
        engineeringLead: "To be assigned",
        privacyPosture: "draft",
        ...templateContent,
      });
      created.push(pia);
      manifest.artifacts.push({
        type: "pia",
        id: pia.id,
        title,
        reason: `High-risk processing of ${activity}`,
      });
      piaCounter++;
    } catch (e) {
      piaCounter++;
    }
  }

  return created;
}

async function spawnPlaybooks(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<string[]> {
  const companyType = profile.companyType || "other";
  const regulations = (profile.regulations as string[]) || [];

  // Merge recommendations from company type AND regulations (intelligent automation)
  const companyPlaybooks = PLAYBOOK_MAPPING[companyType] || ["consent-gate"];
  const regulationPlaybooks: string[] = [];

  for (const reg of regulations) {
    const regBooks = REGULATION_PLAYBOOK_MAPPING[reg] || [];
    regulationPlaybooks.push(...regBooks);
  }

  // Deduplicate and merge - company type first, then regulation-based
  const allPlaybooks = Array.from(new Set([...companyPlaybooks, ...regulationPlaybooks]));
  const spawned: string[] = [];

  for (const playbookType of allPlaybooks) {
    try {
      let scenario;
      let reason = `Recommended for ${companyType} organizations`;

      // Determine reason based on source
      const fromRegulation = regulations.find((r) =>
        REGULATION_PLAYBOOK_MAPPING[r]?.includes(playbookType),
      );
      if (fromRegulation && !companyPlaybooks.includes(playbookType)) {
        reason = `Required for ${fromRegulation} compliance`;
      }

      switch (playbookType) {
        case "chainlinkage":
          scenario = await storage.seedChainLinkageScenario();
          break;
        case "consent-gate":
          scenario = await storage.seedConsentGateScenario();
          break;
        case "breach-response":
          scenario = await storage.seedBreachResponseScenario();
          break;
        case "dsar-automation":
          scenario = await storage.seedDSARAutomationScenario();
          break;
        case "privacy-analytics":
          scenario = await storage.seedPrivacyAnalyticsScenario();
          break;
        case "smart-contract-privacy":
          scenario = await storage.seedSmartContractPrivacyScenario();
          break;
        case "ma-due-diligence":
          scenario = await storage.seedMADueDiligenceScenario();
          break;
        case "employee-privacy":
          scenario = await storage.seedEmployeePrivacyScenario();
          break;
        case "defi-compliance":
          scenario = await storage.seedDeFiComplianceScenario();
          break;
        case "post-quantum":
          scenario = await storage.seedPostQuantumScenario();
          break;
        case "agentic-ai":
          scenario = await storage.seedAgenticAIScenario();
          break;
        case "tradfi-onramp":
          scenario = await storage.seedTradFiOnRampScenario();
          break;
        case "zkp-kyc":
          scenario = await storage.seedZKPKYCScenario();
          break;
        default:
          continue;
      }
      if (scenario) {
        spawned.push(playbookType);
        manifest.artifacts.push({
          type: "playbook",
          id: scenario.id,
          title: scenario.name,
          reason,
        });
      }
    } catch (e) {
      // Playbook might already exist
    }
  }

  return spawned;
}

async function generatePrivacyControls(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<number> {
  const regulations = (profile.regulations as string[]) || [];

  // Check if privacy controls exist, they are seeded via API route
  try {
    const existing = await storage.getPrivacyControls();
    if (existing.length === 0) {
      // Controls will be seeded via the /api/privacy-controls/seed endpoint
      manifest.artifacts.push({
        type: "privacy_controls",
        id: "pcm",
        title: "Privacy Control Matrix (seed required)",
        reason: `Required for ${regulations.join(", ")} compliance - use seed button`,
      });
    } else {
      manifest.artifacts.push({
        type: "privacy_controls",
        id: "pcm",
        title: "Privacy Control Matrix",
        reason: `${existing.length} controls available for ${regulations.join(", ")} compliance`,
      });
    }
    return existing.length;
  } catch (e) {
    return 0;
  }
}

async function generateTraining(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<number> {
  try {
    const existing = await storage.getTrainingModules();
    if (existing.length === 0) {
      manifest.artifacts.push({
        type: "training",
        id: "modules",
        title: "Privacy Training Modules (seed required)",
        reason: "Required for all blockchain privacy programs - use seed button",
      });
    } else {
      manifest.artifacts.push({
        type: "training",
        id: "modules",
        title: "Privacy Training Modules",
        reason: `${existing.length} modules available for team training`,
      });
    }
    return existing.length;
  } catch (e) {
    return 0;
  }
}

async function generateLifecycleTasks(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<any[]> {
  const priorityAreas = (profile.priorityAreas as string[]) || [];
  const tasks: InsertLifecycleTask[] = [];

  // Create tasks based on priority areas
  const taskTemplates: Record<string, InsertLifecycleTask> = {
    dsar_management: {
      orgProfileId: profile.id,
      title: "Set up DSAR processing workflow",
      description: "Configure the DSAR portal and define processing procedures",
      taskType: "dsar",
      lifecycleStage: "implementation",
      sourceModule: "program_generator",
      priority: "high",
      status: "not_started",
      automatedTask: true,
    },
    incident_response: {
      orgProfileId: profile.id,
      title: "Define incident response procedures",
      description: "Create and test incident response playbook",
      taskType: "incident",
      lifecycleStage: "implementation",
      sourceModule: "program_generator",
      priority: "critical",
      status: "not_started",
      automatedTask: true,
    },
    consent_management: {
      orgProfileId: profile.id,
      title: "Implement consent management",
      description: "Set up consent collection and tracking mechanisms",
      taskType: "policy",
      lifecycleStage: "implementation",
      sourceModule: "program_generator",
      priority: "high",
      status: "not_started",
      automatedTask: true,
    },
    data_inventory: {
      orgProfileId: profile.id,
      title: "Complete data inventory review",
      description: "Review and validate auto-generated data inventory items",
      taskType: "assessment",
      lifecycleStage: "assessment",
      sourceModule: "program_generator",
      priority: "high",
      status: "not_started",
      automatedTask: true,
    },
    policy_library: {
      orgProfileId: profile.id,
      title: "Customize policy documents",
      description: "Review and customize auto-generated policies for your organization",
      taskType: "policy",
      lifecycleStage: "assessment",
      sourceModule: "program_generator",
      priority: "medium",
      status: "not_started",
      automatedTask: true,
    },
    training: {
      orgProfileId: profile.id,
      title: "Assign training to team members",
      description: "Configure training assignments for all roles",
      taskType: "training",
      lifecycleStage: "implementation",
      sourceModule: "program_generator",
      priority: "medium",
      status: "not_started",
      automatedTask: true,
    },
    key_management: {
      orgProfileId: profile.id,
      title: "Set up crypto-shredding procedures",
      description: "Configure encryption key lifecycle and deletion workflows",
      taskType: "custom",
      lifecycleStage: "implementation",
      sourceModule: "program_generator",
      priority: "high",
      status: "not_started",
      automatedTask: true,
    },
    vendor_management: {
      orgProfileId: profile.id,
      title: "Conduct vendor privacy assessments",
      description: "Assess third-party vendors for privacy compliance",
      taskType: "vendor",
      lifecycleStage: "assessment",
      sourceModule: "program_generator",
      priority: "medium",
      status: "not_started",
      automatedTask: true,
    },
  };

  // Always create PIA review task
  tasks.push({
    orgProfileId: profile.id,
    title: "Complete Privacy Impact Assessments",
    description: "Review and complete auto-generated PIAs",
    taskType: "assessment",
    lifecycleStage: "assessment",
    sourceModule: "program_generator",
    priority: "critical",
    status: "not_started",
    automatedTask: true,
  });

  // Add tasks for selected priority areas
  for (const area of priorityAreas) {
    const template = taskTemplates[area];
    if (template) {
      tasks.push(template);
    }
  }

  // Create tasks in database
  const created: any[] = [];
  for (const task of tasks) {
    try {
      const newTask = await storage.createLifecycleTask(task);
      created.push(newTask);
      manifest.artifacts.push({
        type: "task",
        id: newTask.id,
        title: task.title,
        reason: "Priority area from onboarding",
      });
    } catch (e) {
      // Skip if fails
    }
  }

  return created;
}

// ============================================
// NEW PRIVACY PROGRAM GAP GENERATORS
// ============================================

// RoPA Templates - Records of Processing Activities based on data categories
const ROPA_TEMPLATES: Record<
  string,
  {
    processingActivityName: string;
    department: string;
    categoriesOfDataSubjects: string[];
    categoriesOfPersonalData: string[];
    processingPurposes: string[];
    legalBasis: string;
    retentionPeriod: string;
    technicalMeasures: string[];
    organizationalMeasures: string[];
  }
> = {
  wallet_addresses: {
    processingActivityName: "Wallet Address Processing",
    department: "Platform Operations",
    categoriesOfDataSubjects: ["users", "traders", "liquidity_providers"],
    categoriesOfPersonalData: ["wallet_addresses", "transaction_history"],
    processingPurposes: ["transaction_processing", "account_management", "compliance_monitoring"],
    legalBasis: "contract",
    retentionPeriod: "Duration of user relationship + 7 years",
    technicalMeasures: ["encryption_at_rest", "access_control", "pseudonymization"],
    organizationalMeasures: ["access_logging", "staff_training", "dpo_oversight"],
  },
  kyc_data: {
    processingActivityName: "KYC/Identity Verification",
    department: "Compliance",
    categoriesOfDataSubjects: ["verified_users", "applicants"],
    categoriesOfPersonalData: ["name", "address", "id_documents", "date_of_birth", "nationality"],
    processingPurposes: ["identity_verification", "aml_compliance", "regulatory_reporting"],
    legalBasis: "legal_obligation",
    retentionPeriod: "5-7 years after account closure (per AML requirements)",
    technicalMeasures: [
      "encryption_at_rest",
      "encryption_in_transit",
      "secure_vault",
      "access_control",
    ],
    organizationalMeasures: ["need_to_know_access", "background_checks", "compliance_training"],
  },
  biometric_data: {
    processingActivityName: "Biometric Authentication Processing",
    department: "Security",
    categoriesOfDataSubjects: ["authenticated_users"],
    categoriesOfPersonalData: ["facial_recognition_data", "fingerprint_hashes", "liveness_data"],
    processingPurposes: ["authentication", "fraud_prevention", "account_security"],
    legalBasis: "consent",
    retentionPeriod: "Until consent withdrawn or account closure",
    technicalMeasures: ["encryption", "on_device_processing", "secure_enclave", "no_cloud_storage"],
    organizationalMeasures: ["explicit_consent", "dpia_conducted", "limited_access"],
  },
  transaction_data: {
    processingActivityName: "Transaction Processing and Analytics",
    department: "Platform Operations",
    categoriesOfDataSubjects: ["users", "traders"],
    categoriesOfPersonalData: ["transaction_amounts", "timestamps", "counterparty_addresses"],
    processingPurposes: ["transaction_execution", "analytics", "compliance_monitoring"],
    legalBasis: "contract",
    retentionPeriod: "7 years (regulatory requirement)",
    technicalMeasures: ["immutable_ledger", "encryption", "access_control"],
    organizationalMeasures: ["audit_trails", "segregation_of_duties"],
  },
  email_addresses: {
    processingActivityName: "User Communications",
    department: "Marketing & Support",
    categoriesOfDataSubjects: ["registered_users", "newsletter_subscribers"],
    categoriesOfPersonalData: ["email_addresses", "communication_preferences"],
    processingPurposes: ["account_notifications", "marketing", "customer_support"],
    legalBasis: "consent",
    retentionPeriod: "Until consent withdrawn",
    technicalMeasures: ["encryption", "secure_email_gateway"],
    organizationalMeasures: ["consent_management", "unsubscribe_mechanism"],
  },
};

async function generateRopaRecords(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<any[]> {
  const dataCategories = (profile.dataCategories as string[]) || [];
  const created: any[] = [];

  for (const category of dataCategories) {
    const template = ROPA_TEMPLATES[category];
    if (template) {
      try {
        const record = await storage.createRopaRecord({
          processingActivityName: template.processingActivityName,
          description: `Processing of ${category} for ${profile.name || "Organization"}`,
          department: template.department,
          role: "controller",
          controllerName: profile.name || "Organization",
          dpoContact: "dpo@organization.com",
          categoriesOfDataSubjects: template.categoriesOfDataSubjects,
          categoriesOfPersonalData: template.categoriesOfPersonalData,
          processingPurposes: template.processingPurposes,
          legalBasis: template.legalBasis,
          retentionPeriod: template.retentionPeriod,
          technicalMeasures: template.technicalMeasures,
          organizationalMeasures: template.organizationalMeasures,
          status: "active",
          riskLevel: category === "biometric_data" || category === "kyc_data" ? "high" : "medium",
          dpiaRequired: category === "biometric_data" || category === "kyc_data",
        });
        created.push(record);
        manifest.artifacts.push({
          type: "ropa",
          id: record.id,
          title: template.processingActivityName,
          reason: `Processing ${category} data`,
        });
      } catch (e) {
        // Skip if fails
      }
    }
  }

  return created;
}

// Standard Cookie Categories for consent management
const COOKIE_CATEGORY_TEMPLATES = [
  {
    name: "necessary",
    description:
      "Essential cookies required for the website to function. These cannot be disabled.",
    isRequired: true,
    defaultEnabled: true,
    cookies: ["session_id", "csrf_token", "auth_token", "cookie_consent"],
  },
  {
    name: "functional",
    description:
      "Cookies that enable enhanced functionality and personalization, such as language preferences.",
    isRequired: false,
    defaultEnabled: false,
    cookies: ["language_preference", "theme_preference", "timezone"],
  },
  {
    name: "analytics",
    description: "Cookies that help us understand how visitors interact with our website.",
    isRequired: false,
    defaultEnabled: false,
    cookies: ["_ga", "_gid", "_gat", "analytics_session"],
  },
  {
    name: "marketing",
    description:
      "Cookies used to deliver relevant advertisements and track ad campaign performance.",
    isRequired: false,
    defaultEnabled: false,
    cookies: ["_fbp", "ads_tracking", "remarketing_tag"],
  },
];

async function generateCookieCategories(manifest: GenerationManifest): Promise<any[]> {
  const created: any[] = [];

  for (const template of COOKIE_CATEGORY_TEMPLATES) {
    try {
      const category = await storage.createCookieCategory({
        name: template.name,
        description: template.description,
        isRequired: template.isRequired,
        defaultEnabled: template.defaultEnabled,
        cookies: template.cookies,
      });
      created.push(category);
      manifest.artifacts.push({
        type: "cookie_category",
        id: category.id,
        title: template.name,
        reason: "Standard consent management",
      });
    } catch (e) {
      // Skip if fails
    }
  }

  return created;
}

// Vendor Templates based on company type
const VENDOR_TEMPLATES: Record<
  string,
  {
    name: string;
    description: string;
    vendorType: string;
    headquartersCountry: string;
    dataTypesProcessed: string[];
    processingPurposes: string[];
    certifications: string[];
  }[]
> = {
  defi_protocol: [
    {
      name: "Chain Analytics Provider",
      description: "Blockchain analytics and compliance monitoring service",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["wallet_addresses", "transaction_data"],
      processingPurposes: ["compliance_monitoring", "risk_assessment"],
      certifications: ["SOC 2 Type II"],
    },
    {
      name: "Oracle Service Provider",
      description: "Price feeds and external data for smart contracts",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["transaction_data"],
      processingPurposes: ["price_feeds", "data_verification"],
      certifications: [],
    },
  ],
  nft_marketplace: [
    {
      name: "IPFS/Storage Provider",
      description: "Decentralized storage for NFT metadata and assets",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["digital_assets", "metadata"],
      processingPurposes: ["content_storage", "content_delivery"],
      certifications: [],
    },
    {
      name: "Payment Processor",
      description: "Fiat on/off-ramp payment processing",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["payment_data", "kyc_data"],
      processingPurposes: ["payment_processing", "fraud_prevention"],
      certifications: ["PCI DSS", "SOC 2 Type II"],
    },
  ],
  custody_provider: [
    {
      name: "HSM Provider",
      description: "Hardware security module infrastructure",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["cryptographic_keys"],
      processingPurposes: ["key_management", "signing_operations"],
      certifications: ["FIPS 140-2", "SOC 2 Type II"],
    },
    {
      name: "Insurance Provider",
      description: "Digital asset insurance coverage",
      vendorType: "controller",
      headquartersCountry: "UK",
      dataTypesProcessed: ["asset_data", "policy_data"],
      processingPurposes: ["insurance_coverage", "claims_processing"],
      certifications: ["ISO 27001"],
    },
  ],
  exchange: [
    {
      name: "KYC/AML Provider",
      description: "Identity verification and compliance screening",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["kyc_data", "biometric_data", "id_documents"],
      processingPurposes: ["identity_verification", "aml_screening", "sanctions_checking"],
      certifications: ["SOC 2 Type II", "ISO 27001"],
    },
    {
      name: "Trading Engine Provider",
      description: "Matching engine and order book infrastructure",
      vendorType: "processor",
      headquartersCountry: "US",
      dataTypesProcessed: ["transaction_data", "order_data"],
      processingPurposes: ["trade_execution", "market_making"],
      certifications: ["SOC 2 Type II"],
    },
  ],
};

async function generateVendorTemplates(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<any[]> {
  const companyType = profile.companyType || "other";
  const templates = VENDOR_TEMPLATES[companyType] || [];
  const created: any[] = [];

  for (const template of templates) {
    try {
      const vendor = await storage.createVendor({
        name: template.name,
        description: template.description,
        vendorType: template.vendorType,
        headquartersCountry: template.headquartersCountry,
        dataTypesProcessed: template.dataTypesProcessed,
        processingPurposes: template.processingPurposes,
        certifications: template.certifications,
        riskLevel: "medium",
        status: "pending_review",
      });
      created.push(vendor);
      manifest.artifacts.push({
        type: "vendor",
        id: vendor.id,
        title: template.name,
        reason: `Typical vendor for ${companyType}`,
      });
    } catch (e) {
      // Skip if fails
    }
  }

  return created;
}

// Privacy Risk Templates based on data categories and regulations
const PRIVACY_RISK_TEMPLATES: Record<
  string,
  {
    title: string;
    description: string;
    category:
      | "data_breach"
      | "non_compliance"
      | "consent_failure"
      | "vendor_risk"
      | "cross_border_transfer"
      | "unauthorized_access"
      | "transparency_failure"
      | "rights_violation"
      | "data_quality"
      | "retention_violation";
    likelihoodScore: number;
    impactScore: number;
    mitigationPlan: string;
    mitigationControls: string[];
  }
> = {
  wallet_addresses: {
    title: "Wallet-Identity Linkage Risk",
    description:
      "Risk of unintended correlation between wallet addresses and personal identity, violating privacy expectations",
    category: "transparency_failure",
    likelihoodScore: 3,
    impactScore: 4,
    mitigationPlan:
      "Implement Crypto-Shredder to break wallet-identity links when erasure is requested",
    mitigationControls: ["PC-02", "PC-03"],
  },
  kyc_data: {
    title: "KYC Data Breach Risk",
    description:
      "High-value target for attackers due to concentration of identity documents and PII",
    category: "data_breach",
    likelihoodScore: 3,
    impactScore: 5,
    mitigationPlan:
      "Implement tiered data vault with encryption at rest, strict access controls, and continuous monitoring",
    mitigationControls: ["PC-03", "PC-05", "CIS-3.6"],
  },
  biometric_data: {
    title: "Biometric Data Immutability Risk",
    description: "Unlike passwords, biometric data cannot be changed if compromised",
    category: "data_breach",
    likelihoodScore: 2,
    impactScore: 5,
    mitigationPlan:
      "Process biometrics on-device only, store only hashes, implement liveness detection",
    mitigationControls: ["PC-03", "PC-05"],
  },
  transaction_data: {
    title: "On-Chain Data Immutability Risk",
    description:
      "Transaction data on public blockchains cannot be deleted, creating GDPR erasure challenges",
    category: "rights_violation",
    likelihoodScore: 4,
    impactScore: 3,
    mitigationPlan:
      "Minimize on-chain PII, use off-chain storage with on-chain hashes, implement Crypto-Shredder",
    mitigationControls: ["PC-02", "PC-04"],
  },
  cross_border_general: {
    title: "Cross-Border Transfer Compliance Risk",
    description: "Data transfers to third countries may lack adequate legal basis after Schrems II",
    category: "cross_border_transfer",
    likelihoodScore: 3,
    impactScore: 4,
    mitigationPlan:
      "Conduct Transfer Impact Assessments, implement supplementary measures, use EU-based processors where possible",
    mitigationControls: ["PC-01", "PC-06"],
  },
};

async function generatePrivacyRisks(
  profile: OrgProfile,
  manifest: GenerationManifest,
): Promise<any[]> {
  const dataCategories = (profile.dataCategories as string[]) || [];
  const crossBorder = profile.crossBorderTransfers || false;
  const created: any[] = [];
  let riskCounter = 1;

  for (const category of dataCategories) {
    const template = PRIVACY_RISK_TEMPLATES[category];
    if (template) {
      try {
        const risk = await storage.createPrivacyRisk({
          riskId: `PR-${String(riskCounter).padStart(3, "0")}`,
          title: template.title,
          description: template.description,
          category: template.category,
          sourceType: "program_generator",
          affectedDataTypes: [category],
          likelihoodScore: template.likelihoodScore,
          impactScore: template.impactScore,
          inherentRiskScore: template.likelihoodScore * template.impactScore,
          inherentRiskLevel:
            template.likelihoodScore * template.impactScore >= 15
              ? "critical"
              : template.likelihoodScore * template.impactScore >= 10
                ? "high"
                : template.likelihoodScore * template.impactScore >= 5
                  ? "medium"
                  : "low",
          treatmentStrategy: "mitigate",
          mitigationPlan: template.mitigationPlan,
          mitigationControls: template.mitigationControls,
          status: "identified",
          linkedControlIds: template.mitigationControls,
        });
        created.push(risk);
        manifest.artifacts.push({
          type: "privacy_risk",
          id: risk.id,
          title: template.title,
          reason: `Risk from processing ${category}`,
        });
        riskCounter++;
      } catch (e) {
        // Skip if fails (e.g., duplicate riskId)
        riskCounter++;
      }
    }
  }

  // Add cross-border risk if applicable
  if (crossBorder) {
    const cbTemplate = PRIVACY_RISK_TEMPLATES.cross_border_general;
    try {
      const risk = await storage.createPrivacyRisk({
        riskId: `PR-${String(riskCounter).padStart(3, "0")}`,
        title: cbTemplate.title,
        description: cbTemplate.description,
        category: cbTemplate.category,
        sourceType: "program_generator",
        affectedDataTypes: dataCategories,
        likelihoodScore: cbTemplate.likelihoodScore,
        impactScore: cbTemplate.impactScore,
        inherentRiskScore: cbTemplate.likelihoodScore * cbTemplate.impactScore,
        inherentRiskLevel: "high",
        treatmentStrategy: "mitigate",
        mitigationPlan: cbTemplate.mitigationPlan,
        mitigationControls: cbTemplate.mitigationControls,
        status: "identified",
        linkedControlIds: cbTemplate.mitigationControls,
      });
      created.push(risk);
      manifest.artifacts.push({
        type: "privacy_risk",
        id: risk.id,
        title: cbTemplate.title,
        reason: "Cross-border data transfers enabled",
      });
    } catch (e) {
      // Skip if fails
    }
  }

  return created;
}
