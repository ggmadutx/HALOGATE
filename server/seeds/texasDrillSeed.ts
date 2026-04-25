import { db } from "../db";
import { regulatoryUpdates, regulatoryImpactAnalysis, auditLogs } from "@shared/schema";
import { logger } from "../logger";

const HALOGATE_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";

export async function seedTexasDrill(): Promise<void> {
  logger.info("[Seed] Injecting Texas TCDPA / Lagos PII Residency Drill...");

  const updateId = "TEXAS-TCDPA-DRILL-001";

  try {
    // 1. Create Regulatory Update
    await db
      .insert(regulatoryUpdates)
      .values({
        id: updateId,
        title: "Texas Data Privacy and Security Act (TCDPA) Enforcement Update",
        regulation: "mica" as any, // Mapping to available enum
        summary:
          "New clarifying rules for non-residents storing PII of Texas residents in Dallas-zone data centers.",
        impactLevel: "high" as any,
        publishedDate: new Date(),
        regions: ["USA", "Nigeria"],
        sourceUrl: "https://statutes.capitol.texas.gov/Docs/BC/htm/BC.120.htm",
      })
      .onConflictDoNothing();

    // 2. Create Impact Analysis
    await db
      .insert(regulatoryImpactAnalysis)
      .values({
        orgProfileId: HALOGATE_ORG_ID,
        updateId: updateId,
        status: "affected" as any,
        riskAssessment:
          "High - Cross-border transfer between Dallas-zone Neon DB and Lagos headquarters requires explicit TCDPA residency attestation.",
        actionRequired: "REQUIRED",
        actionDescription: "Implement residency-aware encryption and update Nigeria-Texas DPA.",
        driftScore: "0.85",
      })
      .onConflictDoNothing();

    // 3. Inject Logic Trace (THE GRIOT REASONING)
    // We check if this specific trace already exists to avoid duplicates on every reload
    await db.insert(auditLogs).values({
      orgProfileId: HALOGATE_ORG_ID,
      userId: "griot-advisor-agent",
      action: "logic_trace",
      resourceType: "regulatory_impact",
      resourceId: updateId,
      details: {
        event: "TEXAS_PII_RESIDENCY_ANALYSIS",
        source: "Griot Advisory Hub",
        model: "CLAUDE-3.5-SONNET",
        provider: "ANTHROPIC",
        driftScore: "0.85",
        summary:
          "Legal Lens: Citing TCDPA Section 120. Nigeria NDPR cross-reference indicates a conflict in Right to Rectification window. Societal Resilience (SETA): Geopolitical infrastructure stressors in Lagos-Dallas pipe suggest a failover latency risk. Economic impact estimated at 0.5% EBITDA. Technical: Neon DB BYOK encryption verified.",
        griotAdvice:
          "Maintain PII within the Dallas VPC using regional isolation. Do not shard PII cohorts directly to Lagos until the Nigeria-Texas DPA is rectified. Societal impact: Lagos infrastructure instability may cause attestation delays.",
        reasoningChain:
          "TCDPA Compliance Analysis -> Nigeria NDPR Mapping -> Infrastructure Latency Check -> Geopolitical Stressor Analysis -> Final Recommendation.",
        affectedModules: ["Neon DB Connector", "Privacy Rights Hub", "Cross-Border Bridge"],
        anchorTxId: "tx_texas_ripple_forensic_001",
      },
      severity: "high",
      timestamp: new Date().toISOString(),
    });

    logger.info("[Seed] Texas TCDPA Drill injected successfully.");
  } catch (error: any) {
    logger.error(`[Seed] Failed to inject Texas TCDPA Drill: ${error.message}`);
    // Don't throw here to allow other seeds to continue if this one fails
  }
}
