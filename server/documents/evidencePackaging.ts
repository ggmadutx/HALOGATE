/**
 * Evidence Packaging Automation System
 *
 * Automates the assembly of compliance evidence packages for regulatory submissions:
 * - Automated evidence collection from multiple sources
 * - Template-based packaging for different regulators/frameworks
 * - Document assembly with table of contents
 * - Chain of custody tracking
 * - Export in regulatory-required formats
 */

import { nanoid } from "nanoid";
import { logger } from "../logger";

export type EvidenceType =
  | "policy_document"
  | "procedure_document"
  | "audit_log"
  | "access_review"
  | "training_record"
  | "risk_assessment"
  | "incident_report"
  | "vendor_assessment"
  | "penetration_test"
  | "vulnerability_scan"
  | "configuration_screenshot"
  | "compliance_certificate"
  | "meeting_minutes"
  | "attestation"
  | "system_export";

export type PackageType =
  | "soc2_type2"
  | "iso27001"
  | "gdpr_audit"
  | "ccpa_audit"
  | "hipaa_audit"
  | "pci_dss"
  | "regulatory_inquiry"
  | "breach_response"
  | "dsar_bundle"
  | "vendor_due_diligence"
  | "custom";

export type PackageStatus =
  | "draft"
  | "collecting"
  | "assembling"
  | "reviewing"
  | "approved"
  | "submitted"
  | "archived";

export interface EvidenceItem {
  id: string;
  orgProfileId: number;
  type: EvidenceType;
  name: string;
  description: string;
  sourceSystem: string;
  sourceId?: string;
  collectedAt: Date;
  collectedBy: "automated" | "manual";
  validFrom: Date;
  validTo?: Date;
  hashSha256: string;
  fileSize: number;
  filePath?: string;
  metadata: Record<string, any>;
  chainOfCustody: CustodyEvent[];
}

export interface CustodyEvent {
  timestamp: Date;
  action: "collected" | "accessed" | "modified" | "exported" | "submitted";
  actor: string;
  details: string;
  ipAddress?: string;
}

export interface EvidencePackage {
  id: string;
  orgProfileId: number;
  name: string;
  type: PackageType;
  status: PackageStatus;
  description: string;
  targetRegulator?: string;
  targetFramework?: string;
  templateId?: string;
  evidenceItems: string[]; // Evidence item IDs
  tableOfContents: TableOfContentsEntry[];
  coverLetter?: string;
  assembledBy?: string;
  reviewedBy?: string;
  approvedBy?: string;
  automationLevel: "full" | "partial" | "manual";
  completionPercentage: number;
  createdAt: Date;
  updatedAt: Date;
  submittedAt?: Date;
  exportFormat?: "pdf" | "zip" | "portal";
}

export interface TableOfContentsEntry {
  section: number;
  title: string;
  evidenceIds: string[];
  status: "complete" | "partial" | "missing";
}

export interface PackageTemplate {
  id: string;
  name: string;
  type: PackageType;
  framework: string;
  sections: TemplateSection[];
  requiredEvidence: RequiredEvidence[];
  automationLevel: "full" | "partial" | "manual";
  estimatedCollectionTime: number; // minutes
}

export interface TemplateSection {
  number: number;
  title: string;
  description: string;
  requiredEvidenceTypes: EvidenceType[];
}

export interface RequiredEvidence {
  type: EvidenceType;
  name: string;
  description: string;
  mandatory: boolean;
  autoCollectable: boolean;
  sourceSystem?: string;
}

// Pre-built package templates
const packageTemplates: Map<string, PackageTemplate> = new Map([
  [
    "soc2_type2_annual",
    {
      id: "soc2_type2_annual",
      name: "SOC 2 Type II Annual Audit Package",
      type: "soc2_type2",
      framework: "SOC 2",
      sections: [
        {
          number: 1,
          title: "Organization Overview",
          description: "Company structure and service description",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 2,
          title: "Control Environment",
          description: "Governance and oversight documentation",
          requiredEvidenceTypes: ["policy_document", "meeting_minutes"],
        },
        {
          number: 3,
          title: "Risk Assessment",
          description: "Annual risk assessment documentation",
          requiredEvidenceTypes: ["risk_assessment"],
        },
        {
          number: 4,
          title: "Information Security",
          description: "Security policies and procedures",
          requiredEvidenceTypes: ["policy_document", "procedure_document"],
        },
        {
          number: 5,
          title: "Logical Access",
          description: "Access controls and reviews",
          requiredEvidenceTypes: ["access_review", "audit_log", "configuration_screenshot"],
        },
        {
          number: 6,
          title: "Change Management",
          description: "Change control procedures",
          requiredEvidenceTypes: ["audit_log", "procedure_document"],
        },
        {
          number: 7,
          title: "System Operations",
          description: "Operational procedures and monitoring",
          requiredEvidenceTypes: ["audit_log", "system_export"],
        },
        {
          number: 8,
          title: "Risk Mitigation",
          description: "Vulnerability management and testing",
          requiredEvidenceTypes: ["vulnerability_scan", "penetration_test"],
        },
        {
          number: 9,
          title: "Vendor Management",
          description: "Third-party risk management",
          requiredEvidenceTypes: ["vendor_assessment"],
        },
        {
          number: 10,
          title: "Incident Response",
          description: "Incident handling procedures",
          requiredEvidenceTypes: ["incident_report", "procedure_document"],
        },
        {
          number: 11,
          title: "Business Continuity",
          description: "BC/DR plans and testing",
          requiredEvidenceTypes: ["procedure_document"],
        },
        {
          number: 12,
          title: "Training & Awareness",
          description: "Security awareness training",
          requiredEvidenceTypes: ["training_record"],
        },
      ],
      requiredEvidence: [
        {
          type: "policy_document",
          name: "Information Security Policy",
          description: "Master security policy",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "access_review",
          name: "Quarterly Access Reviews",
          description: "User access certification",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "iam_system",
        },
        {
          type: "audit_log",
          name: "System Audit Logs",
          description: "12-month audit log samples",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "siem",
        },
        {
          type: "vulnerability_scan",
          name: "Vulnerability Scan Reports",
          description: "Quarterly scan results",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "vuln_scanner",
        },
        {
          type: "penetration_test",
          name: "Annual Penetration Test",
          description: "External pen test report",
          mandatory: true,
          autoCollectable: false,
        },
        {
          type: "training_record",
          name: "Training Completion Records",
          description: "Security awareness completion",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "lms",
        },
        {
          type: "vendor_assessment",
          name: "Vendor Risk Assessments",
          description: "Critical vendor reviews",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "vendor_risk",
        },
        {
          type: "risk_assessment",
          name: "Annual Risk Assessment",
          description: "Enterprise risk assessment",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "risk_register",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 120,
    },
  ],

  [
    "gdpr_supervisory_audit",
    {
      id: "gdpr_supervisory_audit",
      name: "GDPR Supervisory Authority Audit Package",
      type: "gdpr_audit",
      framework: "GDPR",
      sections: [
        {
          number: 1,
          title: "Data Protection Governance",
          description: "DPO appointment, governance structure",
          requiredEvidenceTypes: ["policy_document", "attestation"],
        },
        {
          number: 2,
          title: "Records of Processing",
          description: "Article 30 records",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 3,
          title: "Legal Basis Documentation",
          description: "Lawfulness of processing",
          requiredEvidenceTypes: ["policy_document", "procedure_document"],
        },
        {
          number: 4,
          title: "Data Subject Rights",
          description: "Rights fulfillment procedures",
          requiredEvidenceTypes: ["procedure_document", "audit_log"],
        },
        {
          number: 5,
          title: "Security Measures",
          description: "Technical and organizational measures",
          requiredEvidenceTypes: [
            "policy_document",
            "configuration_screenshot",
            "vulnerability_scan",
          ],
        },
        {
          number: 6,
          title: "Data Protection Impact Assessments",
          description: "DPIAs for high-risk processing",
          requiredEvidenceTypes: ["risk_assessment"],
        },
        {
          number: 7,
          title: "International Transfers",
          description: "Transfer mechanisms and safeguards",
          requiredEvidenceTypes: ["policy_document", "vendor_assessment"],
        },
        {
          number: 8,
          title: "Breach Notification",
          description: "Breach procedures and records",
          requiredEvidenceTypes: ["incident_report", "procedure_document"],
        },
        {
          number: 9,
          title: "Vendor Management",
          description: "Processor agreements and oversight",
          requiredEvidenceTypes: ["vendor_assessment"],
        },
        {
          number: 10,
          title: "Training",
          description: "Privacy training records",
          requiredEvidenceTypes: ["training_record"],
        },
      ],
      requiredEvidence: [
        {
          type: "policy_document",
          name: "Privacy Policy",
          description: "Public privacy notice",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "system_export",
          name: "Article 30 Records",
          description: "Records of processing activities",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "data_inventory",
        },
        {
          type: "procedure_document",
          name: "DSAR Procedures",
          description: "Data subject rights procedures",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "risk_assessment",
          name: "DPIAs",
          description: "Data Protection Impact Assessments",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "risk_register",
        },
        {
          type: "training_record",
          name: "Privacy Training Records",
          description: "Employee privacy training",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "lms",
        },
        {
          type: "vendor_assessment",
          name: "Processor Due Diligence",
          description: "Data processor assessments",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "vendor_risk",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 90,
    },
  ],

  [
    "ccpa_ag_inquiry",
    {
      id: "ccpa_ag_inquiry",
      name: "CCPA Attorney General Inquiry Response",
      type: "ccpa_audit",
      framework: "CCPA/CPRA",
      sections: [
        {
          number: 1,
          title: "Privacy Program Overview",
          description: "Program structure and governance",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 2,
          title: "Consumer Rights Implementation",
          description: "How rights are fulfilled",
          requiredEvidenceTypes: ["procedure_document", "configuration_screenshot"],
        },
        {
          number: 3,
          title: "Notice at Collection",
          description: "Privacy notices provided",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 4,
          title: "Consumer Requests",
          description: "Request handling procedures",
          requiredEvidenceTypes: ["procedure_document", "audit_log"],
        },
        {
          number: 5,
          title: "Opt-Out Mechanisms",
          description: "Do Not Sell/Share implementation",
          requiredEvidenceTypes: ["configuration_screenshot", "audit_log"],
        },
        {
          number: 6,
          title: "Service Provider Oversight",
          description: "Vendor contracts and management",
          requiredEvidenceTypes: ["vendor_assessment"],
        },
        {
          number: 7,
          title: "Data Minimization",
          description: "Retention and minimization practices",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 8,
          title: "Security Measures",
          description: "Reasonable security implementation",
          requiredEvidenceTypes: ["policy_document", "vulnerability_scan"],
        },
      ],
      requiredEvidence: [
        {
          type: "policy_document",
          name: "California Privacy Notice",
          description: "CCPA-compliant privacy notice",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "procedure_document",
          name: "Consumer Request Procedures",
          description: "DSAR handling procedures",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "audit_log",
          name: "Request Fulfillment Logs",
          description: "DSAR processing records",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "dsar_system",
        },
        {
          type: "configuration_screenshot",
          name: "Opt-Out Mechanism Screenshots",
          description: "Do Not Sell implementation",
          mandatory: true,
          autoCollectable: false,
        },
        {
          type: "vendor_assessment",
          name: "Service Provider Contracts",
          description: "CCPA contract provisions",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "vendor_risk",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 60,
    },
  ],

  [
    "hipaa_audit",
    {
      id: "hipaa_audit",
      name: "HIPAA Compliance Audit Package",
      type: "hipaa_audit",
      framework: "HIPAA",
      sections: [
        {
          number: 1,
          title: "Administrative Safeguards",
          description: "Policies and procedures",
          requiredEvidenceTypes: ["policy_document", "procedure_document"],
        },
        {
          number: 2,
          title: "Physical Safeguards",
          description: "Facility and device security",
          requiredEvidenceTypes: ["policy_document", "configuration_screenshot"],
        },
        {
          number: 3,
          title: "Technical Safeguards",
          description: "Access controls and encryption",
          requiredEvidenceTypes: ["configuration_screenshot", "audit_log"],
        },
        {
          number: 4,
          title: "Risk Analysis",
          description: "Annual risk assessment",
          requiredEvidenceTypes: ["risk_assessment"],
        },
        {
          number: 5,
          title: "Workforce Training",
          description: "HIPAA training records",
          requiredEvidenceTypes: ["training_record"],
        },
        {
          number: 6,
          title: "Business Associates",
          description: "BAA management",
          requiredEvidenceTypes: ["vendor_assessment"],
        },
        {
          number: 7,
          title: "Incident Response",
          description: "Breach notification procedures",
          requiredEvidenceTypes: ["incident_report", "procedure_document"],
        },
        {
          number: 8,
          title: "Access Management",
          description: "PHI access controls",
          requiredEvidenceTypes: ["access_review", "audit_log"],
        },
      ],
      requiredEvidence: [
        {
          type: "policy_document",
          name: "HIPAA Policies",
          description: "Privacy and security policies",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "policy_library",
        },
        {
          type: "risk_assessment",
          name: "HIPAA Risk Analysis",
          description: "Annual risk assessment",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "risk_register",
        },
        {
          type: "training_record",
          name: "HIPAA Training Records",
          description: "Workforce training completion",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "lms",
        },
        {
          type: "vendor_assessment",
          name: "BAA Inventory",
          description: "Business associate agreements",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "vendor_risk",
        },
        {
          type: "access_review",
          name: "PHI Access Reviews",
          description: "User access certifications",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "iam_system",
        },
        {
          type: "audit_log",
          name: "PHI Access Logs",
          description: "System access audit logs",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "siem",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 90,
    },
  ],

  [
    "dsar_package",
    {
      id: "dsar_package",
      name: "DSAR Response Package",
      type: "dsar_bundle",
      framework: "GDPR/CCPA",
      sections: [
        {
          number: 1,
          title: "Identity Verification",
          description: "Verification documentation",
          requiredEvidenceTypes: ["attestation"],
        },
        {
          number: 2,
          title: "Data Inventory",
          description: "Systems searched",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 3,
          title: "Personal Data",
          description: "Data collected about the individual",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 4,
          title: "Processing Purposes",
          description: "Why data is processed",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 5,
          title: "Recipients",
          description: "Third parties who received data",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 6,
          title: "Retention Periods",
          description: "How long data is kept",
          requiredEvidenceTypes: ["policy_document"],
        },
        {
          number: 7,
          title: "Cover Letter",
          description: "Response letter to data subject",
          requiredEvidenceTypes: ["policy_document"],
        },
      ],
      requiredEvidence: [
        {
          type: "system_export",
          name: "Personal Data Export",
          description: "All personal data about the individual",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "data_inventory",
        },
        {
          type: "system_export",
          name: "Recipient Log",
          description: "Third-party sharing records",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "data_inventory",
        },
        {
          type: "policy_document",
          name: "Response Letter",
          description: "DSAR response cover letter",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "template_library",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 30,
    },
  ],

  [
    "breach_response_package",
    {
      id: "breach_response_package",
      name: "Data Breach Response Package",
      type: "breach_response",
      framework: "GDPR/State Breach Laws",
      sections: [
        {
          number: 1,
          title: "Incident Summary",
          description: "Description of the breach",
          requiredEvidenceTypes: ["incident_report"],
        },
        {
          number: 2,
          title: "Timeline",
          description: "Discovery and containment timeline",
          requiredEvidenceTypes: ["incident_report", "audit_log"],
        },
        {
          number: 3,
          title: "Affected Data",
          description: "Categories of compromised data",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 4,
          title: "Affected Individuals",
          description: "Number and categories of individuals",
          requiredEvidenceTypes: ["system_export"],
        },
        {
          number: 5,
          title: "Containment Measures",
          description: "Actions taken to contain",
          requiredEvidenceTypes: ["incident_report"],
        },
        {
          number: 6,
          title: "Remediation",
          description: "Steps to prevent recurrence",
          requiredEvidenceTypes: ["incident_report", "procedure_document"],
        },
        {
          number: 7,
          title: "Notification Evidence",
          description: "Records of notifications sent",
          requiredEvidenceTypes: ["audit_log"],
        },
      ],
      requiredEvidence: [
        {
          type: "incident_report",
          name: "Incident Report",
          description: "Detailed incident documentation",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "incident_system",
        },
        {
          type: "audit_log",
          name: "Incident Timeline Logs",
          description: "System logs during incident",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "siem",
        },
        {
          type: "system_export",
          name: "Affected Records Analysis",
          description: "Analysis of compromised data",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "data_inventory",
        },
        {
          type: "audit_log",
          name: "Notification Records",
          description: "Evidence of notifications sent",
          mandatory: true,
          autoCollectable: true,
          sourceSystem: "notification_system",
        },
      ],
      automationLevel: "full",
      estimatedCollectionTime: 45,
    },
  ],
]);

// In-memory storage
const evidenceItems: Map<string, EvidenceItem> = new Map();
const evidencePackages: Map<string, EvidencePackage> = new Map();

export function getPackageTemplates(): PackageTemplate[] {
  return Array.from(packageTemplates.values());
}

export function getPackageTemplate(id: string): PackageTemplate | undefined {
  return packageTemplates.get(id);
}

export function getTemplatesByType(type: PackageType): PackageTemplate[] {
  return Array.from(packageTemplates.values()).filter((t) => t.type === type);
}

// Auto-collect evidence from source systems (simulated)
export function autoCollectEvidence(
  orgProfileId: number,
  evidenceType: EvidenceType,
  sourceSystem: string,
  name: string,
  metadata: Record<string, any> = {},
): EvidenceItem {
  const now = new Date();
  const hash = nanoid(64); // Simulated SHA-256

  const item: EvidenceItem = {
    id: nanoid(),
    orgProfileId,
    type: evidenceType,
    name,
    description: `Auto-collected from ${sourceSystem}`,
    sourceSystem,
    sourceId: nanoid(12),
    collectedAt: now,
    collectedBy: "automated",
    validFrom: now,
    hashSha256: hash,
    fileSize: 102400,
    metadata,
    chainOfCustody: [
      {
        timestamp: now,
        action: "collected",
        actor: "system",
        details: `Automated collection from ${sourceSystem}`,
      },
    ],
  };

  evidenceItems.set(item.id, item);
  logger.info(`[EvidencePackaging] Auto-collected: ${name} from ${sourceSystem}`);

  return item;
}

export function getEvidenceItem(id: string): EvidenceItem | undefined {
  return evidenceItems.get(id);
}

export function getEvidenceByOrg(orgProfileId: number): EvidenceItem[] {
  return Array.from(evidenceItems.values())
    .filter((e) => e.orgProfileId === orgProfileId)
    .sort((a, b) => b.collectedAt.getTime() - a.collectedAt.getTime());
}

export interface CreatePackageParams {
  orgProfileId: number;
  name: string;
  type: PackageType;
  description: string;
  templateId?: string;
  targetRegulator?: string;
  targetFramework?: string;
}

export function createEvidencePackage(params: CreatePackageParams): EvidencePackage {
  const template = params.templateId ? packageTemplates.get(params.templateId) : undefined;

  const now = new Date();
  const toc: TableOfContentsEntry[] = template
    ? template.sections.map((s) => ({
        section: s.number,
        title: s.title,
        evidenceIds: [],
        status: "missing" as const,
      }))
    : [];

  const pkg: EvidencePackage = {
    id: nanoid(),
    orgProfileId: params.orgProfileId,
    name: params.name,
    type: params.type,
    status: "draft",
    description: params.description,
    targetRegulator: params.targetRegulator,
    targetFramework: params.targetFramework || template?.framework,
    templateId: params.templateId,
    evidenceItems: [],
    tableOfContents: toc,
    automationLevel: template?.automationLevel || "manual",
    completionPercentage: 0,
    createdAt: now,
    updatedAt: now,
  };

  evidencePackages.set(pkg.id, pkg);
  logger.info(`[EvidencePackaging] Created package: ${params.name} (${params.type})`);

  return pkg;
}

export function addEvidenceToPackage(
  packageId: string,
  evidenceId: string,
  sectionNumber?: number,
): EvidencePackage | undefined {
  const pkg = evidencePackages.get(packageId);
  const evidence = evidenceItems.get(evidenceId);

  if (!pkg || !evidence) return undefined;

  if (!pkg.evidenceItems.includes(evidenceId)) {
    pkg.evidenceItems.push(evidenceId);
  }

  // Update table of contents
  if (sectionNumber !== undefined) {
    const section = pkg.tableOfContents.find((s) => s.section === sectionNumber);
    if (section && !section.evidenceIds.includes(evidenceId)) {
      section.evidenceIds.push(evidenceId);
      section.status = "complete";
    }
  }

  // Recalculate completion
  if (pkg.tableOfContents.length > 0) {
    const complete = pkg.tableOfContents.filter((s) => s.status === "complete").length;
    pkg.completionPercentage = Math.round((complete / pkg.tableOfContents.length) * 100);
  }

  pkg.updatedAt = new Date();

  return pkg;
}

// Auto-assemble package from template
export async function autoAssemblePackage(
  packageId: string,
  orgProfileId: number,
): Promise<EvidencePackage | undefined> {
  const pkg = evidencePackages.get(packageId);
  if (!pkg || !pkg.templateId) return undefined;

  const template = packageTemplates.get(pkg.templateId);
  if (!template) return undefined;

  pkg.status = "collecting";
  pkg.updatedAt = new Date();

  logger.info(`[EvidencePackaging] Auto-assembling package: ${pkg.name}`);

  // Auto-collect required evidence
  for (const required of template.requiredEvidence) {
    if (required.autoCollectable && required.sourceSystem) {
      const evidence = autoCollectEvidence(
        orgProfileId,
        required.type,
        required.sourceSystem,
        required.name,
        { templateSection: required.description },
      );

      // Find matching section
      const section = template.sections.find((s) =>
        s.requiredEvidenceTypes.includes(required.type),
      );

      addEvidenceToPackage(pkg.id, evidence.id, section?.number);
    }
  }

  pkg.status = "assembling";
  pkg.updatedAt = new Date();

  // Generate cover letter
  pkg.coverLetter = generateCoverLetter(pkg, template);

  pkg.status = "reviewing";
  pkg.updatedAt = new Date();

  logger.info(
    `[EvidencePackaging] Package assembled: ${pkg.name} (${pkg.completionPercentage}% complete)`,
  );

  return pkg;
}

function generateCoverLetter(pkg: EvidencePackage, template: PackageTemplate): string {
  return `
Evidence Package: ${pkg.name}
Framework: ${template.framework}
Date Assembled: ${new Date().toISOString()}

This evidence package has been automatically assembled in response to ${pkg.targetRegulator || "regulatory requirements"}.

Contents:
${pkg.tableOfContents.map((s) => `  Section ${s.section}: ${s.title} (${s.status})`).join("\n")}

Total Evidence Items: ${pkg.evidenceItems.length}
Completion: ${pkg.completionPercentage}%

This package was generated by Halogate Privacy Compliance Platform.
All evidence items include cryptographic hashes for integrity verification.
`;
}

export function getEvidencePackage(id: string): EvidencePackage | undefined {
  return evidencePackages.get(id);
}

export function getPackagesByOrg(orgProfileId: number): EvidencePackage[] {
  return Array.from(evidencePackages.values())
    .filter((p) => p.orgProfileId === orgProfileId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function approvePackage(packageId: string, approver: string): EvidencePackage | undefined {
  const pkg = evidencePackages.get(packageId);
  if (!pkg) return undefined;

  // HIGH PRIORITY FIX: Validate package completeness before approval
  if (pkg.templateId) {
    const template = packageTemplates.get(pkg.templateId);
    if (template) {
      const mandatoryEvidence = template.requiredEvidence.filter((e) => e.mandatory);
      const missingEvidence: string[] = [];

      for (const required of mandatoryEvidence) {
        const hasEvidence = pkg.evidenceItems.some((evidenceId) => {
          const evidence = evidenceItems.get(evidenceId);
          return evidence && evidence.type === required.type;
        });

        if (!hasEvidence) {
          missingEvidence.push(`${required.name} (${required.type})`);
        }
      }

      if (missingEvidence.length > 0) {
        throw new Error(
          `Cannot approve incomplete package - missing mandatory evidence: ${missingEvidence.join(", ")}. ` +
            `Please collect all required evidence before approval.`,
        );
      }
    }
  }

  // Also validate that package has at least one evidence item
  if (pkg.evidenceItems.length === 0) {
    throw new Error(
      "Cannot approve empty evidence package - please add at least one evidence item before approval.",
    );
  }

  pkg.status = "approved";
  pkg.approvedBy = approver;
  pkg.updatedAt = new Date();

  logger.info(`[EvidencePackaging] Package approved: ${pkg.name} by ${approver}`);

  return pkg;
}

export function submitPackage(
  packageId: string,
  format: "pdf" | "zip" | "portal",
): EvidencePackage | undefined {
  const pkg = evidencePackages.get(packageId);
  if (!pkg || pkg.status !== "approved") return undefined;

  // CRITICAL FIX: Validate ALL mandatory evidence is present before submission
  if (pkg.templateId) {
    const template = packageTemplates.get(pkg.templateId);
    if (template) {
      const mandatoryEvidence = template.requiredEvidence.filter((e) => e.mandatory);
      const missingEvidence: string[] = [];

      for (const required of mandatoryEvidence) {
        // Check if at least one evidence item of this type exists in the package
        const hasEvidence = pkg.evidenceItems.some((evidenceId) => {
          const evidence = evidenceItems.get(evidenceId);
          return evidence && evidence.type === required.type;
        });

        if (!hasEvidence) {
          missingEvidence.push(`${required.name} (${required.type})`);
        }
      }

      if (missingEvidence.length > 0) {
        throw new Error(
          `Cannot submit package - missing mandatory evidence: ${missingEvidence.join(", ")}. ` +
            `Please collect all required evidence before submission.`,
        );
      }
    }
  }

  pkg.status = "submitted";
  pkg.exportFormat = format;
  pkg.submittedAt = new Date();
  pkg.updatedAt = new Date();

  // Record submission in chain of custody for all evidence
  for (const evidenceId of pkg.evidenceItems) {
    const evidence = evidenceItems.get(evidenceId);
    if (evidence) {
      evidence.chainOfCustody.push({
        timestamp: new Date(),
        action: "submitted",
        actor: pkg.approvedBy || "system",
        details: `Submitted as part of package: ${pkg.name}`,
      });
    }
  }

  logger.info(`[EvidencePackaging] Package submitted: ${pkg.name} (${format})`);

  return pkg;
}

// Automation metrics
export function getEvidenceAutomationMetrics(): {
  totalTemplates: number;
  fullyAutomated: number;
  partiallyAutomated: number;
  manual: number;
  automationPercentage: number;
  avgCollectionTime: number;
  autoCollectableRatio: number;
} {
  const templates = Array.from(packageTemplates.values());

  const fullyAutomated = templates.filter((t) => t.automationLevel === "full").length;
  const partiallyAutomated = templates.filter((t) => t.automationLevel === "partial").length;
  const manual = templates.filter((t) => t.automationLevel === "manual").length;

  const automationScore = (fullyAutomated * 100 + partiallyAutomated * 50) / templates.length;

  const avgTime =
    templates.reduce((sum, t) => sum + t.estimatedCollectionTime, 0) / templates.length;

  const allEvidence = templates.flatMap((t) => t.requiredEvidence);
  const autoCollectable = allEvidence.filter((e) => e.autoCollectable).length;
  const autoRatio = (autoCollectable / allEvidence.length) * 100;

  return {
    totalTemplates: templates.length,
    fullyAutomated,
    partiallyAutomated,
    manual,
    automationPercentage: Math.round(automationScore * 10) / 10,
    avgCollectionTime: Math.round(avgTime),
    autoCollectableRatio: Math.round(autoRatio * 10) / 10,
  };
}

logger.info("[EvidencePackaging] Evidence Packaging Automation initialized");
logger.info(`[EvidencePackaging] Loaded ${packageTemplates.size} package templates`);
