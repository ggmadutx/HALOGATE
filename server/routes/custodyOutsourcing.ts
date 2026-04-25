import type { Express, Request, Response } from "express";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { db } from "../db";
import { storage } from "../storage";
import {
  custodyArrangements,
  insertCustodyArrangementSchema,
  outsourcingRegister,
  insertOutsourcingRegisterSchema,
  concentrationRiskAssessments,
  insertConcentrationRiskAssessmentSchema,
  responsibilityMatrices,
  insertResponsibilityMatrixSchema,
  responsibilityMatrixEntries,
  insertResponsibilityMatrixEntrySchema,
  contractTemplates,
  insertContractTemplateSchema,
} from "@shared/schema-custody";
import { asyncHandler } from "../asyncHandler";

async function logAuditEvent(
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
      const dbUser = await storage.getUser(userId);
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
      orgProfileId: orgProfileId ? parseInt(orgProfileId, 10) : null,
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

export function registerCustodyOutsourcingRoutes(app: Express): void {
  logger.info("[Routes] Registering custody & outsourcing routes");

  // GET /api/admin/custody-overview - Admin view of all custody data across tenants
  app.get(
    "/api/admin/custody-overview",
    isAuthenticated,
    requireRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const arrangements = await db
          .select({
            id: custodyArrangements.id,
            orgProfileId: custodyArrangements.orgProfileId,
            assetName: custodyArrangements.assetName,
            custodyModel: custodyArrangements.custodyModel,
            vendorName: custodyArrangements.vendorName,
            criticality: custodyArrangements.criticality,
            status: custodyArrangements.status,
            createdAt: custodyArrangements.createdAt,
          })
          .from(custodyArrangements)
          .orderBy(desc(custodyArrangements.createdAt))
          .limit(100);

        const outsourcing = await db
          .select({
            id: outsourcingRegister.id,
            orgProfileId: outsourcingRegister.orgProfileId,
            functionName: outsourcingRegister.functionName,
            vendorName: outsourcingRegister.vendorName,
            criticality: outsourcingRegister.criticality,
            status: outsourcingRegister.status,
            createdAt: outsourcingRegister.createdAt,
          })
          .from(outsourcingRegister)
          .orderBy(desc(outsourcingRegister.createdAt))
          .limit(100);

        const concentrationRisks = await db
          .select({
            id: concentrationRiskAssessments.id,
            orgProfileId: concentrationRiskAssessments.orgProfileId,
            assessmentName: concentrationRiskAssessments.assessmentName,
            overallRiskLevel: concentrationRiskAssessments.overallRiskLevel,
            overallRiskScore: concentrationRiskAssessments.overallRiskScore,
            createdAt: concentrationRiskAssessments.createdAt,
          })
          .from(concentrationRiskAssessments)
          .orderBy(desc(concentrationRiskAssessments.createdAt))
          .limit(100);

        res.json({
          arrangements,
          outsourcing,
          concentrationRisks,
          summary: {
            totalArrangements: arrangements.length,
            totalOutsourcing: outsourcing.length,
            totalConcentrationRisks: concentrationRisks.length,
            highRiskArrangements: arrangements.filter(
              (a) => a.criticality === "critical" || a.criticality === "high",
            ).length,
            criticalOutsourcing: outsourcing.filter((o) => o.criticality === "critical").length,
          },
        });
      } catch (error) {
        logger.error("Error fetching admin custody overview:", error);
        res.status(500).json({ error: "Failed to fetch custody overview" });
      }
    }),
  );

  // GET /api/custody-arrangements - List all custody arrangements for org
  app.get("/api/custody-arrangements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }
      const results = await db
        .select()
        .from(custodyArrangements)
        .where(eq(custodyArrangements.orgProfileId, orgProfileId))
        .orderBy(desc(custodyArrangements.createdAt));
      res.json(results);
    } catch (error) {
      logger.error("Error fetching custody arrangements:", error);
      res.status(500).json({ error: "Failed to fetch custody arrangements" });
    }
  });

  // GET /api/custody-arrangements/:id - Get single custody arrangement
  app.get("/api/custody-arrangements/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }
      const { id } = req.params;
      const [result] = await db
        .select()
        .from(custodyArrangements)
        .where(
          and(eq(custodyArrangements.id, id), eq(custodyArrangements.orgProfileId, orgProfileId)),
        );
      if (!result) {
        return res.status(404).json({ error: "Custody arrangement not found" });
      }
      res.json(result);
    } catch (error) {
      logger.error("Error fetching custody arrangement:", error);
      res.status(500).json({ error: "Failed to fetch custody arrangement" });
    }
  });

  // POST /api/custody-arrangements - Create new custody arrangement
  app.post(
    "/api/custody-arrangements",
    isAuthenticated,
    validateBody(insertCustodyArrangementSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const [result] = await db
          .insert(custodyArrangements)
          .values({ ...req.body, orgProfileId })
          .returning();
        await logAuditEvent(req, "CREATE", "custody_arrangement", result.id, result.assetName);
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating custody arrangement:", error);
        res.status(500).json({ error: "Failed to create custody arrangement" });
      }
    }),
  );

  // PATCH /api/custody-arrangements/:id - Update custody arrangement
  app.patch(
    "/api/custody-arrangements/:id",
    isAuthenticated,
    validateBody(insertCustodyArrangementSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(custodyArrangements)
          .where(
            and(eq(custodyArrangements.id, id), eq(custodyArrangements.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Custody arrangement not found" });
        }
        const [result] = await db
          .update(custodyArrangements)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(custodyArrangements.id, id), eq(custodyArrangements.orgProfileId, orgProfileId)),
          )
          .returning();
        await logAuditEvent(req, "UPDATE", "custody_arrangement", result.id, result.assetName);
        res.json(result);
      } catch (error) {
        logger.error("Error updating custody arrangement:", error);
        res.status(500).json({ error: "Failed to update custody arrangement" });
      }
    }),
  );

  // DELETE /api/custody-arrangements/:id - Delete custody arrangement
  app.delete(
    "/api/custody-arrangements/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(custodyArrangements)
          .where(
            and(eq(custodyArrangements.id, id), eq(custodyArrangements.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Custody arrangement not found" });
        }
        await db
          .delete(custodyArrangements)
          .where(
            and(eq(custodyArrangements.id, id), eq(custodyArrangements.orgProfileId, orgProfileId)),
          );
        await logAuditEvent(req, "DELETE", "custody_arrangement", id, existing.assetName);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting custody arrangement:", error);
        res.status(500).json({ error: "Failed to delete custody arrangement" });
      }
    },
  );

  // GET /api/outsourcing-register - List all outsourcing register entries for org
  app.get("/api/outsourcing-register", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }
      const results = await db
        .select()
        .from(outsourcingRegister)
        .where(eq(outsourcingRegister.orgProfileId, orgProfileId))
        .orderBy(desc(outsourcingRegister.createdAt));
      res.json(results);
    } catch (error) {
      logger.error("Error fetching outsourcing register:", error);
      res.status(500).json({ error: "Failed to fetch outsourcing register" });
    }
  });

  // GET /api/outsourcing-register/:id - Get single outsourcing register entry
  app.get("/api/outsourcing-register/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }
      const { id } = req.params;
      const [result] = await db
        .select()
        .from(outsourcingRegister)
        .where(
          and(eq(outsourcingRegister.id, id), eq(outsourcingRegister.orgProfileId, orgProfileId)),
        );
      if (!result) {
        return res.status(404).json({ error: "Outsourcing register entry not found" });
      }
      res.json(result);
    } catch (error) {
      logger.error("Error fetching outsourcing register entry:", error);
      res.status(500).json({ error: "Failed to fetch outsourcing register entry" });
    }
  });

  // POST /api/outsourcing-register - Create new outsourcing register entry
  app.post(
    "/api/outsourcing-register",
    isAuthenticated,
    validateBody(insertOutsourcingRegisterSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const [result] = await db
          .insert(outsourcingRegister)
          .values({ ...req.body, orgProfileId })
          .returning();
        await logAuditEvent(req, "CREATE", "outsourcing_register", result.id, result.functionName);
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating outsourcing register entry:", error);
        res.status(500).json({ error: "Failed to create outsourcing register entry" });
      }
    }),
  );

  // PATCH /api/outsourcing-register/:id - Update outsourcing register entry
  app.patch(
    "/api/outsourcing-register/:id",
    isAuthenticated,
    validateBody(insertOutsourcingRegisterSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(outsourcingRegister)
          .where(
            and(eq(outsourcingRegister.id, id), eq(outsourcingRegister.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Outsourcing register entry not found" });
        }
        const [result] = await db
          .update(outsourcingRegister)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(outsourcingRegister.id, id), eq(outsourcingRegister.orgProfileId, orgProfileId)),
          )
          .returning();
        await logAuditEvent(req, "UPDATE", "outsourcing_register", result.id, result.functionName);
        res.json(result);
      } catch (error) {
        logger.error("Error updating outsourcing register entry:", error);
        res.status(500).json({ error: "Failed to update outsourcing register entry" });
      }
    }),
  );

  // DELETE /api/outsourcing-register/:id - Delete outsourcing register entry
  app.delete(
    "/api/outsourcing-register/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(outsourcingRegister)
          .where(
            and(eq(outsourcingRegister.id, id), eq(outsourcingRegister.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Outsourcing register entry not found" });
        }
        await db
          .delete(outsourcingRegister)
          .where(
            and(eq(outsourcingRegister.id, id), eq(outsourcingRegister.orgProfileId, orgProfileId)),
          );
        await logAuditEvent(req, "DELETE", "outsourcing_register", id, existing.functionName);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting outsourcing register entry:", error);
        res.status(500).json({ error: "Failed to delete outsourcing register entry" });
      }
    },
  );

  // GET /api/concentration-risk-assessments - List all concentration risk assessments for org
  app.get(
    "/api/concentration-risk-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const results = await db
          .select()
          .from(concentrationRiskAssessments)
          .where(eq(concentrationRiskAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(concentrationRiskAssessments.createdAt));
        res.json(results);
      } catch (error) {
        logger.error("Error fetching concentration risk assessments:", error);
        res.status(500).json({ error: "Failed to fetch concentration risk assessments" });
      }
    },
  );

  // POST /api/concentration-risk-assessments - Create new concentration risk assessment
  app.post(
    "/api/concentration-risk-assessments",
    isAuthenticated,
    validateBody(insertConcentrationRiskAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const [result] = await db
          .insert(concentrationRiskAssessments)
          .values({ ...req.body, orgProfileId })
          .returning();
        await logAuditEvent(
          req,
          "CREATE",
          "concentration_risk_assessment",
          result.id,
          result.assessmentName,
        );
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating concentration risk assessment:", error);
        res.status(500).json({ error: "Failed to create concentration risk assessment" });
      }
    }),
  );

  // PATCH /api/concentration-risk-assessments/:id - Update concentration risk assessment
  app.patch(
    "/api/concentration-risk-assessments/:id",
    isAuthenticated,
    validateBody(insertConcentrationRiskAssessmentSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(concentrationRiskAssessments)
          .where(
            and(
              eq(concentrationRiskAssessments.id, id),
              eq(concentrationRiskAssessments.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Concentration risk assessment not found" });
        }
        const [result] = await db
          .update(concentrationRiskAssessments)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(concentrationRiskAssessments.id, id),
              eq(concentrationRiskAssessments.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        await logAuditEvent(
          req,
          "UPDATE",
          "concentration_risk_assessment",
          result.id,
          result.assessmentName,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error updating concentration risk assessment:", error);
        res.status(500).json({ error: "Failed to update concentration risk assessment" });
      }
    }),
  );

  // DELETE /api/concentration-risk-assessments/:id - Delete concentration risk assessment
  app.delete(
    "/api/concentration-risk-assessments/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(concentrationRiskAssessments)
          .where(
            and(
              eq(concentrationRiskAssessments.id, id),
              eq(concentrationRiskAssessments.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Concentration risk assessment not found" });
        }
        await db
          .delete(concentrationRiskAssessments)
          .where(
            and(
              eq(concentrationRiskAssessments.id, id),
              eq(concentrationRiskAssessments.orgProfileId, orgProfileId),
            ),
          );
        await logAuditEvent(
          req,
          "DELETE",
          "concentration_risk_assessment",
          id,
          existing.assessmentName,
        );
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting concentration risk assessment:", error);
        res.status(500).json({ error: "Failed to delete concentration risk assessment" });
      }
    },
  );

  // RESPONSIBILITY ALLOCATION ROUTES

  app.get("/api/responsibility-matrices", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(401).json({ error: "orgProfileId is required" });
      }
      const results = await db
        .select()
        .from(responsibilityMatrices)
        .where(eq(responsibilityMatrices.orgProfileId, orgProfileId))
        .orderBy(desc(responsibilityMatrices.createdAt));
      res.json(results);
    } catch (error) {
      logger.error("Error fetching responsibility matrices:", error);
      res.status(500).json({ error: "Failed to fetch responsibility matrices" });
    }
  });

  app.get(
    "/api/responsibility-matrices/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [result] = await db
          .select()
          .from(responsibilityMatrices)
          .where(
            and(
              eq(responsibilityMatrices.id, id),
              eq(responsibilityMatrices.orgProfileId, orgProfileId),
            ),
          );
        if (!result) {
          return res.status(404).json({ error: "Responsibility matrix not found" });
        }
        const entries = await db
          .select()
          .from(responsibilityMatrixEntries)
          .where(
            and(
              eq(responsibilityMatrixEntries.matrixId, id),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          )
          .orderBy(desc(responsibilityMatrixEntries.createdAt));
        res.json({ ...result, entries });
      } catch (error) {
        logger.error("Error fetching responsibility matrix:", error);
        res.status(500).json({ error: "Failed to fetch responsibility matrix" });
      }
    },
  );

  app.post(
    "/api/responsibility-matrices",
    isAuthenticated,
    validateBody(insertResponsibilityMatrixSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const [result] = await db
          .insert(responsibilityMatrices)
          .values({ ...req.body, orgProfileId })
          .returning();
        await logAuditEvent(req, "CREATE", "responsibility_matrix", result.id, result.title);
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating responsibility matrix:", error);
        res.status(500).json({ error: "Failed to create responsibility matrix" });
      }
    }),
  );

  app.patch(
    "/api/responsibility-matrices/:id",
    isAuthenticated,
    validateBody(insertResponsibilityMatrixSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(responsibilityMatrices)
          .where(
            and(
              eq(responsibilityMatrices.id, id),
              eq(responsibilityMatrices.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Responsibility matrix not found" });
        }
        const [result] = await db
          .update(responsibilityMatrices)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(responsibilityMatrices.id, id),
              eq(responsibilityMatrices.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        await logAuditEvent(req, "UPDATE", "responsibility_matrix", result.id, result.title);
        res.json(result);
      } catch (error) {
        logger.error("Error updating responsibility matrix:", error);
        res.status(500).json({ error: "Failed to update responsibility matrix" });
      }
    }),
  );

  app.delete(
    "/api/responsibility-matrices/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(responsibilityMatrices)
          .where(
            and(
              eq(responsibilityMatrices.id, id),
              eq(responsibilityMatrices.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Responsibility matrix not found" });
        }
        await db
          .delete(responsibilityMatrices)
          .where(
            and(
              eq(responsibilityMatrices.id, id),
              eq(responsibilityMatrices.orgProfileId, orgProfileId),
            ),
          );
        await logAuditEvent(req, "DELETE", "responsibility_matrix", id, existing.title);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting responsibility matrix:", error);
        res.status(500).json({ error: "Failed to delete responsibility matrix" });
      }
    },
  );

  app.get(
    "/api/responsibility-matrices/:matrixId/entries",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { matrixId } = req.params;
        const results = await db
          .select()
          .from(responsibilityMatrixEntries)
          .where(
            and(
              eq(responsibilityMatrixEntries.matrixId, matrixId),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          )
          .orderBy(desc(responsibilityMatrixEntries.createdAt));
        res.json(results);
      } catch (error) {
        logger.error("Error fetching responsibility matrix entries:", error);
        res.status(500).json({ error: "Failed to fetch responsibility matrix entries" });
      }
    },
  );

  app.post(
    "/api/responsibility-matrices/:matrixId/entries",
    isAuthenticated,
    validateBody(insertResponsibilityMatrixEntrySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { matrixId } = req.params;
        const [result] = await db
          .insert(responsibilityMatrixEntries)
          .values({ ...req.body, orgProfileId, matrixId })
          .returning();
        await logAuditEvent(
          req,
          "CREATE",
          "responsibility_matrix_entry",
          result.id,
          result.obligationTitle,
        );
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating responsibility matrix entry:", error);
        res.status(500).json({ error: "Failed to create responsibility matrix entry" });
      }
    }),
  );

  app.patch(
    "/api/responsibility-matrix-entries/:id",
    isAuthenticated,
    validateBody(insertResponsibilityMatrixEntrySchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(responsibilityMatrixEntries)
          .where(
            and(
              eq(responsibilityMatrixEntries.id, id),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Responsibility matrix entry not found" });
        }
        const [result] = await db
          .update(responsibilityMatrixEntries)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(responsibilityMatrixEntries.id, id),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        await logAuditEvent(
          req,
          "UPDATE",
          "responsibility_matrix_entry",
          result.id,
          result.obligationTitle,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error updating responsibility matrix entry:", error);
        res.status(500).json({ error: "Failed to update responsibility matrix entry" });
      }
    }),
  );

  app.delete(
    "/api/responsibility-matrix-entries/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(responsibilityMatrixEntries)
          .where(
            and(
              eq(responsibilityMatrixEntries.id, id),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          );
        if (!existing) {
          return res.status(404).json({ error: "Responsibility matrix entry not found" });
        }
        await db
          .delete(responsibilityMatrixEntries)
          .where(
            and(
              eq(responsibilityMatrixEntries.id, id),
              eq(responsibilityMatrixEntries.orgProfileId, orgProfileId),
            ),
          );
        await logAuditEvent(
          req,
          "DELETE",
          "responsibility_matrix_entry",
          id,
          existing.obligationTitle,
        );
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting responsibility matrix entry:", error);
        res.status(500).json({ error: "Failed to delete responsibility matrix entry" });
      }
    },
  );

  // CONTRACT TEMPLATES ROUTES

  app.get("/api/contract-templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(401).json({ error: "orgProfileId is required" });
      }
      const framework = req.query.framework as string | undefined;
      let query = db
        .select()
        .from(contractTemplates)
        .where(eq(contractTemplates.orgProfileId, orgProfileId))
        .orderBy(desc(contractTemplates.createdAt));
      if (framework) {
        query = db
          .select()
          .from(contractTemplates)
          .where(
            and(
              eq(contractTemplates.orgProfileId, orgProfileId),
              eq(contractTemplates.framework, framework),
            ),
          )
          .orderBy(desc(contractTemplates.createdAt));
      }
      const results = await query;
      res.json(results);
    } catch (error) {
      logger.error("Error fetching contract templates:", error);
      res.status(500).json({ error: "Failed to fetch contract templates" });
    }
  });

  app.get("/api/contract-templates/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(401).json({ error: "orgProfileId is required" });
      }
      const { id } = req.params;
      const [result] = await db
        .select()
        .from(contractTemplates)
        .where(and(eq(contractTemplates.id, id), eq(contractTemplates.orgProfileId, orgProfileId)));
      if (!result) {
        return res.status(404).json({ error: "Contract template not found" });
      }
      res.json(result);
    } catch (error) {
      logger.error("Error fetching contract template:", error);
      res.status(500).json({ error: "Failed to fetch contract template" });
    }
  });

  app.post(
    "/api/contract-templates",
    isAuthenticated,
    validateBody(insertContractTemplateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const [result] = await db
          .insert(contractTemplates)
          .values({ ...req.body, orgProfileId })
          .returning();
        await logAuditEvent(req, "CREATE", "contract_template", result.id, result.templateName);
        res.status(201).json(result);
      } catch (error) {
        logger.error("Error creating contract template:", error);
        res.status(500).json({ error: "Failed to create contract template" });
      }
    }),
  );

  app.patch(
    "/api/contract-templates/:id",
    isAuthenticated,
    validateBody(insertContractTemplateSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(contractTemplates)
          .where(
            and(eq(contractTemplates.id, id), eq(contractTemplates.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Contract template not found" });
        }
        const [result] = await db
          .update(contractTemplates)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(contractTemplates.id, id), eq(contractTemplates.orgProfileId, orgProfileId)),
          )
          .returning();
        await logAuditEvent(req, "UPDATE", "contract_template", result.id, result.templateName);
        res.json(result);
      } catch (error) {
        logger.error("Error updating contract template:", error);
        res.status(500).json({ error: "Failed to update contract template" });
      }
    }),
  );

  app.delete(
    "/api/contract-templates/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }
        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(contractTemplates)
          .where(
            and(eq(contractTemplates.id, id), eq(contractTemplates.orgProfileId, orgProfileId)),
          );
        if (!existing) {
          return res.status(404).json({ error: "Contract template not found" });
        }
        await db
          .delete(contractTemplates)
          .where(
            and(eq(contractTemplates.id, id), eq(contractTemplates.orgProfileId, orgProfileId)),
          );
        await logAuditEvent(req, "DELETE", "contract_template", id, existing.templateName);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting contract template:", error);
        res.status(500).json({ error: "Failed to delete contract template" });
      }
    },
  );
}
