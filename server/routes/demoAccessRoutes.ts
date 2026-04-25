import { Router } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import * as demoAccessService from "../services/demoAccessService";
import { getDemoScenarioMetadata } from "../services/demoAccessService";
import { db } from "../db";
import { demoAccessLinks } from "@shared/schema";
import { and, eq, isNull, gt } from "drizzle-orm";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

router.post(
  "/enter/:token",
  asyncHandler(async (req, res) => {
    try {
      const { token } = req.params;
      const link = await demoAccessService.validateDemoToken(token);

      if (!link) {
        return res.status(404).json({ error: "Invalid or expired demo link" });
      }

      const demoUser = {
        claims: { sub: `demo-${link.id}` },
        role: "viewer",
        orgProfileId: link.demoOrgProfileId,
        isDemo: true,
        demoLinkId: link.id,
        demoLabel: link.label,
        demoScenario: link.scenario || null,
        demoScenarioMeta: getDemoScenarioMetadata(link.scenario),
        expires_at: Math.floor(new Date(link.expiresAt).getTime() / 1000),
      };

      req.login(demoUser, (err) => {
        if (err) {
          logger.error("Demo login error:", err);
          return res.status(500).json({ error: "Failed to create demo session" });
        }
        res.json({
          success: true,
          label: link.label,
          prospectName: link.prospectName,
          redirectTo: "/mission-control",
        });
      });
    } catch (error: any) {
      logger.error("Demo access error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/validate/:token",
  asyncHandler(async (req, res) => {
    try {
      const { token } = req.params;
      const links = await db
        .select()
        .from(demoAccessLinks)
        .where(
          and(
            eq(demoAccessLinks.token, token),
            eq(demoAccessLinks.isActive, true),
            isNull(demoAccessLinks.revokedAt),
            gt(demoAccessLinks.expiresAt, new Date()),
          ),
        )
        .limit(1);

      if (!links.length) {
        return res.json({ valid: false });
      }

      res.json({
        valid: true,
        label: links[0].label,
        prospectName: links[0].prospectName,
        scenario: links[0].scenario || null,
        scenarioMeta: getDemoScenarioMetadata(links[0].scenario),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }),
);

router.use("/admin", isAuthenticated);

router.post(
  "/admin/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["admin", "halogate_admin"].includes(user?.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { label, prospectName, prospectEmail, expirationDays, scenario } = req.body;

      if (!label || !prospectName) {
        return res.status(400).json({ error: "label and prospectName are required" });
      }

      const result = await demoAccessService.createDemoLink({
        label,
        prospectName,
        prospectEmail,
        createdByUserId: user.claims.sub,
        orgProfileId: user.orgProfileId,
        expirationDays: expirationDays ? parseInt(expirationDays) : undefined,
        scenario,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error("Create demo link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/admin/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["admin", "halogate_admin"].includes(user?.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const links = await demoAccessService.listDemoLinks();
      res.json(links);
    } catch (error: any) {
      logger.error("List demo links error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.delete(
  "/admin/links/:id",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["admin", "halogate_admin"].includes(user?.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }

      await demoAccessService.revokeDemoLink(req.params.id);
      res.json({ success: true, message: "Demo link revoked" });
    } catch (error: any) {
      logger.error("Revoke demo link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/admin/links/:id/stats",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["admin", "halogate_admin"].includes(user?.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const stats = await demoAccessService.getDemoLinkStats(req.params.id);
      res.json(stats);
    } catch (error: any) {
      logger.error("Demo link stats error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.use("/partner", isAuthenticated);

router.post(
  "/partner/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["partner"].includes(user?.role)) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const { label, prospectName, prospectEmail, expirationDays, scenario } = req.body;

      if (!label || !prospectName) {
        return res.status(400).json({ error: "label and prospectName are required" });
      }

      const result = await demoAccessService.createDemoLink({
        label,
        prospectName,
        prospectEmail,
        createdByUserId: user.claims.sub,
        orgProfileId: user.orgProfileId,
        expirationDays: expirationDays ? parseInt(expirationDays) : undefined,
        scenario,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error("Create demo link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/partner/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["partner"].includes(user?.role)) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const links = await demoAccessService.listDemoLinks(user.claims.sub);
      res.json(links);
    } catch (error: any) {
      logger.error("List demo links error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.delete(
  "/partner/links/:id",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["partner"].includes(user?.role)) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const link = await db
        .select()
        .from(demoAccessLinks)
        .where(eq(demoAccessLinks.id, req.params.id))
        .limit(1);

      if (!link.length) {
        return res.status(404).json({ error: "Demo link not found" });
      }

      if (link[0].createdByUserId !== user.claims.sub) {
        return res.status(403).json({ error: "You can only revoke demo links you created" });
      }

      await demoAccessService.revokeDemoLink(req.params.id);
      res.json({ success: true, message: "Demo link revoked" });
    } catch (error: any) {
      logger.error("Revoke demo link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/partner/links/:id/stats",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      if (!["partner"].includes(user?.role)) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const link = await db
        .select()
        .from(demoAccessLinks)
        .where(eq(demoAccessLinks.id, req.params.id))
        .limit(1);

      if (!link.length) {
        return res.status(404).json({ error: "Demo link not found" });
      }

      if (link[0].createdByUserId !== user.claims.sub) {
        return res
          .status(403)
          .json({ error: "You can only view stats for demo links you created" });
      }

      const stats = await demoAccessService.getDemoLinkStats(req.params.id);
      res.json(stats);
    } catch (error: any) {
      logger.error("Demo link stats error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.use("/share", isAuthenticated);

router.post(
  "/share/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      const { colleagueName, colleagueEmail, scenario } = req.body;

      if (!colleagueName) {
        return res.status(400).json({ error: "colleagueName is required" });
      }

      const userName = user.name || user.username || "User";
      const label = `Shared by ${userName}`;

      const result = await demoAccessService.createDemoLink({
        label,
        prospectName: colleagueName,
        prospectEmail: colleagueEmail || undefined,
        createdByUserId: user.claims.sub,
        orgProfileId: user.orgProfileId || undefined,
        expirationDays: 14,
        scenario: scenario || undefined,
      });

      const productionHost = process.env.PRODUCTION_DOMAIN || "www.halogate.io";
      const fullUrl = `https://${productionHost}${result.url}`;

      res.status(201).json({
        ...result,
        fullUrl,
      });
    } catch (error: any) {
      logger.error("Create share link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.get(
  "/share/links",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      const links = await demoAccessService.listDemoLinks(user.claims.sub);
      res.json(links);
    } catch (error: any) {
      logger.error("List share links error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

router.delete(
  "/share/links/:id",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;

      const link = await db
        .select()
        .from(demoAccessLinks)
        .where(eq(demoAccessLinks.id, req.params.id))
        .limit(1);

      if (!link.length) {
        return res.status(404).json({ error: "Share link not found" });
      }

      if (link[0].createdByUserId !== user.claims.sub) {
        return res.status(403).json({ error: "You can only revoke links you created" });
      }

      await demoAccessService.revokeDemoLink(req.params.id);
      res.json({ success: true, message: "Share link revoked" });
    } catch (error: any) {
      logger.error("Revoke share link error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

export default router;
