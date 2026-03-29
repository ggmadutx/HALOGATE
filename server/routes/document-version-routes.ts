/**
 * Document Version Control API Routes
 *
 * REST API endpoints for legal document versioning and acceptance tracking
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import {
  documentVersions,
  documentAcceptances,
  documentChangeLogs,
  InsertDocumentVersion,
  InsertDocumentAcceptance,
  InsertDocumentChangeLog
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import crypto from "crypto";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

/**
 * Calculate SHA-256 checksum for content
 */
function calculateChecksum(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * GET /api/document-versions/:documentId
 * Get all versions of a document
 */
router.get("/document-versions/:documentId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;

    const versions = await db
      .select()
      .from(documentVersions)
      .where(eq(documentVersions.documentId, documentId))
      .orderBy(desc(documentVersions.createdDate));

    res.json({
      documentId,
      totalVersions: versions.length,
      versions
    });
  } catch (error) {
    logger.error("Error fetching document versions:", error);
    res.status(500).json({ error: "Failed to fetch document versions" });
  }
}));

/**
 * GET /api/document-versions/:documentId/latest
 * Get the latest published version of a document
 */
router.get("/document-versions/:documentId/latest", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;

    const [latestVersion] = await db
      .select()
      .from(documentVersions)
      .where(
        and(
          eq(documentVersions.documentId, documentId),
          eq(documentVersions.status, "published")
        )
      )
      .orderBy(desc(documentVersions.effectiveDate))
      .limit(1);

    if (!latestVersion) {
      return res.status(404).json({ error: "No published version found" });
    }

    res.json(latestVersion);
  } catch (error) {
    logger.error("Error fetching latest version:", error);
    res.status(500).json({ error: "Failed to fetch latest version" });
  }
}));

/**
 * POST /api/document-versions
 * Create a new document version
 */
router.post("/document-versions", asyncHandler(async (req: Request, res: Response) => {
  try {
    const versionData: InsertDocumentVersion = req.body;

    // Calculate checksum if not provided
    if (!versionData.checksum) {
      versionData.checksum = calculateChecksum(versionData.content);
    }

    const [newVersion] = await db
      .insert(documentVersions)
      .values(versionData)
      .returning();

    res.status(201).json({
      message: "Document version created successfully",
      version: newVersion
    });
  } catch (error) {
    logger.error("Error creating document version:", error);
    res.status(500).json({ error: "Failed to create document version" });
  }
}));

/**
 * PATCH /api/document-versions/:id/publish
 * Publish a draft version (changes status to published)
 */
router.patch("/document-versions/:id/publish", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [updatedVersion] = await db
      .update(documentVersions)
      .set({
        status: "published",
        effectiveDate: new Date(),
        updatedAt: new Date()
      })
      .where(eq(documentVersions.id, parseInt(id)))
      .returning();

    if (!updatedVersion) {
      return res.status(404).json({ error: "Version not found" });
    }

    res.json({
      message: "Document version published successfully",
      version: updatedVersion
    });
  } catch (error) {
    logger.error("Error publishing document version:", error);
    res.status(500).json({ error: "Failed to publish document version" });
  }
}));

/**
 * POST /api/document-acceptances
 * Record user acceptance of a document
 */
router.post("/document-acceptances", asyncHandler(async (req: Request, res: Response) => {
  try {
    const acceptanceData: InsertDocumentAcceptance = req.body;

    // Get IP address from request
    if (!acceptanceData.ipAddress) {
      acceptanceData.ipAddress = req.ip || req.socket.remoteAddress || "unknown";
    }

    // Get user agent from request
    if (!acceptanceData.userAgent) {
      acceptanceData.userAgent = req.get("user-agent") || "unknown";
    }

    const [acceptance] = await db
      .insert(documentAcceptances)
      .values(acceptanceData)
      .returning();

    res.status(201).json({
      message: "Document acceptance recorded successfully",
      acceptance
    });
  } catch (error) {
    logger.error("Error recording document acceptance:", error);
    res.status(500).json({ error: "Failed to record document acceptance" });
  }
}));

/**
 * GET /api/document-acceptances/user/:userId
 * Get all acceptances for a specific user
 */
router.get("/document-acceptances/user/:userId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const acceptances = await db
      .select()
      .from(documentAcceptances)
      .where(eq(documentAcceptances.userId, userId))
      .orderBy(desc(documentAcceptances.acceptanceDate));

    res.json({
      userId,
      totalAcceptances: acceptances.length,
      acceptances
    });
  } catch (error) {
    logger.error("Error fetching user acceptances:", error);
    res.status(500).json({ error: "Failed to fetch user acceptances" });
  }
}));

/**
 * GET /api/document-acceptances/check/:userId/:documentId
 * Check if user has accepted the latest version of a document
 */
router.get("/document-acceptances/check/:userId/:documentId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { userId, documentId } = req.params;

    // Get latest published version
    const [latestVersion] = await db
      .select()
      .from(documentVersions)
      .where(
        and(
          eq(documentVersions.documentId, documentId),
          eq(documentVersions.status, "published")
        )
      )
      .orderBy(desc(documentVersions.effectiveDate))
      .limit(1);

    if (!latestVersion) {
      return res.json({
        requiresAcceptance: false,
        reason: "No published version exists"
      });
    }

    // Check if user has accepted this version
    const [acceptance] = await db
      .select()
      .from(documentAcceptances)
      .where(
        and(
          eq(documentAcceptances.userId, userId),
          eq(documentAcceptances.documentId, documentId),
          eq(documentAcceptances.version, latestVersion.version)
        )
      )
      .limit(1);

    res.json({
      requiresAcceptance: !acceptance,
      latestVersion: latestVersion.version,
      hasAccepted: !!acceptance,
      acceptanceDate: acceptance?.acceptanceDate || null,
      requiresReacceptance: latestVersion.requiresReacceptance
    });
  } catch (error) {
    logger.error("Error checking document acceptance:", error);
    res.status(500).json({ error: "Failed to check document acceptance" });
  }
}));

/**
 * POST /api/document-change-logs
 * Create a change log entry
 */
router.post("/document-change-logs", asyncHandler(async (req: Request, res: Response) => {
  try {
    const changeLogData: InsertDocumentChangeLog = req.body;

    const [changeLog] = await db
      .insert(documentChangeLogs)
      .values(changeLogData)
      .returning();

    res.status(201).json({
      message: "Change log created successfully",
      changeLog
    });
  } catch (error) {
    logger.error("Error creating change log:", error);
    res.status(500).json({ error: "Failed to create change log" });
  }
}));

/**
 * GET /api/document-change-logs/:documentId
 * Get change history for a document
 */
router.get("/document-change-logs/:documentId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;

    const changeLogs = await db
      .select()
      .from(documentChangeLogs)
      .where(eq(documentChangeLogs.documentId, documentId))
      .orderBy(desc(documentChangeLogs.changeDate));

    res.json({
      documentId,
      totalChanges: changeLogs.length,
      changes: changeLogs
    });
  } catch (error) {
    logger.error("Error fetching change logs:", error);
    res.status(500).json({ error: "Failed to fetch change logs" });
  }
}));

/**
 * GET /api/document-acceptance-certificate/:acceptanceId
 * Generate acceptance certificate for audit purposes
 */
router.get("/document-acceptance-certificate/:acceptanceId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const { acceptanceId } = req.params;

    const [acceptance] = await db
      .select()
      .from(documentAcceptances)
      .where(eq(documentAcceptances.id, parseInt(acceptanceId)))
      .limit(1);

    if (!acceptance) {
      return res.status(404).json({ error: "Acceptance record not found" });
    }

    const certificate = {
      certificateId: `CERT-${acceptance.id}-${Date.now()}`,
      acceptance,
      generatedAt: new Date().toISOString(),
      certificationStatement: `This certifies that user ${acceptance.userId} accepted ${acceptance.documentName} version ${acceptance.version} on ${acceptance.acceptanceDate.toISOString()} via ${acceptance.acceptanceMethod} method.`,
      integrity: {
        checksum: calculateChecksum(JSON.stringify(acceptance)),
        verified: acceptance.verified
      }
    };

    res.json(certificate);
  } catch (error) {
    logger.error("Error generating acceptance certificate:", error);
    res.status(500).json({ error: "Failed to generate acceptance certificate" });
  }
}));

export default router;
