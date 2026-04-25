import { db } from "../db";
import { users, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

async function main() {
  const testEmail = process.env.TEST_USER_EMAIL || "test@halogate.com";
  logger.info(`🚀 Provisioning testing account for ${testEmail}...`);

  try {
    // 1. Check if user exists
    let [user] = await db.select().from(users).where(eq(users.email, testEmail));

    if (!user) {
      logger.info(`Creating new test user: ${testEmail}`);
      [user] = await db
        .insert(users)
        .values({
          id: "halogate_test_admin", // Fixed ID for consistency
          email: testEmail,
          firstName: "Test",
          lastName: "Admin",
          role: "halogate_admin",
          status: "active",
        })
        .returning();
    } else {
      logger.info(`Updating existing test user: ${testEmail}`);
      await db
        .update(users)
        .set({
          role: "halogate_admin",
          status: "active",
        })
        .where(eq(users.email, testEmail));
    }

    // 2. Ensure test org exists
    let [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.name, "Sandbox Org"));

    if (!org) {
      logger.info("Creating Sandbox Org...");
      [org] = await db
        .insert(orgProfiles)
        .values({
          name: "Sandbox Org",
          industry: "technology",
          size: "startup",
          currentStage: "onboarding",
          subscriptionTier: "global_sov", // Max tier for testing
          createdBy: user.id,
        })
        .returning();
    }

    // 3. Link user to org
    await db
      .update(users)
      .set({
        orgProfileId: org.id,
      })
      .where(eq(users.id, user.id));

    logger.info("✅ Testing account provisioned successfully.");
    process.exit(0);
  } catch (error) {
    logger.error("❌ Provisioning failed:", error);
    process.exit(1);
  }
}

main();
