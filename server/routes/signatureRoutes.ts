import { Router, Request, Response } from "express";
import { db } from "../db";
import {
  digitalSignatures,
  attestationRequests,
  signatureAuditLog,
  InsertDigitalSignature,
  InsertAttestationRequest,
  InsertSignatureAuditLog,
  insertDigitalSignatureSchema,
  insertAttestationRequestSchema,
} from "@shared/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import crypto from "crypto";
import { isAuthenticated } from "../replit_integrations/auth/replitAuth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { z } from "zod";

const router = Router();

function getOrgId(req: Request): string | null {
  return (req as any).orgProfileId || null;
}

function generateVerificationHash(data: string, userId: string, timestamp: Date): string {
  const content = `${data}|${userId}|${timestamp.toISOString()}`;
  return crypto.createHash("sha256").update(content).digest("hex");
}

async function logSignatureEvent(
  orgId: string,
  eventType: string,
  description: string,
  options: {
    attestationId?: string;
    signatureId?: string;
    actorUserId?: string;
    actorName?: string;
    actorEmail?: string;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
  } = {},
) {
  await db.insert(signatureAuditLog).values({
    orgId,
    eventType,
    eventDescription: description,
    attestationId: options.attestationId,
    signatureId: options.signatureId,
    actorUserId: options.actorUserId,
    actorName: options.actorName,
    actorEmail: options.actorEmail,
    ipAddress: options.ipAddress,
    userAgent: options.userAgent,
    metadata: options.metadata,
  });
}

router.get(
  "/api/signatures",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const signatures = await db
        .select()
        .from(digitalSignatures)
        .where(and(eq(digitalSignatures.orgId, orgId), eq(digitalSignatures.isActive, true)))
        .orderBy(desc(digitalSignatures.signedAt))
        .limit(100);

      res.json(signatures);
    } catch (error) {
      logger.error("Error fetching signatures:", error);
      res.status(500).json({ error: "Failed to fetch signatures" });
    }
  }),
);

router.get(
  "/api/signatures/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [signature] = await db
        .select()
        .from(digitalSignatures)
        .where(and(eq(digitalSignatures.id, id), eq(digitalSignatures.orgId, orgId)));

      if (!signature) {
        return res.status(404).json({ error: "Signature not found" });
      }

      res.json(signature);
    } catch (error) {
      logger.error("Error fetching signature:", error);
      res.status(500).json({ error: "Failed to fetch signature" });
    }
  }),
);

router.post(
  "/api/signatures",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const createSignatureSchema = z.object({
        signatureData: z.string().min(1, "signatureData is required"),
        signatureType: z.string().min(1, "signatureType is required"),
        typedName: z.string().optional(),
        geoLocation: z.unknown().optional(),
      });
      const parseResult = createSignatureSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res
          .status(400)
          .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
      }
      const body = parseResult.data;

      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const signedAt = new Date();
      const verificationHash = generateVerificationHash(body.signatureData, user.id, signedAt);

      const signatureData: InsertDigitalSignature = {
        orgId,
        userId: user.id,
        signatureType: body.signatureType,
        signatureData: body.signatureData,
        typedName: body.typedName,
        ipAddress,
        userAgent,
        geoLocation: body.geoLocation,
        verificationHash,
        isActive: true,
      };

      const [signature] = await db.insert(digitalSignatures).values(signatureData).returning();

      await logSignatureEvent(orgId, "signature_created", "Digital signature captured", {
        signatureId: signature.id,
        actorUserId: user.id,
        actorName:
          user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email,
        actorEmail: user.email,
        ipAddress,
        userAgent,
        metadata: { signatureType: body.signatureType },
      });

      res.status(201).json(signature);
    } catch (error) {
      logger.error("Error creating signature:", error);
      res.status(500).json({ error: "Failed to create signature" });
    }
  }),
);

router.get(
  "/api/attestations",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const status = req.query.status as string;
      const assignedToMe = req.query.assignedToMe === "true";

      let query = db
        .select()
        .from(attestationRequests)
        .where(eq(attestationRequests.orgId, orgId))
        .orderBy(desc(attestationRequests.createdAt))
        .$dynamic();

      if (status) {
        query = query.where(eq(attestationRequests.status, status as any));
      }

      if (assignedToMe) {
        query = query.where(eq(attestationRequests.assignedToUserId, user.id));
      }

      const attestations = await query.limit(100);
      res.json(attestations);
    } catch (error) {
      logger.error("Error fetching attestations:", error);
      res.status(500).json({ error: "Failed to fetch attestations" });
    }
  }),
);

router.get(
  "/api/attestations/pending",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const attestations = await db
        .select()
        .from(attestationRequests)
        .where(
          and(
            eq(attestationRequests.orgId, orgId),
            eq(attestationRequests.assignedToUserId, user.id),
            eq(attestationRequests.status, "pending"),
          ),
        )
        .orderBy(attestationRequests.dueDate);

      res.json(attestations);
    } catch (error) {
      logger.error("Error fetching pending attestations:", error);
      res.status(500).json({ error: "Failed to fetch pending attestations" });
    }
  }),
);

router.get(
  "/api/attestations/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const [attestation] = await db
        .select()
        .from(attestationRequests)
        .where(and(eq(attestationRequests.id, id), eq(attestationRequests.orgId, orgId)));

      if (!attestation) {
        return res.status(404).json({ error: "Attestation not found" });
      }

      await logSignatureEvent(
        orgId,
        "attestation_viewed",
        `Attestation request viewed: ${attestation.documentTitle}`,
        {
          attestationId: id,
          actorUserId: user.id,
          actorEmail: user.email,
          ipAddress,
          userAgent,
        },
      );

      res.json(attestation);
    } catch (error) {
      logger.error("Error fetching attestation:", error);
      res.status(500).json({ error: "Failed to fetch attestation" });
    }
  }),
);

router.post(
  "/api/attestations",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const createAttestationSchema = z.object({
        documentId: z.string().min(1, "documentId is required"),
        documentTitle: z.string().min(1, "documentTitle is required"),
        documentType: z.string().min(1, "documentType is required"),
        documentVersion: z.string().optional(),
        documentContent: z.string().optional(),
        documentUrl: z.string().optional(),
        assignedToUserId: z.string().min(1, "assignedToUserId is required"),
        dueDate: z.string().optional(),
        attestationStatement: z.string().optional(),
        requiresComment: z.boolean().optional(),
        priority: z.string().optional(),
      });
      const parseResult = createAttestationSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res
          .status(400)
          .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
      }
      const body = parseResult.data;

      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const attestationData: InsertAttestationRequest = {
        orgId,
        documentType: body.documentType,
        documentId: body.documentId,
        documentTitle: body.documentTitle,
        documentVersion: body.documentVersion,
        documentContent: body.documentContent,
        documentUrl: body.documentUrl,
        requestedByUserId: user.id,
        assignedToUserId: body.assignedToUserId,
        status: "pending",
        dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
        attestationStatement:
          body.attestationStatement ||
          "I have read, understand, and agree to comply with this document.",
        requiresComment: body.requiresComment || false,
        priority: body.priority || "normal",
      };

      const [attestation] = await db
        .insert(attestationRequests)
        .values(attestationData)
        .returning();

      await logSignatureEvent(
        orgId,
        "attestation_created",
        `Attestation request created: ${body.documentTitle}`,
        {
          attestationId: attestation.id,
          actorUserId: user.id,
          actorEmail: user.email,
          ipAddress,
          userAgent,
          metadata: {
            documentType: body.documentType,
            assignedTo: body.assignedToUserId,
          },
        },
      );

      res.status(201).json(attestation);
    } catch (error) {
      logger.error("Error creating attestation:", error);
      res.status(500).json({ error: "Failed to create attestation" });
    }
  }),
);

router.post(
  "/api/attestations/:id/sign",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const [attestation] = await db
        .select()
        .from(attestationRequests)
        .where(and(eq(attestationRequests.id, id), eq(attestationRequests.orgId, orgId)));

      if (!attestation) {
        return res.status(404).json({ error: "Attestation not found" });
      }

      if (attestation.assignedToUserId !== user.id) {
        return res.status(403).json({ error: "You are not authorized to sign this document" });
      }

      if (attestation.status !== "pending") {
        return res
          .status(400)
          .json({ error: `Cannot sign attestation with status: ${attestation.status}` });
      }

      const signedAt = new Date();
      const verificationHash = generateVerificationHash(req.body.signatureData, user.id, signedAt);

      const [signature] = await db
        .insert(digitalSignatures)
        .values({
          orgId,
          userId: user.id,
          signatureType: req.body.signatureType,
          signatureData: req.body.signatureData,
          typedName: req.body.typedName,
          ipAddress,
          userAgent,
          geoLocation: req.body.geoLocation,
          verificationHash,
          isActive: true,
        })
        .returning();

      const [updatedAttestation] = await db
        .update(attestationRequests)
        .set({
          status: "signed",
          signatureId: signature.id,
          signedAt,
          signerComment: req.body.comment,
          updatedAt: new Date(),
        })
        .where(eq(attestationRequests.id, id))
        .returning();

      await logSignatureEvent(
        orgId,
        "attestation_signed",
        `Document signed: ${attestation.documentTitle}`,
        {
          attestationId: id,
          signatureId: signature.id,
          actorUserId: user.id,
          actorName:
            user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email,
          actorEmail: user.email,
          ipAddress,
          userAgent,
          metadata: {
            signatureType: req.body.signatureType,
            documentType: attestation.documentType,
            verificationHash,
          },
        },
      );

      res.json({
        attestation: updatedAttestation,
        signature,
      });
    } catch (error) {
      logger.error("Error signing attestation:", error);
      res.status(500).json({ error: "Failed to sign attestation" });
    }
  }),
);

router.post(
  "/api/attestations/:id/decline",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const [attestation] = await db
        .select()
        .from(attestationRequests)
        .where(and(eq(attestationRequests.id, id), eq(attestationRequests.orgId, orgId)));

      if (!attestation) {
        return res.status(404).json({ error: "Attestation not found" });
      }

      if (attestation.assignedToUserId !== user.id) {
        return res.status(403).json({ error: "You are not authorized to decline this document" });
      }

      if (attestation.status !== "pending") {
        return res
          .status(400)
          .json({ error: `Cannot decline attestation with status: ${attestation.status}` });
      }

      const [updatedAttestation] = await db
        .update(attestationRequests)
        .set({
          status: "declined",
          declineReason: req.body.reason,
          updatedAt: new Date(),
        })
        .where(eq(attestationRequests.id, id))
        .returning();

      await logSignatureEvent(
        orgId,
        "attestation_declined",
        `Document declined: ${attestation.documentTitle}`,
        {
          attestationId: id,
          actorUserId: user.id,
          actorEmail: user.email,
          ipAddress,
          userAgent,
          metadata: { reason: req.body.reason },
        },
      );

      res.json(updatedAttestation);
    } catch (error) {
      logger.error("Error declining attestation:", error);
      res.status(500).json({ error: "Failed to decline attestation" });
    }
  }),
);

router.post(
  "/api/attestations/:id/cancel",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const [attestation] = await db
        .select()
        .from(attestationRequests)
        .where(and(eq(attestationRequests.id, id), eq(attestationRequests.orgId, orgId)));

      if (!attestation) {
        return res.status(404).json({ error: "Attestation not found" });
      }

      if (
        attestation.requestedByUserId !== user.id &&
        user.role !== "admin" &&
        user.role !== "compliance_officer"
      ) {
        return res.status(403).json({ error: "You are not authorized to cancel this attestation" });
      }

      if (attestation.status === "signed") {
        return res.status(400).json({ error: "Cannot cancel a signed attestation" });
      }

      const [updatedAttestation] = await db
        .update(attestationRequests)
        .set({
          status: "cancelled",
          updatedAt: new Date(),
        })
        .where(eq(attestationRequests.id, id))
        .returning();

      await logSignatureEvent(
        orgId,
        "attestation_cancelled",
        `Attestation request cancelled: ${attestation.documentTitle}`,
        {
          attestationId: id,
          actorUserId: user.id,
          actorEmail: user.email,
          ipAddress,
          userAgent,
        },
      );

      res.json(updatedAttestation);
    } catch (error) {
      logger.error("Error cancelling attestation:", error);
      res.status(500).json({ error: "Failed to cancel attestation" });
    }
  }),
);

router.get(
  "/api/signatures/audit-log",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const attestationId = req.query.attestationId as string;
      const signatureId = req.query.signatureId as string;

      let query = db
        .select()
        .from(signatureAuditLog)
        .where(eq(signatureAuditLog.orgId, orgId))
        .orderBy(desc(signatureAuditLog.eventTimestamp))
        .$dynamic();

      if (attestationId) {
        query = query.where(eq(signatureAuditLog.attestationId, attestationId));
      }

      if (signatureId) {
        query = query.where(eq(signatureAuditLog.signatureId, signatureId));
      }

      const logs = await query.limit(200);
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching audit log:", error);
      res.status(500).json({ error: "Failed to fetch audit log" });
    }
  }),
);

router.get(
  "/api/signatures/verify/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      const userAgent = req.headers["user-agent"] || "";

      const [signature] = await db
        .select()
        .from(digitalSignatures)
        .where(and(eq(digitalSignatures.id, id), eq(digitalSignatures.orgId, orgId)));

      if (!signature) {
        return res.status(404).json({ error: "Signature not found" });
      }

      const computedHash = generateVerificationHash(
        signature.signatureData,
        signature.userId,
        signature.signedAt,
      );

      const isValid = computedHash === signature.verificationHash;

      await logSignatureEvent(
        orgId,
        "signature_verified",
        `Signature verification ${isValid ? "passed" : "failed"}`,
        {
          signatureId: id,
          actorUserId: user.id,
          actorEmail: user.email,
          ipAddress,
          userAgent,
          metadata: { isValid, computedHash },
        },
      );

      res.json({
        signatureId: id,
        isValid,
        signedAt: signature.signedAt,
        signedBy: signature.userId,
        signatureType: signature.signatureType,
        verificationHash: signature.verificationHash,
      });
    } catch (error) {
      logger.error("Error verifying signature:", error);
      res.status(500).json({ error: "Failed to verify signature" });
    }
  }),
);

router.get(
  "/api/attestations/stats",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const stats = await db
        .select({
          status: attestationRequests.status,
          count: sql<number>`count(*)::int`,
        })
        .from(attestationRequests)
        .where(eq(attestationRequests.orgId, orgId))
        .groupBy(attestationRequests.status);

      const statsMap: Record<string, number> = {
        pending: 0,
        signed: 0,
        declined: 0,
        expired: 0,
        cancelled: 0,
      };

      stats.forEach((s) => {
        statsMap[s.status] = s.count;
      });

      const overdue = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(attestationRequests)
        .where(
          and(
            eq(attestationRequests.orgId, orgId),
            eq(attestationRequests.status, "pending"),
            sql`${attestationRequests.dueDate} < NOW()`,
          ),
        );

      res.json({
        ...statsMap,
        total: Object.values(statsMap).reduce((a, b) => a + b, 0),
        overdue: overdue[0]?.count || 0,
      });
    } catch (error) {
      logger.error("Error fetching attestation stats:", error);
      res.status(500).json({ error: "Failed to fetch attestation stats" });
    }
  }),
);

export default router;
