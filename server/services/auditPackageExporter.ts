/**
 * Audit Package Exporter Service
 *
 * Generates comprehensive audit packages with evidence, policies, controls, findings, etc.
 */

import archiver from "archiver";
import { db } from "../db";
import {
  evidenceItems,
  policies,
  auditFindings,
  complianceControls,
  trainingProgress,
  vendorRegistry,
  evidenceControlLinks,
  users,
  orgProfiles
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

export interface AuditPackageOptions {
  orgId: number;
  framework?: string;
  includeEvidence?: boolean;
  includePolicies?: boolean;
  includeControls?: boolean;
  includeFindings?: boolean;
  includeTraining?: boolean;
  includeVendors?: boolean;
  format?: "zip" | "pdf";
}

export class AuditPackageExporter {
  async generatePackage(options: AuditPackageOptions): Promise<{
    stream: archiver.Archiver;
    metadata: any;
  }> {
    logger.info(`[AuditPackageExporter] Generating package for org ${options.orgId}`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    const metadata: any = {
      orgId: options.orgId,
      framework: options.framework || "all",
      generatedAt: new Date().toISOString(),
      sections: [],
      fileCount: 0,
    };

    try {
      // Get org profile
      const orgProfile = await db.query.orgProfiles.findFirst({
        where: eq(orgProfiles.id, String(options.orgId))
      });

      const orgName = orgProfile?.companyName || `Organization ${options.orgId}`;

      // Add README
      const readme = this.generateReadme(orgName, options);
      archive.append(readme, { name: "README.md" });
      metadata.fileCount++;

      // Evidence Library
      if (options.includeEvidence) {
        const evidenceData = await this.fetchEvidence(String(options.orgId), options.framework);
        if (evidenceData.length > 0) {
          archive.append(JSON.stringify(evidenceData, null, 2), {
            name: "evidence/evidence-library.json",
          });
          const evidenceMd = this.generateEvidenceMarkdown(evidenceData);
          archive.append(evidenceMd, { name: "evidence/evidence-summary.md" });
          metadata.sections.push({ name: "Evidence", count: evidenceData.length });
          metadata.fileCount += 2;
        }
      }

      // Policies
      if (options.includePolicies) {
        const policyData = await this.fetchPolicies(String(options.orgId), options.framework);
        if (policyData.length > 0) {
          archive.append(JSON.stringify(policyData, null, 2), {
            name: "policies/policies.json",
          });
          const policiesMd = this.generatePoliciesMarkdown(policyData);
          archive.append(policiesMd, { name: "policies/policies-summary.md" });
          metadata.sections.push({ name: "Policies", count: policyData.length });
          metadata.fileCount += 2;
        }
      }

      // Controls
      if (options.includeControls) {
        const controlsData = await this.fetchControls(String(options.orgId), options.framework);
        if (controlsData.length > 0) {
          archive.append(JSON.stringify(controlsData, null, 2), {
            name: "controls/controls.json",
          });
          const controlsMd = this.generateControlsMarkdown(controlsData);
          archive.append(controlsMd, { name: "controls/controls-summary.md" });
          metadata.sections.push({ name: "Controls", count: controlsData.length });
          metadata.fileCount += 2;
        }
      }

      // Audit Findings
      if (options.includeFindings) {
        const findingsData = await this.fetchFindings(String(options.orgId), options.framework);
        if (findingsData.length > 0) {
          archive.append(JSON.stringify(findingsData, null, 2), {
            name: "findings/audit-findings.json",
          });
          const findingsMd = this.generateFindingsMarkdown(findingsData);
          archive.append(findingsMd, { name: "findings/findings-summary.md" });
          metadata.sections.push({ name: "Findings", count: findingsData.length });
          metadata.fileCount += 2;
        }
      }

      // Training Records
      if (options.includeTraining) {
        const trainingData = await this.fetchTraining(String(options.orgId));
        if (trainingData.length > 0) {
          archive.append(JSON.stringify(trainingData, null, 2), {
            name: "training/training-records.json",
          });
          const trainingMd = this.generateTrainingMarkdown(trainingData);
          archive.append(trainingMd, { name: "training/training-summary.md" });
          metadata.sections.push({ name: "Training", count: trainingData.length });
          metadata.fileCount += 2;
        }
      }

      // Vendor Management
      if (options.includeVendors) {
        const vendorData = await this.fetchVendors(String(options.orgId));
        if (vendorData.length > 0) {
          archive.append(JSON.stringify(vendorData, null, 2), {
            name: "vendors/vendor-registry.json",
          });
          const vendorsMd = this.generateVendorsMarkdown(vendorData);
          archive.append(vendorsMd, { name: "vendors/vendors-summary.md" });
          metadata.sections.push({ name: "Vendors", count: vendorData.length });
          metadata.fileCount += 2;
        }
      }

      // Add manifest
      archive.append(JSON.stringify(metadata, null, 2), {
        name: "MANIFEST.json",
      });

      logger.info(`[AuditPackageExporter] Package generated with ${metadata.fileCount} files`);

      return {
        stream: archive,
        metadata,
      };
    } catch (error) {
      logger.error("[AuditPackageExporter] Error generating package:", error);
      // Return minimal package on error
      archive.append(`Error generating full package: ${error}\n\nPartial package generated.`, {
        name: "ERROR.txt",
      });
      return {
        stream: archive,
        metadata: { ...metadata, error: String(error) },
      };
    }
  }

  private generateReadme(orgName: string, options: AuditPackageOptions): string {
    return `# Audit Package - ${orgName}

Generated: ${new Date().toISOString()}
Framework: ${options.framework || "All Frameworks"}

## Contents

This package contains compliance documentation and evidence for audit purposes.

### Included Sections:
${options.includeEvidence ? "- Evidence Library\n" : ""}${options.includePolicies ? "- Policies\n" : ""}${options.includeControls ? "- Controls\n" : ""}${options.includeFindings ? "- Audit Findings\n" : ""}${options.includeTraining ? "- Training Records\n" : ""}${options.includeVendors ? "- Vendor Management\n" : ""}
## File Structure

- README.md - This file
- MANIFEST.json - Package metadata
- evidence/ - Evidence documentation
- policies/ - Policy documents
- controls/ - Control implementations
- findings/ - Audit findings and remediations
- training/ - Training completion records
- vendors/ - Vendor registry and agreements

## Usage

All JSON files contain structured data suitable for automated processing.
Markdown (.md) files provide human-readable summaries.

## Confidentiality Notice

This package contains confidential compliance documentation.
Protect accordingly and share only with authorized auditors and regulators.
`;
  }

  private async fetchEvidence(orgId: string, framework?: string) {
    const items = await db.query.evidenceItems.findMany({
      where: eq(evidenceItems.orgProfileId, orgId),
      with: {
        // Would include file references if available
      }
    });

    // Filter by framework if specified
    if (framework && framework !== "all") {
      return items.filter(item =>
        item.frameworks?.includes(framework) || !item.frameworks || item.frameworks.length === 0
      );
    }

    return items;
  }

  private async fetchPolicies(orgId: string, framework?: string) {
    const policyList = await db.query.policies.findMany({
      where: and(
        eq(policies.orgProfileId, orgId),
        eq(policies.status, "published")
      )
    });

    if (framework && framework !== "all") {
      return policyList.filter(policy =>
        policy.frameworks?.includes(framework) || !policy.frameworks || policy.frameworks.length === 0
      );
    }

    return policyList;
  }

  private async fetchControls(orgId: string, framework?: string) {
    const controls = await db.query.complianceControls.findMany({
      where: eq(complianceControls.orgProfileId, orgId)
    });

    if (framework && framework !== "all") {
      return controls.filter(control => control.framework === framework);
    }

    return controls;
  }

  private async fetchFindings(orgId: string, framework?: string) {
    const findings = await db.query.auditFindings.findMany({
      where: eq(auditFindings.orgProfileId, orgId)
    });

    // Framework filtering could be based on linked controls or source
    return findings;
  }

  private async fetchTraining(orgId: string) {
    const training = await db.query.trainingProgress.findMany({
      where: eq(trainingProgress.orgProfileId, orgId)
    });

    return training;
  }

  private async fetchVendors(orgId: string) {
    const vendors = await db.query.vendorRegistry.findMany({
      where: eq(vendorRegistry.orgProfileId, orgId)
    });

    return vendors;
  }

  private generateEvidenceMarkdown(data: any[]): string {
    return `# Evidence Library Summary

Total Items: ${data.length}

## Evidence Items

${data.map((item, idx) => `
### ${idx + 1}. ${item.title}

- **Type:** ${item.documentType || "N/A"}
- **Status:** ${item.status || "N/A"}
- **Frameworks:** ${item.frameworks?.join(", ") || "None specified"}
- **Uploaded:** ${item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
- **Expires:** ${item.expirationDate ? new Date(item.expirationDate).toLocaleDateString() : "N/A"}

${item.description || "No description provided."}
`).join("\n---\n")}
`;
  }

  private generatePoliciesMarkdown(data: any[]): string {
    return `# Policies Summary

Total Policies: ${data.length}

## Published Policies

${data.map((policy, idx) => `
### ${idx + 1}. ${policy.title}

- **Version:** ${policy.version || "1.0"}
- **Status:** ${policy.status}
- **Frameworks:** ${policy.frameworks?.join(", ") || "None"}
- **Published:** ${policy.publishedAt ? new Date(policy.publishedAt).toLocaleDateString() : "N/A"}

${policy.description || "No description provided."}
`).join("\n---\n")}
`;
  }

  private generateControlsMarkdown(data: any[]): string {
    return `# Controls Summary

Total Controls: ${data.length}

## Implemented Controls

${data.map((control, idx) => `
### ${idx + 1}. ${control.controlId}: ${control.controlName}

- **Framework:** ${control.framework}
- **Status:** ${control.implementationStatus}
- **Owner:** ${control.owner || "Unassigned"}

${control.implementationNotes || "No implementation notes."}
`).join("\n---\n")}
`;
  }

  private generateFindingsMarkdown(data: any[]): string {
    return `# Audit Findings Summary

Total Findings: ${data.length}
Open Findings: ${data.filter(f => f.status !== "verified_closed" && f.status !== "risk_accepted").length}

## Findings

${data.map((finding, idx) => `
### ${idx + 1}. ${finding.findingNumber}: ${finding.title}

- **Severity:** ${finding.severity}
- **Status:** ${finding.status}
- **Source:** ${finding.source}
- **Identified:** ${finding.identifiedAt ? new Date(finding.identifiedAt).toLocaleDateString() : "N/A"}
- **Due:** ${finding.targetRemediationDate ? new Date(finding.targetRemediationDate).toLocaleDateString() : "N/A"}

${finding.description}

${finding.remediationPlan ? `**Remediation Plan:**\n${finding.remediationPlan}` : ""}
`).join("\n---\n")}
`;
  }

  private generateTrainingMarkdown(data: any[]): string {
    return `# Training Records Summary

Total Records: ${data.length}
Completed: ${data.filter(t => t.status === "completed").length}

## Training Completions

${data.map((training, idx) => `
### ${idx + 1}. Training Progress ${training.id}

- **Employee:** ${training.userId}
- **Module:** ${training.moduleId}
- **Status:** ${training.status}
- **Started:** ${training.startedAt ? new Date(training.startedAt).toLocaleDateString() : "Not started"}
- **Completed:** ${training.completedAt ? new Date(training.completedAt).toLocaleDateString() : "In Progress"}
- **Due Date:** ${training.dueDate ? new Date(training.dueDate).toLocaleDateString() : "N/A"}
`).join("\n---\n")}
`;
  }

  private generateVendorsMarkdown(data: any[]): string {
    return `# Vendor Registry Summary

Total Vendors: ${data.length}
Active: ${data.filter(v => v.status === "active").length}

## Vendors

${data.map((vendor, idx) => `
### ${idx + 1}. ${vendor.vendorName}

- **Type:** ${vendor.vendorType}
- **Risk Level:** ${vendor.riskLevel}
- **Status:** ${vendor.status}
- **DPA Status:** ${vendor.dpaStatus}
- **Next Review:** ${vendor.nextReviewDate ? new Date(vendor.nextReviewDate).toLocaleDateString() : "N/A"}

${vendor.servicesProvided || "No services description."}
`).join("\n---\n")}
`;
  }
}

export const auditPackageExporter = new AuditPackageExporter();
