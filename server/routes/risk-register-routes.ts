// Privacy Risk Register API Routes
// Centralized risk tracking and assessment

import type { Express } from "express";
import { db } from "../db";
import { privacyRiskRegister } from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";

export function registerRiskRegisterRoutes(app: Express) {

  // Get all privacy risks for organization
  app.get("/api/risk-register", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      const { status, category } = req.query;
      const whereConditions = [eq(privacyRiskRegister.orgProfileId, orgProfileId)];

      if (status) whereConditions.push(eq(privacyRiskRegister.status, status as string));
      if (category) whereConditions.push(eq(privacyRiskRegister.category, category as string));

      const risks = await db
        .select()
        .from(privacyRiskRegister)
        .where(and(...whereConditions))
        .orderBy(desc(privacyRiskRegister.inherentRiskScore), desc(privacyRiskRegister.createdAt));

      res.json(risks);
    } catch (error) {
      logger.error("Error fetching privacy risks:", error);
      res.status(500).json({ error: "Failed to fetch privacy risks" });
    }
  });

  // Get single privacy risk
  app.get("/api/risk-register/:id", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      const [risk] = await db
        .select()
        .from(privacyRiskRegister)
        .where(
          and(
            eq(privacyRiskRegister.id, req.params.id),
            eq(privacyRiskRegister.orgProfileId, orgProfileId)
          )
        );

      if (!risk) {
        return res.status(404).json({ error: "Risk not found" });
      }

      res.json(risk);
    } catch (error) {
      logger.error("Error fetching privacy risk:", error);
      res.status(500).json({ error: "Failed to fetch privacy risk" });
    }
  });

  // Create privacy risk
  app.post("/api/risk-register", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      // Generate risk ID
      const count = await db
        .select({ count: sql<number>`count(*)` })
        .from(privacyRiskRegister)
        .where(eq(privacyRiskRegister.orgProfileId, orgProfileId));

      const riskId = `PR-${String(count[0].count + 1).padStart(3, '0')}`;

      // Calculate inherent risk score
      const inherentRiskScore = (req.body.likelihoodScore || 1) * (req.body.impactScore || 1);
      const inherentRiskLevel =
        inherentRiskScore >= 20 ? "critical" :
        inherentRiskScore >= 12 ? "high" :
        inherentRiskScore >= 6 ? "medium" : "low";

      const [risk] = await db
        .insert(privacyRiskRegister)
        .values({
          ...req.body,
          orgProfileId,
          riskId,
          inherentRiskScore,
          inherentRiskLevel,
          ownerId: req.user?.id,
        })
        .returning();

      res.status(201).json(risk);
    } catch (error) {
      logger.error("Error creating privacy risk:", error);
      res.status(500).json({ error: "Failed to create privacy risk" });
    }
  });

  // Update privacy risk
  app.patch("/api/risk-register/:id", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      // Recalculate risk scores if likelihood or impact changed
      const updateData: any = { ...req.body, updatedAt: new Date() };

      if (req.body.likelihoodScore || req.body.impactScore) {
        const [existing] = await db
          .select()
          .from(privacyRiskRegister)
          .where(eq(privacyRiskRegister.id, req.params.id));

        if (!existing) {
          return res.status(404).json({ error: "Risk not found" });
        }

        const likelihood = req.body.likelihoodScore || existing.likelihoodScore;
        const impact = req.body.impactScore || existing.impactScore;

        updateData.inherentRiskScore = likelihood * impact;
        updateData.inherentRiskLevel =
          updateData.inherentRiskScore >= 20 ? "critical" :
          updateData.inherentRiskScore >= 12 ? "high" :
          updateData.inherentRiskScore >= 6 ? "medium" : "low";
      }

      if (req.body.residualLikelihood || req.body.residualImpact) {
        const [existing] = await db
          .select()
          .from(privacyRiskRegister)
          .where(eq(privacyRiskRegister.id, req.params.id));

        if (!existing) {
          return res.status(404).json({ error: "Risk not found" });
        }

        const resLikelihood = req.body.residualLikelihood || existing.residualLikelihood || 0;
        const resImpact = req.body.residualImpact || existing.residualImpact || 0;

        updateData.residualRiskScore = resLikelihood * resImpact;
        updateData.residualRiskLevel =
          updateData.residualRiskScore >= 20 ? "critical" :
          updateData.residualRiskScore >= 12 ? "high" :
          updateData.residualRiskScore >= 6 ? "medium" : "low";
      }

      const [risk] = await db
        .update(privacyRiskRegister)
        .set(updateData)
        .where(
          and(
            eq(privacyRiskRegister.id, req.params.id),
            eq(privacyRiskRegister.orgProfileId, orgProfileId)
          )
        )
        .returning();

      if (!risk) {
        return res.status(404).json({ error: "Risk not found" });
      }

      res.json(risk);
    } catch (error) {
      logger.error("Error updating privacy risk:", error);
      res.status(500).json({ error: "Failed to update privacy risk" });
    }
  });

  // Delete privacy risk
  app.delete("/api/risk-register/:id", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      const [deleted] = await db
        .delete(privacyRiskRegister)
        .where(
          and(
            eq(privacyRiskRegister.id, req.params.id),
            eq(privacyRiskRegister.orgProfileId, orgProfileId)
          )
        )
        .returning();

      if (!deleted) {
        return res.status(404).json({ error: "Risk not found" });
      }

      res.json({ message: "Risk deleted successfully" });
    } catch (error) {
      logger.error("Error deleting privacy risk:", error);
      res.status(500).json({ error: "Failed to delete privacy risk" });
    }
  });

  // Risk Register Dashboard Statistics
  app.get("/api/risk-register/stats", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization profile" });
      }

      const [stats] = await db
        .select({
          total: sql<number>`count(*)`,
          critical: sql<number>`count(*) filter (where ${privacyRiskRegister.inherentRiskLevel} = 'critical' and ${privacyRiskRegister.status} not in ('mitigated', 'closed'))`,
          high: sql<number>`count(*) filter (where ${privacyRiskRegister.inherentRiskLevel} = 'high' and ${privacyRiskRegister.status} not in ('mitigated', 'closed'))`,
          active: sql<number>`count(*) filter (where ${privacyRiskRegister.status} in ('identified', 'assessed', 'mitigating'))`,
          mitigated: sql<number>`count(*) filter (where ${privacyRiskRegister.status} = 'mitigated')`,
          accepted: sql<number>`count(*) filter (where ${privacyRiskRegister.status} = 'accepted')`,
        })
        .from(privacyRiskRegister)
        .where(eq(privacyRiskRegister.orgProfileId, orgProfileId));

      res.json(stats);
    } catch (error) {
      logger.error("Error fetching risk register stats:", error);
      res.status(500).json({ error: "Failed to fetch risk register stats" });
    }
  });
}

export default registerRiskRegisterRoutes;
