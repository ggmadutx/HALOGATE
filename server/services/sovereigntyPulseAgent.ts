import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";


export type Jurisdiction = "US" | "EU" | "NG" | "ZA";

interface DataResidencyCheck {
  orgId: string;
  dataOrigin: Jurisdiction;
  computeNodeRegion: string;
}

/**
 * Sovereignty Pulse Agent (Jurisdictional Firewall)
 * 
 * Enforces data residency and context-aware routing requirements.
 * Critical for the US-Africa-EU bridge (Compliance with NDPA Section 24, GDPR).
 */
class SovereigntyPulseAgent {
  private regionalNodes: Record<Jurisdiction, string[]> = {
    "NG": ["NG-LAGOS-01", "NG-ABUJA-01"],
    "ZA": ["ZA-JOBURG-01"],
    "EU": ["EU-FRANKFURT-01", "EU-DUBLIN-01"],
    "US": ["US-EAST-01", "US-WEST-01"]
  };

  /**
   * Verifies if the data being processed is compliant with the jurisdictional routing policy
   */
  public async verifySovereignty(orgId: string, dataOrigin: Jurisdiction, currentNode: string, isDrill: boolean = false): Promise<boolean> {
    logger.info(`[SovereigntyPulse] Verifying residency for org [${orgId}] from Origin [${dataOrigin}] on Node [${currentNode}]${isDrill ? " (DRILL MODE)" : ""}`);

    // NDPA Section 24: Nigerian data residency enforcement
    if (dataOrigin === "NG") {
      const isCompliantNode = this.regionalNodes.NG.includes(currentNode);
      if (!isCompliantNode) {
        const message = `BLOCKED: Nigerian citizen data routed to NON-COMPLIANT node [${currentNode}]`;
        logger.error(`[SovereigntyPulse] ${message}`);
        
        crossPortalEventService.publishEvent("compliance.cross_border_signal", {
          origin: "NG",
          node: currentNode,
          message,
          severity: "critical",
          timestamp: new Date().toISOString(),
          isDrill // Maintain drill context to avoid recursion block
        }, {
          sourceOrgId: orgId,
          sourceUserId: "AGENT:sovereignty_pulse",
          sourcePortal: "compliance-engine"
        }).catch(err => logger.error("[SovereigntyPulse] Failed to emit violation event:", err));
        
        return false;
      }
    }

    // GDPR: EU data residency logic
    if (dataOrigin === "EU") {
      const isCompliantNode = this.regionalNodes.EU.includes(currentNode);
      if (!isCompliantNode) {
        const message = `EU data crossing borders. Verifying SCCs and TIA compliance for node [${currentNode}].`;
        logger.warn(`[SovereigntyPulse] ${message}`);
        
        crossPortalEventService.publishEvent("compliance.cross_border_signal", {
          origin: "EU",
          node: currentNode,
          message,
          severity: "warning",
          timestamp: new Date().toISOString(),
          isDrill // Maintain drill context to avoid recursion block
        }, {
          sourceOrgId: orgId,
          sourceUserId: "AGENT:sovereignty_pulse",
          sourcePortal: "compliance-engine"
        }).catch(err => logger.error("[SovereigntyPulse] Failed to emit violation event:", err));
      }
    }

    return true;
  }

  /**
   * Identifies the jurisdiction of data based on organization profile
   */
  public mapOrgToJurisdiction(orgProfile?: any): Jurisdiction {
    if (!orgProfile) return "US"; // Default
    const country = orgProfile.headquartersCountry?.toUpperCase();
    if (country === "NIGERIA" || country === "NG") return "NG";
    if (country === "SOUTH AFRICA" || country === "ZA") return "ZA";
    // Simplified EU check
    const euCountries = ["DE", "FR", "IE", "NL", "BE", "ES", "IT"];
    if (euCountries.includes(country)) return "EU";
    return "US";
  }
}

export const sovereigntyPulseAgent = new SovereigntyPulseAgent();
