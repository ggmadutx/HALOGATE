/**
 * Regulatory Intelligence Routes
 *
 * Handles regulatory intelligence and monitoring:
 * - Monitoring status and control
 * - Regulatory updates management
 * - Subscriptions and notifications
 * - Impact analysis
 */

import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import { regulatoryIntelligenceService } from "../services/regulatoryIntelligenceService";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";
import OpenAI from "openai";
import { validateAIInput } from "../services/aiOutputValidationService";
import multer from "multer";
import { asyncHandler } from "../asyncHandler";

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
  pdfUpload.single("pdf")(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message || "File upload failed" });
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
    let userName: string | null = null;

    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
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

async function createRegulatoryAlertNotifications(update: any) {
  try {
    const orgProfiles = await storage.getOrgProfiles();

    for (const org of orgProfiles) {
      const orgIndustry = org.industry?.toLowerCase() || "";
      const affectedIndustries = update.affectedIndustries || [];

      const isAffected = affectedIndustries.some(
        (ind: string) =>
          ind.toLowerCase() === "all industries" ||
          orgIndustry.includes(ind.toLowerCase()) ||
          ind.toLowerCase().includes(orgIndustry),
      );

      if (isAffected && org.id) {
        await storage.createNotification({
          orgProfileId: org.id,
          userId: null,
          type: "regulatory_alert",
          title: `Regulatory Update: ${update.title}`,
          message:
            update.summary || `New ${update.regulation} update that may affect your organization.`,
          priority:
            update.impactLevel === "critical"
              ? "urgent"
              : update.impactLevel === "high"
                ? "high"
                : "normal",
          link: "/regulatory-intelligence",
        });
      }
    }
  } catch (error) {
    logger.error("Error creating regulatory alert notifications:", error);
  }
}

function getSecureContext(req: Request) {
  const user = req.user as any;
  const orgProfileId =
    user?.orgProfileId || user?.claims?.orgProfileId || user?.claims?.metadata?.orgProfileId;
  const role = user?.role || "auditor";

  if (!orgProfileId) {
    throw new Error("Missing organizational context in authenticated session");
  }

  return { orgProfileId: String(orgProfileId), role };
}

export function registerRegulatoryIntelligenceRoutes(app: Express): void {
  logger.info("[Routes] Registering regulatory intelligence routes");
  app.post(
    "/api/regulatory-intelligence/seed-alerts",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { seedRegulatoryAlerts } = await import("../seeds/regulatoryAlertsSeed");
        const result = await seedRegulatoryAlerts();
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_intelligence",
          "seed",
          `Seeded ${result.seeded} regulatory alerts`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error seeding regulatory alerts:", error);
        res.status(500).json({ error: "Failed to seed regulatory alerts" });
      }
    }),
  );
  // =====================================================
  // REGULATORY INTELLIGENCE ENGINE (Regulation Analyses)
  // =====================================================

  async function detectAndTranslateText(
    text: string,
    openai: OpenAI,
  ): Promise<{
    originalText: string;
    translatedText: string;
    detectedLanguage: string;
    wasTranslated: boolean;
  }> {
    const detectionPrompt = `Analyze the following text and:
1. Detect the language it's written in
2. If it's NOT in English, translate it to English while preserving all legal/regulatory terminology accurately
3. If it's already in English, return the text as-is

TEXT:
${text.substring(0, 10000)}

Respond in JSON format:
{
  "detectedLanguage": "The language name (e.g., 'English', 'Spanish', 'French', 'German', 'Portuguese', 'Chinese', 'Japanese', etc.)",
  "isEnglish": true/false,
  "translatedText": "The English translation (or original if already English)"
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: detectionPrompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices?.[0]?.message?.content;
      if (!content) {
        return {
          originalText: text,
          translatedText: text,
          detectedLanguage: "Unknown",
          wasTranslated: false,
        };
      }

      const result = JSON.parse(content);
      return {
        originalText: text,
        translatedText: result.translatedText || text,
        detectedLanguage: result.detectedLanguage || "Unknown",
        wasTranslated: !result.isEnglish,
      };
    } catch (error) {
      logger.error("Error detecting/translating language:", error);
      return {
        originalText: text,
        translatedText: text,
        detectedLanguage: "Unknown",
        wasTranslated: false,
      };
    }
  }

  app.get(
    "/api/regulation-analyses",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const analyses = await storage.getRegulationAnalyses();
        res.json(analyses);
      } catch (error) {
        logger.error("Error fetching regulation analyses:", error);
        res.status(500).json({ error: "Failed to fetch regulation analyses" });
      }
    }),
  );

  app.get(
    "/api/regulation-analyses/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const analysis = await storage.getRegulationAnalysis(req.params.id);
        if (!analysis) {
          return res.status(404).json({ error: "Analysis not found" });
        }
        const controls = await storage.getGeneratedControlsByAnalysis(analysis.id);
        res.json({ ...analysis, controls });
      } catch (error) {
        logger.error("Error fetching regulation analysis:", error);
        res.status(500).json({ error: "Failed to fetch regulation analysis" });
      }
    }),
  );

  app.post(
    "/api/regulation-analyses/analyze",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { regulatorySource, rawText, sourceUrl, sourceId } = req.body;

        if (!regulatorySource) {
          return res.status(400).json({ error: "regulatorySource is required" });
        }

        if (!rawText && !sourceUrl) {
          return res.status(400).json({ error: "Either rawText or sourceUrl is required" });
        }

        let textToAnalyze = rawText;

        if (sourceUrl && !rawText) {
          try {
            const isPdfUrl = sourceUrl.toLowerCase().endsWith(".pdf");

            const fetchResponse = await fetch(sourceUrl, {
              headers: {
                "User-Agent": "Mozilla/5.0 (compatible; HalogateBot/1.0; +https://halogate.io)",
                Accept: isPdfUrl
                  ? "application/pdf"
                  : "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,application/pdf;q=0.7,*/*;q=0.6",
              },
            });

            if (!fetchResponse.ok) {
              const statusMessages: Record<number, string> = {
                403: "This website blocks automated requests. Please copy the regulation text and paste it directly using the 'Paste Text' tab, or upload the PDF using the 'Upload PDF' tab.",
                404: "The page was not found. Please check the URL and try again.",
                500: "The website is experiencing issues. Please try again later or paste the text directly.",
                503: "The website is temporarily unavailable. Please try again later or paste the text directly.",
              };
              const message =
                statusMessages[fetchResponse.status] ||
                `Failed to fetch URL (${fetchResponse.status}). Please try pasting the text directly.`;
              return res.status(400).json({ error: message });
            }

            const contentType = fetchResponse.headers.get("content-type") || "";

            if (contentType.includes("application/pdf") || isPdfUrl) {
              try {
                const arrayBuffer = await fetchResponse.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);

                if (buffer.length > 10 * 1024 * 1024) {
                  return res.status(400).json({
                    error:
                      "PDF file is too large (max 10MB). Please upload a smaller file or paste the text directly.",
                  });
                }

                const { PDFParse } = await import("pdf-parse");
                const parser = new PDFParse({ data: buffer });
                const pdfData = await parser.getText();
                textToAnalyze = pdfData.text.replace(/\s+/g, " ").trim();

                if (!textToAnalyze || textToAnalyze.length < 50) {
                  return res.status(400).json({
                    error:
                      "Could not extract text from this PDF. It may be a scanned document or image-based PDF. Please use OCR software to extract the text and paste it directly.",
                  });
                }
              } catch (pdfError: any) {
                logger.error("Error parsing PDF from URL:", pdfError);
                const errorMessage = pdfError?.message || "";
                if (errorMessage.includes("password") || errorMessage.includes("encrypted")) {
                  return res.status(400).json({
                    error:
                      "This PDF is password-protected. Please download it, remove protection, and upload it directly.",
                  });
                }
                return res.status(400).json({
                  error:
                    "Failed to extract text from this PDF. Please download it and upload directly, or paste the text.",
                });
              }
            } else {
              const fetchedText = await fetchResponse.text();

              if (contentType.includes("text/html")) {
                textToAnalyze = fetchedText
                  .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
                  .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
                  .replace(/<[^>]+>/g, " ")
                  .replace(/&nbsp;/g, " ")
                  .replace(/&amp;/g, "&")
                  .replace(/&lt;/g, "<")
                  .replace(/&gt;/g, ">")
                  .replace(/&quot;/g, '"')
                  .replace(/&#39;/g, "'")
                  .replace(/\s+/g, " ")
                  .trim();
              } else {
                textToAnalyze = fetchedText;
              }

              if (!textToAnalyze || textToAnalyze.length < 50) {
                return res.status(400).json({
                  error:
                    "Could not extract meaningful text from the URL. Please paste the text directly.",
                });
              }
            }

            if (textToAnalyze.length > 50000) {
              textToAnalyze =
                textToAnalyze.substring(0, 50000) + "\n\n[Content truncated due to length...]";
            }
          } catch (fetchError) {
            logger.error("Error fetching URL:", fetchError);
            return res.status(400).json({
              error:
                "Failed to fetch content from URL. Please check the URL or paste the text directly.",
            });
          }
        }

        const guardrail = validateAIInput(textToAnalyze, { aiService: "regulation-analysis" });
        if (guardrail.blocked) {
          return res.status(400).json({
            error: "Input blocked by AI safety guardrail",
            reason: guardrail.reason,
            threats: guardrail.threats,
            piiDetected: guardrail.piiDetected,
          });
        }

        const openai = new OpenAI({
          apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
          baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || undefined,
        });

        const translationResult = await detectAndTranslateText(textToAnalyze, openai);
        const textForAnalysis = translationResult.wasTranslated
          ? translationResult.translatedText
          : textToAnalyze;

        const languageContext = translationResult.wasTranslated
          ? `\n\nNOTE: This document was originally in ${translationResult.detectedLanguage} and has been automatically translated to English for analysis.`
          : "";

        const analysisPrompt = `You are a regulatory compliance expert specializing in blockchain and cryptocurrency regulations. Analyze the following regulatory text and extract actionable compliance obligations.${languageContext}

REGULATORY SOURCE: ${regulatorySource}
RAW TEXT:
${textForAnalysis}

Analyze this text and provide a structured response with:
1. A clear summary of the compliance obligation
2. Impact level (low, medium, high, critical)
3. Which Halogate pillar it maps to (isolation, erasure, transparency, sovereignty)
4. 1-3 specific technical controls that would satisfy this requirement

OUTPUT FORMAT (JSON):
{
  "obligationSummary": "Clear description of what the regulation requires",
  "impactLevel": "low" | "medium" | "high" | "critical",
  "pillar": "isolation" | "erasure" | "transparency" | "sovereignty",
  "controls": [
    {
      "controlId": "Generated control ID like GDPR-17-01",
      "policyStatement": "The organization shall...",
      "technicalSpecification": "Implement X using Y technology...",
      "auditEvidence": "Documentation showing...",
      "automationReadiness": "low" | "medium" | "high",
      "implementationComplexity": 1-5
    }
  ]
}`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: analysisPrompt }],
          response_format: { type: "json_object" },
        });

        const messageContent = response.choices?.[0]?.message?.content;
        if (!messageContent) {
          return res.status(500).json({ error: "AI analysis returned empty response" });
        }

        let analysisResult;
        try {
          analysisResult = JSON.parse(messageContent);
        } catch (parseError) {
          logger.error("Failed to parse AI response:", parseError);
          return res.status(500).json({ error: "Failed to parse AI analysis result" });
        }

        if (!analysisResult.obligationSummary || !analysisResult.impactLevel) {
          return res.status(500).json({ error: "AI analysis returned incomplete data" });
        }

        const { orgProfileId } = getSecureContext(req);
        const user = req.user as any;
        const analysis = await storage.createRegulationAnalysis({
          orgProfileId,
          sourceId: sourceId || `${regulatorySource}-${Date.now()}`,
          regulatorySource,
          rawText: textToAnalyze,
          obligationSummary: analysisResult.obligationSummary,
          impactLevel: analysisResult.impactLevel,
          pillar: analysisResult.pillar,
          analyzedBy: user?.claims?.sub,
          status: "pending",
          detectedLanguage: translationResult.detectedLanguage,
          wasTranslated: translationResult.wasTranslated,
        });

        const createdControls = [];
        for (const ctrl of analysisResult.controls || []) {
          const control = await storage.createGeneratedControl({
            orgProfileId,
            analysisId: analysis.id,
            controlId: ctrl.controlId,
            policyStatement: ctrl.policyStatement,
            technicalSpecification: ctrl.technicalSpecification,
            auditEvidence: ctrl.auditEvidence,
            automationReadiness: ctrl.automationReadiness,
            implementationComplexity: ctrl.implementationComplexity,
          });
          createdControls.push(control);
        }

        res.status(201).json({
          analysis,
          controls: createdControls,
          detectedLanguage: translationResult.detectedLanguage,
          wasTranslated: translationResult.wasTranslated,
        });
      } catch (error) {
        logger.error("Error analyzing regulatory text:", error);
        res.status(500).json({ error: "Failed to analyze regulatory text" });
      }
    }),
  );

  app.post(
    "/api/regulation-analyses/analyze-pdf",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    handlePdfUpload,
    async (req: Request, res: Response) => {
      try {
        const { regulatorySource, sourceId } = req.body;

        if (!regulatorySource) {
          return res.status(400).json({ error: "regulatorySource is required" });
        }

        if (!req.file) {
          return res.status(400).json({ error: "PDF file is required" });
        }

        let textToAnalyze: string;
        try {
          const { PDFParse } = await import("pdf-parse");
          const parser = new PDFParse({ data: req.file.buffer });
          const pdfData = await parser.getText();
          textToAnalyze = pdfData.text.replace(/\s+/g, " ").trim();

          if (!textToAnalyze || textToAnalyze.length < 50) {
            return res.status(400).json({
              error:
                "Could not extract text from this PDF. It may be a scanned document or image-based PDF. Please use OCR software to extract the text and paste it directly.",
            });
          }
        } catch (pdfError: any) {
          logger.error("Error parsing PDF:", pdfError);
          const errorMessage = pdfError?.message || "";
          if (errorMessage.includes("password") || errorMessage.includes("encrypted")) {
            return res.status(400).json({
              error:
                "This PDF is password-protected or encrypted. Please remove the password protection and try again, or paste the text directly.",
            });
          }
          return res.status(400).json({
            error:
              "Failed to extract text from this PDF. Please ensure it's a text-based PDF (not a scanned image) and try again, or paste the text directly.",
          });
        }

        if (textToAnalyze.length > 50000) {
          textToAnalyze =
            textToAnalyze.substring(0, 50000) + "\n\n[Content truncated due to length...]";
        }

        const guardrail2 = validateAIInput(textToAnalyze, {
          aiService: "regulation-analysis-upload",
        });
        if (guardrail2.blocked) {
          return res.status(400).json({
            error: "Input blocked by AI safety guardrail",
            reason: guardrail2.reason,
            threats: guardrail2.threats,
            piiDetected: guardrail2.piiDetected,
          });
        }

        const openai = new OpenAI({
          apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
          baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || undefined,
        });

        const translationResult = await detectAndTranslateText(textToAnalyze, openai);
        const textForAnalysis = translationResult.wasTranslated
          ? translationResult.translatedText
          : textToAnalyze;

        const languageContext = translationResult.wasTranslated
          ? `\n\nNOTE: This document was originally in ${translationResult.detectedLanguage} and has been automatically translated to English for analysis.`
          : "";

        const analysisPrompt = `You are a regulatory compliance expert specializing in blockchain and cryptocurrency regulations. Analyze the following regulatory text and extract actionable compliance obligations.${languageContext}

REGULATORY SOURCE: ${regulatorySource}
RAW TEXT:
${textForAnalysis}

Analyze this text and provide a structured response with:
1. A clear summary of the compliance obligation
2. Impact level (low, medium, high, critical)
3. Which Halogate pillar it maps to (isolation, erasure, transparency, sovereignty)
4. 1-3 specific technical controls that would satisfy this requirement

OUTPUT FORMAT (JSON):
{
  "obligationSummary": "Clear description of what the regulation requires",
  "impactLevel": "low" | "medium" | "high" | "critical",
  "pillar": "isolation" | "erasure" | "transparency" | "sovereignty",
  "controls": [
    {
      "controlId": "Generated control ID like GDPR-17-01",
      "policyStatement": "The organization shall...",
      "technicalSpecification": "Implement X using Y technology...",
      "auditEvidence": "Documentation showing...",
      "automationReadiness": "low" | "medium" | "high",
      "implementationComplexity": 1-5
    }
  ]
}`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: analysisPrompt }],
          response_format: { type: "json_object" },
        });

        const messageContent = response.choices?.[0]?.message?.content;
        if (!messageContent) {
          return res.status(500).json({ error: "AI analysis returned empty response" });
        }

        let analysisResult;
        try {
          analysisResult = JSON.parse(messageContent);
        } catch (parseError) {
          logger.error("Failed to parse AI response:", parseError);
          return res.status(500).json({ error: "Failed to parse AI analysis result" });
        }

        if (!analysisResult.obligationSummary || !analysisResult.impactLevel) {
          return res.status(500).json({ error: "AI analysis returned incomplete data" });
        }

        const { orgProfileId } = getSecureContext(req);
        const user = req.user as any;
        const analysis = await storage.createRegulationAnalysis({
          orgProfileId,
          sourceId: sourceId || `${regulatorySource}-${Date.now()}`,
          regulatorySource,
          rawText: textToAnalyze,
          obligationSummary: analysisResult.obligationSummary,
          impactLevel: analysisResult.impactLevel,
          pillar: analysisResult.pillar,
          analyzedBy: user?.claims?.sub,
          status: "pending",
          detectedLanguage: translationResult.detectedLanguage,
          wasTranslated: translationResult.wasTranslated,
        });

        const createdControls = [];
        for (const ctrl of analysisResult.controls || []) {
          const control = await storage.createGeneratedControl({
            orgProfileId,
            analysisId: analysis.id,
            controlId: ctrl.controlId,
            policyStatement: ctrl.policyStatement,
            technicalSpecification: ctrl.technicalSpecification,
            auditEvidence: ctrl.auditEvidence,
            automationReadiness: ctrl.automationReadiness,
            implementationComplexity: ctrl.implementationComplexity,
          });
          createdControls.push(control);
        }

        res.status(201).json({
          analysis,
          controls: createdControls,
          detectedLanguage: translationResult.detectedLanguage,
          wasTranslated: translationResult.wasTranslated,
        });
      } catch (error) {
        logger.error("Error analyzing PDF:", error);
        res.status(500).json({ error: "Failed to analyze PDF document" });
      }
    },
  );

  app.patch(
    "/api/regulation-analyses/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const analysis = await storage.updateRegulationAnalysis(req.params.id, req.body);
        if (!analysis) {
          return res.status(404).json({ error: "Analysis not found" });
        }
        res.json(analysis);
      } catch (error) {
        logger.error("Error updating regulation analysis:", error);
        res.status(500).json({ error: "Failed to update regulation analysis" });
      }
    }),
  );

  app.get(
    "/api/generated-controls",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const controls = await storage.getAllGeneratedControls();
        res.json(controls);
      } catch (error) {
        logger.error("Error fetching generated controls:", error);
        res.status(500).json({ error: "Failed to fetch generated controls" });
      }
    }),
  );

  app.patch(
    "/api/generated-controls/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const control = await storage.updateGeneratedControl(req.params.id, req.body);
        if (!control) {
          return res.status(404).json({ error: "Control not found" });
        }
        res.json(control);
      } catch (error) {
        logger.error("Error updating generated control:", error);
        res.status(500).json({ error: "Failed to update generated control" });
      }
    }),
  );

  app.post(
    "/api/regulation-analyses/detect-conflict",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlA, controlB } = req.body;

        if (!controlA || !controlB) {
          return res.status(400).json({ error: "controlA and controlB are required" });
        }

        const conflictInput = `${JSON.stringify(controlA)} ${JSON.stringify(controlB)}`;
        const guardrailConflict = validateAIInput(conflictInput, {
          aiService: "conflict-detection",
        });
        if (guardrailConflict.blocked) {
          return res.status(400).json({
            error: "Input blocked by AI safety guardrail",
            reason: guardrailConflict.reason,
            threats: guardrailConflict.threats,
            piiDetected: guardrailConflict.piiDetected,
          });
        }

        const openai = new OpenAI();

        const conflictPrompt = `### TASK: COMPLIANCE COLLISION DETECTION
Analyze the following two regulatory controls and determine if they are in conflict.

CONTROL A:
${JSON.stringify(controlA, null, 2)}

CONTROL B:
${JSON.stringify(controlB, null, 2)}

### DEFINITION OF CONFLICT:
- Mutual Exclusivity: Action A makes Action B impossible (e.g., Delete vs. Retain).
- Temporal Conflict: Deadlines overlap or contradict (e.g., 24hr vs. 30-day requirement).
- Jurisdiction Clash: EU GDPR vs. local non-EU data sovereignty laws.

### OUTPUT FORMAT (JSON):
{
  "isConflict": boolean,
  "severity": "High" | "Medium" | "Low" | "None",
  "conflictType": "mutual_exclusivity" | "temporal" | "jurisdiction" | "none",
  "reasoning": "Explain why they clash or don't clash",
  "suggestedRemediation": "How to merge or resolve using Halogate techniques like crypto-shredding, selective retention, etc."
}`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: conflictPrompt }],
          response_format: { type: "json_object" },
        });

        const messageContent = response.choices?.[0]?.message?.content;
        if (!messageContent) {
          return res.status(500).json({ error: "AI conflict analysis returned empty response" });
        }

        let conflictResult;
        try {
          conflictResult = JSON.parse(messageContent);
        } catch (parseError) {
          logger.error("Failed to parse conflict analysis response:", parseError);
          return res.status(500).json({ error: "Failed to parse conflict analysis result" });
        }
        res.json(conflictResult);
      } catch (error) {
        logger.error("Error detecting conflict:", error);
        res.status(500).json({ error: "Failed to detect conflict" });
      }
    }),
  );

  app.post(
    "/api/regulation-analyses/batch-conflict-check",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { newControl } = req.body;

        if (!newControl) {
          return res.status(400).json({ error: "newControl is required" });
        }

        const existingControls = await storage.getAllGeneratedControls();
        const privacyControls = await storage.getPrivacyControls();

        const allControls = [
          ...existingControls.map((c) => ({
            id: c.controlId,
            action: c.policyStatement,
            source: "generated",
          })),
          ...privacyControls.map((c) => ({
            id: c.controlId,
            action: c.description,
            source: "pcm",
          })),
        ];

        const openai = new OpenAI();
        const conflicts = [];

        for (const existing of allControls.slice(0, 10)) {
          const conflictPrompt = `Quickly analyze if these two controls conflict:
CONTROL A: ${JSON.stringify(newControl)}
CONTROL B: ${JSON.stringify(existing)}

OUTPUT (JSON): {"isConflict": boolean, "severity": "High"|"Medium"|"Low"|"None", "reason": "brief explanation"}`;

          const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: conflictPrompt }],
            response_format: { type: "json_object" },
          });

          const content = response.choices?.[0]?.message?.content || "{}";
          let result;
          try {
            result = JSON.parse(content);
          } catch {
            continue;
          }
          if (result.isConflict) {
            conflicts.push({
              existingControl: existing,
              ...result,
            });
          }
        }

        res.json({ conflicts, checkedCount: Math.min(allControls.length, 10) });
      } catch (error) {
        logger.error("Error in batch conflict check:", error);
        res.status(500).json({ error: "Failed to perform batch conflict check" });
      }
    }),
  );
}
