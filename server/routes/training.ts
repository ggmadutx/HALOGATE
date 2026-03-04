/**
 * Training Routes
 * 
 * Handles training-related operations:
 * - Training modules catalog
 * - Training progress tracking
 * - Training assignments
 * - Quizzes and certification
 */

import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { db } from "../db";
import { trainingProgress, trainingModules, users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { cache } from "../lib/cache";
import { enforceUsageLimit, METERED_METRICS } from "../middleware/usageLimits";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { createPaginatedResponse, paginateArray } from "../inputValidation";
import PDFDocument from "pdfkit";
import { drawHalogateHeader, drawCertificateBorder, drawCertificateFooter } from "../pdfBranding";
import { logger } from "../logger";

const trainingProgressInputSchema = z.object({
  moduleId: z.string().min(1),
  status: z.enum(["not_started", "in_progress", "completed"]).optional(),
});

const trainingProgressUpdateSchema = z.object({
  status: z.enum(["not_started", "in_progress", "completed"]).optional(),
  score: z.number().optional(),
});

const trainingAssignmentInputSchema = z.object({
  moduleId: z.string().min(1, "Module ID is required"),
  scope: z.enum(["individual", "department", "all_users"]).default("individual"),
  targetUserId: z.string().optional().nullable(),
  targetDepartment: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export function registerTrainingRoutes(app: Express): void {
  logger.info("[Routes] Registering training routes");

  app.get("/api/training/modules", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const allModules = await storage.getTrainingModules();

      // Optional duration filters (in minutes)
      const minDuration = req.query.minDuration ? parseInt(req.query.minDuration as string) : null;
      const maxDuration = req.query.maxDuration ? parseInt(req.query.maxDuration as string) : null;
      const requiredOnly = req.query.requiredOnly === "true";

      let modules = allModules;
      if (minDuration !== null && !isNaN(minDuration)) {
        modules = modules.filter(m => (m as any).duration != null && (m as any).duration >= minDuration);
      }
      if (maxDuration !== null && !isNaN(maxDuration)) {
        modules = modules.filter(m => (m as any).duration != null && (m as any).duration <= maxDuration);
      }
      if (requiredOnly) {
        modules = modules.filter(m => (m as any).isRequired === true);
      }

      if (req.query.page) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const offset = (page - 1) * limit;
        const total = modules.length;
        const paginatedData = modules.slice(offset, offset + limit);
        return res.json(createPaginatedResponse(paginatedData, total, page, limit));
      }

      res.json(modules);
    } catch (error) {
      logger.error("Error fetching training modules:", error);
      res.status(500).json({ error: "Failed to fetch training modules" });
    }
  });

  app.get("/api/training/progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const rawProgress = await storage.getTrainingProgress(userId);
      const now = new Date();
      const progress = rawProgress.map((p: any) => {
        const due = p.dueDate ? new Date(p.dueDate) : null;
        return {
          ...p,
          isOverdue: due != null && due < now && p.status !== "completed",
          daysUntilDue: due != null ? Math.ceil((due.getTime() - now.getTime()) / 86_400_000) : null,
        };
      });
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(progress, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(progress);
    } catch (error) {
      logger.error("Error fetching training progress:", error);
      res.status(500).json({ error: "Failed to fetch training progress" });
    }
  });

  app.post("/api/training/progress", isAuthenticated, validateBody(trainingProgressInputSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized - user ID required" });
      }
      const { moduleId, status } = req.body;

      const existingProgress = await storage.getTrainingProgressByUserModule(moduleId, userId);
      if (existingProgress) {
        if (existingProgress.status === "not_started" && (status === "in_progress" || !status)) {
          const updated = await storage.updateTrainingProgressByUser(moduleId, userId, {
            status: "in_progress",
            startedAt: new Date(),
          });
          return res.json(updated);
        }
        return res.json(existingProgress);
      }

      const newProgress = await storage.createTrainingProgress({
        userId,
        moduleId,
        status: status || "in_progress",
        startedAt: new Date(),
      });
      res.json(newProgress);
    } catch (error) {
      logger.error("Error creating training progress:", error);
      res.status(500).json({ error: "Failed to create training progress" });
    }
  });

  app.patch("/api/training/progress/:moduleId", isAuthenticated, validateBody(trainingProgressUpdateSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized - user ID required" });
      }
      const { moduleId } = req.params;
      const updateData = req.body;

      if (updateData.status === "completed") {
        const existingProgress = await storage.getTrainingProgressByUserModule(moduleId, userId);

        if (!existingProgress) {
          return res.status(404).json({ error: "Training progress not found" });
        }

        if (existingProgress.status === "not_started") {
          return res.status(400).json({
            error: "Cannot complete training: must be in progress first. Please start the training module."
          });
        }

        const finalScore = updateData.score ?? existingProgress.score;
        if (!finalScore || finalScore < 80) {
          return res.status(400).json({
            error: "Cannot complete training: minimum score of 80% required. Current score: " + (finalScore || 0) + "%"
          });
        }

        updateData.completedAt = new Date();

        logger.info(`[Training] User ${userId} completed module ${moduleId} with score ${finalScore}%`);
      }

      const updated = await storage.updateTrainingProgressByUser(moduleId, userId, updateData);
      if (!updated) {
        return res.status(404).json({ error: "Training progress not found or not authorized" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating training progress:", error);
      res.status(500).json({ error: "Failed to update training progress" });
    }
  });

  app.post("/api/training/modules/seed", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const existingModules = await storage.getTrainingModules();
      if (existingModules.length > 0) {
        return res.status(400).json({ error: "Training modules already exist. Clear existing modules first." });
      }

      const trainingModules = [
        {
          title: "Data Classification Levels",
          description: "Understanding the four levels of data classification: Public, Internal, Confidential, and Secret",
          content: `DATA CLASSIFICATION LEVELS

This module covers the four-tier data classification system required for SOC 2 and GDPR compliance.

LEVEL 1: PUBLIC
- Definition: Information that can be freely shared
- Examples: Marketing materials, public blockchain data, anonymized statistics
- Handling: No restrictions on distribution

LEVEL 2: INTERNAL
- Definition: Business information not intended for public disclosure
- Examples: Internal procedures, non-sensitive business communications
- Handling: Share only with employees and authorized contractors

LEVEL 3: CONFIDENTIAL
- Definition: Sensitive business or personal data
- Examples: Customer PII, financial records, KYC documents, wallet-identity links
- Handling: Encrypted at rest and in transit, access logging required

LEVEL 4: SECRET
- Definition: Highly sensitive data requiring maximum protection
- Examples: Private keys, master encryption keys, regulatory investigation data
- Handling: Hardware security modules, strict need-to-know access`,
          category: "data_protection",
          durationMinutes: 30,
          order: 1,
          isRequired: true,
        },
        {
          title: "GDPR Fundamentals",
          description: "Core principles of the General Data Protection Regulation and compliance requirements",
          content: `GDPR FUNDAMENTALS

KEY PRINCIPLES:
1. Lawfulness, Fairness, and Transparency
2. Purpose Limitation
3. Data Minimization
4. Accuracy
5. Storage Limitation
6. Integrity and Confidentiality
7. Accountability

DATA SUBJECT RIGHTS:
- Right to Access
- Right to Rectification
- Right to Erasure (Right to be Forgotten)
- Right to Restrict Processing
- Right to Data Portability
- Right to Object`,
          category: "privacy",
          durationMinutes: 45,
          order: 2,
          isRequired: true,
        },
        {
          title: "Privacy by Design",
          description: "Implementing privacy-first development practices in blockchain and Web3 applications",
          content: `PRIVACY BY DESIGN

FOUNDATIONAL PRINCIPLES:
1. Proactive not Reactive
2. Privacy as the Default
3. Privacy Embedded into Design
4. Full Functionality
5. End-to-End Security
6. Visibility and Transparency
7. Respect for User Privacy`,
          category: "development",
          durationMinutes: 40,
          order: 3,
          isRequired: true,
        },
        {
          title: "Data Subject Access Requests (DSAR)",
          description: "Handling and responding to data access, deletion, and portability requests",
          content: `DSAR HANDLING

REQUEST TYPES:
1. Access Request - Provide copy of all personal data
2. Deletion Request - Right to erasure
3. Rectification Request - Correct inaccurate data
4. Portability Request - Provide data in machine-readable format
5. Restriction Request - Limit processing of data

RESPONSE TIMELINE:
- Initial acknowledgment: Within 48 hours
- Full response: Within 30 days (extendable to 60 days for complex requests)`,
          category: "operations",
          durationMinutes: 35,
          order: 4,
          isRequired: true,
        },
        {
          title: "Incident Response for Privacy Breaches",
          description: "Protocols for detecting, containing, and reporting data breaches",
          content: `INCIDENT RESPONSE

PHASES:
1. Detection and Identification
2. Containment
3. Eradication
4. Recovery
5. Post-Incident Review

BREACH NOTIFICATION:
- Regulatory: Within 72 hours
- Affected individuals: Without undue delay if high risk`,
          category: "security",
          durationMinutes: 50,
          order: 5,
          isRequired: true,
        },
        {
          title: "Blockchain Privacy Considerations",
          description: "Privacy challenges and solutions specific to blockchain and distributed ledger technologies",
          content: `BLOCKCHAIN PRIVACY

CHALLENGES:
- Immutability vs Right to Erasure
- Pseudonymity vs Anonymity
- Public Ledgers and Data Exposure
- Cross-border Data Transfers

SOLUTIONS:
- Off-chain Storage
- Zero-Knowledge Proofs
- Encryption Before Recording
- Privacy-Preserving Protocols`,
          category: "blockchain",
          durationMinutes: 60,
          order: 6,
          isRequired: true,
        },
      ];

      const created = [];
      for (const module of trainingModules) {
        const result = await storage.createTrainingModule(module);
        created.push(result);
      }

      res.json({ message: `Successfully created ${created.length} training modules`, modules: created });
    } catch (error) {
      logger.error("Error seeding training modules:", error);
      res.status(500).json({ error: "Failed to seed training modules" });
    }
  });

  app.get("/api/training/assignments", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const rows = await storage.getTrainingAssignments();
      const now = new Date();
      const assignments = rows.map(a => ({
        ...a,
        isOverdue: a.dueDate != null && new Date(a.dueDate) < now && a.isActive,
        daysUntilDue: a.dueDate != null
          ? Math.ceil((new Date(a.dueDate).getTime() - now.getTime()) / 86400000)
          : null,
      }));
      res.json(assignments);
    } catch (error) {
      logger.error("Error fetching training assignments:", error);
      res.status(500).json({ error: "Failed to fetch training assignments" });
    }
  });

  app.get("/api/training/assignments/user", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const allAssignments = await storage.getTrainingAssignments();
      const now = new Date();
      const userAssignments = allAssignments
        .filter(a => a.isActive && (a.scope === "all_users" || a.targetUserId === userId))
        .map(a => ({
          ...a,
          isOverdue: a.dueDate != null && new Date(a.dueDate) < now,
          daysUntilDue: a.dueDate != null
            ? Math.ceil((new Date(a.dueDate).getTime() - now.getTime()) / 86400000)
            : null,
        }));
      res.json(userAssignments);
    } catch (error) {
      logger.error("Error fetching user assignments:", error);
      res.status(500).json({ error: "Failed to fetch user assignments" });
    }
  });

  app.get("/api/training/progress/all", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      const offset = (page - 1) * limit;

      const targetOrgProfileId = req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId;

      const [progress, totalCountResult] = await Promise.all([
        storage.getAllTrainingProgress(targetOrgProfileId, limit, offset),
        db.select({ count: sql<number>`count(*)::int` })
          .from(trainingProgress)
          .innerJoin(users, eq(trainingProgress.userId, users.id))
          .where(targetOrgProfileId ? eq(users.orgProfileId, targetOrgProfileId) : undefined),
      ]);

      const totalCount = totalCountResult[0]?.count || 0;
      const now = new Date();
      const progressWithFields = progress.map((p: any) => {
        const due = p.dueDate ? new Date(p.dueDate) : null;
        return {
          ...p,
          isOverdue: due != null && due < now && p.status !== "completed",
          daysUntilDue: due != null ? Math.ceil((due.getTime() - now.getTime()) / 86_400_000) : null,
        };
      });
      res.json(createPaginatedResponse(progressWithFields, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching all training progress:", error);
      res.status(500).json({ error: "Failed to fetch training progress" });
    }
  });

  app.post("/api/training/assignments", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), enforceUsageLimit(METERED_METRICS.TRAINING_ASSIGNMENTS), validateBody(trainingAssignmentInputSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const assignedBy = user?.claims?.sub;
      if (!assignedBy) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { moduleId, scope, targetUserId, targetDepartment, dueDate, notes } = req.body;
      
      const assignment = await storage.createTrainingAssignment({
        moduleId,
        scope,
        targetUserId: scope === "individual" ? targetUserId : null,
        targetDepartment: scope === "department" ? targetDepartment : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedBy,
        notes,
        isActive: true,
      });

      const assignerUser = await storage.getUser(assignedBy);
      const orgProfileId = assignerUser?.orgProfileId;

      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const allUsers = await storage.getAllUsers(orgProfileId);
      let targetUsers: typeof allUsers = [];

      if (scope === "all_users") {
        targetUsers = allUsers;
      } else if (scope === "individual" && targetUserId) {
        targetUsers = allUsers.filter(u => u.id === targetUserId);
      } else if (scope === "department" && targetDepartment) {
        targetUsers = allUsers.filter(u => u.department === targetDepartment);
      }

      const progressEntries = targetUsers.map(u => ({
        userId: u.id,
        moduleId,
        assignmentId: assignment.id,
        status: "not_started" as const,
        dueDate: dueDate ? new Date(dueDate) : null,
      }));

      if (progressEntries.length > 0) {
        await storage.createBulkTrainingProgress(progressEntries);
      }

      res.json({ 
        assignment, 
        usersAssigned: targetUsers.length,
        message: `Training assigned to ${targetUsers.length} user(s)` 
      });
    } catch (error) {
      logger.error("Error creating training assignment:", error);
      res.status(500).json({ error: "Failed to create training assignment" });
    }
  });

  app.patch("/api/training/assignments/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTrainingAssignment(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Assignment not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating training assignment:", error);
      res.status(500).json({ error: "Failed to update training assignment" });
    }
  });

  app.delete("/api/training/assignments/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteTrainingAssignment(id);
      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting training assignment:", error);
      res.status(500).json({ error: "Failed to delete training assignment" });
    }
  });

  app.get("/api/training/stats", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const targetOrgProfileId = req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId;
      const allProgress = await storage.getAllTrainingProgress(targetOrgProfileId);
      const modules = await storage.getTrainingModules();

      const stats = {
        totalModules: modules.length,
        totalEnrollments: allProgress.length,
        completedEnrollments: allProgress.filter(p => p.status === "completed").length,
        inProgressEnrollments: allProgress.filter(p => p.status === "in_progress").length,
        averageScore: allProgress.filter(p => p.score).reduce((sum, p) => sum + (p.score || 0), 0) / (allProgress.filter(p => p.score).length || 1),
        completionRate: allProgress.length > 0 
          ? (allProgress.filter(p => p.status === "completed").length / allProgress.length * 100).toFixed(1)
          : "0.0",
      };

      res.json(stats);
    } catch (error) {
      logger.error("Error fetching training stats:", error);
      res.status(500).json({ error: "Failed to fetch training stats" });
    }
  });

  app.get("/api/training/quiz/:moduleId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { moduleId } = req.params;
      const questions = await storage.getTrainingQuestions(moduleId);
      
      const sanitizedQuestions = questions.map(q => ({
        id: q.id,
        moduleId: q.moduleId,
        question: q.question,
        options: q.options,
        order: q.order,
      }));
      
      res.json(sanitizedQuestions);
    } catch (error) {
      logger.error("Error fetching quiz questions:", error);
      res.status(500).json({ error: "Failed to fetch quiz questions" });
    }
  });

  app.post("/api/training/quiz/:moduleId/submit", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { moduleId } = req.params;
      const { answers } = req.body;
      const user = req.user as any;
      const userId = user?.claims?.sub || user?.id;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({ error: "Answers must be an array" });
      }

      const questions = await storage.getTrainingQuestions(moduleId);

      if (questions.length === 0) {
        return res.status(404).json({ error: "No questions found for this module" });
      }

      const previousAttempts = await storage.getQuizAttempts(userId, moduleId);
      const MAX_ATTEMPTS = 3;

      const alreadyPassed = previousAttempts.some(attempt => attempt.passed);
      if (alreadyPassed) {
        return res.status(400).json({
          error: "You have already passed this quiz. No need to retake.",
          passed: true
        });
      }

      if (previousAttempts.length >= MAX_ATTEMPTS) {
        return res.status(400).json({
          error: `Maximum ${MAX_ATTEMPTS} attempts reached for this quiz. Please contact your administrator for assistance.`,
          attemptsRemaining: 0,
          maxAttempts: MAX_ATTEMPTS
        });
      }

      // Detect final-attempt failure: this attempt will exhaust the allowed quota
      const isFinalAttempt = previousAttempts.length === MAX_ATTEMPTS - 1;

      let correctCount = 0;
      const gradedAnswers = answers.map((answer: { questionId: string; selectedOptionId: string }) => {
        const question = questions.find(q => q.id === answer.questionId);
        const isCorrect = question?.correctOptionId === answer.selectedOptionId;
        if (isCorrect) correctCount++;
        return {
          questionId: answer.questionId,
          selectedOptionId: answer.selectedOptionId,
          isCorrect,
          correctOptionId: question?.correctOptionId,
          explanation: question?.explanation,
        };
      });

      const score = Math.round((correctCount / questions.length) * 100);
      const passed = score >= 80;

      const attempt = await storage.createQuizAttempt({
        userId,
        moduleId,
        score,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        passed,
        answers: gradedAnswers,
        completedAt: new Date(),
      });

      if (passed) {
        await storage.updateTrainingProgressByUser(moduleId, userId, {
          status: "completed",
          completedAt: new Date(),
          score,
        });

        try {
          const module = await storage.getTrainingModule(moduleId);
          const moduleName = module?.title || "Training Module";
          const userRecord = await storage.getUserById(userId);
          const orgId = userRecord?.orgId || userRecord?.orgProfileId;

          await phase2AutomationService.createTrainingEvidenceRecord(
            moduleId,
            moduleName,
            userId,
            score,
            orgId,
            module?.linkedControlIds
          );
          logger.info(`[AutomationSuccess] Created evidence record for training completion: ${moduleName}`);
        } catch (automationError) {
          logger.error("[AutomationError] Failed to create training evidence:", automationError);
        }
      } else if (isFinalAttempt) {
        // Automation: all attempts exhausted → manager escalation task (fire-and-forget)
        try {
          const module = await storage.getTrainingModule(moduleId);
          const moduleName = module?.title || "Training Module";
          phase2AutomationService
            .createTrainingFailureEscalationTask(userId, moduleId, moduleName)
            .catch(err => logger.warn("[AutomationWarn] Training failure escalation task creation failed:", err));
        } catch (escalationError) {
          logger.warn("[AutomationWarn] Failed to trigger training failure escalation:", escalationError);
        }
      }

      res.json({
        attemptId: attempt.id,
        score,
        passed,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        passingScore: 80,
        gradedAnswers,
      });
    } catch (error) {
      logger.error("Error submitting quiz:", error);
      res.status(500).json({ error: "Failed to submit quiz" });
    }
  });

  app.get("/api/training/certificate/:moduleId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { moduleId } = req.params;
      const user = req.user as any;
      const userId = user?.claims?.sub || user?.id;
      const userName = user?.claims?.first_name && user?.claims?.last_name 
        ? `${user?.claims?.first_name} ${user?.claims?.last_name}` 
        : user?.claims?.email || "Training Participant";

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const progress = await storage.getTrainingProgress(userId);
      const moduleProgress = progress.find(p => p.moduleId === moduleId);

      if (!moduleProgress) {
        return res.status(404).json({ error: "Training progress not found for this module" });
      }

      if (moduleProgress.status !== "completed") {
        return res.status(400).json({ error: "Module must be completed to generate certificate" });
      }

      if (!moduleProgress.score || moduleProgress.score < 80) {
        return res.status(400).json({ error: "A score of 80% or higher is required for certification" });
      }

      const modules = await storage.getTrainingModules();
      const module = modules.find(m => m.id === moduleId);

      if (!module) {
        return res.status(404).json({ error: "Training module not found" });
      }

      const certificateId = `CERT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const completionDate = moduleProgress.completedAt 
        ? new Date(moduleProgress.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

      const doc = new PDFDocument({ 
        size: 'LETTER', 
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="certificate-${moduleId}-${certificateId}.pdf"`);

      doc.pipe(res);

      const pageWidth = 792;
      const pageHeight = 612;
      const centerX = pageWidth / 2;

      drawCertificateBorder(doc, pageWidth, pageHeight);
      const contentStartY = drawHalogateHeader(doc, pageWidth, 55, { useImage: true });

      doc.fillColor('#0A192F')
         .fontSize(36)
         .font('Helvetica-Bold')
         .text('Certificate of Completion', 50, 220, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#8892B0')
         .fontSize(14)
         .font('Helvetica')
         .text('This is to certify that', 50, 280, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#0A192F')
         .fontSize(28)
         .font('Helvetica-Bold')
         .text(userName, 50, 310, { align: 'center', width: pageWidth - 100 });

      doc.strokeColor('#64FFDA')
         .lineWidth(1)
         .moveTo(centerX - 150, 350)
         .lineTo(centerX + 150, 350)
         .stroke();

      doc.fillColor('#8892B0')
         .fontSize(14)
         .font('Helvetica')
         .text('has successfully completed the training module', 50, 375, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#0A192F')
         .fontSize(22)
         .font('Helvetica-Bold')
         .text(module.title, 50, 405, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#64FFDA')
         .fontSize(16)
         .font('Helvetica-Bold')
         .text(`Score: ${moduleProgress.score}%`, 50, 445, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#8892B0')
         .fontSize(12)
         .font('Helvetica')
         .text('demonstrating competency in privacy compliance and data protection principles', 50, 475, { align: 'center', width: pageWidth - 100 });

      doc.fillColor('#0A192F')
         .fontSize(12)
         .font('Helvetica')
         .text(`Completion Date: ${completionDate}`, 100, 500);

      doc.fillColor('#0A192F')
         .fontSize(12)
         .font('Helvetica')
         .text(`Certificate ID: ${certificateId}`, pageWidth - 300, 500);

      doc.strokeColor('#0A192F')
         .lineWidth(1)
         .moveTo(centerX - 100, 530)
         .lineTo(centerX + 100, 530)
         .stroke();

      doc.fillColor('#8892B0')
         .fontSize(10)
         .font('Helvetica')
         .text('Authorized Signature', 50, 545, { align: 'center', width: pageWidth - 100 });

      drawCertificateFooter(doc, pageWidth, pageHeight, { verifyUrl: 'www.halogate.io/verify' });

      doc.end();

    } catch (error) {
      logger.error("Error generating certificate:", error);
      res.status(500).json({ error: "Failed to generate certificate" });
    }
  });

  app.get("/api/training/quiz/:moduleId/attempts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { moduleId } = req.params;
      const user = req.user as any;
      const userId = user?.claims?.sub || user?.id;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const attempts = await storage.getQuizAttempts(userId, moduleId);
      res.json(attempts);
    } catch (error) {
      logger.error("Error fetching quiz attempts:", error);
      res.status(500).json({ error: "Failed to fetch quiz attempts" });
    }
  });

  // ─── Module ↔ Control Links ────────────────────────────────────────────────
  // Allows admins to configure which controls a training module satisfies.
  // These IDs are used at completion time to auto-create evidenceControlLinks.

  // GET /api/training/modules/:id/controls — return linked control IDs
  app.get("/api/training/modules/:id/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const module = await storage.getTrainingModule(req.params.id);
      if (!module) return res.status(404).json({ error: "Training module not found" });
      res.json({ moduleId: module.id, linkedControlIds: module.linkedControlIds ?? [] });
    } catch (error) {
      logger.error("[Training] Failed to get module control links:", error);
      res.status(500).json({ error: "Failed to fetch module control links" });
    }
  });

  // PUT /api/training/modules/:id/controls — set the full list of linked control IDs
  app.put("/api/training/modules/:id/controls", isAuthenticated, requireRole("admin", "compliance_officer"), async (req: Request, res: Response) => {
    try {
      const { controlIds } = req.body;
      if (!Array.isArray(controlIds)) return res.status(400).json({ error: "controlIds must be an array" });
      const [updated] = await db
        .update(trainingModules)
        .set({ linkedControlIds: controlIds, updatedAt: new Date() })
        .where(eq(trainingModules.id, req.params.id))
        .returning();
      if (!updated) return res.status(404).json({ error: "Training module not found" });
      res.json({ moduleId: updated.id, linkedControlIds: updated.linkedControlIds ?? [] });
    } catch (error) {
      logger.error("[Training] Failed to update module control links:", error);
      res.status(500).json({ error: "Failed to update module control links" });
    }
  });

  logger.info("[Routes] Training routes registered successfully");
}
