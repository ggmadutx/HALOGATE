import { Router } from "express";
import { db, withTenantRLS } from "../db";
import {
  incidentTemplates,
  documentVersions,
  reserveMonitors,
  reserveAttestations,
  merkleTrees,
  merkleProofs,
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";
import { reserveMonitoringService } from "../services/reserveMonitoringService";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { merkleTreeService } from "../services/merkleTreeService";
import { zkAttestationService } from "../services/zkAttestationService";

const router = Router();

/**
 * Sovereign Tier: Incident Response Playbooks
 * GET /api/sovereign/incident-templates
 */
router.get("/incident-templates", isAuthenticated, async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  try {
    const templates = await withTenantRLS(orgProfileId, async (tx) => {
      return await tx
        .select()
        .from(incidentTemplates)
        .where(eq(incidentTemplates.orgProfileId, orgProfileId))
        .orderBy(desc(incidentTemplates.createdAt));
    });

    res.json(templates);
  } catch (error) {
    logger.error(`[Sovereign] Error fetching templates: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to fetch Sovereign incident templates" });
  }
});

/**
 * Sovereign Tier: Incident Response Playbooks
 * POST /api/sovereign/incident-templates
 */
router.post(
  "/incident-templates",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  async (req, res) => {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Organization context required" });
    }

    const { name, description, classification, defaultSeverity, steps } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const newTemplate = await withTenantRLS(orgProfileId, async (tx) => {
        const [inserted] = await tx
          .insert(incidentTemplates)
          .values({
            orgProfileId,
            name,
            description,
            classification,
            defaultSeverity,
            steps: steps ? JSON.stringify(steps) : null,
          })
          .returning();
        return inserted;
      });

      logger.info(`[Sovereign] Created new incident playbook for ${orgProfileId}: ${name}`);
      res.status(201).json(newTemplate);
    } catch (error) {
      logger.error(`[Sovereign] Error creating template: ${(error as Error).message}`);
      res.status(500).json({ error: "Failed to create Sovereign incident template" });
    }
  },
);

/**
 * Sovereign Tier: Security Fortress (Lockdown)
 * PATCH /api/sovereign/security/lockdown
 */
router.patch(
  "/security/lockdown",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  async (req, res) => {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Organization context required" });
    }

    const { enabled, reason } = req.body;

    try {
      // Audit log the internal lockdown request
      await db.insert(documentVersions).values({
        orgProfileId,
        documentType: "security_policy",
        documentId: `lockdown-${Date.now()}`,
        documentName: "Emergency Security Lockdown",
        version: "1.0.0-LOCKDOWN",
        changes: `Lockdown ${enabled ? "ENABLED" : "DISABLED"}: ${reason}`,
        status: "published",
      });

      logger.warn(
        `[Sovereign] SECURITY LOCKDOWN ${enabled ? "ACTIVE" : "INACTIVE"} for ${orgProfileId}. Reason: ${reason}`,
      );

      // In a real implementation, this would trigger RLS session variables or a global killswitch.
      // For now, we record the intent and audit trail.
      res.json({
        success: true,
        lockdownActive: enabled,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error(`[Sovereign] Lockdown error: ${(error as Error).message}`);
      res.status(500).json({ error: "Security lockdown operation failed" });
    }
  },
);

/**
 * Sovereign Tier: Proof of Reserve Monitors
 * GET /api/sovereign/reserves/monitors
 */
router.get("/reserves/monitors", isAuthenticated, async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

  try {
    // Ensure at least one monitor exists for demo/burn-in
    await reserveMonitoringService.ensureMonitor(orgProfileId);

    const monitors = await withTenantRLS(orgProfileId, async (tx) => {
      return await tx
        .select()
        .from(reserveMonitors)
        .where(eq(reserveMonitors.orgProfileId, orgProfileId));
    });

    res.json(monitors);
  } catch (error) {
    logger.error(`[Sovereign] Error fetching monitors: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to fetch reserve monitors" });
  }
});

/**
 * Sovereign Tier: Sync Reserves
 * POST /api/sovereign/reserves/sync
 */
router.post(
  "/reserves/sync",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  burnInTelemetryService.sovereignLockMiddleware("Reserve Sync"),
  async (req, res) => {
    const orgProfileId = getSecureOrgProfileId(req);
    const { monitorId } = req.body;

    if (!orgProfileId || !monitorId)
      return res.status(400).json({ error: "Missing required fields" });

    try {
      const updated = await reserveMonitoringService.syncReserves(monitorId);
      res.json(updated);
    } catch (error) {
      logger.error(`[Sovereign] Sync error: ${(error as Error).message}`);
      res.status(500).json({ error: "Failed to sync reserves" });
    }
  },
);

/**
 * Sovereign Tier: Perform Attestation (Merkle Tree Generation)
 * POST /api/sovereign/reserves/attest
 */
router.post(
  "/reserves/attest",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  burnInTelemetryService.sovereignLockMiddleware("Solvency Attestation"),
  async (req, res) => {
    const orgProfileId = getSecureOrgProfileId(req);
    const { monitorId } = req.body;

    if (!orgProfileId || !monitorId)
      return res.status(400).json({ error: "Missing required fields" });

    try {
      const attestation = await reserveMonitoringService.performAttestation(
        orgProfileId,
        monitorId,
      );
      res.json(attestation);
    } catch (error) {
      logger.error(`[Sovereign] Attestation error: ${(error as Error).message}`);
      res.status(500).json({ error: "Failed to perform solvency attestation" });
    }
  },
);

/**
 * Sovereign Tier: Get Latest Attestation
 * GET /api/sovereign/reserves/latest
 */
router.get("/reserves/latest", isAuthenticated, async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  const { monitorId } = req.query;

  if (!orgProfileId || !monitorId)
    return res.status(400).json({ error: "Missing required fields" });

  try {
    const attestation = await reserveMonitoringService.getLatestAttestation(monitorId as string);
    res.json(attestation || { message: "No attestations found" });
  } catch (error) {
    logger.error(`[Sovereign] Fetch attestation error: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to fetch latest attestation" });
  }
});

/**
 * Sovereign Tier: Verify Individual Account Inclusion
 * GET /api/sovereign/reserves/verify-account/:accountId
 */
router.get("/reserves/verify-account/:accountId", isAuthenticated, async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  const { accountId } = req.params;
  const { treeId } = req.query;

  if (!orgProfileId || !accountId)
    return res.status(400).json({ error: "Missing required fields" });

  try {
    let targetTreeId = treeId as string;

    // If no treeId provided, find the latest liability tree
    if (!targetTreeId) {
      const [latestTree] = await db
        .select()
        .from(merkleTrees)
        .where(
          and(eq(merkleTrees.orgProfileId, orgProfileId), eq(merkleTrees.treeType, "liability")),
        )
        .orderBy(desc(merkleTrees.createdAt))
        .limit(1);

      if (!latestTree)
        return res.status(404).json({ error: "No liability trees found for verification" });
      targetTreeId = latestTree.id;
    }

    const proof = await merkleTreeService.getProofForAccount(targetTreeId, accountId);
    if (!proof)
      return res
        .status(404)
        .json({ error: "Proof not found for this account in the selected tree" });

    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, targetTreeId));

    // Perform real-time verification server-side as well
    const verified = merkleTreeService.verifyProof(
      proof.leafHash,
      proof.proofPath as any,
      tree.rootHash,
    );

    res.json({
      accountId,
      treeId: targetTreeId,
      rootHash: tree.rootHash,
      leafHash: proof.leafHash,
      proofPath: proof.proofPath,
      balanceSnapshot: proof.balanceSnapshot,
      verified,
      timestamp: tree.createdAt,
    });
  } catch (error) {
    logger.error(`[Sovereign] Verification error: ${(error as Error).message}`);
    res.status(500).json({ error: "Verification process failed" });
  }
});

export default router;
