import { Router, Request, Response } from "express";
import { cocService } from "../services/cocService";
import { generateCocSubmissionPdf } from "../services/cocPdfExportService";
import { upload, getDocumentMetadata, getDocumentPath } from "../services/documentStorageService";
import {
  insertCodeOfConductDraftSchema,
  insertCocSectionSchema,
  insertCocSignatorySchema,
  insertDpaEngagementSchema,
  insertStakeholderConsultationSchema,
  insertMonitoringBodyCandidateSchema,
} from "@shared/schema";
import { z } from "zod";
import { isAuthenticated, requirePlatformRole, rateLimit, validateBody } from "./shared/middleware";
import fs from "fs";

const router = Router();

router.get("/drafts", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const drafts = await cocService.getDrafts();
    res.json(drafts);
  } catch (error) {
    console.error("Error fetching CoC drafts:", error);
    res.status(500).json({ error: "Failed to fetch drafts" });
  }
});

router.post("/drafts", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertCodeOfConductDraftSchema), async (req: Request, res: Response) => {
  try {
    const draft = await cocService.createDraft(req.body);
    res.status(201).json(draft);
  } catch (error) {
    console.error("Error creating CoC draft:", error);
    res.status(500).json({ error: "Failed to create draft" });
  }
});

router.post("/drafts/generate", isAuthenticated, requirePlatformRole(), rateLimit(5), async (req: Request, res: Response) => {
  try {
    const result = await cocService.generateBlockchainCoCDraft();
    res.status(201).json(result);
  } catch (error) {
    console.error("Error generating blockchain CoC draft:", error);
    res.status(500).json({ error: "Failed to generate draft" });
  }
});

router.get("/drafts/:id", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const result = await cocService.getDraftWithSections(req.params.id);
    if (!result) {
      return res.status(404).json({ error: "Draft not found" });
    }
    res.json(result);
  } catch (error) {
    console.error("Error fetching CoC draft:", error);
    res.status(500).json({ error: "Failed to fetch draft" });
  }
});

router.put("/drafts/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertCodeOfConductDraftSchema.partial()), async (req: Request, res: Response) => {
  try {
    const draft = await cocService.updateDraft(req.params.id, req.body);
    if (!draft) {
      return res.status(404).json({ error: "Draft not found" });
    }
    res.json(draft);
  } catch (error) {
    console.error("Error updating CoC draft:", error);
    res.status(500).json({ error: "Failed to update draft" });
  }
});

router.delete("/drafts/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.deleteDraft(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting CoC draft:", error);
    res.status(500).json({ error: "Failed to delete draft" });
  }
});

router.post("/drafts/:id/submit", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    const { monitoringBody } = req.body;
    if (!monitoringBody) {
      return res.status(400).json({ error: "Monitoring body is required" });
    }
    const draft = await cocService.submitDraft(req.params.id, monitoringBody);
    if (!draft) {
      return res.status(404).json({ error: "Draft not found" });
    }
    res.json(draft);
  } catch (error) {
    console.error("Error submitting CoC draft:", error);
    res.status(500).json({ error: "Failed to submit draft" });
  }
});

router.get("/drafts/:id/export-pdf", isAuthenticated, requirePlatformRole(), rateLimit(5), async (req: Request, res: Response) => {
  try {
    const cocId = req.params.id;
    const includeDpa = req.query.includeDpa !== "false";
    const includeStakeholders = req.query.includeStakeholders !== "false";
    const includeMonitoringBodies = req.query.includeMonitoringBodies !== "false";
    const language = (req.query.language as "en" | "fr") || "en";

    const pdfBuffer = await generateCocSubmissionPdf(cocId, {
      includeDpaEngagements: includeDpa,
      includeStakeholders,
      includeMonitoringBodies,
      language,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="coc-submission-${cocId}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error exporting CoC PDF:", error);
    res.status(500).json({ error: "Failed to export PDF" });
  }
});

router.get("/drafts/:id/sections", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const sections = await cocService.getSections(req.params.id);
    res.json(sections);
  } catch (error) {
    console.error("Error fetching CoC sections:", error);
    res.status(500).json({ error: "Failed to fetch sections" });
  }
});

router.post("/drafts/:id/sections", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    const data = insertCocSectionSchema.parse({
      ...req.body,
      cocId: req.params.id
    });
    const section = await cocService.createSection(data);
    res.status(201).json(section);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid request data", details: error.errors });
    } else {
      console.error("Error creating CoC section:", error);
      res.status(500).json({ error: "Failed to create section" });
    }
  }
});

router.put("/sections/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertCocSectionSchema.partial()), async (req: Request, res: Response) => {
  try {
    const section = await cocService.updateSection(req.params.id, req.body);
    if (!section) {
      return res.status(404).json({ error: "Section not found" });
    }
    res.json(section);
  } catch (error) {
    console.error("Error updating CoC section:", error);
    res.status(500).json({ error: "Failed to update section" });
  }
});

router.delete("/sections/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.deleteSection(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting CoC section:", error);
    res.status(500).json({ error: "Failed to delete section" });
  }
});

router.get("/signatories", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const cocId = req.query.cocId as string | undefined;
    const signatories = await cocService.getSignatories(cocId);
    res.json(signatories);
  } catch (error) {
    console.error("Error fetching signatories:", error);
    res.status(500).json({ error: "Failed to fetch signatories" });
  }
});

router.post("/signatories", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertCocSignatorySchema), async (req: Request, res: Response) => {
  try {
    const signatory = await cocService.addSignatory(req.body);
    res.status(201).json(signatory);
  } catch (error) {
    console.error("Error adding signatory:", error);
    res.status(500).json({ error: "Failed to add signatory" });
  }
});

router.put("/signatories/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertCocSignatorySchema.partial()), async (req: Request, res: Response) => {
  try {
    const signatory = await cocService.updateSignatory(req.params.id, req.body);
    if (!signatory) {
      return res.status(404).json({ error: "Signatory not found" });
    }
    res.json(signatory);
  } catch (error) {
    console.error("Error updating signatory:", error);
    res.status(500).json({ error: "Failed to update signatory" });
  }
});

router.delete("/signatories/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.removeSignatory(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error removing signatory:", error);
    res.status(500).json({ error: "Failed to remove signatory" });
  }
});

// DPA Engagement routes
router.get("/dpa-engagements", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const cocId = req.query.cocId as string | undefined;
    const engagements = await cocService.getDpaEngagements(cocId);
    res.json(engagements);
  } catch (error) {
    console.error("Error fetching DPA engagements:", error);
    res.status(500).json({ error: "Failed to fetch DPA engagements" });
  }
});

router.post("/dpa-engagements", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertDpaEngagementSchema), async (req: Request, res: Response) => {
  try {
    const engagement = await cocService.createDpaEngagement(req.body);
    res.status(201).json(engagement);
  } catch (error) {
    console.error("Error creating DPA engagement:", error);
    res.status(500).json({ error: "Failed to create DPA engagement" });
  }
});

router.put("/dpa-engagements/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertDpaEngagementSchema.partial()), async (req: Request, res: Response) => {
  try {
    const engagement = await cocService.updateDpaEngagement(req.params.id, req.body);
    if (!engagement) {
      return res.status(404).json({ error: "DPA engagement not found" });
    }
    res.json(engagement);
  } catch (error) {
    console.error("Error updating DPA engagement:", error);
    res.status(500).json({ error: "Failed to update DPA engagement" });
  }
});

router.delete("/dpa-engagements/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.deleteDpaEngagement(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting DPA engagement:", error);
    res.status(500).json({ error: "Failed to delete DPA engagement" });
  }
});

// Stakeholder Consultation routes
router.get("/stakeholder-consultations", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const cocId = req.query.cocId as string | undefined;
    const consultations = await cocService.getStakeholderConsultations(cocId);
    res.json(consultations);
  } catch (error) {
    console.error("Error fetching stakeholder consultations:", error);
    res.status(500).json({ error: "Failed to fetch stakeholder consultations" });
  }
});

router.post("/stakeholder-consultations", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertStakeholderConsultationSchema), async (req: Request, res: Response) => {
  try {
    const consultation = await cocService.createStakeholderConsultation(req.body);
    res.status(201).json(consultation);
  } catch (error) {
    console.error("Error creating stakeholder consultation:", error);
    res.status(500).json({ error: "Failed to create stakeholder consultation" });
  }
});

router.put("/stakeholder-consultations/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertStakeholderConsultationSchema.partial()), async (req: Request, res: Response) => {
  try {
    const consultation = await cocService.updateStakeholderConsultation(req.params.id, req.body);
    if (!consultation) {
      return res.status(404).json({ error: "Stakeholder consultation not found" });
    }
    res.json(consultation);
  } catch (error) {
    console.error("Error updating stakeholder consultation:", error);
    res.status(500).json({ error: "Failed to update stakeholder consultation" });
  }
});

router.delete("/stakeholder-consultations/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.deleteStakeholderConsultation(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting stakeholder consultation:", error);
    res.status(500).json({ error: "Failed to delete stakeholder consultation" });
  }
});

// Monitoring Body Candidate routes
router.get("/monitoring-body-candidates", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const cocId = req.query.cocId as string | undefined;
    const candidates = await cocService.getMonitoringBodyCandidates(cocId);
    res.json(candidates);
  } catch (error) {
    console.error("Error fetching monitoring body candidates:", error);
    res.status(500).json({ error: "Failed to fetch monitoring body candidates" });
  }
});

router.post("/monitoring-body-candidates", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertMonitoringBodyCandidateSchema), async (req: Request, res: Response) => {
  try {
    const candidate = await cocService.createMonitoringBodyCandidate(req.body);
    res.status(201).json(candidate);
  } catch (error) {
    console.error("Error creating monitoring body candidate:", error);
    res.status(500).json({ error: "Failed to create monitoring body candidate" });
  }
});

router.put("/monitoring-body-candidates/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), validateBody(insertMonitoringBodyCandidateSchema.partial()), async (req: Request, res: Response) => {
  try {
    const candidate = await cocService.updateMonitoringBodyCandidate(req.params.id, req.body);
    if (!candidate) {
      return res.status(404).json({ error: "Monitoring body candidate not found" });
    }
    res.json(candidate);
  } catch (error) {
    console.error("Error updating monitoring body candidate:", error);
    res.status(500).json({ error: "Failed to update monitoring body candidate" });
  }
});

router.delete("/monitoring-body-candidates/:id", isAuthenticated, requirePlatformRole(), rateLimit(10), async (req: Request, res: Response) => {
  try {
    await cocService.deleteMonitoringBodyCandidate(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting monitoring body candidate:", error);
    res.status(500).json({ error: "Failed to delete monitoring body candidate" });
  }
});

// Document upload for DPA engagements
router.post("/dpa-engagements/:id/documents", isAuthenticated, requirePlatformRole(), rateLimit(10), upload.single("document"), async (req: Request, res: Response) => {
  try {
    const engagementId = req.params.id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Get the current engagement by ID (FIXED: was fetching all engagements)
    const currentEngagement = await cocService.getDpaEngagementById(engagementId);

    if (!currentEngagement) {
      return res.status(404).json({ error: "DPA engagement not found" });
    }

    // Get document metadata
    const documentMetadata = getDocumentMetadata(file);

    // Add document to engagement's documents array with type safety
    const existingDocuments = Array.isArray(currentEngagement.documents)
      ? currentEngagement.documents
      : [];
    const updatedDocuments = [...existingDocuments, documentMetadata];

    // Update engagement
    const updated = await cocService.updateDpaEngagement(engagementId, {
      documents: updatedDocuments,
    });

    res.status(201).json({ document: documentMetadata, engagement: updated });
  } catch (error) {
    console.error("Error uploading document:", error);
    res.status(500).json({ error: "Failed to upload document" });
  }
});

// Download document
router.get("/documents/:filename", isAuthenticated, rateLimit(20), async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = getDocumentPath(filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "Document not found" });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error("Error downloading document:", error);
    res.status(500).json({ error: "Failed to download document" });
  }
});

export default router;
