import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { tenantGuardService } from "../server/services/TenantGuardService";
import { forensicLedgerService } from "../server/services/forensicLedgerService";
import { sovereignResilienceService } from "../server/services/sovereignResilienceService";
import { db } from "../server/db";
import { complianceControls } from "@shared/schema";
import { eq } from "drizzle-orm";

async function debugScore() {
  const NEXUS_ORG_ID = "F4R5_VnJ6rP3JqF97g8_k";
  
  const isolation = await tenantGuardService.runIsolationAudit(); 
  const chaos = await tenantGuardService.runChaosSingularityTest();
  const coherence = await forensicLedgerService.getCoherenceStats(NEXUS_ORG_ID);
  const resilience = await sovereignResilienceService.monitorDrift(NEXUS_ORG_ID);
  
  const controls = await db.select({ score: complianceControls.freshnessScore })
    .from(complianceControls)
    .where(eq(complianceControls.orgProfileId, NEXUS_ORG_ID));
  const avgFreshness = controls.length > 0
    ? controls.reduce((acc, c) => acc + (parseFloat(c.score || "0")), 0) / controls.length
    : 0;

  console.log("--- [DEBUG] SOVEREIGNTY SCORE COMPONENTS ---");
  console.log(`Chaos Efficiency: ${chaos.efficiency}% (Weighted: ${(chaos.efficiency / 100) * 35})`);
  console.log(`Isolation Secure: ${isolation.secure} (Weighted: ${isolation.secure ? 20 : 0})`);
  console.log(`Coherence Score: ${coherence.coherenceScore} (Weighted: ${(coherence.coherenceScore * 100) * 0.20})`);
  console.log(`Resilience Score: ${resilience.score}% (Weighted: ${(resilience.score / 100) * 25})`);
  console.log(`Avg Freshness: ${avgFreshness}`);
  
  const aggregateScore = Math.round(((chaos.efficiency / 100) * 35) + (isolation.secure ? 20 : 0) + ((coherence.coherenceScore * 100) * 0.20) + ((resilience.score / 100) * 25));
  console.log(`Aggregate (Pre-Dampener): ${aggregateScore}`);
  console.log(`Final Score: ${Math.round(aggregateScore * avgFreshness)}`);
}

debugScore();
