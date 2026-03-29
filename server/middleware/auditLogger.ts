import type { Request, Response, NextFunction } from "express";
import { AuditLogService } from "../services/auditLogService";
import { logger } from "../logger";

const SENSITIVE_FIELDS = new Set([
  "password",
  "token",
  "secret",
  "apiKey",
  "api_key",
  "accessToken",
  "access_token",
  "refreshToken",
  "refresh_token",
  "authorization",
  "creditCard",
  "credit_card",
  "ssn",
  "socialSecurityNumber",
  "privateKey",
  "private_key",
  "encryptionKey",
  "encryption_key",
]);

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function redactSensitiveFields(obj: any, depth = 0): any {
  if (depth > 5 || obj === null || obj === undefined) return obj;
  if (typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    return obj.length > 10 ? `[Array(${obj.length})]` : obj.map((item) => redactSensitiveFields(item, depth + 1));
  }

  const redacted: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_FIELDS.has(key) || SENSITIVE_FIELDS.has(key.toLowerCase())) {
      redacted[key] = "[REDACTED]";
    } else if (typeof value === "string" && value.length > 500) {
      redacted[key] = value.substring(0, 200) + "...[truncated]";
    } else if (typeof value === "object" && value !== null) {
      redacted[key] = redactSensitiveFields(value, depth + 1);
    } else {
      redacted[key] = value;
    }
  }
  return redacted;
}

export function auditLoggerMiddleware() {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!MUTATION_METHODS.has(req.method)) {
      return next();
    }

    const startTime = Date.now();

    res.on("finish", () => {
      try {
        if (res.statusCode >= 400) {
          return;
        }

        const user = (req as any).user;
        const claims = user?.claims || user;
        const userId = claims?.id || claims?.sub || undefined;
        const userName = claims?.firstName
          ? `${claims.firstName}${claims.lastName ? " " + claims.lastName : ""}`
          : claims?.email || undefined;
        const orgProfileId = claims?.orgProfileId || (req as any).orgProfileId || undefined;

        const ipAddress =
          req.ip ||
          (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
          undefined;
        const userAgent = req.headers["user-agent"] || undefined;

        const action = `${req.method} ${req.originalUrl || req.path}`;
        const pathParts = (req.originalUrl || req.path).split("/").filter(Boolean);
        const resourceType = pathParts.length >= 2 ? pathParts.slice(1, 3).join("/") : "api";

        const bodySummary =
          req.body && typeof req.body === "object" && Object.keys(req.body).length > 0
            ? redactSensitiveFields(req.body)
            : undefined;

        AuditLogService.log({
          orgProfileId: orgProfileId != null ? Number(orgProfileId) : undefined,
          userId,
          userName,
          action,
          resourceType,
          resourceId: req.params?.id || undefined,
          details: {
            method: req.method,
            path: req.originalUrl || req.path,
            statusCode: res.statusCode,
            durationMs: Date.now() - startTime,
            ...(bodySummary ? { requestBody: bodySummary } : {}),
          },
          ipAddress,
          userAgent,
          severity: "info",
        }).catch((err) => {
          logger.warn("[AuditMiddleware] Non-blocking audit log failure:", err?.message || err);
        });
      } catch (err: any) {
        logger.warn("[AuditMiddleware] Error preparing audit log:", err?.message || err);
      }
    });

    next();
  };
}
