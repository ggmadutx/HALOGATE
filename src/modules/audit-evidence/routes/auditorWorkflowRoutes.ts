import { Express, Request, Response } from "express";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { 
  auditorEvidenceRequests, 
  auditorEvidenceResponses,
  insertAuditorEvidenceRequestSchema,
  insertAuditorEvidenceResponseSchema 
} from "@shared/schema/audit-phase4";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth";
import { AuthenticatedRequest } from "../replit_integrations/auth/replitAuth";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { nanoid } from "nanoid";
import { notificationPulseService } from "../services/notificationPulseService";
import { forensicLedgerService } from "../services/forensicLedgerService";

/**
 * Auditor Workflow Routes
 * 
 * Provides endpoints for third-party auditors to manage evidence requests
 * and for tenants to submit evidence responses.
 */
export function registerAuditorWorkflowRoutes(app: Express) {
  
  /**
   * POST /api/audit-enclaves/verify
   * Validates a Sovereign Passport token and returns validity.
   * This is used by the portal to check if a token is valid before redirecting.
   */
  app.post("/api/audit-enclaves/verify", async (req: Request, res: Response) => {
    try {
      const { passportToken } = req.body;
      if (!passportToken) {
        return res.status(400).json({ error: "Passport token required" });
      }

      const { auditEnclaveService } = await import("../services/auditEnclaveService");
      const result = await auditEnclaveService.verifyAndRecordAccess(passportToken);

      if (result.valid) {
        res.json({ 
          valid: true, 
          auditorName: result.auditorName, 
          orgProfileId: result.orgProfileId 
        });
      } else {
        res.status(401).json({ valid: false, error: "Invalid or expired Sovereign Passport" });
      }
    } catch (error) {
      logger.error("[AuditorWorkflow] Verification failed:", error);
      res.status(500).json({ error: "Internal verification error" });
    }
  });

  /**
   * GET /api/auditor/evidence-requests
   * Fetches all evidence requests for the tenant.
   */
  app.get("/api/auditor/evidence-requests", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const requests = await db
        .select()
        .from(auditorEvidenceRequests)
        .where(eq(auditorEvidenceRequests.orgProfileId, orgProfileId))
        .orderBy(desc(auditorEvidenceRequests.createdAt));

      res.json(requests);
    } catch (error) {
      logger.error("[AuditorWorkflow] Failed to fetch evidence requests:", error);
      res.status(500).json({ error: "Failed to fetch evidence requests" });
    }
  });

  /**
   * POST /api/auditor/evidence-requests
   * Creates a new evidence request (Auditor action).
   */
  app.post("/api/auditor/evidence-requests", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const user = req.dbUser;

      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      
      // Only auditors or admins can create requests
      if (user.role !== "auditor" && user.role !== "halogate_admin" && user.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized to create evidence requests" });
      }

      const data = {
        ...req.body,
        orgProfileId,
        requestId: `REQ-${nanoid(10)}`,
        requestNumber: `EV-${Math.floor(Math.random() * 9000) + 1000}`,
        requestedBy: user.email || user.id,
        status: "open",
      };

      const result = insertAuditorEvidenceRequestSchema.safeParse(data);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid request data", details: result.error.format() });
      }

      const [newRequest] = await db
        .insert(auditorEvidenceRequests)
        .values(result.data as any)
        .returning();

      // Notify the organization admins about the new evidence request
      await notificationPulseService.processEvent({
        orgProfileId,
        title: "New Auditor Evidence Request",
        message: `Auditor ${user.role === 'auditor' ? result.data.requestedBy : user.email} has requested new evidence: ${result.data.title}.`,
        metadata: { 
          requestId: newRequest.requestId,
          requestNumber: newRequest.requestNumber,
          urgency: "high"
        }
      });

      logger.info(`[AuditorWorkflow] New evidence request ${newRequest.requestNumber} created by ${user.id}`);
      res.status(201).json(newRequest);
    } catch (error) {
      logger.error("[AuditorWorkflow] Failed to create evidence request:", error);
      res.status(500).json({ error: "Failed to create evidence request" });
    }
  });

  /**
   * GET /api/auditor/evidence-responses/:requestId
   * Fetches responses for a specific request.
   */
  app.get("/api/auditor/evidence-responses/:requestId", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const { requestId } = req.params;

      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const responses = await db
        .select()
        .from(auditorEvidenceResponses)
        .where(
          and(
            eq(auditorEvidenceResponses.orgProfileId, orgProfileId),
            eq(auditorEvidenceResponses.requestId, requestId)
          )
        )
        .orderBy(desc(auditorEvidenceResponses.createdAt));

      res.json(responses);
    } catch (error) {
      logger.error("[AuditorWorkflow] Failed to fetch evidence responses:", error);
      res.status(500).json({ error: "Failed to fetch evidence responses" });
    }
  });

  /**
   * POST /api/auditor/evidence-responses
   * Submits evidence for a request (Tenant action).
   */
  app.post("/api/auditor/evidence-responses", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const user = req.dbUser;

      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      
      // Auditors are read-only, so they shouldn't be submitting evidence responses (which are tenant actions)
      if (user.role === "auditor" || user.isEphemeralAuditor) {
        return res.status(403).json({ error: "Auditors are restricted to read-only access" });
      }

      const data = {
        ...req.body,
        orgProfileId,
        responseId: `RES-${nanoid(10)}`,
        submittedBy: user.email || user.id,
        reviewStatus: "pending",
      };

      const result = insertAuditorEvidenceResponseSchema.safeParse(data);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid response data", details: result.error.format() });
      }

      const [newResponse] = await db
        .insert(auditorEvidenceResponses)
        .values(result.data as any)
        .returning();

      // Update the request status to 'submitted'
      await db
        .update(auditorEvidenceRequests)
        .set({ 
          status: "submitted",
          submittedAt: new Date(),
          updatedAt: new Date()
        })
        .where(
          and(
            eq(auditorEvidenceRequests.requestId, newResponse.requestId),
            eq(auditorEvidenceRequests.orgProfileId, orgProfileId)
          )
        );

      // Notify the auditor about the evidence submission
      await notificationPulseService.processEvent({
        orgProfileId,
        title: "Evidence Response Submitted",
        message: `Tenant has submitted evidence for request ${newResponse.requestId}. Review is pending.`,
        metadata: { 
          responseId: newResponse.responseId,
          requestId: newResponse.requestId
        }
      });

      logger.info(`[AuditorWorkflow] Evidence response ${newResponse.responseId} submitted by ${user.id}`);
      res.status(201).json(newResponse);
    } catch (error) {
      logger.error("[AuditorWorkflow] Failed to submit evidence response:", error);
      res.status(500).json({ error: "Failed to submit evidence response" });
    }
  });

  /**
   * GET /api/auditor/forensic-log/:hash
   * Fetches a specific forensic log entry for verification.
   */
  app.get("/api/auditor/forensic-log/:hash", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const { hash } = req.params;

      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const log = await forensicLedgerService.playbackDecision(hash);
      
      if (!log) {
        return res.status(404).json({ error: "Forensic log not found" });
      }

      // Strict RLS: Ensure the log belongs to this organization
      // Note: playbackDecision returns data from auditLogs table which has orgProfileId
      // I need to verify if the returned log has the orgProfileId
      
      // Let's check the implementation of playbackDecision again
      // It returns { timestamp, agentId, action, reasoning, proof: { hash, prev } }
      // I might need to update playbackDecision or fetch the raw log here.
      
      const [rawLog] = await db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.integrityHash, hash))
        .limit(1);

      if (!rawLog || (rawLog.orgProfileId && rawLog.orgProfileId !== orgProfileId)) {
        return res.status(403).json({ error: "Unauthorized access to this forensic log" });
      }

      res.json(log);
    } catch (error) {
      logger.error("[AuditorWorkflow] Failed to fetch forensic log:", error);
      res.status(500).json({ error: "Failed to fetch forensic log" });
    }
  });
}
