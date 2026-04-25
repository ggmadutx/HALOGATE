import type { Express, Response } from "express";
import { db } from "../db";
import { eq, and, desc, sql, count } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { isAuthenticated, type AuthenticatedRequest } from "./shared/middleware";
import crypto from "crypto";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { onFindingRemediated } from "../services/operationalEvidenceCaptureService";
import {
  statementOfApplicability,
  soaControlEntries,
  managementReviews,
  capaRegister,
  riskTreatmentPlans,
  assetRegister,
  isoClauseMapping,
  controlClauseLinks,
  continualImprovementRegister,
  controlEffectivenessTests,
  evidenceSnapshots,
  competenceMatrix,
  communicationRegister,
  internalAuditPlans,
  orgProfiles,
} from "@shared/schema";

function capitalizeStatus(status: string): string {
  if (!status) return "Draft";
  const map: Record<string, string> = {
    draft: "Draft",
    in_progress: "In Progress",
    "in progress": "In Progress",
    planned: "Planned",
    implemented: "Implemented",
    closed: "Closed",
    approved: "Approved",
    rejected: "Rejected",
  };
  return map[status.toLowerCase()] || status.charAt(0).toUpperCase() + status.slice(1);
}

interface RiskTreatmentPlan {
  id: string;
  planNumber: string;
  treatmentJustification: string;
  ownerId: string | null;
  nextReviewDate: Date | string | null;
  acceptanceDate: Date | string | null;
  acceptanceConditions: string | null;
  status: string;
  [key: string]: any;
}

function mapRtpToFrontend(r: RiskTreatmentPlan) {
  return {
    ...r,
    planId: r.planNumber,
    treatmentDescription: r.treatmentJustification,
    owner: r.ownerId || "Unassigned",
    dueDate: r.nextReviewDate,
    implementedDate: r.acceptanceDate,
    acceptanceCriteria: r.acceptanceConditions,
    status: capitalizeStatus(r.status),
  };
}

function mapRtpFromFrontend(body: any) {
  const mapped = { ...body };
  if (mapped.planId !== undefined) {
    mapped.planNumber = mapped.planId;
    delete mapped.planId;
  }
  if (mapped.treatmentDescription !== undefined) {
    mapped.treatmentJustification = mapped.treatmentDescription;
    delete mapped.treatmentDescription;
  }
  if (mapped.owner !== undefined) {
    mapped.ownerId = mapped.owner;
    delete mapped.owner;
  }
  if (mapped.dueDate !== undefined) {
    mapped.nextReviewDate = mapped.dueDate;
    delete mapped.dueDate;
  }
  if (mapped.implementedDate !== undefined) {
    mapped.acceptanceDate = mapped.implementedDate;
    delete mapped.implementedDate;
  }
  if (mapped.acceptanceCriteria !== undefined) {
    mapped.acceptanceConditions = mapped.acceptanceCriteria;
    delete mapped.acceptanceCriteria;
  }
  if (mapped.status !== undefined) {
    const reverseStatusMap: Record<string, string> = {
      Draft: "draft",
      Planned: "planned",
      "In Progress": "in_progress",
      Implemented: "implemented",
      Closed: "closed",
      Approved: "approved",
      Rejected: "rejected",
    };
    mapped.status =
      reverseStatusMap[mapped.status] || mapped.status.toLowerCase().replace(/ /g, "_");
  }
  return mapped;
}

function getOrgProfileId(req: AuthenticatedRequest): string | null {
  const user = req.user;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: AuthenticatedRequest, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: AuthenticatedRequest, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerAuditCertificationRoutes(app: Express): void {
  // ============================================================================
  // Statement of Applicability (SoA)
  // ============================================================================

  app.get(
    "/api/soa",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        // Single query: LEFT JOIN soaControlEntries + GROUP BY to avoid N+1
        const results = await db
          .select({
            id: statementOfApplicability.id,
            orgProfileId: statementOfApplicability.orgProfileId,
            title: statementOfApplicability.title,
            framework: statementOfApplicability.framework,
            version: statementOfApplicability.version,
            status: statementOfApplicability.status,
            scope: statementOfApplicability.scope,
            approvedBy: statementOfApplicability.approvedBy,
            approvalDate: statementOfApplicability.approvalDate,
            nextReviewDate: statementOfApplicability.nextReviewDate,
            createdAt: statementOfApplicability.createdAt,
            updatedAt: statementOfApplicability.updatedAt,
            totalControls: sql<number>`count(${soaControlEntries.id})::int`,
            applicableCount: sql<number>`count(${soaControlEntries.id}) filter (where ${soaControlEntries.applicable} = true)::int`,
          })
          .from(statementOfApplicability)
          .leftJoin(soaControlEntries, eq(soaControlEntries.soaId, statementOfApplicability.id))
          .where(eq(statementOfApplicability.orgProfileId, orgProfileId))
          .groupBy(statementOfApplicability.id)
          .orderBy(desc(statementOfApplicability.createdAt));

        const statusMap: Record<string, string> = {
          approved: "Active",
          draft: "Draft",
          superseded: "Superseded",
        };
        const enriched = results.map((soa) => ({
          ...soa,
          standard: soa.framework,
          status:
            statusMap[soa.status || ""] ||
            (soa.status ? soa.status.charAt(0).toUpperCase() + soa.status.slice(1) : "Draft"),
        }));

        res.json(enriched);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SOA records" });
      }
    }),
  );

  app.get(
    "/api/soa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(statementOfApplicability)
          .where(
            and(
              eq(statementOfApplicability.id, req.params.id),
              eq(statementOfApplicability.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "SOA not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SOA record" });
      }
    }),
  );

  app.post(
    "/api/soa",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(statementOfApplicability)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create SOA record" });
      }
    }),
  );

  app.patch(
    "/api/soa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(statementOfApplicability)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(statementOfApplicability.id, req.params.id),
              eq(statementOfApplicability.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "SOA not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update SOA record" });
      }
    }),
  );

  app.delete(
    "/api/soa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(statementOfApplicability)
          .where(
            and(
              eq(statementOfApplicability.id, req.params.id),
              eq(statementOfApplicability.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "SOA not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete SOA record" });
      }
    }),
  );

  // SoA Control Entries

  app.get(
    "/api/soa/:soaId/controls",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(soaControlEntries)
          .where(
            and(
              eq(soaControlEntries.soaId, req.params.soaId),
              eq(soaControlEntries.orgProfileId, orgProfileId),
            ),
          )
          .orderBy(soaControlEntries.annexRef);

        const implStatusMap: Record<string, string> = {
          implemented: "Implemented",
          in_progress: "In Progress",
          not_started: "Not Implemented",
          planned: "Planned",
          not_implemented: "Not Implemented",
        };

        const mapped = results.map((entry) => ({
          ...entry,
          controlId: entry.annexRef,
          applicability: entry.applicable ? "Applicable" : "Not Applicable",
          justification: entry.exclusionJustification || "",
          implementationStatus:
            implStatusMap[entry.implementationStatus || ""] ||
            (entry.implementationStatus
              ? entry.implementationStatus.charAt(0).toUpperCase() +
                entry.implementationStatus.slice(1)
              : "Planned"),
        }));

        res.json(mapped);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SOA control entries" });
      }
    }),
  );

  app.get(
    "/api/soa/:soaId/controls/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(soaControlEntries)
          .where(
            and(
              eq(soaControlEntries.id, req.params.id),
              eq(soaControlEntries.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "SOA control entry not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SOA control entry" });
      }
    }),
  );

  app.post(
    "/api/soa/:soaId/controls",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const body = { ...req.body };
        if (body.controlId !== undefined) {
          body.annexRef = body.controlId;
          delete body.controlId;
        }
        if (body.applicability !== undefined) {
          body.applicable = body.applicability === "Applicable";
          delete body.applicability;
        }
        if (body.justification !== undefined) {
          body.exclusionJustification = body.justification;
          delete body.justification;
        }
        if (body.implementationStatus !== undefined) {
          const reverseImplMap: Record<string, string> = {
            Implemented: "implemented",
            "In Progress": "in_progress",
            "Not Implemented": "not_started",
            Planned: "planned",
          };
          body.implementationStatus =
            reverseImplMap[body.implementationStatus] ||
            body.implementationStatus.toLowerCase().replace(/ /g, "_");
        }
        const [created] = await db
          .insert(soaControlEntries)
          .values({ ...body, soaId: req.params.soaId, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create SOA control entry" });
      }
    }),
  );

  app.patch(
    "/api/soa/:soaId/controls/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const body = { ...req.body };
        if (body.controlId !== undefined) {
          body.annexRef = body.controlId;
          delete body.controlId;
        }
        if (body.applicability !== undefined) {
          body.applicable = body.applicability === "Applicable";
          delete body.applicability;
        }
        if (body.justification !== undefined) {
          body.exclusionJustification = body.justification;
          delete body.justification;
        }
        if (body.implementationStatus !== undefined) {
          const reverseImplMap: Record<string, string> = {
            Implemented: "implemented",
            "In Progress": "in_progress",
            "Not Implemented": "not_started",
            Planned: "planned",
          };
          body.implementationStatus =
            reverseImplMap[body.implementationStatus] ||
            body.implementationStatus.toLowerCase().replace(/ /g, "_");
        }
        const [updated] = await db
          .update(soaControlEntries)
          .set({ ...body, updatedAt: new Date() })
          .where(
            and(
              eq(soaControlEntries.id, req.params.id),
              eq(soaControlEntries.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "SOA control entry not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update SOA control entry" });
      }
    }),
  );

  app.delete(
    "/api/soa/:soaId/controls/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(soaControlEntries)
          .where(
            and(
              eq(soaControlEntries.id, req.params.id),
              eq(soaControlEntries.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "SOA control entry not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete SOA control entry" });
      }
    }),
  );

  // ============================================================================
  // Management Reviews
  // ============================================================================

  app.get(
    "/api/management-reviews",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(managementReviews)
          .where(eq(managementReviews.orgProfileId, orgProfileId))
          .orderBy(desc(managementReviews.reviewDate));
        const mapped = results.map((r) => ({
          ...r,
          chair: r.chairperson,
          agendaItems: r.minutes || "",
        }));
        res.json(mapped);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch management reviews" });
      }
    }),
  );

  app.get(
    "/api/management-reviews/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(managementReviews)
          .where(
            and(
              eq(managementReviews.id, req.params.id),
              eq(managementReviews.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Management review not found" });
        res.json({ ...record, chair: record.chairperson, agendaItems: record.minutes || "" });
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch management review" });
      }
    }),
  );

  app.post(
    "/api/management-reviews",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(managementReviews)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create management review" });
      }
    }),
  );

  app.patch(
    "/api/management-reviews/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(managementReviews)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(managementReviews.id, req.params.id),
              eq(managementReviews.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Management review not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update management review" });
      }
    }),
  );

  app.delete(
    "/api/management-reviews/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(managementReviews)
          .where(
            and(
              eq(managementReviews.id, req.params.id),
              eq(managementReviews.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Management review not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete management review" });
      }
    }),
  );

  // ============================================================================
  // CAPA Register
  // ============================================================================

  app.get(
    "/api/capa",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(capaRegister)
          .where(eq(capaRegister.orgProfileId, orgProfileId))
          .orderBy(desc(capaRegister.createdAt));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch CAPA records" });
      }
    }),
  );

  app.get(
    "/api/capa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(capaRegister)
          .where(
            and(eq(capaRegister.id, req.params.id), eq(capaRegister.orgProfileId, orgProfileId)),
          );
        if (!record) return res.status(404).json({ error: "CAPA record not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch CAPA record" });
      }
    }),
  );

  app.post(
    "/api/capa",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(capaRegister)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create CAPA record" });
      }
    }),
  );

  app.patch(
    "/api/capa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [existing] = await db
          .select()
          .from(capaRegister)
          .where(
            and(eq(capaRegister.id, req.params.id), eq(capaRegister.orgProfileId, orgProfileId)),
          )
          .limit(1);

        const [updated] = await db
          .update(capaRegister)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(capaRegister.id, req.params.id), eq(capaRegister.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "CAPA record not found" });

        // Automation: CAPA closed → create evidence record of closure (fire-and-forget)
        const closedStatuses = ["closed", "verified_closed"];
        if (
          existing &&
          closedStatuses.includes(updated.status || "") &&
          !closedStatuses.includes(existing.status || "")
        ) {
          phase2AutomationService
            .createCapaClosureEvidence(updated)
            .catch((err) =>
              logger.warn("[AutomationWarn] CAPA closure evidence creation failed:", err),
            );

          onFindingRemediated({
            type: "finding_remediated",
            orgProfileId,
            findingId: updated.id,
            findingTitle: updated.title || `CAPA ${updated.id}`,
            remediationSummary: updated.closureNotes || updated.description || "CAPA closed",
            remediatedBy: updated.closedBy || updated.ownerId || undefined,
          }).catch((err) => logger.warn("[EvidenceCapture] CAPA evidence capture failed:", err));
        }

        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update CAPA record" });
      }
    }),
  );

  app.delete(
    "/api/capa/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(capaRegister)
          .where(
            and(eq(capaRegister.id, req.params.id), eq(capaRegister.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "CAPA record not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete CAPA record" });
      }
    }),
  );

  // ============================================================================
  // Risk Treatment Plans
  // ============================================================================

  app.get(
    "/api/risk-treatment-plans",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(riskTreatmentPlans)
          .where(eq(riskTreatmentPlans.orgProfileId, orgProfileId))
          .orderBy(desc(riskTreatmentPlans.createdAt));
        res.json(results.map(mapRtpToFrontend));
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch risk treatment plans" });
      }
    }),
  );

  app.get(
    "/api/risk-treatment-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(riskTreatmentPlans)
          .where(
            and(
              eq(riskTreatmentPlans.id, req.params.id),
              eq(riskTreatmentPlans.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Risk treatment plan not found" });
        res.json(mapRtpToFrontend(record));
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch risk treatment plan" });
      }
    }),
  );

  app.post(
    "/api/risk-treatment-plans",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const dbBody = mapRtpFromFrontend(req.body);
        const [created] = await db
          .insert(riskTreatmentPlans)
          .values({ ...dbBody, orgProfileId })
          .returning();
        res.status(201).json(mapRtpToFrontend(created));
      } catch (error) {
        res.status(500).json({ error: "Failed to create risk treatment plan" });
      }
    }),
  );

  app.patch(
    "/api/risk-treatment-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const dbBody = mapRtpFromFrontend(req.body);
        const [updated] = await db
          .update(riskTreatmentPlans)
          .set({ ...dbBody, updatedAt: new Date() })
          .where(
            and(
              eq(riskTreatmentPlans.id, req.params.id),
              eq(riskTreatmentPlans.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Risk treatment plan not found" });
        res.json(mapRtpToFrontend(updated));
      } catch (error) {
        res.status(500).json({ error: "Failed to update risk treatment plan" });
      }
    }),
  );

  app.delete(
    "/api/risk-treatment-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(riskTreatmentPlans)
          .where(
            and(
              eq(riskTreatmentPlans.id, req.params.id),
              eq(riskTreatmentPlans.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Risk treatment plan not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete risk treatment plan" });
      }
    }),
  );

  // ============================================================================
  // Asset Register
  // ============================================================================

  app.get(
    "/api/asset-register",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(assetRegister)
          .where(eq(assetRegister.orgProfileId, orgProfileId))
          .orderBy(desc(assetRegister.createdAt));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch asset register" });
      }
    }),
  );

  app.get(
    "/api/asset-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(assetRegister)
          .where(
            and(eq(assetRegister.id, req.params.id), eq(assetRegister.orgProfileId, orgProfileId)),
          );
        if (!record) return res.status(404).json({ error: "Asset not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch asset" });
      }
    }),
  );

  app.post(
    "/api/asset-register",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(assetRegister)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create asset" });
      }
    }),
  );

  app.patch(
    "/api/asset-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(assetRegister)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(eq(assetRegister.id, req.params.id), eq(assetRegister.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Asset not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update asset" });
      }
    }),
  );

  app.delete(
    "/api/asset-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(assetRegister)
          .where(
            and(eq(assetRegister.id, req.params.id), eq(assetRegister.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Asset not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete asset" });
      }
    }),
  );

  // ============================================================================
  // ISO Clause Mapping (reference data - no orgProfileId filter)
  // ============================================================================

  app.get(
    "/api/iso-clauses",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      if (!requireAuth(req, res)) return;
      try {
        const results = await db
          .select()
          .from(isoClauseMapping)
          .orderBy(isoClauseMapping.standard, isoClauseMapping.clauseId);
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch ISO clauses" });
      }
    }),
  );

  app.get(
    "/api/iso-clauses/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      if (!requireAuth(req, res)) return;
      try {
        const [record] = await db
          .select()
          .from(isoClauseMapping)
          .where(eq(isoClauseMapping.id, req.params.id));
        if (!record) return res.status(404).json({ error: "ISO clause not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch ISO clause" });
      }
    }),
  );

  app.post(
    "/api/iso-clauses",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      if (!requireAuth(req, res)) return;
      try {
        const [created] = await db.insert(isoClauseMapping).values(req.body).returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create ISO clause" });
      }
    }),
  );

  app.patch(
    "/api/iso-clauses/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      if (!requireAuth(req, res)) return;
      try {
        const [updated] = await db
          .update(isoClauseMapping)
          .set(req.body)
          .where(eq(isoClauseMapping.id, req.params.id))
          .returning();
        if (!updated) return res.status(404).json({ error: "ISO clause not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update ISO clause" });
      }
    }),
  );

  app.delete(
    "/api/iso-clauses/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      if (!requireAuth(req, res)) return;
      try {
        const [deleted] = await db
          .delete(isoClauseMapping)
          .where(eq(isoClauseMapping.id, req.params.id))
          .returning();
        if (!deleted) return res.status(404).json({ error: "ISO clause not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete ISO clause" });
      }
    }),
  );

  // Control Clause Links

  app.get(
    "/api/control-clause-links",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(controlClauseLinks)
          .where(eq(controlClauseLinks.orgProfileId, orgProfileId))
          .orderBy(controlClauseLinks.controlId);
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch control clause links" });
      }
    }),
  );

  app.get(
    "/api/control-clause-links/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(controlClauseLinks)
          .where(
            and(
              eq(controlClauseLinks.id, req.params.id),
              eq(controlClauseLinks.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Control clause link not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch control clause link" });
      }
    }),
  );

  app.post(
    "/api/control-clause-links",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(controlClauseLinks)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create control clause link" });
      }
    }),
  );

  app.patch(
    "/api/control-clause-links/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(controlClauseLinks)
          .set(req.body)
          .where(
            and(
              eq(controlClauseLinks.id, req.params.id),
              eq(controlClauseLinks.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Control clause link not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update control clause link" });
      }
    }),
  );

  app.delete(
    "/api/control-clause-links/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(controlClauseLinks)
          .where(
            and(
              eq(controlClauseLinks.id, req.params.id),
              eq(controlClauseLinks.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Control clause link not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete control clause link" });
      }
    }),
  );

  // ============================================================================
  // Continual Improvement Register
  // ============================================================================

  app.get(
    "/api/continual-improvement",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(continualImprovementRegister)
          .where(eq(continualImprovementRegister.orgProfileId, orgProfileId))
          .orderBy(desc(continualImprovementRegister.createdAt));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch continual improvement records" });
      }
    }),
  );

  app.get(
    "/api/continual-improvement/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(continualImprovementRegister)
          .where(
            and(
              eq(continualImprovementRegister.id, req.params.id),
              eq(continualImprovementRegister.orgProfileId, orgProfileId),
            ),
          );
        if (!record)
          return res.status(404).json({ error: "Continual improvement record not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch continual improvement record" });
      }
    }),
  );

  app.post(
    "/api/continual-improvement",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(continualImprovementRegister)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create continual improvement record" });
      }
    }),
  );

  app.patch(
    "/api/continual-improvement/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(continualImprovementRegister)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(continualImprovementRegister.id, req.params.id),
              eq(continualImprovementRegister.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated)
          return res.status(404).json({ error: "Continual improvement record not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update continual improvement record" });
      }
    }),
  );

  app.delete(
    "/api/continual-improvement/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(continualImprovementRegister)
          .where(
            and(
              eq(continualImprovementRegister.id, req.params.id),
              eq(continualImprovementRegister.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted)
          return res.status(404).json({ error: "Continual improvement record not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete continual improvement record" });
      }
    }),
  );

  // ============================================================================
  // Control Effectiveness Tests
  // ============================================================================

  app.get(
    "/api/control-tests",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(controlEffectivenessTests)
          .where(eq(controlEffectivenessTests.orgProfileId, orgProfileId))
          .orderBy(desc(controlEffectivenessTests.testDate));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch control tests" });
      }
    }),
  );

  app.get(
    "/api/control-tests/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(controlEffectivenessTests)
          .where(
            and(
              eq(controlEffectivenessTests.id, req.params.id),
              eq(controlEffectivenessTests.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Control test not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch control test" });
      }
    }),
  );

  app.post(
    "/api/control-tests",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(controlEffectivenessTests)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create control test" });
      }
    }),
  );

  app.patch(
    "/api/control-tests/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(controlEffectivenessTests)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(controlEffectivenessTests.id, req.params.id),
              eq(controlEffectivenessTests.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Control test not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update control test" });
      }
    }),
  );

  app.delete(
    "/api/control-tests/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(controlEffectivenessTests)
          .where(
            and(
              eq(controlEffectivenessTests.id, req.params.id),
              eq(controlEffectivenessTests.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Control test not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete control test" });
      }
    }),
  );

  // ============================================================================
  // Evidence Snapshots
  // ============================================================================

  app.get(
    "/api/evidence-snapshots",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(evidenceSnapshots)
          .where(eq(evidenceSnapshots.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceSnapshots.snapshotDate));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch evidence snapshots" });
      }
    }),
  );

  app.get(
    "/api/evidence-snapshots/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(evidenceSnapshots)
          .where(
            and(
              eq(evidenceSnapshots.id, req.params.id),
              eq(evidenceSnapshots.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Evidence snapshot not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch evidence snapshot" });
      }
    }),
  );

  app.post(
    "/api/evidence-snapshots",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(evidenceSnapshots)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create evidence snapshot" });
      }
    }),
  );

  app.patch(
    "/api/evidence-snapshots/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(evidenceSnapshots)
          .set(req.body)
          .where(
            and(
              eq(evidenceSnapshots.id, req.params.id),
              eq(evidenceSnapshots.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Evidence snapshot not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update evidence snapshot" });
      }
    }),
  );

  app.delete(
    "/api/evidence-snapshots/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(evidenceSnapshots)
          .where(
            and(
              eq(evidenceSnapshots.id, req.params.id),
              eq(evidenceSnapshots.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Evidence snapshot not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete evidence snapshot" });
      }
    }),
  );

  // ============================================================================
  // Competence Matrix
  // ============================================================================

  app.get(
    "/api/competence-matrix",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(competenceMatrix)
          .where(eq(competenceMatrix.orgProfileId, orgProfileId))
          .orderBy(competenceMatrix.role);
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch competence matrix" });
      }
    }),
  );

  app.get(
    "/api/competence-matrix/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(competenceMatrix)
          .where(
            and(
              eq(competenceMatrix.id, req.params.id),
              eq(competenceMatrix.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Competence entry not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch competence entry" });
      }
    }),
  );

  app.post(
    "/api/competence-matrix",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(competenceMatrix)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create competence entry" });
      }
    }),
  );

  app.patch(
    "/api/competence-matrix/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(competenceMatrix)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(competenceMatrix.id, req.params.id),
              eq(competenceMatrix.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Competence entry not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update competence entry" });
      }
    }),
  );

  app.delete(
    "/api/competence-matrix/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(competenceMatrix)
          .where(
            and(
              eq(competenceMatrix.id, req.params.id),
              eq(competenceMatrix.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Competence entry not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete competence entry" });
      }
    }),
  );

  // ============================================================================
  // Communication Register
  // ============================================================================

  app.get(
    "/api/communication-register",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(communicationRegister)
          .where(eq(communicationRegister.orgProfileId, orgProfileId))
          .orderBy(desc(communicationRegister.createdAt));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch communication register" });
      }
    }),
  );

  app.get(
    "/api/communication-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(communicationRegister)
          .where(
            and(
              eq(communicationRegister.id, req.params.id),
              eq(communicationRegister.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Communication record not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch communication record" });
      }
    }),
  );

  app.post(
    "/api/communication-register",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(communicationRegister)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create communication record" });
      }
    }),
  );

  app.patch(
    "/api/communication-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(communicationRegister)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(communicationRegister.id, req.params.id),
              eq(communicationRegister.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Communication record not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update communication record" });
      }
    }),
  );

  app.delete(
    "/api/communication-register/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(communicationRegister)
          .where(
            and(
              eq(communicationRegister.id, req.params.id),
              eq(communicationRegister.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Communication record not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete communication record" });
      }
    }),
  );

  // ============================================================================
  // Internal Audit Plans
  // ============================================================================

  app.get(
    "/api/internal-audit-plans",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(internalAuditPlans)
          .where(eq(internalAuditPlans.orgProfileId, orgProfileId))
          .orderBy(desc(internalAuditPlans.createdAt));
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch internal audit plans" });
      }
    }),
  );

  app.get(
    "/api/internal-audit-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [record] = await db
          .select()
          .from(internalAuditPlans)
          .where(
            and(
              eq(internalAuditPlans.id, req.params.id),
              eq(internalAuditPlans.orgProfileId, orgProfileId),
            ),
          );
        if (!record) return res.status(404).json({ error: "Internal audit plan not found" });
        res.json(record);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch internal audit plan" });
      }
    }),
  );

  app.post(
    "/api/internal-audit-plans",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(internalAuditPlans)
          .values({ ...req.body, orgProfileId })
          .returning();
        res.status(201).json(created);
      } catch (error) {
        res.status(500).json({ error: "Failed to create internal audit plan" });
      }
    }),
  );

  app.patch(
    "/api/internal-audit-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [updated] = await db
          .update(internalAuditPlans)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(internalAuditPlans.id, req.params.id),
              eq(internalAuditPlans.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Internal audit plan not found" });
        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: "Failed to update internal audit plan" });
      }
    }),
  );

  app.delete(
    "/api/internal-audit-plans/:id",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [deleted] = await db
          .delete(internalAuditPlans)
          .where(
            and(
              eq(internalAuditPlans.id, req.params.id),
              eq(internalAuditPlans.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Internal audit plan not found" });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to delete internal audit plan" });
      }
    }),
  );

  // ============================================================================
  // Audit Certification Dashboard Stats
  // ============================================================================

  app.get(
    "/api/audit-certification/stats",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [
          soaCount,
          soaControlCount,
          mgmtReviewCount,
          capaCount,
          rtpCount,
          assetCount,
          ciCount,
          controlTestCount,
          evidenceCount,
          competenceCount,
          commCount,
          auditPlanCount,
        ] = await Promise.all([
          db
            .select({ count: count() })
            .from(statementOfApplicability)
            .where(eq(statementOfApplicability.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(soaControlEntries)
            .where(eq(soaControlEntries.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(managementReviews)
            .where(eq(managementReviews.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(capaRegister)
            .where(eq(capaRegister.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(riskTreatmentPlans)
            .where(eq(riskTreatmentPlans.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(assetRegister)
            .where(eq(assetRegister.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(continualImprovementRegister)
            .where(eq(continualImprovementRegister.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(controlEffectivenessTests)
            .where(eq(controlEffectivenessTests.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(evidenceSnapshots)
            .where(eq(evidenceSnapshots.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(competenceMatrix)
            .where(eq(competenceMatrix.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(communicationRegister)
            .where(eq(communicationRegister.orgProfileId, orgProfileId)),
          db
            .select({ count: count() })
            .from(internalAuditPlans)
            .where(eq(internalAuditPlans.orgProfileId, orgProfileId)),
        ]);

        res.json({
          statementOfApplicability: soaCount[0]?.count ?? 0,
          soaControlEntries: soaControlCount[0]?.count ?? 0,
          managementReviews: mgmtReviewCount[0]?.count ?? 0,
          capaRegister: capaCount[0]?.count ?? 0,
          riskTreatmentPlans: rtpCount[0]?.count ?? 0,
          assetRegister: assetCount[0]?.count ?? 0,
          continualImprovement: ciCount[0]?.count ?? 0,
          controlEffectivenessTests: controlTestCount[0]?.count ?? 0,
          evidenceSnapshots: evidenceCount[0]?.count ?? 0,
          competenceMatrix: competenceCount[0]?.count ?? 0,
          communicationRegister: commCount[0]?.count ?? 0,
          internalAuditPlans: auditPlanCount[0]?.count ?? 0,
        });
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch audit certification stats" });
      }
    }),
  );

  // ============================================================================
  // ISO 27001:2022 Reference Data
  // ============================================================================

  const ISO_27001_CLAUSES = [
    {
      clauseId: "4",
      clauseTitle: "Context of the organization",
      clauseDescription:
        "Understanding the organization and its context, needs and expectations of interested parties, determining the scope of the ISMS",
      clauseType: "requirement",
      theme: "Context",
    },
    {
      clauseId: "4.1",
      clauseTitle: "Understanding the organization and its context",
      clauseDescription:
        "Determine external and internal issues relevant to the ISMS purpose and strategic direction",
      clauseType: "requirement",
      theme: "Context",
      parentClauseId: "4",
    },
    {
      clauseId: "4.2",
      clauseTitle: "Understanding the needs and expectations of interested parties",
      clauseDescription: "Determine interested parties and their requirements relevant to the ISMS",
      clauseType: "requirement",
      theme: "Context",
      parentClauseId: "4",
    },
    {
      clauseId: "4.3",
      clauseTitle: "Determining the scope of the ISMS",
      clauseDescription: "Determine boundaries and applicability of the ISMS",
      clauseType: "requirement",
      theme: "Context",
      parentClauseId: "4",
    },
    {
      clauseId: "4.4",
      clauseTitle: "Information security management system",
      clauseDescription: "Establish, implement, maintain and continually improve the ISMS",
      clauseType: "requirement",
      theme: "Context",
      parentClauseId: "4",
    },
    {
      clauseId: "5",
      clauseTitle: "Leadership",
      clauseDescription:
        "Leadership commitment, policy, organizational roles, responsibilities and authorities",
      clauseType: "requirement",
      theme: "Leadership",
    },
    {
      clauseId: "5.1",
      clauseTitle: "Leadership and commitment",
      clauseDescription: "Top management shall demonstrate leadership and commitment to the ISMS",
      clauseType: "requirement",
      theme: "Leadership",
      parentClauseId: "5",
    },
    {
      clauseId: "5.2",
      clauseTitle: "Policy",
      clauseDescription: "Top management shall establish an information security policy",
      clauseType: "requirement",
      theme: "Leadership",
      parentClauseId: "5",
    },
    {
      clauseId: "5.3",
      clauseTitle: "Organizational roles, responsibilities and authorities",
      clauseDescription:
        "Top management shall assign responsibilities and authorities for ISMS roles",
      clauseType: "requirement",
      theme: "Leadership",
      parentClauseId: "5",
    },
    {
      clauseId: "6",
      clauseTitle: "Planning",
      clauseDescription:
        "Actions to address risks and opportunities, information security objectives, planning of changes",
      clauseType: "requirement",
      theme: "Planning",
    },
    {
      clauseId: "6.1",
      clauseTitle: "Actions to address risks and opportunities",
      clauseDescription: "Determine risks and opportunities, plan actions to address them",
      clauseType: "requirement",
      theme: "Planning",
      parentClauseId: "6",
    },
    {
      clauseId: "6.2",
      clauseTitle: "Information security objectives and planning to achieve them",
      clauseDescription:
        "Establish information security objectives at relevant functions and levels",
      clauseType: "requirement",
      theme: "Planning",
      parentClauseId: "6",
    },
    {
      clauseId: "6.3",
      clauseTitle: "Planning of changes",
      clauseDescription: "Changes to the ISMS shall be carried out in a planned manner",
      clauseType: "requirement",
      theme: "Planning",
      parentClauseId: "6",
    },
    {
      clauseId: "7",
      clauseTitle: "Support",
      clauseDescription: "Resources, competence, awareness, communication, documented information",
      clauseType: "requirement",
      theme: "Support",
    },
    {
      clauseId: "7.1",
      clauseTitle: "Resources",
      clauseDescription: "Determine and provide resources needed for the ISMS",
      clauseType: "requirement",
      theme: "Support",
      parentClauseId: "7",
    },
    {
      clauseId: "7.2",
      clauseTitle: "Competence",
      clauseDescription: "Determine necessary competence of persons doing work under ISMS control",
      clauseType: "requirement",
      theme: "Support",
      parentClauseId: "7",
    },
    {
      clauseId: "7.3",
      clauseTitle: "Awareness",
      clauseDescription: "Persons doing work shall be aware of the information security policy",
      clauseType: "requirement",
      theme: "Support",
      parentClauseId: "7",
    },
    {
      clauseId: "7.4",
      clauseTitle: "Communication",
      clauseDescription:
        "Determine the need for internal and external communications relevant to the ISMS",
      clauseType: "requirement",
      theme: "Support",
      parentClauseId: "7",
    },
    {
      clauseId: "7.5",
      clauseTitle: "Documented information",
      clauseDescription:
        "The ISMS shall include documented information required by the standard and determined necessary",
      clauseType: "requirement",
      theme: "Support",
      parentClauseId: "7",
    },
    {
      clauseId: "8",
      clauseTitle: "Operation",
      clauseDescription:
        "Operational planning and control, information security risk assessment, information security risk treatment",
      clauseType: "requirement",
      theme: "Operation",
    },
    {
      clauseId: "8.1",
      clauseTitle: "Operational planning and control",
      clauseDescription:
        "Plan, implement and control the processes needed to meet ISMS requirements",
      clauseType: "requirement",
      theme: "Operation",
      parentClauseId: "8",
    },
    {
      clauseId: "8.2",
      clauseTitle: "Information security risk assessment",
      clauseDescription: "Perform information security risk assessments at planned intervals",
      clauseType: "requirement",
      theme: "Operation",
      parentClauseId: "8",
    },
    {
      clauseId: "8.3",
      clauseTitle: "Information security risk treatment",
      clauseDescription: "Implement the information security risk treatment plan",
      clauseType: "requirement",
      theme: "Operation",
      parentClauseId: "8",
    },
    {
      clauseId: "9",
      clauseTitle: "Performance evaluation",
      clauseDescription:
        "Monitoring, measurement, analysis and evaluation; internal audit; management review",
      clauseType: "requirement",
      theme: "Performance",
    },
    {
      clauseId: "9.1",
      clauseTitle: "Monitoring, measurement, analysis and evaluation",
      clauseDescription:
        "Evaluate the information security performance and effectiveness of the ISMS",
      clauseType: "requirement",
      theme: "Performance",
      parentClauseId: "9",
    },
    {
      clauseId: "9.2",
      clauseTitle: "Internal audit",
      clauseDescription: "Conduct internal audits at planned intervals",
      clauseType: "requirement",
      theme: "Performance",
      parentClauseId: "9",
    },
    {
      clauseId: "9.3",
      clauseTitle: "Management review",
      clauseDescription: "Top management shall review the ISMS at planned intervals",
      clauseType: "requirement",
      theme: "Performance",
      parentClauseId: "9",
    },
    {
      clauseId: "10",
      clauseTitle: "Improvement",
      clauseDescription: "Continual improvement, nonconformity and corrective action",
      clauseType: "requirement",
      theme: "Improvement",
    },
    {
      clauseId: "10.1",
      clauseTitle: "Continual improvement",
      clauseDescription:
        "Continually improve the suitability, adequacy and effectiveness of the ISMS",
      clauseType: "requirement",
      theme: "Improvement",
      parentClauseId: "10",
    },
    {
      clauseId: "10.2",
      clauseTitle: "Nonconformity and corrective action",
      clauseDescription: "React to nonconformities and take corrective action",
      clauseType: "requirement",
      theme: "Improvement",
      parentClauseId: "10",
    },
  ];

  const ANNEX_A_CONTROLS = [
    {
      annexRef: "A.5.1",
      controlTitle: "Policies for information security",
      controlDescription:
        "Information security policy and topic-specific policies shall be defined, approved by management, published, communicated to and acknowledged by relevant personnel and relevant interested parties",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.2",
      controlTitle: "Information security roles and responsibilities",
      controlDescription:
        "Information security roles and responsibilities shall be defined and allocated",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.3",
      controlTitle: "Segregation of duties",
      controlDescription:
        "Conflicting duties and conflicting areas of responsibility shall be segregated",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.4",
      controlTitle: "Management responsibilities",
      controlDescription:
        "Management shall require all personnel to apply information security in accordance with the established information security policy",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.10",
      controlTitle: "Acceptable use of information and other associated assets",
      controlDescription:
        "Rules for the acceptable use and procedures for handling information and other associated assets shall be identified, documented and implemented",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.14",
      controlTitle: "Information transfer",
      controlDescription:
        "Information transfer rules, procedures or agreements shall be in place for all types of transfer facilities within the organization and between the organization and other parties",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.5.23",
      controlTitle: "Information security for use of cloud services",
      controlDescription:
        "Processes for acquisition, use, management and exit from cloud services shall be established in accordance with the organization's information security requirements",
      theme: "A.5 Organizational controls",
    },
    {
      annexRef: "A.6.1",
      controlTitle: "Screening",
      controlDescription:
        "Background verification checks on all candidates to become personnel shall be carried out prior to joining the organization and on an ongoing basis",
      theme: "A.6 People controls",
    },
    {
      annexRef: "A.6.2",
      controlTitle: "Terms and conditions of employment",
      controlDescription:
        "Employment contractual agreements shall state the personnel's and the organization's responsibilities for information security",
      theme: "A.6 People controls",
    },
    {
      annexRef: "A.6.3",
      controlTitle: "Information security awareness, education and training",
      controlDescription:
        "Personnel of the organization and relevant interested parties shall receive appropriate information security awareness, education and training",
      theme: "A.6 People controls",
    },
    {
      annexRef: "A.7.1",
      controlTitle: "Physical security perimeters",
      controlDescription:
        "Security perimeters shall be defined and used to protect areas that contain information and other associated assets",
      theme: "A.7 Physical controls",
    },
    {
      annexRef: "A.7.2",
      controlTitle: "Physical entry",
      controlDescription:
        "Secure areas shall be protected by appropriate entry controls and access points",
      theme: "A.7 Physical controls",
    },
    {
      annexRef: "A.7.4",
      controlTitle: "Physical security monitoring",
      controlDescription:
        "Premises shall be continuously monitored for unauthorized physical access",
      theme: "A.7 Physical controls",
    },
    {
      annexRef: "A.8.1",
      controlTitle: "User endpoint devices",
      controlDescription:
        "Information stored on, processed by or accessible via user endpoint devices shall be protected",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.2",
      controlTitle: "Privileged access rights",
      controlDescription:
        "The allocation and use of privileged access rights shall be restricted and managed",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.5",
      controlTitle: "Secure authentication",
      controlDescription:
        "Secure authentication technologies and procedures shall be established and implemented based on information access restrictions and the topic-specific policy on access control",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.7",
      controlTitle: "Protection against malware",
      controlDescription:
        "Protection against malware shall be implemented and supported by appropriate user awareness",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.9",
      controlTitle: "Configuration management",
      controlDescription:
        "Configurations, including security configurations, of hardware, software, services and networks shall be established, documented, implemented, monitored and reviewed",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.15",
      controlTitle: "Logging",
      controlDescription:
        "Logs that record activities, exceptions, faults and other relevant events shall be produced, stored, protected and analysed",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.24",
      controlTitle: "Use of cryptography",
      controlDescription:
        "Rules for the effective use of cryptography, including cryptographic key management, shall be defined and implemented",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.25",
      controlTitle: "Secure development life cycle",
      controlDescription:
        "Rules for the secure development of software and systems shall be established and applied",
      theme: "A.8 Technological controls",
    },
    {
      annexRef: "A.8.28",
      controlTitle: "Secure coding",
      controlDescription: "Secure coding principles shall be applied to software development",
      theme: "A.8 Technological controls",
    },
  ];

  // ============================================================================
  // Seed: ISO Clause Mapping (reference data)
  // ============================================================================

  async function seedIsoClausesIfEmpty(): Promise<number> {
    const existing = await db.select({ count: count() }).from(isoClauseMapping);
    if ((existing[0]?.count ?? 0) > 0) return 0;

    const clauseRecords = ISO_27001_CLAUSES.map((c) => ({
      id: crypto.randomUUID(),
      standard: "ISO 27001:2022",
      clauseId: c.clauseId,
      clauseTitle: c.clauseTitle,
      clauseDescription: c.clauseDescription,
      parentClauseId: c.parentClauseId || null,
      clauseType: c.clauseType,
      theme: c.theme,
    }));

    const annexClauses = ANNEX_A_CONTROLS.map((c) => ({
      id: crypto.randomUUID(),
      standard: "ISO 27001:2022",
      clauseId: c.annexRef,
      clauseTitle: c.controlTitle,
      clauseDescription: c.controlDescription,
      parentClauseId:
        c.annexRef.split(".").slice(0, 2).join(".") === c.annexRef
          ? null
          : c.annexRef.split(".").slice(0, 2).join("."),
      clauseType: "annex_a_control" as const,
      theme: c.theme,
    }));

    const allRecords = [...clauseRecords, ...annexClauses];
    await db.insert(isoClauseMapping).values(allRecords);
    return allRecords.length;
  }

  // ============================================================================
  // Seed: SoA with Annex A control entries
  // ============================================================================

  async function seedSoaForOrg(
    orgProfileId: string,
  ): Promise<{ soaCreated: boolean; controlsCreated: number }> {
    const existingSoa = await db
      .select()
      .from(statementOfApplicability)
      .where(eq(statementOfApplicability.orgProfileId, orgProfileId));
    if (existingSoa.length > 0) return { soaCreated: false, controlsCreated: 0 };

    const soaId = crypto.randomUUID();
    await db.insert(statementOfApplicability).values({
      id: soaId,
      orgProfileId,
      name: "ISO 27001:2022 Statement of Applicability",
      version: "1.0",
      framework: "ISO 27001:2022",
      scope:
        "Full organizational ISMS scope covering all information assets, processes, and personnel",
      status: "draft",
      notes: "Auto-generated default SoA with Annex A controls for initial ISMS setup",
    });

    const controlEntries = ANNEX_A_CONTROLS.map((c) => ({
      id: crypto.randomUUID(),
      soaId,
      orgProfileId,
      annexRef: c.annexRef,
      controlTitle: c.controlTitle,
      controlDescription: c.controlDescription,
      theme: c.theme,
      applicable: true,
      implementationStatus: "not_started",
      notes: "Pending initial assessment",
    }));

    await db.insert(soaControlEntries).values(controlEntries);
    return { soaCreated: true, controlsCreated: controlEntries.length };
  }

  // ============================================================================
  // Seed: Management Review
  // ============================================================================

  async function seedManagementReviewForOrg(orgProfileId: string): Promise<boolean> {
    const existing = await db
      .select({ count: count() })
      .from(managementReviews)
      .where(eq(managementReviews.orgProfileId, orgProfileId));
    if ((existing[0]?.count ?? 0) > 0) return false;

    const now = new Date();
    const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

    await db.insert(managementReviews).values({
      id: crypto.randomUUID(),
      orgProfileId,
      reviewNumber: "MR-2026-001",
      title: "Q1 2026 ISMS Management Review",
      reviewDate: now,
      periodStart: sixMonthsAgo,
      periodEnd: now,
      chairperson: "CISO / Information Security Manager",
      attendees: JSON.stringify(["CISO", "CTO", "DPO", "IT Manager", "Compliance Officer"]),
      statusOfPreviousActions: "Initial management review - no prior actions to review",
      changesInExternalContext:
        "New regulatory requirements under consideration; evolving threat landscape with increased ransomware attacks; supply chain security concerns",
      changesInInternalContext:
        "Organization growing, new systems being deployed, cloud migration in progress",
      feedbackOnPerformance: JSON.stringify({
        nonconformities: 0,
        correctiveActions: 0,
        monitoringResults: "Baseline metrics being established",
        auditResults: "Initial internal audit planned",
        objectiveFulfillment: "Objectives defined, measurement framework being implemented",
      }),
      feedbackFromInterestedParties:
        "No significant feedback from external interested parties at this stage",
      riskAssessmentResults:
        "Initial risk assessment completed; 3 high risks identified requiring treatment plans",
      improvementOpportunities:
        "Implement automated security monitoring; enhance employee security awareness training program; establish vendor risk management process",
      decisions: JSON.stringify([
        { decision: "Approve ISMS scope and policy", status: "approved" },
        { decision: "Allocate budget for security tooling", status: "approved" },
        { decision: "Schedule next review in 6 months", status: "approved" },
      ]),
      actionItems: JSON.stringify([
        {
          action: "Complete risk treatment plans for high risks",
          owner: "CISO",
          dueDate: "2026-04-30",
          status: "open",
        },
        {
          action: "Deploy SIEM solution",
          owner: "IT Manager",
          dueDate: "2026-06-30",
          status: "open",
        },
        {
          action: "Conduct security awareness training",
          owner: "HR",
          dueDate: "2026-03-31",
          status: "open",
        },
      ]),
      resourceRequirements:
        "Additional budget of $50,000 for security tooling; 1 FTE dedicated to ISMS management",
      improvementsApproved: "Automated vulnerability scanning, enhanced logging and monitoring",
      status: "completed",
      nextReviewDate: sixMonthsFromNow,
    });
    return true;
  }

  // ============================================================================
  // Seed: CAPA Register
  // ============================================================================

  async function seedCapaForOrg(orgProfileId: string): Promise<number> {
    const existing = await db
      .select({ count: count() })
      .from(capaRegister)
      .where(eq(capaRegister.orgProfileId, orgProfileId));
    if ((existing[0]?.count ?? 0) > 0) return 0;

    const now = new Date();
    const capaEntries = [
      {
        id: crypto.randomUUID(),
        orgProfileId,
        capaNumber: "CAPA-2026-001",
        type: "corrective",
        sourceType: "internal_audit",
        sourceDescription:
          "Internal audit finding: Access reviews not conducted quarterly as required",
        nonconformityDescription:
          "User access reviews were not performed for Q4 2025. Clause 9.2 requires regular access reviews to ensure only authorized personnel retain access to sensitive systems.",
        clauseReference: "A.5.18",
        affectedProcess: "Access Control Management",
        rootCauseMethod: "5-Why Analysis",
        rootCauseAnalysis:
          "No automated reminders were set up for quarterly access reviews. The manual tracking spreadsheet was not monitored. Responsibility was not clearly assigned.",
        rootCauseCategory: "process_gap",
        actionPlan:
          "Implement automated access review scheduling, assign clear ownership, and integrate with identity management system",
        actionSteps: JSON.stringify([
          {
            step: "Configure automated quarterly reminders",
            responsible: "IT Manager",
            status: "completed",
          },
          {
            step: "Assign access review coordinator role",
            responsible: "CISO",
            status: "in_progress",
          },
          {
            step: "Implement access certification tool integration",
            responsible: "IT Manager",
            status: "planned",
          },
        ]),
        expectedOutcome: "100% of access reviews completed on schedule with documented evidence",
        status: "in_progress",
        priority: "high",
        identifiedDate: now,
        targetCompletionDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
        verificationRequired: true,
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        capaNumber: "CAPA-2026-002",
        type: "preventive",
        sourceType: "risk_assessment",
        sourceDescription: "Risk assessment identified insufficient backup verification procedures",
        nonconformityDescription:
          "Backup restoration tests are not performed regularly. Risk of data loss if backups are corrupted or incomplete.",
        clauseReference: "A.8.13",
        affectedProcess: "Backup and Recovery",
        rootCauseMethod: "Root Cause Tree",
        rootCauseAnalysis:
          "Backup verification was ad-hoc with no formal schedule. No test restoration environment was available.",
        rootCauseCategory: "resource_gap",
        actionPlan:
          "Establish monthly backup verification schedule with automated testing in a dedicated restoration environment",
        expectedOutcome:
          "Monthly backup restoration tests with documented results and less than 4-hour RTO achieved",
        status: "open",
        priority: "medium",
        identifiedDate: now,
        targetCompletionDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
        verificationRequired: true,
      },
    ];

    await db.insert(capaRegister).values(capaEntries);
    return capaEntries.length;
  }

  // ============================================================================
  // Seed: Risk Treatment Plans
  // ============================================================================

  async function seedRiskTreatmentPlansForOrg(orgProfileId: string): Promise<number> {
    const existing = await db
      .select({ count: count() })
      .from(riskTreatmentPlans)
      .where(eq(riskTreatmentPlans.orgProfileId, orgProfileId));
    if ((existing[0]?.count ?? 0) > 0) return 0;

    const now = new Date();
    const rtpEntries = [
      {
        id: crypto.randomUUID(),
        orgProfileId,
        planNumber: "RTP-2026-001",
        riskTitle: "Unauthorized access to customer data via compromised credentials",
        riskDescription:
          "Attackers may use phishing or credential stuffing to gain unauthorized access to systems containing customer personal data, leading to a data breach.",
        inherentLikelihood: 4,
        inherentImpact: 5,
        inherentRiskLevel: "critical",
        treatmentOption: "mitigate",
        treatmentJustification:
          "Risk level is unacceptable. Multiple controls will be implemented to reduce likelihood and impact.",
        selectedControls: ["A.5.1", "A.8.2", "A.8.5", "A.8.7"],
        controlObjectives:
          "Reduce unauthorized access attempts by 95% and ensure detection within 15 minutes",
        implementationPlan:
          "Phase 1: Deploy MFA across all systems. Phase 2: Implement PAM solution. Phase 3: Deploy SIEM for real-time monitoring.",
        implementationSteps: JSON.stringify([
          {
            step: "Deploy multi-factor authentication",
            timeline: "30 days",
            status: "completed",
            owner: "IT Security",
          },
          {
            step: "Implement privileged access management",
            timeline: "60 days",
            status: "in_progress",
            owner: "IT Security",
          },
          {
            step: "Configure SIEM alerting rules",
            timeline: "90 days",
            status: "planned",
            owner: "SOC Team",
          },
        ]),
        resourcesRequired:
          "PAM license ($15,000/yr), SIEM integration effort (80 hours), Security analyst training",
        budget: "$25,000",
        residualLikelihood: 2,
        residualImpact: 3,
        residualRiskLevel: "medium",
        reviewFrequency: "quarterly",
        status: "in_progress",
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        planNumber: "RTP-2026-002",
        riskTitle: "Data loss due to inadequate backup procedures",
        riskDescription:
          "Failure or corruption of backup systems could result in permanent data loss affecting business continuity and regulatory compliance.",
        inherentLikelihood: 3,
        inherentImpact: 4,
        inherentRiskLevel: "high",
        treatmentOption: "mitigate",
        treatmentJustification:
          "Critical business data must be recoverable within defined RTO/RPO objectives.",
        selectedControls: ["A.8.13", "A.8.14"],
        controlObjectives: "Achieve RPO of 1 hour and RTO of 4 hours for all critical systems",
        implementationPlan:
          "Implement 3-2-1 backup strategy with automated verification and off-site replication",
        resourcesRequired:
          "Cloud backup solution ($8,000/yr), dedicated restoration test environment",
        budget: "$12,000",
        residualLikelihood: 1,
        residualImpact: 2,
        residualRiskLevel: "low",
        reviewFrequency: "quarterly",
        status: "draft",
      },
    ];

    await db.insert(riskTreatmentPlans).values(rtpEntries);
    return rtpEntries.length;
  }

  // ============================================================================
  // Seed: Asset Register
  // ============================================================================

  async function seedAssetRegisterForOrg(orgProfileId: string): Promise<number> {
    const existing = await db
      .select({ count: count() })
      .from(assetRegister)
      .where(eq(assetRegister.orgProfileId, orgProfileId));
    if ((existing[0]?.count ?? 0) > 0) return 0;

    const now = new Date();
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    const assetEntries = [
      {
        id: crypto.randomUUID(),
        orgProfileId,
        assetId: "ASSET-001",
        name: "Customer Database (PostgreSQL)",
        description:
          "Primary relational database storing customer PII, account details, and transaction history",
        assetType: "data",
        classification: "confidential",
        handlingRequirements:
          "Encrypted at rest and in transit. Access restricted to authorized personnel only. Regular backups with off-site replication.",
        ownerDepartment: "Engineering",
        location: "Cloud (Primary Region)",
        environment: "production",
        lifecycleStatus: "active",
        criticalityLevel: "high",
        businessProcesses: [
          "Customer onboarding",
          "Transaction processing",
          "Regulatory reporting",
        ],
        linkedControls: ["A.5.10", "A.8.1", "A.8.24"],
        nextReviewDate: oneYearFromNow,
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        assetId: "ASSET-002",
        name: "Corporate Email System",
        description:
          "Cloud-based email and collaboration platform used for internal and external communications",
        assetType: "service",
        classification: "internal",
        handlingRequirements:
          "MFA required. DLP policies enforced. Retention policy: 7 years for regulatory emails.",
        ownerDepartment: "IT Operations",
        location: "Cloud (SaaS)",
        environment: "production",
        lifecycleStatus: "active",
        criticalityLevel: "high",
        businessProcesses: [
          "Internal communication",
          "Client correspondence",
          "Contract management",
        ],
        linkedControls: ["A.5.14", "A.8.5"],
        nextReviewDate: oneYearFromNow,
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        assetId: "ASSET-003",
        name: "Employee Workstations",
        description: "Managed laptops and desktops used by employees for daily operations",
        assetType: "hardware",
        classification: "internal",
        handlingRequirements:
          "Full-disk encryption enabled. Endpoint protection deployed. Automatic OS patching. Remote wipe capability.",
        ownerDepartment: "IT Operations",
        location: "Distributed (Remote/Office)",
        environment: "production",
        lifecycleStatus: "active",
        criticalityLevel: "medium",
        businessProcesses: ["All business operations"],
        linkedControls: ["A.8.1", "A.8.7", "A.8.9"],
        nextReviewDate: oneYearFromNow,
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        assetId: "ASSET-004",
        name: "Source Code Repository",
        description:
          "Git-based version control hosting all application source code, infrastructure-as-code, and CI/CD configurations",
        assetType: "software",
        classification: "confidential",
        handlingRequirements:
          "Branch protection rules enforced. Code review required. Secrets scanning enabled. Access limited to development team.",
        ownerDepartment: "Engineering",
        location: "Cloud (SaaS)",
        environment: "production",
        lifecycleStatus: "active",
        criticalityLevel: "high",
        businessProcesses: ["Software development", "Deployment", "Change management"],
        linkedControls: ["A.8.25", "A.8.28", "A.8.9"],
        nextReviewDate: oneYearFromNow,
      },
      {
        id: crypto.randomUUID(),
        orgProfileId,
        assetId: "ASSET-005",
        name: "Network Firewall / WAF",
        description:
          "Perimeter firewall and web application firewall protecting external-facing services",
        assetType: "hardware",
        classification: "internal",
        handlingRequirements:
          "Configuration changes require change management approval. Logs forwarded to SIEM. Annual penetration testing.",
        ownerDepartment: "IT Security",
        location: "Cloud (VPC)",
        environment: "production",
        lifecycleStatus: "active",
        criticalityLevel: "high",
        businessProcesses: ["Network security", "Application security"],
        linkedControls: ["A.8.20", "A.8.21", "A.8.23"],
        nextReviewDate: oneYearFromNow,
      },
    ];

    await db.insert(assetRegister).values(assetEntries);
    return assetEntries.length;
  }

  // ============================================================================
  // Seed Endpoint: /api/audit-certification/seed (Master seed - all modules)
  // ============================================================================

  app.post(
    "/api/audit-certification/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const clausesSeeded = await seedIsoClausesIfEmpty();
        const soaResult = await seedSoaForOrg(orgProfileId);
        const mgmtReviewSeeded = await seedManagementReviewForOrg(orgProfileId);
        const capaSeeded = await seedCapaForOrg(orgProfileId);
        const rtpSeeded = await seedRiskTreatmentPlansForOrg(orgProfileId);
        const assetsSeeded = await seedAssetRegisterForOrg(orgProfileId);

        res.json({
          success: true,
          seeded: {
            isoClauses: clausesSeeded,
            soaCreated: soaResult.soaCreated,
            soaControlEntries: soaResult.controlsCreated,
            managementReview: mgmtReviewSeeded,
            capaEntries: capaSeeded,
            riskTreatmentPlans: rtpSeeded,
            assetRegisterEntries: assetsSeeded,
          },
        });
      } catch (error: any) {
        logger.error("Seed error:", error);
        res
          .status(500)
          .json({ error: "Failed to seed audit certification data", details: error?.message });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint: /api/soa/seed
  // ============================================================================

  app.post(
    "/api/soa/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedIsoClausesIfEmpty();
        const result = await seedSoaForOrg(orgProfileId);
        res.json({ success: true, seeded: result });
      } catch (error: any) {
        logger.error("SoA seed error:", error);
        res.status(500).json({ error: "Failed to seed SoA data", details: error?.message });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint: /api/management-reviews/seed
  // ============================================================================

  app.post(
    "/api/management-reviews/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const created = await seedManagementReviewForOrg(orgProfileId);
        res.json({ success: true, seeded: { managementReviewCreated: created } });
      } catch (error: any) {
        logger.error("Management review seed error:", error);
        res
          .status(500)
          .json({ error: "Failed to seed management review data", details: error?.message });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint: /api/capa/seed
  // ============================================================================

  app.post(
    "/api/capa/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const seeded = await seedCapaForOrg(orgProfileId);
        res.json({ success: true, seeded: { capaEntries: seeded } });
      } catch (error: any) {
        logger.error("CAPA seed error:", error);
        res.status(500).json({ error: "Failed to seed CAPA data", details: error?.message });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint: /api/risk-treatment-plans/seed
  // ============================================================================

  app.post(
    "/api/risk-treatment-plans/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const seeded = await seedRiskTreatmentPlansForOrg(orgProfileId);
        res.json({ success: true, seeded: { riskTreatmentPlans: seeded } });
      } catch (error: any) {
        logger.error("Risk treatment plan seed error:", error);
        res
          .status(500)
          .json({ error: "Failed to seed risk treatment plan data", details: error?.message });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint: /api/asset-register/seed
  // ============================================================================

  app.post(
    "/api/asset-register/seed",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const seeded = await seedAssetRegisterForOrg(orgProfileId);
        res.json({ success: true, seeded: { assetRegisterEntries: seeded } });
      } catch (error: any) {
        logger.error("Asset register seed error:", error);
        res
          .status(500)
          .json({ error: "Failed to seed asset register data", details: error?.message });
      }
    }),
  );
}
