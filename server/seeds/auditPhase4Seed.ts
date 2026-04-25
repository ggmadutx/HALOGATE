import { db } from "../db";
import { orgProfiles, managementReviews } from "@shared/schema";
import {
  evidenceChainEntries,
  evidenceIntegrityVerifications,
  controlEffectivenessRollups,
  auditorEvidenceRequests,
  auditorEvidenceResponses,
} from "@shared/schema-audit-phase4";
import { eq, count } from "drizzle-orm";
import { logger } from "../logger";
import crypto from "crypto";

export async function seedPhase4Data() {
  try {
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(1);
    if (!orgs.length) {
      logger.info("[Phase4 Seed] No org profiles found, skipping seed");
      return;
    }
    const orgId = orgs[0].id;

    const [existingEntries] = await db
      .select({ cnt: count() })
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, orgId));
    if (existingEntries && existingEntries.cnt > 0) {
      logger.info("[Phase4 Seed] Phase 4 data already exists, skipping seed");
      return;
    }

    logger.info(`[Phase4 Seed] Seeding Phase 4 data for org ${orgId}...`);

    const chainConfigs = [
      {
        chainId: "ISO-27001-ISMS-Chain",
        entries: [
          { type: "policy", sourceTitle: "Information Security Policy v3.2" },
          { type: "control_test", sourceTitle: "A.8.2 Cryptographic Controls Test" },
          { type: "risk_assessment", sourceTitle: "Annual Risk Assessment 2026" },
          { type: "review", sourceTitle: "ISMS Management Review Q1 2026" },
          { type: "attestation", sourceTitle: "ISO 27001 Compliance Attestation" },
          { type: "training", sourceTitle: "Security Awareness Training Completion Report" },
          { type: "incident", sourceTitle: "Incident Response Drill Results March 2026" },
          { type: "control_test", sourceTitle: "A.9.2 User Access Rights Review Test" },
        ],
        anchoredCount: 3,
      },
      {
        chainId: "SOC2-TSC-Chain",
        entries: [
          { type: "control_test", sourceTitle: "CC6.1 Logical Access Controls Test" },
          { type: "attestation", sourceTitle: "Trust Services Criteria Attestation" },
          { type: "review", sourceTitle: "SOC 2 Readiness Assessment Review" },
          { type: "policy", sourceTitle: "SOC 2 Security Policy Documentation" },
          { type: "control_test", sourceTitle: "CC7.2 System Monitoring Controls Test" },
          { type: "attestation", sourceTitle: "SOC 2 Type II Period Attestation" },
        ],
        anchoredCount: 2,
      },
      {
        chainId: "GDPR-DPA-Chain",
        entries: [
          { type: "policy", sourceTitle: "Data Protection Policy v2.1" },
          { type: "risk_assessment", sourceTitle: "DPIA for Customer Database" },
          { type: "control_test", sourceTitle: "Article 32 Security Measures Test" },
          { type: "review", sourceTitle: "DPO Annual Compliance Review" },
          { type: "attestation", sourceTitle: "GDPR Data Processing Agreement Attestation" },
        ],
        anchoredCount: 1,
      },
    ];

    for (const chain of chainConfigs) {
      let previousChainHash: string | null = null;

      for (let i = 0; i < chain.entries.length; i++) {
        const entry = chain.entries[i];
        const sequenceNumber = i + 1;
        const contentHash = crypto
          .createHash("sha256")
          .update(entry.sourceTitle + sequenceNumber)
          .digest("hex");

        let chainHash: string;
        let previousHash: string | null = null;

        if (i === 0) {
          previousHash = null;
          chainHash = contentHash;
        } else {
          previousHash = previousChainHash;
          chainHash = crypto
            .createHash("sha256")
            .update(previousHash + contentHash)
            .digest("hex");
        }

        const isAnchored = i >= chain.entries.length - chain.anchoredCount;

        await db.insert(evidenceChainEntries).values({
          orgProfileId: orgId,
          chainId: chain.chainId,
          sequenceNumber,
          evidenceType: entry.type,
          sourceId: `SRC-${chain.chainId}-${sequenceNumber}`,
          sourceTitle: entry.sourceTitle,
          contentHash,
          previousHash,
          chainHash,
          signedBy: "ISMS Compliance Engine",
          anchoredToBlockchain: isAnchored,
          blockchainTxHash: isAnchored
            ? "0x" +
              crypto
                .createHash("sha256")
                .update(`seed-anchor:${chainHash}:${chain.chainId}:${sequenceNumber}`)
                .digest("hex")
            : null,
          anchoredAt: isAnchored ? new Date() : null,
          metadata: { seeded: true, source: "phase4-seed" },
        });

        previousChainHash = chainHash;
      }
    }

    logger.info(`[Phase4 Seed] Inserted evidence chain entries for 3 chains`);

    const verificationConfigs = [
      {
        chainId: "ISO-27001-ISMS-Chain",
        entriesVerified: 8,
        method: "automatic",
        verifiedBy: "Compliance Bot",
      },
      {
        chainId: "SOC2-TSC-Chain",
        entriesVerified: 6,
        method: "automatic",
        verifiedBy: "Compliance Bot",
      },
      {
        chainId: "GDPR-DPA-Chain",
        entriesVerified: 5,
        method: "manual",
        verifiedBy: "Chief Compliance Officer",
      },
    ];

    for (const v of verificationConfigs) {
      const verificationId = `VER-${v.chainId}-${crypto.randomBytes(4).toString("hex")}`;
      const reportHash = crypto.createHash("sha256").update(verificationId).digest("hex");

      await db.insert(evidenceIntegrityVerifications).values({
        orgProfileId: orgId,
        chainId: v.chainId,
        verificationId,
        entriesVerified: v.entriesVerified,
        chainIntact: true,
        verifiedBy: v.verifiedBy,
        verificationMethod: v.method,
        reportHash,
      });
    }

    logger.info(`[Phase4 Seed] Inserted 3 evidence integrity verifications`);

    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setFullYear(periodStart.getFullYear() - 1);

    const rollupConfigs = [
      {
        controlId: "A.5.1",
        controlName: "Information Security Policies",
        effectiveness: 98,
        totalTests: 12,
        passedTests: 12,
        sampleMethod: "systematic",
        locked: true,
      },
      {
        controlId: "A.6.1",
        controlName: "Security Organization",
        effectiveness: 95,
        totalTests: 10,
        passedTests: 10,
        sampleMethod: "risk_based",
        locked: true,
      },
      {
        controlId: "A.7.1",
        controlName: "HR Security",
        effectiveness: 100,
        totalTests: 8,
        passedTests: 8,
        sampleMethod: "random",
        locked: true,
      },
      {
        controlId: "A.8.1",
        controlName: "Asset Management",
        effectiveness: 92,
        totalTests: 12,
        passedTests: 11,
        sampleMethod: "systematic",
        locked: false,
        deviations: [
          { description: "Asset inventory incomplete for 2 remote offices", severity: "low" },
        ],
      },
      {
        controlId: "A.8.2",
        controlName: "Cryptographic Controls",
        effectiveness: 96,
        totalTests: 10,
        passedTests: 10,
        sampleMethod: "risk_based",
        locked: true,
      },
      {
        controlId: "A.9.1",
        controlName: "Access Control Policy",
        effectiveness: 90,
        totalTests: 10,
        passedTests: 9,
        sampleMethod: "random",
        locked: false,
        deviations: [
          {
            description: "Access review delayed by 2 weeks for contractor accounts",
            severity: "medium",
          },
        ],
      },
      {
        controlId: "A.9.2",
        controlName: "User Access Management",
        effectiveness: 88,
        totalTests: 8,
        passedTests: 7,
        sampleMethod: "risk_based",
        locked: false,
        exceptions: [
          { description: "Legacy system does not support role-based access", mitigated: true },
        ],
      },
      {
        controlId: "A.10.1",
        controlName: "Communications Security",
        effectiveness: 94,
        totalTests: 8,
        passedTests: 8,
        sampleMethod: "systematic",
        locked: false,
      },
      {
        controlId: "A.11.1",
        controlName: "Physical Security",
        effectiveness: 91,
        totalTests: 11,
        passedTests: 10,
        sampleMethod: "random",
        locked: true,
      },
      {
        controlId: "A.12.1",
        controlName: "Operations Security",
        effectiveness: 93,
        totalTests: 14,
        passedTests: 13,
        sampleMethod: "systematic",
        locked: false,
      },
      {
        controlId: "A.12.2",
        controlName: "Protection from Malware",
        effectiveness: 97,
        totalTests: 10,
        passedTests: 10,
        sampleMethod: "risk_based",
        locked: true,
      },
      {
        controlId: "A.13.1",
        controlName: "Network Security",
        effectiveness: 89,
        totalTests: 9,
        passedTests: 8,
        sampleMethod: "random",
        locked: false,
      },
      {
        controlId: "A.14.1",
        controlName: "Secure Development",
        effectiveness: 85,
        totalTests: 10,
        passedTests: 9,
        sampleMethod: "risk_based",
        locked: false,
      },
      {
        controlId: "A.15.1",
        controlName: "Supplier Security",
        effectiveness: 82,
        totalTests: 11,
        passedTests: 9,
        sampleMethod: "systematic",
        locked: false,
      },
      {
        controlId: "A.16.1",
        controlName: "Incident Management",
        effectiveness: 94,
        totalTests: 8,
        passedTests: 8,
        sampleMethod: "risk_based",
        locked: true,
      },
    ];

    for (const r of rollupConfigs) {
      const failedTests = r.totalTests - r.passedTests;
      let operatingStatus = "effective";
      if (r.effectiveness < 85) operatingStatus = "partially_effective";
      else if (r.effectiveness < 90) operatingStatus = "partially_effective";

      const rollupId = `RLP-SEED-${r.controlId}-${crypto.randomBytes(4).toString("hex")}`;

      await db.insert(controlEffectivenessRollups).values({
        orgProfileId: orgId,
        rollupId,
        controlId: r.controlId,
        controlName: r.controlName,
        framework: "ISO 27001",
        periodStart,
        periodEnd: now,
        totalTests: r.totalTests,
        passedTests: r.passedTests,
        failedTests,
        effectivenessPercent: r.effectiveness,
        operatingStatus,
        sampleSize: Math.ceil(r.totalTests * 0.6),
        sampleMethod: r.sampleMethod,
        exceptions: (r as any).exceptions || null,
        deviations: (r as any).deviations || null,
        lockedAt: r.locked ? now : null,
        lockedBy: r.locked ? "CISO" : null,
      });
    }

    logger.info(`[Phase4 Seed] Inserted 15 control effectiveness rollups`);

    const requestConfigs = [
      {
        requestNumber: "AER-001",
        title: "Evidence of Management Commitment",
        isoClause: "5.1",
        status: "open",
        priority: "high",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: 10,
      },
      {
        requestNumber: "AER-002",
        title: "Risk Treatment Plan Documentation",
        isoClause: "6.1.2",
        status: "open",
        priority: "medium",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: 14,
      },
      {
        requestNumber: "AER-003",
        title: "Access Control Policy Evidence",
        isoClause: "9.2",
        status: "open",
        priority: "high",
        requestedBy: "DNV GL Assessment Team",
        daysUntilDue: 7,
      },
      {
        requestNumber: "AER-004",
        title: "Competence and Training Records",
        isoClause: "7.2",
        status: "in_progress",
        priority: "medium",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: 5,
      },
      {
        requestNumber: "AER-005",
        title: "Internal Audit Programme Evidence",
        isoClause: "9.2",
        status: "in_progress",
        priority: "high",
        requestedBy: "DNV GL Assessment Team",
        daysUntilDue: 3,
      },
      {
        requestNumber: "AER-006",
        title: "Operational Planning and Control Evidence",
        isoClause: "8.1",
        status: "submitted",
        priority: "medium",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: -2,
      },
      {
        requestNumber: "AER-007",
        title: "Information Security Objectives Documentation",
        isoClause: "6.2",
        status: "submitted",
        priority: "low",
        requestedBy: "DNV GL Assessment Team",
        daysUntilDue: 8,
      },
      {
        requestNumber: "AER-008",
        title: "Management Review Meeting Minutes",
        isoClause: "9.3",
        status: "submitted",
        priority: "high",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: -5,
      },
      {
        requestNumber: "AER-009",
        title: "Corrective Action Records",
        isoClause: "10.1",
        status: "accepted",
        priority: "critical",
        requestedBy: "DNV GL Assessment Team",
        daysUntilDue: -10,
      },
      {
        requestNumber: "AER-010",
        title: "Context of the Organization Analysis",
        isoClause: "4.1",
        status: "open",
        priority: "high",
        requestedBy: "Bureau Veritas Lead Auditor",
        daysUntilDue: -7,
        overdue: true,
      },
    ];

    const createdRequestIds: string[] = [];

    for (const cfg of requestConfigs) {
      const requestId = crypto.randomUUID();
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + cfg.daysUntilDue);

      await db.insert(auditorEvidenceRequests).values({
        orgProfileId: orgId,
        requestId,
        requestNumber: cfg.requestNumber,
        requestedBy: cfg.requestedBy,
        isoClause: cfg.isoClause,
        controlReference: cfg.isoClause,
        title: cfg.title,
        description: `Please provide documented evidence for ${cfg.title} as required under ISO 27001 clause ${cfg.isoClause} for the Stage 2 certification audit.`,
        priority: cfg.priority,
        status: cfg.status,
        dueDate,
        assignedTo: "compliance-team@halogate.com",
        slaDays: 7,
        isOverdue: !!(cfg as any).overdue,
        assignedAt: ["in_progress", "submitted", "accepted"].includes(cfg.status)
          ? new Date()
          : null,
        submittedAt: ["submitted", "accepted"].includes(cfg.status) ? new Date() : null,
        closedAt: cfg.status === "accepted" ? new Date() : null,
        closedBy: cfg.status === "accepted" ? cfg.requestedBy : null,
      });

      createdRequestIds.push(requestId);
    }

    logger.info(`[Phase4 Seed] Inserted 10 auditor evidence requests`);

    const responseConfigs = [
      {
        reqIdx: 3,
        type: "document",
        title: "ISMS Policy Manual v3.2.pdf",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "approved",
        reviewedBy: "Bureau Veritas Lead Auditor",
      },
      {
        reqIdx: 3,
        type: "system_export",
        title: "Training Completion Dashboard Export",
        submittedBy: "James Rodriguez - HR Manager",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 4,
        type: "document",
        title: "Internal Audit Schedule 2026.pdf",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "approved",
        reviewedBy: "DNV GL Assessment Team",
      },
      {
        reqIdx: 4,
        type: "narrative",
        title: "Audit Programme Methodology Statement",
        submittedBy: "Michael Park - Lead Internal Auditor",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 5,
        type: "document",
        title: "Operational Controls Procedure v2.4.pdf",
        submittedBy: "David Kim - Operations Manager",
        reviewStatus: "approved",
        reviewedBy: "Bureau Veritas Lead Auditor",
      },
      {
        reqIdx: 5,
        type: "screenshot",
        title: "Risk Register Screenshot",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 6,
        type: "document",
        title: "Information Security Objectives Matrix.pdf",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 6,
        type: "system_export",
        title: "Access Control Matrix Export",
        submittedBy: "Alex Wong - IT Security Analyst",
        reviewStatus: "approved",
        reviewedBy: "DNV GL Assessment Team",
      },
      {
        reqIdx: 7,
        type: "document",
        title: "Management Review Minutes Q4 2025.pdf",
        submittedBy: "Emily Taylor - Executive Assistant",
        reviewStatus: "approved",
        reviewedBy: "Bureau Veritas Lead Auditor",
      },
      {
        reqIdx: 7,
        type: "attestation",
        title: "CISO Management Commitment Attestation",
        submittedBy: "Robert Hughes - CISO",
        reviewStatus: "approved",
        reviewedBy: "Bureau Veritas Lead Auditor",
      },
      {
        reqIdx: 7,
        type: "screenshot",
        title: "KPI Dashboard Screenshot Q4",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 8,
        type: "document",
        title: "CAPA Register Extract.pdf",
        submittedBy: "Sarah Chen - ISMS Manager",
        reviewStatus: "approved",
        reviewedBy: "DNV GL Assessment Team",
      },
      {
        reqIdx: 8,
        type: "narrative",
        title: "Corrective Action Effectiveness Statement",
        submittedBy: "Michael Park - Lead Internal Auditor",
        reviewStatus: "approved",
        reviewedBy: "DNV GL Assessment Team",
      },
      {
        reqIdx: 8,
        type: "system_export",
        title: "Non-Conformity Tracking System Export",
        submittedBy: "Alex Wong - IT Security Analyst",
        reviewStatus: "pending",
        reviewedBy: null,
      },
      {
        reqIdx: 0,
        type: "document",
        title: "Information Security Policy Signed by CEO.pdf",
        submittedBy: "Emily Taylor - Executive Assistant",
        reviewStatus: "pending",
        reviewedBy: null,
      },
    ];

    for (const resp of responseConfigs) {
      const responseId = crypto.randomUUID();
      const evidenceHash = crypto
        .createHash("sha256")
        .update(resp.title + responseId)
        .digest("hex");

      await db.insert(auditorEvidenceResponses).values({
        orgProfileId: orgId,
        requestId: createdRequestIds[resp.reqIdx],
        responseId,
        responseType: resp.type,
        title: resp.title,
        description: `Evidence submission: ${resp.title}`,
        evidenceHash,
        fileUrl: `/uploads/evidence/${responseId}.pdf`,
        fileSize: Math.floor(Math.random() * 5000000) + 100000,
        submittedBy: resp.submittedBy,
        reviewStatus: resp.reviewStatus,
        reviewedBy: resp.reviewedBy,
      });
    }

    logger.info(`[Phase4 Seed] Inserted 15 auditor evidence responses`);

    try {
      const [existingReviews] = await db
        .select({ cnt: count() })
        .from(managementReviews)
        .where(eq(managementReviews.orgProfileId, orgId));
      if (!existingReviews || existingReviews.cnt === 0) {
        const reviewConfigs = [
          {
            reviewNumber: "MR-2026-Q1",
            title: "ISMS Management Review Q1 2026",
            reviewDate: new Date("2026-01-15"),
            periodStart: new Date("2025-10-01"),
            periodEnd: new Date("2025-12-31"),
            chairperson: "Robert Hughes - CISO",
            attendees: [
              "Robert Hughes - CISO",
              "Sarah Chen - ISMS Manager",
              "David Kim - Operations Manager",
              "Emily Taylor - CEO",
            ],
            status: "completed",
            nextReviewDate: new Date("2026-04-15"),
            decisions: [
              {
                decision: "Approved budget increase for security awareness program",
                owner: "Robert Hughes",
              },
              {
                decision: "Accepted residual risk for legacy system migration timeline",
                owner: "David Kim",
              },
            ],
            actionItems: [
              {
                action: "Complete ISO 27001 Stage 2 audit preparation",
                assignee: "Sarah Chen",
                dueDate: "2026-03-01",
                status: "in_progress",
              },
              {
                action: "Update risk treatment plan with Q1 findings",
                assignee: "Robert Hughes",
                dueDate: "2026-02-15",
                status: "completed",
              },
            ],
          },
          {
            reviewNumber: "MR-2025-Q4",
            title: "ISMS Management Review Q4 2025",
            reviewDate: new Date("2025-10-15"),
            periodStart: new Date("2025-07-01"),
            periodEnd: new Date("2025-09-30"),
            chairperson: "Robert Hughes - CISO",
            attendees: [
              "Robert Hughes - CISO",
              "Sarah Chen - ISMS Manager",
              "Michael Park - Lead Internal Auditor",
            ],
            status: "completed",
            nextReviewDate: new Date("2026-01-15"),
            decisions: [
              { decision: "Approved transition to ISO 27001:2022 controls", owner: "Sarah Chen" },
              { decision: "Authorized Phase 4 audit readiness initiative", owner: "Robert Hughes" },
            ],
            actionItems: [
              {
                action: "Deploy evidence chain integrity system",
                assignee: "Alex Wong",
                dueDate: "2025-12-31",
                status: "completed",
              },
              {
                action: "Complete control effectiveness rollup for all Annex A controls",
                assignee: "Sarah Chen",
                dueDate: "2026-01-31",
                status: "completed",
              },
            ],
          },
          {
            reviewNumber: "MR-2025-Q3",
            title: "ISMS Management Review Q3 2025",
            reviewDate: new Date("2025-07-15"),
            periodStart: new Date("2025-04-01"),
            periodEnd: new Date("2025-06-30"),
            chairperson: "Robert Hughes - CISO",
            attendees: ["Robert Hughes - CISO", "Sarah Chen - ISMS Manager"],
            status: "completed",
            nextReviewDate: new Date("2025-10-15"),
            decisions: [{ decision: "Approved BCDR testing schedule", owner: "David Kim" }],
            actionItems: [
              {
                action: "Conduct tabletop exercise for DR scenario",
                assignee: "David Kim",
                dueDate: "2025-09-30",
                status: "completed",
              },
            ],
          },
        ];

        for (const review of reviewConfigs) {
          await db.insert(managementReviews).values({
            orgProfileId: orgId,
            reviewNumber: review.reviewNumber,
            title: review.title,
            reviewDate: review.reviewDate,
            periodStart: review.periodStart,
            periodEnd: review.periodEnd,
            chairperson: review.chairperson,
            attendees: review.attendees,
            status: review.status,
            nextReviewDate: review.nextReviewDate,
            decisions: review.decisions,
            actionItems: review.actionItems,
            statusOfPreviousActions:
              "All previous action items reviewed and tracked to completion.",
            changesInExternalContext:
              "New regulatory requirements from NIS2 Directive assessed. No material impact on current ISMS scope.",
            changesInInternalContext:
              "Organizational growth: 3 new team members onboarded with security training completed.",
            feedbackOnPerformance: {
              incidentCount: 2,
              dsarResponseTime: "3.2 days average",
              controlEffectiveness: "93% overall",
              trainingCompletion: "97%",
            },
            riskAssessmentResults:
              "14 risks identified, 12 treated to acceptable levels, 2 accepted with compensating controls.",
            improvementOpportunities:
              "Automate evidence collection for Annex A controls. Implement continuous monitoring dashboards.",
            resourceRequirements: "Additional security analyst position approved for Q2 2026.",
            improvementsApproved:
              "Evidence chain integrity system deployment. Automated control effectiveness rollup generation.",
          });
        }

        logger.info(`[Phase4 Seed] Inserted 3 management review records`);
      } else {
        logger.info(`[Phase4 Seed] Management reviews already exist, skipping`);
      }
    } catch (mgmtError) {
      logger.warn(
        "[Phase4 Seed] Could not seed management reviews (table may not exist):",
        mgmtError,
      );
    }

    logger.info(`[Phase4 Seed] Phase 4 seed completed successfully for org ${orgId}`);
  } catch (error) {
    logger.error("[Phase4 Seed] Error seeding Phase 4 data:", error);
  }
}
