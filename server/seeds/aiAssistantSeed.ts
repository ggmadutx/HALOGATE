import { db } from "../db";
import { aiConversations, aiMessages } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const seedLogger = logger.child({ service: "AI-Seed" });

export async function seedAiAssistantData(orgProfileId: string = "F4R5_VnJ6rP3JqF97g8_k") {
  try {
    const existing = await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.orgProfileId, orgProfileId))
      .limit(1);

    if (existing.length > 0) {
      seedLogger.info(`AI Assistant data already exists for org ${orgProfileId}, skipping`);
      return;
    }

    seedLogger.info(`Seeding AI Assistant data for org ${orgProfileId}...`);

    const [conv] = await db
      .insert(aiConversations)
      .values({
        orgProfileId,
        title: "Mauritius VAITOS Compliance Audit",
        status: "active",
      })
      .returning();

    await db.insert(aiMessages).values([
      {
        conversationId: conv.id,
        role: "user",
        content: "What are the specific requirements for VASP licensing in Mauritius?",
      },
      {
        conversationId: conv.id,
        role: "assistant",
        content:
          "Under the Virtual Asset and Initial Token Offering Services (VAITOS) Act 2021, a person must apply for a license from the Financial Services Commission (FSC) to carry out business as a VASP in or from Mauritius. There are five classes of licenses (Class M, O, R, I, S) depending on the services provided. HALOGATE's Africa-EU Bridge helps you automate the Class R (Virtual Asset Custodian) compliance requirements.",
      },
    ]);

    seedLogger.info(`Successfully seeded AI Assistant data for org ${orgProfileId}`);
  } catch (error: any) {
    seedLogger.error(`Error seeding AI Assistant data: ${error.message}`);
  }
}
