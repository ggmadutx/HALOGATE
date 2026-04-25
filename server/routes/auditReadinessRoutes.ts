import { Router, Request, Response } from "express";
import { db } from "../db";
import {
  ismsRoleDescriptions,
  orgChartArtifacts,
  backgroundChecks,
  insertIsmsRoleDescriptionSchema,
  insertOrgChartArtifactSchema,
  insertBackgroundCheckSchema,
} from "@shared/schema-audit-readiness";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

export const ismsRoleDescriptionsRouter = Router();
export const orgChartArtifactsRouter = Router();
export const backgroundChecksRouter = Router();

ismsRoleDescriptionsRouter.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const results = await db
        .select()
        .from(ismsRoleDescriptions)
        .where(eq(ismsRoleDescriptions.orgProfileId, orgProfileId))
        .orderBy(desc(ismsRoleDescriptions.createdAt));

      return res.json(results);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to list ISMS role descriptions:", error);
      return res.status(500).json({ error: "Failed to retrieve ISMS role descriptions" });
    }
  }),
);

ismsRoleDescriptionsRouter.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [result] = await db
        .select()
        .from(ismsRoleDescriptions)
        .where(
          and(eq(ismsRoleDescriptions.id, id), eq(ismsRoleDescriptions.orgProfileId, orgProfileId)),
        );

      if (!result) return res.status(404).json({ error: "ISMS role description not found" });

      return res.json(result);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to get ISMS role description:", error);
      return res.status(500).json({ error: "Failed to retrieve ISMS role description" });
    }
  }),
);

ismsRoleDescriptionsRouter.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const parsed = insertIsmsRoleDescriptionSchema.safeParse({ ...req.body, orgProfileId });
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [created] = await db.insert(ismsRoleDescriptions).values(parsed.data).returning();

      return res.status(201).json(created);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to create ISMS role description:", error);
      return res.status(500).json({ error: "Failed to create ISMS role description" });
    }
  }),
);

ismsRoleDescriptionsRouter.put(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [existing] = await db
        .select()
        .from(ismsRoleDescriptions)
        .where(
          and(eq(ismsRoleDescriptions.id, id), eq(ismsRoleDescriptions.orgProfileId, orgProfileId)),
        );

      if (!existing) return res.status(404).json({ error: "ISMS role description not found" });

      const updateSchema = insertIsmsRoleDescriptionSchema.partial();
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [updated] = await db
        .update(ismsRoleDescriptions)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(
          and(eq(ismsRoleDescriptions.id, id), eq(ismsRoleDescriptions.orgProfileId, orgProfileId)),
        )
        .returning();

      return res.json(updated);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to update ISMS role description:", error);
      return res.status(500).json({ error: "Failed to update ISMS role description" });
    }
  }),
);

ismsRoleDescriptionsRouter.delete(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [existing] = await db
        .select()
        .from(ismsRoleDescriptions)
        .where(
          and(eq(ismsRoleDescriptions.id, id), eq(ismsRoleDescriptions.orgProfileId, orgProfileId)),
        );

      if (!existing) return res.status(404).json({ error: "ISMS role description not found" });

      await db
        .delete(ismsRoleDescriptions)
        .where(
          and(eq(ismsRoleDescriptions.id, id), eq(ismsRoleDescriptions.orgProfileId, orgProfileId)),
        );

      return res.json({ message: "ISMS role description deleted successfully" });
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to delete ISMS role description:", error);
      return res.status(500).json({ error: "Failed to delete ISMS role description" });
    }
  }),
);

orgChartArtifactsRouter.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const results = await db
        .select()
        .from(orgChartArtifacts)
        .where(eq(orgChartArtifacts.orgProfileId, orgProfileId))
        .orderBy(desc(orgChartArtifacts.createdAt));

      return res.json(results);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to list org chart artifacts:", error);
      return res.status(500).json({ error: "Failed to retrieve org chart artifacts" });
    }
  }),
);

orgChartArtifactsRouter.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [result] = await db
        .select()
        .from(orgChartArtifacts)
        .where(and(eq(orgChartArtifacts.id, id), eq(orgChartArtifacts.orgProfileId, orgProfileId)));

      if (!result) return res.status(404).json({ error: "Org chart artifact not found" });

      return res.json(result);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to get org chart artifact:", error);
      return res.status(500).json({ error: "Failed to retrieve org chart artifact" });
    }
  }),
);

orgChartArtifactsRouter.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const parsed = insertOrgChartArtifactSchema.safeParse({ ...req.body, orgProfileId });
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [created] = await db.insert(orgChartArtifacts).values(parsed.data).returning();

      return res.status(201).json(created);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to create org chart artifact:", error);
      return res.status(500).json({ error: "Failed to create org chart artifact" });
    }
  }),
);

orgChartArtifactsRouter.put(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [existing] = await db
        .select()
        .from(orgChartArtifacts)
        .where(and(eq(orgChartArtifacts.id, id), eq(orgChartArtifacts.orgProfileId, orgProfileId)));

      if (!existing) return res.status(404).json({ error: "Org chart artifact not found" });

      const updateSchema = insertOrgChartArtifactSchema.partial();
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [updated] = await db
        .update(orgChartArtifacts)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(and(eq(orgChartArtifacts.id, id), eq(orgChartArtifacts.orgProfileId, orgProfileId)))
        .returning();

      return res.json(updated);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to update org chart artifact:", error);
      return res.status(500).json({ error: "Failed to update org chart artifact" });
    }
  }),
);

backgroundChecksRouter.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const results = await db
        .select()
        .from(backgroundChecks)
        .where(eq(backgroundChecks.orgProfileId, orgProfileId))
        .orderBy(desc(backgroundChecks.createdAt));

      return res.json(results);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to list background checks:", error);
      return res.status(500).json({ error: "Failed to retrieve background checks" });
    }
  }),
);

backgroundChecksRouter.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [result] = await db
        .select()
        .from(backgroundChecks)
        .where(and(eq(backgroundChecks.id, id), eq(backgroundChecks.orgProfileId, orgProfileId)));

      if (!result) return res.status(404).json({ error: "Background check not found" });

      return res.json(result);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to get background check:", error);
      return res.status(500).json({ error: "Failed to retrieve background check" });
    }
  }),
);

backgroundChecksRouter.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const parsed = insertBackgroundCheckSchema.safeParse({ ...req.body, orgProfileId });
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [created] = await db.insert(backgroundChecks).values(parsed.data).returning();

      return res.status(201).json(created);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to create background check:", error);
      return res.status(500).json({ error: "Failed to create background check" });
    }
  }),
);

backgroundChecksRouter.put(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return res.status(400).json({ error: "Organization profile ID required" });

      const { id } = req.params;
      const [existing] = await db
        .select()
        .from(backgroundChecks)
        .where(and(eq(backgroundChecks.id, id), eq(backgroundChecks.orgProfileId, orgProfileId)));

      if (!existing) return res.status(404).json({ error: "Background check not found" });

      const updateSchema = insertBackgroundCheckSchema.partial();
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            error: `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          });
      }

      const [updated] = await db
        .update(backgroundChecks)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(and(eq(backgroundChecks.id, id), eq(backgroundChecks.orgProfileId, orgProfileId)))
        .returning();

      return res.json(updated);
    } catch (error: any) {
      logger.error("[AuditReadiness] Failed to update background check:", error);
      return res.status(500).json({ error: "Failed to update background check" });
    }
  }),
);
