import type { Express, Request, Response } from "express";
import { storage } from "../../storage";
import { isAuthenticated, requireRole, validateBody } from "../shared/middleware";
import { logger } from "../../logger";
import { asyncHandler } from "../../asyncHandler";
import { friaEngine } from "../../assessment-engines/friaEngine";
import { traigaEngine } from "../../assessment-engines/traigaEngine";
import { ndpaCarEngine } from "../../assessment-engines/ndpaCarEngine";
import { genericEngine } from "../../assessment-engines/genericEngine";
import {
  insertEuFriaAssessmentSchema,
  insertTexasTraigaReportSchema,
  insertTexasTcdpaAssessmentSchema,
  insertNdpaComplianceAuditReturnSchema,
  insertNdpaDtiaAssessmentSchema,
  insertSaudiPdplAssessmentSchema,
  insertChinaCacAssessmentSchema,
  insertIndiaDpdpaAssessmentSchema,
} from "@shared/schema";

export function registerJurisdictionalRoutes(app: Express): void {
  // ============================================================================
  // 1. EU FRIA (Art. 27 EU AI Act)
  // ============================================================================
  app.get(
    "/api/jurisdictional/eu-fria",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getEuFriaAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/eu-fria/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getEuFriaAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "FRIA assessment not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/eu-fria/pre-populate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { aiiaId, dpiaId } = req.body;
      try {
        const prePopulated = await friaEngine.prePopulate({ aiiaId, dpiaId });
        res.json(prePopulated);
      } catch (error: any) {
        logger.error("Error pre-populating FRIA:", error);
        res.status(500).json({ error: error.message || "Failed to pre-populate FRIA" });
      }
    }),
  );

  app.post(
    "/api/jurisdictional/eu-fria",
    isAuthenticated,
    validateBody(insertEuFriaAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createEuFriaAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/eu-fria/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateEuFriaAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "FRIA assessment not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 2. Texas TRAIGA (Texas Gov. Code 2054.603)
  // ============================================================================
  app.get(
    "/api/jurisdictional/texas-traiga",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getTexasTraigaReports();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/texas-traiga/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getTexasTraigaReport(req.params.id);
      if (!record) return res.status(404).json({ error: "TRAIGA report not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/texas-traiga/pre-populate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { aiiaId } = req.body;
      try {
        const prePopulated = await traigaEngine.prePopulate({ aiiaId });
        res.json(prePopulated);
      } catch (error: any) {
        logger.error("Error pre-populating TRAIGA:", error);
        res.status(500).json({ error: error.message || "Failed to pre-populate TRAIGA" });
      }
    }),
  );

  app.post(
    "/api/jurisdictional/texas-traiga",
    isAuthenticated,
    validateBody(insertTexasTraigaReportSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createTexasTraigaReport(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/texas-traiga/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateTexasTraigaReport(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "TRAIGA report not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 3. Texas TCDPA (Texas Bus. & Com. Code Ch. 541)
  // ============================================================================
  app.get(
    "/api/jurisdictional/texas-tcdpa",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getTexasTcdpaAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/texas-tcdpa/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getTexasTcdpaAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "TCDPA assessment not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/texas-tcdpa",
    isAuthenticated,
    validateBody(insertTexasTcdpaAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createTexasTcdpaAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/texas-tcdpa/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateTexasTcdpaAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "TCDPA assessment not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 4. Nigeria NDPA CAR (Nigeria Data Protection Act)
  // ============================================================================
  app.get(
    "/api/jurisdictional/ndpa-car",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getNdpaComplianceAuditReturns();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/ndpa-car/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getNdpaComplianceAuditReturn(req.params.id);
      if (!record) return res.status(404).json({ error: "NDPA CAR not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/ndpa-car",
    isAuthenticated,
    validateBody(insertNdpaComplianceAuditReturnSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createNdpaComplianceAuditReturn(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/ndpa-car/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const existing = await storage.getNdpaComplianceAuditReturn(id);
      if (!existing) return res.status(404).json({ error: "NDPA CAR not found" });

      // Handle DPCO workflow logic via engine
      const updatedData = ndpaCarEngine.processStatusTransition(existing, req.body);

      const record = await storage.updateNdpaComplianceAuditReturn(id, updatedData);
      res.json(record);
    }),
  );

  // ============================================================================
  // 5. Nigeria NDPA DTIA
  // ============================================================================
  app.get(
    "/api/jurisdictional/ndpa-dtia",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getNdpaDtiaAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/ndpa-dtia/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getNdpaDtiaAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "NDPA DTIA not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/ndpa-dtia",
    isAuthenticated,
    validateBody(insertNdpaDtiaAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createNdpaDtiaAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/ndpa-dtia/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateNdpaDtiaAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "NDPA DTIA not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 6. Saudi Arabia PDPL
  // ============================================================================
  app.get(
    "/api/jurisdictional/saudi-pdpl",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getSaudiPdplAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/saudi-pdpl/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getSaudiPdplAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "Saudi PDPL assessment not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/saudi-pdpl",
    isAuthenticated,
    validateBody(insertSaudiPdplAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createSaudiPdplAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/saudi-pdpl/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateSaudiPdplAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "Saudi PDPL assessment not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 7. China CAC
  // ============================================================================
  app.get(
    "/api/jurisdictional/china-cac",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getChinaCacAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/china-cac/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getChinaCacAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "China CAC assessment not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/china-cac",
    isAuthenticated,
    validateBody(insertChinaCacAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createChinaCacAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/china-cac/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateChinaCacAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "China CAC assessment not found" });
      res.json(record);
    }),
  );

  // ============================================================================
  // 8. India DPDPA
  // ============================================================================
  app.get(
    "/api/jurisdictional/india-dpdpa",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const records = await storage.getIndiaDpdpaAssessments();
      res.json(records);
    }),
  );

  app.get(
    "/api/jurisdictional/india-dpdpa/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.getIndiaDpdpaAssessment(req.params.id);
      if (!record) return res.status(404).json({ error: "India DPDPA assessment not found" });
      res.json(record);
    }),
  );

  app.post(
    "/api/jurisdictional/india-dpdpa",
    isAuthenticated,
    validateBody(insertIndiaDpdpaAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.createIndiaDpdpaAssessment(req.body);
      res.status(201).json(record);
    }),
  );

  app.patch(
    "/api/jurisdictional/india-dpdpa/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const record = await storage.updateIndiaDpdpaAssessment(req.params.id, req.body);
      if (!record) return res.status(404).json({ error: "India DPDPA assessment not found" });
      res.json(record);
    }),
  );
}
