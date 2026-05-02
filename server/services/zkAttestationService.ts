import { withPlatformContext } from "../db";
import { zkProofs, reserveMonitors } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { zkProofService } from "./zkProofService";
import { logger } from "../logger";

export class ZkAttestationService {
  /**
   * Generates a ZK Solvency Proof for a specific reserve monitoring window.
   * Proves that Total Reserves >= Total Liabilities for the organization.
   */
  async generateSolvencyProof(
    monitorId: string,
  ): Promise<{ success: boolean; proofId?: string; error?: string }> {
    logger.info(`[ZkAttestationService] Orchestrating solvency proof for monitor ${monitorId}`);

    return await withPlatformContext(async (tx) => {
      try {
        const [monitor] = await tx
          .select()
          .from(reserveMonitors)
          .where(eq(reserveMonitors.id, parseInt(monitorId))) // monitor.id is serial (integer)
          .limit(1);

        if (!monitor) {
          throw new Error("Reserve monitor record not found");
        }

        if (!monitor.currentReserves || !monitor.currentLiabilities) {
          throw new Error("Incomplete reserve/liability data for solvency proof");
        }

        const result = await zkProofService.generateSimulatedSolvencyProof(
          {
            totalReserves: monitor.currentReserves,
            totalLiabilities: monitor.currentLiabilities,
          },
          monitor.orgProfileId || undefined,
        );

        if (result.success && result.proofId) {
          // Update the monitor record with the latest proof ID
          await tx
            .update(reserveMonitors)
            .set({
              lastAttestationId: result.proofId, // Reusing field for the latest cryptographic proof
              updatedAt: new Date(),
            } as any) // lastAttestationId might not be in the type yet if it was added recently
            .where(eq(reserveMonitors.id, parseInt(monitorId)));

          logger.info(
            `[ZkAttestationService] Solvency proof ${result.proofId} linked to monitor ${monitorId}`,
          );
          return { success: true, proofId: result.proofId };
        }

        return { success: false, error: result.error };
      } catch (error) {
        logger.error("[ZkAttestationService] Error generating solvency proof:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    });
  }

  /**
   * Retrieves the latest verified solvency proof for an organization.
   */
  async getLatestSolvencyProof(orgProfileId: string) {
    return await withPlatformContext(async (tx) => {
      const proofs = await tx
        .select()
        .from(zkProofs)
        .where(
          and(
            eq(zkProofs.orgProfileId, orgProfileId),
            eq(zkProofs.proofType, "solvency_proof"),
            eq(zkProofs.verificationStatus, "verified"),
          ),
        )
        .orderBy(desc(zkProofs.createdAt))
        .limit(1);

      return proofs[0] || null;
    });
  }

  /**
   * Verifies a specific solvency proof.
   */
  async verifySolvencyProof(proofId: string) {
    return zkProofService.verifyProof(proofId);
  }
}

export const zkAttestationService = new ZkAttestationService();
