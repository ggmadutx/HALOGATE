import { db } from "../db";
import {
  evidenceControlLinks,
  evidenceRequirements,
  evidencePackages,
  evidenceItems,
  complianceControls,
} from "@shared/schema";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

interface EvidenceRequirementSeed {
  regulation: string;
  requirementCode: string;
  requirementDescription: string;
  evidenceCategory: string;
  frequency: "annual" | "quarterly" | "monthly" | "on_change" | "one_time";
}

interface EvidencePackageSeed {
  name: string;
  framework:
    | "soc2_type1"
    | "soc2_type2"
    | "iso27001"
    | "iso27701"
    | "pci_dss"
    | "hipaa"
    | "gdpr"
    | "ccpa"
    | "custom";
  auditorFirm: string;
  controlsIncluded: string[];
}

const evidenceRequirementsData: EvidenceRequirementSeed[] = [
  // SOC 2 Evidence Requirements
  {
    regulation: "SOC 2",
    requirementCode: "CC1.1",
    requirementDescription:
      "COSO Principle 1 - Demonstrates Commitment to Integrity and Ethical Values",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC1.2",
    requirementDescription: "COSO Principle 2 - Board Independence and Oversight",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC1.3",
    requirementDescription: "COSO Principle 3 - Management Structure and Authority",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC1.4",
    requirementDescription: "COSO Principle 4 - Commitment to Competence",
    evidenceCategory: "training_record",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC1.5",
    requirementDescription: "COSO Principle 5 - Accountability for Controls",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC2.1",
    requirementDescription: "Information Quality and Communication",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC2.2",
    requirementDescription: "Internal Communication of Control Information",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC2.3",
    requirementDescription: "External Communication of Security Commitments",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC3.1",
    requirementDescription: "Risk Assessment Process",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC3.2",
    requirementDescription: "Fraud Risk Assessment",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC3.3",
    requirementDescription: "Change Management Risk",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC3.4",
    requirementDescription: "Risk Mitigation Activities",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC4.1",
    requirementDescription: "Monitoring Activities",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC4.2",
    requirementDescription: "Deficiency Evaluation and Remediation",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC5.1",
    requirementDescription: "Control Environment Documentation",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC5.2",
    requirementDescription: "IT General Controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC5.3",
    releaseDescription: "Technology Controls Deployment",
    requirementDescription: "Technology Controls Deployment",
    evidenceCategory: "configuration",
    frequency: "on_change",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.1",
    requirementDescription: "Logical Access Security",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.2",
    requirementDescription: "Access Registration and Authorization",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.3",
    requirementDescription: "Access Removal Procedures",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.4",
    requirementDescription: "Physical Access Restrictions",
    evidenceCategory: "screenshot",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.5",
    requirementDescription: "Physical Security Monitoring",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.6",
    requirementDescription: "Logical Access Controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.7",
    requirementDescription: "Encryption and Key Management",
    evidenceCategory: "screenshot",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC6.8",
    requirementDescription: "Malware Prevention",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC7.1",
    requirementDescription: "Security Event Detection",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC7.2",
    requirementDescription: "Security Incident Response",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC7.3",
    requirementDescription: "Incident Recovery",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC7.4",
    requirementDescription: "Incident Communication",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC8.1",
    requirementDescription: "Change Management Controls",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC9.1",
    requirementDescription: "Risk Mitigation Through Insurance",
    evidenceCategory: "certificate",
    frequency: "annual",
  },
  {
    regulation: "SOC 2",
    requirementCode: "CC9.2",
    requirementDescription: "Vendor Risk Management",
    evidenceCategory: "assessment",
    frequency: "annual",
  },

  // ISO 27001 Evidence Requirements
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.1",
    requirementDescription: "Information Security Policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.2",
    requirementDescription: "Information Security Roles",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.3",
    requirementDescription: "Segregation of Duties",
    evidenceCategory: "screenshot",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.4",
    requirementDescription: "Management Responsibilities",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.5",
    requirementDescription: "Contact with Authorities",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.6",
    requirementDescription: "Contact with Special Interest Groups",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.7",
    requirementDescription: "Threat Intelligence",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.8",
    requirementDescription: "Information Security in Project Management",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.9",
    requirementDescription: "Inventory of Information Assets",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.10",
    requirementDescription: "Acceptable Use of Information Assets",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.11",
    requirementDescription: "Return of Assets",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.12",
    requirementDescription: "Classification of Information",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.13",
    requirementDescription: "Labeling of Information",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.14",
    requirementDescription: "Information Transfer",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.15",
    requirementDescription: "Access Control Policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.16",
    requirementDescription: "Identity Management",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.17",
    requirementDescription: "Authentication Information",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.18",
    requirementDescription: "Access Rights",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.19",
    requirementDescription: "Information Security in Supplier Relationships",
    evidenceCategory: "contract",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.20",
    requirementDescription: "Addressing Security in Supplier Agreements",
    evidenceCategory: "contract",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.21",
    requirementDescription: "Managing Security in ICT Supply Chain",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.22",
    requirementDescription: "Monitoring and Review of Supplier Services",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.23",
    requirementDescription: "Information Security for Cloud Services",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.24",
    requirementDescription: "Information Security Incident Management Planning",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.25",
    requirementDescription: "Assessment and Decision on Information Security Events",
    evidenceCategory: "procedure",
    frequency: "on_change",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.26",
    requirementDescription: "Response to Information Security Incidents",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.27",
    requirementDescription: "Learning from Information Security Incidents",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.28",
    requirementDescription: "Collection of Evidence",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.29",
    requirementDescription: "Information Security During Disruption",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "ISO 27001",
    requirementCode: "A.5.30",
    requirementDescription: "ICT Readiness for Business Continuity",
    evidenceCategory: "assessment",
    frequency: "annual",
  },

  // GDPR Evidence Requirements
  {
    regulation: "GDPR",
    requirementCode: "Art.5",
    requirementDescription: "Principles relating to processing of personal data",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.6",
    requirementDescription: "Lawfulness of processing documentation",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.7",
    requirementDescription: "Consent management records",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.9",
    requirementDescription: "Special category data processing records",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.12",
    requirementDescription: "Transparent communication procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.13",
    requirementDescription: "Privacy notice - direct collection",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.14",
    requirementDescription: "Privacy notice - indirect collection",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.15",
    requirementDescription: "Subject access request procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.17",
    requirementDescription: "Erasure request procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.20",
    requirementDescription: "Data portability procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.25",
    requirementDescription: "Data protection by design and default",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.28",
    requirementDescription: "Processor agreements",
    evidenceCategory: "contract",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.30",
    requirementDescription: "Records of processing activities",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.32",
    requirementDescription: "Security of processing evidence",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.33",
    requirementDescription: "Breach notification procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.35",
    requirementDescription: "Data Protection Impact Assessments",
    evidenceCategory: "assessment",
    frequency: "on_change",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.37",
    requirementDescription: "DPO designation documentation",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.44",
    requirementDescription: "Transfer impact assessments",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "GDPR",
    requirementCode: "Art.46",
    requirementDescription: "Standard contractual clauses",
    evidenceCategory: "contract",
    frequency: "annual",
  },

  // MiCA Evidence Requirements
  {
    regulation: "MiCA",
    requirementCode: "Art.4",
    requirementDescription: "Crypto-asset white paper",
    evidenceCategory: "document",
    frequency: "on_change",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.6",
    requirementDescription: "White paper notification to NCA",
    evidenceCategory: "document",
    frequency: "one_time",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.16",
    requirementDescription: "Authorization application documentation",
    evidenceCategory: "document",
    frequency: "one_time",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.35",
    requirementDescription: "Reserve asset management policies",
    evidenceCategory: "policy",
    frequency: "quarterly",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.45",
    requirementDescription: "Governance arrangements documentation",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.52",
    requirementDescription: "Conflicts of interest policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.54",
    requirementDescription: "Prudential requirements evidence",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.60",
    requirementDescription: "Custody and administration procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.65",
    requirementDescription: "Best execution policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.66",
    requirementDescription: "Order handling and execution records",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "MiCA",
    requirementCode: "Art.68",
    requirementDescription: "Market abuse prevention controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },

  // DORA Evidence Requirements
  {
    regulation: "DORA",
    requirementCode: "Art.5",
    requirementDescription: "ICT risk management framework",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.6",
    requirementDescription: "ICT governance documentation",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.7",
    requirementDescription: "ICT systems inventory",
    evidenceCategory: "document",
    frequency: "quarterly",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.8",
    requirementDescription: "ICT business continuity policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.9",
    requirementDescription: "Disaster recovery testing results",
    evidenceCategory: "audit_report",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.10",
    requirementDescription: "Backup and restoration procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.15",
    requirementDescription: "ICT-related incident classification",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.17",
    requirementDescription: "Incident reporting to authorities",
    evidenceCategory: "log",
    frequency: "on_change",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.24",
    requirementDescription: "Digital operational resilience testing",
    evidenceCategory: "audit_report",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.26",
    requirementDescription: "Threat-led penetration testing",
    evidenceCategory: "audit_report",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.28",
    requirementDescription: "ICT third-party risk management",
    evidenceCategory: "assessment",
    frequency: "annual",
  },
  {
    regulation: "DORA",
    requirementCode: "Art.30",
    requirementDescription: "ICT third-party service contracts",
    evidenceCategory: "contract",
    frequency: "annual",
  },

  // HIPAA Evidence Requirements
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(1)",
    requirementDescription: "Security Management Process",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(3)",
    requirementDescription: "Workforce Security Procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(4)",
    requirementDescription: "Information Access Management",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(5)",
    requirementDescription: "Security Awareness Training",
    evidenceCategory: "training_record",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(6)",
    requirementDescription: "Security Incident Procedures",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(7)",
    requirementDescription: "Contingency Plan",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.308(a)(8)",
    requirementDescription: "Evaluation",
    evidenceCategory: "audit_report",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.310(a)(1)",
    requirementDescription: "Facility Access Controls",
    evidenceCategory: "screenshot",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.310(b)",
    requirementDescription: "Workstation Use Policies",
    evidenceCategory: "policy",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.310(c)",
    requirementDescription: "Workstation Security",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.310(d)(1)",
    requirementDescription: "Device and Media Controls",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.312(a)(1)",
    requirementDescription: "Access Control",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.312(b)",
    requirementDescription: "Audit Controls",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.312(c)(1)",
    requirementDescription: "Integrity Controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.312(d)",
    requirementDescription: "Person/Entity Authentication",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "HIPAA",
    requirementCode: "164.312(e)(1)",
    requirementDescription: "Transmission Security",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },

  // PCI DSS Evidence Requirements
  {
    regulation: "PCI DSS",
    requirementCode: "1.1",
    requirementDescription: "Network Security Controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "2.1",
    requirementDescription: "Secure Configuration Standards",
    evidenceCategory: "document",
    frequency: "annual",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "3.1",
    requirementDescription: "Account Data Protection",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "4.1",
    requirementDescription: "Cryptographic Controls",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "5.1",
    requirementDescription: "Malware Protection",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "6.1",
    requirementDescription: "Secure Software Development",
    evidenceCategory: "procedure",
    frequency: "annual",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "7.1",
    requirementDescription: "Access Control",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "8.1",
    requirementDescription: "Identification and Authentication",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "9.1",
    requirementDescription: "Physical Access Restrictions",
    evidenceCategory: "screenshot",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "10.1",
    requirementDescription: "Logging and Monitoring",
    evidenceCategory: "log",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "11.1",
    requirementDescription: "Security Testing",
    evidenceCategory: "audit_report",
    frequency: "quarterly",
  },
  {
    regulation: "PCI DSS",
    requirementCode: "12.1",
    requirementDescription: "Information Security Policy",
    evidenceCategory: "policy",
    frequency: "annual",
  },
];

const evidencePackagesData: EvidencePackageSeed[] = [
  {
    name: "SOC 2 Type II Annual Audit Package 2025",
    framework: "soc2_type2",
    auditorFirm: "Deloitte",
    controlsIncluded: [
      "CC1.1",
      "CC1.2",
      "CC1.3",
      "CC1.4",
      "CC1.5",
      "CC2.1",
      "CC2.2",
      "CC2.3",
      "CC3.1",
      "CC3.2",
      "CC3.3",
      "CC3.4",
      "CC4.1",
      "CC4.2",
      "CC5.1",
      "CC5.2",
      "CC5.3",
      "CC6.1",
      "CC6.2",
      "CC6.3",
      "CC6.4",
      "CC6.5",
      "CC6.6",
      "CC6.7",
      "CC6.8",
      "CC7.1",
      "CC7.2",
      "CC7.3",
      "CC7.4",
      "CC8.1",
      "CC9.1",
      "CC9.2",
    ],
  },
  {
    name: "SOC 2 Type I Readiness Package",
    framework: "soc2_type1",
    auditorFirm: "PwC",
    controlsIncluded: [
      "CC1.1",
      "CC2.1",
      "CC3.1",
      "CC4.1",
      "CC5.1",
      "CC6.1",
      "CC6.6",
      "CC6.7",
      "CC7.1",
      "CC7.2",
      "CC8.1",
      "CC9.2",
    ],
  },
  {
    name: "ISO 27001 Certification Audit Package",
    framework: "iso27001",
    auditorFirm: "BSI",
    controlsIncluded: [
      "A.5.1",
      "A.5.2",
      "A.5.3",
      "A.5.4",
      "A.5.5",
      "A.5.9",
      "A.5.10",
      "A.5.12",
      "A.5.15",
      "A.5.16",
      "A.5.17",
      "A.5.18",
      "A.5.19",
      "A.5.20",
      "A.5.24",
      "A.5.26",
      "A.5.29",
      "A.5.30",
    ],
  },
  {
    name: "ISO 27701 Privacy Certification Package",
    framework: "iso27701",
    auditorFirm: "TÜV",
    controlsIncluded: [
      "Art.5",
      "Art.6",
      "Art.7",
      "Art.12",
      "Art.13",
      "Art.15",
      "Art.17",
      "Art.25",
      "Art.28",
      "Art.30",
      "Art.32",
      "Art.33",
      "Art.35",
    ],
  },
  {
    name: "GDPR Compliance Assessment Package",
    framework: "gdpr",
    auditorFirm: "KPMG",
    controlsIncluded: [
      "Art.5",
      "Art.6",
      "Art.7",
      "Art.9",
      "Art.12",
      "Art.13",
      "Art.14",
      "Art.15",
      "Art.17",
      "Art.20",
      "Art.25",
      "Art.28",
      "Art.30",
      "Art.32",
      "Art.33",
      "Art.35",
      "Art.37",
      "Art.44",
      "Art.46",
    ],
  },
  {
    name: "HIPAA Security Risk Assessment Package",
    framework: "hipaa",
    auditorFirm: "Ernst & Young",
    controlsIncluded: [
      "164.308(a)(1)",
      "164.308(a)(3)",
      "164.308(a)(4)",
      "164.308(a)(5)",
      "164.308(a)(6)",
      "164.308(a)(7)",
      "164.308(a)(8)",
      "164.310(a)(1)",
      "164.310(b)",
      "164.310(c)",
      "164.310(d)(1)",
      "164.312(a)(1)",
      "164.312(b)",
      "164.312(c)(1)",
      "164.312(d)",
      "164.312(e)(1)",
    ],
  },
  {
    name: "PCI DSS Level 1 Assessment Package",
    framework: "pci_dss",
    auditorFirm: "Coalfire",
    controlsIncluded: [
      "1.1",
      "2.1",
      "3.1",
      "4.1",
      "5.1",
      "6.1",
      "7.1",
      "8.1",
      "9.1",
      "10.1",
      "11.1",
      "12.1",
    ],
  },
  {
    name: "CCPA Consumer Rights Compliance Package",
    framework: "ccpa",
    auditorFirm: "BDO",
    controlsIncluded: [
      "1798.100",
      "1798.105",
      "1798.110",
      "1798.115",
      "1798.120",
      "1798.125",
      "1798.130",
      "1798.135",
      "1798.140",
      "1798.145",
      "1798.150",
      "1798.155",
    ],
  },
  {
    name: "MiCA Authorization Package - CASP",
    framework: "custom",
    auditorFirm: "Grant Thornton",
    controlsIncluded: [
      "Art.4",
      "Art.6",
      "Art.16",
      "Art.45",
      "Art.52",
      "Art.54",
      "Art.60",
      "Art.65",
      "Art.66",
      "Art.68",
    ],
  },
  {
    name: "DORA Operational Resilience Package",
    framework: "custom",
    auditorFirm: "Mazars",
    controlsIncluded: [
      "Art.5",
      "Art.6",
      "Art.7",
      "Art.8",
      "Art.9",
      "Art.10",
      "Art.15",
      "Art.17",
      "Art.24",
      "Art.26",
      "Art.28",
      "Art.30",
    ],
  },
];

const documentTypeToControlMapping: Record<string, string[]> = {
  policy: [
    "CC1.1",
    "CC5.1",
    "A.5.1",
    "A.5.10",
    "A.5.15",
    "Art.5",
    "164.308(a)(1)",
    "164.310(b)",
    "12.1",
  ],
  procedure: [
    "CC2.1",
    "CC3.3",
    "CC6.3",
    "CC7.2",
    "CC7.3",
    "CC8.1",
    "A.5.5",
    "A.5.8",
    "A.5.11",
    "A.5.12",
    "A.5.13",
    "A.5.14",
    "A.5.17",
    "A.5.24",
    "A.5.25",
    "A.5.26",
    "A.5.28",
    "A.5.29",
    "Art.12",
    "Art.15",
    "Art.17",
    "Art.20",
    "Art.33",
    "164.308(a)(3)",
    "164.308(a)(6)",
    "164.308(a)(7)",
    "164.310(d)(1)",
    "6.1",
  ],
  screenshot: [
    "CC4.1",
    "CC5.2",
    "CC6.1",
    "CC6.4",
    "CC6.5",
    "CC6.6",
    "CC6.7",
    "CC6.8",
    "A.5.3",
    "A.5.16",
    "A.5.18",
    "Art.32",
    "Art.68",
    "164.308(a)(4)",
    "164.310(a)(1)",
    "164.310(c)",
    "164.312(a)(1)",
    "164.312(c)(1)",
    "164.312(d)",
    "164.312(e)(1)",
    "1.1",
    "3.1",
    "4.1",
    "5.1",
    "7.1",
    "8.1",
    "9.1",
  ],
  audit_report: ["A.5.9", "Art.9", "Art.24", "Art.26", "164.308(a)(8)", "11.1"],
  training_record: ["CC1.4", "164.308(a)(5)"],
  certificate: ["CC9.1"],
  contract: ["A.5.19", "A.5.20", "Art.28", "Art.46", "Art.30"],
  assessment: [
    "CC3.1",
    "CC3.2",
    "CC9.2",
    "A.5.21",
    "A.5.23",
    "A.5.30",
    "Art.35",
    "Art.44",
    "Art.28",
  ],
  log: ["CC6.2", "CC7.1", "A.5.7", "Art.7", "Art.30", "Art.66", "Art.17", "164.312(b)", "10.1"],
  other: [
    "CC2.2",
    "CC2.3",
    "CC3.4",
    "CC4.2",
    "CC7.4",
    "A.5.2",
    "A.5.4",
    "A.5.6",
    "A.5.22",
    "A.5.27",
    "Art.6",
    "Art.9",
    "Art.13",
    "Art.14",
    "Art.25",
    "Art.37",
    "Art.4",
    "Art.6",
    "Art.16",
    "Art.35",
    "Art.45",
    "Art.54",
    "Art.5",
    "Art.6",
    "Art.7",
    "Art.8",
    "2.1",
  ],
};

export async function seedEvidenceControlLinks(): Promise<number> {
  logger.info("🔗 Seeding evidence-to-control links...");

  try {
    const existingLinks = await db
      .select({ count: sql<number>`count(*)` })
      .from(evidenceControlLinks);
    if (existingLinks[0]?.count > 0) {
      logger.info(
        `  ⏭️  Evidence control links already seeded (${existingLinks[0].count} found), skipping...`,
      );
      return 0;
    }

    const allEvidence = await db.select().from(evidenceItems).limit(500);

    let linksCreated = 0;

    for (const evidence of allEvidence) {
      const docType = evidence.documentType || "other";
      const controlIds =
        documentTypeToControlMapping[docType] || documentTypeToControlMapping["other"];

      const selectedControls = controlIds.slice(0, Math.min(3, controlIds.length));

      for (const controlId of selectedControls) {
        await db.insert(evidenceControlLinks).values({
          evidenceId: evidence.id,
          controlId: controlId,
          linkType: "primary",
          notes: `Auto-linked based on document type: ${docType}`,
        });
        linksCreated++;
      }
    }

    logger.info(`  ✅ Created ${linksCreated} evidence-to-control links`);
    return linksCreated;
  } catch (error: any) {
    logger.error("  ❌ Error seeding evidence control links:", error.message);
    throw error;
  }
}

export async function seedEvidenceRequirements(): Promise<number> {
  logger.info("📋 Seeding evidence requirements...");

  try {
    const existingReqs = await db
      .select({ count: sql<number>`count(*)` })
      .from(evidenceRequirements);
    if (existingReqs[0]?.count > 0) {
      logger.info(
        `  ⏭️  Evidence requirements already seeded (${existingReqs[0].count} found), skipping...`,
      );
      return 0;
    }

    let reqsCreated = 0;

    for (const req of evidenceRequirementsData) {
      const now = new Date();
      let nextDueDate: Date;

      switch (req.frequency) {
        case "monthly":
          nextDueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          break;
        case "quarterly":
          nextDueDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
          break;
        case "annual":
          nextDueDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
          break;
        case "on_change":
          nextDueDate = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
          break;
        default:
          nextDueDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      }

      const statuses = ["compliant", "compliant", "compliant", "due_soon", "not_started"];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)] as any;

      await db.insert(evidenceRequirements).values({
        regulation: req.regulation,
        requirementCode: req.requirementCode,
        requirementDescription: req.requirementDescription,
        evidenceCategory: req.evidenceCategory,
        frequency: req.frequency,
        lastCollectedDate:
          randomStatus === "compliant"
            ? new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000)
            : null,
        nextDueDate: nextDueDate,
        status: randomStatus,
      });
      reqsCreated++;
    }

    logger.info(`  ✅ Created ${reqsCreated} evidence requirements across 7 regulations`);
    return reqsCreated;
  } catch (error: any) {
    logger.error("  ❌ Error seeding evidence requirements:", error.message);
    throw error;
  }
}

export async function seedEvidencePackages(): Promise<number> {
  logger.info("📦 Seeding evidence packages...");

  try {
    const existingPackages = await db
      .select({ count: sql<number>`count(*)` })
      .from(evidencePackages);
    if (existingPackages[0]?.count > 0) {
      logger.info(
        `  ⏭️  Evidence packages already seeded (${existingPackages[0].count} found), skipping...`,
      );
      return 0;
    }

    let packagesCreated = 0;

    for (const pkg of evidencePackagesData) {
      const now = new Date();
      const startDate = new Date(now.getFullYear(), 0, 1);
      const endDate = new Date(now.getFullYear(), 11, 31);

      const statuses = ["draft", "in_progress", "ready", "submitted", "accepted"];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)] as any;

      const completionPercentage =
        randomStatus === "accepted"
          ? 100
          : randomStatus === "submitted"
            ? Math.floor(Math.random() * 10) + 90
            : randomStatus === "ready"
              ? Math.floor(Math.random() * 15) + 80
              : randomStatus === "in_progress"
                ? Math.floor(Math.random() * 40) + 30
                : Math.floor(Math.random() * 20);

      await db.insert(evidencePackages).values({
        orgProfileId: "demo-org",
        name: pkg.name,
        framework: pkg.framework,
        auditPeriodStart: startDate,
        auditPeriodEnd: endDate,
        status: randomStatus,
        auditorFirm: pkg.auditorFirm,
        controlsIncluded: pkg.controlsIncluded,
        evidenceCount: pkg.controlsIncluded.length * 3,
        completionPercentage: completionPercentage,
      });
      packagesCreated++;
    }

    logger.info(`  ✅ Created ${packagesCreated} evidence packages for major audit frameworks`);
    return packagesCreated;
  } catch (error: any) {
    logger.error("  ❌ Error seeding evidence packages:", error.message);
    throw error;
  }
}

export async function seedAllEvidenceAuditPrepData(): Promise<{
  links: number;
  requirements: number;
  packages: number;
}> {
  logger.info("\n🎯 Starting comprehensive evidence & audit prep seeding...\n");

  const links = await seedEvidenceControlLinks();
  const requirements = await seedEvidenceRequirements();
  const packages = await seedEvidencePackages();

  logger.info(`\n🎯 Evidence & Audit Prep seeding complete:`);
  logger.info(`   - ${links} evidence-to-control links`);
  logger.info(`   - ${requirements} evidence requirements`);
  logger.info(`   - ${packages} audit packages\n`);

  return { links, requirements, packages };
}
