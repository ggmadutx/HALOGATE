import { db } from "../db";
import { roadmapTasks, orgProfiles } from "../../shared/schema";
import { roadmapPhaseEnum } from "../../shared/schema/core";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export class ComplianceRoadmapService {
  private static instance: ComplianceRoadmapService;

  private constructor() {}

  public static getInstance(): ComplianceRoadmapService {
    if (!ComplianceRoadmapService.instance) {
      ComplianceRoadmapService.instance = new ComplianceRoadmapService();
    }
    return ComplianceRoadmapService.instance;
  }

  /**
   * Generates a tailored compliance roadmap based on the organization's strategic data.
   */
  public async generateRoadmapForOrg(orgProfileId: string): Promise<void> {
    try {
      logger.info(`[ComplianceRoadmapService] Generating roadmap for org: ${orgProfileId}`);

      // 1. Fetch Org Data
      const [org] = await db
        .select()
        .from(orgProfiles)
        .where(eq(orgProfiles.id, orgProfileId))
        .limit(1);

      if (!org) {
        throw new Error("Organization not found");
      }

      // 2. Clear existing roadmap tasks to avoid duplicates on regeneration
      await db.delete(roadmapTasks).where(eq(roadmapTasks.orgProfileId, orgProfileId));

      const tasks: any[] = [];
      const targetMonths = this.parseTimeline(org.targetTimeline || "6m");

      // Phase 1: Discovery (Starts Immediately)
      tasks.push(...this.generateDiscoveryTasks(org, targetMonths));

      // Phase 2: Policy & Legal
      tasks.push(...this.generatePolicyTasks(org, targetMonths));

      // Phase 3: Technical Implementation
      tasks.push(...this.generateTechnicalTasks(org, targetMonths));

      // Phase 4: Evidence & Verification
      tasks.push(...this.generateEvidenceTasks(org, targetMonths));

      // 3. Batch insert tasks
      if (tasks.length > 0) {
        await db.insert(roadmapTasks).values(
          tasks.map((t, idx) => ({
            ...t,
            orgProfileId,
            order: idx,
          })),
        );
      }

      logger.info(
        `[ComplianceRoadmapService] Successfully generated ${tasks.length} roadmap tasks for ${orgProfileId}`,
      );
    } catch (err) {
      logger.error(`[ComplianceRoadmapService] Failed to generate roadmap`, err);
      throw err;
    }
  }

  private parseTimeline(timeline: string): number {
    const val = parseInt(timeline);
    if (isNaN(val)) return 6;
    return val;
  }

  private generateDiscoveryTasks(org: any, timeline: number): any[] {
    return [
      {
        phase: "discovery",
        title: "Compliance Baseline Assessment",
        description: `Map existing controls against ${org.certifications?.join(", ") || "Target Frameworks"}.`,
        dueDate: this.getOffsetDate(0),
        deliverable: "Gap Analysis Report",
      },
      {
        phase: "discovery",
        title: "Data Flow Mapping",
        description: "Identify all PII touchpoints across the US-EU-Africa corridor.",
        dueDate: this.getOffsetDate(0.5),
        deliverable: "Data Inventory (RoPA)",
      },
    ];
  }

  private generatePolicyTasks(org: any, timeline: number): any[] {
    const tasks = [
      {
        phase: "policy_legal",
        title: "Core Privacy Policy Pack",
        description:
          "Author and internal review of Privacy Policy, Cookie Policy, and Terms of Service.",
        dueDate: this.getOffsetDate(Math.min(1.5, timeline * 0.25)),
        deliverable: "Published Policy Set",
      },
    ];

    if (org.certifications?.includes("SOC2")) {
      tasks.push({
        phase: "policy_legal",
        title: "SOC 2 Internal Controls Doc",
        description:
          "Documenting Logical Access, Risk Assessment, and Incident Response for SOC 2.",
        dueDate: this.getOffsetDate(Math.min(2, timeline * 0.3)),
        deliverable: "Internal Control Framework",
      });
    }

    return tasks;
  }

  private generateTechnicalTasks(org: any, timeline: number): any[] {
    const tasks = [
      {
        phase: "technical",
        title: "Automated Evidence Collection Setup",
        description:
          "Configure integrations with Cloud Providers and HR systems for continuous monitoring.",
        dueDate: this.getOffsetDate(Math.min(3, timeline * 0.5)),
        deliverable: "Active Integrations",
      },
    ];

    if (org.hasBlockchainOperations) {
      tasks.push({
        phase: "technical",
        title: "Blockchain Anchoring Configuration",
        description: "Set up Bitcoin OP_RETURN anchoring for tamper-proof audit trails.",
        dueDate: this.getOffsetDate(Math.min(4, timeline * 0.6)),
        deliverable: "Immutable Evidence Pipeline",
      });
    }

    return tasks;
  }

  private generateEvidenceTasks(org: any, timeline: number): any[] {
    return [
      {
        phase: "evidence",
        title: "Internal Pre-Audit Review",
        description:
          "Final verification of all control evidence via the Griot Intelligent Auditor.",
        dueDate: this.getOffsetDate(Math.min(5, timeline * 0.8)),
        deliverable: "Readiness Certificate",
      },
      {
        phase: "evidence",
        title: "External Attestation Kickoff",
        description: "Onboard external auditors to the Halogate platform for final certification.",
        dueDate: this.getOffsetDate(timeline),
        deliverable: "Audit Initiation",
      },
    ];
  }

  private getOffsetDate(months: number): Date {
    const d = new Date();
    d.setMonth(d.getMonth() + Math.max(1, Math.floor(months)));
    return d;
  }
}

export const complianceRoadmapService = ComplianceRoadmapService.getInstance();
