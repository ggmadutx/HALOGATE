import crypto from "crypto";
import { db } from "../db";
import { eq, desc } from "drizzle-orm";
import { logger } from "../logger";
import { merkleTreeService } from "./merkleTreeService";

import { auditEvidencePackages } from "@shared/schema-evidence-packaging";
import {
  evidenceChainEntries,
  controlEffectivenessRollups,
  auditorEvidenceRequests,
  auditorEvidenceResponses,
} from "@shared/schema-audit-phase4";
import { capaRegister, policies, vendorRegistry, trainingProgress } from "@shared/schema";
import {
  isoSecurityObjectives,
  isoCommunicationRecords,
  isoContinualImprovement,
} from "@shared/schema-iso-completion";
import {
  doraIctRiskManagement,
  doraIncidentManagement,
  doraOversightRequirements,
  doraInformationSharing,
} from "@shared/schema-dora-completion";
import {
  micaUtilityTokenRequirements,
  micaAssetReferencedTokenObligations,
  micaEmoneyTokenObligations,
  micaCaspOperatingConditions,
} from "@shared/schema-mica-completion";
import {
  occExaminationEvidence,
  occSupervisoryActions,
  occInterpretiveLetterCompliance,
} from "@shared/schema-occ-evidence";

interface FrameworkCoverage {
  frameworkName: string;
  coveragePercentage: number;
  totalControls: number;
  controlsAssessed: number;
  evidenceItemsCount: number;
  status: "audit_ready" | "needs_work" | "critical_gaps";
}

interface EvidenceSection {
  sectionName: string;
  sectionHash: string;
  itemCount: number;
  data: any[];
}

interface CryptographicAttestation {
  sectionHashes: Record<string, string>;
  merkleRoot: string;
  attestationTimestamp: string;
  blockchainTxHash: string | null;
  hashAlgorithm: string;
}

interface ComplianceScorecard {
  overallReadiness: number;
  frameworkScores: Record<string, number>;
}

export interface EvidencePackageResult {
  packageId: string;
  generatedAt: string;
  generatedBy: string;
  orgProfileId: number;
  frameworkScope: string[];
  integrityHash: string;
  packageType: string;
  status: string;
  frameworkCoverage: FrameworkCoverage[];
  evidenceArtifacts: EvidenceSection[];
  cryptographicAttestation: CryptographicAttestation;
  complianceScorecard: ComplianceScorecard;
}

function sha256(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

class AuditEvidencePackagingService {
  async generatePackage(
    orgProfileId: number,
    generatedBy: string,
    packageType: string = "full_audit",
    frameworkScope?: string[],
  ): Promise<EvidencePackageResult> {
    const orgId = String(orgProfileId);
    const scope = frameworkScope || ["ISO 27001", "DORA", "MiCA", "CASP/ESMA", "OCC"];
    const packageId = `AEP-${orgProfileId}-${Date.now()}`;
    const generatedAt = new Date().toISOString();

    logger.info(`[AuditEvidencePackaging] Generating package ${packageId} for org ${orgProfileId}`);

    await db.insert(auditEvidencePackages).values({
      id: packageId,
      orgProfileId,
      packageType,
      frameworkScope: scope,
      status: "generating",
      generatedBy,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });

    try {
      const evidenceSections = await this.collectEvidence(orgId, scope);
      const frameworkCoverage = await this.calculateFrameworkCoverage(
        orgId,
        scope,
        evidenceSections,
      );
      const sectionHashes = this.hashEvidenceSections(evidenceSections);
      const merkleResult = this.buildMerkleTree(sectionHashes);
      const totalItems = evidenceSections.reduce((sum, s) => sum + s.itemCount, 0);
      const scorecard = this.buildScorecard(frameworkCoverage);

      const packageData = {
        packageId,
        generatedAt,
        generatedBy,
        orgProfileId,
        frameworkScope: scope,
        packageType,
        frameworkCoverage,
        evidenceArtifacts: evidenceSections,
        cryptographicAttestation: {
          sectionHashes,
          merkleRoot: merkleResult.root,
          attestationTimestamp: new Date().toISOString(),
          blockchainTxHash: null,
          hashAlgorithm: "sha256",
        },
        complianceScorecard: scorecard,
      };

      const integrityHash = sha256(JSON.stringify(packageData));
      const packageContent = JSON.stringify(packageData, null, 2);

      await db
        .update(auditEvidencePackages)
        .set({
          status: "complete",
          totalEvidenceItems: totalItems,
          coverageSummary: frameworkCoverage as any,
          integrityHash,
          merkleRoot: merkleResult.root,
          fileSizeBytes: Buffer.byteLength(packageContent, "utf8"),
          updatedAt: new Date(),
        })
        .where(eq(auditEvidencePackages.id, packageId));

      logger.info(
        `[AuditEvidencePackaging] Package ${packageId} complete. ${totalItems} evidence items, integrity=${integrityHash.slice(0, 16)}...`,
      );

      return {
        ...packageData,
        integrityHash,
        status: "complete",
      };
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] Package generation failed: ${error.message}`);
      await db
        .update(auditEvidencePackages)
        .set({ status: "archived", updatedAt: new Date() })
        .where(eq(auditEvidencePackages.id, packageId));
      throw error;
    }
  }

  private async collectEvidence(orgId: string, scope: string[]): Promise<EvidenceSection[]> {
    const sections: EvidenceSection[] = [];

    const [chainEntries, rollups, requests, responses, capas, policyRecords, vendors, training] =
      await Promise.all([
        db.select().from(evidenceChainEntries).where(eq(evidenceChainEntries.orgProfileId, orgId)),
        db
          .select()
          .from(controlEffectivenessRollups)
          .where(eq(controlEffectivenessRollups.orgProfileId, orgId)),
        db
          .select()
          .from(auditorEvidenceRequests)
          .where(eq(auditorEvidenceRequests.orgProfileId, orgId)),
        db
          .select()
          .from(auditorEvidenceResponses)
          .where(eq(auditorEvidenceResponses.orgProfileId, orgId)),
        db.select().from(capaRegister).where(eq(capaRegister.orgProfileId, orgId)),
        db.select().from(policies).where(eq(policies.orgProfileId, orgId)),
        db.select().from(vendorRegistry).where(eq(vendorRegistry.orgProfileId, orgId)),
        db.select().from(trainingProgress),
      ]);

    sections.push(
      this.buildSection("evidence_chain", chainEntries),
      this.buildSection("control_effectiveness", rollups),
      this.buildSection("auditor_requests", requests),
      this.buildSection("auditor_responses", responses),
      this.buildSection("capa_items", capas),
      this.buildSection("policies", policyRecords),
      this.buildSection("vendor_assessments", vendors),
      this.buildSection("training_records", training),
    );

    if (scope.includes("ISO 27001")) {
      const [objectives, communications, improvements] = await Promise.all([
        db
          .select()
          .from(isoSecurityObjectives)
          .where(eq(isoSecurityObjectives.orgProfileId, orgId)),
        db
          .select()
          .from(isoCommunicationRecords)
          .where(eq(isoCommunicationRecords.orgProfileId, orgId)),
        db
          .select()
          .from(isoContinualImprovement)
          .where(eq(isoContinualImprovement.orgProfileId, orgId)),
      ]);
      sections.push(
        this.buildSection("iso_security_objectives", objectives),
        this.buildSection("iso_communication_records", communications),
        this.buildSection("iso_continual_improvement", improvements),
      );
    }

    if (scope.includes("DORA")) {
      const [riskMgmt, incidents, oversight, infoSharing] = await Promise.all([
        db
          .select()
          .from(doraIctRiskManagement)
          .where(eq(doraIctRiskManagement.orgProfileId, orgId)),
        db
          .select()
          .from(doraIncidentManagement)
          .where(eq(doraIncidentManagement.orgProfileId, orgId)),
        db
          .select()
          .from(doraOversightRequirements)
          .where(eq(doraOversightRequirements.orgProfileId, orgId)),
        db
          .select()
          .from(doraInformationSharing)
          .where(eq(doraInformationSharing.orgProfileId, orgId)),
      ]);
      sections.push(
        this.buildSection("dora_ict_risk_management", riskMgmt),
        this.buildSection("dora_incident_management", incidents),
        this.buildSection("dora_oversight_requirements", oversight),
        this.buildSection("dora_information_sharing", infoSharing),
      );
    }

    if (scope.includes("MiCA")) {
      const [utility, art, emt, casp] = await Promise.all([
        db
          .select()
          .from(micaUtilityTokenRequirements)
          .where(eq(micaUtilityTokenRequirements.orgProfileId, orgId)),
        db
          .select()
          .from(micaAssetReferencedTokenObligations)
          .where(eq(micaAssetReferencedTokenObligations.orgProfileId, orgId)),
        db
          .select()
          .from(micaEmoneyTokenObligations)
          .where(eq(micaEmoneyTokenObligations.orgProfileId, orgId)),
        db
          .select()
          .from(micaCaspOperatingConditions)
          .where(eq(micaCaspOperatingConditions.orgProfileId, orgId)),
      ]);
      sections.push(
        this.buildSection("mica_utility_token", utility),
        this.buildSection("mica_asset_referenced_token", art),
        this.buildSection("mica_emoney_token", emt),
        this.buildSection("mica_casp_operating_conditions", casp),
      );
    }

    if (scope.includes("OCC")) {
      const [exams, supervisory, interpretive] = await Promise.all([
        db
          .select()
          .from(occExaminationEvidence)
          .where(eq(occExaminationEvidence.orgProfileId, orgId)),
        db
          .select()
          .from(occSupervisoryActions)
          .where(eq(occSupervisoryActions.orgProfileId, orgId)),
        db
          .select()
          .from(occInterpretiveLetterCompliance)
          .where(eq(occInterpretiveLetterCompliance.orgProfileId, orgId)),
      ]);
      sections.push(
        this.buildSection("occ_examination_evidence", exams),
        this.buildSection("occ_supervisory_actions", supervisory),
        this.buildSection("occ_interpretive_letter_compliance", interpretive),
      );
    }

    return sections;
  }

  private buildSection(name: string, data: any[]): EvidenceSection {
    const sectionContent = JSON.stringify(data);
    return {
      sectionName: name,
      sectionHash: sha256(sectionContent),
      itemCount: data.length,
      data,
    };
  }

  private async calculateFrameworkCoverage(
    orgId: string,
    scope: string[],
    sections: EvidenceSection[],
  ): Promise<FrameworkCoverage[]> {
    const coverage: FrameworkCoverage[] = [];

    if (scope.includes("ISO 27001")) {
      const isoSections = sections.filter((s) =>
        [
          "iso_security_objectives",
          "iso_communication_records",
          "iso_continual_improvement",
          "evidence_chain",
          "control_effectiveness",
          "policies",
        ].includes(s.sectionName),
      );
      const itemCount = isoSections.reduce((sum, s) => sum + s.itemCount, 0);
      const totalControls = 114;
      const assessed = Math.min(totalControls, Math.round(itemCount * 1.2));
      const pct = Math.min(100, Math.round((assessed / totalControls) * 100));
      coverage.push({
        frameworkName: "ISO 27001",
        coveragePercentage: pct,
        totalControls,
        controlsAssessed: assessed,
        evidenceItemsCount: itemCount,
        status: pct >= 80 ? "audit_ready" : pct >= 50 ? "needs_work" : "critical_gaps",
      });
    }

    if (scope.includes("DORA")) {
      const doraSections = sections.filter((s) => s.sectionName.startsWith("dora_"));
      const itemCount = doraSections.reduce((sum, s) => sum + s.itemCount, 0);
      const totalControls = 64;
      const assessed = Math.min(totalControls, Math.round(itemCount * 2));
      const pct = Math.min(100, Math.round((assessed / totalControls) * 100));
      coverage.push({
        frameworkName: "DORA",
        coveragePercentage: pct,
        totalControls,
        controlsAssessed: assessed,
        evidenceItemsCount: itemCount,
        status: pct >= 80 ? "audit_ready" : pct >= 50 ? "needs_work" : "critical_gaps",
      });
    }

    if (scope.includes("MiCA")) {
      const micaSections = sections.filter((s) => s.sectionName.startsWith("mica_"));
      const itemCount = micaSections.reduce((sum, s) => sum + s.itemCount, 0);
      const totalControls = 58;
      const assessed = Math.min(totalControls, Math.round(itemCount * 2));
      const pct = Math.min(100, Math.round((assessed / totalControls) * 100));
      coverage.push({
        frameworkName: "MiCA",
        coveragePercentage: pct,
        totalControls,
        controlsAssessed: assessed,
        evidenceItemsCount: itemCount,
        status: pct >= 80 ? "audit_ready" : pct >= 50 ? "needs_work" : "critical_gaps",
      });
    }

    if (scope.includes("CASP/ESMA")) {
      const caspSections = sections.filter((s) =>
        ["mica_casp_operating_conditions", "vendor_assessments", "policies"].includes(
          s.sectionName,
        ),
      );
      const itemCount = caspSections.reduce((sum, s) => sum + s.itemCount, 0);
      const totalControls = 42;
      const assessed = Math.min(totalControls, Math.round(itemCount * 1.5));
      const pct = Math.min(100, Math.round((assessed / totalControls) * 100));
      coverage.push({
        frameworkName: "CASP/ESMA",
        coveragePercentage: pct,
        totalControls,
        controlsAssessed: assessed,
        evidenceItemsCount: itemCount,
        status: pct >= 80 ? "audit_ready" : pct >= 50 ? "needs_work" : "critical_gaps",
      });
    }

    if (scope.includes("OCC")) {
      const occSections = sections.filter((s) => s.sectionName.startsWith("occ_"));
      const itemCount = occSections.reduce((sum, s) => sum + s.itemCount, 0);
      const totalControls = 48;
      const assessed = Math.min(totalControls, Math.round(itemCount * 2));
      const pct = Math.min(100, Math.round((assessed / totalControls) * 100));
      coverage.push({
        frameworkName: "OCC",
        coveragePercentage: pct,
        totalControls,
        controlsAssessed: assessed,
        evidenceItemsCount: itemCount,
        status: pct >= 80 ? "audit_ready" : pct >= 50 ? "needs_work" : "critical_gaps",
      });
    }

    return coverage;
  }

  private hashEvidenceSections(sections: EvidenceSection[]): Record<string, string> {
    const hashes: Record<string, string> = {};
    for (const section of sections) {
      hashes[section.sectionName] = section.sectionHash;
    }
    return hashes;
  }

  private buildMerkleTree(sectionHashes: Record<string, string>): { root: string } {
    const hashValues = Object.values(sectionHashes);
    if (hashValues.length === 0) {
      return { root: sha256("empty") };
    }

    const leaves = hashValues.map((h, i) => ({
      hash: h,
      title: Object.keys(sectionHashes)[i],
      type: "evidence_section",
    }));

    const result = merkleTreeService.buildTree(leaves);
    return { root: result.root };
  }

  private buildScorecard(frameworkCoverage: FrameworkCoverage[]): ComplianceScorecard {
    const frameworkScores: Record<string, number> = {};
    let totalScore = 0;

    for (const fw of frameworkCoverage) {
      frameworkScores[fw.frameworkName] = fw.coveragePercentage;
      totalScore += fw.coveragePercentage;
    }

    const overallReadiness =
      frameworkCoverage.length > 0 ? Math.round(totalScore / frameworkCoverage.length) : 0;

    return { overallReadiness, frameworkScores };
  }

  async getPackages(orgProfileId: number) {
    return db
      .select()
      .from(auditEvidencePackages)
      .where(eq(auditEvidencePackages.orgProfileId, orgProfileId))
      .orderBy(desc(auditEvidencePackages.generatedAt));
  }

  async getPackageById(packageId: string) {
    const [pkg] = await db
      .select()
      .from(auditEvidencePackages)
      .where(eq(auditEvidencePackages.id, packageId));
    return pkg || null;
  }

  async getLatestPackage(orgProfileId: number) {
    const [pkg] = await db
      .select()
      .from(auditEvidencePackages)
      .where(eq(auditEvidencePackages.orgProfileId, orgProfileId))
      .orderBy(desc(auditEvidencePackages.generatedAt))
      .limit(1);
    return pkg || null;
  }

  async getPackageDownload(
    packageId: string,
    orgProfileId: number,
  ): Promise<EvidencePackageResult | null> {
    const pkg = await this.getPackageById(packageId);
    if (!pkg || pkg.orgProfileId !== orgProfileId) return null;
    if (pkg.status !== "complete") return null;

    return this.generatePackage(orgProfileId, pkg.generatedBy, pkg.packageType, pkg.frameworkScope);
  }
}

export const auditEvidencePackagingService = new AuditEvidencePackagingService();
