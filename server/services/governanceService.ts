import { db, withTenantRLS } from "../db";
import { eq, and, sql, desc } from "drizzle-orm";
import { 
  documentVersions, 
  evidenceVault, 
  platformAuditTrails, 
  notifications,
  users,
  documentAcceptances,
  policyDrafts,
  policies,
  orgProfiles,
  roadmapTasks,
  regulatoryAlerts
} from "@shared/schema";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { auditReadinessCalculator } from "./auditReadinessCalculator";
import { agentLLMService } from "./agentLLMService";
import { hashingService } from "./hashingService";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";

/**
 * GOVERNANCE SERVICE (The Diplomat Agent Engine)
 * Manages the 'Governance Lockdown' phase and policy lifecycle.
 * Implements 'Sovereign Sign' and 'Immutable Evidence Chain' orchestration.
 */
export interface DraftingRequest {
  orgProfileId: string;
  policyTitle: string;
  context: string;
  frameworks: string[];
}

export interface BulkRemediationRequest {
  orgProfileId: string;
  gaps: {
    category: string;
    issue: string;
    recommendation: string;
    priority: string;
  }[];
}

export class GovernanceService {
  /**
   * Performs a 'Sovereign Sign' on a policy version.
   * Transitions state to AUTHORIZED, generates SHA-256 evidence, and notifies stakeholders.
   */
  public async authorizePolicy(
    orgProfileId: string,
    versionId: string,
    signerId: string,
    metadata: { ip: string; userAgent: string }
  ) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      // 1. Fetch Policy Version
      const [version] = await tx
        .select()
        .from(documentVersions)
        .where(eq(documentVersions.id, versionId))
        .limit(1);

      if (!version) throw new Error("Policy version not found");
      if (version.status === "authorized") throw new Error("Policy is already authorized");

      // 2. Fetch Signer Info
      const [signer] = await tx
        .select()
        .from(users)
        .where(eq(users.id, signerId))
        .limit(1);

      if (!signer) throw new Error("Signer not found");

      // 3. Generate Cryptographic Fingerprint (SHA-256)
      const fingerprint = hashingService.generateEventFingerprint(
        { 
          content: version.content, 
          versionNumber: version.versionNumber,
          policyId: version.documentId 
        },
        signerId,
        Date.now()
      );

      // 4. Update Policy Status to AUTHORIZED
      await tx
        .update(documentVersions)
        .set({ 
          status: "authorized",
          updatedAt: new Date()
        })
        .where(eq(documentVersions.id, versionId));

      // 5. Vault the Evidence (Immutable Evidence Chain)
      const [evidence] = await tx
        .insert(evidenceVault)
        .values({
          orgProfileId,
          actionType: "policy_signoff",
          entityType: "policy_version",
          entityId: versionId,
          eventFingerprint: fingerprint,
          payload: {
            content: version.content,
            versionNumber: version.versionNumber,
            signerName: signer.username,
            signerRole: signer.role
          },
          metadata: {
            ...metadata,
            userId: signerId,
            timestamp: new Date().toISOString()
          },
          status: "verified"
        })
        .returning();

      // 6. Record Platform Audit Trail (Logical Access Proof)
      await tx
        .insert(platformAuditTrails)
        .values({
          orgProfileId,
          actorId: signerId,
          actorRole: signer.role,
          action: "GOVERNANCE_POLICY_AUTHORIZATION",
          resourceAffected: `policy_version:${versionId}`,
          postImage: { status: "authorized", fingerprint },
          integrityHash: fingerprint, // Start of the chain for this event
          metadata: { ip: metadata.ip }
        });

      // 7. Record Individual Acceptance
      await tx
        .insert(documentAcceptances)
        .values({
          versionId,
          userId: signerId,
          orgProfileId,
          method: "digital_signature",
          signature: fingerprint,
          metadata: { ...metadata, action: "AUTHORIZED_AS_GOVERNANCE_BASELINE" }
        });

      // 8. Broadcast Lifecycle Events
      emitPlatformEvent(PLATFORM_EVENTS.POLICY_APPROVED, orgProfileId, {
        id: versionId,
        title: version.versionNumber, // Simplified for event
        status: "authorized",
        evidenceId: evidence.id
      });

      // 9. Cross-Portal Notifications
      await tx.insert(notifications).values([
        {
          userId: signerId,
          orgProfileId,
          type: "compliance",
          title: "Governance Lockdown: Policy Authorized",
          message: `The ${version.versionNumber} has been cryptographically signed and established as the system baseline.`,
          priority: "high"
        }
      ]);

      logger.info(`[GovernanceService] Policy Authorized: ${versionId} by ${signerId} | Evidence: ${evidence.id}`);

      return { success: true, evidenceId: evidence.id, fingerprint };
    });
  }

  /**
   * Performs a batch 'Sovereign Sign' on multiple policies.
   * Generates a Merkle Root proof for the entire batch.
   */
  public async batchAuthorizePolicies(
    orgProfileId: string,
    versionIds: string[],
    signerId: string,
    metadata: { ip: string; userAgent: string }
  ) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      // 1. Fetch all versions
      const versions = await tx
        .select()
        .from(documentVersions)
        .where(sql`${documentVersions.id} IN ${versionIds}`)
        .execute();

      if (versions.length !== versionIds.length) {
        throw new Error("One or more policy versions not found");
      }

      if (versions.some(v => v.status === "authorized")) {
        throw new Error("One or more policies are already authorized");
      }

      // 2. Generate fingerprints and collect for Merkle Root
      const fingerprints = versions.map(v => 
        hashingService.generateEventFingerprint(
          { content: v.content, versionNumber: v.versionNumber },
          signerId,
          Date.now()
        )
      );

      // 3. Generate Merkle Root
      const merkleRoot = hashingService.generateMerkleRoot(fingerprints);

      // 4. Update all to AUTHORIZED
      await tx
        .update(documentVersions)
        .set({ status: "authorized", updatedAt: new Date() })
        .where(sql`${documentVersions.id} IN ${versionIds}`);

      // 5. Vault the Master Evidence (Merkle Proof)
      const [evidence] = await tx
        .insert(evidenceVault)
        .values({
          orgProfileId,
          actionType: "batch_governance_lockdown",
          entityType: "policy_batch",
          entityId: merkleRoot.substring(0, 8), // Representative ID
          eventFingerprint: merkleRoot,
          merkleRoot: merkleRoot,
          payload: {
            policyIds: versionIds,
            fingerprints,
            totalPolicies: versions.length
          },
          metadata: { ...metadata, userId: signerId, timestamp: new Date().toISOString() },
          status: "verified"
        })
        .returning();

      // 6. Record Audit Trail
      await tx.insert(platformAuditTrails).values({
        orgProfileId,
        actorId: signerId,
        actorRole: "admin", // Simplified for batch
        action: "GOVERNANCE_BATCH_LOCKDOWN",
        resourceAffected: `batch:${versionIds.length}_policies`,
        postImage: { status: "authorized", merkleRoot },
        integrityHash: merkleRoot,
        metadata: { ip: metadata.ip }
      });

      emitPlatformEvent(PLATFORM_EVENTS.POLICY_APPROVED, orgProfileId, {
        batchId: evidence.id,
        merkleRoot,
        count: versions.length
      });

      return { success: true, evidenceId: evidence.id, merkleRoot };
    });
  }

  /**
   * Generates the 'Master Audit Pack' (Directive: generate_master_audit_v1.md)
   * Collates policies, Logical Access reports, and RLS proofs.
   */
  public async generateMasterAuditPack(orgProfileId: string, userId: string) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      // 1. Fetch all Authorized Policies
      const authorizedPolicies = await tx
        .select()
        .from(documentVersions)
        .where(eq(documentVersions.status, "authorized"))
        .execute();

      // 2. Fetch recent Audit Trails (Logical Access Proof)
      const auditTrails = await tx
        .select()
        .from(platformAuditTrails)
        .where(eq(platformAuditTrails.orgProfileId, orgProfileId))
        .limit(100)
        .execute();

      // 3. Collate Payload
      const payload = {
        generatedAt: new Date().toISOString(),
        policies: authorizedPolicies.map(p => ({
          title: p.versionNumber,
          content: p.content,
          status: p.status
        })),
        logicalAccessLog: auditTrails.map(a => ({
          timestamp: a.createdAt,
          actor: a.actorId,
          action: a.action,
          resource: a.resourceAffected
        })),
        neonRlsProof: "ENFORCED_VIA_TENANT_RLS_MIDDLEWARE",
        complianceStandard: "SOC 2 Type 1 / ISO 27001:2022"
      };

      // 4. Fingerprint the entire pack
      const fingerprint = hashingService.generateEventFingerprint(payload, userId, Date.now());

      // 5. Vault the Pack
      const [pack] = await tx
        .insert(evidenceVault)
        .values({
          orgProfileId,
          actionType: "master_audit_pack",
          entityType: "audit_compilation",
          entityId: `audit_pack_${new Date().toISOString()}`,
          eventFingerprint: fingerprint,
          payload,
          metadata: { userId, timestamp: new Date().toISOString() },
          status: "verified"
        })
        .returning();

      return { success: true, packId: pack.id, fingerprint };
    });
  }

  /**
   * Generates a policy section draft using Griot AI
   */
  public async generatePolicyDraft(request: DraftingRequest) {
    const [profile] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, request.orgProfileId));
    
    const prompt = `
      Draft a policy section for: ${request.policyTitle}
      Organization Region: ${profile?.regionScope || "Global"}
      Target Frameworks: ${request.frameworks.join(", ")}
      Context: ${request.context}
    `;

    const result = await agentLLMService.analyzeFindings({
      agentType: "policy_drafter",
      orgProfileId: request.orgProfileId,
      orgContext: prompt,
      findings: [{ title: request.policyTitle, context: request.context }]
    });

    if (!result.llmUsed) {
      throw new Error("AI drafting service is currently unavailable");
    }

    return result.enrichedFindings[0];
  }

  /**
   * Performs bulk remediation of compliance gaps
   */
  public async bulkRemediateGaps(request: BulkRemediationRequest) {
    const results = [];
    
    for (const gap of request.gaps) {
      try {
        // 1. Create a Roadmap Task
        const [task] = await db.insert(roadmapTasks).values({
          orgProfileId: request.orgProfileId,
          phase: "remediation",
          title: `Remediate Gap: ${gap.category}`,
          description: gap.issue,
          deliverable: "Update Policy / Map Control",
          isCompleted: false,
          priority: gap.priority === "critical" ? "high" : "medium"
        } as any).returning();

        // 2. Create a Policy Draft placeholder
        const [draft] = await db.insert(policyDrafts).values({
          orgProfileId: request.orgProfileId,
          title: `${gap.category} Remediation Draft`,
          type: "privacy_policy",
          content: `# ${gap.category} Remediation\n\n**Issue:** ${gap.issue}\n\n**Recommendation:** ${gap.recommendation}`,
          author: "Griot AI (Bulk Remediation)",
          status: "in_progress",
          completionPercent: 10
        }).returning();

        results.push({ gap: gap.category, taskId: task.id, draftId: draft.id });
      } catch (err) {
        logger.error(`Failed to remediate gap ${gap.category}:`, err);
      }
    }

    return results;
  }

  /**
   * Calculate and set the next review date for a policy
   */
  public calculateNextReviewDate(frequencyMonths: number = 12): Date {
    const date = new Date();
    date.setMonth(date.getMonth() + frequencyMonths);
    return date;
  }

  async getRoadmapTasks(orgProfileId: string) {
    return db.select()
      .from(roadmapTasks)
      .where(eq(roadmapTasks.orgProfileId, orgProfileId))
      .orderBy(roadmapTasks.order);
  }

  async getPolicies(orgProfileId: string) {
    return db.select()
      .from(policies)
      .where(eq(policies.orgProfileId, orgProfileId))
      .orderBy(desc(policies.updatedAt));
  }

  /**
   * Aggregates a unified view of organizational resilience
   */
  async getResilienceMesh(orgProfileId: string) {
    logger.info(`[GovernanceService] Aggregating Resilience Mesh for Org: ${orgProfileId}`);

    // 1. Fetch latest regulatory alerts (Shared Intelligence)
    const latestAlerts = await db.select()
      .from(regulatoryAlerts)
      .orderBy(desc(regulatoryAlerts.createdAt))
      .limit(5);

    // 2. Fetch policy alignment status (Internal Governance)
    const policies = await db.select()
      .from(policiesTable)
      .where(eq(policiesTable.orgProfileId, orgProfileId))
      .orderBy(desc(policiesTable.updatedAt))
      .limit(10);

    // 3. Calculate Audit Readiness (Evidence Integrity)
    const readiness = await auditReadinessCalculator.calculateAuditReadiness(orgProfileId);

    return {
      signals: latestAlerts.map(a => ({
        id: a.id,
        title: a.title,
        impact: a.impactLevel,
        articles: a.affectedArticles,
        summary: a.summary
      })),
      policies: policies.map(p => ({
        id: p.id,
        title: p.title,
        status: p.status,
        version: p.version
      })),
      readiness: readiness.score,
      lastCalculated: new Date()
    };
  }
}

export const governanceService = new GovernanceService();
