import { db, withPlatformContext } from "../db";
import { jurisdictionNodes } from "@shared/schema/jurisdictionMesh";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";
import { burnInTelemetryService } from "./burnInTelemetryService";

export type Jurisdiction = "US" | "EU" | "NG" | "ZA" | "MU";

export interface SovereigntyResult {
  compliant: boolean;
  error?: string;
  healedNode?: string;
  jurisdiction: Jurisdiction;
}

/**
 * Sovereignty Pulse Agent (Jurisdictional Firewall)
 *
 * Enforces data residency and context-aware routing requirements.
 * Critical for the US-Africa-EU bridge (Compliance with NDPA Section 24, GDPR).
 * Maturity Level 3: Forensic auditability and automated healing.
 */
class SovereigntyPulseAgent {
  private nodeCache: Map<string, string[]> = new Map();
  private lastSync: number = 0;
  private syncPromise: Promise<void> | null = null;
  private readonly SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.syncMeshNodes();
  }

  /**
   * Refreshes the local cache of jurisdictional compute nodes from the database
   */
  public async syncMeshNodes() {
    const now = Date.now();

    // If a sync is already in progress, return its promise
    if (this.syncPromise) {
      return this.syncPromise;
    }

    // If cache is fresh, return immediately
    if (now - this.lastSync < this.SYNC_INTERVAL && this.nodeCache.size > 0) {
      return;
    }

    this.syncPromise = (async () => {
      try {
        logger.info("[SovereigntyPulse] Syncing jurisdictional node cache from Mesh...");
        const nodes = await withPlatformContext(async (tx) => {
          return tx.select().from(jurisdictionNodes);
        });

        const newCache = new Map<string, string[]>();
        for (const node of nodes) {
          if (node.computeNodes) {
            newCache.set(node.code, node.computeNodes as string[]);
          }
        }

        this.nodeCache = newCache;
        this.lastSync = Date.now();
        logger.info(
          `[SovereigntyPulse] Mesh sync complete. Cached ${this.nodeCache.size} jurisdictions.`,
        );
      } catch (error) {
        logger.error("[SovereigntyPulse] Failed to sync mesh nodes:", error);
      } finally {
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  /**
   * Verifies if the data being processed is compliant with the jurisdictional routing policy
   */
  public async verifySovereignty(
    orgProfileId: string,
    dataOrigin: Jurisdiction,
    currentNode: string,
    isDrill: boolean = false,
  ): Promise<SovereigntyResult> {
    await this.syncMeshNodes();

    logger.info(
      `[SovereigntyPulse] Verifying residency for org [${orgProfileId}] from Origin [${dataOrigin}] on Node [${currentNode}]${isDrill ? " (DRILL MODE)" : ""}`,
    );

    const compliantNodes = this.nodeCache.get(dataOrigin) || [];
    logger.info(
      `[SovereigntyPulse] Compliant nodes for ${dataOrigin}: ${JSON.stringify(compliantNodes)}`,
    );
    const isCompliant = compliantNodes.includes(currentNode);

    // [Maturity Level 3] Record Residency Affirmation Trace
    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: "logic_trace",
      event: "SOVEREIGNTY_RESIDENCY_AFFIRMATION",
      metadata: {
        dataOrigin,
        currentNode,
        isCompliant,
        isDrill,
        timestamp: new Date().toISOString(),
      },
    });

    if (!isCompliant) {
      const healedNode = compliantNodes.length > 0 ? compliantNodes[0] : undefined;
      const message = `RESIDENCY VIOLATION: ${dataOrigin} data routed to non-compliant node [${currentNode}].`;

      logger.error(
        `[SovereigntyPulse] ${message}${healedNode ? ` Suggesting healing node: ${healedNode}` : ""}`,
      );

      if (!isDrill) {
        crossPortalEventService
          .publishEvent(
            "compliance.cross_border_signal",
            {
              origin: dataOrigin,
              node: currentNode,
              message,
              severity: "critical",
              healedNode,
              timestamp: new Date().toISOString(),
              isDrill,
            },
            {
              orgProfileId,
              sourceUserId: "AGENT:sovereignty_pulse",
              sourcePortal: "compliance-engine",
            },
          )
          .catch((err) => logger.error("[SovereigntyPulse] Failed to emit violation event:", err));
      }

      return {
        compliant: false,
        error: message,
        healedNode,
        jurisdiction: dataOrigin,
      };
    }

    return {
      compliant: true,
      jurisdiction: dataOrigin,
    };
  }

  /**
   * Identifies the jurisdiction of data based on organization profile
   */
  public mapOrgToJurisdiction(orgProfile?: any): Jurisdiction {
    if (!orgProfile) return "US"; // Default
    const country = orgProfile.headquartersCountry?.toUpperCase();
    if (country === "NIGERIA" || country === "NG") return "NG";
    if (country === "SOUTH AFRICA" || country === "ZA") return "ZA";
    if (country === "MAURITIUS" || country === "MU") return "MU";

    // Simplified EU check
    const euCountries = ["DE", "FR", "IE", "NL", "BE", "ES", "IT"];
    if (euCountries.includes(country)) return "EU";

    return "US";
  }
}

export const sovereigntyPulseAgent = new SovereigntyPulseAgent();
