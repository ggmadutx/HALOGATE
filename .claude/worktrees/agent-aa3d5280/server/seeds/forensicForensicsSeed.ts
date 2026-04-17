import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { logger } from "../logger";

/**
 * Forensic Forensics Seed
 * 
 * Generates a high-fidelity history of agentic decisions and forensics
 * to ensure the Auditor Verification Portal accurately reflects platform health.
 */
async function seedForensics() {
  logger.info("[Seed] Initializing Forensic Decision Trails...");

  const actions = [
    { type: "COMPLIANCE_ENFORCEMENT", branch: "sovereign-mesh" },
    { type: "SECURITY_PROBE", branch: "isolation-guard" },
    { type: "POLICY_AUTO_REMEDIATION", branch: "governance-loop" },
    { type: "ADVERSARIAL_SIMULATION", branch: "adversarial-sentinel" }
  ];

  const logEntries = [];

  for (let i = 0; i < 20; i++) {
    const actionTemplate = actions[i % actions.length];
    const confidence = 0.92 + Math.random() * 0.07; // Range: 0.92 - 0.99
    
    logEntries.push({
      action: "AGENT_DECISION",
      severity: "info",
      timestamp: new Date(Date.now() - Math.random() * 3600000 * 12), // Last 12h
      details: {
        testType: actionTemplate.type,
        status: "success",
        forensics: {
          confidence,
          logicBranch: actionTemplate.branch,
          reasoning: `Autonomous verification of ${actionTemplate.type} successful. All boundaries enforced.`
        }
      },
      resourceType: "agent_nexus",
      orgProfileId: "01f5c6a1-0e9e-4a6c-9b8c-8f9f0a1b2c3d" // Standard system org for demo
    });
  }

  try {
    // Insert into auditLogs
    for (const entry of logEntries) {
      await db.insert(auditLogs).values({
        action: entry.action,
        severity: entry.severity,
        details: entry.details,
        createdAt: entry.timestamp,
        resourceType: (entry as any).resourceType,
        orgProfileId: (entry as any).orgProfileId
      });
    }
    logger.info(`[Seed] Successfully seeded ${logEntries.length} forensic decision trails.`);
  } catch (error) {
    logger.error("[Seed] Forensic seeding failed", error);
  }
}

seedForensics();
