import crypto from "crypto";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { logger } from "../logger";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

export function checkRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  resetIn: number;
} {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetIn: RATE_LIMIT_WINDOW_MS };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetIn: record.resetAt - now };
  }

  record.count++;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - record.count,
    resetIn: record.resetAt - now,
  };
}

setInterval(
  () => {
    const now = Date.now();
    for (const [ip, record] of Array.from(rateLimitMap.entries())) {
      if (now > record.resetAt) {
        rateLimitMap.delete(ip);
      }
    }
  },
  10 * 60 * 1000,
);

export async function createRegulatoryAlertNotifications(update: {
  affectedIndustries?: string[];
  jurisdictions?: string[];
  id?: number;
  title?: string;
  severity?: string;
  description?: string;
  summary?: string;
  regulation?: string;
  impactLevel?: string;
}) {
  try {
    const orgProfiles = await storage.getOrgProfiles();

    for (const org of orgProfiles) {
      const orgIndustry = org.industry?.toLowerCase() || "";
      const affectedIndustries = update.affectedIndustries || [];

      const isAffected = affectedIndustries.some(
        (ind: string) =>
          ind.toLowerCase() === "all industries" ||
          orgIndustry.includes(ind.toLowerCase()) ||
          ind.toLowerCase().includes(orgIndustry),
      );

      if (isAffected && org.id) {
        await storage.createNotification({
          orgProfileId: org.id,
          userId: null,
          type: "regulatory_alert",
          title: `Regulatory Update: ${update.title}`,
          message:
            update.summary || `New ${update.regulation} update that may affect your organization.`,
          priority:
            update.impactLevel === "critical"
              ? "urgent"
              : update.impactLevel === "high"
                ? "high"
                : "normal",
          link: "/regulatory-intelligence",
        });
      }
    }
  } catch (error) {
    logger.error("Error creating regulatory alert notifications:", error);
  }
}

const PLATFORM_ROLES = ["halogate_admin", "halogate_support"];

export function requireRole(...allowedRoles: string[]): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    const isSuperuser = userRole === "halogate_admin";
    if (!isSuperuser && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient permissions" });
    }
    (req as any).dbUser = dbUser;
    next();
  };
}

export function requirePlatformRole(...allowedRoles: string[]): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    if (!PLATFORM_ROLES.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - platform admin access required" });
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient platform permissions" });
    }
    (req as any).dbUser = dbUser;
    (req as any).isPlatformAdmin = true;
    next();
  };
}

export function isPlatformUser(role: string | null | undefined): boolean {
  return PLATFORM_ROLES.includes(role || "");
}

export function validateBody<T>(schema: z.ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.issues,
      });
    }
    req.body = result.data;
    next();
  };
}

export function generateTicketNumber(): string {
  const prefix = "DSAR";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `${prefix}-${timestamp}-${random}`;
}

export async function logAuditEvent(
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
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    let userName: string | null = null;

    if (userId) {
      const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
      orgProfileId: orgProfileId || null,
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
