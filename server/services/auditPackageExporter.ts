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
  orgProfiles,
  governanceSignoffs
} from "@shared/schema";
import { eq, and, or, inArray, sql } from "drizzle-orm";
import { logger } from "../logger";

export interface AuditPackageOptions {
  orgId: string;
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
      const orgProfile = await db.query.orgProfiles.findFirst({
        where: eq(orgProfiles.id, String(options.orgId))
      });

      const orgName = orgProfile?.companyName || `Organization ${options.orgId}`;
      const orgIdVariants = [String(options.orgId), "1"];

      const readme = this.generateReadme(orgName, options);
      archive.append(readme, { name: "README.md" });
      metadata.fileCount++;

      if (options.includeEvidence) {
        const evidenceData = await this.fetchEvidence(orgIdVariants, options.framework);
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

      if (options.includePolicies) {
        const policyData = await this.fetchPolicies(orgIdVariants, options.framework);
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

      if (options.includeControls) {
        const controlsData = await this.fetchControls(options.framework);
        const controlLinks = await this.fetchControlEvidenceLinks();
        if (controlsData.length > 0) {
          archive.append(JSON.stringify(controlsData, null, 2), {
            name: "controls/controls.json",
          });
          const controlsMd = this.generateControlsMarkdown(controlsData);
          archive.append(controlsMd, { name: "controls/controls-summary.md" });
          metadata.sections.push({ name: "Controls", count: controlsData.length });
          metadata.fileCount += 2;

          if (controlLinks.length > 0) {
            const matrixMd = this.generateControlMatrix(controlsData, controlLinks);
            archive.append(matrixMd, { name: "controls/control-evidence-matrix.md" });
            archive.append(JSON.stringify(controlLinks, null, 2), {
              name: "controls/control-evidence-links.json",
            });
            metadata.fileCount += 2;
          }
        }
      }

      if (options.includeFindings) {
        const findingsData = await this.fetchFindings(orgIdVariants, options.framework);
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

      if (options.includeTraining) {
        const trainingData = await this.fetchTraining(orgIdVariants);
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

      if (options.includeVendors) {
        const vendorData = await this.fetchVendors(orgIdVariants);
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

      const signoffData = await this.fetchGovernanceSignoffs(orgIdVariants);
      if (signoffData.length > 0) {
        archive.append(JSON.stringify(signoffData, null, 2), {
          name: "governance/governance-signoffs.json",
        });
        const signoffMd = this.generateSignoffsMarkdown(signoffData);
        archive.append(signoffMd, { name: "governance/governance-summary.md" });
        metadata.sections.push({ name: "Governance Sign-offs", count: signoffData.length });
        metadata.fileCount += 2;
      }

      archive.append(JSON.stringify(metadata, null, 2), {
        name: "MANIFEST.json",
      });

      logger.info(`[AuditPackageExporter] Package generated with ${metadata.fileCount} files across ${metadata.sections.length} sections`);

      return {
        stream: archive,
        metadata,
      };
    } catch (error) {
      logger.error("[AuditPackageExporter] Error generating package:", error);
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
    const now = new Date();
    return `# Audit Evidence Package
## ${orgName}

**Generated:** ${now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} at ${now.toLocaleTimeString('en-US')}
**Framework:** ${options.framework || "All Frameworks"}
**Package ID:** ${options.orgId}-${Date.now()}

## Purpose

This package contains structured compliance evidence for audit review. All items are organized by category with both machine-readable JSON and human-readable Markdown summaries.

## Contents

| Section | Description |
|---------|-------------|
${options.includeEvidence ? "| evidence/ | Evidence library items linked to specific controls |\n" : ""}${options.includePolicies ? "| policies/ | Published governance policies with version history |\n" : ""}${options.includeControls ? "| controls/ | Control implementations with evidence traceability matrix |\n" : ""}${options.includeFindings ? "| findings/ | Audit findings, remediation plans, and closure evidence |\n" : ""}${options.includeTraining ? "| training/ | Security awareness training completion records |\n" : ""}${options.includeVendors ? "| vendors/ | Third-party vendor registry with risk assessments and DPA status |\n" : ""}| governance/ | Governance sign-off records with signer attestations |

## Key Files

- **controls/control-evidence-matrix.md** - Maps each control to its supporting evidence (start here)
- **MANIFEST.json** - Package metadata with section counts
- **governance/governance-summary.md** - All governance attestation signatures

## Integrity

Each evidence item includes content hash fields for tamper detection. Items with blockchain attestation include transaction hashes for independent verification.

## Confidentiality Notice

This package contains confidential compliance documentation. Protect accordingly and share only with authorized auditors and regulators.
`;
  }

  private async fetchEvidence(orgIds: string[], framework?: string) {
    try {
      return db.select().from(evidenceItems).where(inArray(evidenceItems.orgProfileId, orgIds));
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch evidence:", e);
      return [];
    }
  }

  private async fetchPolicies(orgIds: string[], framework?: string) {
    try {
      const allPolicies: any[] = [];
      for (const orgId of orgIds) {
        const policyList = await db.select().from(policies).where(eq(policies.orgProfileId, orgId));
        allPolicies.push(...policyList);
      }
      const nullOrgPolicies = await db.select().from(policies).where(sql`${policies.orgProfileId} IS NULL`);
      allPolicies.push(...nullOrgPolicies);

      const seen = new Set<string>();
      return allPolicies.filter(p => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch policies:", e);
      return [];
    }
  }

  private async fetchControls(framework?: string) {
    try {
      if (framework && framework !== "all") {
        return db.select().from(complianceControls).where(eq(complianceControls.framework, framework));
      }
      return db.select().from(complianceControls);
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch controls:", e);
      return [];
    }
  }

  private async fetchControlEvidenceLinks() {
    try {
      return db.select().from(evidenceControlLinks);
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch control-evidence links:", e);
      return [];
    }
  }

  private async fetchFindings(orgIds: string[], framework?: string) {
    try {
      const allFindings: any[] = [];
      for (const orgId of orgIds) {
        const findings = await db.select().from(auditFindings).where(eq(auditFindings.orgProfileId, orgId));
        allFindings.push(...findings);
      }
      const seen = new Set<string>();
      return allFindings.filter(f => {
        if (seen.has(f.id)) return false;
        seen.add(f.id);
        return true;
      });
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch findings:", e);
      return [];
    }
  }

  private async fetchTraining(orgIds: string[]) {
    try {
      return db.select().from(trainingProgress);
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch training:", e);
      return [];
    }
  }

  private async fetchVendors(orgIds: string[]) {
    try {
      const allVendors: any[] = [];
      for (const orgId of orgIds) {
        const vendors = await db.select().from(vendorRegistry).where(eq(vendorRegistry.orgProfileId, orgId));
        allVendors.push(...vendors);
      }
      const seen = new Set<string>();
      return allVendors.filter(v => {
        if (seen.has(v.id)) return false;
        seen.add(v.id);
        return true;
      });
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch vendors:", e);
      return [];
    }
  }

  private async fetchGovernanceSignoffs(orgIds: string[]) {
    try {
      return db.select().from(governanceSignoffs).where(eq(governanceSignoffs.status, "signed"));
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch governance signoffs:", e);
      return [];
    }
  }

  private generateEvidenceMarkdown(data: any[]): string {
    const byType: Record<string, any[]> = {};
    data.forEach(item => {
      const t = item.documentType || "other";
      if (!byType[t]) byType[t] = [];
      byType[t].push(item);
    });

    const typeLabels: Record<string, string> = {
      policy: "Policies",
      procedure: "Procedures",
      screenshot: "Screenshots & Configuration Evidence",
      certificate: "Certificates & Attestations",
      audit_report: "Audit Reports & Test Results",
      training_record: "Training Records",
      contract: "Contracts & Agreements",
      assessment: "Risk Assessments",
      log: "System Logs & Audit Trails",
      other: "Other Evidence",
    };

    let md = `# Evidence Library\n\n`;
    md += `**Total Evidence Items:** ${data.length}\n`;
    md += `**Export Date:** ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}\n\n`;
    md += `## Summary by Type\n\n`;
    md += `| Type | Count |\n|------|-------|\n`;
    for (const [type, items] of Object.entries(byType)) {
      md += `| ${typeLabels[type] || type} | ${items.length} |\n`;
    }
    md += `\n`;

    for (const [type, items] of Object.entries(byType)) {
      md += `## ${typeLabels[type] || type}\n\n`;
      items.forEach((item, idx) => {
        md += `### ${idx + 1}. ${item.title}\n\n`;
        md += `- **ID:** ${item.id}\n`;
        md += `- **Status:** ${item.status || "N/A"}\n`;
        md += `- **Created:** ${item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}\n`;
        if (item.expirationDate) {
          md += `- **Expires:** ${new Date(item.expirationDate).toLocaleDateString()}\n`;
        }
        if (item.contentHash) {
          md += `- **Content Hash (${item.hashAlgorithm || 'sha256'}):** \`${item.contentHash}\`\n`;
        }
        if (item.attestationStatus === "attested" && item.attestationTxHash) {
          md += `- **Blockchain Attested:** ${item.attestationNetwork} — \`${item.attestationTxHash}\`\n`;
        }
        md += `\n${item.description || "No description provided."}\n\n---\n\n`;
      });
    }

    return md;
  }

  private generatePoliciesMarkdown(data: any[]): string {
    let md = `# Governance Policies\n\n`;
    md += `**Total Policies:** ${data.length}\n`;
    md += `**Published:** ${data.filter(p => p.status === "published").length}\n\n`;
    md += `| # | Policy | Version | Status | Last Updated |\n`;
    md += `|---|--------|---------|--------|-------------|\n`;
    data.forEach((p, idx) => {
      md += `| ${idx + 1} | ${p.title} | ${p.version || "1.0"} | ${p.status} | ${p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : "N/A"} |\n`;
    });
    md += `\n`;
    data.forEach((policy, idx) => {
      md += `## ${idx + 1}. ${policy.title}\n\n`;
      md += `- **Version:** ${policy.version || "1.0"}\n`;
      md += `- **Status:** ${policy.status}\n`;
      md += `- **Published:** ${policy.publishedAt ? new Date(policy.publishedAt).toLocaleDateString() : "N/A"}\n`;
      md += `- **Next Review:** ${policy.nextReviewDate ? new Date(policy.nextReviewDate).toLocaleDateString() : "N/A"}\n\n`;
      md += `${policy.description || "No description provided."}\n\n---\n\n`;
    });
    return md;
  }

  private generateControlsMarkdown(data: any[]): string {
    const byFramework: Record<string, any[]> = {};
    data.forEach(c => {
      const fw = c.framework || "Other";
      if (!byFramework[fw]) byFramework[fw] = [];
      byFramework[fw].push(c);
    });

    let md = `# Controls Implementation Report\n\n`;
    md += `**Total Controls:** ${data.length}\n`;
    md += `**Implemented:** ${data.filter(c => c.implementationStatus === "implemented").length}\n\n`;
    md += `## Summary by Framework\n\n`;
    md += `| Framework | Total | Implemented | Coverage |\n`;
    md += `|-----------|-------|-------------|----------|\n`;
    for (const [fw, controls] of Object.entries(byFramework)) {
      const impl = controls.filter(c => c.implementationStatus === "implemented").length;
      md += `| ${fw} | ${controls.length} | ${impl} | ${Math.round(impl / controls.length * 100)}% |\n`;
    }
    md += `\n`;

    for (const [fw, controls] of Object.entries(byFramework)) {
      md += `## ${fw}\n\n`;
      md += `| Control ID | Name | Category | Status |\n`;
      md += `|-----------|------|----------|--------|\n`;
      controls.forEach(c => {
        md += `| ${c.controlId} | ${c.name} | ${c.category || "N/A"} | ${c.implementationStatus} |\n`;
      });
      md += `\n`;
    }

    return md;
  }

  private generateControlMatrix(controls: any[], links: any[]): string {
    const linksByControl: Record<string, any[]> = {};
    links.forEach(link => {
      if (!linksByControl[link.controlId]) linksByControl[link.controlId] = [];
      linksByControl[link.controlId].push(link);
    });

    let md = `# Control-to-Evidence Traceability Matrix\n\n`;
    md += `This matrix maps each control to the evidence items that demonstrate its implementation.\n\n`;
    md += `**Total Controls:** ${controls.length}\n`;
    md += `**Controls with Evidence:** ${Object.keys(linksByControl).length}\n\n`;

    const soc2Controls = controls.filter(c => c.framework === "SOC 2 Type II");
    if (soc2Controls.length > 0) {
      md += `## SOC 2 Trust Services Criteria\n\n`;
      md += `| Control ID | Control Name | Evidence Count | Link Type |\n`;
      md += `|-----------|-------------|----------------|----------|\n`;
      soc2Controls.forEach(c => {
        const shortId = c.controlId?.replace("SOC2-", "") || c.id;
        const evidenceLinks = linksByControl[shortId] || [];
        const count = evidenceLinks.length;
        const types = [...new Set(evidenceLinks.map((l: any) => l.linkType))].join(", ");
        md += `| ${c.controlId} | ${c.name} | ${count} | ${types || "—"} |\n`;
      });
      md += `\n`;
    }

    const otherControls = controls.filter(c => c.framework !== "SOC 2 Type II");
    if (otherControls.length > 0) {
      const otherByFw: Record<string, any[]> = {};
      otherControls.forEach(c => {
        const fw = c.framework || "Other";
        if (!otherByFw[fw]) otherByFw[fw] = [];
        otherByFw[fw].push(c);
      });

      for (const [fw, ctrls] of Object.entries(otherByFw)) {
        md += `## ${fw}\n\n`;
        md += `| Control ID | Control Name | Evidence Count |\n`;
        md += `|-----------|-------------|----------------|\n`;
        ctrls.forEach(c => {
          const shortId = c.controlId || c.id;
          const evidenceLinks = linksByControl[shortId] || [];
          md += `| ${c.controlId} | ${c.name} | ${evidenceLinks.length} |\n`;
        });
        md += `\n`;
      }
    }

    return md;
  }

  private generateFindingsMarkdown(data: any[]): string {
    const open = data.filter(f => f.status !== "verified_closed" && f.status !== "risk_accepted");
    let md = `# Audit Findings Report\n\n`;
    md += `**Total Findings:** ${data.length}\n`;
    md += `**Open:** ${open.length}\n`;
    md += `**Closed/Accepted:** ${data.length - open.length}\n\n`;

    if (open.length > 0) {
      md += `## Open Findings\n\n`;
      open.forEach((f, idx) => {
        md += `### ${idx + 1}. ${f.findingNumber || f.id}: ${f.title}\n\n`;
        md += `- **Severity:** ${f.severity}\n`;
        md += `- **Status:** ${f.status}\n`;
        md += `- **Source:** ${f.source || "N/A"}\n`;
        md += `- **Identified:** ${f.identifiedAt ? new Date(f.identifiedAt).toLocaleDateString() : "N/A"}\n`;
        md += `- **Due:** ${f.targetRemediationDate ? new Date(f.targetRemediationDate).toLocaleDateString() : "N/A"}\n\n`;
        md += `${f.description || ""}\n\n`;
        if (f.remediationPlan) md += `**Remediation Plan:** ${f.remediationPlan}\n\n`;
        md += `---\n\n`;
      });
    }

    const closed = data.filter(f => f.status === "verified_closed" || f.status === "risk_accepted");
    if (closed.length > 0) {
      md += `## Closed/Accepted Findings\n\n`;
      md += `| # | Finding | Severity | Resolution | Closed Date |\n`;
      md += `|---|---------|----------|------------|-------------|\n`;
      closed.forEach((f, idx) => {
        md += `| ${idx + 1} | ${f.title} | ${f.severity} | ${f.status} | ${f.closedAt ? new Date(f.closedAt).toLocaleDateString() : "N/A"} |\n`;
      });
      md += `\n`;
    }

    return md;
  }

  private generateTrainingMarkdown(data: any[]): string {
    const completed = data.filter(t => t.status === "completed");
    let md = `# Security Training Records\n\n`;
    md += `**Total Records:** ${data.length}\n`;
    md += `**Completed:** ${completed.length}\n`;
    md += `**Completion Rate:** ${data.length > 0 ? Math.round(completed.length / data.length * 100) : 0}%\n\n`;

    md += `| # | Employee | Module | Status | Completed | Score |\n`;
    md += `|---|----------|--------|--------|-----------|-------|\n`;
    data.forEach((t, idx) => {
      md += `| ${idx + 1} | ${t.userId} | ${t.moduleId || "N/A"} | ${t.status} | ${t.completedAt ? new Date(t.completedAt).toLocaleDateString() : "In Progress"} | ${t.score || "N/A"} |\n`;
    });
    md += `\n`;

    return md;
  }

  private generateVendorsMarkdown(data: any[]): string {
    let md = `# Vendor & Third-Party Registry\n\n`;
    md += `**Total Vendors:** ${data.length}\n`;
    md += `**Active:** ${data.filter(v => v.status === "active").length}\n\n`;

    md += `| # | Vendor | Type | Risk | Status | DPA | Next Review |\n`;
    md += `|---|--------|------|------|--------|-----|-------------|\n`;
    data.forEach((v, idx) => {
      md += `| ${idx + 1} | ${v.vendorName} | ${v.vendorType || "N/A"} | ${v.riskLevel || "N/A"} | ${v.status} | ${v.dpaStatus || "N/A"} | ${v.nextReviewDate ? new Date(v.nextReviewDate).toLocaleDateString() : "N/A"} |\n`;
    });
    md += `\n`;

    data.forEach((v, idx) => {
      md += `## ${idx + 1}. ${v.vendorName}\n\n`;
      md += `- **Type:** ${v.vendorType || "N/A"}\n`;
      md += `- **Risk Level:** ${v.riskLevel || "N/A"}\n`;
      md += `- **Status:** ${v.status}\n`;
      md += `- **DPA Status:** ${v.dpaStatus || "N/A"}\n`;
      md += `- **Next Review:** ${v.nextReviewDate ? new Date(v.nextReviewDate).toLocaleDateString() : "N/A"}\n\n`;
      md += `${v.servicesProvided || "No services description."}\n\n---\n\n`;
    });

    return md;
  }

  private generateSignoffsMarkdown(data: any[]): string {
    let md = `# Governance Sign-off Records\n\n`;
    md += `**Total Signed Documents:** ${data.length}\n`;
    md += `**Export Date:** ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}\n\n`;

    md += `| # | Document | Signer | Signed Date |\n`;
    md += `|---|----------|--------|-------------|\n`;
    data.forEach((s: any, idx: number) => {
      md += `| ${idx + 1} | ${s.documentTitle || s.documentType || "N/A"} | ${s.signerName || s.signedBy || "N/A"} | ${s.signedAt ? new Date(s.signedAt).toLocaleDateString() : "N/A"} |\n`;
    });
    md += `\n`;

    return md;
  }
}

export const auditPackageExporter = new AuditPackageExporter();
