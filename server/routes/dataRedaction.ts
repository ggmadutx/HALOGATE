import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { dataRedactionProfiles, dataRedactionLogs } from "@shared/schema";
import { asyncHandler } from "../asyncHandler";

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    let userName: string | null = null;

    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
      userId: userId || null,
      userName,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details || null,
      ipAddress: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || null,
      userAgent: req.headers["user-agent"] || null,
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}

export function registerDataRedactionRoutes(app: Express): void {
  app.get("/api/data-redaction/profiles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "Tenant context required" });
      const profiles = await db
        .select()
        .from(dataRedactionProfiles)
        .where(eq(dataRedactionProfiles.orgProfileId, orgProfileId));
      res.json(profiles);
    } catch (error) {
      logger.error("Error fetching redaction profiles:", error);
      res.status(500).json({ error: "Failed to fetch redaction profiles" });
    }
  });

  app.post(
    "/api/data-redaction/profiles",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Tenant context required" });
        const { name, rules } = req.body;
        const [profile] = await db
          .insert(dataRedactionProfiles)
          .values({
            orgProfileId,
            name,
            rules: rules || [],
          })
          .returning();
        await logAuditEvent(
          req,
          "CREATE",
          "redaction_profile",
          profile.id,
          `Created redaction profile: ${name}`,
        );
        res.status(201).json(profile);
      } catch (error) {
        logger.error("Error creating redaction profile:", error);
        res.status(500).json({ error: "Failed to create redaction profile" });
      }
    }),
  );

  app.get("/api/data-redaction/logs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "Tenant context required" });
      const logs = await db
        .select()
        .from(dataRedactionLogs)
        .where(eq(dataRedactionLogs.orgProfileId, orgProfileId));
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching redaction logs:", error);
      res.status(500).json({ error: "Failed to fetch redaction logs" });
    }
  });
}
