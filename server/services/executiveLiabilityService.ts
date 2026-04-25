import { db } from "../db";
import {
  executiveProfiles,
  executiveObligations,
  liabilityIncidents,
  complianceAttestations,
  type ExecutiveProfile,
  type ExecutiveObligation,
  type LiabilityIncident,
  type ComplianceAttestation,
  type InsertExecutiveProfile,
  type InsertExecutiveObligation,
  type InsertLiabilityIncident,
  type InsertComplianceAttestation,
  executiveLiabilityProfiles,
  executiveComplianceObligations,
  executiveLiabilityEvents,
  type ExecutiveLiabilityProfile,
  type ExecutiveComplianceObligation,
  type ExecutiveLiabilityEvent,
  type InsertExecutiveLiabilityProfile,
  type InsertExecutiveComplianceObligation,
  type InsertExecutiveLiabilityEvent,
} from "@shared/schema";
import { eq, desc, and, or, sql, lte } from "drizzle-orm";

const SEVERITY_WEIGHTS: Record<string, number> = {
  minor: 5,
  moderate: 15,
  major: 30,
  critical: 50,
};

const OBLIGATION_STATUS_PENALTY: Record<string, number> = {
  pending: 0,
  completed: 0,
  overdue: 20,
  waived: 5,
};

const INCIDENT_STATUS_WEIGHTS: Record<string, number> = {
  open: 1.5,
  investigating: 1.2,
  resolved: 0.5,
  escalated: 2.0,
};

export const executiveLiabilityService = {
  async calculateLiabilityScore(
    executiveId: string,
    organizationId: number,
  ): Promise<{
    score: number;
    breakdown: {
      baseScore: number;
      obligationPenalty: number;
      incidentPenalty: number;
      certificationBonus: number;
    };
    factors: string[];
  }> {
    if (!organizationId) {
      throw new Error("organizationId is required to calculate liability score");
    }
    const [profile] = await db
      .select()
      .from(executiveProfiles)
      .where(
        and(
          eq(executiveProfiles.id, executiveId),
          eq(executiveProfiles.organizationId, organizationId),
        ),
      );
    if (!profile) throw new Error("Executive profile not found or access denied");

    const obligations = await db
      .select()
      .from(executiveObligations)
      .where(eq(executiveObligations.executiveId, executiveId));
    const incidents = await db
      .select()
      .from(liabilityIncidents)
      .where(eq(liabilityIncidents.executiveId, executiveId));

    const baseScore = 100;
    const factors: string[] = [];

    let obligationPenalty = 0;
    for (const obligation of obligations) {
      const status = obligation.status || "pending";
      obligationPenalty += OBLIGATION_STATUS_PENALTY[status] || 0;
      if (status === "overdue") {
        factors.push(`Overdue obligation: ${obligation.obligationType}`);
      }
    }

    let incidentPenalty = 0;
    for (const incident of incidents) {
      const severity = incident.severity || "minor";
      const status = incident.status || "open";
      const basePenalty = SEVERITY_WEIGHTS[severity] || 5;
      const statusMultiplier = INCIDENT_STATUS_WEIGHTS[status] || 1;
      incidentPenalty += Math.round(basePenalty * statusMultiplier);

      if (status !== "resolved") {
        factors.push(`Active ${severity} incident: ${incident.incidentType}`);
      }
    }

    const certifications = (profile.certifications as string[]) || [];
    const certificationBonus = Math.min(certifications.length * 5, 20);
    if (certifications.length > 0) {
      factors.push(
        `${certifications.length} active certification(s) providing +${certificationBonus} bonus`,
      );
    }

    const finalScore = Math.max(
      0,
      Math.min(100, baseScore - obligationPenalty - incidentPenalty + certificationBonus),
    );

    await db
      .update(executiveProfiles)
      .set({
        liabilityScore: finalScore,
        lastAssessmentAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(executiveProfiles.id, executiveId),
          eq(executiveProfiles.organizationId, organizationId),
        ),
      );

    return {
      score: finalScore,
      breakdown: {
        baseScore,
        obligationPenalty,
        incidentPenalty,
        certificationBonus,
      },
      factors,
    };
  },

  async assessRiskLevel(
    executiveId: string,
    organizationId: number,
  ): Promise<{
    riskLevel: "low" | "medium" | "high" | "critical";
    score: number;
    recommendations: string[];
    pendingActions: number;
    openIncidents: number;
  }> {
    if (!organizationId) {
      throw new Error("organizationId is required to assess risk level");
    }
    const scoreResult = await this.calculateLiabilityScore(executiveId, organizationId);
    const score = scoreResult.score;

    const obligations = await db
      .select()
      .from(executiveObligations)
      .where(eq(executiveObligations.executiveId, executiveId));
    const incidents = await db
      .select()
      .from(liabilityIncidents)
      .where(eq(liabilityIncidents.executiveId, executiveId));

    const pendingObligations = obligations.filter(
      (o) => o.status === "pending" || o.status === "overdue",
    );
    const openIncidents = incidents.filter((i) => i.status !== "resolved");

    let riskLevel: "low" | "medium" | "high" | "critical";
    if (score >= 80) {
      riskLevel = "low";
    } else if (score >= 60) {
      riskLevel = "medium";
    } else if (score >= 40) {
      riskLevel = "high";
    } else {
      riskLevel = "critical";
    }

    const hasEscalatedIncident = incidents.some((i) => i.status === "escalated");
    const hasCriticalIncident = incidents.some(
      (i) => i.severity === "critical" && i.status !== "resolved",
    );
    if (hasEscalatedIncident || hasCriticalIncident) {
      riskLevel = "critical";
    }

    const recommendations: string[] = [];

    if (pendingObligations.some((o) => o.status === "overdue")) {
      recommendations.push("Complete overdue obligations immediately to reduce liability exposure");
    }

    if (openIncidents.length > 0) {
      recommendations.push(
        `Resolve ${openIncidents.length} open incident(s) to improve liability score`,
      );
    }

    const [profile] = await db
      .select()
      .from(executiveProfiles)
      .where(
        and(
          eq(executiveProfiles.id, executiveId),
          eq(executiveProfiles.organizationId, organizationId),
        ),
      );
    const certifications = (profile?.certifications as string[]) || [];
    if (certifications.length < 3) {
      recommendations.push("Obtain additional certifications to improve compliance standing");
    }

    const recentAttestations = await db
      .select()
      .from(complianceAttestations)
      .where(eq(complianceAttestations.executiveId, executiveId))
      .orderBy(desc(complianceAttestations.attestedAt))
      .limit(1);

    if (recentAttestations.length === 0) {
      recommendations.push("Submit a compliance attestation to demonstrate accountability");
    }

    await db
      .update(executiveProfiles)
      .set({
        riskLevel,
        lastAssessmentAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(executiveProfiles.id, executiveId),
          eq(executiveProfiles.organizationId, organizationId),
        ),
      );

    return {
      riskLevel,
      score,
      recommendations,
      pendingActions: pendingObligations.length,
      openIncidents: openIncidents.length,
    };
  },

  async generateAttestationReport(
    executiveId: string,
    organizationId: number,
  ): Promise<{
    executive: ExecutiveProfile;
    attestations: ComplianceAttestation[];
    obligations: ExecutiveObligation[];
    incidents: LiabilityIncident[];
    summary: {
      totalAttestations: number;
      activeAttestations: number;
      expiredAttestations: number;
      completedObligations: number;
      pendingObligations: number;
      resolvedIncidents: number;
      openIncidents: number;
      overallStatus: string;
      micaCompliance: {
        article91Status: string;
        personalLiabilityScore: number;
        lastAssessment: string | null;
      };
    };
    generatedAt: string;
  }> {
    if (!organizationId) {
      throw new Error("organizationId is required to generate attestation report");
    }
    const [executive] = await db
      .select()
      .from(executiveProfiles)
      .where(
        and(
          eq(executiveProfiles.id, executiveId),
          eq(executiveProfiles.organizationId, organizationId),
        ),
      );
    if (!executive) throw new Error("Executive profile not found or access denied");

    const attestations = await db
      .select()
      .from(complianceAttestations)
      .where(eq(complianceAttestations.executiveId, executiveId))
      .orderBy(desc(complianceAttestations.attestedAt));

    const obligations = await db
      .select()
      .from(executiveObligations)
      .where(eq(executiveObligations.executiveId, executiveId))
      .orderBy(desc(executiveObligations.dueDate));

    const incidents = await db
      .select()
      .from(liabilityIncidents)
      .where(eq(liabilityIncidents.executiveId, executiveId))
      .orderBy(desc(liabilityIncidents.createdAt));

    const now = new Date();
    const activeAttestations = attestations.filter(
      (a) => !a.expiresAt || new Date(a.expiresAt) > now,
    );
    const expiredAttestations = attestations.filter(
      (a) => a.expiresAt && new Date(a.expiresAt) <= now,
    );
    const completedObligations = obligations.filter((o) => o.status === "completed");
    const pendingObligations = obligations.filter(
      (o) => o.status === "pending" || o.status === "overdue",
    );
    const resolvedIncidents = incidents.filter((i) => i.status === "resolved");
    const openIncidents = incidents.filter((i) => i.status !== "resolved");

    let overallStatus = "Compliant";
    if (openIncidents.some((i) => i.severity === "critical")) {
      overallStatus = "Critical - Immediate Action Required";
    } else if (openIncidents.length > 0 || pendingObligations.some((o) => o.status === "overdue")) {
      overallStatus = "At Risk - Action Required";
    } else if (pendingObligations.length > 0) {
      overallStatus = "Monitoring - Pending Items";
    }

    let article91Status = "Compliant";
    const riskLevel = executive.riskLevel || "low";
    if (riskLevel === "critical") {
      article91Status = "Non-Compliant - Personal Liability Exposure";
    } else if (riskLevel === "high") {
      article91Status = "At Risk - Enhanced Monitoring Required";
    } else if (riskLevel === "medium") {
      article91Status = "Compliant with Recommendations";
    }

    return {
      executive,
      attestations,
      obligations,
      incidents,
      summary: {
        totalAttestations: attestations.length,
        activeAttestations: activeAttestations.length,
        expiredAttestations: expiredAttestations.length,
        completedObligations: completedObligations.length,
        pendingObligations: pendingObligations.length,
        resolvedIncidents: resolvedIncidents.length,
        openIncidents: openIncidents.length,
        overallStatus,
        micaCompliance: {
          article91Status,
          personalLiabilityScore: executive.liabilityScore || 100,
          lastAssessment: executive.lastAssessmentAt?.toISOString() || null,
        },
      },
      generatedAt: new Date().toISOString(),
    };
  },

  async seedExecutiveLiabilityData(organizationId: string): Promise<{
    profiles: ExecutiveProfile[];
    obligations: ExecutiveObligation[];
    incidents: LiabilityIncident[];
    attestations: ComplianceAttestation[];
  }> {
    const now = new Date();
    const profiles: InsertExecutiveProfile[] = [
      {
        organizationId,
        name: "Sarah Chen",
        title: "Chief Executive Officer",
        responsibilities: [
          "Strategic oversight",
          "Regulatory compliance",
          "Stakeholder relations",
          "Risk management",
        ],
        certifications: [
          "MiCA Compliance Certification",
          "AML/CFT Professional",
          "GDPR DPO Certification",
        ],
        liabilityScore: 92,
        riskLevel: "low",
      },
      {
        organizationId,
        name: "Marcus Weber",
        title: "Chief Compliance Officer",
        responsibilities: [
          "Compliance program management",
          "Regulatory reporting",
          "Policy development",
          "Training oversight",
        ],
        certifications: ["Certified Compliance Professional", "MiCA Technical Standard Expert"],
        liabilityScore: 78,
        riskLevel: "medium",
      },
      {
        organizationId,
        name: "Elena Rodriguez",
        title: "Chief Risk Officer",
        responsibilities: [
          "Risk assessment",
          "Internal controls",
          "Audit coordination",
          "Incident management",
        ],
        certifications: ["Certified Risk Manager", "ISO 31000 Lead Implementer"],
        liabilityScore: 65,
        riskLevel: "high",
      },
      {
        organizationId,
        name: "Thomas Andersen",
        title: "Chief Technology Officer",
        responsibilities: [
          "Technology infrastructure",
          "Security oversight",
          "System resilience",
          "Technical compliance",
        ],
        certifications: ["CISSP", "CISM"],
        liabilityScore: 88,
        riskLevel: "low",
      },
    ];

    const createdProfiles: ExecutiveProfile[] = [];
    for (const profile of profiles) {
      const [created] = await db.insert(executiveProfiles).values(profile).returning();
      createdProfiles.push(created);
    }

    const allObligations: InsertExecutiveObligation[] = [];
    const allIncidents: InsertLiabilityIncident[] = [];
    const allAttestations: InsertComplianceAttestation[] = [];

    for (const profile of createdProfiles) {
      allObligations.push(
        {
          executiveId: profile.id,
          obligationType: "training",
          description: "Annual MiCA Article 91 Executive Accountability Training",
          dueDate: new Date(now.getFullYear(), now.getMonth() + 2, 15),
          status: "pending",
        },
        {
          executiveId: profile.id,
          obligationType: "certification",
          description: "Quarterly Regulatory Compliance Certification Renewal",
          dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
          status: "pending",
        },
        {
          executiveId: profile.id,
          obligationType: "disclosure",
          description: "Annual Personal Interest Disclosure Statement",
          dueDate: new Date(now.getFullYear(), 11, 31),
          status: "completed",
          completedAt: new Date(now.getFullYear(), 0, 15),
          evidenceUrl: "/evidence/disclosure-2026.pdf",
        },
        {
          executiveId: profile.id,
          obligationType: "attestation",
          description: "Monthly Compliance Status Attestation",
          dueDate: new Date(now.getFullYear(), now.getMonth(), 28),
          status: profile.riskLevel === "high" ? "overdue" : "completed",
          completedAt:
            profile.riskLevel === "high"
              ? undefined
              : new Date(now.getFullYear(), now.getMonth(), 25),
        },
      );

      allAttestations.push({
        executiveId: profile.id,
        attestationType: "quarterly_compliance",
        period: `${now.getFullYear()}-Q${Math.ceil((now.getMonth() + 1) / 3)}`,
        statement: `I, ${profile.name}, in my capacity as ${profile.title}, hereby attest that to the best of my knowledge, the organization is in compliance with MiCA Article 91 requirements regarding personal accountability and regulatory obligations.`,
        attestedAt: new Date(now.getFullYear(), now.getMonth() - 1, 15),
        expiresAt: new Date(now.getFullYear(), now.getMonth() + 2, 15),
      });
    }

    const ccoProfile = createdProfiles.find((p) => p.title.includes("Compliance"));
    const croProfile = createdProfiles.find((p) => p.title.includes("Risk"));

    if (ccoProfile) {
      allIncidents.push({
        executiveId: ccoProfile.id,
        incidentType: "violation",
        severity: "minor",
        description: "Delayed submission of monthly regulatory report by 2 business days",
        regulatoryReference: "MiCA Article 91(2)(a)",
        status: "resolved",
        resolutionNotes:
          "Root cause identified as system integration issue. Process updated to include automated reminders.",
        resolvedAt: new Date(now.getFullYear(), now.getMonth() - 1, 20),
      });
    }

    if (croProfile) {
      allIncidents.push(
        {
          executiveId: croProfile.id,
          incidentType: "negligence",
          severity: "moderate",
          description: "Incomplete risk assessment documentation for new crypto-asset listing",
          regulatoryReference: "MiCA Article 91(3)",
          status: "investigating",
          resolutionNotes: "Investigation ongoing. Additional documentation being gathered.",
        },
        {
          executiveId: croProfile.id,
          incidentType: "breach",
          severity: "major",
          description:
            "Failure to notify regulator within required timeframe of material risk event",
          regulatoryReference: "MiCA Article 91(4)(b)",
          status: "open",
        },
      );
    }

    const createdObligations: ExecutiveObligation[] = [];
    for (const obligation of allObligations) {
      const [created] = await db.insert(executiveObligations).values(obligation).returning();
      createdObligations.push(created);
    }

    const createdIncidents: LiabilityIncident[] = [];
    for (const incident of allIncidents) {
      const [created] = await db.insert(liabilityIncidents).values(incident).returning();
      createdIncidents.push(created);
    }

    const createdAttestations: ComplianceAttestation[] = [];
    for (const attestation of allAttestations) {
      const [created] = await db.insert(complianceAttestations).values(attestation).returning();
      createdAttestations.push(created);
    }

    for (const profile of createdProfiles) {
      await this.assessRiskLevel(profile.id);
    }

    return {
      profiles: createdProfiles,
      obligations: createdObligations,
      incidents: createdIncidents,
      attestations: createdAttestations,
    };
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ENHANCED LIABILITY (V2) - MiCA Article 91 Extended Methods
  // ═══════════════════════════════════════════════════════════════════════════

  async calculateEnhancedLiabilityScore(profileId: string): Promise<{
    score: number;
    breakdown: {
      baseScore: number;
      obligationPenalty: number;
      eventPenalty: number;
      certificationBonus: number;
    };
    factors: string[];
    updatedAt: string;
  }> {
    const [profile] = await db
      .select()
      .from(executiveLiabilityProfiles)
      .where(eq(executiveLiabilityProfiles.id, profileId));
    if (!profile) throw new Error("Executive liability profile not found");

    const obligations = await db
      .select()
      .from(executiveComplianceObligations)
      .where(eq(executiveComplianceObligations.profileId, profileId));
    const events = await db
      .select()
      .from(executiveLiabilityEvents)
      .where(eq(executiveLiabilityEvents.profileId, profileId));

    const baseScore = 100;
    const factors: string[] = [];

    const obligationPenalties: Record<string, number> = {
      pending: 0,
      compliant: 0,
      overdue: 25,
      escalated: 40,
    };

    let obligationPenalty = 0;
    for (const obligation of obligations) {
      const status = obligation.status || "pending";
      obligationPenalty += obligationPenalties[status] || 0;
      if (status === "overdue") {
        factors.push(
          `Overdue ${obligation.obligationType} obligation: ${obligation.description.substring(0, 50)}...`,
        );
      } else if (status === "escalated") {
        factors.push(
          `ESCALATED ${obligation.obligationType} obligation: ${obligation.description.substring(0, 50)}...`,
        );
      }
    }

    const eventSeverityPenalties: Record<string, number> = {
      low: 5,
      medium: 15,
      high: 30,
      critical: 50,
    };

    let eventPenalty = 0;
    for (const event of events) {
      if (!event.resolvedAt) {
        const severity = event.severity || "low";
        eventPenalty += eventSeverityPenalties[severity] || 5;
        factors.push(
          `Unresolved ${severity} ${event.eventType}: ${event.description.substring(0, 50)}...`,
        );
      }
    }

    const certifications = (profile.certifications as any[]) || [];
    const certificationBonus = Math.min(certifications.length * 5, 25);
    if (certifications.length > 0) {
      factors.push(
        `${certifications.length} active certification(s) providing +${certificationBonus} bonus`,
      );
    }

    const finalScore = Math.max(
      0,
      Math.min(100, baseScore - obligationPenalty - eventPenalty + certificationBonus),
    );
    const now = new Date();

    await db
      .update(executiveLiabilityProfiles)
      .set({
        liabilityScore: finalScore,
        lastAssessmentDate: now,
      })
      .where(eq(executiveLiabilityProfiles.id, profileId));

    return {
      score: finalScore,
      breakdown: {
        baseScore,
        obligationPenalty,
        eventPenalty,
        certificationBonus,
      },
      factors,
      updatedAt: now.toISOString(),
    };
  },

  async checkUpcomingDeadlines(daysAhead: number = 30): Promise<{
    deadlines: Array<{
      obligation: ExecutiveComplianceObligation;
      daysUntilDue: number;
      urgency: "low" | "medium" | "high" | "critical";
    }>;
    summary: {
      total: number;
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
  }> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    const obligations = await db
      .select()
      .from(executiveComplianceObligations)
      .where(
        and(
          lte(executiveComplianceObligations.dueDate, futureDate),
          or(
            eq(executiveComplianceObligations.status, "pending"),
            eq(executiveComplianceObligations.status, "overdue"),
          ),
        ),
      )
      .orderBy(executiveComplianceObligations.dueDate);

    const deadlines = obligations.map((obligation) => {
      const dueDate = new Date(obligation.dueDate);
      const diffMs = dueDate.getTime() - now.getTime();
      const daysUntilDue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let urgency: "low" | "medium" | "high" | "critical";
      if (daysUntilDue < 0) {
        urgency = "critical";
      } else if (daysUntilDue <= 3) {
        urgency = "high";
      } else if (daysUntilDue <= 7) {
        urgency = "medium";
      } else {
        urgency = "low";
      }

      return { obligation, daysUntilDue, urgency };
    });

    const summary = {
      total: deadlines.length,
      critical: deadlines.filter((d) => d.urgency === "critical").length,
      high: deadlines.filter((d) => d.urgency === "high").length,
      medium: deadlines.filter((d) => d.urgency === "medium").length,
      low: deadlines.filter((d) => d.urgency === "low").length,
    };

    return { deadlines, summary };
  },

  async generateComplianceReport(profileId: string): Promise<{
    profile: ExecutiveLiabilityProfile;
    obligations: ExecutiveComplianceObligation[];
    events: ExecutiveLiabilityEvent[];
    summary: {
      totalObligations: number;
      compliantObligations: number;
      pendingObligations: number;
      overdueObligations: number;
      escalatedObligations: number;
      totalEvents: number;
      unresolvedEvents: number;
      resolvedEvents: number;
      liabilityScore: number;
      complianceRate: number;
      riskLevel: "low" | "medium" | "high" | "critical";
      micaArticle91Status: string;
    };
    recommendations: string[];
    generatedAt: string;
  }> {
    const [profile] = await db
      .select()
      .from(executiveLiabilityProfiles)
      .where(eq(executiveLiabilityProfiles.id, profileId));
    if (!profile) throw new Error("Executive liability profile not found");

    const obligations = await db
      .select()
      .from(executiveComplianceObligations)
      .where(eq(executiveComplianceObligations.profileId, profileId))
      .orderBy(desc(executiveComplianceObligations.dueDate));

    const events = await db
      .select()
      .from(executiveLiabilityEvents)
      .where(eq(executiveLiabilityEvents.profileId, profileId))
      .orderBy(desc(executiveLiabilityEvents.occurredAt));

    const compliantObligations = obligations.filter((o) => o.status === "compliant");
    const pendingObligations = obligations.filter((o) => o.status === "pending");
    const overdueObligations = obligations.filter((o) => o.status === "overdue");
    const escalatedObligations = obligations.filter((o) => o.status === "escalated");
    const unresolvedEvents = events.filter((e) => !e.resolvedAt);
    const resolvedEvents = events.filter((e) => e.resolvedAt);

    const complianceRate =
      obligations.length > 0
        ? Math.round((compliantObligations.length / obligations.length) * 100)
        : 100;

    const score = profile.liabilityScore || 100;
    let riskLevel: "low" | "medium" | "high" | "critical";
    if (score >= 80) riskLevel = "low";
    else if (score >= 60) riskLevel = "medium";
    else if (score >= 40) riskLevel = "high";
    else riskLevel = "critical";

    let micaArticle91Status = "Compliant";
    if (escalatedObligations.length > 0 || riskLevel === "critical") {
      micaArticle91Status = "Non-Compliant - Immediate Action Required";
    } else if (overdueObligations.length > 0 || riskLevel === "high") {
      micaArticle91Status = "At Risk - Enhanced Monitoring";
    } else if (pendingObligations.length > 0) {
      micaArticle91Status = "Compliant with Pending Items";
    }

    const recommendations: string[] = [];
    if (overdueObligations.length > 0) {
      recommendations.push(
        `Complete ${overdueObligations.length} overdue obligation(s) immediately`,
      );
    }
    if (escalatedObligations.length > 0) {
      recommendations.push(
        `Address ${escalatedObligations.length} escalated matter(s) with urgency`,
      );
    }
    if (unresolvedEvents.length > 0) {
      recommendations.push(`Resolve ${unresolvedEvents.length} pending liability event(s)`);
    }
    const certs = (profile.certifications as any[]) || [];
    if (certs.length < 3) {
      recommendations.push("Obtain additional MiCA-relevant certifications");
    }
    if (complianceRate < 80) {
      recommendations.push("Improve compliance rate through proactive obligation management");
    }

    return {
      profile,
      obligations,
      events,
      summary: {
        totalObligations: obligations.length,
        compliantObligations: compliantObligations.length,
        pendingObligations: pendingObligations.length,
        overdueObligations: overdueObligations.length,
        escalatedObligations: escalatedObligations.length,
        totalEvents: events.length,
        unresolvedEvents: unresolvedEvents.length,
        resolvedEvents: resolvedEvents.length,
        liabilityScore: score,
        complianceRate,
        riskLevel,
        micaArticle91Status,
      },
      recommendations,
      generatedAt: new Date().toISOString(),
    };
  },

  async generateDashboardMetrics(organizationId: string): Promise<{
    organizationId: string;
    totalExecutives: number;
    avgLiabilityScore: number;
    riskDistribution: {
      low: number;
      medium: number;
      high: number;
      critical: number;
    };
    obligationStats: {
      total: number;
      compliant: number;
      pending: number;
      overdue: number;
      escalated: number;
    };
    eventStats: {
      total: number;
      resolved: number;
      unresolved: number;
      bySeverity: Record<string, number>;
    };
    upcomingDeadlines: number;
    generatedAt: string;
  }> {
    const profiles = await db
      .select()
      .from(executiveLiabilityProfiles)
      .where(eq(executiveLiabilityProfiles.organizationId, organizationId));

    const profileIds = profiles.map((p) => p.id);
    if (profileIds.length === 0) {
      return {
        organizationId,
        totalExecutives: 0,
        avgLiabilityScore: 100,
        riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 },
        obligationStats: { total: 0, compliant: 0, pending: 0, overdue: 0, escalated: 0 },
        eventStats: { total: 0, resolved: 0, unresolved: 0, bySeverity: {} },
        upcomingDeadlines: 0,
        generatedAt: new Date().toISOString(),
      };
    }

    const allObligations: ExecutiveComplianceObligation[] = [];
    const allEvents: ExecutiveLiabilityEvent[] = [];

    for (const profileId of profileIds) {
      const obligations = await db
        .select()
        .from(executiveComplianceObligations)
        .where(eq(executiveComplianceObligations.profileId, profileId));
      allObligations.push(...obligations);

      const events = await db
        .select()
        .from(executiveLiabilityEvents)
        .where(eq(executiveLiabilityEvents.profileId, profileId));
      allEvents.push(...events);
    }

    const totalScore = profiles.reduce((sum, p) => sum + (p.liabilityScore || 100), 0);
    const avgLiabilityScore = Math.round(totalScore / profiles.length);

    const riskDistribution = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const profile of profiles) {
      const score = profile.liabilityScore || 100;
      if (score >= 80) riskDistribution.low++;
      else if (score >= 60) riskDistribution.medium++;
      else if (score >= 40) riskDistribution.high++;
      else riskDistribution.critical++;
    }

    const obligationStats = {
      total: allObligations.length,
      compliant: allObligations.filter((o) => o.status === "compliant").length,
      pending: allObligations.filter((o) => o.status === "pending").length,
      overdue: allObligations.filter((o) => o.status === "overdue").length,
      escalated: allObligations.filter((o) => o.status === "escalated").length,
    };

    const bySeverity: Record<string, number> = {};
    for (const event of allEvents) {
      const severity = event.severity || "low";
      bySeverity[severity] = (bySeverity[severity] || 0) + 1;
    }

    const eventStats = {
      total: allEvents.length,
      resolved: allEvents.filter((e) => e.resolvedAt).length,
      unresolved: allEvents.filter((e) => !e.resolvedAt).length,
      bySeverity,
    };

    const now = new Date();
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    const upcomingDeadlines = allObligations.filter((o) => {
      const due = new Date(o.dueDate);
      return due >= now && due <= weekFromNow && (o.status === "pending" || o.status === "overdue");
    }).length;

    return {
      organizationId,
      totalExecutives: profiles.length,
      avgLiabilityScore,
      riskDistribution,
      obligationStats,
      eventStats,
      upcomingDeadlines,
      generatedAt: new Date().toISOString(),
    };
  },

  async seedEnhancedLiabilityData(organizationId: string): Promise<{
    profiles: ExecutiveLiabilityProfile[];
    obligations: ExecutiveComplianceObligation[];
    events: ExecutiveLiabilityEvent[];
  }> {
    const now = new Date();

    const profileData: InsertExecutiveLiabilityProfile[] = [
      {
        organizationId,
        executiveId: `exec-ceo-${Date.now()}`,
        name: "Dr. Alexandra Hoffman",
        role: "CEO",
        responsibilities: [
          "Strategic oversight",
          "Board reporting",
          "Regulatory liaison",
          "Risk governance",
        ],
        certifications: [
          {
            name: "MiCA Executive Certification",
            issuer: "EBA",
            validUntil: "2026-12-31",
            status: "active",
          },
          {
            name: "AML/CFT Professional",
            issuer: "ACAMS",
            validUntil: "2026-06-30",
            status: "active",
          },
        ],
        liabilityScore: 95,
      },
      {
        organizationId,
        executiveId: `exec-cco-${Date.now()}`,
        name: "Marcus Lindqvist",
        role: "CCO",
        responsibilities: [
          "Compliance program",
          "Regulatory reporting",
          "Policy development",
          "Training oversight",
        ],
        certifications: [
          {
            name: "Certified Compliance Professional",
            issuer: "ECCP",
            validUntil: "2026-09-15",
            status: "active",
          },
        ],
        liabilityScore: 78,
      },
      {
        organizationId,
        executiveId: `exec-cro-${Date.now()}`,
        name: "Ingrid Bergström",
        role: "CRO",
        responsibilities: [
          "Risk assessment",
          "Internal controls",
          "Audit coordination",
          "Incident management",
        ],
        certifications: [
          {
            name: "Certified Risk Manager",
            issuer: "RIMS",
            validUntil: "2025-12-31",
            status: "expiring",
          },
        ],
        liabilityScore: 62,
      },
      {
        organizationId,
        executiveId: `exec-mlro-${Date.now()}`,
        name: "Thomas van der Berg",
        role: "MLRO",
        responsibilities: [
          "AML program management",
          "SAR filing",
          "Transaction monitoring",
          "Regulatory liaison",
        ],
        certifications: [
          {
            name: "CAMS Certification",
            issuer: "ACAMS",
            validUntil: "2026-03-31",
            status: "active",
          },
          {
            name: "MiCA MLRO Certification",
            issuer: "EBA",
            validUntil: "2026-08-15",
            status: "active",
          },
        ],
        liabilityScore: 88,
      },
      {
        organizationId,
        executiveId: `exec-board-${Date.now()}`,
        name: "Elisabeth Johansson",
        role: "Board",
        responsibilities: [
          "Governance oversight",
          "Strategic direction",
          "Executive supervision",
          "Stakeholder interests",
        ],
        certifications: [
          {
            name: "Board Director Certification",
            issuer: "IoD",
            validUntil: "2027-01-15",
            status: "active",
          },
        ],
        liabilityScore: 92,
      },
    ];

    const createdProfiles: ExecutiveLiabilityProfile[] = [];
    for (const profile of profileData) {
      const [created] = await db.insert(executiveLiabilityProfiles).values(profile).returning();
      createdProfiles.push(created);
    }

    const allObligations: InsertExecutiveComplianceObligation[] = [];
    const allEvents: InsertExecutiveLiabilityEvent[] = [];

    for (const profile of createdProfiles) {
      allObligations.push(
        {
          profileId: profile.id,
          obligationType: "MiCA",
          description: "Annual MiCA Article 91 Personal Accountability Declaration",
          dueDate: new Date(now.getFullYear(), now.getMonth() + 3, 1),
          status: "pending",
          evidenceRequired: "Signed declaration document with attestation",
        },
        {
          profileId: profile.id,
          obligationType: "DORA",
          description: "ICT Risk Management Training Completion",
          dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 15),
          status: profile.role === "CRO" ? "overdue" : "compliant",
          evidenceRequired: "Training completion certificate",
          evidenceProvided:
            profile.role !== "CRO" ? [{ type: "certificate", date: new Date().toISOString() }] : [],
        },
        {
          profileId: profile.id,
          obligationType: "AML",
          description: "Quarterly AML Compliance Attestation",
          dueDate: new Date(now.getFullYear(), now.getMonth(), 28),
          status: "compliant",
          evidenceRequired: "Signed attestation form",
          evidenceProvided: [
            { type: "attestation", date: new Date().toISOString(), verified: true },
          ],
        },
      );

      if (profile.role === "CCO") {
        allObligations.push({
          profileId: profile.id,
          obligationType: "MiCA",
          description: "Monthly Regulatory Reporting to Competent Authority",
          dueDate: new Date(now.getFullYear(), now.getMonth(), 5),
          status: "escalated",
          evidenceRequired: "Submitted regulatory report confirmation",
        });
      }
    }

    const croProfile = createdProfiles.find((p) => p.role === "CRO");
    const ccoProfile = createdProfiles.find((p) => p.role === "CCO");

    if (croProfile) {
      allEvents.push(
        {
          profileId: croProfile.id,
          eventType: "warning",
          severity: "medium",
          description: "Delayed risk assessment documentation for new token listing",
          occurredAt: new Date(now.getFullYear(), now.getMonth() - 1, 10),
        },
        {
          profileId: croProfile.id,
          eventType: "certification_expiry",
          severity: "high",
          description: "Risk Manager certification expiring within 30 days",
          occurredAt: new Date(now.getFullYear(), now.getMonth(), 1),
        },
      );
    }

    if (ccoProfile) {
      allEvents.push(
        {
          profileId: ccoProfile.id,
          eventType: "breach",
          severity: "low",
          description: "Minor delay in regulatory report submission (2 days)",
          occurredAt: new Date(now.getFullYear(), now.getMonth() - 2, 5),
          resolvedAt: new Date(now.getFullYear(), now.getMonth() - 2, 7),
          resolution: "Report submitted with regulator acknowledgment",
        },
        {
          profileId: ccoProfile.id,
          eventType: "training_due",
          severity: "medium",
          description: "Annual MiCA compliance refresher training due",
          occurredAt: new Date(now.getFullYear(), now.getMonth(), 1),
        },
      );
    }

    const createdObligations: ExecutiveComplianceObligation[] = [];
    for (const obligation of allObligations) {
      const [created] = await db
        .insert(executiveComplianceObligations)
        .values(obligation)
        .returning();
      createdObligations.push(created);
    }

    const createdEvents: ExecutiveLiabilityEvent[] = [];
    for (const event of allEvents) {
      const [created] = await db.insert(executiveLiabilityEvents).values(event).returning();
      createdEvents.push(created);
    }

    for (const profile of createdProfiles) {
      await this.calculateEnhancedLiabilityScore(profile.id);
    }

    return {
      profiles: createdProfiles,
      obligations: createdObligations,
      events: createdEvents,
    };
  },
};
