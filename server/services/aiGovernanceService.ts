import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  aiSystems,
  aiAssessments,
  biasTests,
  trainingDatasets,
  aiRiskAssessments,
  aiGovernancePolicies,
  aiSystemControlMappings,
  users,
} from "@shared/schema";
import { logger } from "../logger";
import { forensicLedgerService } from "./forensicLedgerService";
import { awsSESService } from "./awsSESService";
import { TenantEnforcement } from "../security/tenantEnforcement";

export class AiGovernanceService {
  /**
   * AI Systems Management
   */
  async getSystems(orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiSystems)
        .where(eq(aiSystems.orgProfileId, orgProfileId))
        .orderBy(desc(aiSystems.createdAt));
    });
  }

  async getSystemById(id: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    const [system] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiSystems)
        .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, orgProfileId)))
        .limit(1);
    });
    return system;
  }

  async createSystem(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    // Automated Risk Prescoring
    const suggestedCategory = this.prescoreSystem(data.purpose || "", data.aiType || "");
    const finalData = {
      ...data,
      orgProfileId,
      riskCategory: data.riskCategory || suggestedCategory,
    };

    const [system] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx.insert(aiSystems).values(finalData).returning();
    });
    return system;
  }

  async updateSystem(id: string, orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [updated] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .update(aiSystems)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, orgProfileId)))
        .returning();
    });
    return updated;
  }

  async submitSystemForReview(id: string, orgProfileId: string, role: string) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const system = await this.getSystemById(id, orgProfileId);
    if (!system) throw new Error("AI System not found");

    const updated = await this.updateSystem(id, orgProfileId, role, { status: "pending_review" });

    // Trigger Notifications
    try {
      await this.notifyGovernanceTeam(orgProfileId, system);
    } catch (err) {
      logger.error("Failed to send governance notifications", err);
    }

    return updated;
  }

  async approveSystem(
    id: string,
    orgProfileId: string,
    role: string,
    reviewerId: string,
    notes?: string,
  ) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const system = await this.getSystemById(id, orgProfileId);
    if (!system) throw new Error("AI System not found");

    const updated = await this.updateSystem(id, orgProfileId, role, {
      status: "approved",
      approvedBy: reviewerId,
      approvedAt: new Date(),
      reviewNotes: notes,
      rejectedBy: null,
      rejectedAt: null,
    });

    // Anchor the governance decision
    await forensicLedgerService.logAgentDecision(
      "mila-sentinel",
      "AI_SYSTEM_APPROVED",
      {
        systemId: id,
        name: system.name,
        reviewerId,
        notes,
        timestamp: new Date().toISOString(),
      },
      orgProfileId,
      { confidence: 1.0, logicBranch: "governance-approval" },
    );

    return updated;
  }

  async rejectSystem(
    id: string,
    orgProfileId: string,
    role: string,
    reviewerId: string,
    notes: string,
  ) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const system = await this.getSystemById(id, orgProfileId);
    if (!system) throw new Error("AI System not found");

    const updated = await this.updateSystem(id, orgProfileId, role, {
      status: "rejected",
      rejectedBy: reviewerId,
      rejectedAt: new Date(),
      reviewNotes: notes,
      approvedBy: null,
      approvedAt: null,
    });

    // Anchor the governance decision
    await forensicLedgerService.logAgentDecision(
      "mila-sentinel",
      "AI_SYSTEM_REJECTED",
      {
        systemId: id,
        name: system.name,
        reviewerId,
        notes,
        timestamp: new Date().toISOString(),
      },
      orgProfileId,
      { confidence: 1.0, logicBranch: "governance-rejection" },
    );

    return updated;
  }

  /**
   * AI Assessments Management
   */
  async getAssessments(aiSystemId: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiAssessments)
        .where(
          and(eq(aiAssessments.aiSystemId, aiSystemId), eq(aiAssessments.orgProfileId, orgProfileId)),
        )
        .orderBy(desc(aiAssessments.createdAt));
    });
  }

  async createAssessment(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [assessment] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(aiAssessments)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return assessment;
  }

  /**
   * Bias Testing Management
   */
  async getBiasTests(aiSystemId: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(biasTests)
        .where(and(eq(biasTests.aiSystemId, aiSystemId), eq(biasTests.orgProfileId, orgProfileId)))
        .orderBy(desc(biasTests.createdAt));
    });
  }

  async createBiasTest(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [test] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(biasTests)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return test;
  }

  /**
   * Training Datasets Management
   */
  async getDatasets(aiSystemId: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(trainingDatasets)
        .where(
          and(
            eq(trainingDatasets.aiSystemId, aiSystemId),
            eq(trainingDatasets.orgProfileId, orgProfileId),
          ),
        )
        .orderBy(desc(trainingDatasets.createdAt));
    });
  }

  async createDataset(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [dataset] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(trainingDatasets)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return dataset;
  }

  /**
   * AI Risk Assessments Management
   */
  async getRiskAssessments(aiSystemId: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiRiskAssessments)
        .where(
          and(
            eq(aiRiskAssessments.aiSystemId, aiSystemId),
            eq(aiRiskAssessments.orgProfileId, orgProfileId),
          ),
        )
        .orderBy(desc(aiRiskAssessments.createdAt));
    });
  }

  async createRiskAssessment(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [assessment] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(aiRiskAssessments)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return assessment;
  }

  async updateRiskAssessment(id: string, orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [updated] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .update(aiRiskAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(aiRiskAssessments.id, id), eq(aiRiskAssessments.orgProfileId, orgProfileId)))
        .returning();
    });
    return updated;
  }

  async approveRiskAssessment(
    id: string,
    orgProfileId: string,
    role: string,
    reviewerId: string,
    notes?: string,
  ) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [assessment] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiRiskAssessments)
        .where(and(eq(aiRiskAssessments.id, id), eq(aiRiskAssessments.orgProfileId, orgProfileId)))
        .limit(1);
    });
    if (!assessment) throw new Error("Risk Assessment not found");

    const updated = await this.updateRiskAssessment(id, orgProfileId, role, {
      status: "approved",
      approvedBy: reviewerId,
      approvedAt: new Date(),
      reviewNotes: notes,
      rejectedBy: null,
      rejectedAt: null,
    });

    // Anchor the governance decision
    await forensicLedgerService.logAgentDecision(
      "mila-sentinel",
      "AI_RISK_ASSESSMENT_APPROVED",
      {
        assessmentId: id,
        systemId: assessment.aiSystemId,
        reviewerId,
        notes,
        timestamp: new Date().toISOString(),
      },
      orgProfileId,
      { confidence: 1.0, logicBranch: "governance-approval" },
    );

    return updated;
  }

  async rejectRiskAssessment(
    id: string,
    orgProfileId: string,
    role: string,
    reviewerId: string,
    notes: string,
  ) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [assessment] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiRiskAssessments)
        .where(and(eq(aiRiskAssessments.id, id), eq(aiRiskAssessments.orgProfileId, orgProfileId)))
        .limit(1);
    });
    if (!assessment) throw new Error("Risk Assessment not found");

    const updated = await this.updateRiskAssessment(id, orgProfileId, role, {
      status: "rejected",
      rejectedBy: reviewerId,
      rejectedAt: new Date(),
      reviewNotes: notes,
      approvedBy: null,
      approvedAt: null,
    });

    // Anchor the governance decision
    await forensicLedgerService.logAgentDecision(
      "mila-sentinel",
      "AI_RISK_ASSESSMENT_REJECTED",
      {
        assessmentId: id,
        systemId: assessment.aiSystemId,
        reviewerId,
        notes,
        timestamp: new Date().toISOString(),
      },
      orgProfileId,
      { confidence: 1.0, logicBranch: "governance-rejection" },
    );

    return updated;
  }

  /**
   * AI Governance Policies Management
   */
  async getPolicies(orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiGovernancePolicies)
        .where(eq(aiGovernancePolicies.orgProfileId, orgProfileId))
        .orderBy(desc(aiGovernancePolicies.createdAt));
    });
  }

  async createPolicy(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [policy] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(aiGovernancePolicies)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return policy;
  }

  async updatePolicy(id: string, orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [updated] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .update(aiGovernancePolicies)
        .set({ ...data, updatedAt: new Date() })
        .where(
          and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId)),
        )
        .returning();
    });
    return updated;
  }

  async deletePolicy(id: string, orgProfileId: string, role: string) {
    TenantEnforcement.validateContext(orgProfileId, role);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .delete(aiGovernancePolicies)
        .where(
          and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId)),
        )
        .returning();
    });
  }

  /**
   * AI System Control Mappings Management
   */
  async getControlMappings(aiSystemId: string, orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiSystemControlMappings)
        .where(
          and(
            eq(aiSystemControlMappings.aiSystemId, aiSystemId),
            eq(aiSystemControlMappings.orgProfileId, orgProfileId),
          ),
        )
        .orderBy(aiSystemControlMappings.controlId);
    });
  }

  async createControlMapping(orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [mapping] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .insert(aiSystemControlMappings)
        .values({ ...data, orgProfileId })
        .returning();
    });
    return mapping;
  }

  async updateControlMapping(id: string, orgProfileId: string, role: string, data: any) {
    TenantEnforcement.validateContext(orgProfileId, role);
    const [updated] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .update(aiSystemControlMappings)
        .set({ ...data, updatedAt: new Date() })
        .where(
          and(
            eq(aiSystemControlMappings.id, id),
            eq(aiSystemControlMappings.orgProfileId, orgProfileId),
          ),
        )
        .returning();
    });
    return updated;
  }

  /**
   * AI Governance Reporting & Aggregation (Boardroom-Level)
   */
  async getGovernanceReportSummary(orgProfileId: string) {
    TenantEnforcement.requireTenant(orgProfileId);
    const { systemsCount, riskDistribution, statusDistribution, mappingStats } = await withTenantRLS(orgProfileId, async (tx) => {
      const [sc] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(aiSystems)
        .where(eq(aiSystems.orgProfileId, orgProfileId));

      const rd = await tx
        .select({
          category: aiSystems.riskCategory,
          count: sql<number>`count(*)::int`,
        })
        .from(aiSystems)
        .where(eq(aiSystems.orgProfileId, orgProfileId))
        .groupBy(aiSystems.riskCategory);

      const sd = await tx
        .select({
          status: aiSystems.status,
          count: sql<number>`count(*)::int`,
        })
        .from(aiSystems)
        .where(eq(aiSystems.orgProfileId, orgProfileId))
        .groupBy(aiSystems.status);

      const [ms] = await tx
        .select({
          total: sql<number>`count(*)::int`,
          implemented: sql<number>`count(*) filter (where implementation_status = 'implemented')::int`,
        })
        .from(aiSystemControlMappings)
        .where(eq(aiSystemControlMappings.orgProfileId, orgProfileId));
        
      return { systemsCount: sc, riskDistribution: rd, statusDistribution: sd, mappingStats: ms };
    });

    const avgCompliance =
      mappingStats.total > 0
        ? Math.round((mappingStats.implemented / mappingStats.total) * 100)
        : 0;

    // 5. Critical Gaps (High Risk + Low Compliance)
    const systems = await this.getSystems(orgProfileId);
    const criticalSystems = systems
      .filter(
        (s) =>
          (s.riskCategory === "high" || s.riskCategory === "unacceptable") &&
          s.status !== "approved",
      )
      .slice(0, 5); // Just top 5 for the summary

    return {
      totalSystems: systemsCount.count,
      avgCompliance,
      riskDistribution: riskDistribution.reduce((acc: any, curr) => {
        acc[curr.category || "unknown"] = curr.count;
        return acc;
      }, {}),
      statusDistribution: statusDistribution.reduce((acc: any, curr) => {
        acc[curr.status || "draft"] = curr.count;
        return acc;
      }, {}),
      criticalSystems,
    };
  }

  /**
   * Internal Governance Helpers
   */
  private static prescoreSystem(purpose: string, aiType: string): string {
    const p = purpose.toLowerCase();
    const type = aiType.toLowerCase();

    // UNACCEPTABLE (Prohibited)
    if (
      p.includes("social scoring") ||
      p.includes("manipulation") ||
      (p.includes("biometric identification") && p.includes("public"))
    ) {
      return "unacceptable";
    }

    // HIGH RISK
    if (
      p.includes("biometric") ||
      p.includes("recruitment") ||
      p.includes("hiring") ||
      p.includes("health") ||
      p.includes("infrastructure") ||
      p.includes("law enforcement") ||
      p.includes("credit") ||
      p.includes("migration") ||
      p.includes("education")
    ) {
      return "high";
    }

    // LIMITED RISK (Transparency obligations)
    if (
      type.includes("generative") ||
      type.includes("nlp") ||
      type.includes("chatbot") ||
      p.includes("interaction")
    ) {
      return "limited";
    }

    // MINIMAL RISK
    return "minimal";
  }

  private async notifyGovernanceTeam(orgProfileId: string, system: any) {
    // Find all users with governance authority
    const team = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(users)
        .where(
          and(
            eq(users.orgProfileId, orgProfileId),
            sql`role IN ('admin', 'compliance_officer', 'dpo', 'privacy_manager')`,
          ),
        );
    });

    const emails = team.map((u) => u.email).filter(Boolean);
    if (emails.length === 0) return;

    await awsSESService.sendComplianceAlert({
      to: emails as string[],
      alertType: "AI_GOVERNANCE_REVIEW_REQUIRED",
      framework: "MILA / EU AI Act",
      message: `A new AI system "${system.name}" has been submitted for governance review and is currently in "pending_review" state.`,
      actionRequired:
        "Review the system risk classification and human oversight measures in the AI Governance dashboard.",
      organizationId: orgProfileId,
    });

    logger.info(
      `[AiGovernanceService] Review notifications sent to ${emails.length} users for system ${system.id}`,
    );
  }
}

export const aiGovernanceService = new AiGovernanceService();
