import { db } from "../../../server/db";
import { eq, and, desc } from "drizzle-orm";
import { evidenceVault } from "@shared/schema/evidence";
import { EvidenceTrace, EvidenceSearch } from "./types";
import { logger } from "../../../server/logger";

export class AuditEvidenceService {
  /**
   * Fetches relevant evidence traces for a jurisdiction or entity type.
   * Grounding AI assessments in cryptographically-anchored truth.
   */
  public async getEvidenceTraces(orgProfileId: string, search: EvidenceSearch): Promise<EvidenceTrace[]> {
    try {
      const conditions = [eq(evidenceVault.orgProfileId, orgProfileId)];

      if (search.jurisdictionId) {
        conditions.push(eq(evidenceVault.jurisdictionId, search.jurisdictionId));
      }

      if (search.entityType) {
        conditions.push(eq(evidenceVault.entityType, search.entityType));
      }

      const results = await db
        .select()
        .from(evidenceVault)
        .where(and(...conditions))
        .orderBy(desc(evidenceVault.createdAt))
        .limit(search.limit);

      return results.map(row => ({
        id: row.id,
        fingerprint: row.eventFingerprint,
        actionType: row.actionType,
        timestamp: row.createdAt,
        status: row.status as any,
        merkleRoot: row.merkleRoot || undefined,
        blockchainTxHash: row.blockchainTxHash || undefined,
      }));
    } catch (error) {
      logger.error(`[AuditEvidenceService] Failed to fetch evidence traces:`, error);
      return [];
    }
  }

  /**
   * Calculates readiness based on evidence density and status.
   */
  public async calculateReadiness(orgProfileId: string): Promise<number> {
    // Logic to calculate readiness based on evidenceVault coverage
    // Placeholder for V1 logic
    const traces = await this.getEvidenceTraces(orgProfileId, { limit: 100 });
    if (traces.length === 0) return 0;
    
    const verified = traces.filter(t => t.status === 'verified').length;
    return Math.round((verified / traces.length) * 100);
  }

  /**
   * Generates a verifiable evidence package for an organization.
   * Bundles evidence traces and records the bundle hash for Bitcoin anchoring.
   */
  public async generateEvidencePackage(
    orgProfileId: string, 
    userId: string,
    frameworks: string[]
  ): Promise<string> {
    const packageId = `PKG-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`.toUpperCase();
    
    // 1. Fetch relevant evidence items
    const traces = await this.getEvidenceTraces(orgProfileId, { limit: 500 });
    
    // 2. Compute integrity hash (simplified for V1 - in reality, a Merkle Root)
    const fingerprints = traces.map(t => t.fingerprint).sort().join(',');
    const integrityHash = crypto.createHash('sha256').update(fingerprints).digest('hex');

    // 3. Record the package in storage
    const { evidencePackagingStorage } = await import("../../../server/storage/evidencePackagingStorage");
    
    await evidencePackagingStorage.createPackage(orgProfileId, {
      id: packageId,
      orgProfileId,
      packageType: 'full_audit',
      frameworkScope: frameworks,
      status: 'completed',
      totalEvidenceItems: traces.length,
      integrityHash,
      merkleRoot: integrityHash, // In V1, we use the combined hash as the root
      generatedBy: userId,
      coverageSummary: {
        totalItems: traces.length,
        verifiedItems: traces.filter(t => t.status === 'verified').length,
        timeWindow: {
          start: traces[traces.length - 1]?.timestamp,
          end: traces[0]?.timestamp
        }
      }
    });

    return packageId;
  }
}

import crypto from 'crypto';
export const auditEvidenceService = new AuditEvidenceService();
