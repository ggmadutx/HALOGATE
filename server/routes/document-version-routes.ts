import { Router } from "express";
import { db } from "../db";
import { documentVersions } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";

const router = Router();

/**
 * GET /api/document-versions
 * List all document versions for the current tenant.
 * Satisfies [MR-010] for change management traceability.
 */
router.get("/", async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  try {
    const versions = await db
      .select()
      .from(documentVersions)
      .where(eq(documentVersions.orgProfileId, orgProfileId))
      .orderBy(desc(documentVersions.createdAt));

    res.json(versions);
  } catch (error) {
    logger.error(`Error fetching document versions: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to fetch document versions" });
  }
});

/**
 * POST /api/document-versions
 * Create a new document version entry (audit log for change management).
 */
router.post("/", async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  const { documentType, title, version, changeLog, metadata } = req.body;

  if (!documentType || !title || !version) {
    return res.status(400).json({ error: "Missing required fields: documentType, title, version" });
  }

  try {
    const [newVersion] = await db
      .insert(documentVersions)
      .values({
        orgProfileId,
        documentType,
        title,
        version,
        changeLog,
        metadata,
        status: "approved",
      })
      .returning();

    logger.info(`Recorded new document version for ${orgProfileId}: ${title} v${version}`);
    res.status(201).json(newVersion);
  } catch (error) {
    logger.error(`Error recording document version: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to record document version" });
  }
});

export default router;
