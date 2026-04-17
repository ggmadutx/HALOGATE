import { db } from "../server/db";
import { orgProfiles } from "../shared/schema";
import { eq } from "drizzle-orm";

async function seedPlatformOrg() {
  console.log("--- [SEEDING] ENSURING PLATFORM ORGANIZATION EXISTS ---");
  
  try {
    const [existing] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, "platform"));
    
    if (existing) {
      console.log("SUCCESS: 'platform' organization already exists.");
      return;
    }
    
    await db.insert(orgProfiles).values({
      id: "platform",
      name: "HALOGATE Platform Infrastructure",
      industry: "technology",
      size: "1000+",
      createdAt: new Date(),
    });
    
    console.log("SUCCESS: 'platform' organization seeded successfully.");
  } catch (err) {
    console.error("FAIL: Seeding platform organization failed", err);
    process.exit(1);
  }
}

seedPlatformOrg().then(() => process.exit(0));
