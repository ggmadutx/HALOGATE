import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { nanoid } from "nanoid";
import { logger } from "../logger";

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    let userName: string | null = null;

    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser ? `${dbUser.firstName || ''} ${dbUser.lastName || ''}`.trim() || dbUser.email || null : null;
    }

    await storage.createAuditLog({
      userId: userId || null,
      userName,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details || null,
      ipAddress: req.ip || req.headers['x-forwarded-for']?.toString().split(',')[0] || null,
      userAgent: req.headers['user-agent'] || null,
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}

export function registerDataRedactionRoutes(app: Express): void {

  app.get("/api/data-redaction/profiles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profiles: any[] = [];
      res.json(profiles);
    } catch (error) {
      logger.error("Error fetching redaction profiles:", error);
      res.status(500).json({ error: "Failed to fetch redaction profiles" });
    }
  });

  app.post("/api/data-redaction/profiles", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager"), async (req: Request, res: Response) => {
    try {
      const profile = { id: nanoid(), ...req.body, createdAt: new Date().toISOString() };
      await logAuditEvent(req, "CREATE", "redaction_profile", profile.id, `Created redaction profile: ${req.body.name}`);
      res.status(201).json(profile);
    } catch (error) {
      logger.error("Error creating redaction profile:", error);
      res.status(500).json({ error: "Failed to create redaction profile" });
    }
  });

  app.get("/api/data-redaction/logs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const logs: any[] = [];
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching redaction logs:", error);
      res.status(500).json({ error: "Failed to fetch redaction logs" });
    }
  });
}
