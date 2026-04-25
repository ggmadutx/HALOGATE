import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, and, asc } from "drizzle-orm";
import { logger } from "../logger";
import { seedCaspEsmaData } from "../seeds/caspEsmaSeed";
import {
  caspAuthorizationRequirements,
  esmaRegisterEntries,
  travelRuleComplianceRecords,
  caspTransitionalDeadlines,
  esmaOrderBookRecords,
} from "@shared/schema-casp-esma";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerCaspEsmaRoutes(app: Express): void {
  logger.info("[Routes] Registering CASP/ESMA routes");

  // ============================================================================
  // CASP Authorization Requirements
  // ============================================================================

  app.get(
    "/api/casp-esma/authorization-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(caspAuthorizationRequirements)
          .where(eq(caspAuthorizationRequirements.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch CASP authorization requirements", { error });
        res.status(500).json({ error: "Failed to fetch CASP authorization requirements" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/authorization-requirements/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(caspAuthorizationRequirements)
          .where(eq(caspAuthorizationRequirements.orgProfileId, orgProfileId));

        const total = all.length;
        const completed = all.filter((r) => r.status === "completed").length;
        const inProgress = all.filter((r) => r.status === "in_progress").length;
        const notStarted = all.filter((r) => r.status === "not_started").length;
        const readinessScore = total > 0 ? Math.round((completed / total) * 100) : 0;

        res.json({ total, completed, inProgress, notStarted, readinessScore });
      } catch (error) {
        logger.error("Failed to fetch CASP authorization requirement stats", { error });
        res.status(500).json({ error: "Failed to fetch CASP authorization requirement stats" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/authorization-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(caspAuthorizationRequirements)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("CASP authorization requirement created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create CASP authorization requirement", { error });
        res.status(500).json({ error: "Failed to create CASP authorization requirement" });
      }
    }),
  );

  app.patch(
    "/api/casp-esma/authorization-requirements/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(caspAuthorizationRequirements)
          .where(
            and(
              eq(caspAuthorizationRequirements.id, id),
              eq(caspAuthorizationRequirements.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) {
          return res.status(404).json({ error: "Authorization requirement not found" });
        }

        const [updated] = await db
          .update(caspAuthorizationRequirements)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(caspAuthorizationRequirements.id, id),
              eq(caspAuthorizationRequirements.orgProfileId, orgProfileId),
            ),
          )
          .returning();

        logger.info("CASP authorization requirement updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update CASP authorization requirement", { error });
        res.status(500).json({ error: "Failed to update CASP authorization requirement" });
      }
    }),
  );

  // ============================================================================
  // ESMA Register
  // ============================================================================

  app.get(
    "/api/casp-esma/esma-register",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(esmaRegisterEntries)
          .where(eq(esmaRegisterEntries.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ESMA register entries", { error });
        res.status(500).json({ error: "Failed to fetch ESMA register entries" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/esma-register/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(esmaRegisterEntries)
          .where(eq(esmaRegisterEntries.orgProfileId, orgProfileId));

        const now = new Date();
        const total = all.length;
        const active = all.filter((e) => e.status === "active").length;
        const pending = all.filter((e) => e.status === "pending").length;
        const overdueSubmissions = all.filter((e) => {
          if (!e.nextSubmissionDue) return false;
          return new Date(e.nextSubmissionDue) < now;
        }).length;

        res.json({ total, active, pending, overdueSubmissions });
      } catch (error) {
        logger.error("Failed to fetch ESMA register stats", { error });
        res.status(500).json({ error: "Failed to fetch ESMA register stats" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/esma-register",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(esmaRegisterEntries)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ESMA register entry created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ESMA register entry", { error });
        res.status(500).json({ error: "Failed to create ESMA register entry" });
      }
    }),
  );

  app.patch(
    "/api/casp-esma/esma-register/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(esmaRegisterEntries)
          .where(
            and(eq(esmaRegisterEntries.id, id), eq(esmaRegisterEntries.orgProfileId, orgProfileId)),
          );

        if (!existing) {
          return res.status(404).json({ error: "ESMA register entry not found" });
        }

        const [updated] = await db
          .update(esmaRegisterEntries)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(esmaRegisterEntries.id, id), eq(esmaRegisterEntries.orgProfileId, orgProfileId)),
          )
          .returning();

        logger.info("ESMA register entry updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update ESMA register entry", { error });
        res.status(500).json({ error: "Failed to update ESMA register entry" });
      }
    }),
  );

  // ============================================================================
  // Travel Rule Compliance
  // ============================================================================

  app.get(
    "/api/casp-esma/travel-rule",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(travelRuleComplianceRecords)
          .where(eq(travelRuleComplianceRecords.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch travel rule compliance records", { error });
        res.status(500).json({ error: "Failed to fetch travel rule compliance records" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/travel-rule/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(travelRuleComplianceRecords)
          .where(eq(travelRuleComplianceRecords.orgProfileId, orgProfileId));

        const totalCounterparties = all.length;
        const avgComplianceRate =
          totalCounterparties > 0
            ? Math.round(
                all.reduce((sum, r) => sum + parseFloat(r.complianceRate || "0"), 0) /
                  totalCounterparties,
              )
            : 0;
        const connectedIntegrations = all.filter((r) => r.integrationStatus === "connected").length;
        const totalTransfers = all.reduce((sum, r) => sum + (r.totalTransfers || 0), 0);

        res.json({ totalCounterparties, avgComplianceRate, connectedIntegrations, totalTransfers });
      } catch (error) {
        logger.error("Failed to fetch travel rule stats", { error });
        res.status(500).json({ error: "Failed to fetch travel rule stats" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/travel-rule",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(travelRuleComplianceRecords)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("Travel rule compliance record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create travel rule compliance record", { error });
        res.status(500).json({ error: "Failed to create travel rule compliance record" });
      }
    }),
  );

  app.patch(
    "/api/casp-esma/travel-rule/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(travelRuleComplianceRecords)
          .where(
            and(
              eq(travelRuleComplianceRecords.id, id),
              eq(travelRuleComplianceRecords.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) {
          return res.status(404).json({ error: "Travel rule record not found" });
        }

        const [updated] = await db
          .update(travelRuleComplianceRecords)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(travelRuleComplianceRecords.id, id),
              eq(travelRuleComplianceRecords.orgProfileId, orgProfileId),
            ),
          )
          .returning();

        logger.info("Travel rule compliance record updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update travel rule compliance record", { error });
        res.status(500).json({ error: "Failed to update travel rule compliance record" });
      }
    }),
  );

  // ============================================================================
  // Transitional Deadlines
  // ============================================================================

  app.get(
    "/api/casp-esma/transitional-deadlines",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(caspTransitionalDeadlines)
          .where(eq(caspTransitionalDeadlines.orgProfileId, orgProfileId))
          .orderBy(asc(caspTransitionalDeadlines.grandfatheringDeadline));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch CASP transitional deadlines", { error });
        res.status(500).json({ error: "Failed to fetch CASP transitional deadlines" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/transitional-deadlines/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(caspTransitionalDeadlines)
          .where(eq(caspTransitionalDeadlines.orgProfileId, orgProfileId));

        const now = new Date();
        const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

        const totalStates = all.length;
        const activeApplications = all.filter(
          (d) => d.applicationStatus === "in_progress" || d.applicationStatus === "submitted",
        ).length;
        const approachingDeadlines = all.filter((d) => {
          const deadline = new Date(d.grandfatheringDeadline);
          return deadline >= now && deadline <= ninetyDaysFromNow;
        }).length;
        const expiredGrandfathering = all.filter((d) => {
          return new Date(d.grandfatheringDeadline) < now;
        }).length;

        res.json({ totalStates, activeApplications, approachingDeadlines, expiredGrandfathering });
      } catch (error) {
        logger.error("Failed to fetch CASP transitional deadline stats", { error });
        res.status(500).json({ error: "Failed to fetch CASP transitional deadline stats" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/transitional-deadlines",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(caspTransitionalDeadlines)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("CASP transitional deadline created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create CASP transitional deadline", { error });
        res.status(500).json({ error: "Failed to create CASP transitional deadline" });
      }
    }),
  );

  app.patch(
    "/api/casp-esma/transitional-deadlines/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(caspTransitionalDeadlines)
          .where(
            and(
              eq(caspTransitionalDeadlines.id, id),
              eq(caspTransitionalDeadlines.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) {
          return res.status(404).json({ error: "Transitional deadline not found" });
        }

        const [updated] = await db
          .update(caspTransitionalDeadlines)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(caspTransitionalDeadlines.id, id),
              eq(caspTransitionalDeadlines.orgProfileId, orgProfileId),
            ),
          )
          .returning();

        logger.info("CASP transitional deadline updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update CASP transitional deadline", { error });
        res.status(500).json({ error: "Failed to update CASP transitional deadline" });
      }
    }),
  );

  // ============================================================================
  // ESMA Order Book Records (MiCA Art. 68 — ISO 20022 JSON Schema)
  // ============================================================================

  app.get(
    "/api/casp-esma/order-book",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(eq(esmaOrderBookRecords.orgProfileId, orgProfileId))
          .orderBy(asc(esmaOrderBookRecords.orderTimestamp));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ESMA order book records", { error });
        res.status(500).json({ error: "Failed to fetch ESMA order book records" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/order-book/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(eq(esmaOrderBookRecords.orgProfileId, orgProfileId));

        const totalRecords = all.length;
        const orders = all.filter((r) => r.recordType === "order").length;
        const trades = all.filter((r) => r.recordType === "trade").length;
        const validated = all.filter((r) => r.validationStatus === "valid").length;
        const pendingValidation = all.filter((r) => r.validationStatus === "pending").length;
        const failed = all.filter((r) => r.validationStatus === "failed").length;
        const submittedToNca = all.filter((r) => r.submittedToNca).length;
        const validationRate = totalRecords > 0 ? Math.round((validated / totalRecords) * 100) : 0;

        res.json({
          totalRecords,
          orders,
          trades,
          validated,
          pendingValidation,
          failed,
          submittedToNca,
          validationRate,
        });
      } catch (error) {
        logger.error("Failed to fetch ESMA order book stats", { error });
        res.status(500).json({ error: "Failed to fetch ESMA order book stats" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/order-book",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(esmaOrderBookRecords)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ESMA order book record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ESMA order book record", { error });
        res.status(500).json({ error: "Failed to create ESMA order book record" });
      }
    }),
  );

  app.post(
    "/api/casp-esma/order-book/validate",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(eq(esmaOrderBookRecords.orgProfileId, orgProfileId));

        let validatedCount = 0;
        let failedCount = 0;
        for (const record of all) {
          const errors: string[] = [];
          if (!record.dti || record.dti.length < 3)
            errors.push("DTI identifier missing or invalid (ISO 24165)");
          if (!record.orderId) errors.push("Order ID required");
          if (!record.side || !["buy", "sell"].includes(record.side))
            errors.push("Side must be 'buy' or 'sell'");
          if (!record.quantity || Number(record.quantity) <= 0)
            errors.push("Quantity must be positive");
          if (!record.orderTimestamp) errors.push("Order timestamp required");
          if (record.recordType === "trade" && !record.tradeId)
            errors.push("Trade ID required for trade records");
          if (record.recordType === "trade" && !record.executionTimestamp)
            errors.push("Execution timestamp required for trades");
          if (
            record.clientType === "legal_entity" &&
            (!record.clientLei || record.clientLei.length !== 20)
          ) {
            errors.push("LEI required for legal entity clients (ISO 17442, 20 chars)");
          }

          const status = errors.length === 0 ? "valid" : "failed";
          if (status === "valid") validatedCount++;
          else failedCount++;

          await db
            .update(esmaOrderBookRecords)
            .set({
              validationStatus: status,
              validationErrors: errors.length > 0 ? errors : null,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(esmaOrderBookRecords.id, record.id),
                eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
              ),
            );
        }

        logger.info("ESMA order book validation complete", {
          orgProfileId,
          validatedCount,
          failedCount,
        });
        res.json({ total: all.length, validated: validatedCount, failed: failedCount });
      } catch (error) {
        logger.error("Failed to validate ESMA order book records", { error });
        res.status(500).json({ error: "Failed to validate ESMA order book records" });
      }
    }),
  );

  app.get(
    "/api/casp-esma/order-book/export",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const records = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(eq(esmaOrderBookRecords.orgProfileId, orgProfileId))
          .orderBy(asc(esmaOrderBookRecords.sequenceNumber));

        const esmaExport = {
          header: {
            messageType: "MiCA_OrderBookRecords",
            schemaVersion: "1.0.0",
            methodology: "ISO_20022",
            generatedAt: new Date().toISOString(),
            reportingEntity: orgProfileId,
            recordCount: records.length,
            reportingPeriod: records[0]?.reportingPeriod || null,
          },
          orderBookRecords: records.map((r, idx) => ({
            sequenceNumber: r.sequenceNumber || idx + 1,
            recordType: r.recordType,
            orderId: r.orderId,
            tradeId: r.tradeId || null,
            instrument: {
              dti: r.dti,
              dtiName: r.dtiName || null,
              tradingPair:
                r.tradingPairBase && r.tradingPairQuote
                  ? { base: r.tradingPairBase, quote: r.tradingPairQuote }
                  : null,
              venueProductCode: r.venueProductCode || null,
            },
            client: {
              lei: r.clientLei || null,
              name: r.clientName || null,
              type: r.clientType || null,
            },
            orderDetails: {
              side: r.side,
              type: r.orderType,
              price: r.price ? Number(r.price) : null,
              quantity: Number(r.quantity),
              currency: r.currency,
              status: r.orderStatus,
            },
            execution:
              r.recordType === "trade"
                ? {
                    executedQuantity: r.executedQuantity ? Number(r.executedQuantity) : null,
                    executedPrice: r.executedPrice ? Number(r.executedPrice) : null,
                    executionTimestamp: r.executionTimestamp?.toISOString() || null,
                  }
                : null,
            timestamps: {
              orderReceived: r.orderTimestamp.toISOString(),
              executed: r.executionTimestamp?.toISOString() || null,
              cancelled: r.cancellationTimestamp?.toISOString() || null,
            },
            venue: r.venue || null,
            validation: {
              status: r.validationStatus,
              errors: r.validationErrors || [],
            },
          })),
          metadata: {
            esmaSchemaVersion: "1.0.0",
            isoCompliance: {
              tokenIdentification: "ISO_24165_DTI",
              entityIdentification: "ISO_17442_LEI",
              messageFormat: "ISO_20022",
            },
            regulatoryReference: "MiCA_Art68_RTS_OrderBookRecordKeeping",
          },
        };

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="esma-order-book-${new Date().toISOString().split("T")[0]}.json"`,
        );
        res.json(esmaExport);
      } catch (error) {
        logger.error("Failed to export ESMA order book JSON", { error });
        res.status(500).json({ error: "Failed to export ESMA order book JSON" });
      }
    }),
  );

  app.patch(
    "/api/casp-esma/order-book/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(
            and(
              eq(esmaOrderBookRecords.id, id),
              eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) {
          return res.status(404).json({ error: "Order book record not found" });
        }

        const [updated] = await db
          .update(esmaOrderBookRecords)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(esmaOrderBookRecords.id, id),
              eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
            ),
          )
          .returning();

        logger.info("ESMA order book record updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update ESMA order book record", { error });
        res.status(500).json({ error: "Failed to update ESMA order book record" });
      }
    }),
  );

  app.delete(
    "/api/casp-esma/order-book/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(esmaOrderBookRecords)
          .where(
            and(
              eq(esmaOrderBookRecords.id, id),
              eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) {
          return res.status(404).json({ error: "Order book record not found" });
        }

        await db
          .delete(esmaOrderBookRecords)
          .where(
            and(
              eq(esmaOrderBookRecords.id, id),
              eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
            ),
          );

        logger.info("ESMA order book record deleted", { id, orgProfileId });
        res.json({ success: true });
      } catch (error) {
        logger.error("Failed to delete ESMA order book record", { error });
        res.status(500).json({ error: "Failed to delete ESMA order book record" });
      }
    }),
  );

  // ============================================================================
  // Combined CASP/ESMA Readiness
  // ============================================================================

  app.get(
    "/api/casp-esma/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [authReqs, registerEntries, travelRules, deadlines] = await Promise.all([
          db
            .select()
            .from(caspAuthorizationRequirements)
            .where(eq(caspAuthorizationRequirements.orgProfileId, orgProfileId)),
          db
            .select()
            .from(esmaRegisterEntries)
            .where(eq(esmaRegisterEntries.orgProfileId, orgProfileId)),
          db
            .select()
            .from(travelRuleComplianceRecords)
            .where(eq(travelRuleComplianceRecords.orgProfileId, orgProfileId)),
          db
            .select()
            .from(caspTransitionalDeadlines)
            .where(eq(caspTransitionalDeadlines.orgProfileId, orgProfileId)),
        ]);

        const authorizationReadiness =
          authReqs.length > 0
            ? Math.round(
                (authReqs.filter((r) => r.status === "completed").length / authReqs.length) * 100,
              )
            : 0;

        const esmaRegisterStatus =
          registerEntries.length > 0
            ? Math.round(
                (registerEntries.filter((e) => e.status === "active").length /
                  registerEntries.length) *
                  100,
              )
            : 0;

        const travelRuleCompliance =
          travelRules.length > 0
            ? Math.round(
                travelRules.reduce((sum, r) => sum + parseFloat(r.complianceRate || "0"), 0) /
                  travelRules.length,
              )
            : 0;

        const now = new Date();
        const transitionalCompliance =
          deadlines.length > 0
            ? Math.round(
                (deadlines.filter(
                  (d) =>
                    d.applicationStatus === "approved" || new Date(d.grandfatheringDeadline) > now,
                ).length /
                  deadlines.length) *
                  100,
              )
            : 0;

        const overall = Math.round(
          (authorizationReadiness +
            esmaRegisterStatus +
            travelRuleCompliance +
            transitionalCompliance) /
            4,
        );

        res.json({
          overall,
          authorizationReadiness,
          esmaRegisterStatus,
          travelRuleCompliance,
          transitionalCompliance,
        });
      } catch (error) {
        logger.error("Failed to fetch CASP/ESMA readiness", { error });
        res.status(500).json({ error: "Failed to fetch CASP/ESMA readiness" });
      }
    }),
  );

  const effectiveOrgId = "1";
  seedCaspEsmaData(effectiveOrgId).catch((err) => {
    logger.error("[CASP/ESMA] Seed failed:", err);
  });
}
