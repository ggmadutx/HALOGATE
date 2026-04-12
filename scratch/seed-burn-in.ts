
import { db } from "../server/db";
import { burnInState, burnInTelemetry } from "../shared/schema/enterprise-platform";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

async function seedBurnIn() {
  const orgId = "F4R5_VnJ6rP3JqF97g8_k";
  console.log(`[Seed] Initializing Dark Forge Burn-in for org: ${orgId}`);

  // 1. Clean up existing active states to ensure a fresh start
  await db.update(burnInState)
    .set({ isActive: false })
    .where(eq(burnInState.orgProfileId, orgId));

  // 2. Insert new active burn-in state (48 hour window)
  const now = new Date();
  const endTime = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const [newState] = await db.insert(burnInState).values({
    orgProfileId: orgId,
    isActive: true,
    startTime: now,
    endTime: endTime,
    lockStatus: "enforced"
  }).returning();

  console.log(`[Seed] Burn-in state activated: ${newState.id}`);
  console.log(`[Seed] Window: ${newState.startTime.toISOString()} -> ${newState.endTime.toISOString()}`);

  // 3. Log the pulse in telemetry
  await db.insert(burnInTelemetry).values({
    orgProfileId: orgId,
    type: "security_pulse",
    event: "BURN_IN_ACTIVATED",
    metadata: {
      reason: "Griot Autonomous Validation Phase 1",
      triggeredBy: "Antigravity Agent",
      window: "48h"
    }
  });

  console.log(`[Seed] Telemetry pulse recorded.`);
  process.exit(0);
}

seedBurnIn().catch(err => {
  console.error(err);
  process.exit(1);
});
