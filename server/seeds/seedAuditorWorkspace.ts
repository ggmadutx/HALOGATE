import { storage } from "../storage";
import { logger } from "../logger";
import type { InsertEvidencePackage, InsertAuditControlMapping } from "@shared/schema";

const DEMO_ORG_ID = "demo-org";

const DEMO_EVIDENCE_PACKAGES: InsertEvidencePackage[] = [
  {
    orgProfileId: DEMO_ORG_ID,
    name: "SOC 2 Type II Annual Audit Package",
    framework: "soc2_type2",
    status: "in_progress",
    controlsIncluded: ["CC1.1", "CC1.2", "CC2.1", "CC3.1", "CC5.1", "CC6.1", "CC7.1", "CC8.1"],
    evidenceCount: 47,
    auditPeriodStart: new Date("2025-01-01"),
    auditPeriodEnd: new Date("2025-12-31"),
    auditorFirm: "Ernst & Young",
    completionPercentage: 72,
  },
  {
    orgProfileId: DEMO_ORG_ID,
    name: "GDPR Compliance Evidence Bundle",
    framework: "gdpr",
    status: "draft",
    controlsIncluded: ["GDPR-5", "GDPR-6", "GDPR-13", "GDPR-25", "GDPR-32"],
    evidenceCount: 23,
    auditPeriodStart: new Date("2025-06-01"),
    auditPeriodEnd: new Date("2026-05-31"),
    auditorFirm: "Deloitte",
    completionPercentage: 35,
  },
  {
    orgProfileId: DEMO_ORG_ID,
    name: "ISO 27001:2022 Surveillance Audit",
    framework: "iso27001",
    status: "ready",
    controlsIncluded: ["A.5.1", "A.6.1", "A.7.1", "A.8.1", "A.8.9", "A.8.24"],
    evidenceCount: 62,
    auditPeriodStart: new Date("2025-03-01"),
    auditPeriodEnd: new Date("2025-08-31"),
    auditorFirm: "BSI Group",
    completionPercentage: 100,
  },
  {
    orgProfileId: DEMO_ORG_ID,
    name: "HIPAA Security Rule Assessment",
    framework: "hipaa",
    status: "draft",
    controlsIncluded: ["164.308", "164.310", "164.312", "164.314"],
    evidenceCount: 15,
    auditPeriodStart: new Date("2025-09-01"),
    auditPeriodEnd: new Date("2026-08-31"),
    auditorFirm: "PwC",
    completionPercentage: 18,
  },
  {
    orgProfileId: DEMO_ORG_ID,
    name: "PCI DSS v4.0 Annual Assessment",
    framework: "pci_dss",
    status: "submitted",
    controlsIncluded: ["PCI-1", "PCI-2", "PCI-3", "PCI-6", "PCI-8", "PCI-10"],
    evidenceCount: 38,
    auditPeriodStart: new Date("2024-10-01"),
    auditPeriodEnd: new Date("2025-09-30"),
    auditorFirm: "KPMG",
    completionPercentage: 95,
  },
];

const DEMO_AUDIT_CONTROL_MAPPINGS: InsertAuditControlMapping[] = [
  {
    framework: "soc2_type2",
    auditRequirement: "CC1.1",
    auditRequirementTitle: "COSO Principle 1 - Demonstrates Commitment to Integrity",
    rcsaControlIds: ["ctrl-integrity-001", "ctrl-ethics-001"],
    evidenceTypes: ["Code of conduct", "Ethics training records", "Background check procedures"],
    testingGuidance:
      "Review code of conduct, verify ethics training completion rates, sample background checks for new hires.",
  },
  {
    framework: "soc2_type2",
    auditRequirement: "CC5.1",
    auditRequirementTitle: "COSO Principle 10 - Selects and Develops Control Activities",
    rcsaControlIds: ["ctrl-access-001", "ctrl-change-001", "ctrl-monitor-001"],
    evidenceTypes: ["Access control policy", "Change management records", "Monitoring dashboards"],
    testingGuidance:
      "Review access provisioning procedures, sample change requests for proper approvals, verify monitoring alert configurations.",
  },
  {
    framework: "soc2_type2",
    auditRequirement: "CC6.1",
    auditRequirementTitle: "Logical and Physical Access Controls",
    rcsaControlIds: ["ctrl-access-002", "ctrl-mfa-001", "ctrl-encryption-001"],
    evidenceTypes: ["MFA configuration evidence", "Encryption at rest evidence", "Access reviews"],
    testingGuidance:
      "Verify MFA enforcement, test encryption configurations, review periodic access certifications.",
  },
  {
    framework: "iso27001",
    auditRequirement: "A.5.1",
    auditRequirementTitle: "Policies for Information Security",
    rcsaControlIds: ["ctrl-policy-001", "ctrl-governance-001"],
    evidenceTypes: ["IS policy document", "Management approval records", "Communication evidence"],
    testingGuidance:
      "Review policy content, verify management sign-off dates, confirm staff acknowledgment rates.",
  },
  {
    framework: "iso27001",
    auditRequirement: "A.8.24",
    auditRequirementTitle: "Use of Cryptography",
    rcsaControlIds: ["ctrl-encryption-001", "ctrl-key-mgmt-001"],
    evidenceTypes: ["Encryption policy", "Key management procedures", "Crypto inventory"],
    testingGuidance:
      "Review cryptographic controls inventory, verify key rotation schedule compliance, test TLS configurations.",
  },
  {
    framework: "gdpr",
    auditRequirement: "Art.25",
    auditRequirementTitle: "Data Protection by Design and Default",
    rcsaControlIds: ["ctrl-privacy-001", "ctrl-dpia-001"],
    evidenceTypes: ["DPIA reports", "Privacy impact assessments", "Design documentation"],
    testingGuidance:
      "Review DPIA methodology, verify privacy-by-design implementation in recent projects.",
  },
  {
    framework: "gdpr",
    auditRequirement: "Art.32",
    auditRequirementTitle: "Security of Processing",
    rcsaControlIds: ["ctrl-encryption-001", "ctrl-access-001", "ctrl-incident-001"],
    evidenceTypes: [
      "Technical measures documentation",
      "Organizational measures",
      "Incident response procedures",
    ],
    testingGuidance:
      "Verify encryption standards, review access controls, test incident response procedures.",
  },
  {
    framework: "hipaa",
    auditRequirement: "164.312(a)",
    auditRequirementTitle: "Access Control",
    rcsaControlIds: ["ctrl-access-003", "ctrl-emergency-001"],
    evidenceTypes: [
      "Access control procedures",
      "Unique user identification",
      "Emergency access procedures",
    ],
    testingGuidance:
      "Review unique user ID assignment, test emergency access procedures, verify automatic logoff settings.",
  },
  {
    framework: "pci_dss",
    auditRequirement: "Req-3",
    auditRequirementTitle: "Protect Stored Account Data",
    rcsaControlIds: ["ctrl-data-protect-001", "ctrl-key-mgmt-001"],
    evidenceTypes: ["Data retention policy", "Encryption evidence", "Key management procedures"],
    testingGuidance:
      "Verify stored data protection mechanisms, review data retention and disposal, test encryption key management.",
  },
  {
    framework: "pci_dss",
    auditRequirement: "Req-10",
    auditRequirementTitle: "Log and Monitor All Access",
    rcsaControlIds: ["ctrl-logging-001", "ctrl-monitor-001"],
    evidenceTypes: ["Audit logging configuration", "Log review procedures", "Alerting mechanisms"],
    testingGuidance:
      "Verify comprehensive logging, review log analysis procedures, test alerting for security events.",
  },
];

export async function seedAuditorWorkspaceData(): Promise<void> {
  try {
    const existingMappings = await storage.getAuditControlMappings();
    if (existingMappings.length === 0) {
      logger.info("[Seed] Seeding audit control mappings...");
      await storage.seedAuditControlMappings(DEMO_AUDIT_CONTROL_MAPPINGS);
      logger.info(`[Seed] Seeded ${DEMO_AUDIT_CONTROL_MAPPINGS.length} audit control mappings`);
    } else {
      logger.info(
        `[Seed] Audit control mappings already exist (${existingMappings.length} found), skipping`,
      );
    }

    const existingPackages = await storage.getEvidencePackages(DEMO_ORG_ID);
    if (existingPackages.length === 0) {
      logger.info("[Seed] Seeding demo evidence packages...");
      for (const pkg of DEMO_EVIDENCE_PACKAGES) {
        await storage.createEvidencePackage(pkg);
      }
      logger.info(`[Seed] Seeded ${DEMO_EVIDENCE_PACKAGES.length} demo evidence packages`);
    } else {
      logger.info(
        `[Seed] Demo evidence packages already exist (${existingPackages.length} found), skipping`,
      );
    }
  } catch (error) {
    logger.error("[Seed] Error seeding auditor workspace data:", error);
  }
}
