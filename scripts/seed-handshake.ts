import { db } from "../server/db";
import { users, userPreferences } from "../shared/schema/core";
import { orgProfiles } from "../shared/schema/enterprise-org";
import { eq, sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function seedHandshake() {
  logger.info("🧹 Purging old user data...");

  // Truncate users and related tables
  await db.execute(sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE user_preferences RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE user_sessions RESTART IDENTITY CASCADE`);

  logger.info("🏢 Ensuring organization profile exists...");

  // Ensure we have a default org
  const defaultOrgId = "F4R5_VnJ6rP3JqF97g8_k";
  let [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, defaultOrgId));

  if (!org) {
    logger.info("✨ Creating Halogate Inc org...");
    [org] = await db
      .insert(orgProfiles)
      .values({
        id: defaultOrgId,
        name: "Halogate Inc",
        orgSlug: "halogate-inc",
        industry: "technology",
        size: "medium",
        subscriptionTier: "custom" as any,
        overallProgress: 100,
      })
      .returning();
  }

  logger.info("👤 Seeding Primary Admin...");
  const [adminUser] = await db
    .insert(users)
    .values({
      id: "dev-admin-1",
      email: "admin@halogate.io",
      firstName: "Halogate",
      lastName: "Admin",
      role: "halogate_admin",
      orgProfileId: org.id,
      status: "active",
    })
    .returning();

  logger.info("👤 Seeding Test Auditor...");
  const [auditorUser] = await db
    .insert(users)
    .values({
      id: "dev-auditor-1",
      email: "test-auditor@halogate.io",
      firstName: "Test",
      lastName: "Auditor",
      role: "auditor",
      orgProfileId: org.id,
      status: "active",
    })
    .returning();

  logger.info("🎨 Initializing preferences...");
  await db.insert(userPreferences).values([
    { userId: adminUser.id, theme: "dark" },
    { userId: auditorUser.id, theme: "light" },
  ]);

  logger.info("\n✅ Handshake data seeded successfully!");
  logger.info(`Admin User ID: ${adminUser.id} (admin@halogate.io)`);
  logger.info(`Auditor User ID: ${auditorUser.id} (test-auditor@halogate.io)`);
  logger.info(`Organization ID: ${org.id}`);
}

seedHandshake().catch((err) => {
  logger.error(`❌ Seeding failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
