// API Routes for All 13 Gap Implementations
// Comprehensive Audit Readiness Features

import type { Express } from "express";
import { db } from "../db";
import {
  soxControls,
  sodConflicts,
  changeRequests,
  cabMeetings,
  pentestCampaigns,
  vulnerabilities,
  vendorRegistry,
  vendorAssessments,
  bcdrPlans,
  bcdrTests,
  backupVerifications,
  breachNotifications,
  trainingAssignments,
  aiSystems,
  physicalAccessLogs,
  insurancePolicies,
  evidenceCollectionJobs,
  frameworkAssessments,
} from "@shared/schema";
import { cisaKevSyncService } from "../services/cisaKevSyncService";
import { eq, and, gte, lte, desc, sql, isNull } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { unifiedJobScheduler } from "../services/unifiedJobScheduler";

export function registerGapImplementationRoutes(app: Express) {
  // ============================================
  // GAP 3: SOX 404 & FINANCIAL CONTROLS
  // ============================================

  // Get SOX Controls
  app.get(
    "/api/sox/controls",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const controls = await db
          .select()
          .from(soxControls)
          .where(eq(soxControls.orgProfileId, orgProfileId))
          .orderBy(soxControls.controlId);

        res.json(controls);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SOX controls" });
      }
    }),
  );

  // Create SOX Control
  app.post(
    "/api/sox/controls",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [control] = await db
          .insert(soxControls)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(control);
      } catch (error) {
        res.status(500).json({ error: "Failed to create SOX control" });
      }
    }),
  );

  // Update SOX Control
  app.patch(
    "/api/sox/controls/:id",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const [control] = await db
          .update(soxControls)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(soxControls.id, req.params.id))
          .returning();

        res.json(control);
      } catch (error) {
        res.status(500).json({ error: "Failed to update SOX control" });
      }
    }),
  );

  // Get SoD Conflicts
  app.get(
    "/api/sox/sod-conflicts",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const conflicts = await db
          .select()
          .from(sodConflicts)
          .where(eq(sodConflicts.orgProfileId, orgProfileId))
          .orderBy(desc(sodConflicts.severity), desc(sodConflicts.createdAt));

        res.json(conflicts);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch SoD conflicts" });
      }
    }),
  );

  // Create SoD Conflict
  app.post(
    "/api/sox/sod-conflicts",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [conflict] = await db
          .insert(sodConflicts)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(conflict);
      } catch (error) {
        res.status(500).json({ error: "Failed to create SoD conflict" });
      }
    }),
  );

  // Remediate SoD Conflict
  app.patch(
    "/api/sox/sod-conflicts/:id/remediate",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { remediationPlan } = req.body;
        const [conflict] = await db
          .update(sodConflicts)
          .set({
            status: "remediated",
            remediationPlan,
            remediatedAt: new Date(),
            remediatedBy: req.user?.id,
            updatedAt: new Date(),
          })
          .where(eq(sodConflicts.id, req.params.id))
          .returning();

        res.json(conflict);
      } catch (error) {
        res.status(500).json({ error: "Failed to remediate conflict" });
      }
    }),
  );

  // ============================================
  // GAP 10: CHANGE MANAGEMENT
  // ============================================

  // Get Change Requests
  app.get(
    "/api/change-management/requests",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const { status } = req.query;
        const whereConditions = [eq(changeRequests.orgProfileId, orgProfileId)];
        if (status) whereConditions.push(eq(changeRequests.status, status as string));

        const requests = await db
          .select()
          .from(changeRequests)
          .where(and(...whereConditions))
          .orderBy(desc(changeRequests.createdAt));

        const mapped = requests.map((r) => ({
          ...r,
          requestedAt: r.requestedDate,
          scheduledStart: r.plannedStartDate,
          scheduledEnd: r.plannedEndDate,
          affectedSystems: Array.isArray(r.impactedSystems)
            ? r.impactedSystems.join(", ")
            : r.impactedSystems,
        }));
        res.json(mapped);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch change requests" });
      }
    }),
  );

  // Create Change Request
  app.post(
    "/api/change-management/requests",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Generate change number
        const count = await db
          .select({ count: sql<number>`count(*)` })
          .from(changeRequests)
          .where(eq(changeRequests.orgProfileId, orgProfileId));
        const changeNumber = `CHG-${new Date().getFullYear()}-${String(count[0].count + 1).padStart(4, "0")}`;

        const [request] = await db
          .insert(changeRequests)
          .values({
            ...req.body,
            orgProfileId,
            changeNumber,
            requestedBy: req.user.id,
          })
          .returning();

        res.json(request);
      } catch (error) {
        res.status(500).json({ error: "Failed to create change request" });
      }
    }),
  );

  // Approve Change Request
  app.post(
    "/api/change-management/requests/:id/approve",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { cabDecision } = req.body;
        const [request] = await db
          .update(changeRequests)
          .set({
            status: "approved",
            approvedBy: req.user?.id,
            approvedAt: new Date(),
            cabDecision,
            updatedAt: new Date(),
          })
          .where(eq(changeRequests.id, req.params.id))
          .returning();

        res.json(request);
      } catch (error) {
        res.status(500).json({ error: "Failed to approve change request" });
      }
    }),
  );

  // Get CAB Meetings
  app.get(
    "/api/change-management/cab-meetings",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const meetings = await db
          .select()
          .from(cabMeetings)
          .where(eq(cabMeetings.orgProfileId, orgProfileId))
          .orderBy(desc(cabMeetings.meetingDate));

        res.json(meetings);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch CAB meetings" });
      }
    }),
  );

  // ============================================
  // GAP 9: PENETRATION TESTING & VULNERABILITY MANAGEMENT
  // ============================================

  // Get Pentest Campaigns
  app.get(
    "/api/pentesting/campaigns",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const campaigns = await db
          .select()
          .from(pentestCampaigns)
          .where(eq(pentestCampaigns.orgProfileId, orgProfileId))
          .orderBy(desc(pentestCampaigns.startDate));

        res.json(campaigns);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch pentest campaigns" });
      }
    }),
  );

  // Create Pentest Campaign
  app.post(
    "/api/pentesting/campaigns",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [campaign] = await db
          .insert(pentestCampaigns)
          .values({ ...req.body, orgProfileId, projectOwner: req.user.id })
          .returning();

        res.json(campaign);
      } catch (error) {
        res.status(500).json({ error: "Failed to create pentest campaign" });
      }
    }),
  );

  // Get Vulnerabilities
  app.get(
    "/api/vulnerabilities",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const { status, severity } = req.query;
        const whereConditions = [eq(vulnerabilities.orgProfileId, orgProfileId)];
        if (status) whereConditions.push(eq(vulnerabilities.status, status as string));
        if (severity) whereConditions.push(eq(vulnerabilities.severity, severity as string));

        const vulns = await db
          .select()
          .from(vulnerabilities)
          .where(and(...whereConditions))
          .orderBy(desc(vulnerabilities.severity), desc(vulnerabilities.discoveredAt));

        res.json(vulns);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch vulnerabilities" });
      }
    }),
  );

  // Create Vulnerability
  app.post(
    "/api/vulnerabilities",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Calculate due date based on severity
        let daysToRemediate = 90; // medium
        if (req.body.severity === "critical") daysToRemediate = 7;
        else if (req.body.severity === "high") daysToRemediate = 30;
        else if (req.body.severity === "low") daysToRemediate = 180;

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + daysToRemediate);

        // Check against CISA KEV
        const kevMatch = req.body.cve ? await cisaKevSyncService.checkVuln(req.body.cve) : null;
        const kevListedDate = kevMatch ? kevMatch.dateAdded : null;
        const kevDueDate = kevMatch ? kevMatch.dueDate : null;
        const exploitedInWild = !!kevMatch;

        const [vuln] = await db
          .insert(vulnerabilities)
          .values({
            ...req.body,
            orgProfileId,
            dueDate,
            kevListedDate,
            kevDueDate,
            exploitedInWild,
          })
          .returning();

        res.json(vuln);
      } catch (error) {
        res.status(500).json({ error: "Failed to create vulnerability" });
      }
    }),
  );

  // Trigger Compliance Job
  app.post(
    "/api/compliance/jobs/trigger",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { jobName } = req.body;
        if (!jobName) return res.status(400).json({ error: "jobName is required" });

        const job = unifiedJobScheduler.getJobByName(jobName);
        if (!job) return res.status(404).json({ error: `Job not found: ${jobName}` });

        // Run in background - explicitly don't await to return quickly to UI
        unifiedJobScheduler.runJobImmediately(job.id).catch((err) => {
          logger.error(`[JobTrigger] Manual trigger for ${jobName} failed:`, err);
        });

        res.json({
          success: true,
          message: `Job '${jobName}' initialization sequence started in background.`,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error(`[JobTrigger] Error triggering job:`, error);
        res.status(500).json({ error: "Failed to trigger job" });
      }
    }),
  );

  // Remediate Vulnerability
  app.patch(
    "/api/vulnerabilities/:id/remediate",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const [vuln] = await db
          .update(vulnerabilities)
          .set({
            status: "remediated",
            remediatedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(vulnerabilities.id, req.params.id))
          .returning();

        res.json(vuln);
      } catch (error) {
        res.status(500).json({ error: "Failed to remediate vulnerability" });
      }
    }),
  );

  // ============================================
  // GAP 5: THIRD-PARTY RISK MANAGEMENT (TPRM)
  // ============================================

  // Get Vendors
  app.get(
    "/api/vendors",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const vendorList = await db
          .select()
          .from(vendorRegistry)
          .where(eq(vendorRegistry.orgProfileId, orgProfileId))
          .orderBy(vendorRegistry.name);

        res.json(vendorList);
      } catch (error: any) {
        logger.error(`[Vendors] List error: ${error.message}`);
        res.status(500).json({ error: "Failed to fetch vendors" });
      }
    }),
  );

  // Create Vendor
  app.post(
    "/api/vendors",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [vendor] = await db
          .insert(vendorRegistry)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(vendor);
      } catch (error: any) {
        logger.error(`[Vendors] Create error: ${error.message}`);
        res.status(500).json({ error: "Failed to create vendor" });
      }
    }),
  );

  // Get Vendor Assessments
  app.get(
    "/api/vendors/:vendorId/assessments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const assessments = await db
          .select()
          .from(vendorAssessments)
          .where(eq(vendorAssessments.vendorId, req.params.vendorId))
          .orderBy(desc(vendorAssessments.assessmentDate));

        res.json(assessments);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch vendor assessments" });
      }
    }),
  );

  // Create Vendor Assessment
  app.post(
    "/api/vendors/:vendorId/assessments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [assessment] = await db
          .insert(vendorAssessments)
          .values({
            ...req.body,
            vendorId: req.params.vendorId,
            orgProfileId,
            assessedBy: req.user.id,
          })
          .returning();

        res.json(assessment);
      } catch (error) {
        res.status(500).json({ error: "Failed to create vendor assessment" });
      }
    }),
  );

  // ============================================
  // GAP 11: BUSINESS CONTINUITY & DISASTER RECOVERY
  // ============================================

  // Get BCDR Plans
  app.get(
    "/api/bcdr/plans",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const plans = await db
          .select()
          .from(bcdrPlans)
          .where(eq(bcdrPlans.orgProfileId, orgProfileId))
          .orderBy(bcdrPlans.planName);

        res.json(plans);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch BCDR plans" });
      }
    }),
  );

  // Create BCDR Plan
  app.post(
    "/api/bcdr/plans",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [plan] = await db
          .insert(bcdrPlans)
          .values({ ...req.body, orgProfileId, planOwner: req.user.id })
          .returning();

        res.json(plan);
      } catch (error) {
        res.status(500).json({ error: "Failed to create BCDR plan" });
      }
    }),
  );

  // Get BCDR Tests
  app.get(
    "/api/bcdr/tests",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const tests = await db
          .select()
          .from(bcdrTests)
          .where(eq(bcdrTests.orgProfileId, orgProfileId))
          .orderBy(desc(bcdrTests.testDate));

        res.json(tests);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch BCDR tests" });
      }
    }),
  );

  // Create BCDR Test
  app.post(
    "/api/bcdr/tests",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [test] = await db
          .insert(bcdrTests)
          .values({ ...req.body, orgProfileId, facilitator: req.user.id })
          .returning();

        res.json(test);
      } catch (error) {
        res.status(500).json({ error: "Failed to create BCDR test" });
      }
    }),
  );

  // Get Backup Verifications
  app.get(
    "/api/backups/verifications",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const verifications = await db
          .select()
          .from(backupVerifications)
          .where(eq(backupVerifications.orgProfileId, orgProfileId))
          .orderBy(desc(backupVerifications.verificationDate))
          .limit(50);

        res.json(verifications);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch backup verifications" });
      }
    }),
  );

  // ============================================
  // GAP 8: BREACH NOTIFICATIONS
  // ============================================

  // Get Breach Notifications
  app.get(
    "/api/breaches/notifications",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const notifications = await db
          .select()
          .from(breachNotifications)
          .where(eq(breachNotifications.orgProfileId, orgProfileId))
          .orderBy(desc(breachNotifications.incidentDate));

        res.json(notifications);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch breach notifications" });
      }
    }),
  );

  // Create Breach Notification
  app.post(
    "/api/breaches/notifications",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Calculate GDPR 72-hour deadline if GDPR notification required
        let gdpr72HourDeadline = null;
        if (req.body.gdprNotificationRequired) {
          gdpr72HourDeadline = new Date(req.body.discoveryDate);
          gdpr72HourDeadline.setHours(gdpr72HourDeadline.getHours() + 72);
        }

        const [notification] = await db
          .insert(breachNotifications)
          .values({ ...req.body, orgProfileId, gdpr72HourDeadline })
          .returning();

        res.json(notification);
      } catch (error) {
        res.status(500).json({ error: "Failed to create breach notification" });
      }
    }),
  );

  // ============================================
  // GAP 7: TRAINING & AWARENESS
  // ============================================

  // Get Training Assignments
  app.get(
    "/api/training/assignments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const assignments = await db
          .select()
          .from(trainingAssignments)
          .where(eq(trainingAssignments.orgProfileId, orgProfileId))
          .orderBy(desc(trainingAssignments.dueDate));

        res.json(assignments);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch training assignments" });
      }
    }),
  );

  // Get My Training Assignments
  app.get(
    "/api/training/my-assignments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const assignments = await db
          .select()
          .from(trainingAssignments)
          .where(eq(trainingAssignments.userId, req.user!.id))
          .orderBy(desc(trainingAssignments.dueDate));

        res.json(assignments);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch my training assignments" });
      }
    }),
  );

  // Complete Training
  app.patch(
    "/api/training/assignments/:id/complete",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { score } = req.body;
        const [assignment] = await db
          .update(trainingAssignments)
          .set({
            status: score >= 80 ? "completed" : "failed",
            completedDate: new Date(),
            score,
            attempts: sql`${trainingAssignments.attempts} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(trainingAssignments.id, req.params.id))
          .returning();

        res.json(assignment);
      } catch (error) {
        res.status(500).json({ error: "Failed to complete training" });
      }
    }),
  );

  // Get Phishing Simulations
  app.get(
    "/api/training/phishing-simulations",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const simulations = await storage.getPhishingSimulations(orgProfileId.toString());
        res.json(simulations);
      } catch (error) {
        logger.error("[API] Error fetching phishing simulations:", error);
        res.status(500).json({ error: "Failed to fetch phishing simulations" });
      }
    }),
  );

  // Create Phishing Simulation
  app.post(
    "/api/training/phishing-simulations",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const simulation = await storage.createPhishingSimulation({
          ...req.body,
          orgProfileId: parseInt(orgProfileId.toString()),
        });
        res.json(simulation);
      } catch (error) {
        logger.error("[API] Error creating phishing simulation:", error);
        res.status(500).json({ error: "Failed to create phishing simulation" });
      }
    }),
  );

  // Update Phishing Simulation
  app.put(
    "/api/training/phishing-simulations/:id",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { id } = req.params;
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Verify ownership
        const existing = await storage.getPhishingSimulation(parseInt(id));
        if (!existing || existing.orgProfileId !== parseInt(orgProfileId.toString())) {
          return res.status(403).json({ error: "Not authorized to update this simulation" });
        }

        const updated = await storage.updatePhishingSimulation(parseInt(id), req.body);
        res.json(updated);
      } catch (error) {
        logger.error("[API] Error updating phishing simulation:", error);
        res.status(500).json({ error: "Failed to update phishing simulation" });
      }
    }),
  );

  // Delete Phishing Simulation
  app.delete(
    "/api/training/phishing-simulations/:id",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const { id } = req.params;
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Verify ownership
        const existing = await storage.getPhishingSimulation(parseInt(id));
        if (!existing || existing.orgProfileId !== parseInt(orgProfileId.toString())) {
          return res.status(403).json({ error: "Not authorized to delete this simulation" });
        }

        await storage.deletePhishingSimulation(parseInt(id));
        res.json({ success: true });
      } catch (error) {
        logger.error("[API] Error deleting phishing simulation:", error);
        res.status(500).json({ error: "Failed to delete phishing simulation" });
      }
    }),
  );

  // ============================================
  // GAP 12: AI GOVERNANCE
  // ============================================

  // Get AI Systems
  app.get(
    "/api/ai-governance/systems",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const systems = await db
          .select()
          .from(aiSystems)
          .where(eq(aiSystems.orgProfileId, orgProfileId))
          .orderBy(aiSystems.systemName);

        res.json(systems);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch AI systems" });
      }
    }),
  );

  // Create AI System
  app.post(
    "/api/ai-governance/systems",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [system] = await db
          .insert(aiSystems)
          .values({ ...req.body, orgProfileId, systemOwner: req.user.id })
          .returning();

        res.json(system);
      } catch (error) {
        res.status(500).json({ error: "Failed to create AI system" });
      }
    }),
  );

  // ============================================
  // GAP 6: PHYSICAL SECURITY
  // ============================================

  // Get Physical Access Logs
  app.get(
    "/api/physical-security/access-logs",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const { startDate, endDate } = req.query;
        const whereConditions = [eq(physicalAccessLogs.orgProfileId, orgProfileId)];
        if (startDate)
          whereConditions.push(gte(physicalAccessLogs.accessTime, new Date(startDate as string)));
        if (endDate)
          whereConditions.push(lte(physicalAccessLogs.accessTime, new Date(endDate as string)));

        const logs = await db
          .select()
          .from(physicalAccessLogs)
          .where(and(...whereConditions))
          .orderBy(desc(physicalAccessLogs.accessTime))
          .limit(1000);

        res.json(logs);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch physical access logs" });
      }
    }),
  );

  // ============================================
  // GAP 13: CYBER INSURANCE
  // ============================================

  // Get Insurance Policies
  app.get(
    "/api/insurance/policies",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const policies = await db
          .select()
          .from(insurancePolicies)
          .where(eq(insurancePolicies.orgProfileId, orgProfileId))
          .orderBy(insurancePolicies.policyType);

        res.json(policies);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch insurance policies" });
      }
    }),
  );

  // Create Insurance Policy
  app.post(
    "/api/insurance/policies",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [policy] = await db
          .insert(insurancePolicies)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(policy);
      } catch (error) {
        res.status(500).json({ error: "Failed to create insurance policy" });
      }
    }),
  );

  // ============================================
  // GAP 4: AUTOMATED EVIDENCE COLLECTION
  // ============================================

  // Get Evidence Collection Jobs
  app.get(
    "/api/evidence/collection-jobs",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const jobs = await db
          .select()
          .from(evidenceCollectionJobs)
          .where(eq(evidenceCollectionJobs.orgProfileId, orgProfileId))
          .orderBy(evidenceCollectionJobs.jobName);

        res.json(jobs);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch evidence collection jobs" });
      }
    }),
  );

  // Create Evidence Collection Job
  app.post(
    "/api/evidence/collection-jobs",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [job] = await db
          .insert(evidenceCollectionJobs)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(job);
      } catch (error) {
        res.status(500).json({ error: "Failed to create evidence collection job" });
      }
    }),
  );

  // ============================================
  // GAP 1 & 2: FRAMEWORK ASSESSMENTS
  // ============================================

  // Get Framework Assessments
  app.get(
    "/api/frameworks/assessments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const { framework } = req.query;
        const whereConditions = [eq(frameworkAssessments.orgProfileId, orgProfileId)];
        if (framework)
          whereConditions.push(eq(frameworkAssessments.framework, framework as string));

        const assessments = await db
          .select()
          .from(frameworkAssessments)
          .where(and(...whereConditions))
          .orderBy(desc(frameworkAssessments.assessmentDate));

        res.json(assessments);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch framework assessments" });
      }
    }),
  );

  // Create Framework Assessment
  app.post(
    "/api/frameworks/assessments",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        const [assessment] = await db
          .insert(frameworkAssessments)
          .values({ ...req.body, orgProfileId })
          .returning();

        res.json(assessment);
      } catch (error) {
        res.status(500).json({ error: "Failed to create framework assessment" });
      }
    }),
  );

  // ============================================
  // DASHBOARD & ANALYTICS
  // ============================================

  // Get Audit Readiness Dashboard
  app.get(
    "/api/audit-readiness/dashboard",
    isAuthenticated,
    asyncHandler(async (req, res) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

        // Aggregate statistics across all gap areas
        const [soxStats] = await db
          .select({
            total: sql<number>`count(*)`,
            tested: sql<number>`count(*) filter (where ${soxControls.testStatus} = 'passed')`,
          })
          .from(soxControls)
          .where(eq(soxControls.orgProfileId, orgProfileId));

        const [vulnStats] = await db
          .select({
            total: sql<number>`count(*)`,
            open: sql<number>`count(*) filter (where ${vulnerabilities.status} = 'open')`,
            critical: sql<number>`count(*) filter (where ${vulnerabilities.severity} = 'critical' and ${vulnerabilities.status} = 'open')`,
          })
          .from(vulnerabilities)
          .where(eq(vulnerabilities.orgProfileId, orgProfileId));

        const [vendorStats] = await db
          .select({
            total: sql<number>`count(*)`,
            reviewsDue: sql<number>`count(*) filter (where ${vendorRegistry.nextReviewDate} < now())`,
          })
          .from(vendorRegistry)
          .where(eq(vendorRegistry.orgProfileId, orgProfileId));

        const [changeStats] = await db
          .select({
            total: sql<number>`count(*)`,
            pending: sql<number>`count(*) filter (where ${changeRequests.status} in ('draft', 'submitted', 'cab_review'))`,
          })
          .from(changeRequests)
          .where(eq(changeRequests.orgProfileId, orgProfileId));

        res.json({
          sox: soxStats,
          vulnerabilities: vulnStats,
          vendors: vendorStats,
          changes: changeStats,
        });
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch dashboard data" });
      }
    }),
  );
}

export default registerGapImplementationRoutes;
