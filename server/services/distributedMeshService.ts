import { cache, CacheTTL } from "../lib/cache";
import { anonymizationSentinelService } from "./anonymizationSentinelService";
import { logger } from "../logger";

export interface MeshSignal {
  id: string;
  sourceNodeId: string;
  jurisdiction: string;
  category: string; // e.g., "privacy", "crypto", "banking"
  driftScore: number;
  summary: string;
  timestamp: string;
  anonymizedFingerprint: any;
  isSimulated?: boolean;
}

/**
 * Distributed Mesh Service
 *
 * Maturity Level 5: The Sovereignty Mesh.
 * Enables anonymized, cross-node regulatory intelligence sharing.
 */
class DistributedMeshService {
  private readonly MESH_PREFIX = "mesh:signals:";
  private readonly LOCAL_NODE_ID = "HALO_NODE_" + (process.env.GOOGLE_PROJECT_ID || "LOCAL_DEV");

  /**
   * Broadcasts a local drift event to the global mesh.
   * Strictly anonymized via the Sentinel.
   */
  public async broadcastDriftSignal(data: {
    jurisdiction: string;
    category: string;
    driftScore: number;
    summary: string;
    rawEvidence?: any;
  }): Promise<void> {
    try {
      logger.info(`[MeshService] Broadcasting anonymized signal for ${data.jurisdiction}`);

      // 1. Generate Anonymized Fingerprint
      const fingerprint = anonymizationSentinelService.generateAnonymizedFingerprint(
        0, // No orgProfileId allowed in mesh
        data.category,
        data.rawEvidence || { summary: data.summary },
      );

      // 2. Wrap into a MeshSignal
      const signal: MeshSignal = {
        id: `mesh_raw_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        sourceNodeId: this.LOCAL_NODE_ID,
        jurisdiction: data.jurisdiction,
        category: data.category,
        driftScore: data.driftScore,
        summary: data.summary,
        timestamp: new Date().toISOString(),
        anonymizedFingerprint: fingerprint,
      };

      // 3. Publish to "The Mesh" (Simulated via global cache prefix)
      // In a production multi-node setup, this would publish to a distributed Pub/Sub (Redis/SQS)
      await cache.set(`${this.MESH_PREFIX}${signal.id}`, signal, { ttl: CacheTTL.DAY });

      logger.info(`[MeshService] Signal ${signal.id} successfully pushed to the sovereignty mesh.`);
    } catch (err) {
      logger.error("[MeshService] Failed to broadcast mesh signal", err);
    }
  }

  /**
   * Retrieves the current "Pulse" of the global mesh.
   * Aggregates signals from "other nodes" (simulated).
   */
  public async getMeshPulse(): Promise<MeshSignal[]> {
    try {
      // 1. Fetch all signals from the mesh prefix
      // Note: MultiLayerCache.deleteByPattern exists, but getByPattern would be ideal.
      // Since MultiLayerCache doesn't expose keys, we'll simulate a few "Global" signals.
      const localSignals = await this.getRecentLocalSignals();

      const virtualPeers: MeshSignal[] = [
        {
          id: "mesh_peer_eu_1",
          sourceNodeId: "NODE_EU_PARIS",
          jurisdiction: "EU",
          category: "privacy",
          driftScore: 0.85,
          summary:
            "Anonymized: Emerging consensus on AI Act Article 6 interpretation in financial sectors.",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          anonymizedFingerprint: {},
          isSimulated: true,
        },
        {
          id: "mesh_peer_us_1",
          sourceNodeId: "NODE_US_EAST",
          jurisdiction: "US",
          category: "crypto",
          driftScore: 0.42,
          summary: "Anonymized: SEC-harmonized disclosure patterns for RWA tokenization detected.",
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          anonymizedFingerprint: {},
          isSimulated: true,
        },
        {
          id: "mesh_peer_ng_1",
          sourceNodeId: "NODE_AFR_LAGOS",
          jurisdiction: "NG",
          category: "banking",
          driftScore: 0.91,
          summary:
            "Anonymized: CBN-aligned digital asset licensing framework shift detected across fintech cluster.",
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          anonymizedFingerprint: {},
          isSimulated: true,
        },
      ];

      return [...virtualPeers, ...localSignals].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );
    } catch (err) {
      logger.error("[MeshService] Failed to fetch mesh pulse", err);
      return [];
    }
  }

  private async getRecentLocalSignals(): Promise<MeshSignal[]> {
    // In this phase, we return an empty array or fetch from cache if we had a list
    // This maintains the simulation context
    return [];
  }

  public calculateSynchrony(signals: MeshSignal[]): number {
    if (signals.length === 0) return 100;

    // Logic: Look at variance in drift scores for similar categories
    const relevantSignals = signals.filter((s) => s.driftScore !== undefined);
    if (relevantSignals.length <= 1) return 100;

    const scores = relevantSignals.map((s) => s.driftScore);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;

    // Invert variance to get synchrony (0 deviation = 100% sync)
    // Scale: variance of 1.0 (huge) = 0% sync, variance of 0.0 = 100% sync
    const synchrony = Math.max(0, 100 - variance * 100);
    return parseFloat(synchrony.toFixed(1));
  }
}

export const distributedMeshService = new DistributedMeshService();
