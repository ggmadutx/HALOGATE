/**
 * AI Policy Gap Resolution System
 *
 * Provides:
 * - Intelligent gap detection across regulations
 * - One-click remediation with AI-generated policy content
 * - Priority-based recommendations
 * - Compliance roadmap generation
 * - AI-powered evidence generation and validation
 * - Policy auto-fill with organizational context
 * - Compliance auto-assessment capabilities
 */

import crypto from "crypto";
import { storage } from "../storage";
import OpenAI from "openai";
import {
  executeAICallWithResilience,
  initializeAIServiceResilience,
  isAIServiceAvailable,
  createFallbackPolicySuggestion,
} from "./aiServiceResilience";
import { cache, CacheKeys, CacheTTL, hashContent } from "../lib/cache";
import awsBedrockService from "../aws/awsBedrockService";
import { logger } from "../logger";
import {
  validatePolicyContent,
  validateAIOutput,
  type ValidationResult,
} from "../services/aiOutputValidationService";

// Lazy-initialize OpenAI to avoid crash when API key is missing
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!openai && (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY)) {
    openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openai;
}

initializeAIServiceResilience();

// ============================================================================
// UNIFIED AI PROVIDER (Bedrock primary, OpenAI fallback)
// ============================================================================

/**
 * Unified AI invocation that tries Bedrock first (cost-effective with AWS Startup Credits),
 * falls back to OpenAI if Bedrock is unavailable
 */
async function invokeAI(options: {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const { systemPrompt, userPrompt, maxTokens = 2048, temperature = 0.7 } = options;

  // Try Bedrock first (Claude 3.5 Sonnet on AWS)
  if (awsBedrockService.hasCredentials() && awsBedrockService.isInitialized()) {
    try {
      logger.info("[aiPolicyGap] Using AWS Bedrock Claude 3.5 Sonnet (primary)");

      // Combine system and user prompts for Bedrock
      const combinedPrompt = `${systemPrompt}\n\n${userPrompt}`;

      const response = await awsBedrockService.invokeClaudeModel(combinedPrompt, {
        maxTokens,
        temperature,
      });

      return response.content;
    } catch (error) {
      logger.warn("[aiPolicyGap] Bedrock failed, falling back to OpenAI:", error);
    }
  } else {
    logger.info("[aiPolicyGap] Bedrock not configured, using OpenAI");
  }

  // Fallback to OpenAI
  if (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY) {
    const client = getOpenAI();
    if (client) {
      const response = await client.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature,
      });

      return response.choices[0]?.message?.content || "";
    }
  }

  throw new Error("No AI provider available (Bedrock or OpenAI)");
}

export interface PolicyGap {
  id: string;
  regulation: string;
  requirement: string;
  currentStatus: "missing" | "partial" | "outdated";
  severity: "critical" | "high" | "medium" | "low";
  recommendedAction: string;
  estimatedEffort: "minimal" | "moderate" | "significant";
  affectedPolicies: string[];
  suggestedContent?: string;
}

export interface RemediationPlan {
  gapId: string;
  steps: RemediationStep[];
  estimatedCompletionDays: number;
  autoRemediationAvailable: boolean;
}

export interface RemediationStep {
  order: number;
  action: string;
  description: string;
  automated: boolean;
  status: "pending" | "in_progress" | "completed";
}

export interface EvidenceItem {
  id: string;
  controlId: string;
  type: "document" | "screenshot" | "log" | "config" | "attestation" | "report";
  title: string;
  description: string;
  content: string;
  source: string;
  collectedAt: Date;
  validUntil?: Date;
  status: "valid" | "expired" | "pending_review";
}

export interface EvidenceValidationResult {
  isComplete: boolean;
  completenessScore: number;
  missingElements: string[];
  recommendations: string[];
  strengthAssessment: "strong" | "adequate" | "weak" | "insufficient";
}

export interface ControlAssessment {
  controlId: string;
  implementationStatus:
    | "implemented"
    | "partially_implemented"
    | "not_implemented"
    | "not_applicable";
  confidenceScore: number;
  evidenceStrength: "strong" | "adequate" | "weak" | "none";
  findings: string[];
  recommendations: string[];
  narrative: string;
}

export interface OrgContext {
  companyName: string;
  industry: string;
  size: "startup" | "small" | "medium" | "enterprise";
  dataTypes: string[];
  geographies: string[];
  existingControls?: string[];
  riskAppetite?: "low" | "medium" | "high";
}

export interface ControlGapPrediction {
  controlId: string;
  controlTitle: string;
  riskLevel: "critical" | "high" | "medium" | "low";
  predictedGapProbability: number;
  reasoning: string;
  preventiveActions: string[];
}

export const REGULATION_REQUIREMENTS: Record<
  string,
  { code: string; description: string; policyType: string; evidenceRequired?: string[] }[]
> = {
  GDPR: [
    {
      code: "Art5",
      description: "Data processing principles",
      policyType: "data_processing",
      evidenceRequired: ["Processing records", "Lawful basis documentation"],
    },
    {
      code: "Art6",
      description: "Lawful basis for processing",
      policyType: "privacy_policy",
      evidenceRequired: ["Legal basis assessment", "Consent records"],
    },
    {
      code: "Art7",
      description: "Consent requirements",
      policyType: "consent_policy",
      evidenceRequired: ["Consent forms", "Withdrawal mechanism proof"],
    },
    {
      code: "Art12-14",
      description: "Transparency obligations",
      policyType: "privacy_notice",
      evidenceRequired: ["Privacy notice", "Data collection notices"],
    },
    {
      code: "Art15-22",
      description: "Data subject rights",
      policyType: "data_subject_rights",
      evidenceRequired: ["DSAR procedures", "Response time logs"],
    },
    {
      code: "Art25",
      description: "Data protection by design",
      policyType: "privacy_by_design",
      evidenceRequired: ["Design documentation", "PIA records"],
    },
    {
      code: "Art30",
      description: "Records of processing",
      policyType: "data_inventory",
      evidenceRequired: ["ROPA", "Data flow diagrams"],
    },
    {
      code: "Art32",
      description: "Security measures",
      policyType: "information_security",
      evidenceRequired: ["Security controls documentation", "Encryption evidence"],
    },
    {
      code: "Art33-34",
      description: "Breach notification",
      policyType: "incident_response",
      evidenceRequired: ["Breach response plan", "Notification templates"],
    },
    {
      code: "Art35",
      description: "Data protection impact assessments",
      policyType: "dpia",
      evidenceRequired: ["DPIA templates", "Completed DPIAs"],
    },
  ],
  CCPA: [
    {
      code: "1798.100",
      description: "Consumer right to know",
      policyType: "privacy_policy",
      evidenceRequired: ["Disclosure procedures", "Consumer request logs"],
    },
    {
      code: "1798.105",
      description: "Consumer right to delete",
      policyType: "data_subject_rights",
      evidenceRequired: ["Deletion procedures", "Deletion confirmation records"],
    },
    {
      code: "1798.110",
      description: "Consumer right to disclosure",
      policyType: "privacy_notice",
      evidenceRequired: ["Disclosure templates", "Response procedures"],
    },
    {
      code: "1798.115",
      description: "Sale opt-out right",
      policyType: "consent_policy",
      evidenceRequired: ["Opt-out mechanism", "Sale tracking records"],
    },
    {
      code: "1798.120",
      description: "Opt-out of sale",
      policyType: "do_not_sell",
      evidenceRequired: ["Do Not Sell link implementation", "Opt-out records"],
    },
    {
      code: "1798.125",
      description: "Non-discrimination",
      policyType: "privacy_policy",
      evidenceRequired: ["Non-discrimination policy", "Service parity documentation"],
    },
  ],
  HIPAA: [
    {
      code: "164.502",
      description: "Use and disclosure rules",
      policyType: "data_processing",
      evidenceRequired: ["Minimum necessary policies", "PHI handling procedures"],
    },
    {
      code: "164.514",
      description: "De-identification standards",
      policyType: "data_protection",
      evidenceRequired: ["De-identification methodology", "Expert determination records"],
    },
    {
      code: "164.524",
      description: "Access rights",
      policyType: "data_subject_rights",
      evidenceRequired: ["Patient access procedures", "Response time tracking"],
    },
    {
      code: "164.308",
      description: "Administrative safeguards",
      policyType: "information_security",
      evidenceRequired: ["Risk analysis", "Workforce training records"],
    },
    {
      code: "164.310",
      description: "Physical safeguards",
      policyType: "information_security",
      evidenceRequired: ["Facility access controls", "Workstation security"],
    },
    {
      code: "164.312",
      description: "Technical safeguards",
      policyType: "information_security",
      evidenceRequired: ["Access controls", "Audit controls", "Encryption"],
    },
    {
      code: "164.530",
      description: "Privacy notice requirements",
      policyType: "privacy_notice",
      evidenceRequired: ["NPP", "Acknowledgment forms"],
    },
  ],
  SOC2: [
    {
      code: "CC1",
      description: "Control environment",
      policyType: "information_security",
      evidenceRequired: ["Org chart", "Code of conduct", "Board oversight documentation"],
    },
    {
      code: "CC2",
      description: "Communication and information",
      policyType: "data_governance",
      evidenceRequired: ["Communication policies", "Information quality procedures"],
    },
    {
      code: "CC3",
      description: "Risk assessment",
      policyType: "risk_management",
      evidenceRequired: ["Risk register", "Risk assessment methodology"],
    },
    {
      code: "CC6",
      description: "Logical and physical access",
      policyType: "access_control",
      evidenceRequired: ["Access provisioning records", "Authentication logs"],
    },
    {
      code: "CC7",
      description: "System operations",
      policyType: "operations",
      evidenceRequired: ["Monitoring procedures", "Incident logs"],
    },
    {
      code: "CC8",
      description: "Change management",
      policyType: "change_management",
      evidenceRequired: ["Change tickets", "Approval workflows"],
    },
    {
      code: "CC9",
      description: "Risk mitigation",
      policyType: "risk_management",
      evidenceRequired: ["Risk treatment plans", "Vendor assessments"],
    },
  ],
  MiCA: [
    {
      code: "Art4",
      description: "Crypto-asset classification",
      policyType: "asset_classification",
      evidenceRequired: ["Asset taxonomy", "Classification methodology"],
    },
    {
      code: "Art62",
      description: "Service provider authorization",
      policyType: "licensing",
      evidenceRequired: ["Authorization application", "Regulatory approvals"],
    },
    {
      code: "Art67",
      description: "Safeguarding client assets",
      policyType: "asset_protection",
      evidenceRequired: ["Segregation procedures", "Custody arrangements"],
    },
    {
      code: "Art68",
      description: "Prudential requirements",
      policyType: "capital_adequacy",
      evidenceRequired: ["Capital calculations", "Financial statements"],
    },
    {
      code: "Art76",
      description: "AML/CTF compliance",
      policyType: "aml_policy",
      evidenceRequired: ["AML procedures", "Transaction monitoring evidence"],
    },
  ],
  DORA: [
    {
      code: "Art5",
      description: "ICT risk management framework",
      policyType: "risk_management",
      evidenceRequired: ["ICT risk framework", "Risk appetite statement"],
    },
    {
      code: "Art11",
      description: "ICT business continuity",
      policyType: "business_continuity",
      evidenceRequired: ["BCP", "Recovery procedures", "Test results"],
    },
    {
      code: "Art17",
      description: "Incident classification",
      policyType: "incident_response",
      evidenceRequired: ["Classification criteria", "Incident taxonomy"],
    },
    {
      code: "Art19",
      description: "Incident reporting",
      policyType: "incident_response",
      evidenceRequired: ["Reporting templates", "Escalation procedures"],
    },
    {
      code: "Art24",
      description: "Threat-led penetration testing",
      policyType: "security_testing",
      evidenceRequired: ["TLPT scope", "Test reports"],
    },
    {
      code: "Art28",
      description: "Third-party risk management",
      policyType: "vendor_management",
      evidenceRequired: ["Vendor register", "Due diligence records"],
    },
  ],
  NIS2: [
    {
      code: "Art21.1",
      description: "Cybersecurity risk management measures",
      policyType: "risk_management",
      evidenceRequired: ["Risk management policy", "Risk assessments"],
    },
    {
      code: "Art21.2a",
      description: "Policies on risk analysis and information system security",
      policyType: "information_security",
      evidenceRequired: ["Security policies", "Risk analysis reports"],
    },
    {
      code: "Art21.2b",
      description: "Incident handling",
      policyType: "incident_response",
      evidenceRequired: ["Incident response plan", "Incident logs"],
    },
    {
      code: "Art21.2c",
      description: "Business continuity and crisis management",
      policyType: "business_continuity",
      evidenceRequired: ["BCP", "Crisis management plan", "Backup procedures"],
    },
    {
      code: "Art21.2d",
      description: "Supply chain security",
      policyType: "vendor_management",
      evidenceRequired: ["Supplier security requirements", "Third-party assessments"],
    },
    {
      code: "Art21.2e",
      description: "Security in network and information systems acquisition",
      policyType: "change_management",
      evidenceRequired: ["Secure development procedures", "Vulnerability handling"],
    },
    {
      code: "Art21.2f",
      description: "Policies for assessing effectiveness of cybersecurity measures",
      policyType: "security_testing",
      evidenceRequired: ["Security testing procedures", "Audit reports"],
    },
    {
      code: "Art21.2g",
      description: "Basic cyber hygiene practices and cybersecurity training",
      policyType: "training",
      evidenceRequired: ["Training records", "Awareness materials"],
    },
    {
      code: "Art21.2h",
      description: "Policies on cryptography and encryption",
      policyType: "data_protection",
      evidenceRequired: ["Encryption policy", "Key management procedures"],
    },
    {
      code: "Art21.2i",
      description: "Human resources security and access control policies",
      policyType: "access_control",
      evidenceRequired: ["Access control policy", "HR security procedures"],
    },
    {
      code: "Art21.2j",
      description: "Multi-factor authentication and secure communications",
      policyType: "access_control",
      evidenceRequired: ["MFA implementation", "Secure communication procedures"],
    },
    {
      code: "Art23",
      description: "Incident notification obligations",
      policyType: "incident_response",
      evidenceRequired: ["Notification procedures", "Authority contact list"],
    },
  ],
  EU_AI_Act: [
    {
      code: "Art6",
      description: "Classification of high-risk AI systems",
      policyType: "ai_governance",
      evidenceRequired: ["AI system inventory", "Risk classification methodology"],
    },
    {
      code: "Art9",
      description: "Risk management system for high-risk AI",
      policyType: "risk_management",
      evidenceRequired: ["AI risk management framework", "Risk mitigation measures"],
    },
    {
      code: "Art10",
      description: "Data and data governance",
      policyType: "data_governance",
      evidenceRequired: ["Training data governance", "Data quality measures"],
    },
    {
      code: "Art11",
      description: "Technical documentation",
      policyType: "documentation",
      evidenceRequired: ["AI system documentation", "Design specifications"],
    },
    {
      code: "Art12",
      description: "Record-keeping and logging",
      policyType: "operations",
      evidenceRequired: ["AI logging procedures", "Audit trail configurations"],
    },
    {
      code: "Art13",
      description: "Transparency and provision of information",
      policyType: "ai_transparency",
      evidenceRequired: ["User instructions", "AI capability disclosures"],
    },
    {
      code: "Art14",
      description: "Human oversight",
      policyType: "ai_governance",
      evidenceRequired: ["Human oversight procedures", "Override mechanisms"],
    },
    {
      code: "Art15",
      description: "Accuracy, robustness and cybersecurity",
      policyType: "information_security",
      evidenceRequired: ["Accuracy metrics", "Robustness testing", "Security measures"],
    },
    {
      code: "Art17",
      description: "Quality management system",
      policyType: "quality_management",
      evidenceRequired: ["QMS documentation", "Compliance procedures"],
    },
    {
      code: "Art52",
      description: "Transparency obligations for certain AI systems",
      policyType: "ai_transparency",
      evidenceRequired: ["AI disclosure notices", "Deepfake labeling procedures"],
    },
  ],
  ISO27001: [
    {
      code: "A.5",
      description: "Information security policies",
      policyType: "information_security",
      evidenceRequired: ["ISMS policy", "Management commitment"],
    },
    {
      code: "A.6",
      description: "Organization of information security",
      policyType: "data_governance",
      evidenceRequired: ["Roles and responsibilities", "Contact with authorities"],
    },
    {
      code: "A.7",
      description: "Human resource security",
      policyType: "hr_security",
      evidenceRequired: ["Background checks", "Terms of employment", "Termination procedures"],
    },
    {
      code: "A.8",
      description: "Asset management",
      policyType: "asset_management",
      evidenceRequired: ["Asset inventory", "Acceptable use policy", "Classification guidelines"],
    },
    {
      code: "A.9",
      description: "Access control",
      policyType: "access_control",
      evidenceRequired: ["Access control policy", "User registration", "Privilege management"],
    },
    {
      code: "A.10",
      description: "Cryptography",
      policyType: "data_protection",
      evidenceRequired: ["Cryptographic policy", "Key management procedures"],
    },
    {
      code: "A.11",
      description: "Physical and environmental security",
      policyType: "physical_security",
      evidenceRequired: ["Physical security perimeters", "Entry controls", "Equipment security"],
    },
    {
      code: "A.12",
      description: "Operations security",
      policyType: "operations",
      evidenceRequired: ["Operational procedures", "Change management", "Capacity management"],
    },
    {
      code: "A.13",
      description: "Communications security",
      policyType: "network_security",
      evidenceRequired: ["Network controls", "Information transfer policies"],
    },
    {
      code: "A.14",
      description: "System acquisition, development and maintenance",
      policyType: "change_management",
      evidenceRequired: ["Security requirements", "Secure development policy"],
    },
    {
      code: "A.15",
      description: "Supplier relationships",
      policyType: "vendor_management",
      evidenceRequired: ["Supplier security policy", "Service delivery monitoring"],
    },
    {
      code: "A.16",
      description: "Information security incident management",
      policyType: "incident_response",
      evidenceRequired: ["Incident management procedures", "Incident reporting"],
    },
    {
      code: "A.17",
      description: "Business continuity management",
      policyType: "business_continuity",
      evidenceRequired: ["BCP", "Continuity plans verification"],
    },
    {
      code: "A.18",
      description: "Compliance",
      policyType: "compliance",
      evidenceRequired: ["Legal requirements identification", "Compliance reviews"],
    },
  ],
  "PCI-DSS": [
    {
      code: "Req1",
      description: "Install and maintain network security controls",
      policyType: "network_security",
      evidenceRequired: ["Firewall configurations", "Network diagrams", "Security policies"],
    },
    {
      code: "Req2",
      description: "Apply secure configurations to system components",
      policyType: "configuration_management",
      evidenceRequired: ["Hardening standards", "Configuration baselines"],
    },
    {
      code: "Req3",
      description: "Protect stored account data",
      policyType: "data_protection",
      evidenceRequired: ["Encryption procedures", "Key management", "Data retention policy"],
    },
    {
      code: "Req4",
      description: "Protect cardholder data with strong cryptography during transmission",
      policyType: "data_protection",
      evidenceRequired: ["Transmission encryption", "Certificate management"],
    },
    {
      code: "Req5",
      description: "Protect all systems and networks from malicious software",
      policyType: "information_security",
      evidenceRequired: ["Anti-malware deployment", "Signature updates"],
    },
    {
      code: "Req6",
      description: "Develop and maintain secure systems and software",
      policyType: "change_management",
      evidenceRequired: ["SDLC procedures", "Code review records", "Vulnerability management"],
    },
    {
      code: "Req7",
      description: "Restrict access to system components and cardholder data",
      policyType: "access_control",
      evidenceRequired: ["Access control policy", "Role definitions", "Access reviews"],
    },
    {
      code: "Req8",
      description: "Identify users and authenticate access",
      policyType: "access_control",
      evidenceRequired: ["Authentication policy", "Password standards", "MFA implementation"],
    },
    {
      code: "Req9",
      description: "Restrict physical access to cardholder data",
      policyType: "physical_security",
      evidenceRequired: ["Physical access controls", "Visitor logs", "Media handling"],
    },
    {
      code: "Req10",
      description: "Log and monitor all access to system components and cardholder data",
      policyType: "operations",
      evidenceRequired: ["Logging standards", "Log review procedures", "Audit trails"],
    },
    {
      code: "Req11",
      description: "Test security of systems and networks regularly",
      policyType: "security_testing",
      evidenceRequired: [
        "Vulnerability scans",
        "Penetration test reports",
        "IDS/IPS configuration",
      ],
    },
    {
      code: "Req12",
      description: "Support information security with organizational policies and programs",
      policyType: "information_security",
      evidenceRequired: ["Security policy", "Risk assessment", "Awareness training"],
    },
  ],
};

export const POLICY_TYPE_TEMPLATES: Record<string, string> = {
  privacy_policy: "General privacy and data handling practices",
  data_processing: "Rules for how personal data is processed and protected",
  consent_policy: "Procedures for obtaining, managing, and recording consent",
  data_subject_rights: "Procedures for handling data subject access and deletion requests",
  privacy_notice: "Public-facing information about data collection and use",
  incident_response: "Procedures for detecting, responding to, and reporting data breaches",
  information_security: "Technical and organizational security measures",
  access_control: "Access management, authentication, and authorization policies",
  data_protection: "Data encryption, anonymization, and protection measures",
  risk_management: "Risk identification, assessment, and mitigation procedures",
  vendor_management: "Third-party vendor assessment and monitoring procedures",
  business_continuity: "Business continuity and disaster recovery planning",
  change_management: "Change control and release management procedures",
  operations: "Operational procedures and system management",
  security_testing: "Vulnerability assessment and penetration testing procedures",
  training: "Security awareness and training programs",
  ai_governance: "AI system governance and oversight procedures",
  ai_transparency: "AI transparency and explainability requirements",
  data_governance: "Data quality, classification, and lifecycle management",
  hr_security: "Human resources security procedures",
  asset_management: "Asset inventory and management procedures",
  physical_security: "Physical security controls and procedures",
  network_security: "Network security architecture and controls",
  configuration_management: "System configuration and hardening standards",
  quality_management: "Quality management system procedures",
  compliance: "Regulatory compliance tracking and management",
  documentation: "Documentation and record-keeping procedures",
  do_not_sell: "Do not sell my personal information procedures",
  dpia: "Data protection impact assessment procedures",
  privacy_by_design: "Privacy by design implementation procedures",
  data_inventory: "Data inventory and records of processing",
  aml_policy: "Anti-money laundering and counter-terrorism financing",
  asset_classification: "Asset classification and categorization",
  licensing: "Licensing and authorization procedures",
  asset_protection: "Client asset safeguarding procedures",
  capital_adequacy: "Capital adequacy and prudential requirements",
};

export const FRAMEWORK_METADATA: {
  key: string;
  label: string;
  description: string;
  category: string;
}[] = [
  {
    key: "GDPR",
    label: "GDPR",
    description: "EU General Data Protection Regulation",
    category: "Privacy",
  },
  {
    key: "CCPA",
    label: "CCPA/CPRA",
    description: "California Consumer Privacy Act",
    category: "Privacy",
  },
  {
    key: "HIPAA",
    label: "HIPAA",
    description: "Health Insurance Portability and Accountability Act",
    category: "Privacy",
  },
  {
    key: "SOC2",
    label: "SOC 2 Type II",
    description: "Service Organization Control",
    category: "Security",
  },
  {
    key: "MiCA",
    label: "MiCA",
    description: "Markets in Crypto-Assets Regulation",
    category: "Blockchain",
  },
  {
    key: "DORA",
    label: "DORA",
    description: "Digital Operational Resilience Act",
    category: "Blockchain",
  },
  {
    key: "NIS2",
    label: "NIS2",
    description: "Network and Information Security Directive",
    category: "Security",
  },
  {
    key: "EU_AI_Act",
    label: "EU AI Act",
    description: "EU Artificial Intelligence Act",
    category: "AI Governance",
  },
  {
    key: "ISO27001",
    label: "ISO 27001",
    description: "Information Security Management System",
    category: "Security",
  },
  {
    key: "PCI-DSS",
    label: "PCI DSS v4.0",
    description: "Payment Card Industry Data Security Standard",
    category: "Security",
  },
];

export interface UnifiedGapResult {
  frameworks: string[];
  totalRequired: number;
  totalCovered: number;
  coveragePercent: number;
  gaps: UnifiedGap[];
  frameworkSummaries: {
    framework: string;
    label: string;
    totalRequired: number;
    totalCovered: number;
    coveragePercent: number;
  }[];
  analyzedAt: string;
}

export interface UnifiedGap {
  id: string;
  framework: string;
  code: string;
  category: string;
  policyType: string;
  requiredPolicy: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  evidenceRequired: string[];
  remediation: string;
  coveragePercent: number;
}

export async function analyzeMultiFrameworkGaps(
  frameworkKeys: string[],
): Promise<UnifiedGapResult> {
  const { storage } = await import("../storage");
  const policies = await storage.getPolicies();
  const policyTitles = policies.map((p) => (p.title || "").toLowerCase());
  const policyTypes = policies.map((p) => p.type || "");

  const validKeys = frameworkKeys.filter((k) => REGULATION_REQUIREMENTS[k]);
  if (validKeys.length === 0) {
    return {
      frameworks: [],
      totalRequired: 0,
      totalCovered: 0,
      coveragePercent: 0,
      gaps: [],
      frameworkSummaries: [],
      analyzedAt: new Date().toISOString(),
    };
  }

  const allGaps: UnifiedGap[] = [];
  const frameworkSummaries: UnifiedGapResult["frameworkSummaries"] = [];
  let grandTotalRequired = 0;
  let grandTotalCovered = 0;

  const severityMap: Record<string, "critical" | "high" | "medium" | "low"> = {
    privacy_policy: "critical",
    data_processing: "critical",
    information_security: "critical",
    data_protection: "critical",
    incident_response: "critical",
    access_control: "high",
    data_subject_rights: "high",
    consent_policy: "high",
    risk_management: "high",
    aml_policy: "high",
    business_continuity: "medium",
    vendor_management: "medium",
    change_management: "medium",
    operations: "medium",
    training: "low",
    documentation: "low",
    compliance: "low",
    quality_management: "low",
  };

  for (const fwKey of validKeys) {
    const requirements = REGULATION_REQUIREMENTS[fwKey];
    const meta = FRAMEWORK_METADATA.find((m) => m.key === fwKey);
    let fwRequired = 0;
    let fwCovered = 0;

    for (const req of requirements) {
      fwRequired++;
      grandTotalRequired++;

      const normalizedType = req.policyType.replace(/_/g, " ");
      const exists =
        policyTypes.includes(req.policyType) ||
        policyTitles.some(
          (t) => t.includes(normalizedType) || normalizedType.includes(t.replace(" policy", "")),
        );

      if (exists) {
        fwCovered++;
        grandTotalCovered++;
      } else {
        const templateDesc = POLICY_TYPE_TEMPLATES[req.policyType] || req.description;
        allGaps.push({
          id: `${fwKey}-${req.code}`,
          framework: fwKey,
          code: req.code,
          category: req.policyType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          policyType: req.policyType,
          requiredPolicy: `${templateDesc} (${req.code})`,
          description: req.description,
          severity: severityMap[req.policyType] || "medium",
          evidenceRequired: req.evidenceRequired || [],
          remediation: `Implement ${templateDesc.toLowerCase()} to address ${fwKey} ${req.code} requirement`,
          coveragePercent: 0,
        });
      }
    }

    frameworkSummaries.push({
      framework: fwKey,
      label: meta?.label || fwKey,
      totalRequired: fwRequired,
      totalCovered: fwCovered,
      coveragePercent: fwRequired > 0 ? Math.round((fwCovered / fwRequired) * 100) : 0,
    });
  }

  return {
    frameworks: validKeys,
    totalRequired: grandTotalRequired,
    totalCovered: grandTotalCovered,
    coveragePercent:
      grandTotalRequired > 0 ? Math.round((grandTotalCovered / grandTotalRequired) * 100) : 0,
    gaps: allGaps,
    frameworkSummaries,
    analyzedAt: new Date().toISOString(),
  };
}

const EVIDENCE_TYPE_DESCRIPTIONS: Record<string, string> = {
  document: "Formal policy document, procedure, or guideline",
  screenshot: "Visual proof of system configuration or implementation",
  log: "System logs, audit trails, or monitoring records",
  config: "Configuration files or system settings",
  attestation: "Management attestation or third-party certification",
  report: "Audit report, assessment report, or test results",
};

export async function detectPolicyGaps(
  orgProfileId: string,
  targetRegulations?: string[],
): Promise<PolicyGap[]> {
  const policies = await storage.getPolicies();
  const orgProfile = await storage.getOrgProfile(orgProfileId);

  const regulations = targetRegulations || ["GDPR", "CCPA"];
  const gaps: PolicyGap[] = [];

  for (const regulation of regulations) {
    const requirements = REGULATION_REQUIREMENTS[regulation] || [];

    for (const req of requirements) {
      const matchingPolicy = policies.find(
        (p) =>
          p.type === req.policyType ||
          p.title?.toLowerCase().includes(req.policyType.replace(/_/g, " ")),
      );

      if (!matchingPolicy) {
        gaps.push({
          id: `${regulation}-${req.code}`,
          regulation,
          requirement: `${req.code}: ${req.description}`,
          currentStatus: "missing",
          severity: determineSeverity(regulation, req.code),
          recommendedAction: `Create ${req.policyType.replace(/_/g, " ")} policy to address ${req.description}`,
          estimatedEffort: "moderate",
          affectedPolicies: [],
        });
      } else if (matchingPolicy.status === "draft") {
        gaps.push({
          id: `${regulation}-${req.code}`,
          regulation,
          requirement: `${req.code}: ${req.description}`,
          currentStatus: "partial",
          severity: "medium",
          recommendedAction: `Complete and publish "${matchingPolicy.title}" to fully address ${req.description}`,
          estimatedEffort: "minimal",
          affectedPolicies: [matchingPolicy.id],
        });
      } else if (isOutdated(matchingPolicy.updatedAt)) {
        gaps.push({
          id: `${regulation}-${req.code}`,
          regulation,
          requirement: `${req.code}: ${req.description}`,
          currentStatus: "outdated",
          severity: "low",
          recommendedAction: `Review and update "${matchingPolicy.title}" - last updated ${formatAge(matchingPolicy.updatedAt)}`,
          estimatedEffort: "minimal",
          affectedPolicies: [matchingPolicy.id],
        });
      }
    }
  }

  return gaps.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

function determineSeverity(
  regulation: string,
  code: string,
): "critical" | "high" | "medium" | "low" {
  const criticalCodes = [
    "Art33-34",
    "Art32",
    "164.308",
    "164.312",
    "Art17",
    "Art19",
    "CC6",
    "Art21.2b",
    "Art23",
    "Art9",
    "Art15",
    "A.16",
    "Req3",
    "Req4",
    "Req10",
  ];
  const highCodes = [
    "Art5",
    "Art6",
    "Art25",
    "Art35",
    "164.502",
    "1798.100",
    "Art5",
    "Art28",
    "Art21.1",
    "Art21.2a",
    "Art6",
    "Art14",
    "A.5",
    "A.9",
    "Req1",
    "Req7",
    "Req8",
  ];

  if (criticalCodes.includes(code)) return "critical";
  if (highCodes.includes(code)) return "high";
  return "medium";
}

function isOutdated(updatedAt: Date | null): boolean {
  if (!updatedAt) return true;
  const daysSince = (Date.now() - new Date(updatedAt).getTime()) / (24 * 60 * 60 * 1000);
  return daysSince > 365;
}

function formatAge(date: Date | null): string {
  if (!date) return "never";
  const daysSince = Math.floor((Date.now() - new Date(date).getTime()) / (24 * 60 * 60 * 1000));
  if (daysSince < 30) return `${daysSince} days ago`;
  if (daysSince < 365) return `${Math.floor(daysSince / 30)} months ago`;
  return `${Math.floor(daysSince / 365)} years ago`;
}

export async function generatePolicySuggestion(
  gap: PolicyGap,
  orgProfile: { companyName?: string; industry?: string } | null,
): Promise<string> {
  // Check cache first (policy suggestions for specific gaps)
  const orgId = orgProfile?.companyName || "default";
  const cacheKey = CacheKeys.aiPolicySuggestion(gap.id, orgId);
  const cached = await cache.get<string>(cacheKey);
  if (cached) {
    logger.info(`[aiPolicyGap] Cache hit for policy suggestion ${cacheKey}`);
    return cached;
  }

  const policyType = extractPolicyType(gap.requirement);
  const template = POLICY_TYPE_TEMPLATES[policyType] || "General policy content";

  const companyName = orgProfile?.companyName || "Organization";
  const industry = orgProfile?.industry || "general";

  // Check if any AI provider is available
  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackContent(gap, companyName, policyType);
  }

  if (!isAIServiceAvailable("ai-policy-gap")) {
    logger.info("[aiPolicyGap] AI service unavailable, using fallback");
    return generateFallbackContent(gap, companyName, policyType);
  }

  const result = await executeAICallWithResilience(
    "ai-policy-gap",
    async () => {
      // Use unified AI provider (Bedrock primary, OpenAI fallback)
      const content = await invokeAI({
        systemPrompt: `You are a privacy compliance expert. Generate professional policy content for ${companyName}, a company in the ${industry} industry. The content should address ${gap.regulation} requirements.`,
        userPrompt: `Generate policy content to address the following compliance gap:

Regulation: ${gap.regulation}
Requirement: ${gap.requirement}
Policy Type: ${policyType}
Description: ${template}

Provide:
1. Policy title
2. Purpose statement
3. Scope
4. Key policy statements (3-5 bullet points)
5. Compliance measures

Keep it concise but comprehensive.`,
        maxTokens: 1000,
        temperature: 0.7,
      });
      return content;
    },
    () => generateFallbackContent(gap, companyName, policyType),
  );

  let policyContent: string;

  if (result.success && result.data) {
    policyContent = result.data;
  } else if (result.fallback && result.data) {
    logger.info("[aiPolicyGap] Using fallback content due to:", result.error);
    policyContent = result.data;
  } else {
    policyContent = generateFallbackContent(gap, companyName, policyType);
  }

  // Validate AI-generated policy content
  try {
    const validation = await validatePolicyContent(policyContent, {
      aiService: "aiPolicyGap",
      contentType: "policy_suggestion",
      contentId: gap.id,
      minWordCount: 100,
    });
    if (validation.status === "failed") {
      logger.warn(
        `[aiPolicyGap] Policy suggestion validation failed for ${gap.id}: score=${validation.overallScore}`,
      );
    }
  } catch (err) {
    logger.error("[aiPolicyGap] Validation error (non-blocking):", err);
  }

  // Cache for 1 day (AI_MEDIUM) - org-specific policy content
  await cache.set(cacheKey, policyContent, { ttl: CacheTTL.AI_MEDIUM });
  logger.info(`[aiPolicyGap] Cached policy suggestion for ${cacheKey}`);

  return policyContent;
}

function generateFallbackContent(gap: PolicyGap, companyName: string, policyType: string): string {
  const title = policyType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  return `# ${title} Policy

## Purpose
This policy establishes ${companyName}'s commitment to compliance with ${gap.regulation} requirements, specifically addressing ${gap.requirement}.

## Scope
This policy applies to all employees, contractors, and third parties who process personal data on behalf of ${companyName}.

## Policy Statements
- ${companyName} will maintain appropriate ${policyType.replace(/_/g, " ")} measures
- All processing activities will be documented and reviewed regularly
- Staff will receive training on relevant compliance requirements
- Regular audits will be conducted to ensure ongoing compliance

## Compliance Measures
- Annual policy review and updates
- Staff training and awareness programs
- Documentation and record-keeping
- Incident response procedures

## Review
This policy will be reviewed annually or when significant changes occur to regulatory requirements.`;
}

function extractPolicyType(requirement: string): string {
  for (const [type] of Object.entries(POLICY_TYPE_TEMPLATES)) {
    if (requirement.toLowerCase().includes(type.replace(/_/g, " "))) {
      return type;
    }
  }
  return "privacy_policy";
}

export async function oneClickRemediation(
  orgProfileId: string,
  gapId: string,
): Promise<{ success: boolean; policyId?: string; message: string }> {
  const gaps = await detectPolicyGaps(orgProfileId);
  const gap = gaps.find((g) => g.id === gapId);

  if (!gap) {
    return { success: false, message: "Gap not found" };
  }

  const orgProfile = await storage.getOrgProfile(orgProfileId);
  const suggestedContent = await generatePolicySuggestion(gap, orgProfile || null);

  const policyType = extractPolicyType(gap.requirement);
  const title = `${policyType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())} - ${gap.regulation}`;

  if (gap.currentStatus === "missing") {
    const newPolicy = await storage.createPolicy({
      title,
      type: policyType,
      content: suggestedContent,
      status: "draft",
      version: "1.0",
    });

    await storage.createLifecycleTask({
      orgProfileId,
      title: `Review auto-generated policy: ${title}`,
      description: `A new policy was automatically generated to address ${gap.regulation} ${gap.requirement}. Please review and approve.`,
      taskType: "policy",
      lifecycleStage: "implementation",
      sourceModule: "ai_policy_gap",
      sourceEntityId: newPolicy.id,
      sourceEntityType: "policy",
      status: "not_started",
      priority: gap.severity === "critical" ? "critical" : "high",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    return {
      success: true,
      policyId: newPolicy.id,
      message: `Created new policy "${title}" and assigned review task`,
    };
  } else if (gap.currentStatus === "partial" && gap.affectedPolicies.length > 0) {
    const policyId = gap.affectedPolicies[0];

    await storage.createLifecycleTask({
      orgProfileId,
      title: `Complete policy to address ${gap.regulation} ${gap.requirement}`,
      description: `The existing policy needs to be completed to fully address compliance requirements. Suggested additions:\n\n${suggestedContent}`,
      taskType: "policy",
      lifecycleStage: "implementation",
      sourceModule: "ai_policy_gap",
      sourceEntityId: policyId,
      sourceEntityType: "policy",
      status: "not_started",
      priority: "high",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      success: true,
      policyId,
      message: `Created task to complete existing policy for ${gap.regulation}`,
    };
  } else if (gap.currentStatus === "outdated" && gap.affectedPolicies.length > 0) {
    const policyId = gap.affectedPolicies[0];

    await storage.createLifecycleTask({
      orgProfileId,
      title: `Update policy for ${gap.regulation} compliance`,
      description: `The policy needs to be reviewed and updated. Consider the following updates:\n\n${suggestedContent}`,
      taskType: "policy",
      lifecycleStage: "monitoring",
      sourceModule: "ai_policy_gap",
      sourceEntityId: policyId,
      sourceEntityType: "policy",
      status: "not_started",
      priority: "medium",
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    return {
      success: true,
      policyId,
      message: `Created task to update outdated policy`,
    };
  }

  return { success: false, message: "Unable to determine remediation action" };
}

export async function generateComplianceRoadmap(
  orgProfileId: string,
  targetRegulations: string[],
): Promise<{
  totalGaps: number;
  criticalGaps: number;
  estimatedCompletionWeeks: number;
  phases: { phase: number; title: string; gaps: PolicyGap[]; estimatedWeeks: number }[];
}> {
  const gaps = await detectPolicyGaps(orgProfileId, targetRegulations);

  const criticalGaps = gaps.filter((g) => g.severity === "critical");
  const highGaps = gaps.filter((g) => g.severity === "high");
  const mediumGaps = gaps.filter((g) => g.severity === "medium");
  const lowGaps = gaps.filter((g) => g.severity === "low");

  const phases = [
    {
      phase: 1,
      title: "Critical Compliance Gaps",
      gaps: criticalGaps,
      estimatedWeeks: Math.ceil(criticalGaps.length * 0.5),
    },
    {
      phase: 2,
      title: "High Priority Gaps",
      gaps: highGaps,
      estimatedWeeks: Math.ceil(highGaps.length * 0.5),
    },
    {
      phase: 3,
      title: "Medium Priority Gaps",
      gaps: mediumGaps,
      estimatedWeeks: Math.ceil(mediumGaps.length * 0.3),
    },
    {
      phase: 4,
      title: "Low Priority & Optimization",
      gaps: lowGaps,
      estimatedWeeks: Math.ceil(lowGaps.length * 0.2),
    },
  ].filter((p) => p.gaps.length > 0);

  const estimatedCompletionWeeks = phases.reduce((sum, p) => sum + p.estimatedWeeks, 0);

  return {
    totalGaps: gaps.length,
    criticalGaps: criticalGaps.length,
    estimatedCompletionWeeks,
    phases,
  };
}

// ============================================================================
// AUTO-EVIDENCE GENERATION FUNCTIONS
// ============================================================================

export async function generateEvidenceFromIntegration(
  controlId: string,
  integrationData: {
    source: string;
    dataType: string;
    rawData: Record<string, unknown>;
    collectedAt?: Date;
  },
): Promise<EvidenceItem> {
  const evidenceId = `ev-${crypto.randomUUID()}`;

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackEvidence(controlId, integrationData, evidenceId);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance evidence specialist. Transform raw integration data into formatted compliance evidence that would satisfy an auditor. Focus on extracting relevant data points and presenting them in a professional, audit-ready format.`,
      userPrompt: `Transform this integration data into formatted compliance evidence for control ${controlId}:

Source: ${integrationData.source}
Data Type: ${integrationData.dataType}
Raw Data:
${JSON.stringify(integrationData.rawData, null, 2)}

Provide:
1. A clear title for this evidence
2. A description of what this evidence demonstrates
3. The formatted evidence content in a professional, audit-ready format
4. Key compliance points this evidence supports

Format the response as JSON with keys: title, description, content, compliancePoints (array)`,
      maxTokens: 1500,
      temperature: 0.3,
    });

    let parsed: {
      title?: string;
      description?: string;
      content?: string;
      compliancePoints?: string[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    // Validate AI-generated evidence content
    try {
      const evidenceContent = parsed.content || JSON.stringify(integrationData.rawData);
      const validation = await validateAIOutput(evidenceContent, {
        aiService: "aiPolicyGap",
        contentType: "evidence_generation",
        contentId: controlId,
        minWordCount: 50,
        contentCategory: "regulatory",
      });
      if (validation.status === "failed") {
        logger.warn(
          `[aiPolicyGap] Evidence validation failed for ${controlId}: score=${validation.overallScore}`,
        );
      }
    } catch (err) {
      logger.error("[aiPolicyGap] Evidence validation error (non-blocking):", err);
    }

    return {
      id: evidenceId,
      controlId,
      type: determineEvidenceType(integrationData.dataType),
      title: parsed.title || `${integrationData.source} Evidence - ${controlId}`,
      description:
        parsed.description ||
        `Evidence collected from ${integrationData.source} for control ${controlId}`,
      content: parsed.content || JSON.stringify(integrationData.rawData, null, 2),
      source: integrationData.source,
      collectedAt: integrationData.collectedAt || new Date(),
      status: "pending_review",
    };
  } catch (error) {
    logger.error("AI error in generateEvidenceFromIntegration:", error);
    return generateFallbackEvidence(controlId, integrationData, evidenceId);
  }
}

function generateFallbackEvidence(
  controlId: string,
  integrationData: {
    source: string;
    dataType: string;
    rawData: Record<string, unknown>;
    collectedAt?: Date;
  },
  evidenceId: string,
): EvidenceItem {
  return {
    id: evidenceId,
    controlId,
    type: determineEvidenceType(integrationData.dataType),
    title: `${integrationData.source} Evidence - ${controlId}`,
    description: `Automated evidence collection from ${integrationData.source} integration for control ${controlId}`,
    content: `## Evidence Summary

**Source:** ${integrationData.source}
**Control ID:** ${controlId}
**Collection Date:** ${new Date().toISOString()}

### Data Points
${Object.entries(integrationData.rawData)
  .map(([key, value]) => `- **${key}:** ${JSON.stringify(value)}`)
  .join("\n")}

### Compliance Relevance
This evidence demonstrates the organization's implementation of controls related to ${controlId}. The data was automatically collected from the ${integrationData.source} integration and should be reviewed for completeness.`,
    source: integrationData.source,
    collectedAt: integrationData.collectedAt || new Date(),
    status: "pending_review",
  };
}

function determineEvidenceType(dataType: string): EvidenceItem["type"] {
  const typeMapping: Record<string, EvidenceItem["type"]> = {
    log: "log",
    logs: "log",
    audit_log: "log",
    config: "config",
    configuration: "config",
    settings: "config",
    screenshot: "screenshot",
    image: "screenshot",
    report: "report",
    assessment: "report",
    scan: "report",
    attestation: "attestation",
    certification: "attestation",
  };

  return typeMapping[dataType.toLowerCase()] || "document";
}

export async function validateEvidenceCompleteness(
  evidence: EvidenceItem[],
  controlRequirements: string[],
): Promise<EvidenceValidationResult> {
  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackValidation(evidence, controlRequirements);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance auditor evaluating whether collected evidence adequately supports control requirements. Be thorough but practical in your assessment.`,
      userPrompt: `Evaluate the completeness of this evidence against the control requirements:

Control Requirements:
${controlRequirements.map((req, i) => `${i + 1}. ${req}`).join("\n")}

Collected Evidence:
${evidence
  .map(
    (e) => `
- Title: ${e.title}
- Type: ${e.type}
- Description: ${e.description}
- Source: ${e.source}
`,
  )
  .join("\n")}

Provide your assessment as JSON with:
- isComplete (boolean): Does the evidence fully satisfy all requirements?
- completenessScore (number 0-100): Percentage of requirements covered
- missingElements (array): What's missing or insufficient
- recommendations (array): Specific actions to improve evidence
- strengthAssessment (string): "strong", "adequate", "weak", or "insufficient"`,
      maxTokens: 1000,
      temperature: 0.3,
    });

    let parsed: Partial<EvidenceValidationResult>;

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    // Validate AI assessment output
    try {
      const assessmentText = JSON.stringify(parsed);
      const validation = await validateAIOutput(assessmentText, {
        aiService: "aiPolicyGap",
        contentType: "evidence_validation",
        minWordCount: 20,
        contentCategory: "regulatory",
      });
      if (validation.status === "failed") {
        logger.warn(
          `[aiPolicyGap] Evidence completeness validation failed: score=${validation.overallScore}`,
        );
      }
    } catch (err) {
      logger.error("[aiPolicyGap] Assessment validation error (non-blocking):", err);
    }

    return {
      isComplete: parsed.isComplete ?? false,
      completenessScore: parsed.completenessScore ?? 0,
      missingElements: parsed.missingElements ?? ["Unable to determine missing elements"],
      recommendations: parsed.recommendations ?? ["Review evidence manually"],
      strengthAssessment:
        (parsed.strengthAssessment as EvidenceValidationResult["strengthAssessment"]) ?? "weak",
    };
  } catch (error) {
    logger.error("AI error in validateEvidenceCompleteness:", error);
    return generateFallbackValidation(evidence, controlRequirements);
  }
}

function generateFallbackValidation(
  evidence: EvidenceItem[],
  controlRequirements: string[],
): EvidenceValidationResult {
  const coverageEstimate = Math.min(
    100,
    (evidence.length / Math.max(1, controlRequirements.length)) * 100,
  );

  return {
    isComplete: coverageEstimate >= 80,
    completenessScore: Math.round(coverageEstimate),
    missingElements:
      controlRequirements.length > evidence.length
        ? [
            `Additional evidence may be needed - ${controlRequirements.length} requirements vs ${evidence.length} evidence items`,
          ]
        : [],
    recommendations: [
      "Review each evidence item against specific requirements",
      "Ensure evidence is current and properly dated",
      "Verify evidence sources are authoritative",
    ],
    strengthAssessment:
      coverageEstimate >= 80 ? "adequate" : coverageEstimate >= 50 ? "weak" : "insufficient",
  };
}

export async function suggestMissingEvidence(controlId: string): Promise<{
  controlId: string;
  requiredEvidence: {
    type: string;
    description: string;
    priority: "required" | "recommended" | "optional";
  }[];
  suggestedSources: string[];
  automationOpportunities: string[];
}> {
  const allRequirements = Object.entries(REGULATION_REQUIREMENTS).flatMap(([reg, reqs]) =>
    reqs
      .filter((r) => r.code === controlId || r.policyType.includes(controlId.toLowerCase()))
      .map((r) => ({
        regulation: reg,
        ...r,
      })),
  );

  const evidenceTypes = allRequirements.flatMap((r) => r.evidenceRequired || []);
  const uniqueEvidence = Array.from(new Set(evidenceTypes));

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return {
      controlId,
      requiredEvidence: uniqueEvidence.map((ev, i) => ({
        type: ev,
        description: `Evidence demonstrating ${ev} for control ${controlId}`,
        priority: i < 2 ? "required" : i < 4 ? "recommended" : "optional",
      })),
      suggestedSources: [
        "Security monitoring tools",
        "Access management systems",
        "Document management platforms",
        "Configuration management databases",
      ],
      automationOpportunities: [
        "Integrate with SIEM for automated log collection",
        "Connect to identity provider for access evidence",
        "Link to ticketing system for change records",
      ],
    };
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance evidence specialist. Provide practical, actionable recommendations for evidence collection.`,
      userPrompt: `For control ${controlId}, recommend evidence that should be collected.

Known requirements from regulations:
${uniqueEvidence.map((e) => `- ${e}`).join("\n")}

Provide JSON with:
- requiredEvidence: Array of {type, description, priority: "required"|"recommended"|"optional"}
- suggestedSources: Array of potential data sources
- automationOpportunities: Array of ways to automate evidence collection`,
      maxTokens: 1000,
      temperature: 0.5,
    });

    let parsed: {
      requiredEvidence?: { type: string; description: string; priority: string }[];
      suggestedSources?: string[];
      automationOpportunities?: string[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    return {
      controlId,
      requiredEvidence: (parsed.requiredEvidence || []).map((e) => ({
        type: e.type,
        description: e.description,
        priority: (e.priority as "required" | "recommended" | "optional") || "recommended",
      })),
      suggestedSources: parsed.suggestedSources || [
        "Security tools",
        "Access systems",
        "Document repositories",
      ],
      automationOpportunities: parsed.automationOpportunities || [
        "API integrations",
        "Scheduled exports",
        "Event webhooks",
      ],
    };
  } catch (error) {
    logger.error("AI error in suggestMissingEvidence:", error);
    return {
      controlId,
      requiredEvidence: uniqueEvidence.map((ev, i) => ({
        type: ev,
        description: `Evidence for ${ev}`,
        priority: i < 2 ? "required" : "recommended",
      })),
      suggestedSources: ["Security tools", "Access management", "Documentation systems"],
      automationOpportunities: ["API integrations", "Automated exports"],
    };
  }
}

// ============================================================================
// POLICY AUTO-FILL SYSTEM FUNCTIONS
// ============================================================================

export async function autoFillPolicySection(
  policyType: string,
  orgContext: OrgContext,
): Promise<{
  title: string;
  sections: { heading: string; content: string }[];
  applicableRegulations: string[];
  customizationNotes: string[];
}> {
  // Check cache first (org-specific policy fills)
  const cacheKey = CacheKeys.aiPolicyFill(policyType, orgContext.companyName);
  const cached = await cache.get<{
    title: string;
    sections: { heading: string; content: string }[];
    applicableRegulations: string[];
    customizationNotes: string[];
  }>(cacheKey);
  if (cached) {
    logger.info(`[aiPolicyGap] Cache hit for policy fill ${cacheKey}`);
    return cached;
  }

  const template = POLICY_TYPE_TEMPLATES[policyType] || "General policy content";

  const applicableRegulations = Object.entries(REGULATION_REQUIREMENTS)
    .filter(([_, reqs]) => reqs.some((r) => r.policyType === policyType))
    .map(([reg]) => reg);

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackPolicyFill(policyType, orgContext, applicableRegulations);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a privacy and compliance policy expert. Generate professional, comprehensive policy content tailored to the organization's context. Ensure the policy is practical and implementable.`,
      userPrompt: `Generate a complete ${policyType.replace(/_/g, " ")} policy for the following organization:

Company: ${orgContext.companyName}
Industry: ${orgContext.industry}
Size: ${orgContext.size}
Data Types Processed: ${orgContext.dataTypes.join(", ")}
Operating Geographies: ${orgContext.geographies.join(", ")}
Risk Appetite: ${orgContext.riskAppetite || "medium"}
${orgContext.existingControls ? `Existing Controls: ${orgContext.existingControls.join(", ")}` : ""}

Template Description: ${template}
Applicable Regulations: ${applicableRegulations.join(", ")}

Provide JSON with:
- title: Policy title
- sections: Array of {heading, content} for each policy section
- customizationNotes: Array of notes about organization-specific adjustments made`,
      maxTokens: 2000,
      temperature: 0.6,
    });

    let parsed: {
      title?: string;
      sections?: { heading: string; content: string }[];
      customizationNotes?: string[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    const policyFillResult = {
      title:
        parsed.title ||
        `${policyType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())} Policy`,
      sections: parsed.sections || generateDefaultSections(policyType, orgContext),
      applicableRegulations,
      customizationNotes: parsed.customizationNotes || ["Policy generated with default structure"],
    };

    // Validate AI-generated policy fill content
    try {
      const fullContent = policyFillResult.sections
        .map((s) => `${s.heading}\n${s.content}`)
        .join("\n\n");
      const validation = await validatePolicyContent(fullContent, {
        aiService: "aiPolicyGap",
        contentType: "policy_auto_fill",
        contentId: policyType,
        minWordCount: 200,
        expectedSections: policyFillResult.sections.map((s) => s.heading),
      });
      if (validation.status === "failed") {
        logger.warn(
          `[aiPolicyGap] Policy fill validation failed for ${policyType}: score=${validation.overallScore}`,
        );
      }
    } catch (err) {
      logger.error("[aiPolicyGap] Policy fill validation error (non-blocking):", err);
    }

    // Cache for 1 hour (AI_SHORT) - org context may change
    await cache.set(cacheKey, policyFillResult, { ttl: CacheTTL.AI_SHORT });
    logger.info(`[aiPolicyGap] Cached policy fill for ${cacheKey}`);

    return policyFillResult;
  } catch (error) {
    logger.error("AI error in autoFillPolicySection:", error);
    return generateFallbackPolicyFill(policyType, orgContext, applicableRegulations);
  }
}

function generateFallbackPolicyFill(
  policyType: string,
  orgContext: OrgContext,
  applicableRegulations: string[],
): {
  title: string;
  sections: { heading: string; content: string }[];
  applicableRegulations: string[];
  customizationNotes: string[];
} {
  return {
    title: `${policyType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())} Policy`,
    sections: generateDefaultSections(policyType, orgContext),
    applicableRegulations,
    customizationNotes: [
      `Customized for ${orgContext.industry} industry`,
      `Reflects ${orgContext.size} organization size requirements`,
      `Addresses ${orgContext.geographies.join(", ")} jurisdictional requirements`,
    ],
  };
}

function generateDefaultSections(
  policyType: string,
  orgContext: OrgContext,
): { heading: string; content: string }[] {
  const titleCase = policyType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  return [
    {
      heading: "Purpose",
      content: `This policy establishes ${orgContext.companyName}'s commitment to ${titleCase.toLowerCase()} and defines the standards, procedures, and responsibilities for maintaining compliance with applicable regulations.`,
    },
    {
      heading: "Scope",
      content: `This policy applies to all employees, contractors, and third parties who access or process data on behalf of ${orgContext.companyName}. It covers operations in ${orgContext.geographies.join(", ")} and all data types including ${orgContext.dataTypes.join(", ")}.`,
    },
    {
      heading: "Policy Statements",
      content: `1. ${orgContext.companyName} will maintain appropriate ${titleCase.toLowerCase()} measures commensurate with risk.\n2. All activities will be documented and subject to regular review.\n3. Staff will receive appropriate training on ${titleCase.toLowerCase()} requirements.\n4. Compliance will be monitored and reported to management.`,
    },
    {
      heading: "Roles and Responsibilities",
      content: `- **Executive Leadership:** Accountable for policy approval and resource allocation\n- **Compliance Team:** Responsible for policy maintenance and monitoring\n- **Department Managers:** Ensure team compliance with policy requirements\n- **All Staff:** Adhere to policy requirements and report concerns`,
    },
    {
      heading: "Compliance Monitoring",
      content: `Compliance with this policy will be monitored through:\n- Regular audits and assessments\n- Automated monitoring where applicable\n- Staff attestations and training completion tracking\n- Incident and exception reporting`,
    },
    {
      heading: "Review and Updates",
      content: `This policy will be reviewed annually or when:\n- Significant regulatory changes occur\n- Major organizational changes affect policy applicability\n- Incidents indicate policy deficiencies\n- New technologies or processes are introduced`,
    },
  ];
}

export async function generateControlImplementationGuidance(controlId: string): Promise<{
  controlId: string;
  title: string;
  overview: string;
  implementationSteps: {
    step: number;
    title: string;
    description: string;
    estimatedEffort: string;
    artifacts: string[];
  }[];
  technicalConsiderations: string[];
  commonPitfalls: string[];
  successCriteria: string[];
}> {
  // Check cache first (control guidance is static)
  const cacheKey = CacheKeys.aiControlGuidance(controlId);
  const cached = await cache.get<{
    controlId: string;
    title: string;
    overview: string;
    implementationSteps: {
      step: number;
      title: string;
      description: string;
      estimatedEffort: string;
      artifacts: string[];
    }[];
    technicalConsiderations: string[];
    commonPitfalls: string[];
    successCriteria: string[];
  }>(cacheKey);
  if (cached) {
    logger.info(`[aiPolicyGap] Cache hit for control guidance ${cacheKey}`);
    return cached;
  }

  const matchingRequirements = Object.entries(REGULATION_REQUIREMENTS).flatMap(([reg, reqs]) =>
    reqs.filter((r) => r.code === controlId).map((r) => ({ regulation: reg, ...r })),
  );

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackGuidance(controlId, matchingRequirements);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance implementation consultant. Provide practical, step-by-step guidance for implementing security and privacy controls. Focus on actionable steps with clear deliverables.`,
      userPrompt: `Generate implementation guidance for control: ${controlId}

${
  matchingRequirements.length > 0
    ? `Related requirements:
${matchingRequirements.map((r) => `- ${r.regulation} ${r.code}: ${r.description}`).join("\n")}
Required evidence: ${matchingRequirements.flatMap((r) => r.evidenceRequired || []).join(", ")}`
    : ""
}

Provide JSON with:
- title: Control title
- overview: Brief description of what this control achieves
- implementationSteps: Array of {step, title, description, estimatedEffort, artifacts:[]}
- technicalConsiderations: Array of technical notes
- commonPitfalls: Array of things to avoid
- successCriteria: Array of measurable success indicators`,
      maxTokens: 1500,
      temperature: 0.5,
    });

    let parsed: {
      title?: string;
      overview?: string;
      implementationSteps?: {
        step: number;
        title: string;
        description: string;
        estimatedEffort: string;
        artifacts: string[];
      }[];
      technicalConsiderations?: string[];
      commonPitfalls?: string[];
      successCriteria?: string[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    const guidanceResult = {
      controlId,
      title: parsed.title || controlId,
      overview: parsed.overview || `Implementation guidance for ${controlId}`,
      implementationSteps: parsed.implementationSteps || generateDefaultSteps(controlId),
      technicalConsiderations: parsed.technicalConsiderations || [
        "Assess current infrastructure",
        "Plan for integration points",
      ],
      commonPitfalls: parsed.commonPitfalls || [
        "Insufficient documentation",
        "Skipping testing phase",
      ],
      successCriteria: parsed.successCriteria || [
        "Control fully operational",
        "Evidence collected",
        "Staff trained",
      ],
    };

    // Cache for 7 days (AI_LONG) - control guidance is static
    await cache.set(cacheKey, guidanceResult, { ttl: CacheTTL.AI_LONG });
    logger.info(`[aiPolicyGap] Cached control guidance for ${cacheKey}`);

    return guidanceResult;
  } catch (error) {
    logger.error("AI error in generateControlImplementationGuidance:", error);
    return generateFallbackGuidance(controlId, matchingRequirements);
  }
}

function generateFallbackGuidance(
  controlId: string,
  matchingRequirements: {
    regulation: string;
    code: string;
    description: string;
    policyType: string;
    evidenceRequired?: string[];
  }[],
): {
  controlId: string;
  title: string;
  overview: string;
  implementationSteps: {
    step: number;
    title: string;
    description: string;
    estimatedEffort: string;
    artifacts: string[];
  }[];
  technicalConsiderations: string[];
  commonPitfalls: string[];
  successCriteria: string[];
} {
  return {
    controlId,
    title: matchingRequirements[0]?.description || controlId,
    overview: `This control addresses ${matchingRequirements.map((r) => r.regulation).join(", ")} requirements for ${matchingRequirements[0]?.description || "compliance"}.`,
    implementationSteps: generateDefaultSteps(controlId),
    technicalConsiderations: [
      "Evaluate existing tools and infrastructure",
      "Plan for integration with current systems",
      "Consider automation opportunities",
      "Account for scalability requirements",
    ],
    commonPitfalls: [
      "Incomplete documentation of procedures",
      "Insufficient training for staff",
      "Neglecting to test controls before go-live",
      "Missing evidence collection processes",
    ],
    successCriteria: [
      "Control is operational and documented",
      "Evidence is being collected systematically",
      "Staff are trained and aware of responsibilities",
      "Monitoring is in place for control effectiveness",
    ],
  };
}

function generateDefaultSteps(
  controlId: string,
): {
  step: number;
  title: string;
  description: string;
  estimatedEffort: string;
  artifacts: string[];
}[] {
  return [
    {
      step: 1,
      title: "Assessment and Planning",
      description: "Evaluate current state, identify gaps, and create implementation plan",
      estimatedEffort: "1-2 weeks",
      artifacts: ["Gap assessment", "Implementation plan", "Resource requirements"],
    },
    {
      step: 2,
      title: "Policy and Procedure Development",
      description: "Create or update policies and procedures to support the control",
      estimatedEffort: "1-2 weeks",
      artifacts: ["Policy document", "Procedures", "Work instructions"],
    },
    {
      step: 3,
      title: "Technical Implementation",
      description: "Deploy technical controls and configure systems",
      estimatedEffort: "2-4 weeks",
      artifacts: ["Configuration documentation", "System settings", "Integration specs"],
    },
    {
      step: 4,
      title: "Testing and Validation",
      description: "Test control effectiveness and gather initial evidence",
      estimatedEffort: "1-2 weeks",
      artifacts: ["Test results", "Evidence samples", "Issue log"],
    },
    {
      step: 5,
      title: "Training and Communication",
      description: "Train staff and communicate new requirements",
      estimatedEffort: "1 week",
      artifacts: ["Training materials", "Attendance records", "Communication records"],
    },
    {
      step: 6,
      title: "Monitoring and Optimization",
      description: "Establish ongoing monitoring and continuous improvement",
      estimatedEffort: "Ongoing",
      artifacts: ["Monitoring dashboards", "Metrics reports", "Improvement log"],
    },
  ];
}

export async function adaptPolicyToRegulation(
  policyContent: string,
  targetRegulation: string,
): Promise<{
  adaptedContent: string;
  addedSections: string[];
  modifiedSections: string[];
  regulationSpecificNotes: string[];
  complianceMapping: { requirement: string; addressedBy: string }[];
}> {
  const regulationReqs = REGULATION_REQUIREMENTS[targetRegulation] || [];

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackAdaptation(policyContent, targetRegulation, regulationReqs);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a regulatory compliance specialist. Adapt existing policies to meet new regulatory requirements while preserving the original policy's intent and structure where possible.`,
      userPrompt: `Adapt this policy to comply with ${targetRegulation}:

Current Policy:
${policyContent.substring(0, 3000)}

${targetRegulation} Requirements:
${regulationReqs.map((r) => `- ${r.code}: ${r.description}`).join("\n")}

Provide JSON with:
- adaptedContent: The updated policy content
- addedSections: Array of new sections added
- modifiedSections: Array of sections that were modified
- regulationSpecificNotes: Array of ${targetRegulation}-specific considerations
- complianceMapping: Array of {requirement, addressedBy} showing how requirements are met`,
      maxTokens: 2500,
      temperature: 0.5,
    });

    let parsed: {
      adaptedContent?: string;
      addedSections?: string[];
      modifiedSections?: string[];
      regulationSpecificNotes?: string[];
      complianceMapping?: { requirement: string; addressedBy: string }[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    return {
      adaptedContent: parsed.adaptedContent || policyContent,
      addedSections: parsed.addedSections || [],
      modifiedSections: parsed.modifiedSections || [],
      regulationSpecificNotes: parsed.regulationSpecificNotes || [
        `Adapted for ${targetRegulation} compliance`,
      ],
      complianceMapping: parsed.complianceMapping || [],
    };
  } catch (error) {
    logger.error("AI error in adaptPolicyToRegulation:", error);
    return generateFallbackAdaptation(policyContent, targetRegulation, regulationReqs);
  }
}

function generateFallbackAdaptation(
  policyContent: string,
  targetRegulation: string,
  regulationReqs: { code: string; description: string; policyType: string }[],
): {
  adaptedContent: string;
  addedSections: string[];
  modifiedSections: string[];
  regulationSpecificNotes: string[];
  complianceMapping: { requirement: string; addressedBy: string }[];
} {
  const additionalSection = `

## ${targetRegulation} Compliance Addendum

This policy has been reviewed and updated to address ${targetRegulation} requirements:

${regulationReqs
  .map(
    (r) => `### ${r.code}: ${r.description}
This requirement is addressed through the procedures and controls defined in this policy.`,
  )
  .join("\n\n")}

**Review Date:** ${new Date().toISOString().split("T")[0]}
`;

  return {
    adaptedContent: policyContent + additionalSection,
    addedSections: [`${targetRegulation} Compliance Addendum`],
    modifiedSections: [],
    regulationSpecificNotes: regulationReqs.map((r) => `${r.code}: ${r.description}`),
    complianceMapping: regulationReqs.map((r) => ({
      requirement: `${r.code}: ${r.description}`,
      addressedBy: "Policy procedures and controls",
    })),
  };
}

// ============================================================================
// COMPLIANCE AUTO-ASSESSMENT FUNCTIONS
// ============================================================================

export async function assessControlImplementation(
  controlId: string,
  evidenceList: EvidenceItem[],
): Promise<ControlAssessment> {
  // Check cache first (assessment based on evidence hash)
  const evidenceHash = hashContent(JSON.stringify(evidenceList.map((e) => e.id).sort()));
  const cacheKey = CacheKeys.aiControlAssessment(controlId, evidenceHash);
  const cached = await cache.get<ControlAssessment>(cacheKey);
  if (cached) {
    logger.info(`[aiPolicyGap] Cache hit for control assessment ${cacheKey}`);
    return cached;
  }

  const matchingRequirements = Object.entries(REGULATION_REQUIREMENTS).flatMap(([reg, reqs]) =>
    reqs.filter((r) => r.code === controlId).map((r) => ({ regulation: reg, ...r })),
  );

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackAssessment(controlId, evidenceList, matchingRequirements);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance auditor assessing control implementation. Evaluate evidence objectively and provide a fair assessment of implementation status. Be specific about findings and actionable in recommendations.`,
      userPrompt: `Assess the implementation status of control ${controlId}:

Control Requirements:
${matchingRequirements
  .map(
    (r) => `- ${r.regulation} ${r.code}: ${r.description}
  Evidence needed: ${(r.evidenceRequired || []).join(", ")}`,
  )
  .join("\n")}

Provided Evidence:
${evidenceList
  .map(
    (e) => `- ${e.title} (${e.type}): ${e.description}
  Source: ${e.source}, Status: ${e.status}`,
  )
  .join("\n")}

Provide JSON with:
- implementationStatus: "implemented" | "partially_implemented" | "not_implemented" | "not_applicable"
- confidenceScore: 0-100 indicating confidence in assessment
- evidenceStrength: "strong" | "adequate" | "weak" | "none"
- findings: Array of specific findings
- recommendations: Array of actionable recommendations
- narrative: A paragraph suitable for an audit report`,
      maxTokens: 1200,
      temperature: 0.3,
    });
    let parsed: Partial<ControlAssessment>;

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    const assessmentResult: ControlAssessment = {
      controlId,
      implementationStatus:
        (parsed.implementationStatus as ControlAssessment["implementationStatus"]) ||
        "partially_implemented",
      confidenceScore: parsed.confidenceScore ?? 50,
      evidenceStrength:
        (parsed.evidenceStrength as ControlAssessment["evidenceStrength"]) || "weak",
      findings: parsed.findings || ["Assessment completed with available evidence"],
      recommendations: parsed.recommendations || [
        "Gather additional evidence for higher confidence",
      ],
      narrative:
        parsed.narrative ||
        `Control ${controlId} has been assessed based on ${evidenceList.length} evidence items.`,
    };

    // Cache for 1 day (AI_MEDIUM) - assessments change with evidence
    await cache.set(cacheKey, assessmentResult, { ttl: CacheTTL.AI_MEDIUM });
    logger.info(`[aiPolicyGap] Cached control assessment for ${cacheKey}`);

    return assessmentResult;
  } catch (error) {
    logger.error("AI error in assessControlImplementation:", error);
    return generateFallbackAssessment(controlId, evidenceList, matchingRequirements);
  }
}

function generateFallbackAssessment(
  controlId: string,
  evidenceList: EvidenceItem[],
  matchingRequirements: {
    regulation: string;
    code: string;
    description: string;
    evidenceRequired?: string[];
  }[],
): ControlAssessment {
  const requiredEvidence = matchingRequirements.flatMap((r) => r.evidenceRequired || []);
  const hasEvidence = evidenceList.length > 0;
  const evidenceRatio =
    requiredEvidence.length > 0 ? evidenceList.length / requiredEvidence.length : 0;

  let status: ControlAssessment["implementationStatus"] = "not_implemented";
  let strength: ControlAssessment["evidenceStrength"] = "none";
  let confidence = 30;

  if (evidenceRatio >= 0.8) {
    status = "implemented";
    strength = "strong";
    confidence = 85;
  } else if (evidenceRatio >= 0.5) {
    status = "partially_implemented";
    strength = "adequate";
    confidence = 65;
  } else if (hasEvidence) {
    status = "partially_implemented";
    strength = "weak";
    confidence = 45;
  }

  return {
    controlId,
    implementationStatus: status,
    confidenceScore: confidence,
    evidenceStrength: strength,
    findings: [
      `${evidenceList.length} evidence items provided for ${requiredEvidence.length} requirements`,
      hasEvidence
        ? "Some evidence of control implementation exists"
        : "No evidence of control implementation found",
    ],
    recommendations: [
      ...(!hasEvidence ? ["Collect and document evidence of control implementation"] : []),
      ...(evidenceRatio < 0.8
        ? ["Gather additional evidence to demonstrate full implementation"]
        : []),
      "Ensure evidence is current and properly maintained",
    ],
    narrative: `Control ${controlId} has been assessed based on ${evidenceList.length} evidence items. ${status === "implemented" ? "The control appears to be fully implemented with adequate evidence." : status === "partially_implemented" ? "The control shows partial implementation; additional evidence or implementation work may be needed." : "The control does not appear to be implemented based on available evidence."}`,
  };
}

export async function generateComplianceNarrative(controlId: string): Promise<{
  controlId: string;
  executiveSummary: string;
  detailedNarrative: string;
  keyPoints: string[];
  auditReferences: string[];
}> {
  // Check cache first (compliance narratives are static)
  const cacheKey = CacheKeys.aiComplianceNarrative(controlId);
  const cached = await cache.get<{
    controlId: string;
    executiveSummary: string;
    detailedNarrative: string;
    keyPoints: string[];
    auditReferences: string[];
  }>(cacheKey);
  if (cached) {
    logger.info(`[aiPolicyGap] Cache hit for compliance narrative ${cacheKey}`);
    return cached;
  }

  const matchingRequirements = Object.entries(REGULATION_REQUIREMENTS).flatMap(([reg, reqs]) =>
    reqs.filter((r) => r.code === controlId).map((r) => ({ regulation: reg, ...r })),
  );

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI) {
    return generateFallbackNarrative(controlId, matchingRequirements);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance documentation specialist. Write professional, audit-ready narratives that clearly explain how controls meet regulatory requirements. Use formal language suitable for regulatory submissions.`,
      userPrompt: `Generate an audit-ready compliance narrative for control ${controlId}:

Applicable Requirements:
${matchingRequirements.map((r) => `- ${r.regulation} ${r.code}: ${r.description}`).join("\n")}

Provide JSON with:
- executiveSummary: 2-3 sentence summary for executives
- detailedNarrative: 2-3 paragraph narrative suitable for audit documentation
- keyPoints: Array of key compliance points
- auditReferences: Array of relevant audit standards or frameworks`,
      maxTokens: 1000,
      temperature: 0.5,
    });

    let parsed: {
      executiveSummary?: string;
      detailedNarrative?: string;
      keyPoints?: string[];
      auditReferences?: string[];
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      parsed = {};
    }

    const narrativeResult = {
      controlId,
      executiveSummary:
        parsed.executiveSummary || `Control ${controlId} addresses key compliance requirements.`,
      detailedNarrative:
        parsed.detailedNarrative ||
        `This control implements measures to meet regulatory requirements as defined in ${matchingRequirements.map((r) => r.regulation).join(", ")}.`,
      keyPoints: parsed.keyPoints || matchingRequirements.map((r) => r.description),
      auditReferences:
        parsed.auditReferences || matchingRequirements.map((r) => `${r.regulation} ${r.code}`),
    };

    // Cache for 7 days (AI_LONG) - compliance narratives are static
    await cache.set(cacheKey, narrativeResult, { ttl: CacheTTL.AI_LONG });
    logger.info(`[aiPolicyGap] Cached compliance narrative for ${cacheKey}`);

    return narrativeResult;
  } catch (error) {
    logger.error("AI error in generateComplianceNarrative:", error);
    return generateFallbackNarrative(controlId, matchingRequirements);
  }
}

function generateFallbackNarrative(
  controlId: string,
  matchingRequirements: { regulation: string; code: string; description: string }[],
): {
  controlId: string;
  executiveSummary: string;
  detailedNarrative: string;
  keyPoints: string[];
  auditReferences: string[];
} {
  const regulations = Array.from(new Set(matchingRequirements.map((r) => r.regulation)));

  return {
    controlId,
    executiveSummary: `Control ${controlId} implements measures to address ${regulations.join(", ")} requirements. The control provides comprehensive coverage of ${matchingRequirements[0]?.description || "compliance requirements"}.`,
    detailedNarrative: `This control has been implemented to meet regulatory requirements across ${regulations.join(", ")} frameworks. The implementation includes documented procedures, technical controls, and ongoing monitoring to ensure continued compliance.

The control specifically addresses: ${matchingRequirements.map((r) => `${r.code} (${r.description})`).join("; ")}. Evidence of implementation is maintained and available for audit review.

Regular assessments are conducted to verify control effectiveness and identify opportunities for improvement. Any deficiencies are tracked and remediated according to established procedures.`,
    keyPoints: matchingRequirements.map((r) => `${r.regulation} ${r.code}: ${r.description}`),
    auditReferences: [
      ...matchingRequirements.map((r) => `${r.regulation} ${r.code}`),
      "Internal Audit Procedures",
      "Evidence Repository",
    ],
  };
}

export async function predictControlGaps(orgProfile: OrgContext): Promise<ControlGapPrediction[]> {
  const predictions: ControlGapPrediction[] = [];

  const relevantRegulations = determineRelevantRegulations(orgProfile);

  for (const regulation of relevantRegulations) {
    const requirements = REGULATION_REQUIREMENTS[regulation] || [];

    for (const req of requirements) {
      const riskFactors = assessRiskFactors(req, orgProfile);

      if (riskFactors.probability > 0.3) {
        predictions.push({
          controlId: `${regulation}-${req.code}`,
          controlTitle: req.description,
          riskLevel:
            riskFactors.probability > 0.7
              ? "critical"
              : riskFactors.probability > 0.5
                ? "high"
                : "medium",
          predictedGapProbability: riskFactors.probability,
          reasoning: riskFactors.reasoning,
          preventiveActions: riskFactors.preventiveActions,
        });
      }
    }
  }

  const hasAnyAI =
    awsBedrockService.hasCredentials() ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!hasAnyAI || predictions.length > 0) {
    return predictions
      .sort((a, b) => b.predictedGapProbability - a.predictedGapProbability)
      .slice(0, 10);
  }

  try {
    const content = await invokeAI({
      systemPrompt: `You are a compliance risk analyst. Predict potential compliance gaps based on organizational profile and industry trends. Focus on practical, actionable predictions.`,
      userPrompt: `Predict potential compliance control gaps for this organization:

Company: ${orgProfile.companyName}
Industry: ${orgProfile.industry}
Size: ${orgProfile.size}
Data Types: ${orgProfile.dataTypes.join(", ")}
Geographies: ${orgProfile.geographies.join(", ")}
Risk Appetite: ${orgProfile.riskAppetite || "medium"}
Existing Controls: ${orgProfile.existingControls?.join(", ") || "Not specified"}

Applicable Regulations: ${relevantRegulations.join(", ")}

Provide JSON array with top 10 predictions, each containing:
- controlId: Regulation-code format
- controlTitle: Description
- riskLevel: "critical" | "high" | "medium" | "low"
- predictedGapProbability: 0-1
- reasoning: Why this gap is likely
- preventiveActions: Array of actions to prevent the gap`,
      maxTokens: 1500,
      temperature: 0.5,
    });

    let parsed: ControlGapPrediction[];

    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      parsed = [];
    }

    return parsed.slice(0, 10);
  } catch (error) {
    logger.error("AI error in predictControlGaps:", error);
    return predictions.slice(0, 10);
  }
}

function determineRelevantRegulations(orgProfile: OrgContext): string[] {
  const regulations: string[] = [];

  if (orgProfile.geographies.some((g) => ["EU", "Europe", "Germany", "France", "UK"].includes(g))) {
    regulations.push("GDPR", "NIS2");
  }
  if (orgProfile.geographies.some((g) => ["US", "California", "USA"].includes(g))) {
    regulations.push("CCPA");
  }
  if (orgProfile.industry === "healthcare" || orgProfile.dataTypes.includes("health")) {
    regulations.push("HIPAA");
  }
  if (orgProfile.industry === "financial" || orgProfile.industry === "fintech") {
    regulations.push("SOC2", "DORA", "PCI-DSS");
  }
  if (orgProfile.industry === "crypto" || orgProfile.industry === "blockchain") {
    regulations.push("MiCA", "DORA");
  }
  if (orgProfile.dataTypes.includes("AI") || orgProfile.industry === "AI") {
    regulations.push("EU_AI_Act");
  }

  if (regulations.length === 0) {
    regulations.push("GDPR", "SOC2");
  }

  return Array.from(new Set(regulations));
}

function assessRiskFactors(
  req: { code: string; description: string; policyType: string; evidenceRequired?: string[] },
  orgProfile: OrgContext,
): { probability: number; reasoning: string; preventiveActions: string[] } {
  let probability = 0.3;
  const reasoningParts: string[] = [];
  const preventiveActions: string[] = [];

  if (orgProfile.size === "startup") {
    probability += 0.2;
    reasoningParts.push("Startups often lack formal compliance processes");
    preventiveActions.push("Establish foundational compliance framework early");
  }

  if (!orgProfile.existingControls || orgProfile.existingControls.length < 5) {
    probability += 0.15;
    reasoningParts.push("Limited existing controls increase gap likelihood");
    preventiveActions.push("Conduct comprehensive control gap assessment");
  }

  if (orgProfile.riskAppetite === "high") {
    probability += 0.1;
    reasoningParts.push("High risk appetite may lead to control underinvestment");
    preventiveActions.push("Balance risk appetite with regulatory requirements");
  }

  const complexPolicyTypes = [
    "incident_response",
    "security_testing",
    "business_continuity",
    "vendor_management",
  ];
  if (complexPolicyTypes.includes(req.policyType)) {
    probability += 0.1;
    reasoningParts.push("Complex control requiring significant resources");
    preventiveActions.push("Allocate dedicated resources for implementation");
  }

  if ((req.evidenceRequired?.length || 0) > 3) {
    probability += 0.1;
    reasoningParts.push("High evidence requirements increase documentation burden");
    preventiveActions.push("Implement automated evidence collection where possible");
  }

  return {
    probability: Math.min(0.95, probability),
    reasoning: reasoningParts.join(". ") || "Standard compliance risk factors apply",
    preventiveActions:
      preventiveActions.length > 0 ? preventiveActions : ["Conduct regular compliance reviews"],
  };
}
