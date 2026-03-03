/**
 * Compliance Content Routes
 * 
 * Handles compliance content library endpoints including:
 * - Feature areas and metadata
 * - Content generation (workbooks, policies, assessments, checklists, workflows)
 * - User progress tracking
 * - Content CRUD operations
 */

import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import { complianceContentService } from "../services/complianceContentService";
import { startEcosystemSyncScheduler } from "../ecosystemSyncScheduler";

export function registerComplianceContentRoutes(app: Express): void {
  logger.info("[Routes] Registering compliance content routes");

  // GET /api/compliance-content/feature-areas - List all feature areas with content counts
  // Sprint 3.3: Optimized to eliminate N+1 query pattern (was N queries, now 1 query with GROUP BY)
  app.get("/api/compliance-content/feature-areas", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const featureAreas = complianceContentService.getAllFeatureAreas();

    // Use optimized method that aggregates content counts in single query
    const contentCountsFromDb = await storage.getContentCountsByFeatureArea();

    // Create a map for quick lookup
    const countsMap = new Map(contentCountsFromDb.map(item => [item.featureArea, item.contentCount]));

    // Enrich with static feature area details
    const contentCounts = featureAreas.map(featureArea => ({
      featureArea,
      contentCount: countsMap.get(featureArea) || 0,
      details: complianceContentService.getAvailableContent(featureArea as any),
    }));

    res.json(contentCounts);
  }));

  // GET /api/compliance-content/metadata - Get content library summary
  app.get("/api/compliance-content/metadata", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const metadata = complianceContentService.getContentMetadata();
    res.json(metadata);
  }));

  // GET /api/compliance-content/metadata/features - List all feature areas
  app.get("/api/compliance-content/metadata/features", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const featureAreas = complianceContentService.getAllFeatureAreas();
    const featureDetails = featureAreas.map((featureArea) => ({
      id: featureArea,
      ...complianceContentService.getAvailableContent(featureArea as any),
    }));
    res.json(featureDetails);
  }));

  // GET /api/compliance-content/metadata/content-types - List content types
  app.get("/api/compliance-content/metadata/content-types", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentTypes = [
      { id: "workbook", name: "Workbook", description: "Interactive training workbooks with exercises" },
      { id: "workflow", name: "Workflow", description: "Process workflows with steps and approvals" },
      { id: "policy", name: "Policy", description: "Governance policy documents" },
      { id: "procedure", name: "Procedure", description: "Operational procedures" },
      { id: "standard", name: "Standard", description: "Compliance standards" },
      { id: "guideline", name: "Guideline", description: "Implementation guidelines" },
      { id: "assessment", name: "Assessment", description: "Compliance assessments and reviews" },
      { id: "checklist", name: "Checklist", description: "Compliance checklists" },
      { id: "template", name: "Template", description: "Document templates" },
    ];
    res.json(contentTypes);
  }));

  // GET /api/compliance-content/metadata/summary - Get content availability summary
  // Sprint 3.3: Optimized to eliminate N+1 query pattern (was N queries + filtering, now 1 query with aggregation)
  app.get("/api/compliance-content/metadata/summary", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const featureAreas = complianceContentService.getAllFeatureAreas();

    // Use optimized method that aggregates content by type in single query
    const summaryFromDb = await storage.getContentSummaryByFeatureArea();

    // Create a map for quick lookup
    const summaryMap = new Map(summaryFromDb.map(item => [item.featureArea, item]));

    // Enrich with static feature area metadata
    const summary = featureAreas.map(featureArea => {
      const dbData = summaryMap.get(featureArea) || {
        contentCount: 0,
        workbookCount: 0,
        policyCount: 0,
        assessmentCount: 0,
        checklistCount: 0,
        workflowCount: 0,
      };
      const availableContent = complianceContentService.getAvailableContent(featureArea as any);

      return {
        featureArea,
        name: availableContent.name,
        regulation: availableContent.regulation,
        contentCount: dbData.contentCount,
        workbookCount: dbData.workbookCount,
        policyCount: dbData.policyCount,
        assessmentCount: dbData.assessmentCount,
        checklistCount: dbData.checklistCount,
        workflowCount: dbData.workflowCount,
      };
    });

    const totalContent = summary.reduce((acc, s) => acc + s.contentCount, 0);
    res.json({
      totalFeatureAreas: featureAreas.length,
      totalContent,
      featureAreas: summary,
    });
  }));

  // GET /api/compliance-content/user/progress - Get all user progress across all content
  app.get("/api/compliance-content/user/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    const progress = await storage.getUserAllProgress(user.id);
    res.json(progress);
  }));

  // GET /api/compliance-content/feature/:featureArea - Get content by feature area
  app.get("/api/compliance-content/feature/:featureArea", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea } = req.params;
    const { contentType } = req.query;
    const content = await storage.getContentByFeature(featureArea, contentType as string | undefined);
    res.json(content);
  }));

  // GET /api/compliance-content/type/:contentType - Get content by type
  app.get("/api/compliance-content/type/:contentType", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { contentType } = req.params;
    const content = await storage.getContentByType(contentType);
    res.json(content);
  }));

  // GET /api/compliance-content/my-progress - Get all user's progress
  app.get("/api/compliance-content/my-progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    const progress = await storage.getUserAllProgress(user.id);
    res.json(progress);
  }));

  // POST /api/compliance-content/seed - Seed default content library
  app.post("/api/compliance-content/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    const featureAreas = complianceContentService.getAllFeatureAreas();
    const results: Record<string, any> = {};
    
    for (const featureArea of featureAreas) {
      results[featureArea] = await complianceContentService.generateFullContentSuite(
        featureArea as any,
        organizationId
      );
    }
    
    res.status(201).json({
      message: "Content library seeded successfully",
      featureAreasSeeded: featureAreas.length,
      results,
    });
  }));

  // Content Generation Routes
  // POST /api/compliance-content/generate/workbook - Generate workbook
  app.post("/api/compliance-content/generate/workbook", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, topic, organizationId } = req.body;
    
    if (!featureArea || !topic) {
      res.status(400).json({ error: "featureArea and topic are required" });
      return;
    }
    
    const content = await complianceContentService.generateWorkbook(featureArea, topic, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/policy - Generate policy document
  app.post("/api/compliance-content/generate/policy", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, level, organizationId } = req.body;
    
    if (!featureArea || !level) {
      res.status(400).json({ error: "featureArea and level are required" });
      return;
    }
    
    const content = await complianceContentService.generatePolicyDocument(featureArea, level, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/assessment - Generate assessment
  app.post("/api/compliance-content/generate/assessment", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, assessmentType, organizationId } = req.body;
    
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    
    const content = await complianceContentService.generateAssessment(featureArea, assessmentType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/checklist - Generate checklist
  app.post("/api/compliance-content/generate/checklist", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, checklistType, organizationId } = req.body;
    
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    
    const content = await complianceContentService.generateChecklist(featureArea, checklistType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/workflow - Generate workflow
  app.post("/api/compliance-content/generate/workflow", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, processType, organizationId } = req.body;
    
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    
    const content = await complianceContentService.generateWorkflow(featureArea, processType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/full-suite - Generate all content for feature
  app.post("/api/compliance-content/generate/full-suite", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, organizationId } = req.body;
    
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    
    const suite = await complianceContentService.generateFullContentSuite(featureArea, organizationId);
    res.status(201).json(suite);
  }));

  // Checklist Item Routes (non-parameterized paths first)
  // PATCH /api/compliance-content/checklist-items/:itemId - Update checklist item
  app.patch("/api/compliance-content/checklist-items/:itemId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const itemId = parseInt(req.params.itemId);
    if (isNaN(itemId)) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }
    
    const existingItem = await storage.getComplianceChecklistItem(itemId);
    if (!existingItem) {
      res.status(404).json({ error: "Checklist item not found" });
      return;
    }
    
    const updated = await storage.updateComplianceChecklistItem(itemId, req.body);
    res.json(updated);
  }));

  // DELETE /api/compliance-content/checklist-items/:itemId - Delete checklist item
  app.delete("/api/compliance-content/checklist-items/:itemId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const itemId = parseInt(req.params.itemId);
    if (isNaN(itemId)) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }
    
    const existingItem = await storage.getComplianceChecklistItem(itemId);
    if (!existingItem) {
      res.status(404).json({ error: "Checklist item not found" });
      return;
    }
    
    const deleted = await storage.deleteComplianceChecklistItem(itemId);
    res.json({ success: deleted });
  }));

  // Content Library Routes
  // GET /api/compliance-content - List all content
  app.get("/api/compliance-content", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, contentType, status, organizationId } = req.query;
    
    let content;
    if (featureArea && typeof featureArea === 'string') {
      content = await storage.getContentByFeature(
        featureArea,
        typeof contentType === 'string' ? contentType : undefined
      );
    } else if (contentType && typeof contentType === 'string') {
      content = await storage.getContentByType(contentType);
    } else {
      content = await storage.getAllBlockchainComplianceContent(
        typeof organizationId === 'string' ? parseInt(organizationId) : undefined
      );
    }
    
    // Filter by status if provided
    if (status && typeof status === 'string') {
      content = content.filter((item: any) => item.status === status);
    }
    
    res.json(content);
  }));

  // GET /api/compliance-content/:id - Get specific content
  app.get("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const content = await storage.getBlockchainComplianceContent(id);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    res.json(content);
  }));

  // POST /api/compliance-content - Create custom content
  app.post("/api/compliance-content", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const content = await storage.createBlockchainComplianceContent(req.body);
    res.status(201).json(content);
  }));

  // PATCH /api/compliance-content/:id - Update content
  app.patch("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const existing = await storage.getBlockchainComplianceContent(id);
    if (!existing) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const updated = await storage.updateBlockchainComplianceContent(id, req.body);
    res.json(updated);
  }));

  // DELETE /api/compliance-content/:id - Delete content
  app.delete("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const existing = await storage.getBlockchainComplianceContent(id);
    if (!existing) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const deleted = await storage.deleteBlockchainComplianceContent(id);
    res.json({ success: deleted });
  }));

  // Progress Tracking Routes
  // GET /api/compliance-content/:id/progress - Get user's progress on content
  app.get("/api/compliance-content/:id/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const progress = await storage.getUserProgress(user.id, contentId);
    if (!progress) {
      res.json({ contentId, status: "not_started", progress: 0 });
      return;
    }
    
    res.json(progress);
  }));

  // POST /api/compliance-content/:id/progress - Start/update progress
  app.post("/api/compliance-content/:id/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    // Check if content exists
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    // Check for existing progress
    const existingProgress = await storage.getUserProgress(user.id, contentId);
    
    if (existingProgress) {
      // Update existing progress
      const updated = await storage.updateComplianceWorkbookProgress(existingProgress.id, {
        ...req.body,
        lastAccessedAt: new Date(),
      });
      res.json(updated);
    } else {
      // Create new progress
      const newProgress = await storage.createComplianceWorkbookProgress({
        userId: user.id,
        contentId,
        organizationId: content.organizationId,
        status: "in_progress",
        progressPercentage: 0,
        ...req.body,
      });
      res.status(201).json(newProgress);
    }
  }));

  // PATCH /api/compliance-content/:id/progress - Update progress
  app.patch("/api/compliance-content/:id/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const existingProgress = await storage.getUserProgress(user.id, contentId);
    if (!existingProgress) {
      res.status(404).json({ error: "Progress not found. Use POST to start progress." });
      return;
    }
    
    const updated = await storage.updateComplianceWorkbookProgress(existingProgress.id, {
      ...req.body,
      lastAccessedAt: new Date(),
    });
    res.json(updated);
  }));

  // POST /api/compliance-content/:id/complete - Mark content as completed
  app.post("/api/compliance-content/:id/complete", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const user = req.user as any;
    if (!user?.id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const existingProgress = await storage.getUserProgress(user.id, contentId);
    if (existingProgress) {
      const updated = await storage.updateComplianceWorkbookProgress(existingProgress.id, {
        completionPercentage: 100,
        completedAt: new Date(),
        lastAccessedAt: new Date(),
      });
      res.json(updated);
      return;
    }
    
    const progress = await storage.createComplianceWorkbookProgress({
      userId: user.id,
      organizationId: user.organizationId || 0,
      contentId,
      progressData: {},
      completionPercentage: 100,
      completedAt: new Date(),
    });
    res.status(201).json(progress);
  }));

  // GET /api/compliance-content/:id/checklist-items - Get checklist items for content
  app.get("/api/compliance-content/:id/checklist-items", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const items = await storage.getChecklistItems(contentId);
    res.json(items);
  }));

  // POST /api/compliance-content/:id/checklist-items - Add checklist item
  app.post("/api/compliance-content/:id/checklist-items", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.id);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    // Verify content exists
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const item = await storage.createComplianceChecklistItem({
      contentId,
      ...req.body,
    });
    res.status(201).json(item);
  }));

  // ═══════════════════════════════════════════════════════════════════════════
  // iXBRL White Paper Service - MiCA Compliance
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/ixbrl/white-papers - List white papers for organization
  app.get("/api/ixbrl/white-papers", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const whitePapers = await storage.getIxbrlWhitePapers(organizationId);
    res.json(whitePapers);
  }));

  // POST /api/ixbrl/white-papers - Create new white paper
  app.post("/api/ixbrl/white-papers", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const { title, contentJson, esmaVersion, taxonomyVersion } = req.body;
    
    if (!title) {
      res.status(400).json({ error: "Title is required" });
      return;
    }
    
    const whitePaper = await storage.createIxbrlWhitePaper({
      organizationId,
      title,
      contentJson: contentJson || {},
      esmaVersion: esmaVersion || "2024-01",
      taxonomyVersion: taxonomyVersion || "ESMA-ESEF-2024",
    });
    
    res.status(201).json(whitePaper);
  }));

  // GET /api/ixbrl/white-papers/:id - Get white paper by ID
  app.get("/api/ixbrl/white-papers/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    res.json(whitePaper);
  }));

  // PUT /api/ixbrl/white-papers/:id - Update white paper
  app.put("/api/ixbrl/white-papers/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, contentJson, esmaVersion, taxonomyVersion } = req.body;
    
    const existing = await storage.getIxbrlWhitePaper(id);
    if (!existing) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    if (existing.status !== "draft" && existing.status !== "validated") {
      res.status(400).json({ error: "Cannot update white paper in current status: " + existing.status });
      return;
    }
    
    const updated = await storage.updateIxbrlWhitePaper(id, {
      title: title || existing.title,
      contentJson: contentJson !== undefined ? contentJson : existing.contentJson,
      esmaVersion: esmaVersion || existing.esmaVersion,
      taxonomyVersion: taxonomyVersion || existing.taxonomyVersion,
      status: "draft",
    });
    
    res.json(updated);
  }));


  // DELETE /api/ixbrl/white-papers/:id - Delete white paper
  app.delete("/api/ixbrl/white-papers/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const existing = await storage.getIxbrlWhitePaper(id);
    if (!existing) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    if (existing.status === "submitted" || existing.status === "approved") {
      res.status(400).json({ error: "Cannot delete white paper in status: " + existing.status });
      return;
    }
    
    const deleted = await storage.deleteIxbrlWhitePaper(id);
    res.json({ success: deleted, id });
  }));

  // PATCH /api/ixbrl/white-papers/:id - Partial update white paper
  app.patch("/api/ixbrl/white-papers/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    
    const existing = await storage.getIxbrlWhitePaper(id);
    if (!existing) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    if (existing.status === "submitted" || existing.status === "approved") {
      res.status(400).json({ error: "Cannot update white paper in status: " + existing.status });
      return;
    }
    
    const allowedFields = ["title", "contentJson", "esmaVersion", "taxonomyVersion", "esmaNodeId", "xbrlTags", "submissionDate", "expiryDate"];
    const filteredUpdates: Record<string, any> = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }
    
    if (Object.keys(filteredUpdates).length > 0) {
      filteredUpdates.status = "draft";
      filteredUpdates.version = (existing.version || 1) + 1;
    }
    
    const updated = await storage.updateIxbrlWhitePaper(id, filteredUpdates);
    res.json(updated);
  }));

  // GET /api/ixbrl/white-papers/:id/export - Export as iXBRL file
  app.get("/api/ixbrl/white-papers/:id/export", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    if (!whitePaper.ixbrlDocument) {
      const ixbrlDocument = await ixbrlService.generateIxbrlDocument(id);
      res.setHeader("Content-Type", "application/xhtml+xml");
      res.setHeader("Content-Disposition", `attachment; filename="${whitePaper.title.replace(/[^a-zA-Z0-9]/g, "_")}_MiCA_WhitePaper.xhtml"`);
      res.send(ixbrlDocument);
      return;
    }
    
    res.setHeader("Content-Type", "application/xhtml+xml");
    res.setHeader("Content-Disposition", `attachment; filename="${whitePaper.title.replace(/[^a-zA-Z0-9]/g, "_")}_MiCA_WhitePaper.xhtml"`);
    res.send(whitePaper.ixbrlDocument);
  }));

  // GET /api/ixbrl/white-papers/:id/validation-runs - Get validation run history
  app.get("/api/ixbrl/white-papers/:id/validation-runs", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    const runs = await storage.getIxbrlValidationRuns(id);
    res.json({
      whitePaperId: id,
      runs,
      total: runs.length,
    });
  }));

  // GET /api/ixbrl/taxonomy - Get ESMA taxonomy reference structure
  app.get("/api/ixbrl/taxonomy", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const taxonomyNodes = ixbrlService.getEsmaTaxonomyNodes();
    res.json(taxonomyNodes);
  }));

  // GET /api/ixbrl/validation-history - Get validation history for organization
  app.get("/api/ixbrl/validation-history", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const history = await storage.getValidationHistory(organizationId);
    res.json(history);
  }));

  // POST /api/ixbrl/seed-demo - Seed demo iXBRL white papers
  app.post("/api/ixbrl/seed-demo", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    
    const demoWhitePapers = [
      {
        organizationId,
        title: "EuroStable Coin (EUSC) White Paper",
        status: "validated" as const,
        version: 1,
        esmaNodeId: "ESMA-2024-WP-001",
        esmaVersion: "2024-01",
        taxonomyVersion: "ESMA-ESEF-2024",
        contentJson: {
          projectName: "EuroStable Coin",
          issuerName: "Digital Assets Europe GmbH",
          issuerAddress: "Kaiserstrasse 42, 60329 Frankfurt am Main, Germany",
          cryptoAssetType: "e_money_token",
          tokenSymbol: "EUSC",
          totalSupply: "500000000",
          consensus: "Proof of Authority with multi-signature validation by regulated custodians",
          rights: ["Redemption at par value", "1:1 backing by EUR reserves", "Transfer to any ERC-20 compatible wallet"],
          risks: ["Regulatory changes affecting EMT status", "Counterparty risk from reserve custodians", "Smart contract vulnerability risk", "Liquidity risk during market stress"],
          fees: ["0.1% transaction fee", "No redemption fee for amounts over 10,000 EUR", "Monthly custody fee 0.05%"],
          redemption: "Holders may redeem tokens at any time at 1:1 EUR value through the official portal. Processing within 2 business days.",
          complaintsProcedure: "Submit complaints via support@digital-assets-europe.de or portal. Response within 5 business days. Escalation to BaFin if unresolved.",
          environmentalImpact: "Network uses energy-efficient PoA consensus. Annual energy usage under 50 MWh. Carbon neutral through certified offsets."
        },
        xbrlTags: { "mica:AssetType": "EMT", "mica:Jurisdiction": "DE" },
        submissionDate: "2025-01-15",
        expiryDate: "2027-01-15",
      },
      {
        organizationId,
        title: "CryptoGov DAO Utility Token",
        status: "draft" as const,
        version: 2,
        esmaVersion: "2024-01",
        taxonomyVersion: "ESMA-ESEF-2024",
        contentJson: {
          projectName: "CryptoGov DAO",
          issuerName: "CryptoGov Foundation",
          issuerAddress: "Baarerstrasse 78, 6300 Zug, Switzerland",
          cryptoAssetType: "utility_token",
          tokenSymbol: "CGOV",
          totalSupply: "100000000",
          consensus: "Ethereum Proof of Stake (Layer 2 - Arbitrum)",
          rights: ["Governance voting rights", "Protocol fee sharing", "Access to premium features"],
          risks: ["Regulatory uncertainty", "Market volatility", "Smart contract bugs"],
          fees: ["2% transfer fee to treasury", "Gas fees on Ethereum L2"],
          redemption: "Tokens may be sold on supported DEXs. No issuer redemption obligation for utility tokens.",
          complaintsProcedure: "Community governance forum and Discord support channel.",
          environmentalImpact: "Uses Arbitrum L2 with minimal energy footprint."
        },
        xbrlTags: { "mica:AssetType": "UtilityToken", "mica:Jurisdiction": "CH" },
      },
      {
        organizationId,
        title: "RealAsset Tokenized Real Estate Fund",
        status: "submitted" as const,
        version: 1,
        esmaNodeId: "ESMA-2024-WP-042",
        esmaVersion: "2024-01",
        taxonomyVersion: "ESMA-ESEF-2024",
        contentJson: {
          projectName: "RealAsset Token",
          issuerName: "RealAsset Management S.A.",
          issuerAddress: "12 Rue de la Liberte, 2930 Luxembourg",
          cryptoAssetType: "asset_referenced_token",
          tokenSymbol: "RAST",
          totalSupply: "10000000",
          consensus: "Polygon PoS with off-chain asset verification",
          rights: ["Proportional ownership in real estate portfolio", "Quarterly dividend distributions", "Voting on property acquisitions"],
          risks: ["Real estate market fluctuations", "Illiquidity of underlying assets", "Currency risk", "Regulatory changes", "Counterparty default risk"],
          fees: ["1.5% annual management fee", "0.5% redemption fee", "Performance fee 20% above hurdle rate"],
          redemption: "Quarterly redemption windows. 30-day notice required. Subject to fund liquidity.",
          complaintsProcedure: "Dedicated investor relations team. CSSF as supervisory authority for escalation.",
          environmentalImpact: "Portfolio includes LEED-certified buildings. ESG compliance monitored quarterly."
        },
        xbrlTags: { "mica:AssetType": "ART", "mica:Jurisdiction": "LU" },
        submittedAt: new Date("2025-01-10"),
        submissionDate: "2025-01-10",
        expiryDate: "2027-01-10",
        ncaCode: "LU-CSSF",
        ncaSubmissionRef: "LU-CSSF-2025-0142-ART",
      },
    ];
    
    const created = [];
    for (const wp of demoWhitePapers) {
      const paper = await storage.createIxbrlWhitePaper(wp as any);
      created.push(paper);
    }
    
    res.json({ success: true, created: created.length, whitePapers: created });
  }));
  // POST /api/ixbrl/white-papers/:id/validate - Trigger validation
  app.post("/api/ixbrl/white-papers/:id/validate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    const result = await ixbrlService.validateAgainstEsmaTaxonomy(id);
    res.json({
      whitePaperId: id,
      passed: result.passed,
      failed: result.failed,
      warnings: result.warnings,
      isValid: result.failed === 0,
      results: result.results,
    });
  }));

  // POST /api/ixbrl/white-papers/:id/generate - Generate iXBRL document
  app.post("/api/ixbrl/white-papers/:id/generate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    const ixbrlDocument = await ixbrlService.generateIxbrlDocument(id);
    res.json({
      whitePaperId: id,
      documentLength: ixbrlDocument.length,
      document: ixbrlDocument,
    });
  }));

  // POST /api/ixbrl/white-papers/:id/submit - Submit to NCA
  app.post("/api/ixbrl/white-papers/:id/submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { ncaCode } = req.body;
    
    if (!ncaCode) {
      res.status(400).json({ error: "NCA code is required", validCodes: Object.keys(ixbrlService.getNcaCodes()) });
      return;
    }
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    try {
      const result = await ixbrlService.submitToNca(id, ncaCode);
      res.json({
        whitePaperId: id,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/ixbrl/white-papers/:id/validations - Get validation results
  app.get("/api/ixbrl/white-papers/:id/validations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const whitePaper = await storage.getIxbrlWhitePaper(id);
    if (!whitePaper) {
      res.status(404).json({ error: "White paper not found" });
      return;
    }
    
    const validations = await storage.getIxbrlValidationResults(id);
    res.json({
      whitePaperId: id,
      validations,
      summary: {
        total: validations.length,
        passed: validations.filter(v => v.status === "pass").length,
        failed: validations.filter(v => v.status === "fail").length,
        warnings: validations.filter(v => v.status === "warning").length,
      },
    });
  }));

  // GET /api/ixbrl/nca-codes - Get available NCA codes
  app.get("/api/ixbrl/nca-codes", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    res.json(ixbrlService.getNcaCodes());
  }));

  // GET /api/ixbrl/taxonomy-rules - Get ESMA taxonomy rules
  app.get("/api/ixbrl/taxonomy-rules", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    res.json(ixbrlService.getEsmaTaxonomyRules());
  }));


  // ═══════════════════════════════════════════════════════════════════════════
  // CARF/DAC8 TAX REPORTING ROUTES
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/carf/reports - List all CARF reports for organization
  app.get("/api/carf/reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const reports = await storage.getCarfReports(organizationId);
    res.json(reports);
  }));

  // POST /api/carf/reports - Create new CARF report
  app.post("/api/carf/reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const { reportingPeriod, jurisdiction, filingDeadline } = req.body;
    
    if (!reportingPeriod || !jurisdiction) {
      res.status(400).json({ error: "reportingPeriod and jurisdiction are required" });
      return;
    }
    
    const report = await storage.createCarfReport({
      organizationId,
      reportingPeriod,
      jurisdiction,
      filingDeadline: filingDeadline ? new Date(filingDeadline) : null,
      status: "draft",
    });
    res.status(201).json(report);
  }));

  // GET /api/carf/reports/:id - Get specific CARF report
  app.get("/api/carf/reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    res.json(report);
  }));

  // PUT /api/carf/reports/:id - Update CARF report
  app.put("/api/carf/reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { reportingPeriod, jurisdiction, filingDeadline, status } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const updated = await storage.updateCarfReport(id, {
      ...(reportingPeriod && { reportingPeriod }),
      ...(jurisdiction && { jurisdiction }),
      ...(filingDeadline && { filingDeadline: new Date(filingDeadline) }),
      ...(status && { status }),
    });
    res.json(updated);
  }));

  // GET /api/carf/reports/:id/transactions - Get transactions for report
  app.get("/api/carf/reports/:id/transactions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const transactions = await storage.getCarfTransactions(id);
    res.json(transactions);
  }));

  // POST /api/carf/reports/:id/transactions - Add transaction to report
  app.post("/api/carf/reports/:id/transactions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { transactionHash, transactionType, assetType, amount, fiatValue, fiatCurrency, counterpartyVasp, counterpartyWallet, timestamp, blockNumber, chainId, reportable, costBasis, gainLoss, holdingPeriod } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    if (!transactionType || !assetType || !amount || !fiatValue || !fiatCurrency || !timestamp) {
      res.status(400).json({ error: "transactionType, assetType, amount, fiatValue, fiatCurrency, and timestamp are required" });
      return;
    }
    
    const transaction = await storage.createCarfTransaction({
      reportId: id,
      transactionHash,
      transactionType,
      assetType,
      amount: amount.toString(),
      fiatValue: fiatValue.toString(),
      fiatCurrency,
      counterpartyVasp,
      counterpartyWallet,
      timestamp: new Date(timestamp),
      blockNumber,
      chainId,
      reportable: reportable !== false,
      costBasis: costBasis?.toString(),
      gainLoss: gainLoss?.toString(),
      holdingPeriod,
    });
    res.status(201).json(transaction);
  }));

  // POST /api/carf/reports/:id/calculate - Calculate tax obligations
  app.post("/api/carf/reports/:id/calculate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfService.calculateTaxableEvents(id);
      res.json({
        reportId: id,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/carf/reports/:id/generate - Generate DAC8 XML report
  app.post("/api/carf/reports/:id/generate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const xml = await carfService.generateDac8Report(id);
      res.json({
        reportId: id,
        documentLength: xml.length,
        document: xml,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/carf/reports/:id/submit - Submit report to tax authority
  app.post("/api/carf/reports/:id/submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { jurisdiction } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfService.submitToTaxAuthority(id, jurisdiction || report.jurisdiction);
      res.json({
        reportId: id,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/carf/reports/:id/obligations - Get tax obligations for report
  app.get("/api/carf/reports/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const obligations = await storage.getCarfTaxObligations(id);
    res.json(obligations);
  }));

  // GET /api/carf/jurisdictions - Get supported jurisdictions
  app.get("/api/carf/jurisdictions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    res.json(carfService.getSupportedJurisdictions());
  }));

  // GET /api/carf/reports/:id/users - List reportable users for report
  app.get("/api/carf/reports/:id/users", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    const users = await storage.getCarfReportableUsers(id);
    res.json(users);
  }));

  // GET /api/carf/reports/:id/export - Export DAC8 XML for submission
  app.get("/api/carf/reports/:id/export", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const xml = await carfTaxService.generateCARFXml(id);
      res.setHeader("Content-Type", "application/xml");
      res.setHeader("Content-Disposition", `attachment; filename="carf-dac8-${report.jurisdiction}-${report.reportingPeriod}.xml"`);
      res.send(xml);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }));

  // GET /api/carf/deadlines - Get jurisdiction deadlines
  app.get("/api/carf/deadlines", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const deadlines = carfTaxService.getJurisdictionDeadlines();
    res.json(deadlines);
  }));

  // POST /api/carf/reports/:id/validate - Validate DAC8 compliance
  app.post("/api/carf/reports/:id/validate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfTaxService.validateDac8Compliance(id);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }));


  // ═══════════════════════════════════════════════════════════════════════════
  // EXECUTIVE LIABILITY SERVICE - MiCA Article 91 Personal Accountability
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/executive-liability/profiles - List all executive profiles for organization
  app.get("/api/executive-liability/profiles", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const organizationId = req.query.organizationId as string;
    if (!organizationId) {
      res.status(400).json({ error: "organizationId is required" });
      return;
    }
    const profiles = await storage.getExecutiveProfiles(organizationId);
    res.json(profiles);
  }));

  // POST /api/executive-liability/profiles - Create new executive profile
  app.post("/api/executive-liability/profiles", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId, userId, name, title, responsibilities, certifications } = req.body;
    if (!organizationId || !name || !title) {
      res.status(400).json({ error: "organizationId, name, and title are required" });
      return;
    }
    const profile = await storage.createExecutiveProfile({
      organizationId,
      userId,
      name,
      title,
      responsibilities: responsibilities || [],
      certifications: certifications || [],
    });
    res.status(201).json(profile);
  }));

  // GET /api/executive-liability/profiles/:id - Get specific executive profile
  app.get("/api/executive-liability/profiles/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    res.json(profile);
  }));

  // PUT /api/executive-liability/profiles/:id - Update executive profile
  app.put("/api/executive-liability/profiles/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, title, responsibilities, certifications, userId } = req.body;
    const profile = await storage.updateExecutiveProfile(id, {
      ...(name && { name }),
      ...(title && { title }),
      ...(responsibilities && { responsibilities }),
      ...(certifications && { certifications }),
      ...(userId && { userId }),
    });
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    res.json(profile);
  }));

  // GET /api/executive-liability/profiles/:id/obligations - Get obligations for executive
  app.get("/api/executive-liability/profiles/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    const obligations = await storage.getExecutiveObligations(id);
    res.json(obligations);
  }));

  // POST /api/executive-liability/profiles/:id/obligations - Create obligation for executive
  app.post("/api/executive-liability/profiles/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { obligationType, description, dueDate, status, evidenceUrl } = req.body;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    if (!obligationType || !description || !dueDate) {
      res.status(400).json({ error: "obligationType, description, and dueDate are required" });
      return;
    }
    const obligation = await storage.createExecutiveObligation({
      executiveId: id,
      obligationType,
      description,
      dueDate: new Date(dueDate),
      status: status || "pending",
      evidenceUrl,
    });
    res.status(201).json(obligation);
  }));

  // PUT /api/executive-liability/obligations/:id - Update obligation
  app.put("/api/executive-liability/obligations/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, completedAt, evidenceUrl, description, dueDate } = req.body;
    const obligation = await storage.updateExecutiveObligation(id, {
      ...(status && { status }),
      ...(completedAt && { completedAt: new Date(completedAt) }),
      ...(evidenceUrl && { evidenceUrl }),
      ...(description && { description }),
      ...(dueDate && { dueDate: new Date(dueDate) }),
    });
    if (!obligation) {
      res.status(404).json({ error: "Obligation not found" });
      return;
    }
    res.json(obligation);
  }));

  // GET /api/executive-liability/profiles/:id/incidents - Get incidents for executive
  app.get("/api/executive-liability/profiles/:id/incidents", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    const incidents = await storage.getLiabilityIncidents(id);
    res.json(incidents);
  }));

  // POST /api/executive-liability/profiles/:id/incidents - Create incident for executive
  app.post("/api/executive-liability/profiles/:id/incidents", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { incidentType, severity, description, regulatoryReference, status } = req.body;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    if (!incidentType || !severity || !description) {
      res.status(400).json({ error: "incidentType, severity, and description are required" });
      return;
    }
    const incident = await storage.createLiabilityIncident({
      executiveId: id,
      incidentType,
      severity,
      description,
      regulatoryReference,
      status: status || "open",
    });
    res.status(201).json(incident);
  }));

  // PUT /api/executive-liability/incidents/:id - Update incident
  app.put("/api/executive-liability/incidents/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, resolutionNotes, resolvedAt } = req.body;
    const incident = await storage.updateLiabilityIncident(id, {
      ...(status && { status }),
      ...(resolutionNotes && { resolutionNotes }),
      ...(resolvedAt && { resolvedAt: new Date(resolvedAt) }),
    });
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    res.json(incident);
  }));

  // GET /api/executive-liability/profiles/:id/attestations - Get attestations for executive
  app.get("/api/executive-liability/profiles/:id/attestations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    const attestations = await storage.getComplianceAttestations(id);
    res.json(attestations);
  }));

  // POST /api/executive-liability/profiles/:id/attest - Create attestation for executive
  app.post("/api/executive-liability/profiles/:id/attest", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { attestationType, period, statement, expiresAt } = req.body;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    if (!attestationType || !period || !statement) {
      res.status(400).json({ error: "attestationType, period, and statement are required" });
      return;
    }
    const attestation = await storage.createComplianceAttestation({
      executiveId: id,
      attestationType,
      period,
      statement,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    });
    res.status(201).json(attestation);
  }));

  // POST /api/executive-liability/profiles/:id/assess - Run risk assessment for executive
  app.post("/api/executive-liability/profiles/:id/assess", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    try {
      const assessment = await executiveLiabilityService.assessRiskLevel(id);
      res.json(assessment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/executive-liability/profiles/:id/report - Generate attestation report
  app.get("/api/executive-liability/profiles/:id/report", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const profile = await storage.getExecutiveProfile(id);
    if (!profile) {
      res.status(404).json({ error: "Executive profile not found" });
      return;
    }
    try {
      const report = await executiveLiabilityService.generateAttestationReport(id);
      res.json(report);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/executive-liability/seed - Seed sample executive liability data
  app.post("/api/executive-liability/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    if (!organizationId) {
      res.status(400).json({ error: "organizationId is required" });
      return;
    }
    try {
      const result = await executiveLiabilityService.seedExecutiveLiabilityData(organizationId);
      res.status(201).json({
        message: "Executive liability data seeded successfully",
        counts: {
          profiles: result.profiles.length,
          obligations: result.obligations.length,
          incidents: result.incidents.length,
          attestations: result.attestations.length,
        },
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // ═══════════════════════════════════════════════════════════════════════════
  // EXECUTIVE LIABILITY V2 - Enhanced MiCA Article 91 Routes
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/executive-liability/v2/profiles - List all enhanced liability profiles
  app.get("/api/executive-liability/v2/profiles", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.query;
    if (!organizationId || typeof organizationId !== 'string') {
      res.status(400).json({ error: "organizationId query parameter is required" });
      return;
    }
    const profiles = await storage.getExecutiveLiabilityProfiles(organizationId);
    res.json(profiles);
  }));

  // POST /api/executive-liability/v2/profiles - Create enhanced liability profile
  app.post("/api/executive-liability/v2/profiles", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId, executiveId, name, role, responsibilities, certifications } = req.body;
    if (!organizationId || !executiveId || !name || !role) {
      res.status(400).json({ error: "organizationId, executiveId, name, and role are required" });
      return;
    }
    const profile = await storage.createExecutiveLiabilityProfile({
      organizationId,
      executiveId,
      name,
      role,
      responsibilities: responsibilities || [],
      certifications: certifications || [],
    });
    res.status(201).json(profile);
  }));

  // GET /api/executive-liability/v2/profiles/:id - Get specific enhanced profile
  app.get("/api/executive-liability/v2/profiles/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    res.json(profile);
  }));

  // PATCH /api/executive-liability/v2/profiles/:id - Update enhanced profile
  app.patch("/api/executive-liability/v2/profiles/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { name, role, responsibilities, certifications, liabilityScore } = req.body;
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    const updated = await storage.updateExecutiveLiabilityProfile(req.params.id, {
      ...(name && { name }),
      ...(role && { role }),
      ...(responsibilities && { responsibilities }),
      ...(certifications && { certifications }),
      ...(liabilityScore !== undefined && { liabilityScore }),
    });
    res.json(updated);
  }));

  // GET /api/executive-liability/v2/profiles/:id/obligations - Get compliance obligations
  app.get("/api/executive-liability/v2/profiles/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    const obligations = await storage.getExecutiveComplianceObligations(req.params.id);
    res.json(obligations);
  }));

  // POST /api/executive-liability/v2/profiles/:id/obligations - Create compliance obligation
  app.post("/api/executive-liability/v2/profiles/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { obligationType, description, dueDate, evidenceRequired } = req.body;
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    if (!obligationType || !description || !dueDate) {
      res.status(400).json({ error: "obligationType, description, and dueDate are required" });
      return;
    }
    const obligation = await storage.createExecutiveComplianceObligation({
      profileId: req.params.id,
      obligationType,
      description,
      dueDate: new Date(dueDate),
      evidenceRequired,
    });
    res.status(201).json(obligation);
  }));

  // PATCH /api/executive-liability/v2/obligations/:id - Update compliance obligation
  app.patch("/api/executive-liability/v2/obligations/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { status, evidenceProvided, description, dueDate } = req.body;
    const obligation = await storage.getExecutiveComplianceObligation(req.params.id);
    if (!obligation) {
      res.status(404).json({ error: "Compliance obligation not found" });
      return;
    }
    const updated = await storage.updateExecutiveComplianceObligation(req.params.id, {
      ...(status && { status }),
      ...(evidenceProvided && { evidenceProvided }),
      ...(description && { description }),
      ...(dueDate && { dueDate: new Date(dueDate) }),
    });
    res.json(updated);
  }));

  // GET /api/executive-liability/v2/profiles/:id/events - Get liability events
  app.get("/api/executive-liability/v2/profiles/:id/events", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    const events = await storage.getExecutiveLiabilityEvents(req.params.id);
    res.json(events);
  }));

  // POST /api/executive-liability/v2/profiles/:id/events - Create liability event
  app.post("/api/executive-liability/v2/profiles/:id/events", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { eventType, severity, description } = req.body;
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    if (!eventType || !severity || !description) {
      res.status(400).json({ error: "eventType, severity, and description are required" });
      return;
    }
    const event = await storage.createExecutiveLiabilityEvent({
      profileId: req.params.id,
      eventType,
      severity,
      description,
    });
    res.status(201).json(event);
  }));

  // GET /api/executive-liability/v2/dashboard - Aggregate metrics dashboard
  app.get("/api/executive-liability/v2/dashboard", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.query;
    if (!organizationId || typeof organizationId !== 'string') {
      res.status(400).json({ error: "organizationId query parameter is required" });
      return;
    }
    try {
      const dashboard = await executiveLiabilityService.generateDashboardMetrics(organizationId);
      res.json(dashboard);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/executive-liability/v2/profiles/:id/recalculate-score - Recalculate liability score
  app.post("/api/executive-liability/v2/profiles/:id/recalculate-score", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    try {
      const result = await executiveLiabilityService.calculateEnhancedLiabilityScore(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/executive-liability/v2/upcoming-deadlines - Check upcoming deadlines
  app.get("/api/executive-liability/v2/upcoming-deadlines", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { daysAhead } = req.query;
    const days = daysAhead ? parseInt(daysAhead as string) : 30;
    try {
      const deadlines = await executiveLiabilityService.checkUpcomingDeadlines(days);
      res.json(deadlines);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/executive-liability/v2/profiles/:id/compliance-report - Generate compliance report
  app.get("/api/executive-liability/v2/profiles/:id/compliance-report", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const profile = await storage.getExecutiveLiabilityProfile(req.params.id);
    if (!profile) {
      res.status(404).json({ error: "Executive liability profile not found" });
      return;
    }
    try {
      const report = await executiveLiabilityService.generateComplianceReport(req.params.id);
      res.json(report);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/executive-liability/v2/seed - Seed enhanced executive liability data
  app.post("/api/executive-liability/v2/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    if (!organizationId) {
      res.status(400).json({ error: "organizationId is required" });
      return;
    }
    try {
      const result = await executiveLiabilityService.seedEnhancedLiabilityData(organizationId);
      res.status(201).json({
        message: "Enhanced executive liability data seeded successfully",
        counts: {
          profiles: result.profiles.length,
          obligations: result.obligations.length,
          events: result.events.length,
        },
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));


  // ═══════════════════════════════════════════════════════════════════════════
  // NCA PASSPORT TRACKER - EU MiCA Multi-Jurisdiction Passporting
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/nca-passport/applications - List all passport applications for organization
  app.get("/api/nca-passport/applications", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.query;
    if (!organizationId || typeof organizationId !== 'string') {
      res.status(400).json({ error: "organizationId query parameter is required" });
      return;
    }
    const applications = await storage.getNcaPassportApplications(organizationId);
    res.json(applications);
  }));

  // POST /api/nca-passport/applications - Create a new passport application
  app.post("/api/nca-passport/applications", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId, homeNca, hostNcas, serviceTypes, notes } = req.body;
    if (!organizationId || !homeNca) {
      res.status(400).json({ error: "organizationId and homeNca are required" });
      return;
    }
    
    const validation = await ncaPassportService.validateApplication({
      organizationId,
      homeNca,
      hostNcas,
      serviceTypes,
    });
    
    if (!validation.isValid) {
      res.status(400).json({ 
        error: "Validation failed", 
        errors: validation.errors,
        warnings: validation.warnings 
      });
      return;
    }
    
    const application = await storage.createNcaPassportApplication({
      organizationId,
      homeNca,
      hostNcas: hostNcas || [],
      serviceTypes: serviceTypes || [],
      notes,
      status: "draft",
    });
    
    res.status(201).json({
      application,
      warnings: validation.warnings,
    });
  }));

  // GET /api/nca-passport/applications/:id - Get application details
  app.get("/api/nca-passport/applications/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const application = await storage.getNcaPassportApplication(req.params.id);
    if (!application) {
      res.status(404).json({ error: "Application not found" });
      return;
    }
    
    const processingEstimate = await ncaPassportService.estimateProcessingTime(application.hostNcas || []);
    
    res.json({
      ...application,
      processingEstimate,
    });
  }));

  // PATCH /api/nca-passport/applications/:id - Update application
  app.patch("/api/nca-passport/applications/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const existing = await storage.getNcaPassportApplication(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Application not found" });
      return;
    }
    
    if (existing.status !== "draft") {
      res.status(400).json({ error: "Only draft applications can be modified" });
      return;
    }
    
    const { homeNca, hostNcas, serviceTypes, notes } = req.body;
    const updated = await storage.updateNcaPassportApplication(req.params.id, {
      ...(homeNca && { homeNca }),
      ...(hostNcas && { hostNcas }),
      ...(serviceTypes && { serviceTypes }),
      ...(notes !== undefined && { notes }),
    });
    
    res.json(updated);
  }));

  // GET /api/nca-passport/applications/:id/notifications - Get notifications for application
  app.get("/api/nca-passport/applications/:id/notifications", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const application = await storage.getNcaPassportApplication(req.params.id);
    if (!application) {
      res.status(404).json({ error: "Application not found" });
      return;
    }
    
    const notifications = await storage.getNcaPassportNotifications(req.params.id);
    res.json(notifications);
  }));

  // POST /api/nca-passport/applications/:id/submit - Submit application to home NCA
  app.post("/api/nca-passport/applications/:id/submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const application = await ncaPassportService.submitApplication(req.params.id);
      res.json({
        message: "Application submitted successfully",
        application,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/nca-passport/ncas - List all NCAs with requirements
  app.get("/api/nca-passport/ncas", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const ncas = await ncaPassportService.getNcaRequirements();
    res.json(ncas);
  }));

  // GET /api/nca-passport/ncas/:code - Get specific NCA details
  app.get("/api/nca-passport/ncas/:code", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const nca = await ncaPassportService.getNcaByCode(req.params.code);
    if (!nca) {
      res.status(404).json({ error: "NCA not found" });
      return;
    }
    res.json(nca);
  }));

  // GET /api/nca-passport/dashboard - Passporting overview dashboard
  app.get("/api/nca-passport/dashboard", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.query;
    if (!organizationId || typeof organizationId !== 'string') {
      res.status(400).json({ error: "organizationId query parameter is required" });
      return;
    }
    
    const dashboard = await ncaPassportService.getDashboard(organizationId);
    res.json(dashboard);
  }));

  // POST /api/nca-passport/estimate-processing - Estimate processing time for host NCAs
  app.post("/api/nca-passport/estimate-processing", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { hostNcas } = req.body;
    if (!hostNcas || !Array.isArray(hostNcas) || hostNcas.length === 0) {
      res.status(400).json({ error: "hostNcas array is required" });
      return;
    }
    
    const estimate = await ncaPassportService.estimateProcessingTime(hostNcas);
    res.json(estimate);
  }));

  // POST /api/nca-passport/seed - Seed NCA requirements and sample data
  app.post("/api/nca-passport/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    
    await ncaPassportService.seedNcaRequirements();
    
    if (organizationId) {
      await ncaPassportService.seedSampleApplications(organizationId);
    }
    
    const ncas = await ncaPassportService.getNcaRequirements();
    
    res.status(201).json({
      message: "NCA passport data seeded successfully",
      ncaCount: ncas.length,
    });
  }));

  // Initialize ecosystem sync scheduler
  startEcosystemSyncScheduler();

  // =====================================
  // BLOCKCHAIN COMPLIANCE CONTENT ROUTES
  // =====================================

  // Content Discovery Routes (static paths first)
  
  // GET /api/compliance-content/features - List all feature areas
  app.get("/api/compliance-content/features", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const featureAreas = complianceContentService.getAllFeatureAreas();
    res.json({ featureAreas });
  }));

  // GET /api/compliance-content/metadata - Get content availability summary
  app.get("/api/compliance-content/metadata", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const metadata = complianceContentService.getContentMetadata();
    res.json({ metadata });
  }));

  // GET /api/compliance-content/progress - Get user's progress across all content
  app.get("/api/compliance-content/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    const progress = await storage.getUserAllProgress(userId);
    res.json(progress);
  }));

  // GET /api/compliance-content/features/:featureArea - Get available content for feature
  app.get("/api/compliance-content/features/:featureArea", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea } = req.params;
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea as any)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = complianceContentService.getAvailableContent(featureArea as any);
    res.json(content);
  }));

  // Content Generation Routes
  
  // POST /api/compliance-content/generate/workbook - Generate workbook
  app.post("/api/compliance-content/generate/workbook", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, topic, organizationId } = req.body;
    if (!featureArea || !topic) {
      res.status(400).json({ error: "featureArea and topic are required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generateWorkbook(featureArea, topic, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/policy - Generate policy document
  app.post("/api/compliance-content/generate/policy", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, level, organizationId } = req.body;
    if (!featureArea || !level) {
      res.status(400).json({ error: "featureArea and level are required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const validLevels = ["policy", "standard", "procedure", "guideline", "work_instruction"];
    if (!validLevels.includes(level)) {
      res.status(400).json({ error: `Invalid level. Valid levels: ${validLevels.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generatePolicyDocument(featureArea, level, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/assessment - Generate assessment
  app.post("/api/compliance-content/generate/assessment", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, assessmentType, organizationId } = req.body;
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generateAssessment(featureArea, assessmentType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/checklist - Generate checklist
  app.post("/api/compliance-content/generate/checklist", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, checklistType, organizationId } = req.body;
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generateChecklist(featureArea, checklistType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/workflow - Generate workflow
  app.post("/api/compliance-content/generate/workflow", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, processType, organizationId } = req.body;
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generateWorkflow(featureArea, processType, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/generate/full-suite - Generate all content for feature
  app.post("/api/compliance-content/generate/full-suite", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, organizationId } = req.body;
    if (!featureArea) {
      res.status(400).json({ error: "featureArea is required" });
      return;
    }
    const validAreas = complianceContentService.getAllFeatureAreas();
    if (!validAreas.includes(featureArea)) {
      res.status(400).json({ error: `Invalid feature area. Valid areas: ${validAreas.join(", ")}` });
      return;
    }
    const content = await complianceContentService.generateFullContentSuite(featureArea, organizationId);
    res.status(201).json(content);
  }));

  // POST /api/compliance-content/seed-all - Seed all content templates
  app.post("/api/compliance-content/seed-all", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    const featureAreas = complianceContentService.getAllFeatureAreas();
    const results: Record<string, any> = {};
    
    for (const area of featureAreas) {
      results[area] = await complianceContentService.generateFullContentSuite(area, organizationId);
    }
    
    res.status(201).json({
      message: "All compliance content seeded successfully",
      featureAreasSeeded: featureAreas.length,
      results,
    });
  }));

  // POST /api/blockchain-compliance-content/seed - Seed comprehensive blockchain compliance content
  app.post("/api/blockchain-compliance-content/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.body;
    const { seedBlockchainComplianceContent } = await import("../seeds/blockchainComplianceContentSeed");
    const summary = await seedBlockchainComplianceContent(organizationId);
    res.status(201).json({
      message: "Blockchain compliance content seeded successfully",
      summary,
    });
  }));

  // POST /api/blockchain-compliance-content/seed/:featureArea - Seed content for a specific feature area
  app.post("/api/blockchain-compliance-content/seed/:featureArea", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea } = req.params;
    const { organizationId } = req.body;
    const { seedSingleFeatureArea, getAvailableFeatureAreas } = await import("../seeds/blockchainComplianceContentSeed");
    
    const validAreas = getAvailableFeatureAreas();
    if (!validAreas.includes(featureArea as any)) {
      return res.status(400).json({ 
        error: `Invalid feature area. Valid options: ${validAreas.join(", ")}` 
      });
    }
    
    const result = await seedSingleFeatureArea(featureArea as any, organizationId);
    res.status(201).json({
      message: `Content for ${featureArea} seeded successfully`,
      result,
    });
  }));

  // GET /api/blockchain-compliance-content/expected-count - Get expected content count
  app.get("/api/blockchain-compliance-content/expected-count", asyncHandler(async (req: Request, res: Response) => {
    const { getExpectedContentCount } = await import("../seeds/blockchainComplianceContentSeed");
    res.json(getExpectedContentCount());
  }));

  // Content Management Routes
  
  // GET /api/compliance-content - List all content with optional filters
  app.get("/api/compliance-content", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, contentType, status, organizationId } = req.query;
    
    let content;
    if (featureArea) {
      content = await storage.getContentByFeature(featureArea as string, contentType as string | undefined);
    } else if (contentType) {
      content = await storage.getContentByType(contentType as string);
    } else {
      content = await storage.getAllBlockchainComplianceContent(organizationId ? parseInt(organizationId as string) : undefined);
    }
    
    if (status) {
      content = content.filter((c: any) => c.status === status);
    }
    
    res.json(content);
  }));

  // GET /api/compliance-content/:id - Get specific content
  app.get("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    const content = await storage.getBlockchainComplianceContent(id);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    res.json(content);
  }));

  // POST /api/compliance-content - Create new content
  app.post("/api/compliance-content", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { featureArea, contentType, title, description, content, documentHierarchyLevel, status, version, regulatoryReferences, tags, estimatedCompletionMinutes, organizationId } = req.body;
    
    if (!featureArea || !contentType || !title) {
      res.status(400).json({ error: "featureArea, contentType, and title are required" });
      return;
    }
    
    const newContent = await storage.createBlockchainComplianceContent({
      featureArea,
      contentType,
      title,
      description,
      content,
      documentHierarchyLevel,
      status: status || "draft",
      version: version || "1.0",
      regulatoryReferences,
      tags,
      estimatedCompletionMinutes,
      organizationId: organizationId || null,
    });
    
    res.status(201).json(newContent);
  }));

  // PATCH /api/compliance-content/:id - Update content
  app.patch("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const existing = await storage.getBlockchainComplianceContent(id);
    if (!existing) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const updated = await storage.updateBlockchainComplianceContent(id, req.body);
    res.json(updated);
  }));

  // DELETE /api/compliance-content/:id - Delete content
  app.delete("/api/compliance-content/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const existing = await storage.getBlockchainComplianceContent(id);
    if (!existing) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    await storage.deleteBlockchainComplianceContent(id);
    res.status(204).send();
  }));

  // Workbook Progress Routes
  
  // GET /api/compliance-content/:contentId/progress - Get user's progress on specific content
  app.get("/api/compliance-content/:contentId/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.contentId);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const progress = await storage.getUserContentProgress(userId, contentId);
    if (!progress) {
      res.json({ started: false, completionPercentage: 0 });
      return;
    }
    res.json(progress);
  }));

  // POST /api/compliance-content/:contentId/progress - Start/update progress
  app.post("/api/compliance-content/:contentId/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.contentId);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const userId = (req as any).user?.id;
    const organizationId = (req as any).user?.organizationId || req.body.organizationId;
    
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const existing = await storage.getUserContentProgress(userId, contentId);
    if (existing) {
      const updated = await storage.updateComplianceWorkbookProgress(existing.id, {
        progressData: req.body.progressData || existing.progressData,
        completionPercentage: req.body.completionPercentage || existing.completionPercentage,
        completedAt: req.body.completionPercentage === 100 ? new Date() : null,
      });
      res.json(updated);
      return;
    }
    
    const progress = await storage.createComplianceWorkbookProgress({
      userId,
      organizationId: organizationId || 0,
      contentId,
      progressData: req.body.progressData || {},
      completionPercentage: req.body.completionPercentage || 0,
    });
    
    res.status(201).json(progress);
  }));

  // PATCH /api/compliance-content/:contentId/progress - Update progress data
  app.patch("/api/compliance-content/:contentId/progress", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.contentId);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    
    const existing = await storage.getUserContentProgress(userId, contentId);
    if (!existing) {
      res.status(404).json({ error: "Progress not found. Use POST to start progress." });
      return;
    }
    
    const updated = await storage.updateComplianceWorkbookProgress(existing.id, {
      ...req.body,
      completedAt: req.body.completionPercentage === 100 ? new Date() : existing.completedAt,
    });
    
    res.json(updated);
  }));

  // Checklist Items Routes
  
  // GET /api/compliance-content/:contentId/checklist-items - Get checklist items for content
  app.get("/api/compliance-content/:contentId/checklist-items", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.contentId);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const items = await storage.getChecklistItems(contentId);
    res.json(items);
  }));

  // POST /api/compliance-content/:contentId/checklist-items - Add checklist item
  app.post("/api/compliance-content/:contentId/checklist-items", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const contentId = parseInt(req.params.contentId);
    if (isNaN(contentId)) {
      res.status(400).json({ error: "Invalid content ID" });
      return;
    }
    
    const content = await storage.getBlockchainComplianceContent(contentId);
    if (!content) {
      res.status(404).json({ error: "Content not found" });
      return;
    }
    
    const { itemOrder, category, title, description, requiresEvidence, evidenceType, regulatoryRef, isRequired } = req.body;
    
    if (!category || !title) {
      res.status(400).json({ error: "category and title are required" });
      return;
    }
    
    const existingItems = await storage.getChecklistItems(contentId);
    const order = itemOrder ?? (existingItems.length + 1);
    
    const item = await storage.createComplianceChecklistItem({
      contentId,
      itemOrder: order,
      category,
      title,
      description,
      requiresEvidence: requiresEvidence ?? false,
      evidenceType,
      regulatoryRef,
      isRequired: isRequired ?? true,
    });
    
    res.status(201).json(item);
  }));

  // PATCH /api/compliance-content/checklist-items/:itemId - Update checklist item
  app.patch("/api/compliance-content/checklist-items/:itemId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const itemId = parseInt(req.params.itemId);
    if (isNaN(itemId)) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }
    
    const existing = await storage.getComplianceChecklistItem(itemId);
    if (!existing) {
      res.status(404).json({ error: "Checklist item not found" });
      return;
    }
    
    const updated = await storage.updateComplianceChecklistItem(itemId, req.body);
    res.json(updated);
  }));

  // DELETE /api/compliance-content/checklist-items/:itemId - Delete checklist item
  app.delete("/api/compliance-content/checklist-items/:itemId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const itemId = parseInt(req.params.itemId);
    if (isNaN(itemId)) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }
    
    const existing = await storage.getComplianceChecklistItem(itemId);
    if (!existing) {
      res.status(404).json({ error: "Checklist item not found" });
      return;
    }
    
    await storage.deleteComplianceChecklistItem(itemId);
    res.status(204).send();
  }));

}
