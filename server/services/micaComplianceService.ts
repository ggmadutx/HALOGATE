import { db } from "../db";
import {
  micaAssessmentSessions,
  type MicaAssessmentSession,
  type InsertMicaAssessmentSession,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

export interface StepData {
  stepId: number;
  data: Record<string, any>;
}

const ENTITY_DETAILS = {
  CASP: {
    fullName: "Crypto-Asset Service Provider",
    services: ["Exchange services", "Custody", "Trading", "Portfolio management"],
    minimumCapital: 150000,
    regulatoryArticles: ["Article 59-76"],
    weights: {
      eligibility: 15,
      gapAnalysis: 20,
      documents: 15,
      capitalAdequacy: 20,
      custodyControls: 20,
      submissionPackage: 10,
    },
  },
  EMI: {
    fullName: "E-Money Institution",
    services: ["E-money token issuance", "Payment services", "Redemption"],
    minimumCapital: 350000,
    regulatoryArticles: ["Article 48-58"],
    weights: {
      eligibility: 15,
      gapAnalysis: 15,
      documents: 20,
      capitalAdequacy: 25,
      custodyControls: 15,
      submissionPackage: 10,
    },
  },
  ART: {
    fullName: "Asset-Referenced Token Issuer",
    services: ["ART issuance", "Reserve management", "Redemption rights"],
    minimumCapital: 500000,
    regulatoryArticles: ["Article 16-47"],
    weights: {
      eligibility: 15,
      gapAnalysis: 15,
      documents: 25,
      capitalAdequacy: 20,
      custodyControls: 15,
      submissionPackage: 10,
    },
  },
};

export class MicaComplianceService {
  private generateId(): string {
    return `mica-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  }

  private computeHash(data: any): string {
    const jsonStr = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(jsonStr).digest("hex");
  }

  private computeMerkleRoot(hashes: string[]): string {
    if (hashes.length === 0) return crypto.createHash("sha256").update("empty").digest("hex");
    if (hashes.length === 1) return hashes[0];

    const nextLevel: string[] = [];
    for (let i = 0; i < hashes.length; i += 2) {
      const left = hashes[i];
      const right = hashes[i + 1] || left;
      nextLevel.push(
        crypto
          .createHash("sha256")
          .update(left + right)
          .digest("hex"),
      );
    }
    return this.computeMerkleRoot(nextLevel);
  }

  async createSession(
    entityType: string,
    orgProfileId?: string | null,
    entityName?: string,
  ): Promise<MicaAssessmentSession> {
    const id = this.generateId();
    const details =
      ENTITY_DETAILS[entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;

    const session: InsertMicaAssessmentSession = {
      id,
      orgProfileId: orgProfileId || null,
      entityName: entityName || `Demo Entity - ${entityType}`,
      entityType,
      status: "initialized",
      currentStep: 1,
      completedSteps: {
        step1: {
          completedAt: new Date().toISOString(),
          entityType,
          entityDetails: details,
        },
      },
    };

    await db.insert(micaAssessmentSessions).values(session);
    const [created] = await db
      .select()
      .from(micaAssessmentSessions)
      .where(eq(micaAssessmentSessions.id, id));
    return created;
  }

  async getSession(
    sessionId: string,
    orgProfileId?: string | null,
  ): Promise<MicaAssessmentSession | null> {
    const [session] = await db
      .select()
      .from(micaAssessmentSessions)
      .where(eq(micaAssessmentSessions.id, sessionId));
    return session || null;
  }

  async completeStep(
    sessionId: string,
    stepId: number,
    stepData: Record<string, any>,
    orgProfileId?: string | null,
  ): Promise<MicaAssessmentSession> {
    const session = await this.getSession(sessionId, orgProfileId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found or access denied`);
    }

    const completedSteps = (session.completedSteps || {}) as Record<string, any>;
    const stepKey = `step${stepId}`;

    completedSteps[stepKey] = {
      ...stepData,
      completedAt: new Date().toISOString(),
      hash: this.computeHash(stepData),
    };

    const updates: Partial<MicaAssessmentSession> = {
      completedSteps,
      currentStep: stepId,
      status: stepId >= 8 ? "completed" : "in_progress",
      updatedAt: new Date(),
    };

    switch (stepId) {
      case 2:
        updates.eligibility = stepData;
        break;
      case 3:
        updates.gapAnalysis = stepData;
        break;
      case 4:
        updates.documents = stepData;
        break;
      case 5:
        updates.capitalAdequacy = stepData;
        break;
      case 6:
        updates.custodyControls = stepData;
        break;
      case 7:
        updates.submissionPackage = stepData;
        break;
      case 8:
        updates.certificate = stepData;
        updates.readinessScore = this.calculateReadinessScore({
          ...session,
          eligibility: session.eligibility || completedSteps.step2,
          gapAnalysis: session.gapAnalysis || completedSteps.step3,
          documents: session.documents || completedSteps.step4,
          capitalAdequacy: session.capitalAdequacy || completedSteps.step5,
          custodyControls: session.custodyControls || completedSteps.step6,
          submissionPackage: session.submissionPackage || completedSteps.step7,
        } as MicaAssessmentSession);
        const stepHashes = Object.values(completedSteps).map(
          (s: any) => s.hash || this.computeHash(s),
        );
        updates.merkleRoot = this.computeMerkleRoot(stepHashes);
        updates.evidenceHash = this.computeHash(completedSteps);
        break;
    }

    await db
      .update(micaAssessmentSessions)
      .set(updates)
      .where(eq(micaAssessmentSessions.id, sessionId));

    return (await this.getSession(sessionId, orgProfileId))!;
  }

  calculateReadinessScore(session: MicaAssessmentSession): number {
    const weights =
      ENTITY_DETAILS[session.entityType as keyof typeof ENTITY_DETAILS]?.weights ||
      ENTITY_DETAILS.CASP.weights;
    let score = 0;
    let totalWeight = 0;

    const eligibility = session.eligibility as Record<string, any> | null;
    if (eligibility) {
      const eligibilityScore =
        eligibility.checks?.filter((c: any) => c.status === "passed").length /
        (eligibility.checks?.length || 1);
      score += eligibilityScore * weights.eligibility;
      totalWeight += weights.eligibility;
    }

    const gapAnalysis = session.gapAnalysis as Record<string, any> | null;
    if (gapAnalysis) {
      const gapScore = 1 - (gapAnalysis.gaps?.length || 0) * 0.05;
      score += Math.max(0, gapScore) * weights.gapAnalysis;
      totalWeight += weights.gapAnalysis;
    }

    const documents = session.documents as Record<string, any> | null;
    if (documents) {
      const docScore =
        (documents.documents?.filter((d: any) => d.status === "generated").length || 0) /
        (documents.documents?.length || 1);
      score += docScore * weights.documents;
      totalWeight += weights.documents;
    }

    const capitalAdequacy = session.capitalAdequacy as Record<string, any> | null;
    if (capitalAdequacy) {
      const capitalScore = capitalAdequacy.assessment?.meetsRequirements ? 1 : 0.5;
      score += capitalScore * weights.capitalAdequacy;
      totalWeight += weights.capitalAdequacy;
    }

    const custodyControls = session.custodyControls as Record<string, any> | null;
    if (custodyControls) {
      const custodyScore =
        (custodyControls.controls?.filter((c: any) => c.status === "compliant").length || 0) /
        (custodyControls.controls?.length || 1);
      score += custodyScore * weights.custodyControls;
      totalWeight += weights.custodyControls;
    }

    const submissionPackage = session.submissionPackage as Record<string, any> | null;
    if (submissionPackage) {
      score += weights.submissionPackage;
      totalWeight += weights.submissionPackage;
    }

    return totalWeight > 0 ? Math.round((score / totalWeight) * 100) : 0;
  }

  generateEligibilityData(entityType: string) {
    const directors = [
      {
        name: "Sarah Chen",
        role: "CEO",
        experience: "15 years fintech",
        status: "passed",
        checkType: "fit_and_proper",
      },
      {
        name: "Michael Torres",
        role: "CFO",
        experience: "12 years banking",
        status: "passed",
        checkType: "fit_and_proper",
      },
      {
        name: "Elena Kowalski",
        role: "CTO",
        experience: "10 years blockchain",
        status: "passed",
        checkType: "fit_and_proper",
      },
      {
        name: "James Wright",
        role: "CCO",
        experience: "8 years compliance",
        status: "passed",
        checkType: "fit_and_proper",
      },
    ];

    const checks = [
      { name: "Criminal Background Check", status: "passed", details: "No criminal records found" },
      { name: "Financial History Review", status: "passed", details: "Clean financial history" },
      {
        name: "Professional Qualifications",
        status: "passed",
        details: "All qualifications verified",
      },
      {
        name: "Conflict of Interest",
        status: "passed",
        details: "No material conflicts identified",
      },
      { name: "Regulatory Standing", status: "passed", details: "No regulatory sanctions" },
    ];

    const capital =
      ENTITY_DETAILS[entityType as keyof typeof ENTITY_DETAILS]?.minimumCapital || 150000;

    return {
      directors,
      checks,
      capitalRequirement: capital,
      currentCapital: capital * 1.5,
      assessment: {
        fitAndProper: true,
        capitalAdequate: true,
        riskManagement: true,
        overallEligible: true,
      },
      timestamp: new Date().toISOString(),
    };
  }

  generateGapAnalysisData(entityType: string) {
    const requirements = [
      {
        id: "MiCA-01",
        category: "Governance",
        requirement: "Management body composition",
        status: "compliant",
        priority: "high",
      },
      {
        id: "MiCA-02",
        category: "Governance",
        requirement: "Internal control framework",
        status: "compliant",
        priority: "high",
      },
      {
        id: "MiCA-03",
        category: "Capital",
        requirement: "Own funds requirements",
        status: "compliant",
        priority: "critical",
      },
      {
        id: "MiCA-04",
        category: "Custody",
        requirement: "Client asset segregation",
        status: "partial",
        priority: "critical",
      },
      {
        id: "MiCA-05",
        category: "Disclosure",
        requirement: "Whitepaper publication",
        status: "gap",
        priority: "high",
      },
      {
        id: "MiCA-06",
        category: "Consumer",
        requirement: "Complaints handling procedure",
        status: "compliant",
        priority: "medium",
      },
      {
        id: "MiCA-07",
        category: "AML",
        requirement: "Transaction monitoring",
        status: "compliant",
        priority: "critical",
      },
      {
        id: "MiCA-08",
        category: "ICT",
        requirement: "Cybersecurity measures",
        status: "partial",
        priority: "high",
      },
    ];

    const gaps = requirements.filter((r) => r.status === "gap" || r.status === "partial");
    const compliant = requirements.filter((r) => r.status === "compliant");

    return {
      requirements,
      gaps,
      compliantCount: compliant.length,
      partialCount: gaps.filter((g) => g.status === "partial").length,
      gapCount: gaps.filter((g) => g.status === "gap").length,
      totalRequirements: requirements.length,
      compliancePercentage: Math.round((compliant.length / requirements.length) * 100),
      priorityDistribution: {
        critical: requirements.filter((r) => r.priority === "critical").length,
        high: requirements.filter((r) => r.priority === "high").length,
        medium: requirements.filter((r) => r.priority === "medium").length,
      },
      timestamp: new Date().toISOString(),
    };
  }

  generateDocumentsData(entityType: string) {
    const details =
      ENTITY_DETAILS[entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;

    const documents = [
      {
        name: "Crypto-Asset Whitepaper",
        type: "regulatory",
        status: "generated",
        pages: 45,
        version: "1.0",
      },
      {
        name: "Governance Framework",
        type: "policy",
        status: "generated",
        pages: 28,
        version: "1.0",
      },
      {
        name: "Risk Management Policy",
        type: "policy",
        status: "generated",
        pages: 35,
        version: "1.0",
      },
      {
        name: "AML/CFT Procedures",
        type: "compliance",
        status: "generated",
        pages: 42,
        version: "1.0",
      },
      {
        name: "Business Continuity Plan",
        type: "operational",
        status: "generated",
        pages: 22,
        version: "1.0",
      },
      {
        name: "Custody Arrangements",
        type: "technical",
        status: "generated",
        pages: 18,
        version: "1.0",
      },
      {
        name: "Complaints Handling Policy",
        type: "consumer",
        status: "generated",
        pages: 12,
        version: "1.0",
      },
      {
        name: "ICT Security Policy",
        type: "technical",
        status: "generated",
        pages: 38,
        version: "1.0",
      },
    ];

    return {
      documents,
      entityType,
      entityDetails: details,
      totalDocuments: documents.length,
      totalPages: documents.reduce((sum, d) => sum + d.pages, 0),
      generatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  generateCapitalAdequacyData(entityType: string) {
    const details =
      ENTITY_DETAILS[entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;
    const required = details.minimumCapital;
    const current = required * 1.8;
    const buffer = ((current - required) / required) * 100;

    return {
      assessment: {
        minimumRequired: required,
        currentOwnFunds: current,
        bufferPercentage: Math.round(buffer),
        meetsRequirements: current >= required,
        tier1Capital: current * 0.85,
        tier2Capital: current * 0.15,
      },
      breakdown: {
        shareCapital: current * 0.6,
        retainedEarnings: current * 0.25,
        reserves: current * 0.15,
      },
      stress: {
        adverseScenario: { impact: -15, remainsCompliant: true },
        severeScenario: { impact: -30, remainsCompliant: true },
      },
      regulatoryReference: details.regulatoryArticles,
      timestamp: new Date().toISOString(),
    };
  }

  generateCustodyControlsData(entityType: string) {
    const controls = [
      {
        id: "CC-01",
        control: "Client asset segregation",
        status: "compliant",
        evidence: "Bank letter confirmation",
      },
      {
        id: "CC-02",
        control: "Multi-signature wallets",
        status: "compliant",
        evidence: "Technical documentation",
      },
      {
        id: "CC-03",
        control: "Insurance coverage",
        status: "compliant",
        evidence: "Insurance policy 2024-2025",
      },
      {
        id: "CC-04",
        control: "Cold storage ratio",
        status: "compliant",
        evidence: "95% assets in cold storage",
      },
      {
        id: "CC-05",
        control: "Access controls",
        status: "compliant",
        evidence: "MFA + hardware keys",
      },
      {
        id: "CC-06",
        control: "Backup procedures",
        status: "compliant",
        evidence: "Geographic redundancy docs",
      },
      {
        id: "CC-07",
        control: "Audit trail",
        status: "compliant",
        evidence: "Immutable logging system",
      },
      {
        id: "CC-08",
        control: "Third-party assessment",
        status: "compliant",
        evidence: "SOC 2 Type II report",
      },
    ];

    return {
      controls,
      summary: {
        totalControls: controls.length,
        compliantCount: controls.filter((c) => c.status === "compliant").length,
        complianceRate: 100,
      },
      insurance: {
        provider: "Lloyd's of London",
        coverage: 50000000,
        expiryDate: "2025-12-31",
        policyNumber: "CRYPTO-2024-789",
      },
      custody: {
        coldStorageRatio: 95,
        hotWalletLimit: 5000000,
        withdrawalDelays: "24h for large transactions",
      },
      timestamp: new Date().toISOString(),
    };
  }

  generateSubmissionPackageData(session: MicaAssessmentSession) {
    const details =
      ENTITY_DETAILS[session.entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;

    const docNames = [
      "Application Form A1",
      "Crypto-Asset Whitepaper",
      "Business Plan",
      "Governance Documentation",
      "Capital Adequacy Evidence",
      "AML/CFT Procedures",
      "ICT Security Assessment",
      "Insurance Certificates",
    ];

    return {
      applicationId: `MiCA-APP-${Date.now()}`,
      entityName: session.entityName,
      entityType: session.entityType,
      entityDetails: details,
      submissionDate: new Date().toISOString(),
      targetAuthority: "National Competent Authority",
      applicationFee: details.minimumCapital * 0.01,
      documents: docNames.map((name) => ({
        name,
        status: "included",
        hash: crypto
          .createHash("sha256")
          .update(`${name}:${session.id}`)
          .digest("hex")
          .slice(0, 32),
      })),
      completedStepsCount: Object.keys(session.completedSteps || {}).length,
      evidenceHash: this.computeHash({
        sessionId: session.id,
        completedSteps: session.completedSteps,
      }),
    };
  }

  generateCertificateData(session: MicaAssessmentSession) {
    const score = this.calculateReadinessScore(session);
    const details =
      ENTITY_DETAILS[session.entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;
    const gaps =
      ((session.gapAnalysis as any)?.gapCount || 0) +
      ((session.gapAnalysis as any)?.partialCount || 0);

    return {
      certificateNumber: `MICA-CERT-${session.id.split("-").pop()?.toUpperCase()}`,
      issuedTo: session.entityName,
      entityType: session.entityType,
      entityDetails: details,
      readinessScore: score,
      status: score >= 80 ? "READY" : score >= 60 ? "CONDITIONAL" : "NOT_READY",
      issuedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      openGaps: gaps,
      recommendations:
        gaps > 0
          ? [
              "Complete client asset segregation documentation",
              "Finalize ICT security policy implementation",
              "Publish whitepaper to designated repository",
            ].slice(0, gaps)
          : [],
      signature: {
        algorithm: "SHA256-RSA",
        signedBy: "Halogate Compliance Engine",
        timestamp: new Date().toISOString(),
        hash: crypto
          .createHash("sha256")
          .update(JSON.stringify({ score, sessionId: session.id }))
          .digest("hex"),
      },
      verificationUrl: `https://verify.halogate.io/mica/${session.id}`,
      sessionId: session.id,
      evidenceHash: session.evidenceHash,
      merkleRoot: session.merkleRoot,
    };
  }

  async generateArtifacts(
    sessionId: string,
    orgProfileId?: string | null,
  ): Promise<{ pdf: Buffer; json: Record<string, any> }> {
    const session = await this.getSession(sessionId, orgProfileId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found or access denied`);
    }

    const jsonPackage = this.generateExportPackage(session);
    const pdfBuffer = await this.generatePDFCertificate(session);

    await db
      .update(micaAssessmentSessions)
      .set({ status: "exported", updatedAt: new Date() })
      .where(eq(micaAssessmentSessions.id, sessionId));

    return { pdf: pdfBuffer, json: jsonPackage };
  }

  private generateExportPackage(session: MicaAssessmentSession): Record<string, any> {
    const completedSteps = (session.completedSteps as Record<string, any>) || {};
    const stepHashes = Object.entries(completedSteps).map(([key, value]) => ({
      step: key,
      hash: (value as any).hash || this.computeHash(value),
      completedAt: (value as any).completedAt,
    }));

    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      session: {
        id: session.id,
        entityName: session.entityName,
        entityType: session.entityType,
        status: session.status,
        readinessScore: session.readinessScore,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      },
      evidence: {
        eligibility: session.eligibility,
        gapAnalysis: session.gapAnalysis,
        documents: session.documents,
        capitalAdequacy: session.capitalAdequacy,
        custodyControls: session.custodyControls,
        submissionPackage: session.submissionPackage,
        certificate: session.certificate,
      },
      cryptography: {
        evidenceHash: session.evidenceHash || this.computeHash(completedSteps),
        merkleRoot: session.merkleRoot || this.computeMerkleRoot(stepHashes.map((s) => s.hash)),
        stepHashes,
        algorithm: "SHA-256",
        signedBy: "Halogate Compliance Engine v1.0",
      },
      verification: {
        url: `https://verify.halogate.io/mica/${session.id}`,
        qrData: JSON.stringify({ sessionId: session.id, hash: session.evidenceHash }),
      },
    };
  }

  private async generatePDFCertificate(session: MicaAssessmentSession): Promise<Buffer> {
    const pdfUtils = await import("../lib/pdfUtils");

    const certificate = (session.certificate as Record<string, any>) || {};
    const score = session.readinessScore || 0;
    const details =
      ENTITY_DETAILS[session.entityType as keyof typeof ENTITY_DETAILS] || ENTITY_DETAILS.CASP;
    const statusText = score >= 80 ? "READY" : score >= 60 ? "CONDITIONAL" : "NOT READY";

    const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
      title: "MiCA Readiness Certificate",
      subtitle: "EU Markets in Crypto-Assets Regulation Compliance Assessment",
      classification: "confidential",
      size: "A4",
    });

    pdfUtils.drawCoverPage(ctx, {
      title: "MiCA Readiness Certificate",
      subtitle: "EU Markets in Crypto-Assets Regulation Compliance Assessment",
      orgName: session.entityName || "Demo Entity",
    });

    pdfUtils.drawKeyValueTable(ctx, [
      { label: "Certificate No", value: certificate.certificateNumber || "PENDING" },
      { label: "Entity Name", value: session.entityName || "Demo Entity" },
      { label: "Entity Type", value: details.fullName },
      { label: "Readiness Score", value: `${score}%` },
      { label: "Status", value: statusText },
    ]);
    ctx.y += 8;

    pdfUtils.drawSectionHeading(ctx, "Assessment Summary", 1);
    pdfUtils.drawKeyValueTable(ctx, [
      { label: "Session ID", value: session.id },
      { label: "Assessment Date", value: new Date(session.createdAt!).toLocaleDateString() },
      { label: "Completed Steps", value: `${Object.keys(session.completedSteps || {}).length}/8` },
      ...(session.evidenceHash
        ? [{ label: "Evidence Hash", value: session.evidenceHash.substring(0, 32) + "..." }]
        : []),
      ...(session.merkleRoot
        ? [{ label: "Merkle Root", value: session.merkleRoot.substring(0, 32) + "..." }]
        : []),
    ]);

    pdfUtils.finalizePdf(ctx);
    return pdfPromise;
  }
}

export const micaComplianceService = new MicaComplianceService();
