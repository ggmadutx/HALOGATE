import type { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { storage } from "../storage";
import { logger } from "../logger";
import { FileStorageService } from "../services/fileStorageService";
import {
  drawHalogateHeader,
  drawCertificateBorder,
  drawCertificateFooter,
  HALOGATE_COLORS,
} from "../documents/pdfBranding";
import PDFDocument from "pdfkit";
import multer from "multer";
import * as fs from "fs";
import * as path from "path";
import { asyncHandler } from "../asyncHandler";
import { z } from "zod";

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

const handlePdfUpload = (req: Request, res: Response, next: NextFunction) => {
  pdfUpload.single("pdf")(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: (err as any).message || "File upload failed" });
    }
    next();
  });
};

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

export function registerSecurityQuestionnaireRoutes(app: Express): void {
  logger.info("[Routes] Registering security questionnaire routes");

  // GET /api/security-questionnaires - List all questionnaires
  app.get(
    "/api/security-questionnaires",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const questionnaires = await storage.getSecurityQuestionnaires();
        res.json(questionnaires);
      } catch (error) {
        logger.error("Error fetching security questionnaires:", error);
        res.status(500).json({ error: "Failed to fetch security questionnaires" });
      }
    }),
  );

  // GET /api/security-questionnaires/questions - Get questionnaire questions
  app.get(
    "/api/security-questionnaires/questions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { questionnairesSections, getQuestionCount } =
          await import("@shared/questionnaire-data");
        const isBlockchainFocused = req.query.blockchain === "true";
        res.json({
          sections: questionnairesSections,
          totalQuestions: getQuestionCount(isBlockchainFocused),
        });
      } catch (error) {
        logger.error("Error fetching questionnaire questions:", error);
        res.status(500).json({ error: "Failed to fetch questionnaire questions" });
      }
    },
  );

  // GET /api/security-questionnaires/current - Get current user's questionnaire
  app.get(
    "/api/security-questionnaires/current",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const questionnaire = await storage.getSecurityQuestionnaireByUser(user.claims.sub);
        res.json(questionnaire || null);
      } catch (error) {
        logger.error("Error fetching current questionnaire:", error);
        res.status(500).json({ error: "Failed to fetch current questionnaire" });
      }
    },
  );

  // GET /api/security-questionnaires/:id - Get specific questionnaire
  app.get(
    "/api/security-questionnaires/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid questionnaire ID" });
        }
        const questionnaire = await storage.getSecurityQuestionnaire(id);
        if (!questionnaire) {
          return res.status(404).json({ error: "Questionnaire not found" });
        }
        res.json(questionnaire);
      } catch (error) {
        logger.error("Error fetching questionnaire:", error);
        res.status(500).json({ error: "Failed to fetch questionnaire" });
      }
    },
  );

  // POST /api/security-questionnaires - Create new questionnaire
  app.post("/api/security-questionnaires", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;

      const createQuestionnaireSchema = z.object({
        companyName: z.string().min(1, "companyName is required").optional(),
        industry: z.string().optional(),
        employeeCount: z.union([z.string(), z.number()]).optional(),
        isBlockchainFocused: z.boolean().optional(),
        responses: z.record(z.unknown()).optional(),
      });
      const parseResult = createQuestionnaireSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res
          .status(400)
          .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
      }
      const body = parseResult.data;

      const questionnaire = await storage.createSecurityQuestionnaire({
        submittedBy: user.claims.sub,
        status: "in_progress",
        companyName: body.companyName,
        industry: body.industry,
        employeeCount: body.employeeCount,
        isBlockchainFocused: body.isBlockchainFocused || false,
        responses: body.responses || {},
      });
      await logAuditEvent(
        req,
        "CREATE",
        "security_questionnaire",
        questionnaire.id.toString(),
        questionnaire.companyName || "New Questionnaire",
      );
      res.status(201).json(questionnaire);
    } catch (error) {
      logger.error("Error creating questionnaire:", error);
      res.status(500).json({ error: "Failed to create questionnaire" });
    }
  });

  // PATCH /api/security-questionnaires/:id - Update questionnaire (save progress)
  app.patch(
    "/api/security-questionnaires/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid questionnaire ID" });
        }

        const updateQuestionnaireSchema = z
          .object({
            companyName: z.string().optional(),
            industry: z.string().optional(),
            employeeCount: z.union([z.string(), z.number()]).optional(),
            isBlockchainFocused: z.boolean().optional(),
            responses: z.record(z.unknown()).optional(),
            status: z.string().optional(),
          })
          .passthrough();
        const parseResult = updateQuestionnaireSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
        }

        const updateData = { ...parseResult.data };

        // MEDIUM FIX #5: Maturity Score Auto-Calculation
        // Auto-calculate scores when responses are updated (provides real-time feedback)
        if (updateData.responses) {
          const existingQuestionnaire = await storage.getSecurityQuestionnaire(id);
          if (!existingQuestionnaire) {
            return res.status(404).json({ error: "Questionnaire not found" });
          }

          const { calculateQuestionnaireScore } = await import("@shared/questionnaire-data");
          const responses = updateData.responses as Record<string, any>;
          const isBlockchainFocused =
            updateData.isBlockchainFocused !== undefined
              ? updateData.isBlockchainFocused
              : existingQuestionnaire.isBlockchainFocused || false;

          const scoreResult = calculateQuestionnaireScore(responses, isBlockchainFocused);

          updateData.overallScore = scoreResult.overallScore;
          updateData.sectionScores = scoreResult.sectionScores;
          updateData.dataGovernanceScore = scoreResult.sectionScores.data_governance;
          updateData.privacyControlsScore = scoreResult.sectionScores.privacy_controls;
          updateData.securityPostureScore = scoreResult.sectionScores.security_posture;
          updateData.blockchainSecurityScore =
            scoreResult.sectionScores.blockchain_security || null;
          updateData.complianceMaturityScore = scoreResult.sectionScores.compliance_maturity;
          updateData.maturityLevel = scoreResult.maturityLevel;
          updateData.recommendations = scoreResult.recommendations;
          updateData.gaps = scoreResult.gaps;
        }

        const questionnaire = await storage.updateSecurityQuestionnaire(id, updateData);
        if (!questionnaire) {
          return res.status(404).json({ error: "Questionnaire not found" });
        }
        res.json(questionnaire);
      } catch (error) {
        logger.error("Error updating questionnaire:", error);
        res.status(500).json({ error: "Failed to update questionnaire" });
      }
    },
  );

  // POST /api/security-questionnaires/:id/submit - Submit and score questionnaire
  app.post(
    "/api/security-questionnaires/:id/submit",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid questionnaire ID" });
        }

        const existingQuestionnaire = await storage.getSecurityQuestionnaire(id);
        if (!existingQuestionnaire) {
          return res.status(404).json({ error: "Questionnaire not found" });
        }

        const { calculateQuestionnaireScore } = await import("@shared/questionnaire-data");
        const responses = existingQuestionnaire.responses as Record<string, any>;
        const isBlockchainFocused = existingQuestionnaire.isBlockchainFocused || false;

        const scoreResult = calculateQuestionnaireScore(responses, isBlockchainFocused);

        const questionnaire = await storage.updateSecurityQuestionnaire(id, {
          status: "completed",
          completedAt: new Date(),
          overallScore: scoreResult.overallScore,
          sectionScores: scoreResult.sectionScores,
          dataGovernanceScore: scoreResult.sectionScores.data_governance,
          privacyControlsScore: scoreResult.sectionScores.privacy_controls,
          securityPostureScore: scoreResult.sectionScores.security_posture,
          blockchainSecurityScore: scoreResult.sectionScores.blockchain_security || null,
          complianceMaturityScore: scoreResult.sectionScores.compliance_maturity,
          maturityLevel: scoreResult.maturityLevel,
          recommendations: scoreResult.recommendations,
          gaps: scoreResult.gaps,
        });

        await logAuditEvent(
          req,
          "SUBMIT",
          "security_questionnaire",
          id.toString(),
          `Completed with score ${scoreResult.overallScore}`,
        );

        res.json(questionnaire);
      } catch (error) {
        logger.error("Error submitting questionnaire:", error);
        res.status(500).json({ error: "Failed to submit questionnaire" });
      }
    },
  );

  // GET /api/security-questionnaires/:id/download - Download questionnaire as PDF
  app.get(
    "/api/security-questionnaires/:id/download",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid questionnaire ID" });
        }

        const questionnaire = await storage.getSecurityQuestionnaire(id);
        if (!questionnaire) {
          return res.status(404).json({ error: "Questionnaire not found" });
        }

        const user = req.user as any;
        const orgProfile = user?.claims?.sub
          ? await storage.getOrgProfileByUser(user.claims.sub)
          : null;
        const whiteLabeTiers = ["enterprise", "institutional"];
        const hasWhiteLabel =
          orgProfile?.whiteLabel === true ||
          (orgProfile?.subscriptionTier && whiteLabeTiers.includes(orgProfile.subscriptionTier));
        const brandingName =
          hasWhiteLabel && orgProfile?.customBrandingName
            ? orgProfile.customBrandingName
            : hasWhiteLabel
              ? orgProfile?.name || "Security Assessment"
              : "Halogate";

        const maturityDescriptions: Record<string, { title: string; nextSteps: string }> = {
          nascent: {
            title: "Nascent",
            nextSteps:
              "Establish foundational policies, document data inventory, and assign privacy ownership.",
          },
          developing: {
            title: "Developing",
            nextSteps:
              "Formalize existing practices into documented policies and implement systematic controls.",
          },
          defined: {
            title: "Defined",
            nextSteps:
              "Measure control effectiveness, conduct regular reviews, and optimize existing controls.",
          },
          managed: {
            title: "Managed",
            nextSteps:
              "Pursue formal certifications (SOC 2, ISO 27001) and implement advanced automation.",
          },
          optimizing: {
            title: "Optimizing",
            nextSteps:
              "Maintain continuous improvement and adapt to emerging regulatory requirements.",
          },
        };

        const frameworkMap: Record<string, string> = {
          risk_assessment_frequency: "ISO 27001 A.8.2 / NIST CSF ID.RA",
          asset_inventory: "CIS Control 1 & 2 / ISO 27001 A.8.1",
          policy_ownership: "ISO 27001 A.5.1 / SOC 2 CC1.1",
          control_testing: "SOC 2 CC4.1 / ISO 27001 A.18.2",
          config_baselines: "CIS Control 4 / NIST CSF PR.IP-1",
          data_inventory: "GDPR Art. 30 / ISO 27001 A.8.1",
          data_classification: "ISO 27001 A.8.2 / NIST CSF ID.AM-5",
          data_retention: "GDPR Art. 5(1)(e) / ISO 27001 A.8.10",
          data_mapping: "GDPR Art. 30 / NIST CSF ID.AM-3",
          third_party_data: "GDPR Art. 28 / SOC 2 CC9.2",
          data_quality: "GDPR Art. 5(1)(d)",
          dpo_assigned: "GDPR Art. 37-39",
          data_minimization: "GDPR Art. 5(1)(c) / ISO 27701 A.7.4",
          data_anonymization: "GDPR Art. 25 / ISO 27701 A.7.4.5",
          data_lineage: "GDPR Art. 30 / NIST CSF ID.AM-3",
          dpa_management: "GDPR Art. 28 / SOC 2 CC9.2",
          privacy_policy: "GDPR Art. 13-14 / SOC 2 P1.1",
          consent_management: "GDPR Art. 7 / SOC 2 P3.1",
          dsar_process: "GDPR Art. 15-22 / SOC 2 P4.1",
          data_deletion: "GDPR Art. 17 / SOC 2 P4.3",
          breach_notification: "GDPR Art. 33-34 / SOC 2 CC7.3",
          pia_process: "GDPR Art. 35 / ISO 27001 A.8.34",
          cross_border: "GDPR Art. 44-49 / ISO 27701 A.7.5",
          privacy_training: "GDPR Art. 39 / SOC 2 CC1.4",
          consent_mechanisms: "GDPR Art. 7 / ePrivacy Dir. Art. 5(3)",
          childrens_privacy: "GDPR Art. 8 / COPPA",
          automated_decisions: "GDPR Art. 22",
          encryption_at_rest: "ISO 27001 A.8.24 / SOC 2 CC6.1",
          encryption_transit: "ISO 27001 A.8.24 / NIST CSF PR.DS-2",
          access_control: "ISO 27001 A.8.3 / SOC 2 CC6.1",
          mfa: "CIS Control 6.3 / NIST CSF PR.AC-7",
          vulnerability_mgmt: "ISO 27001 A.8.8 / CIS Control 7",
          incident_response: "ISO 27001 A.5.24 / SOC 2 CC7.4",
          logging_monitoring: "ISO 27001 A.8.15 / CIS Control 8",
          backup_recovery: "ISO 27001 A.8.13 / SOC 2 A1.2",
          endpoint_protection: "CIS Control 10 / NIST CSF PR.PT-1",
          network_segmentation: "CIS Control 12 / ISO 27001 A.8.22",
          sdlc_security: "ISO 27001 A.8.25 / SOC 2 CC8.1",
          security_testing_cicd: "ISO 27001 A.8.29 / NIST CSF PR.IP-12",
          change_management: "ISO 27001 A.8.32 / SOC 2 CC8.1",
          privileged_access_review: "CIS Control 5 / SOC 2 CC6.2",
          joiner_mover_leaver: "ISO 27001 A.6.1-6.5 / SOC 2 CC6.2",
          service_account_mgmt: "CIS Control 5.4 / ISO 27001 A.8.5",
          session_management: "NIST CSF PR.AC-5 / CIS Control 6",
          access_logging: "ISO 27001 A.8.15 / SOC 2 CC6.1",
          vendor_due_diligence: "ISO 27001 A.5.19 / SOC 2 CC9.2",
          vendor_security_reviews: "ISO 27001 A.5.22 / SOC 2 CC9.2",
          vendor_contracts: "ISO 27001 A.5.20 / SOC 2 CC9.2",
          vendor_access_mgmt: "ISO 27001 A.5.18 / CIS Control 6",
          subprocessor_mgmt: "GDPR Art. 28(2) / SOC 2 CC9.2",
          vendor_offboarding: "ISO 27001 A.5.20 / SOC 2 CC9.2",
          api_security: "ISO 27001 A.8.9 / NIST CSF PR.DS-5",
          sso_implementation: "CIS Control 6 / NIST CSF PR.AC-7",
          third_party_sdk: "ISO 27001 A.8.28 / CIS Control 16",
          webhook_security: "ISO 27001 A.8.9 / NIST CSF PR.DS-5",
          cloud_security: "ISO 27001 A.5.23 / CIS Control 3",
          integration_monitoring: "ISO 27001 A.8.16 / SOC 2 CC7.2",
          bcp_dr_testing: "ISO 22301 / DORA Art. 11",
          incident_reporting_timeline: "DORA Art. 19 / GDPR Art. 33",
          scenario_testing: "DORA Art. 26 / ISO 27001 A.5.29",
          third_party_concentration: "DORA Art. 29 / ISO 27001 A.5.21",
          recovery_objectives: "ISO 22301 8.4 / SOC 2 A1.2",
          wallet_security: "MiCA Art. 75 / ISO 27001 A.8.24",
          smart_contract_audit: "MiCA Art. 68 / SOC 2 CC8.1",
          onchain_data: "GDPR Art. 25 / MiCA Art. 76",
          crypto_shredding: "GDPR Art. 17 / ISO 27701 A.7.4.5",
          defi_controls: "MiCA Art. 68 / NIST CSF PR.IP-12",
          regulatory_compliance: "MiCA / DORA / FATF R.15",
          key_custody: "MiCA Art. 75 / ISO 27001 A.8.24",
          smart_contract_change_mgmt: "ISO 27001 A.8.32 / SOC 2 CC8.1",
          node_validator_resilience: "DORA Art. 11 / ISO 22301",
          oracle_bridge_security: "ISO 27001 A.5.19 / NIST CSF ID.SC",
          aml_travel_rule: "FATF R.16 / MiCA Art. 76",
          slashing_risk: "DORA Art. 6 / ISO 27001 A.8.1",
          existing_certs: "SOC 2 / ISO 27001",
          policy_framework: "ISO 27001 A.5.1 / SOC 2 CC1.1",
          risk_assessment: "ISO 27001 6.1 / SOC 2 CC3.2",
          vendor_management: "ISO 27001 A.5.19 / SOC 2 CC9.2",
          compliance_monitoring: "ISO 27001 9.1 / SOC 2 CC4.1",
          audit_trail: "ISO 27001 A.8.15 / SOC 2 CC7.2",
          internal_audit: "ISO 27001 9.2 / SOC 2 CC4.1",
          regulatory_tracking: "ISO 27001 A.5.31 / NIST CSF ID.GV-3",
          board_reporting: "ISO 27001 5.3 / SOC 2 CC1.2",
          compliance_kpis: "ISO 27001 9.1 / SOC 2 CC4.1",
        };

        const brandColors = {
          deepBlue: "#0A192F",
          teal: "#64FFDA",
          tealDark: "#4DD4B4",
          gray: "#8892B0",
          lightGray: "#CCD6F6",
          white: "#FFFFFF",
        };

        const doc = new PDFDocument({
          margin: 50,
          size: "A4",
        });
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="security-questionnaire-${id}.pdf"`,
        );
        doc.pipe(res);

        let currentPageNum = 1;

        const logoPath = path.join(
          process.cwd(),
          "attached_assets",
          "7qQwQYGEnuKxqLTHcILN--1--l1erl_1768497256185.jpg",
        );
        const hasLogo = !hasWhiteLabel && fs.existsSync(logoPath);

        const drawHeader = (pageTitle?: string) => {
          doc.save();
          doc.rect(0, 0, doc.page.width, 6).fill(brandColors.teal);
          doc.rect(0, 6, doc.page.width, 50).fill(brandColors.deepBlue);

          const headerY = 14;
          if (hasLogo) {
            doc.image(logoPath, 50, headerY, { height: 34 });
            doc
              .fillColor(brandColors.white)
              .fontSize(16)
              .font("Helvetica-Bold")
              .text(brandingName, 95, headerY + 8);
          } else {
            doc
              .fillColor(brandColors.white)
              .fontSize(16)
              .font("Helvetica-Bold")
              .text(brandingName, 50, headerY + 8);
          }

          if (pageTitle) {
            doc
              .fillColor(brandColors.lightGray)
              .fontSize(9)
              .font("Helvetica")
              .text(pageTitle, doc.page.width - 200, headerY + 12, { width: 150, align: "right" });
          }

          doc.restore();
        };

        const drawFooter = (pageNum?: number) => {
          const footerY = doc.page.height - 40;
          doc.save();
          doc
            .moveTo(50, footerY)
            .lineTo(doc.page.width - 50, footerY)
            .strokeColor("#ddd")
            .lineWidth(0.5)
            .stroke();
          doc.fillColor(brandColors.gray).fontSize(7).font("Helvetica");
          doc.text("CONFIDENTIAL", 50, footerY + 6);
          if (!hasWhiteLabel) {
            doc.text(`Generated by ${brandingName}`, 50, footerY + 16);
          } else {
            doc.text(`Generated by ${brandingName}`, 50, footerY + 16);
          }
          const displayPageNum = pageNum || 1;
          doc.text(`Page ${displayPageNum} of 2`, doc.page.width - 100, footerY + 10, {
            width: 50,
            align: "right",
          });
          doc.restore();
        };

        const drawSectionHeader = (title: string, yPos?: number) => {
          const y = yPos || doc.y;
          doc.save();
          doc.rect(50, y, 3, 14).fill(brandColors.teal);
          doc
            .fillColor(brandColors.deepBlue)
            .fontSize(11)
            .font("Helvetica-Bold")
            .text(title, 58, y + 1);
          doc.restore();
          doc.y = y + 20;
        };

        const getRiskLevel = (score: number): { label: string; color: string } => {
          if (score >= 70) return { label: "Low", color: "#2e7d32" };
          if (score >= 50) return { label: "Medium", color: "#f57c00" };
          if (score >= 30) return { label: "High", color: "#e65100" };
          return { label: "Critical", color: "#d32f2f" };
        };

        // ===== PAGE 1: ASSESSMENT SUMMARY =====
        drawHeader("Compliance Assessment");
        doc.y = 70;

        doc
          .fillColor(brandColors.deepBlue)
          .fontSize(16)
          .font("Helvetica-Bold")
          .text("Security & Privacy Compliance Assessment", 50, doc.y);
        doc.y += 20;

        const metaY = doc.y;
        const metaCol1 = 50;
        const metaCol2 = 160;
        const metaCol3 = 310;
        const metaCol4 = 410;
        const metaRowH = 14;
        const assessmentDate = new Date(
          questionnaire.completedAt || questionnaire.createdAt || new Date(),
        ).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

        doc.fontSize(8).font("Helvetica-Bold").fillColor("#555");
        doc.text("Company", metaCol1, metaY);
        doc.text("Industry", metaCol3, metaY);
        doc.fontSize(8).font("Helvetica").fillColor("#333");
        doc.text(questionnaire.companyName || "N/A", metaCol2, metaY);
        doc.text(questionnaire.industry || "N/A", metaCol4, metaY);

        doc.fontSize(8).font("Helvetica-Bold").fillColor("#555");
        doc.text("Employees", metaCol1, metaY + metaRowH);
        doc.text("Date", metaCol3, metaY + metaRowH);
        doc.fontSize(8).font("Helvetica").fillColor("#333");
        doc.text(questionnaire.employeeCount || "N/A", metaCol2, metaY + metaRowH);
        doc.text(assessmentDate, metaCol4, metaY + metaRowH);

        doc.fontSize(8).font("Helvetica-Bold").fillColor("#555");
        doc.text("Blockchain", metaCol1, metaY + metaRowH * 2);
        doc.fontSize(8).font("Helvetica").fillColor("#333");
        doc.text(questionnaire.isBlockchainFocused ? "Yes" : "No", metaCol2, metaY + metaRowH * 2);

        doc.y = metaY + metaRowH * 3 + 6;
        doc.save();
        doc
          .moveTo(50, doc.y)
          .lineTo(doc.page.width - 50, doc.y)
          .strokeColor("#ddd")
          .lineWidth(0.5)
          .stroke();
        doc.restore();
        doc.y += 10;

        if (questionnaire.status === "completed" && questionnaire.overallScore !== null) {
          const score = questionnaire.overallScore;
          const level = questionnaire.maturityLevel || "developing";
          const maturityInfo = maturityDescriptions[level] || maturityDescriptions.developing;
          const scoreColor = score >= 70 ? "#2e7d32" : score >= 50 ? "#f57c00" : "#d32f2f";

          const scoreAreaY = doc.y;
          const circleX = 85;
          const circleY = scoreAreaY + 22;
          const circleR = 22;

          doc.save();
          doc.circle(circleX, circleY, circleR).fillAndStroke("#f5f5f5", scoreColor);
          doc
            .fillColor(scoreColor)
            .fontSize(18)
            .font("Helvetica-Bold")
            .text(`${score}`, circleX - 16, circleY - 10, { width: 32, align: "center" });
          doc
            .fillColor("#888")
            .fontSize(6)
            .font("Helvetica")
            .text("/100", circleX - 10, circleY + 9, { width: 20, align: "center" });
          doc.restore();

          doc
            .fillColor(brandColors.deepBlue)
            .fontSize(10)
            .font("Helvetica-Bold")
            .text(`Maturity Level: ${maturityInfo.title}`, 120, scoreAreaY + 8);
          doc
            .fillColor("#555")
            .fontSize(8)
            .font("Helvetica")
            .text(`Next steps: ${maturityInfo.nextSteps}`, 120, scoreAreaY + 22, { width: 380 });

          doc.y = scoreAreaY + 50;

          drawSectionHeader("Section Scores");

          const sectionLabelMap: Record<string, string> = {
            organization_info: "Organization Info",
            org_profile: "Organization Profile",
            risk_governance: "Risk & Governance",
            data_governance: "Data Governance",
            privacy_controls: "Privacy Controls",
            security_posture: "Security Posture",
            identity_access: "Identity & Access Mgmt",
            vendor_security: "Third-Party Vendors",
            integration_security: "Integration Security",
            operational_resilience: "Operational Resilience",
            blockchain_security: "Blockchain Security",
            compliance_maturity: "Compliance Maturity",
          };

          const dynamicScores = questionnaire.sectionScores as Record<string, number> | null;
          const sections =
            dynamicScores && Object.keys(dynamicScores).length > 0
              ? Object.entries(dynamicScores)
                  .filter(
                    ([key, score]) =>
                      score !== null &&
                      score !== undefined &&
                      key !== "organization_info" &&
                      key !== "org_profile",
                  )
                  .map(([key, score]) => ({
                    key,
                    label:
                      sectionLabelMap[key] ||
                      key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
                    score,
                  }))
              : [
                  {
                    key: "data_governance",
                    label: "Data Governance",
                    score: questionnaire.dataGovernanceScore,
                  },
                  {
                    key: "privacy_controls",
                    label: "Privacy Controls",
                    score: questionnaire.privacyControlsScore,
                  },
                  {
                    key: "security_posture",
                    label: "Security Posture",
                    score: questionnaire.securityPostureScore,
                  },
                  {
                    key: "blockchain_security",
                    label: "Blockchain Security",
                    score: questionnaire.blockchainSecurityScore,
                  },
                  {
                    key: "compliance_maturity",
                    label: "Compliance Maturity",
                    score: questionnaire.complianceMaturityScore,
                  },
                ].filter((s) => s.score !== null && s.score !== undefined);

          const tableX = 50;
          const colWidths = { label: 155, bar: 200, score: 45, risk: 55 };
          const rowH = 16;
          let tY = doc.y;

          doc.save();
          doc
            .rect(
              tableX,
              tY,
              colWidths.label + colWidths.bar + colWidths.score + colWidths.risk,
              rowH,
            )
            .fill(brandColors.deepBlue);
          doc.fillColor(brandColors.white).fontSize(7).font("Helvetica-Bold");
          doc.text("Section", tableX + 4, tY + 4);
          doc.text("Score", tableX + colWidths.label + 4, tY + 4);
          doc.text("%", tableX + colWidths.label + colWidths.bar + 4, tY + 4);
          doc.text("Risk", tableX + colWidths.label + colWidths.bar + colWidths.score + 4, tY + 4);
          doc.restore();
          tY += rowH;

          sections.forEach(({ label, score }, idx) => {
            if (score === null || score === undefined) return;
            const risk = getRiskLevel(score);
            const bgColor = idx % 2 === 0 ? "#f9f9f9" : "#ffffff";

            doc.save();
            doc
              .rect(
                tableX,
                tY,
                colWidths.label + colWidths.bar + colWidths.score + colWidths.risk,
                rowH,
              )
              .fill(bgColor);
            doc
              .fillColor("#333")
              .fontSize(7)
              .font("Helvetica")
              .text(label, tableX + 4, tY + 4, { width: colWidths.label - 8 });

            const barX = tableX + colWidths.label + 4;
            const barW = colWidths.bar - 12;
            const barH = 8;
            const barColor = risk.color;
            doc.rect(barX, tY + 4, barW, barH).fill("#e8e8e8");
            doc.rect(barX, tY + 4, (score / 100) * barW, barH).fill(barColor);

            doc
              .fillColor("#333")
              .fontSize(7)
              .font("Helvetica-Bold")
              .text(`${score}%`, tableX + colWidths.label + colWidths.bar + 4, tY + 4);
            doc
              .fillColor(risk.color)
              .fontSize(7)
              .font("Helvetica-Bold")
              .text(
                risk.label,
                tableX + colWidths.label + colWidths.bar + colWidths.score + 4,
                tY + 4,
              );
            doc.restore();
            tY += rowH;
          });

          doc.y = tY + 10;

          const rawGaps = (questionnaire.gaps as string[]) || [];

          const transformGapToAction = (gap: string): string => {
            const withoutPrefix = gap.replace(
              /^(Data Governance|Privacy Controls|Security Posture|Blockchain Security|Compliance Maturity|Risk & Governance|Identity & Access|Third-Party Vendor|Integration Security|Operational Resilience):\s*/i,
              "",
            );
            if (!/^(Do you|Have you|Are you|Can you|Is there)/i.test(withoutPrefix)) {
              return withoutPrefix;
            }
            let action = withoutPrefix
              .replace(/^Do you\s+/i, "")
              .replace(/^Have you\s+/i, "")
              .replace(/^Are you\s+/i, "")
              .replace(/^Can you\s+/i, "")
              .replace(/^Is there\s+/i, "Establish ")
              .replace(/\?$/, "");
            action = action.charAt(0).toUpperCase() + action.slice(1);
            if (/^(a |an |the )/i.test(action)) {
              action = "Implement " + action.charAt(0).toLowerCase() + action.slice(1);
            }
            return action;
          };

          const gaps = rawGaps.map(transformGapToAction);

          const findFrameworkRef = (gapText: string): string => {
            for (const [qId, ref] of Object.entries(frameworkMap)) {
              const normalizedId = qId.replace(/_/g, " ").toLowerCase();
              const normalizedGap = gapText.toLowerCase();
              if (normalizedGap.includes(normalizedId.substring(0, 8))) {
                return ref;
              }
            }
            const keywords: Record<string, string[]> = {
              risk_assessment_frequency: ["risk assessment"],
              asset_inventory: ["asset inventory", "inventories of hardware"],
              policy_ownership: ["policy", "owner", "review cycle"],
              control_testing: ["test", "effectiveness", "controls"],
              config_baselines: ["configuration baseline", "secure config"],
              data_inventory: ["inventory of all personal data", "data inventory"],
              data_classification: ["data classification", "classification scheme"],
              data_retention: ["data retention", "deletion polic"],
              data_mapping: ["data flow", "data mapping"],
              third_party_data: ["third part", "share personal data"],
              dpo_assigned: ["data protection officer", "dpo", "privacy lead"],
              data_minimization: ["data minimization", "collect only"],
              data_anonymization: ["anonymization", "pseudonymization"],
              data_lineage: ["data lineage", "trace"],
              dpa_management: ["data processing agreement", "dpa"],
              privacy_policy: ["privacy policy"],
              consent_management: ["consent management", "consent mech"],
              dsar_process: ["data subject access", "dsar"],
              data_deletion: ["data deletion", "right to erasure", "erasure request"],
              breach_notification: ["breach notification", "breach process"],
              pia_process: ["privacy impact", "pia"],
              cross_border: ["cross-border", "data transfer"],
              privacy_training: ["privacy", "training"],
              consent_mechanisms: ["consent mechanism", "cookie", "marketing"],
              childrens_privacy: ["children", "coppa", "age verif"],
              automated_decisions: ["automated decision", "profiling"],
              encryption_at_rest: ["encryption", "at rest"],
              encryption_transit: ["encryption", "transit", "tls"],
              access_control: ["access control", "least privilege", "role-based"],
              mfa: ["multi-factor", "mfa"],
              vulnerability_mgmt: ["vulnerability", "scanning", "patching"],
              incident_response: ["incident response"],
              logging_monitoring: ["logging", "monitoring"],
              backup_recovery: ["backup", "disaster recovery"],
              endpoint_protection: ["endpoint", "edr", "antivirus"],
              network_segmentation: ["network segmentation", "lateral movement"],
              sdlc_security: ["software development", "sdlc", "secure coding"],
              security_testing_cicd: ["ci/cd", "sast", "dast", "automated security testing"],
              change_management: ["change management", "rollback"],
              privileged_access_review: ["privileged access", "unnecessary permissions"],
              joiner_mover_leaver: ["joiner", "mover", "leaver", "provisioning"],
              service_account_mgmt: ["service account", "api credential"],
              session_management: ["session timeout", "session termination"],
              access_logging: ["access attempt", "access log"],
              vendor_due_diligence: ["vendor", "due diligence", "onboarding"],
              vendor_security_reviews: ["vendor", "security review"],
              vendor_contracts: ["vendor contract", "security requirement"],
              vendor_access_mgmt: ["vendor", "access", "least privilege"],
              subprocessor_mgmt: ["subprocessor"],
              vendor_offboarding: ["vendor offboarding", "data deletion verif"],
              api_security: ["api security", "oauth", "rate limit"],
              sso_implementation: ["single sign-on", "sso"],
              third_party_sdk: ["sdk", "third-party", "libraries"],
              webhook_security: ["webhook", "signature verif"],
              cloud_security: ["cloud security", "posture management"],
              integration_monitoring: ["integration", "health", "monitor"],
              bcp_dr_testing: ["business continuity", "disaster recovery", "bc/dr"],
              incident_reporting_timeline: [
                "incident classification",
                "reporting procedure",
                "dora",
              ],
              scenario_testing: ["tabletop", "scenario testing"],
              third_party_concentration: ["concentration risk"],
              recovery_objectives: ["recovery time", "rto", "rpo"],
              wallet_security: ["wallet security", "private key", "wallet access"],
              smart_contract_audit: ["smart contract", "audit"],
              onchain_data: ["on-chain", "personal data", "off-chain"],
              crypto_shredding: ["crypto-shredding", "crypto shredding"],
              defi_controls: ["defi", "flash loan", "oracle manipulation"],
              regulatory_compliance: ["mica", "dora", "blockchain-specific reg"],
              key_custody: ["key custody", "hsm", "mpc", "seed phrase"],
              smart_contract_change_mgmt: ["smart contract", "deployment gate", "change mgmt"],
              node_validator_resilience: ["node", "validator", "failover"],
              oracle_bridge_security: ["oracle", "bridge"],
              aml_travel_rule: ["aml", "kyc", "travel rule"],
              slashing_risk: ["slashing", "double-signing"],
              existing_certs: ["certification", "soc 2", "iso 27001"],
              policy_framework: ["policy framework", "information security policy"],
              risk_assessment: ["risk assessment", "prioritize"],
              vendor_management: ["vendor", "security assessment"],
              compliance_monitoring: ["compliance monitoring", "dashboard"],
              audit_trail: ["audit trail", "tamper-proof"],
              internal_audit: ["internal audit"],
              regulatory_tracking: ["regulatory change", "impact assessment"],
              board_reporting: ["board", "leadership", "metric"],
              compliance_kpis: ["kpi", "key performance"],
            };

            const lowerGap = gapText.toLowerCase();
            for (const [qId, kws] of Object.entries(keywords)) {
              const matchCount = kws.filter((kw) => lowerGap.includes(kw)).length;
              if (matchCount > 0) {
                return frameworkMap[qId] || "General Best Practice";
              }
            }
            return "General Best Practice";
          };

          if (gaps.length > 0) {
            drawSectionHeader("Top Priority Gaps");

            const priorityGaps = gaps.slice(0, 5);
            priorityGaps.forEach((gap, i) => {
              const ref = findFrameworkRef(gap);
              doc
                .fontSize(8)
                .font("Helvetica-Bold")
                .fillColor(brandColors.deepBlue)
                .text(`${i + 1}. ${gap}`, 55, doc.y, { width: 440 });
              doc
                .fontSize(7)
                .font("Helvetica")
                .fillColor("#777")
                .text(`Framework: ${ref}`, 60, doc.y, { width: 440 });
              doc.y += 4;
            });
          }

          drawFooter(currentPageNum);

          // ===== PAGE 2: DETAILED FINDINGS & REMEDIATION =====
          doc.addPage();
          currentPageNum++;
          drawHeader("Detailed Findings");
          doc.y = 70;

          if (gaps.length > 0) {
            drawSectionHeader("Gap Analysis & Remediation Plan");

            const gapTableX = 50;
            const gapColWidths = { num: 18, desc: 180, framework: 110, priority: 42, action: 145 };
            const gapRowH = 11;
            let gY = doc.y;

            doc.save();
            doc
              .rect(
                gapTableX,
                gY,
                gapColWidths.num +
                  gapColWidths.desc +
                  gapColWidths.framework +
                  gapColWidths.priority +
                  gapColWidths.action,
                gapRowH + 2,
              )
              .fill(brandColors.deepBlue);
            doc.fillColor(brandColors.white).fontSize(6).font("Helvetica-Bold");
            doc.text("#", gapTableX + 2, gY + 3);
            doc.text("Gap Description", gapTableX + gapColWidths.num + 2, gY + 3);
            doc.text("Framework Ref", gapTableX + gapColWidths.num + gapColWidths.desc + 2, gY + 3);
            doc.text(
              "Priority",
              gapTableX + gapColWidths.num + gapColWidths.desc + gapColWidths.framework + 2,
              gY + 3,
            );
            doc.text(
              "Remediation Action",
              gapTableX +
                gapColWidths.num +
                gapColWidths.desc +
                gapColWidths.framework +
                gapColWidths.priority +
                2,
              gY + 3,
            );
            doc.restore();
            gY += gapRowH + 2;

            gaps.forEach((gap, idx) => {
              if (gY > 680) return;
              const ref = findFrameworkRef(gap);
              const priority = idx < 3 ? "High" : idx < 6 ? "Medium" : "Low";
              const priorityColor = idx < 3 ? "#d32f2f" : idx < 6 ? "#f57c00" : "#2e7d32";
              const bgColor = idx % 2 === 0 ? "#f9f9f9" : "#ffffff";

              const textH = doc
                .fontSize(6)
                .font("Helvetica")
                .heightOfString(gap, { width: gapColWidths.desc - 6 });
              const currentRowH = Math.max(gapRowH, textH + 6);

              doc.save();
              doc
                .rect(
                  gapTableX,
                  gY,
                  gapColWidths.num +
                    gapColWidths.desc +
                    gapColWidths.framework +
                    gapColWidths.priority +
                    gapColWidths.action,
                  currentRowH,
                )
                .fill(bgColor);
              doc.fillColor("#333").fontSize(6).font("Helvetica");
              doc.text(`${idx + 1}`, gapTableX + 2, gY + 3, { width: gapColWidths.num - 4 });
              doc.text(gap, gapTableX + gapColWidths.num + 2, gY + 3, {
                width: gapColWidths.desc - 6,
              });
              doc
                .fillColor("#555")
                .text(ref, gapTableX + gapColWidths.num + gapColWidths.desc + 2, gY + 3, {
                  width: gapColWidths.framework - 6,
                });
              doc
                .fillColor(priorityColor)
                .font("Helvetica-Bold")
                .text(
                  priority,
                  gapTableX + gapColWidths.num + gapColWidths.desc + gapColWidths.framework + 2,
                  gY + 3,
                );
              doc
                .fillColor("#333")
                .font("Helvetica")
                .text(
                  gap.length > 60 ? gap.substring(0, 57) + "..." : gap,
                  gapTableX +
                    gapColWidths.num +
                    gapColWidths.desc +
                    gapColWidths.framework +
                    gapColWidths.priority +
                    2,
                  gY + 3,
                  { width: gapColWidths.action - 6 },
                );
              doc.restore();
              gY += currentRowH;
            });

            if (gaps.length > 10) {
              doc.y = gY + 4;
              doc
                .fontSize(7)
                .font("Helvetica-Oblique")
                .fillColor("#666")
                .text(`${gaps.length} total gaps identified. Top items shown by priority.`, 50);
            }
            doc.y = gY + 12;
          }

          const strengths = sections.filter(
            (s) => s.score !== null && s.score !== undefined && s.score >= 70,
          );
          if (strengths.length > 0 && doc.y < 620) {
            drawSectionHeader("Strengths");
            doc.fontSize(7).font("Helvetica").fillColor("#333");
            strengths.slice(0, 3).forEach(({ label, score }) => {
              doc.save();
              doc.circle(57, doc.y + 3, 2).fill("#2e7d32");
              doc.restore();
              doc
                .fontSize(7)
                .font("Helvetica")
                .fillColor("#333")
                .text(`${label}: ${score}% - meets or exceeds benchmark threshold.`, 63, doc.y, {
                  width: 440,
                });
              doc.y += 3;
            });
            doc.y += 8;
          }

          if (doc.y < 620) {
            drawSectionHeader("Maturity Roadmap");

            const levels = ["nascent", "developing", "defined", "managed", "optimizing"];
            const currentIdx = levels.indexOf(level);
            const nextIdx = Math.min(currentIdx + 1, levels.length - 1);
            const targetIdx = Math.min(currentIdx + 2, levels.length - 1);

            const roadmapY = doc.y;
            const stepW = 150;
            const stepH = 40;
            const startX = 55;

            doc.save();
            doc.roundedRect(startX, roadmapY, stepW, stepH, 3).fillAndStroke("#e8f5e9", "#2e7d32");
            doc
              .fillColor("#2e7d32")
              .fontSize(6)
              .font("Helvetica-Bold")
              .text("CURRENT", startX + 4, roadmapY + 4);
            doc
              .fillColor("#333")
              .fontSize(8)
              .font("Helvetica-Bold")
              .text(
                maturityDescriptions[levels[currentIdx]]?.title || levels[currentIdx],
                startX + 4,
                roadmapY + 14,
              );
            doc
              .fillColor("#555")
              .fontSize(6)
              .font("Helvetica")
              .text(`Score: ${score}%`, startX + 4, roadmapY + 28);
            doc.restore();

            doc.save();
            doc
              .fillColor("#999")
              .fontSize(14)
              .text("\u2192", startX + stepW + 8, roadmapY + 12);
            doc.restore();

            if (currentIdx < levels.length - 1) {
              doc.save();
              doc
                .roundedRect(startX + stepW + 28, roadmapY, stepW, stepH, 3)
                .fillAndStroke("#fff3e0", "#f57c00");
              doc
                .fillColor("#f57c00")
                .fontSize(6)
                .font("Helvetica-Bold")
                .text("NEXT", startX + stepW + 32, roadmapY + 4);
              doc
                .fillColor("#333")
                .fontSize(8)
                .font("Helvetica-Bold")
                .text(
                  maturityDescriptions[levels[nextIdx]]?.title || levels[nextIdx],
                  startX + stepW + 32,
                  roadmapY + 14,
                );
              doc
                .fillColor("#555")
                .fontSize(6)
                .font("Helvetica")
                .text(
                  maturityDescriptions[levels[nextIdx]]?.nextSteps?.substring(0, 50) + "..." || "",
                  startX + stepW + 32,
                  roadmapY + 28,
                  { width: stepW - 8 },
                );
              doc.restore();
            }

            if (currentIdx < levels.length - 2) {
              doc.save();
              doc
                .fillColor("#999")
                .fontSize(14)
                .text("\u2192", startX + stepW * 2 + 36, roadmapY + 12);
              doc.restore();

              doc.save();
              doc
                .roundedRect(startX + stepW * 2 + 56, roadmapY, stepW, stepH, 3)
                .fillAndStroke("#f5f5f5", "#999");
              doc
                .fillColor("#999")
                .fontSize(6)
                .font("Helvetica-Bold")
                .text("TARGET", startX + stepW * 2 + 60, roadmapY + 4);
              doc
                .fillColor("#333")
                .fontSize(8)
                .font("Helvetica-Bold")
                .text(
                  maturityDescriptions[levels[targetIdx]]?.title || levels[targetIdx],
                  startX + stepW * 2 + 60,
                  roadmapY + 14,
                );
              doc
                .fillColor("#555")
                .fontSize(6)
                .font("Helvetica")
                .text(
                  maturityDescriptions[levels[targetIdx]]?.nextSteps?.substring(0, 50) + "..." ||
                    "",
                  startX + stepW * 2 + 60,
                  roadmapY + 28,
                  { width: stepW - 8 },
                );
              doc.restore();
            }

            doc.y = roadmapY + stepH + 14;
          }

          if (doc.y < 700) {
            drawSectionHeader("Assessment Methodology");
            const isBlockchain = questionnaire.isBlockchainFocused;
            const qCount = isBlockchain ? "90" : "78";
            const sCount = isBlockchain ? "11" : "10";
            doc
              .fontSize(7)
              .font("Helvetica")
              .fillColor("#555")
              .text(
                `This assessment evaluated ${qCount} controls across ${sCount} domains using weighted scoring (weight 1-3 based on control criticality). Scores are normalized to percentages per section and aggregated for the overall maturity rating. Maturity levels follow a 5-tier model: Nascent (0-19%), Developing (20-39%), Defined (40-59%), Managed (60-79%), Optimizing (80-100%). Gap identification triggers on controls scoring 0-1 with weight >= 2. Framework references map to ISO 27001:2022, SOC 2 (2017 TSC), NIST CSF 2.0, CIS Controls v8, GDPR, MiCA, and DORA where applicable.`,
                50,
                doc.y,
                { width: doc.page.width - 100 },
              );
          }

          drawFooter(currentPageNum);
        }

        doc.end();
      } catch (error) {
        logger.error("Error generating questionnaire PDF:", error);
        res.status(500).json({ error: "Failed to generate questionnaire PDF" });
      }
    },
  );

  // POST /api/security-questionnaires/upload - Upload completed PDF questionnaire
  app.post(
    "/api/security-questionnaires/upload",
    isAuthenticated,
    handlePdfUpload,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const file = req.file;

        if (!file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }
        const uploadedBy = user.claims.sub;

        const fileMetadata = await FileStorageService.saveFile({
          orgProfileId,
          filename: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          buffer: file.buffer,
          uploadedBy,
          category: "questionnaire",
          tags: ["security-questionnaire", "pdf"],
        });

        const questionnaire = await storage.createSecurityQuestionnaire({
          submittedBy: uploadedBy,
          status: "completed",
          companyName: req.body.companyName || "Uploaded Questionnaire",
          attachmentUrl: `/api/security-questionnaires/attachments/${fileMetadata.id}`,
          attachmentName: file.originalname,
          completedAt: new Date(),
        });

        await logAuditEvent(
          req,
          "UPLOAD",
          "security_questionnaire",
          questionnaire.id.toString(),
          file.originalname,
        );
        res.status(201).json({
          ...questionnaire,
          fileId: fileMetadata.id,
          encryptedSize: fileMetadata.encryptedSize,
        });
      } catch (error) {
        logger.error("Error uploading questionnaire:", error);
        res.status(500).json({ error: "Failed to upload questionnaire" });
      }
    },
  );

  // GET /api/security-questionnaires/attachments/:filename - Download uploaded attachment
  app.get(
    "/api/security-questionnaires/attachments/:filename",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const fileId = req.params.filename;
        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const { buffer, metadata } = await FileStorageService.downloadFile(fileId, orgProfileId);

        res.setHeader("Content-Type", metadata.mimetype);
        res.setHeader("Content-Disposition", `attachment; filename="${metadata.originalFilename}"`);
        res.setHeader("Content-Length", buffer.length.toString());

        res.send(buffer);
      } catch (error) {
        logger.error("Error downloading attachment:", error);
        res.status(500).json({ error: "Failed to download attachment" });
      }
    },
  );

  // GET /api/security-questionnaires/template/download - Download blank questionnaire PDF
  app.get(
    "/api/security-questionnaires/template/download",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const isBlockchainFocused = req.query.blockchain === "true";
        const { questionnairesSections } = await import("@shared/questionnaire-data");
        const pdfUtils = await import("../lib/pdfUtils");

        const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
          title: "Security Questionnaire",
          subtitle: "Complete this questionnaire to assess your security and privacy posture",
          classification: "confidential",
          size: "A4",
        });

        pdfUtils.drawCoverPage(ctx, {
          title: "Security Questionnaire",
          subtitle: "Complete this questionnaire to assess your security and privacy posture",
        });

        pdfUtils.drawSectionHeading(ctx, "Instructions", 1);
        pdfUtils.drawNumberedItem(ctx, "1", "Complete all sections relevant to your organization");
        pdfUtils.drawNumberedItem(
          ctx,
          "2",
          "For each question, select the option that best describes your current state",
        );
        pdfUtils.drawNumberedItem(
          ctx,
          "3",
          "Upload the completed form through the Halogate portal",
        );
        ctx.y += 6;

        pdfUtils.drawSectionHeading(ctx, "Organization Details", 1);
        pdfUtils.drawParagraph(
          ctx,
          "Company Name: _________________________________________________",
          10,
        );
        pdfUtils.drawParagraph(
          ctx,
          "Contact Person: ________________________________________________",
          10,
        );
        pdfUtils.drawParagraph(
          ctx,
          "Email: _________________________________________________________",
          10,
        );
        pdfUtils.drawParagraph(
          ctx,
          "Date: __________________________________________________________",
          10,
        );

        for (const section of questionnairesSections) {
          if (section.id === "blockchain_security" && !isBlockchainFocused) continue;

          pdfUtils.newPage(ctx);
          pdfUtils.drawSectionHeading(ctx, section.title, 1);
          pdfUtils.drawParagraph(ctx, section.description, 9);
          ctx.y += 4;

          for (const question of section.questions) {
            if (question.blockchainOnly && !isBlockchainFocused) continue;

            pdfUtils.checkPageBreak(ctx, 30);
            pdfUtils.drawSectionHeading(ctx, question.question, 3);
            if (question.options) {
              for (const option of question.options) {
                pdfUtils.drawParagraph(ctx, `  [ ] ${option.label}`, 9);
              }
            } else if (question.type === "boolean") {
              pdfUtils.drawParagraph(ctx, "  [ ] Yes    [ ] No", 9);
            } else if (question.type === "text") {
              pdfUtils.drawParagraph(
                ctx,
                "  _______________________________________________________________",
                9,
              );
            }
            ctx.y += 3;
          }
        }

        pdfUtils.newPage(ctx);
        pdfUtils.drawParagraph(
          ctx,
          "Please submit this completed questionnaire through the Halogate portal or email it to your designated contact.",
          10,
        );
        pdfUtils.drawParagraph(
          ctx,
          "For questions about this assessment, please contact your Halogate representative.",
          10,
        );

        pdfUtils.finalizePdf(ctx);
        const pdfBuffer = await pdfPromise;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="security-questionnaire-template.pdf"',
        );
        res.setHeader("Content-Length", pdfBuffer.length);
        res.send(pdfBuffer);
      } catch (error) {
        logger.error("Error generating questionnaire template:", error);
        res.status(500).json({ error: "Failed to generate questionnaire template" });
      }
    },
  );

  // DELETE /api/security-questionnaires/:id - Delete questionnaire
  app.delete(
    "/api/security-questionnaires/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid questionnaire ID" });
        }

        const questionnaire = await storage.getSecurityQuestionnaire(id);
        if (!questionnaire) {
          return res.status(404).json({ error: "Questionnaire not found" });
        }

        await storage.deleteSecurityQuestionnaire(id);
        await logAuditEvent(
          req,
          "DELETE",
          "security_questionnaire",
          id.toString(),
          questionnaire.companyName || "Questionnaire",
        );
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting questionnaire:", error);
        res.status(500).json({ error: "Failed to delete questionnaire" });
      }
    }),
  );

  logger.info("[Routes] Security questionnaire routes registered");
}
