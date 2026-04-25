import crypto from "crypto";
import { db } from "../db";
import { eq, sql, count } from "drizzle-orm";
import { logger } from "../logger";

import { auditEvidencePackages } from "@shared/schema-evidence-packaging";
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
import { anchoringCertificates, merkleProofs, merkleTrees } from "@shared/schema-verification";
import { aiSystemControlMappings, aiSystems, complianceControls } from "@shared/schema";
import { aiGovernanceService } from "./aiGovernanceService";
import { TenantEnforcement } from "../security/tenantEnforcement";

function sha256(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

interface ReportMetadata {
  title: string;
  reportType: string;
  framework: string;
  generatedAt: string;
  orgProfileId: number;
  auditorInfo: string;
  reportVersion: string;
  confidentiality: string;
}

interface ReportSection {
  sectionTitle: string;
  sectionType: string;
  items: any[];
  summary: string;
  complianceScore?: number;
}

interface EvidenceReference {
  packageId: string;
  integrityHash: string;
  frameworkScope: string[];
  totalItems: number;
  status: string;
}

interface AttestationData {
  merkleRoots: Array<{
    treeId: number;
    root: string;
    treeType: string;
    leafCount: number;
    chain: string | null;
    anchoredAt: string | null;
  }>;
  totalProofCount: number;
  anchoringCertificates: Array<{
    certificateId: string;
    documentTitle: string | null;
    chain: string;
    transactionHash: string;
    blockNumber: string;
    explorerUrl: string;
  }>;
}

interface RecommendationItem {
  priority: string;
  area: string;
  description: string;
  framework: string;
}

export interface AuditReportData {
  metadata: ReportMetadata;
  executiveSummary: string;
  overallComplianceScore: number;
  sections: ReportSection[];
  evidenceReferences: EvidenceReference[];
  attestationData: AttestationData;
  recommendations: RecommendationItem[];
  integrityHash: string;
}

class AuditReportBuilderService {
  async generateIsoSoaReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(`[AuditReportBuilder] Generating ISO 27001 SoA report for org ${orgProfileId}`);

    const [isoControls, objectives, communications, improvements, evidencePackages, attestation] =
      await Promise.all([
        db.select().from(complianceControls).where(eq(complianceControls.framework, "ISO 27001")),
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
        this.getEvidencePackages(orgProfileId),
        this.getAttestationData(orgId),
      ]);

    const totalControls = isoControls.length || 114;
    const implemented = isoControls.filter(
      (c) => c.implementationStatus === "implemented" || c.implementationStatus === "operational",
    ).length;
    const inProgress = isoControls.filter(
      (c) =>
        c.implementationStatus === "in_progress" ||
        c.implementationStatus === "partially_implemented",
    ).length;
    const notStarted = isoControls.filter(
      (c) => c.implementationStatus === "not_started" || c.implementationStatus === "planned",
    ).length;
    const score = totalControls > 0 ? Math.round((implemented / totalControls) * 100) : 0;

    const controlsByCategory: Record<string, any[]> = {};
    for (const ctrl of isoControls) {
      const cat = ctrl.category || "Uncategorized";
      if (!controlsByCategory[cat]) controlsByCategory[cat] = [];
      controlsByCategory[cat].push({
        controlId: ctrl.controlId,
        name: ctrl.name,
        status: ctrl.implementationStatus,
        evidence: ctrl.evidence ? "Available" : "Missing",
        regulatoryRef: ctrl.regulatoryReference,
      });
    }

    const sections: ReportSection[] = [
      {
        sectionTitle: "Control Implementation Status",
        sectionType: "control_matrix",
        items: Object.entries(controlsByCategory).map(([category, controls]) => ({
          category,
          totalControls: controls.length,
          implemented: controls.filter(
            (c) => c.status === "implemented" || c.status === "operational",
          ).length,
          inProgress: controls.filter(
            (c) => c.status === "in_progress" || c.status === "partially_implemented",
          ).length,
          controls,
        })),
        summary: `${implemented} of ${totalControls} controls fully implemented (${score}%). ${inProgress} in progress, ${notStarted} not started.`,
        complianceScore: score,
      },
      {
        sectionTitle: "Security Objectives",
        sectionType: "objectives",
        items: objectives.map((o) => ({
          title: o.objectiveTitle,
          description: o.objectiveDescription,
          progress: o.currentProgress,
          status: o.status,
          targetDate: o.targetDate,
          responsibleRole: o.responsibleRole,
        })),
        summary: `${objectives.length} security objectives tracked. ${objectives.filter((o) => o.status === "completed" || o.status === "achieved").length} completed.`,
      },
      {
        sectionTitle: "Communication Records",
        sectionType: "communications",
        items: communications.map((c) => ({
          type: c.communicationType,
          subject: c.subject,
          audience: c.audience,
          frequency: c.frequency,
          status: c.status,
        })),
        summary: `${communications.length} communication records maintained for ISO 27001 compliance.`,
      },
      {
        sectionTitle: "Continual Improvement Register",
        sectionType: "improvements",
        items: improvements.map((i) => ({
          title: i.improvementTitle,
          source: i.sourceType,
          priority: i.priority,
          status: i.status,
          verified: i.effectivenessVerified,
        })),
        summary: `${improvements.length} improvement items. ${improvements.filter((i) => i.effectivenessVerified).length} effectiveness-verified.`,
      },
    ];

    const recommendations = this.generateIsoRecommendations(isoControls, objectives, improvements);

    return this.buildReportData({
      title: "ISO 27001 Statement of Applicability (SoA)",
      reportType: "iso_soa",
      framework: "ISO 27001:2022",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: score,
      executiveSummary: `This Statement of Applicability covers ${totalControls} ISO 27001 controls. Current implementation rate is ${score}% with ${implemented} controls fully operational. ${inProgress} controls are in progress and ${notStarted} remain to be addressed. ${objectives.length} security objectives and ${improvements.length} continual improvement items are being tracked.`,
      recommendations,
    });
  }

  async generateDoraSummaryReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(`[AuditReportBuilder] Generating DORA compliance summary for org ${orgProfileId}`);

    const [riskMgmt, incidents, oversight, infoSharing, evidencePackages, attestation] =
      await Promise.all([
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
        this.getEvidencePackages(orgProfileId),
        this.getAttestationData(orgId),
      ]);

    const totalItems = riskMgmt.length + incidents.length + oversight.length + infoSharing.length;
    const completedItems = [
      ...riskMgmt.filter((r) => r.status === "approved" || r.status === "active"),
      ...incidents.filter((i) => i.status === "resolved" || i.status === "closed"),
      ...oversight.filter((o) => o.status === "compliant" || o.status === "active"),
      ...infoSharing.filter((s) => s.status === "active"),
    ].length;
    const score = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    const sections: ReportSection[] = [
      {
        sectionTitle: "ICT Risk Management (Art. 5-15)",
        sectionType: "dora_risk",
        items: riskMgmt.map((r) => ({
          framework: r.frameworkName,
          governance: r.governanceStructure,
          riskAppetite: r.riskAppetiteStatement,
          assetClassification: r.assetClassification,
          controlFramework: r.controlFramework,
          bcdrIntegration: r.bcdrIntegration,
          testingCadence: r.testingCadence,
          status: r.status,
          regulatoryRef: r.regulatoryReference,
        })),
        summary: `${riskMgmt.length} ICT risk management frameworks documented. ${riskMgmt.filter((r) => r.status === "approved").length} approved.`,
        complianceScore:
          riskMgmt.length > 0
            ? Math.round(
                (riskMgmt.filter((r) => r.status === "approved" || r.status === "active").length /
                  riskMgmt.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "Incident Management (Art. 17-23)",
        sectionType: "dora_incidents",
        items: incidents.map((i) => ({
          classification: i.incidentClassification,
          escalation: i.escalationProcedure,
          reportingTimeline: i.reportingTimeline,
          postIncidentReview: i.postIncidentReview,
          rootCause: i.rootCauseAnalysis,
          notificationStatus: i.notificationStatus,
          competentAuthority: i.competentAuthority,
          status: i.status,
          regulatoryRef: i.regulatoryReference,
        })),
        summary: `${incidents.length} incident records. ${incidents.filter((i) => i.status === "resolved" || i.status === "closed").length} resolved.`,
        complianceScore:
          incidents.length > 0
            ? Math.round(
                (incidents.filter((i) => i.status === "resolved" || i.status === "closed").length /
                  incidents.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "Third-Party ICT Oversight (Art. 31-44)",
        sectionType: "dora_oversight",
        items: oversight.map((o) => ({
          requirementType: o.requirementType,
          description: o.description,
          criticalProvider: o.criticalIctProvider,
          oversightStatus: o.oversightStatus,
          auditRights: o.auditRightsClause,
          evidence: o.evidenceReference,
          status: o.status,
          regulatoryRef: o.regulatoryReference,
        })),
        summary: `${oversight.length} oversight requirements. ${oversight.filter((o) => o.status === "compliant" || o.status === "active").length} active/compliant.`,
        complianceScore:
          oversight.length > 0
            ? Math.round(
                (oversight.filter((o) => o.status === "compliant" || o.status === "active").length /
                  oversight.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "Information Sharing (Art. 45)",
        sectionType: "dora_info_sharing",
        items: infoSharing.map((s) => ({
          arrangementName: s.sharingArrangementName,
          participants: s.participatingEntities,
          threatIntelTypes: s.threatIntelTypes,
          confidentiality: s.confidentialityLevel,
          frequency: s.sharingFrequency,
          dataProtection: s.dataProtectionMeasures,
          status: s.status,
          regulatoryRef: s.regulatoryReference,
        })),
        summary: `${infoSharing.length} information sharing arrangements. ${infoSharing.filter((s) => s.status === "active").length} active.`,
        complianceScore:
          infoSharing.length > 0
            ? Math.round(
                (infoSharing.filter((s) => s.status === "active").length / infoSharing.length) *
                  100,
              )
            : 0,
      },
    ];

    const recommendations = this.generateDoraRecommendations(
      riskMgmt,
      incidents,
      oversight,
      infoSharing,
    );

    return this.buildReportData({
      title: "DORA Compliance Summary Report",
      reportType: "dora_summary",
      framework: "DORA (EU 2022/2554)",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: score,
      executiveSummary: `This DORA compliance report covers ${totalItems} requirements across ICT Risk Management, Incident Management, Oversight, and Information Sharing. Overall compliance rate is ${score}%. ${riskMgmt.length} risk frameworks, ${incidents.length} incident records, ${oversight.length} oversight requirements, and ${infoSharing.length} sharing arrangements are documented.`,
      recommendations,
    });
  }

  async generateMicaReadinessReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(
      `[AuditReportBuilder] Generating MiCA readiness assessment for org ${orgProfileId}`,
    );

    const [utility, art, emt, casp, evidencePackages, attestation] = await Promise.all([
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
      aiGovernanceService.getGovernanceReportSummary(orgProfileId),
      aiGovernanceService.getGovernanceReportSummary(orgProfileId),
      this.getEvidencePackages(orgProfileId),
      this.getAttestationData(orgId),
    ]);

    const allItems = [...utility, ...art, ...emt, ...casp];
    const totalItems = allItems.length;
    const compliant = allItems.filter(
      (i) =>
        (i as any).complianceStatus === "compliant" ||
        (i as any).complianceStatus === "completed" ||
        (i as any).status === "compliant",
    ).length;
    const score = totalItems > 0 ? Math.round((compliant / totalItems) * 100) : 0;

    const sections: ReportSection[] = [
      {
        sectionTitle: "Utility Token Requirements (Art. 16-26)",
        sectionType: "mica_utility",
        items: utility.map((u) => ({
          tokenName: u.tokenName,
          requirementType: u.requirementType,
          description: u.description,
          complianceStatus: u.complianceStatus,
          evidence: u.evidenceReference,
          marketingRestrictions: u.marketingRestrictions,
          whitepaperUpdateFrequency: u.whitepaperUpdateFrequency,
          regulatoryRef: u.regulatoryReference,
        })),
        summary: `${utility.length} utility token requirements tracked. ${utility.filter((u) => u.complianceStatus === "compliant" || u.complianceStatus === "completed").length} compliant.`,
        complianceScore:
          utility.length > 0
            ? Math.round(
                (utility.filter(
                  (u) => u.complianceStatus === "compliant" || u.complianceStatus === "completed",
                ).length /
                  utility.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "Asset-Referenced Token Obligations (Art. 27-42)",
        sectionType: "mica_art",
        items: art.map((a) => ({
          obligationType: a.obligationType,
          description: a.description,
          tokenIdentifier: a.tokenIdentifier,
          complianceStatus: a.complianceStatus,
          stabilisationMechanism: a.stabilisationMechanism,
          custodyArrangement: a.custodyArrangement,
          redemptionProcedure: a.redemptionProcedure,
          reserveAuditFrequency: a.reserveAuditFrequency,
          regulatoryRef: a.regulatoryReference,
        })),
        summary: `${art.length} ART obligations documented. ${art.filter((a) => a.complianceStatus === "compliant" || a.complianceStatus === "completed").length} compliant.`,
        complianceScore:
          art.length > 0
            ? Math.round(
                (art.filter(
                  (a) => a.complianceStatus === "compliant" || a.complianceStatus === "completed",
                ).length /
                  art.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "E-Money Token Obligations (Art. 43-58)",
        sectionType: "mica_emt",
        items: emt.map((e) => ({
          obligationType: e.obligationType,
          description: e.description,
          tokenIdentifier: e.tokenIdentifier,
          complianceStatus: e.complianceStatus,
          redemptionPolicy: e.redemptionPolicy,
          safeguardingMethod: e.safeguardingMethod,
          capitalAdequacy: e.capitalAdequacy,
          regulatoryRef: e.regulatoryReference,
        })),
        summary: `${emt.length} EMT obligations tracked. ${emt.filter((e) => e.complianceStatus === "compliant" || e.complianceStatus === "completed").length} compliant.`,
        complianceScore:
          emt.length > 0
            ? Math.round(
                (emt.filter(
                  (e) => e.complianceStatus === "compliant" || e.complianceStatus === "completed",
                ).length /
                  emt.length) *
                  100,
              )
            : 0,
      },
      {
        sectionTitle: "CASP Operating Conditions (Art. 67-83)",
        sectionType: "mica_casp",
        items: casp.map((c) => ({
          conditionType: c.operatingConditionType,
          description: c.description,
          policyReference: c.policyReference,
          complianceStatus: c.complianceStatus,
          implementationEvidence: c.implementationEvidence,
          regulatoryRef: c.regulatoryReference,
        })),
        summary: `${casp.length} CASP operating conditions. ${casp.filter((c) => c.complianceStatus === "compliant" || c.complianceStatus === "completed").length} compliant.`,
        complianceScore:
          casp.length > 0
            ? Math.round(
                (casp.filter(
                  (c) => c.complianceStatus === "compliant" || c.complianceStatus === "completed",
                ).length /
                  casp.length) *
                  100,
              )
            : 0,
      },
    ];

    const recommendations = this.generateMicaRecommendations(utility, art, emt, casp);

    return this.buildReportData({
      title: "MiCA Readiness Assessment Report",
      reportType: "mica_readiness",
      framework: "MiCA (EU 2023/1114)",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: score,
      executiveSummary: `This MiCA readiness assessment covers ${totalItems} requirements across Utility Tokens, Asset-Referenced Tokens, E-Money Tokens, and CASP Operating Conditions. Overall readiness score is ${score}%. ${utility.length} utility token requirements, ${art.length} ART obligations, ${emt.length} EMT obligations, and ${casp.length} CASP conditions documented.`,
      recommendations,
    });
  }

  async generateExecutivePostureReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(
      `[AuditReportBuilder] Generating executive compliance posture for org ${orgProfileId}`,
    );

    const [
      isoControls,
      riskMgmt,
      incidents,
      oversight,
      infoSharing,
      micaUtilityTokenRequirements,
      micaAssetReferencedTokenObligations,
      micaEmoneyTokenObligations,
      micaCaspOperatingConditions,
      aiSummary,
      evidencePackages,
      attestation,
    ] = await Promise.all([
      db.select().from(complianceControls).where(eq(complianceControls.framework, "ISO 27001")),
      db.select().from(doraIctRiskManagement).where(eq(doraIctRiskManagement.orgProfileId, orgId)),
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
      aiGovernanceService.getGovernanceReportSummary(orgProfileId),
      this.getEvidencePackages(orgProfileId),
      this.getAttestationData(orgId),
    ]);

    const isoTotal = isoControls.length || 114;
    const isoImplemented = isoControls.filter(
      (c) => c.implementationStatus === "implemented" || c.implementationStatus === "operational",
    ).length;
    const isoScore = isoTotal > 0 ? Math.round((isoImplemented / isoTotal) * 100) : 0;

    const doraItems = [...riskMgmt, ...incidents, ...oversight, ...infoSharing];
    const doraCompleted = [
      ...riskMgmt.filter((r) => r.status === "approved" || r.status === "active"),
      ...incidents.filter((i) => i.status === "resolved" || i.status === "closed"),
      ...oversight.filter((o) => o.status === "compliant" || o.status === "active"),
      ...infoSharing.filter((s) => s.status === "active"),
    ].length;
    const doraScore =
      doraItems.length > 0 ? Math.round((doraCompleted / doraItems.length) * 100) : 0;

    const micaItems = [
      ...micaUtilityTokenRequirements,
      ...micaAssetReferencedTokenObligations,
      ...micaEmoneyTokenObligations,
      ...micaCaspOperatingConditions,
    ];
    const micaCompliant = micaItems.filter(
      (i) =>
        (i as any).complianceStatus === "compliant" || (i as any).complianceStatus === "completed",
    ).length;
    const micaScore =
      micaItems.length > 0 ? Math.round((micaCompliant / micaItems.length) * 100) : 0;

    const aiScore = aiSummary.overallCompliancePercentage;

    const overallScore = Math.round(
      [isoScore, doraScore, micaScore, aiScore].filter((s) => s > 0).reduce((a, b) => a + b, 0) /
        Math.max(1, [isoScore, doraScore, micaScore, aiScore].filter((s) => s > 0).length),
    );

    const sections: ReportSection[] = [
      {
        sectionTitle: "Cross-Framework Compliance Overview",
        sectionType: "executive_overview",
        items: [
          {
            framework: "ISO 27001",
            score: isoScore,
            totalControls: isoTotal,
            implemented: isoImplemented,
            status:
              isoScore >= 80 ? "Audit Ready" : isoScore >= 50 ? "In Progress" : "Needs Attention",
          },
          {
            framework: "DORA",
            score: doraScore,
            totalItems: doraItems.length,
            completed: doraCompleted,
            status: doraScore >= 80 ? "Compliant" : doraScore >= 50 ? "Partial" : "Non-Compliant",
          },
          {
            framework: "MiCA",
            score: micaScore,
            totalItems: micaItems.length,
            compliant: micaCompliant,
            status: micaScore >= 80 ? "Ready" : micaScore >= 50 ? "In Progress" : "Not Ready",
          },
          {
            framework: "AI Governance",
            score: aiScore,
            totalSystems: aiSummary.totalSystems,
            status: aiScore >= 80 ? "Certified" : aiScore >= 50 ? "Assessing" : "Gaps Found",
          },
        ],
        summary: `Overall compliance posture: ${overallScore}%. ISO 27001: ${isoScore}%, DORA: ${doraScore}%, MiCA: ${micaScore}%, AI Governance: ${aiScore}%.`,
        complianceScore: overallScore,
      },
      {
        sectionTitle: "Key Metrics",
        sectionType: "metrics",
        items: [
          {
            metric: "Total Controls & Requirements",
            value: isoTotal + doraItems.length + micaItems.length,
          },
          { metric: "Evidence Packages", value: evidencePackages.length },
          { metric: "Merkle Trees", value: attestation.merkleRoots.length },
          { metric: "Anchoring Certificates", value: attestation.anchoringCertificates.length },
          { metric: "Blockchain Proofs", value: attestation.totalProofCount },
        ],
        summary: `${isoTotal + doraItems.length + micaItems.length} total controls/requirements tracked across all frameworks.`,
      },
      {
        sectionTitle: "Evidence & Attestation Summary",
        sectionType: "evidence_summary",
        items: evidencePackages.map((ep) => ({
          packageId: ep.packageId,
          status: ep.status,
          totalItems: ep.totalItems,
          integrityHash: ep.integrityHash,
          frameworkScope: ep.frameworkScope,
        })),
        summary: `${evidencePackages.length} evidence packages with cryptographic integrity verification. ${attestation.anchoringCertificates.length} blockchain anchoring certificates issued.`,
      },
    ];

    const recommendations: RecommendationItem[] = [];
    if (isoScore < 80)
      recommendations.push({
        priority: "high",
        area: "ISO 27001",
        description: `ISO 27001 implementation at ${isoScore}% - target 80% for audit readiness`,
        framework: "ISO 27001",
      });
    if (doraScore < 80)
      recommendations.push({
        priority: "high",
        area: "DORA Compliance",
        description: `DORA compliance at ${doraScore}% - address gaps in ICT risk and incident management`,
        framework: "DORA",
      });
    if (micaScore < 80)
      recommendations.push({
        priority: "high",
        area: "MiCA Readiness",
        description: `MiCA readiness at ${micaScore}% - complete token obligation documentation`,
        framework: "MiCA",
      });
    if (aiScore < 80)
      recommendations.push({
        priority: "high",
        area: "AI Governance",
        description: `AI Governance at ${aiScore}% - address MILA forensic gaps and EU AI Act mapping`,
        framework: "AI Governance",
      });
    if (evidencePackages.length === 0)
      recommendations.push({
        priority: "medium",
        area: "Evidence Packaging",
        description: "Generate audit evidence packages to support compliance assertions",
        framework: "Cross-Framework",
      });
    if (attestation.anchoringCertificates.length === 0)
      recommendations.push({
        priority: "medium",
        area: "Blockchain Attestation",
        description: "Anchor compliance evidence on blockchain for tamper-proof verification",
        framework: "Cross-Framework",
      });

    return this.buildReportData({
      title: "Executive Compliance Posture Report",
      reportType: "executive_posture",
      framework: "Cross-Framework (ISO 27001, DORA, MiCA)",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore,
      executiveSummary: `This executive summary presents the organization's compliance posture across ISO 27001, DORA, and MiCA frameworks. The overall compliance score is ${overallScore}%. ${isoTotal + doraItems.length + micaItems.length} total controls and requirements are being tracked. ${evidencePackages.length} evidence packages have been generated with ${attestation.anchoringCertificates.length} blockchain anchoring certificates for immutable audit trails.`,
      recommendations,
    });
  }

  async generateAttestationCertificateReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(
      `[AuditReportBuilder] Generating blockchain attestation certificate for org ${orgProfileId}`,
    );

    const [trees, proofCountResult, certificates, evidencePackages] = await Promise.all([
      db.select().from(merkleTrees).where(eq(merkleTrees.orgId, orgId)),
      db.select({ count: sql<number>`count(*)::int` }).from(merkleProofs),
      db.select().from(anchoringCertificates).where(eq(anchoringCertificates.orgId, orgId)),
      this.getEvidencePackages(orgProfileId),
    ]);

    const totalProofs = proofCountResult[0]?.count || 0;

    const attestation: AttestationData = {
      merkleRoots: trees.map((t) => ({
        treeId: t.id,
        root: t.merkleRoot,
        treeType: t.treeType,
        leafCount: t.leafCount,
        chain: t.chain,
        anchoredAt: t.anchoredAt?.toISOString() || null,
      })),
      totalProofCount: totalProofs,
      anchoringCertificates: certificates.map((c) => ({
        certificateId: c.certificateId,
        documentTitle: c.documentTitle,
        chain: c.chain,
        transactionHash: c.transactionHash,
        blockNumber: c.blockNumber,
        explorerUrl: c.explorerUrl,
      })),
    };

    const sections: ReportSection[] = [
      {
        sectionTitle: "Merkle Tree Summary",
        sectionType: "merkle_trees",
        items: trees.map((t) => ({
          treeId: t.id,
          treeType: t.treeType,
          merkleRoot: t.merkleRoot,
          leafCount: t.leafCount,
          treeDepth: t.treeDepth,
          hashAlgorithm: t.hashAlgorithm,
          chain: t.chain,
          transactionHash: t.transactionHash,
          blockNumber: t.blockNumber,
          explorerUrl: t.explorerUrl,
          anchoredAt: t.anchoredAt?.toISOString(),
        })),
        summary: `${trees.length} Merkle trees with ${trees.reduce((s, t) => s + t.leafCount, 0)} total leaves anchored on-chain.`,
      },
      {
        sectionTitle: "Proof Inventory",
        sectionType: "proof_count",
        items: [
          { metric: "Total Merkle Proofs", value: totalProofs },
          { metric: "Total Trees", value: trees.length },
          {
            metric: "Average Leaves per Tree",
            value:
              trees.length > 0
                ? Math.round(trees.reduce((s, t) => s + t.leafCount, 0) / trees.length)
                : 0,
          },
        ],
        summary: `${totalProofs} cryptographic proofs generated across ${trees.length} Merkle trees.`,
      },
      {
        sectionTitle: "Anchoring Certificates",
        sectionType: "anchoring_certs",
        items: certificates.map((c) => ({
          certificateId: c.certificateId,
          documentTitle: c.documentTitle,
          documentHash: c.documentHash,
          merkleRoot: c.merkleRoot,
          chain: c.chain,
          transactionHash: c.transactionHash,
          blockNumber: c.blockNumber,
          explorerUrl: c.explorerUrl,
          hashAlgorithm: c.hashAlgorithm,
          anchoredAt: c.anchoredAt?.toISOString(),
          issuedAt: c.issuedAt?.toISOString(),
        })),
        summary: `${certificates.length} blockchain anchoring certificates issued for compliance evidence verification.`,
      },
    ];

    const recommendations: RecommendationItem[] = [];
    if (trees.length === 0)
      recommendations.push({
        priority: "high",
        area: "Merkle Trees",
        description: "No Merkle trees found - generate trees from compliance evidence",
        framework: "Blockchain Attestation",
      });
    if (certificates.length === 0)
      recommendations.push({
        priority: "high",
        area: "Anchoring",
        description: "No anchoring certificates - anchor Merkle roots on blockchain",
        framework: "Blockchain Attestation",
      });
    if (totalProofs === 0)
      recommendations.push({
        priority: "medium",
        area: "Proofs",
        description: "Generate individual proofs for evidence items",
        framework: "Blockchain Attestation",
      });

    return this.buildReportData({
      title: "Blockchain Attestation Certificate Report",
      reportType: "attestation_certificate",
      framework: "Blockchain Attestation (SHA-256 / Merkle)",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: trees.length > 0 && certificates.length > 0 ? 100 : trees.length > 0 ? 50 : 0,
      executiveSummary: `This blockchain attestation report documents ${trees.length} Merkle trees, ${totalProofs} cryptographic proofs, and ${certificates.length} on-chain anchoring certificates. All compliance evidence is secured with SHA-256 hashing and Merkle tree structures, providing tamper-proof verification of organizational compliance posture.`,
      recommendations,
    });
  }

  private async getEvidencePackages(orgProfileId: number): Promise<EvidenceReference[]> {
    const packages = await db
      .select()
      .from(auditEvidencePackages)
      .where(eq(auditEvidencePackages.orgProfileId, orgProfileId));
    return packages.map((p) => ({
      packageId: p.id,
      integrityHash: p.integrityHash || "",
      frameworkScope: p.frameworkScope || [],
      totalItems: p.totalEvidenceItems || 0,
      status: p.status,
    }));
  }

  private async getAttestationData(orgId: string): Promise<AttestationData> {
    const [trees, proofCountResult, certificates] = await Promise.all([
      db.select().from(merkleTrees).where(eq(merkleTrees.orgId, orgId)),
      db.select({ count: sql<number>`count(*)::int` }).from(merkleProofs),
      db.select().from(anchoringCertificates).where(eq(anchoringCertificates.orgId, orgId)),
    ]);

    return {
      merkleRoots: trees.map((t) => ({
        treeId: t.id,
        root: t.merkleRoot,
        treeType: t.treeType,
        leafCount: t.leafCount,
        chain: t.chain,
        anchoredAt: t.anchoredAt?.toISOString() || null,
      })),
      totalProofCount: proofCountResult[0]?.count || 0,
      anchoringCertificates: certificates.map((c) => ({
        certificateId: c.certificateId,
        documentTitle: c.documentTitle,
        chain: c.chain,
        transactionHash: c.transactionHash,
        blockNumber: c.blockNumber,
        explorerUrl: c.explorerUrl,
      })),
    };
  }

  private buildReportData(params: {
    title: string;
    reportType: string;
    framework: string;
    orgProfileId: number;
    sections: ReportSection[];
    evidencePackages: EvidenceReference[];
    attestation: AttestationData;
    overallScore: number;
    executiveSummary: string;
    recommendations: RecommendationItem[];
  }): AuditReportData {
    const reportData: AuditReportData = {
      metadata: {
        title: params.title,
        reportType: params.reportType,
        framework: params.framework,
        generatedAt: new Date().toISOString(),
        orgProfileId: params.orgProfileId,
        auditorInfo: "Halogate Automated Compliance Engine",
        reportVersion: "1.0",
        confidentiality: "CONFIDENTIAL - For Authorized Recipients Only",
      },
      executiveSummary: params.executiveSummary,
      overallComplianceScore: params.overallScore,
      sections: params.sections,
      evidenceReferences: params.evidencePackages,
      attestationData: params.attestation,
      recommendations: params.recommendations,
      integrityHash: "",
    };

    reportData.integrityHash = sha256(JSON.stringify(reportData));
    return reportData;
  }

  private generateIsoRecommendations(
    controls: any[],
    objectives: any[],
    improvements: any[],
  ): RecommendationItem[] {
    const recs: RecommendationItem[] = [];
    const notStarted = controls.filter(
      (c) => c.implementationStatus === "not_started" || c.implementationStatus === "planned",
    );
    if (notStarted.length > 0)
      recs.push({
        priority: "high",
        area: "Control Implementation",
        description: `${notStarted.length} controls not yet started - prioritize critical security controls`,
        framework: "ISO 27001",
      });
    const missingEvidence = controls.filter(
      (c) =>
        !c.evidence &&
        (c.implementationStatus === "implemented" || c.implementationStatus === "operational"),
    );
    if (missingEvidence.length > 0)
      recs.push({
        priority: "medium",
        area: "Evidence Gaps",
        description: `${missingEvidence.length} implemented controls lack documented evidence`,
        framework: "ISO 27001",
      });
    const unverified = improvements.filter(
      (i) => !i.effectivenessVerified && (i.status === "completed" || i.status === "implemented"),
    );
    if (unverified.length > 0)
      recs.push({
        priority: "medium",
        area: "Effectiveness Verification",
        description: `${unverified.length} completed improvements pending effectiveness verification`,
        framework: "ISO 27001",
      });
    if (objectives.length === 0)
      recs.push({
        priority: "medium",
        area: "Security Objectives",
        description: "No security objectives defined - establish measurable targets",
        framework: "ISO 27001",
      });
    return recs;
  }

  private generateDoraRecommendations(
    riskMgmt: any[],
    incidents: any[],
    oversight: any[],
    infoSharing: any[],
  ): RecommendationItem[] {
    const recs: RecommendationItem[] = [];
    if (riskMgmt.length === 0)
      recs.push({
        priority: "critical",
        area: "ICT Risk Management",
        description: "No ICT risk management framework documented - required under DORA Art. 5-15",
        framework: "DORA",
      });
    const openIncidents = incidents.filter(
      (i) => i.status === "open" || i.status === "investigating",
    );
    if (openIncidents.length > 0)
      recs.push({
        priority: "high",
        area: "Open Incidents",
        description: `${openIncidents.length} unresolved ICT incidents require remediation`,
        framework: "DORA",
      });
    if (oversight.length === 0)
      recs.push({
        priority: "high",
        area: "Third-Party Oversight",
        description:
          "No ICT third-party oversight requirements documented - required under DORA Art. 31-44",
        framework: "DORA",
      });
    if (infoSharing.length === 0)
      recs.push({
        priority: "medium",
        area: "Information Sharing",
        description:
          "Consider establishing threat intelligence sharing arrangements per DORA Art. 45",
        framework: "DORA",
      });
    return recs;
  }

  private generateMicaRecommendations(
    utility: any[],
    art: any[],
    emt: any[],
    casp: any[],
  ): RecommendationItem[] {
    const recs: RecommendationItem[] = [];
    const nonCompliantUtility = utility.filter(
      (u) => u.complianceStatus !== "compliant" && u.complianceStatus !== "completed",
    );
    if (nonCompliantUtility.length > 0)
      recs.push({
        priority: "high",
        area: "Utility Token Compliance",
        description: `${nonCompliantUtility.length} utility token requirements not yet compliant`,
        framework: "MiCA",
      });
    const nonCompliantArt = art.filter(
      (a) => a.complianceStatus !== "compliant" && a.complianceStatus !== "completed",
    );
    if (nonCompliantArt.length > 0)
      recs.push({
        priority: "high",
        area: "ART Obligations",
        description: `${nonCompliantArt.length} asset-referenced token obligations outstanding`,
        framework: "MiCA",
      });
    const nonCompliantEmt = emt.filter(
      (e) => e.complianceStatus !== "compliant" && e.complianceStatus !== "completed",
    );
    if (nonCompliantEmt.length > 0)
      recs.push({
        priority: "high",
        area: "EMT Obligations",
        description: `${nonCompliantEmt.length} e-money token obligations require attention`,
        framework: "MiCA",
      });
    const nonCompliantCasp = casp.filter(
      (c) => c.complianceStatus !== "compliant" && c.complianceStatus !== "completed",
    );
    if (nonCompliantCasp.length > 0)
      recs.push({
        priority: "medium",
        area: "CASP Conditions",
        description: `${nonCompliantCasp.length} CASP operating conditions not fully compliant`,
        framework: "MiCA",
      });
    return recs;
  }

  async generateMilaForensicReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(`[AuditReportBuilder] Generating MILA forensic report for org ${orgProfileId}`);

    const [aiSummary, evidencePackages, attestation] = await Promise.all([
      aiGovernanceService.getGovernanceReportSummary(orgProfileId),
      this.getEvidencePackages(orgProfileId),
      this.getAttestationData(orgId),
    ]);

    const score = aiSummary.overallCompliancePercentage;

    const sections: ReportSection[] = [
      {
        sectionTitle: "Forensic Control Mapping",
        sectionType: "mila_forensics",
        items: aiSummary.criticalGaps.map((gap) => ({
          system: gap.systemName,
          risk: gap.riskCategory,
          status: gap.complianceStatus,
          mappedControls: gap.mappingCount,
          recommendation: "Increase control mapping density for forensic oversight",
        })),
        summary: `MILA forensic oversight audit of ${aiSummary.totalSystems} AI systems. ${aiSummary.criticalGaps.length} systems identified as critically under-mapped for forensics.`,
        complianceScore: score,
      },
      {
        sectionTitle: "Risk Pillar Distribution",
        sectionType: "ai_risk_distribution",
        items: Object.entries(aiSummary.riskDistribution).map(([tier, count]) => ({ tier, count })),
        summary: `AI risk profile: ${aiSummary.riskDistribution.prohibited || 0} prohibited, ${aiSummary.riskDistribution.high || 0} high risk systems across organization.`,
      },
    ];

    return this.buildReportData({
      title: "MILA AI Forensic Audit Report",
      reportType: "mila_forensic",
      framework: "MILA Forensic Standard v1.0",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: score,
      executiveSummary: `This forensic audit report confirms organizational maturity in AI system oversight at ${score}%. Total of ${aiSummary.totalSystems} systems are under management with ${aiSummary.riskDistribution.high || 0} high-risk systems anchored in the forensic ledger.`,
      recommendations: this.generateAiRecommendations(aiSummary),
    });
  }

  async generateEuAiActReport(orgProfileId: number): Promise<AuditReportData> {
    TenantEnforcement.requireTenant(orgProfileId);
    const orgId = String(orgProfileId);
    logger.info(
      `[AuditReportBuilder] Generating EU AI Act regulatory report for org ${orgProfileId}`,
    );

    const [aiSummary, evidencePackages, attestation] = await Promise.all([
      aiGovernanceService.getGovernanceReportSummary(orgProfileId),
      this.getEvidencePackages(orgProfileId),
      this.getAttestationData(orgId),
    ]);

    const score = aiSummary.overallCompliancePercentage;

    const sections: ReportSection[] = [
      {
        sectionTitle: "Regulatory Compliance Matrix",
        sectionType: "eu_ai_act_matrix",
        items: aiSummary.statusDistribution.map((s) => ({ status: s.status, count: s.count })),
        summary: `EU AI Act regulatory posture for ${aiSummary.totalSystems} systems. Organization is ${score}% compliant with declared requirements.`,
        complianceScore: score,
      },
    ];

    return this.buildReportData({
      title: "EU AI Act Regulatory Compliance Report",
      reportType: "eu_ai_act",
      framework: "EU AI Act (2024/1689)",
      orgProfileId,
      sections,
      evidencePackages,
      attestation,
      overallScore: score,
      executiveSummary: `This regulatory audit documents compliance with the EU AI Act. Current posture is ${score}% with ${aiSummary.totalSystems} systems categorized by risk level.`,
      recommendations: this.generateAiRecommendations(aiSummary),
    });
  }

  private generateAiRecommendations(summary: any): RecommendationItem[] {
    const recs: RecommendationItem[] = [];
    if (summary.criticalGaps.length > 0) {
      recs.push({
        priority: "high",
        area: "AI Control Mapping",
        description: `${summary.criticalGaps.length} high-risk systems have critically low compliance mapping.`,
        framework: "MILA/EU AI Act",
      });
    }
    if (summary.overallCompliancePercentage < 70) {
      recs.push({
        priority: "medium",
        area: "Governance Rollout",
        description:
          "AI governance implementation is below target 70%. Expand oversight to more systems.",
        framework: "MILA/EU AI Act",
      });
    }
    return recs;
  }
}

export const auditReportBuilderService = new AuditReportBuilderService();
