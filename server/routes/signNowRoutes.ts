import crypto from "crypto";
import { Router, Request, Response } from "express";
import { db } from "../db";
import { esignRequests, esignSignatories, esignAuditLog } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth/replitAuth";
import { signNowService } from "../services/signNowService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

async function logEsignAction(
  requestId: string,
  signatoryId: string | null,
  action: string,
  actor: {
    email?: string;
    name?: string;
    ip?: string;
    userAgent?: string;
    details?: Record<string, unknown>;
  },
): Promise<void> {
  await db.insert(esignAuditLog).values({
    requestId,
    signatoryId,
    action,
    actorEmail: actor.email,
    actorName: actor.name,
    actorIp: actor.ip,
    actorUserAgent: actor.userAgent,
    details: actor.details,
  });
}

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  if (!user) return null;
  return user.orgProfileId || user.organizationId || user.orgId || null;
}

router.post("/api/esign/signnow/send", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orgProfileId = getOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Tenant context required" });
    }
    const { documentName, documentType, documentContent, signatories, expiresInDays } = req.body;

    if (
      !documentName ||
      !documentType ||
      !documentContent ||
      !signatories ||
      !Array.isArray(signatories) ||
      signatories.length === 0
    ) {
      return res
        .status(400)
        .json({
          error:
            "Missing required fields: documentName, documentType, documentContent, signatories",
        });
    }

    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const isMock = signNowService.isMockMode;

    const contentBuffer = Buffer.from(documentContent, "utf-8");
    const uploadResult = await signNowService.uploadDocumentFromBuffer(
      contentBuffer,
      `${documentName}.pdf`,
    );

    const inviteResult = await signNowService.createSigningInvite(
      uploadResult.id,
      signatories.map((s: any, idx: number) => ({
        email: s.email,
        name: s.name,
        role: s.role || "signer",
        order: idx + 1,
      })),
    );

    const [request] = await db
      .insert(esignRequests)
      .values({
        orgProfileId: orgProfileId || undefined,
        documentType,
        documentName: isMock ? `${documentName} (Sandbox)` : documentName,
        documentContent,
        status: "pending",
        expiresAt,
        provider: "signnow",
        signnowDocumentId: uploadResult.id,
        signnowInviteId: inviteResult.id,
        signnowStatus: "pending",
        createdBy: user?.email || user?.id || "system",
        metadata: { isMockMode: isMock },
      })
      .returning();

    const signatoryRecords = [];
    for (const sig of signatories) {
      const [record] = await db
        .insert(esignSignatories)
        .values({
          requestId: request.id,
          name: sig.name,
          email: sig.email,
          role: sig.role || "signer",
          signingOrder: sig.order || 1,
          status: "pending",
          accessToken: `sn_${Date.now()}_${crypto.randomBytes(8).toString("hex")}`,
          accessTokenExpiresAt: expiresAt,
        })
        .returning();
      signatoryRecords.push(record);
    }

    await logEsignAction(request.id, null, "signnow_sent", {
      email: user?.email,
      name: user?.name || user?.firstName,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      details: {
        signatoryCount: signatories.length,
        signnowDocumentId: uploadResult.id,
        signnowInviteId: inviteResult.id,
        isMockMode: isMock,
      },
    });

    res.json({
      request: {
        ...request,
        isMockMode: isMock,
      },
      signatories: signatoryRecords,
      provider: "signnow",
      isMockMode: isMock,
    });
  } catch (error: any) {
    logger.error("[SignNow Routes] Error sending document:", error);
    res.status(500).json({ error: "Failed to send document for signing", details: error.message });
  }
});

router.get("/api/esign/signnow/requests", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const orgProfileId = getOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Tenant context required" });
    }

    const requests = await db
      .select()
      .from(esignRequests)
      .where(
        and(eq(esignRequests.provider, "signnow"), eq(esignRequests.orgProfileId, orgProfileId)),
      )
      .orderBy(desc(esignRequests.createdAt));

    const results = [];
    for (const request of requests) {
      const sigs = await db
        .select()
        .from(esignSignatories)
        .where(eq(esignSignatories.requestId, request.id))
        .orderBy(esignSignatories.signingOrder);

      results.push({
        ...request,
        signatories: sigs,
      });
    }

    res.json({ requests: results, mock: signNowService.isMockMode });
  } catch (error: any) {
    logger.error("[SignNow Routes] Error listing requests:", error);
    res.status(500).json({ error: "Failed to list signing requests", details: error.message });
  }
});

router.get(
  "/api/esign/signnow/requests/:requestId/status",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [request] = await db
        .select()
        .from(esignRequests)
        .where(and(eq(esignRequests.id, requestId), eq(esignRequests.orgProfileId, orgProfileId)));

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.provider !== "signnow") {
        return res.status(400).json({ error: "Request is not a signNow request" });
      }

      let signnowStatus = null;
      let isMock = (request.metadata as any)?.isMockMode || false;

      if (request.signnowDocumentId) {
        try {
          const statusResult = await signNowService.getDocumentStatus(request.signnowDocumentId);
          signnowStatus = statusResult.status;
          isMock = statusResult.mock;

          if (!statusResult.mock) {
            let newStatus: string = request.status;
            const fieldInvites = statusResult.status.field_invites || [];
            const signatures = statusResult.status.signatures || [];

            if (signatures.length > 0) {
              const allSigned = fieldInvites.every((fi) => fi.status === "fulfilled");
              newStatus = allSigned ? "executed" : "partially_signed";
            }

            if (newStatus !== request.status) {
              await db
                .update(esignRequests)
                .set({
                  status: newStatus as any,
                  signnowStatus: newStatus,
                  updatedAt: new Date(),
                  completedAt: newStatus === "executed" ? new Date() : null,
                })
                .where(eq(esignRequests.id, requestId));
            }
          }
        } catch (err: any) {
          logger.warn(`[SignNow Routes] Could not sync status from signNow API: ${err.message}`);
        }
      }

      const signatories = await db
        .select()
        .from(esignSignatories)
        .where(eq(esignSignatories.requestId, requestId))
        .orderBy(esignSignatories.signingOrder);

      res.json({
        request,
        signatories,
        signnowStatus,
        isMockMode: isMock,
        provider: "signnow",
      });
    } catch (error: any) {
      logger.error("[SignNow Routes] Error getting request status:", error);
      res.status(500).json({ error: "Failed to get request status", details: error.message });
    }
  },
);

router.post(
  "/api/esign/signnow/webhook",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const payload = req.body;
      const verification = signNowService.verifyWebhookPayload(payload);

      if (!verification.valid) {
        return res.status(400).json({ error: "Invalid webhook payload" });
      }

      const { event, documentId } = verification;

      const [request] = await db
        .select()
        .from(esignRequests)
        .where(eq(esignRequests.signnowDocumentId, documentId!));

      if (!request) {
        logger.warn(`[SignNow Webhook] No request found for document ${documentId}`);
        return res.status(200).json({ received: true, matched: false });
      }

      let newStatus: string | null = null;

      switch (event) {
        case "document.complete":
        case "document_complete":
          newStatus = "executed";
          break;
        case "document.update":
        case "document_update":
          newStatus = "partially_signed";
          break;
        case "invite.declined":
        case "document.declined":
          newStatus = "declined";
          break;
        case "document.expire":
          newStatus = "expired";
          break;
        default:
          logger.info(`[SignNow Webhook] Unhandled event: ${event}`);
      }

      if (newStatus) {
        await db
          .update(esignRequests)
          .set({
            status: newStatus as any,
            signnowStatus: newStatus,
            updatedAt: new Date(),
            completedAt: newStatus === "executed" ? new Date() : null,
          })
          .where(eq(esignRequests.id, request.id));

        if (newStatus === "executed") {
          const signatories = await db
            .select()
            .from(esignSignatories)
            .where(eq(esignSignatories.requestId, request.id));

          for (const sig of signatories) {
            if (sig.status !== "signed") {
              await db
                .update(esignSignatories)
                .set({ status: "signed", signedAt: new Date(), updatedAt: new Date() })
                .where(eq(esignSignatories.id, sig.id));
            }
          }
        }

        await logEsignAction(request.id, null, `signnow_webhook_${event}`, {
          details: {
            webhookEvent: event,
            documentId,
            newStatus,
            payload: JSON.stringify(payload).substring(0, 500),
          },
        });
      }

      res.status(200).json({ received: true, matched: true, event, newStatus });
    } catch (error: any) {
      logger.error("[SignNow Webhook] Error processing webhook:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }),
);

router.get("/api/esign/signnow/mode", isAuthenticated, async (_req: Request, res: Response) => {
  res.json({
    mode: signNowService.isMockMode ? "demo" : "live",
    isMockMode: signNowService.isMockMode,
    label: signNowService.isMockMode ? "Demo Mode" : "Live",
    message: signNowService.isMockMode
      ? "SignNow is running in Demo Mode. E-signature requests will use sandbox responses. Configure credentials for live signatures."
      : "SignNow is connected and operational.",
  });
});

router.post(
  "/api/esign/signnow/requests/:requestId/demo-sign",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      if (!signNowService.isMockMode) {
        return res
          .status(400)
          .json({ error: "Demo signing is only available in mock/sandbox mode" });
      }

      const { requestId } = req.params;
      const { signatoryId } = req.body;
      const user = req.user as any;
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [request] = await db
        .select()
        .from(esignRequests)
        .where(and(eq(esignRequests.id, requestId), eq(esignRequests.orgProfileId, orgProfileId)));

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      const signatories = await db
        .select()
        .from(esignSignatories)
        .where(eq(esignSignatories.requestId, requestId))
        .orderBy(esignSignatories.signingOrder);

      const targetSignatories = signatoryId
        ? signatories.filter((s) => s.id === signatoryId && s.status === "pending")
        : signatories.filter((s) => s.status === "pending");

      if (targetSignatories.length === 0) {
        return res.status(400).json({ error: "No pending signatories to sign" });
      }

      for (const sig of targetSignatories) {
        await signNowService.mockDemoSign(request.signnowDocumentId || request.id, sig.email);
        await db
          .update(esignSignatories)
          .set({
            status: "signed",
            signedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(esignSignatories.id, sig.id));
      }

      const remainingPending = signatories.filter(
        (s) => s.status === "pending" && !targetSignatories.find((t) => t.id === s.id),
      );

      const newStatus = remainingPending.length === 0 ? "executed" : "partially_signed";

      await db
        .update(esignRequests)
        .set({
          status: newStatus as any,
          signnowStatus: newStatus,
          updatedAt: new Date(),
          completedAt: newStatus === "executed" ? new Date() : null,
        })
        .where(eq(esignRequests.id, requestId));

      await logEsignAction(requestId, targetSignatories[0]?.id || null, "demo_sign", {
        email: user?.email,
        name: user?.name || user?.firstName,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        details: {
          signatoryIds: targetSignatories.map((s) => s.id),
          newStatus,
          demoMode: true,
        },
      });

      res.json({
        success: true,
        message: `[Demo Mode] ${targetSignatories.length} signator${targetSignatories.length === 1 ? "y" : "ies"} signed successfully`,
        newStatus,
        signedSignatories: targetSignatories.map((s) => ({
          id: s.id,
          email: s.email,
          name: s.name,
        })),
        isMockMode: true,
      });
    } catch (error: any) {
      logger.error("[SignNow Routes] Error in demo sign:", error);
      res.status(500).json({ error: "Demo sign failed", details: error.message });
    }
  },
);

router.post(
  "/api/esign/signnow/requests/:requestId/resend",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const user = req.user as any;
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [request] = await db
        .select()
        .from(esignRequests)
        .where(and(eq(esignRequests.id, requestId), eq(esignRequests.orgProfileId, orgProfileId)));

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.provider !== "signnow") {
        return res.status(400).json({ error: "Request is not a signNow request" });
      }

      if (request.status === "executed" || request.status === "voided") {
        return res.status(400).json({ error: `Cannot resend a ${request.status} request` });
      }

      const isMock = (request.metadata as any)?.isMockMode || signNowService.isMockMode;

      if (request.signnowDocumentId) {
        const signatories = await db
          .select()
          .from(esignSignatories)
          .where(eq(esignSignatories.requestId, requestId));

        const pendingSignatories = signatories.filter((s) => s.status === "pending");

        if (pendingSignatories.length > 0) {
          try {
            await signNowService.createSigningInvite(
              request.signnowDocumentId,
              pendingSignatories.map((s, idx) => ({
                email: s.email,
                name: s.name,
                role: s.role,
                order: s.signingOrder || idx + 1,
              })),
            );
          } catch (err: any) {
            logger.warn(`[SignNow Routes] Resend invite failed: ${err.message}`);
          }
        }
      }

      await logEsignAction(requestId, null, "signnow_resend", {
        email: user?.email,
        name: user?.name || user?.firstName,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        details: { isMockMode: isMock },
      });

      res.json({ success: true, message: "Signing invite resent", isMockMode: isMock });
    } catch (error: any) {
      logger.error("[SignNow Routes] Error resending invite:", error);
      res.status(500).json({ error: "Failed to resend signing invite", details: error.message });
    }
  },
);

router.post(
  "/api/esign/signnow/requests/:requestId/void",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const user = req.user as any;
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [request] = await db
        .select()
        .from(esignRequests)
        .where(and(eq(esignRequests.id, requestId), eq(esignRequests.orgProfileId, orgProfileId)));

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.provider !== "signnow") {
        return res.status(400).json({ error: "Request is not a signNow request" });
      }

      if (request.status === "executed") {
        return res.status(400).json({ error: "Cannot void an executed document" });
      }

      if (request.status === "voided") {
        return res.status(400).json({ error: "Request is already voided" });
      }

      await db
        .update(esignRequests)
        .set({
          status: "voided",
          signnowStatus: "voided",
          updatedAt: new Date(),
        })
        .where(eq(esignRequests.id, requestId));

      await logEsignAction(requestId, null, "signnow_voided", {
        email: user?.email,
        name: user?.name || user?.firstName,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        details: { previousStatus: request.status },
      });

      res.json({ success: true, message: "Request voided", isMockMode: signNowService.isMockMode });
    } catch (error: any) {
      logger.error("[SignNow Routes] Error voiding request:", error);
      res.status(500).json({ error: "Failed to void request", details: error.message });
    }
  },
);

export default router;
