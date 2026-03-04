import { pageViews } from "@shared/schema/platform";
import { db } from "./db";
import { logger } from "./logger";

export async function recordPageView(path: string, orgId?: string) {
  try {
    await db.insert(pageViews).values({
      path,
      orgProfileId: orgId || "public",
      userAgent: "server-side-recorded",
      timestamp: new Date(),
      metadata: {}
    });
  } catch (err: any) {
    logger.error(`[Analytics] Failed to record page view for ${path}: ${err.message}`);
  }
}
