/**
 * PROFESSIONAL SERVICES COMPLIANCE ROUTES (Traditional Track)
 * 
 * DEA Controlled Substances, State Licensing, and Veterinary-specific compliance
 * 
 * CRITICAL: All endpoints enforce multi-tenant isolation via orgProfileId
 * 
 * COMPLIANCE TRACK: Traditional Enterprise
 * - Veterinary practices (beachhead market)
 * - Healthcare clinics
 * - Legal practices
 * - Accounting firms
 * 
 * API ENDPOINTS:
 * ┌─────────────────────────────────────────────────────────────
 * │ DEA CONTROLLED SUBSTANCES
 * │ - GET /api/professional-services/dea/substances - List containers
 * │ - POST /api/professional-services/dea/substances - Add container
 * │ - GET /api/professional-services/dea/substances/:id - Get container
 * │ - PUT /api/professional-services/dea/substances/:id - Update container
 * │ - GET /api/professional-services/dea/usage-logs - Usage history
 * │ - POST /api/professional-services/dea/usage-logs - Log usage
 * │ - GET /api/professional-services/dea/waste-logs - Waste history
 * │ - POST /api/professional-services/dea/waste-logs - Log waste
 * │ - GET /api/professional-services/dea/personnel - Authorized personnel
 * │ - POST /api/professional-services/dea/personnel - Add personnel
 * │ - GET /api/professional-services/dea/reconciliations - Reconciliations
 * │ - POST /api/professional-services/dea/reconciliations - Create reconciliation
 * ├─────────────────────────────────────────────────────────────
 * │ STATE LICENSING
 * │ - GET /api/professional-services/licenses - List licenses
 * │ - POST /api/professional-services/licenses - Add license
 * │ - PUT /api/professional-services/licenses/:id - Update license
 * │ - GET /api/professional-services/ce-credits - CE credits
 * │ - POST /api/professional-services/ce-credits - Log CE credit
 * │ - GET /api/professional-services/renewal-reminders - Reminders
 * │ - POST /api/professional-services/renewal-reminders - Create reminder
 * ├─────────────────────────────────────────────────────────────
 * │ CLIENT RECORDS
 * │ - GET /api/professional-services/clients - List clients
 * │ - POST /api/professional-services/clients - Add client
 * │ - GET /api/professional-services/clients/:id - Get client
 * │ - PUT /api/professional-services/clients/:id - Update client
 * ├─────────────────────────────────────────────────────────────
 * │ COMPLIANCE CHECKLISTS
 * │ - GET /api/professional-services/checklists - List checklists
 * │ - POST /api/professional-services/checklists - Create checklist
 * │ - PUT /api/professional-services/checklists/:id - Update checklist
 * ├─────────────────────────────────────────────────────────────
 * │ OSHA WORKPLACE SAFETY
 * │ - GET /api/professional-services/osha/chemicals - List chemicals with SDS
 * │ - POST /api/professional-services/osha/chemicals - Add chemical
 * │ - PUT /api/professional-services/osha/chemicals/:id - Update chemical
 * │ - DELETE /api/professional-services/osha/chemicals/:id - Remove chemical
 * │ - GET /api/professional-services/osha/injury-logs - List injury records (Form 300)
 * │ - POST /api/professional-services/osha/injury-logs - Create injury record
 * │ - PUT /api/professional-services/osha/injury-logs/:id - Update record
 * │ - GET /api/professional-services/osha/incident-reports - List incidents (Form 301)
 * │ - POST /api/professional-services/osha/incident-reports - Create incident
 * │ - PUT /api/professional-services/osha/incident-reports/:id - Update incident
 * │ - GET /api/professional-services/osha/annual-summaries - List summaries (Form 300A)
 * │ - POST /api/professional-services/osha/annual-summaries - Create summary
 * │ - PUT /api/professional-services/osha/annual-summaries/:id - Update summary
 * │ - GET /api/professional-services/osha/safety-programs - List programs
 * │ - POST /api/professional-services/osha/safety-programs - Create program
 * │ - PUT /api/professional-services/osha/safety-programs/:id - Update program
 * │ - GET /api/professional-services/osha/radiation-exposure - List readings
 * │ - POST /api/professional-services/osha/radiation-exposure - Add reading
 * │ - PUT /api/professional-services/osha/radiation-exposure/:id - Update
 * │ - GET /api/professional-services/osha/ppe-assessments - List assessments
 * │ - POST /api/professional-services/osha/ppe-assessments - Create assessment
 * │ - PUT /api/professional-services/osha/ppe-assessments/:id - Update
 * └─────────────────────────────────────────────────────────────
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { eq, and, desc, gte, lte, or, sql as sqlFn } from "drizzle-orm";
import { 
  controlledSubstances,
  deaUsageLogs,
  deaWasteLogs,
  deaAuthorizedPersonnel,
  deaReconciliations,
  stateLicenses,
  ceCredits,
  licenseRenewalReminders,
  professionalServiceClients,
  complianceChecklists,
  users,
  insertControlledSubstanceSchema,
  insertDeaUsageLogSchema,
  insertDeaWasteLogSchema,
  insertDeaAuthorizedPersonnelSchema,
  insertDeaReconciliationSchema,
  insertStateLicenseSchema,
  insertCeCreditSchema,
  insertLicenseRenewalReminderSchema,
  insertProfessionalServiceClientSchema,
  insertComplianceChecklistSchema,
  oshaChemicals,
  oshaInjuryLogs,
  oshaIncidentReports,
  oshaAnnualSummaries,
  oshaSafetyPrograms,
  oshaRadiationExposure,
  oshaPpeAssessments,
  insertOshaChemicalSchema,
  insertOshaInjuryLogSchema,
  insertOshaIncidentReportSchema,
  insertOshaAnnualSummarySchema,
  insertOshaSafetyProgramSchema,
  insertOshaRadiationExposureSchema,
  insertOshaPpeAssessmentSchema,
} from "@shared/schema";
import { z } from "zod";
import { auditLogger } from "../auditLogger";
import { logger } from "../logger";

const router = Router();

// Helper: Get orgProfileId from authenticated user with multi-tenant isolation
async function getOrgProfileId(req: Request): Promise<string | null> {
  const user = req.user as any;
  if (!user) return null;
  
  // Get user's organization profile
  const [userData] = await db
    .select({ orgProfileId: users.orgProfileId })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  
  return userData?.orgProfileId || null;
}

// Helper: Validate multi-tenant access
function validateTenantAccess(req: Request, res: Response, orgProfileId: string | null): boolean {
  if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
    res.status(403).json({ 
      error: "Forbidden",
      message: "No organization context found. Multi-tenant isolation enforced."
    });
    return false;
  }
  return true;
}

// ==================== DEA CONTROLLED SUBSTANCES ====================

// GET /api/professional-services/dea/substances - List controlled substance containers
router.get("/dea/substances", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { schedule, status, search } = req.query;

    let query = db
      .select()
      .from(controlledSubstances)
      .where(eq(controlledSubstances.orgProfileId, orgProfileId!))
      .orderBy(desc(controlledSubstances.createdAt));

    const substances = await query;

    // Filter in-memory for complex conditions
    let filtered = substances;
    if (schedule) {
      filtered = filtered.filter(s => s.schedule === schedule);
    }
    if (status) {
      filtered = filtered.filter(s => s.status === status);
    }
    if (search) {
      const searchLower = String(search).toLowerCase();
      filtered = filtered.filter(s => 
        s.drugName.toLowerCase().includes(searchLower) ||
        s.containerId.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      data: filtered,
      totalCount: filtered.length,
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error fetching controlled substances:", error);
    res.status(500).json({ error: "Failed to fetch controlled substances" });
  }
});

// POST /api/professional-services/dea/substances - Add new container
router.post("/dea/substances", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertControlledSubstanceSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [substance] = await db
      .insert(controlledSubstances)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "dea.substance.created",
      entityType: "controlled_substance",
      entityId: substance.id,
      details: { drugName: substance.drugName, schedule: substance.schedule },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: substance, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating controlled substance:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create controlled substance" });
    }
  }
});

// GET /api/professional-services/dea/usage-logs - List usage logs
router.get("/dea/usage-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { substanceId, startDate, endDate, limit = "100" } = req.query;

    let whereConditions: any[] = [eq(deaUsageLogs.orgProfileId, orgProfileId!)];
    
    if (substanceId) {
      whereConditions.push(eq(deaUsageLogs.substanceId, String(substanceId)));
    }
    if (startDate) {
      whereConditions.push(gte(deaUsageLogs.timestamp, new Date(String(startDate))));
    }
    if (endDate) {
      whereConditions.push(lte(deaUsageLogs.timestamp, new Date(String(endDate))));
    }

    const logs = await db
      .select()
      .from(deaUsageLogs)
      .where(and(...whereConditions))
      .orderBy(desc(deaUsageLogs.timestamp))
      .limit(Number(limit));

    res.json({ data: logs, totalCount: logs.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching usage logs:", error);
    res.status(500).json({ error: "Failed to fetch usage logs" });
  }
});

// POST /api/professional-services/dea/usage-logs - Log usage
router.post("/dea/usage-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertDeaUsageLogSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [log] = await db
      .insert(deaUsageLogs)
      .values(validated)
      .returning();

    // Update substance balance
    await db
      .update(controlledSubstances)
      .set({ 
        currentBalance: sqlFn`current_balance - ${validated.amountWithdrawn}`,
        updatedAt: new Date()
      })
      .where(eq(controlledSubstances.id, validated.substanceId));

    auditLogger.log("professional_services", {
      action: "dea.usage.logged",
      entityType: "dea_usage_log",
      entityId: log.id,
      details: { substanceId: validated.substanceId, amount: validated.amountWithdrawn },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: log, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error logging usage:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to log usage" });
    }
  }
});

// GET /api/professional-services/dea/waste-logs - List waste logs
router.get("/dea/waste-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const logs = await db
      .select()
      .from(deaWasteLogs)
      .where(eq(deaWasteLogs.orgProfileId, orgProfileId!))
      .orderBy(desc(deaWasteLogs.timestamp));

    res.json({ data: logs, totalCount: logs.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching waste logs:", error);
    res.status(500).json({ error: "Failed to fetch waste logs" });
  }
});

// POST /api/professional-services/dea/waste-logs - Log waste
router.post("/dea/waste-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertDeaWasteLogSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [log] = await db
      .insert(deaWasteLogs)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "dea.waste.logged",
      entityType: "dea_waste_log",
      entityId: log.id,
      details: { substanceId: validated.substanceId, amount: validated.amountWasted, witness: validated.witness },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: log, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error logging waste:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to log waste" });
    }
  }
});

// GET /api/professional-services/dea/personnel - List authorized personnel
router.get("/dea/personnel", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const personnel = await db
      .select()
      .from(deaAuthorizedPersonnel)
      .where(eq(deaAuthorizedPersonnel.orgProfileId, orgProfileId!))
      .orderBy(deaAuthorizedPersonnel.name);

    res.json({ data: personnel, totalCount: personnel.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching personnel:", error);
    res.status(500).json({ error: "Failed to fetch personnel" });
  }
});

// POST /api/professional-services/dea/personnel - Add authorized personnel
router.post("/dea/personnel", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertDeaAuthorizedPersonnelSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [person] = await db
      .insert(deaAuthorizedPersonnel)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "dea.personnel.added",
      entityType: "dea_authorized_personnel",
      entityId: person.id,
      details: { name: validated.name, accessLevel: validated.accessLevel },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: person, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error adding personnel:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to add personnel" });
    }
  }
});

// GET /api/professional-services/dea/reconciliations - List reconciliations
router.get("/dea/reconciliations", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const reconciliations = await db
      .select()
      .from(deaReconciliations)
      .where(eq(deaReconciliations.orgProfileId, orgProfileId!))
      .orderBy(desc(deaReconciliations.reconciliationDate));

    res.json({ data: reconciliations, totalCount: reconciliations.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching reconciliations:", error);
    res.status(500).json({ error: "Failed to fetch reconciliations" });
  }
});

// POST /api/professional-services/dea/reconciliations - Create reconciliation
router.post("/dea/reconciliations", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertDeaReconciliationSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [reconciliation] = await db
      .insert(deaReconciliations)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "dea.reconciliation.completed",
      entityType: "dea_reconciliation",
      entityId: reconciliation.id,
      details: { type: validated.reconciliationType, discrepancy: validated.discrepancy },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: reconciliation, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating reconciliation:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create reconciliation" });
    }
  }
});

// POST /api/professional-services/dea/forms/generate - Generate DEA forms
router.post("/dea/forms/generate", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { formType, substances, personnel, generatedAt } = req.body;

    if (!formType || !['106', '222', '41'].includes(formType)) {
      return res.status(400).json({ error: "Invalid form type. Must be 106, 222, or 41." });
    }

    const formNames: Record<string, string> = {
      '106': 'DEA Form 106 - Report of Theft or Significant Loss',
      '222': 'DEA Form 222 - Schedule II Transfer Order',
      '41': 'DEA Form 41 - Registrant Record of Controlled Substances Destroyed'
    };

    // Log the form generation for audit trail
    auditLogger.log("professional_services", {
      action: `dea.form.${formType}.generated`,
      entityType: "dea_form",
      entityId: `FORM-${formType}-${Date.now()}`,
      details: { 
        formType, 
        formName: formNames[formType],
        substanceCount: substances?.length || 0,
        personnelCount: personnel?.length || 0,
        generatedAt 
      },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    // Return form generation result
    res.status(200).json({ 
      success: true,
      formType,
      formName: formNames[formType],
      generatedAt: generatedAt || new Date().toISOString(),
      message: `${formNames[formType]} has been generated successfully.`,
      // In production, this would link to a generated PDF
      downloadUrl: null,
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error generating DEA form:", error);
    res.status(500).json({ error: "Failed to generate form" });
  }
});

// ==================== STATE LICENSING ====================

// GET /api/professional-services/licenses - List licenses
router.get("/licenses", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { status, type, staffId } = req.query;

    const licenses = await db
      .select()
      .from(stateLicenses)
      .where(eq(stateLicenses.orgProfileId, orgProfileId!))
      .orderBy(stateLicenses.expirationDate);

    // Filter in-memory for complex conditions
    let filtered = licenses;
    if (status) {
      filtered = filtered.filter(l => l.status === status);
    }
    if (type) {
      filtered = filtered.filter(l => l.licenseType === type);
    }
    if (staffId) {
      filtered = filtered.filter(l => l.staffId === staffId);
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching licenses:", error);
    res.status(500).json({ error: "Failed to fetch licenses" });
  }
});

// POST /api/professional-services/licenses - Add license
router.post("/licenses", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertStateLicenseSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [license] = await db
      .insert(stateLicenses)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "license.created",
      entityType: "state_license",
      entityId: license.id,
      details: { type: validated.licenseType, staffName: validated.staffName },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: license, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating license:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create license" });
    }
  }
});

// PUT /api/professional-services/licenses/:id - Update license
router.put("/licenses/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;

    // Verify ownership
    const [existing] = await db
      .select()
      .from(stateLicenses)
      .where(and(
        eq(stateLicenses.id, id),
        eq(stateLicenses.orgProfileId, orgProfileId!)
      ));

    if (!existing) {
      return res.status(404).json({ error: "License not found" });
    }

    const [updated] = await db
      .update(stateLicenses)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(stateLicenses.id, id))
      .returning();

    auditLogger.log("professional_services", {
      action: "license.updated",
      entityType: "state_license",
      entityId: id,
      details: { changes: req.body },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updated, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating license:", error);
    res.status(500).json({ error: "Failed to update license" });
  }
});

// GET /api/professional-services/ce-credits - List CE credits
router.get("/ce-credits", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { staffId, category } = req.query;

    const credits = await db
      .select()
      .from(ceCredits)
      .where(eq(ceCredits.orgProfileId, orgProfileId!))
      .orderBy(desc(ceCredits.completedDate));

    let filtered = credits;
    if (staffId) {
      filtered = filtered.filter(c => c.staffId === staffId);
    }
    if (category) {
      filtered = filtered.filter(c => c.category === category);
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching CE credits:", error);
    res.status(500).json({ error: "Failed to fetch CE credits" });
  }
});

// POST /api/professional-services/ce-credits - Log CE credit
router.post("/ce-credits", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertCeCreditSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [credit] = await db
      .insert(ceCredits)
      .values(validated)
      .returning();

    // Update license CE credits completed count
    if (validated.expiresFor) {
      await db
        .update(stateLicenses)
        .set({
          ceCreditsCompleted: sqlFn`ce_credits_completed + ${validated.credits}`,
          updatedAt: new Date()
        })
        .where(and(
          eq(stateLicenses.orgProfileId, orgProfileId!),
          eq(stateLicenses.staffId, validated.staffId),
          eq(stateLicenses.licenseType, validated.expiresFor as any)
        ));
    }

    auditLogger.log("professional_services", {
      action: "ce_credit.logged",
      entityType: "ce_credit",
      entityId: credit.id,
      details: { courseName: validated.courseName, credits: validated.credits },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: credit, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error logging CE credit:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to log CE credit" });
    }
  }
});

// GET /api/professional-services/renewal-reminders - List renewal reminders
router.get("/renewal-reminders", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const reminders = await db
      .select()
      .from(licenseRenewalReminders)
      .where(eq(licenseRenewalReminders.orgProfileId, orgProfileId!))
      .orderBy(licenseRenewalReminders.reminderDate);

    res.json({ data: reminders, totalCount: reminders.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching reminders:", error);
    res.status(500).json({ error: "Failed to fetch reminders" });
  }
});

// POST /api/professional-services/renewal-reminders - Create renewal reminder
router.post("/renewal-reminders", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertLicenseRenewalReminderSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [reminder] = await db
      .insert(licenseRenewalReminders)
      .values(validated)
      .returning();

    res.status(201).json({ data: reminder, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating reminder:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create reminder" });
    }
  }
});

// ==================== CLIENT RECORDS ====================

// GET /api/professional-services/clients - List clients
router.get("/clients", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { status, search } = req.query;

    const clients = await db
      .select()
      .from(professionalServiceClients)
      .where(eq(professionalServiceClients.orgProfileId, orgProfileId!))
      .orderBy(desc(professionalServiceClients.lastVisitDate));

    let filtered = clients;
    if (status) {
      filtered = filtered.filter(c => c.status === status);
    }
    if (search) {
      const searchLower = String(search).toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.ownerName?.toLowerCase().includes(searchLower) ||
        c.microchipId?.toLowerCase().includes(searchLower)
      );
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching clients:", error);
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

// POST /api/professional-services/clients - Add client
router.post("/clients", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertProfessionalServiceClientSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [client] = await db
      .insert(professionalServiceClients)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "client.created",
      entityType: "professional_service_client",
      entityId: client.id,
      details: { name: validated.name, clientType: validated.clientType },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: client, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating client:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create client" });
    }
  }
});

// GET /api/professional-services/clients/:id - Get client details
router.get("/clients/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;

    const [client] = await db
      .select()
      .from(professionalServiceClients)
      .where(and(
        eq(professionalServiceClients.id, id),
        eq(professionalServiceClients.orgProfileId, orgProfileId!)
      ));

    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    res.json({ data: client, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching client:", error);
    res.status(500).json({ error: "Failed to fetch client" });
  }
});

// PUT /api/professional-services/clients/:id - Update client
router.put("/clients/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;

    // Verify ownership
    const [existing] = await db
      .select()
      .from(professionalServiceClients)
      .where(and(
        eq(professionalServiceClients.id, id),
        eq(professionalServiceClients.orgProfileId, orgProfileId!)
      ));

    if (!existing) {
      return res.status(404).json({ error: "Client not found" });
    }

    const [updated] = await db
      .update(professionalServiceClients)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(professionalServiceClients.id, id))
      .returning();

    auditLogger.log("professional_services", {
      action: "client.updated",
      entityType: "professional_service_client",
      entityId: id,
      details: { changes: req.body },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updated, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating client:", error);
    res.status(500).json({ error: "Failed to update client" });
  }
});

// ==================== COMPLIANCE CHECKLISTS ====================

// GET /api/professional-services/checklists - List checklists
router.get("/checklists", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { type, status, startDate, endDate } = req.query;

    const checklists = await db
      .select()
      .from(complianceChecklists)
      .where(eq(complianceChecklists.orgProfileId, orgProfileId!))
      .orderBy(desc(complianceChecklists.checklistDate));

    let filtered = checklists;
    if (type) {
      filtered = filtered.filter(c => c.checklistType === type);
    }
    if (status) {
      filtered = filtered.filter(c => c.status === status);
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching checklists:", error);
    res.status(500).json({ error: "Failed to fetch checklists" });
  }
});

// POST /api/professional-services/checklists - Create checklist
router.post("/checklists", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const validated = insertComplianceChecklistSchema.parse({
      ...req.body,
      orgProfileId: orgProfileId!
    });

    const [checklist] = await db
      .insert(complianceChecklists)
      .values(validated)
      .returning();

    auditLogger.log("professional_services", {
      action: "checklist.created",
      entityType: "compliance_checklist",
      entityId: checklist.id,
      details: { type: validated.checklistType, date: validated.checklistDate },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: checklist, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating checklist:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation error", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create checklist" });
    }
  }
});

// PUT /api/professional-services/checklists/:id - Update checklist
router.put("/checklists/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;

    // Verify ownership
    const [existing] = await db
      .select()
      .from(complianceChecklists)
      .where(and(
        eq(complianceChecklists.id, id),
        eq(complianceChecklists.orgProfileId, orgProfileId!)
      ));

    if (!existing) {
      return res.status(404).json({ error: "Checklist not found" });
    }

    const [updated] = await db
      .update(complianceChecklists)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(complianceChecklists.id, id))
      .returning();

    auditLogger.log("professional_services", {
      action: "checklist.updated",
      entityType: "compliance_checklist",
      entityId: id,
      details: { changes: req.body },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updated, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating checklist:", error);
    res.status(500).json({ error: "Failed to update checklist" });
  }
});

// ==================== DASHBOARD SUMMARY ====================

// GET /api/professional-services/summary - Get dashboard summary
router.get("/summary", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    // Get counts for dashboard
    const [substances, licenses, personnel, clients] = await Promise.all([
      db.select().from(controlledSubstances).where(and(
        eq(controlledSubstances.orgProfileId, orgProfileId!),
        eq(controlledSubstances.status, "active")
      )),
      db.select().from(stateLicenses).where(eq(stateLicenses.orgProfileId, orgProfileId!)),
      db.select().from(deaAuthorizedPersonnel).where(and(
        eq(deaAuthorizedPersonnel.orgProfileId, orgProfileId!),
        eq(deaAuthorizedPersonnel.status, "active")
      )),
      db.select().from(professionalServiceClients).where(and(
        eq(professionalServiceClients.orgProfileId, orgProfileId!),
        eq(professionalServiceClients.status, "active")
      ))
    ]);

    // Calculate alerts
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const expiringLicenses = licenses.filter(l => 
      l.expirationDate && new Date(l.expirationDate) <= thirtyDaysFromNow
    );
    
    const expiringSubstances = substances.filter(s => 
      s.expirationDate && new Date(s.expirationDate) <= thirtyDaysFromNow
    );

    const lowInventory = substances.filter(s => 
      s.currentBalance < (s.quantityReceived * 0.2) // Less than 20% remaining
    );

    res.json({
      data: {
        activeContainers: substances.length,
        totalLicenses: licenses.length,
        activePersonnel: personnel.length,
        activeClients: clients.length,
        alerts: {
          expiringLicenses: expiringLicenses.length,
          expiringSubstances: expiringSubstances.length,
          lowInventory: lowInventory.length,
        }
      },
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error fetching summary:", error);
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

// ==================== OSHA WORKPLACE SAFETY ====================

// Mock data for OSHA compliance (veterinary-focused)
const mockChemicals = [
  {
    id: "chem-1",
    productName: "Isoflurane",
    manufacturer: "Baxter Healthcare",
    casNumber: "26675-46-7",
    hazardClass: "health_hazard",
    signalWord: "warning",
    storageLocation: "Surgery - Anesthesia Cabinet",
    quantity: 250,
    unit: "mL",
    sdsDocumentUrl: "https://example.com/sds/isoflurane.pdf",
    sdsRevisionDate: "2024-06-15",
    sdsExpirationDate: "2027-06-15",
    ppeRequired: ["Gloves", "Safety glasses", "Adequate ventilation"],
    firstAidMeasures: "Move to fresh air. If not breathing, give artificial respiration. Seek medical attention.",
    status: "current"
  },
  {
    id: "chem-2",
    productName: "Sevoflurane",
    manufacturer: "AbbVie Inc",
    casNumber: "28523-86-6",
    hazardClass: "health_hazard",
    signalWord: "warning",
    storageLocation: "Surgery - Anesthesia Cabinet",
    quantity: 250,
    unit: "mL",
    sdsDocumentUrl: "https://example.com/sds/sevoflurane.pdf",
    sdsRevisionDate: "2024-03-10",
    sdsExpirationDate: "2027-03-10",
    ppeRequired: ["Gloves", "Safety glasses", "Scavenging system"],
    firstAidMeasures: "Remove from exposure. Provide supportive care. Seek medical attention if symptoms persist.",
    status: "current"
  },
  {
    id: "chem-3",
    productName: "Formalin 10%",
    manufacturer: "Fisher Scientific",
    casNumber: "50-00-0",
    hazardClass: "toxic",
    signalWord: "danger",
    storageLocation: "Laboratory - Fume Hood Cabinet",
    quantity: 4,
    unit: "L",
    sdsDocumentUrl: "https://example.com/sds/formalin.pdf",
    sdsRevisionDate: "2023-09-01",
    sdsExpirationDate: "2026-09-01",
    ppeRequired: ["Nitrile gloves", "Safety goggles", "Lab coat", "Use in fume hood"],
    firstAidMeasures: "Skin: Wash with soap and water. Eyes: Flush with water for 15 minutes. Inhalation: Move to fresh air.",
    status: "expiring_soon"
  },
  {
    id: "chem-4",
    productName: "Chlorhexidine Gluconate 2%",
    manufacturer: "Molnlycke Health Care",
    casNumber: "18472-51-0",
    hazardClass: "irritant",
    signalWord: "warning",
    storageLocation: "Surgery - Prep Area",
    quantity: 1,
    unit: "gal",
    sdsDocumentUrl: "https://example.com/sds/chlorhexidine.pdf",
    sdsRevisionDate: "2024-01-20",
    sdsExpirationDate: "2027-01-20",
    ppeRequired: ["Gloves"],
    firstAidMeasures: "Eyes: Rinse with water. Skin: Wash with water if irritation occurs.",
    status: "current"
  },
  {
    id: "chem-5",
    productName: "Hydrogen Peroxide 3%",
    manufacturer: "CVS Pharmacy",
    casNumber: "7722-84-1",
    hazardClass: "oxidizer",
    signalWord: "warning",
    storageLocation: "Treatment Room - Supply Cabinet",
    quantity: 16,
    unit: "oz",
    sdsDocumentUrl: "https://example.com/sds/h2o2.pdf",
    sdsRevisionDate: "2025-02-01",
    sdsExpirationDate: "2028-02-01",
    ppeRequired: ["Gloves", "Safety glasses"],
    firstAidMeasures: "Eyes: Flush immediately. Skin: Wash with water. Ingestion: Do not induce vomiting.",
    status: "current"
  }
];

const mockInjuryLogs = [
  {
    id: "inj-1",
    caseNumber: "2026-001",
    employeeName: "Sarah Johnson",
    jobTitle: "Veterinary Technician",
    dateOfInjury: "2026-01-15",
    location: "Exam Room 2",
    description: "Dog bite to left hand while restraining aggressive patient for examination. Puncture wounds to palm and dorsum of hand.",
    injuryType: "injury",
    bodyPart: "Left hand, fingers",
    daysAway: 3,
    daysJobTransfer: 5,
    treatmentType: "medical_treatment",
    status: "closed",
    year: 2026
  },
  {
    id: "inj-2",
    caseNumber: "2026-002",
    employeeName: "Michael Chen",
    jobTitle: "Kennel Attendant",
    dateOfInjury: "2026-01-22",
    location: "Kennel Area",
    description: "Cat scratch to right forearm while cleaning kennel. Minor laceration with subsequent infection requiring antibiotics.",
    injuryType: "skin_disorder",
    bodyPart: "Right forearm",
    daysAway: 0,
    daysJobTransfer: 0,
    treatmentType: "medical_treatment",
    status: "closed",
    year: 2026
  }
];

const mockIncidentReports = [
  {
    id: "inc-1",
    injuryLogId: "inj-1",
    caseNumber: "2026-001",
    employeeName: "Sarah Johnson",
    employeeAddress: "123 Main St, Anytown, CA 90210",
    employeePhone: "555-123-4567",
    dateOfBirth: "1992-05-15",
    dateHired: "2019-06-01",
    physicianName: "Dr. Robert Williams",
    physicianAddress: "456 Medical Center Dr, Anytown, CA 90210",
    hospitalName: null,
    hospitalAddress: null,
    incidentDate: "2026-01-15",
    incidentTime: "10:30",
    incidentLocation: "Exam Room 2",
    whatHappened: "Employee was restraining a large German Shepherd for routine examination. The dog became aggressive when the veterinarian attempted to examine its hindquarters. Despite proper restraint technique, the dog turned and bit the employee's left hand.",
    whatCausedInjury: "Dog bite - aggressive patient behavior during examination",
    whatObjectCausedInjury: "Patient (canine) teeth",
    rootCauseAnalysis: "Patient history did not indicate previous aggression. Owner failed to disclose behavioral concerns. Inadequate pre-exam assessment of patient temperament.",
    correctiveActions: "Implement mandatory pre-exam temperament assessment for all new patients. Add behavioral history questions to intake form. Consider muzzle protocol for unknown or nervous patients.",
    preventionMeasures: "Staff training on recognizing early signs of aggression. Review restraint protocols. Consider Fear Free certification for staff.",
    investigatedBy: "Dr. Emily Martinez",
    investigationDate: "2026-01-16",
    status: "complete"
  }
];

const mockAnnualSummaries = [
  {
    id: "sum-2025",
    year: 2025,
    totalDeaths: 0,
    totalDaysAwayCases: 2,
    totalJobTransferCases: 1,
    totalOtherRecordableCases: 3,
    totalDaysAway: 8,
    totalDaysJobTransfer: 12,
    totalInjuries: 4,
    totalSkinDisorders: 1,
    totalRespiratoryConditions: 1,
    totalPoisonings: 0,
    totalHearingLoss: 0,
    totalOtherIllnesses: 0,
    averageEmployees: 12,
    totalHoursWorked: 24960,
    certifiedBy: "Dr. Emily Martinez",
    certifiedTitle: "Practice Manager / DVM",
    certifiedDate: "2026-01-31",
    certifiedPhone: "555-987-6543",
    status: "certified"
  },
  {
    id: "sum-2026",
    year: 2026,
    totalDeaths: 0,
    totalDaysAwayCases: 1,
    totalJobTransferCases: 1,
    totalOtherRecordableCases: 1,
    totalDaysAway: 3,
    totalDaysJobTransfer: 5,
    totalInjuries: 2,
    totalSkinDisorders: 1,
    totalRespiratoryConditions: 0,
    totalPoisonings: 0,
    totalHearingLoss: 0,
    totalOtherIllnesses: 0,
    averageEmployees: 14,
    totalHoursWorked: 2080,
    certifiedBy: null,
    certifiedTitle: null,
    certifiedDate: null,
    certifiedPhone: null,
    status: "draft"
  }
];

const mockSafetyPrograms = [
  {
    id: "prog-1",
    programType: "iipp",
    programName: "Veterinary Clinic IIPP",
    description: "Comprehensive Injury and Illness Prevention Program for all clinic operations including animal handling, surgery, radiology, and laboratory work.",
    responsiblePerson: "Dr. Emily Martinez, DVM",
    lastReviewDate: "2025-06-15",
    nextReviewDate: "2026-06-15",
    status: "current",
    sections: [
      { title: "Management Commitment", content: "Statement of commitment to employee safety and health...", lastUpdated: "2025-06-15" },
      { title: "Hazard Assessment", content: "Identification and evaluation of workplace hazards...", lastUpdated: "2025-06-15" },
      { title: "Hazard Control", content: "Methods for controlling identified hazards...", lastUpdated: "2025-06-15" },
      { title: "Training", content: "Employee safety training requirements and schedules...", lastUpdated: "2025-06-15" }
    ]
  },
  {
    id: "prog-2",
    programType: "eap",
    programName: "Emergency Action Plan",
    description: "Procedures for responding to emergencies including fire, medical emergencies, natural disasters, and workplace violence.",
    responsiblePerson: "Sarah Johnson, RVT",
    lastReviewDate: "2025-03-01",
    nextReviewDate: "2026-03-01",
    status: "needs_review",
    sections: [
      { title: "Emergency Contacts", content: "List of emergency phone numbers and contacts...", lastUpdated: "2025-03-01" },
      { title: "Evacuation Procedures", content: "Building evacuation routes and assembly points...", lastUpdated: "2025-03-01" },
      { title: "Medical Emergency", content: "Procedures for responding to medical emergencies...", lastUpdated: "2025-03-01" }
    ]
  },
  {
    id: "prog-3",
    programType: "bbp",
    programName: "Bloodborne Pathogens Exposure Control",
    description: "Exposure control plan for bloodborne pathogens including zoonotic disease prevention.",
    responsiblePerson: "Dr. Emily Martinez, DVM",
    lastReviewDate: "2025-09-01",
    nextReviewDate: "2026-09-01",
    status: "current",
    sections: [
      { title: "Exposure Determination", content: "Job classifications with occupational exposure...", lastUpdated: "2025-09-01" },
      { title: "Engineering Controls", content: "Sharps containers, biosafety cabinets, etc...", lastUpdated: "2025-09-01" },
      { title: "PPE Requirements", content: "Required personal protective equipment...", lastUpdated: "2025-09-01" },
      { title: "Post-Exposure Procedures", content: "Steps following potential exposure incident...", lastUpdated: "2025-09-01" }
    ]
  },
  {
    id: "prog-4",
    programType: "hazcom",
    programName: "Hazard Communication Program",
    description: "Chemical hazard communication including SDS management, labeling, and employee training.",
    responsiblePerson: "Michael Chen, Technician",
    lastReviewDate: "2025-08-15",
    nextReviewDate: "2026-08-15",
    status: "current",
    sections: [
      { title: "Chemical Inventory", content: "Complete list of hazardous chemicals in workplace...", lastUpdated: "2025-08-15" },
      { title: "SDS Management", content: "Location and maintenance of Safety Data Sheets...", lastUpdated: "2025-08-15" },
      { title: "Container Labeling", content: "Requirements for chemical container labels...", lastUpdated: "2025-08-15" }
    ]
  }
];

const mockRadiationExposure = [
  {
    id: "rad-1",
    employeeId: "emp-1",
    employeeName: "Dr. Emily Martinez",
    jobTitle: "Veterinarian",
    badgeNumber: "DM-2024-001",
    monitoringPeriod: "quarterly",
    periodStart: "2026-01-01",
    periodEnd: "2026-03-31",
    deepDose: 45,
    eyeDose: 42,
    shallowDose: 48,
    ytdDeepDose: 45,
    ytdEyeDose: 42,
    ytdShallowDose: 48,
    annualLimit: 5000,
    alertLevel: "normal",
    lastBadgeChange: "2026-01-01",
    notes: null
  },
  {
    id: "rad-2",
    employeeId: "emp-2",
    employeeName: "Sarah Johnson",
    jobTitle: "Veterinary Technician",
    badgeNumber: "DM-2024-002",
    monitoringPeriod: "quarterly",
    periodStart: "2026-01-01",
    periodEnd: "2026-03-31",
    deepDose: 120,
    eyeDose: 115,
    shallowDose: 125,
    ytdDeepDose: 120,
    ytdEyeDose: 115,
    ytdShallowDose: 125,
    annualLimit: 5000,
    alertLevel: "normal",
    lastBadgeChange: "2026-01-01",
    notes: "Frequent radiograph assistance duties"
  },
  {
    id: "rad-3",
    employeeId: "emp-3",
    employeeName: "David Park",
    jobTitle: "Radiology Technician",
    badgeNumber: "DM-2024-003",
    monitoringPeriod: "monthly",
    periodStart: "2026-01-01",
    periodEnd: "2026-01-31",
    deepDose: 85,
    eyeDose: 80,
    shallowDose: 90,
    ytdDeepDose: 85,
    ytdEyeDose: 80,
    ytdShallowDose: 90,
    annualLimit: 5000,
    alertLevel: "normal",
    lastBadgeChange: "2026-01-01",
    notes: "Primary X-ray operator"
  }
];

const mockPPEAssessments = [
  {
    id: "ppe-1",
    workArea: "exam_room",
    workAreaName: "Examination Rooms",
    assessmentDate: "2025-06-01",
    assessedBy: "Dr. Emily Martinez",
    hazardsIdentified: ["Animal bites/scratches", "Zoonotic disease exposure", "Chemical exposure (cleaning)", "Needlestick injuries"],
    ppeRequired: [
      { type: "Gloves", specification: "Nitrile, exam grade", required: true },
      { type: "Lab coat", specification: "Knee-length, long sleeve", required: true },
      { type: "Safety glasses", specification: "Side shields", required: false },
      { type: "Face shield", specification: "Full face coverage", required: false },
      { type: "Bite-resistant gloves", specification: "Kevlar-lined", required: false }
    ],
    certificationDate: "2025-06-01",
    certifiedBy: "Dr. Emily Martinez",
    nextReviewDate: "2026-06-01",
    status: "current"
  },
  {
    id: "ppe-2",
    workArea: "surgery",
    workAreaName: "Surgery Suite",
    assessmentDate: "2025-06-01",
    assessedBy: "Dr. Emily Martinez",
    hazardsIdentified: ["Bloodborne pathogens", "Anesthetic gas exposure", "Sharps injuries", "Laser exposure", "Electrocautery smoke"],
    ppeRequired: [
      { type: "Surgical gloves", specification: "Sterile, latex-free option available", required: true },
      { type: "Surgical gown", specification: "Sterile, fluid-resistant", required: true },
      { type: "Surgical mask", specification: "ASTM Level 2 minimum", required: true },
      { type: "Eye protection", specification: "Goggles or face shield", required: true },
      { type: "Shoe covers", specification: "Fluid-resistant", required: true },
      { type: "Surgical cap", specification: "Disposable bouffant", required: true }
    ],
    certificationDate: "2025-06-01",
    certifiedBy: "Dr. Emily Martinez",
    nextReviewDate: "2026-06-01",
    status: "current"
  },
  {
    id: "ppe-3",
    workArea: "radiology",
    workAreaName: "Radiology/X-Ray",
    assessmentDate: "2025-06-01",
    assessedBy: "Dr. Emily Martinez",
    hazardsIdentified: ["Ionizing radiation exposure", "Animal handling injuries", "Heavy equipment"],
    ppeRequired: [
      { type: "Lead apron", specification: "0.5mm Pb equivalent, wraparound", required: true },
      { type: "Thyroid collar", specification: "0.5mm Pb equivalent", required: true },
      { type: "Lead gloves", specification: "0.5mm Pb equivalent", required: true },
      { type: "Dosimetry badge", specification: "Whole body and ring badges", required: true },
      { type: "Lead glasses", specification: "0.75mm Pb equivalent", required: false }
    ],
    certificationDate: "2025-06-01",
    certifiedBy: "Dr. Emily Martinez",
    nextReviewDate: "2026-06-01",
    status: "current"
  },
  {
    id: "ppe-4",
    workArea: "laboratory",
    workAreaName: "In-House Laboratory",
    assessmentDate: "2025-06-01",
    assessedBy: "Sarah Johnson",
    hazardsIdentified: ["Chemical exposure", "Biological samples", "Sharps injuries", "Formalin fumes"],
    ppeRequired: [
      { type: "Nitrile gloves", specification: "Chemical-resistant, exam grade", required: true },
      { type: "Lab coat", specification: "Knee-length, buttoned", required: true },
      { type: "Safety glasses", specification: "ANSI Z87.1 rated", required: true },
      { type: "Face shield", specification: "For splash hazards", required: false },
      { type: "Respirator", specification: "N95 or half-face for formalin", required: false }
    ],
    certificationDate: "2025-06-01",
    certifiedBy: "Sarah Johnson",
    nextReviewDate: "2026-06-01",
    status: "current"
  },
  {
    id: "ppe-5",
    workArea: "kennel",
    workAreaName: "Kennel/Housing Area",
    assessmentDate: "2025-06-01",
    assessedBy: "Michael Chen",
    hazardsIdentified: ["Animal bites/scratches", "Zoonotic disease", "Cleaning chemicals", "Wet floors", "Heavy lifting"],
    ppeRequired: [
      { type: "Gloves", specification: "Heavy-duty nitrile or bite-resistant", required: true },
      { type: "Scrub top", specification: "Short sleeve, facility-provided", required: true },
      { type: "Non-slip footwear", specification: "Closed-toe, water-resistant", required: true },
      { type: "Eye protection", specification: "For cleaning/high-pressure wash", required: false },
      { type: "Hearing protection", specification: "For loud barking environments", required: false }
    ],
    certificationDate: "2025-06-01",
    certifiedBy: "Michael Chen",
    nextReviewDate: "2026-06-01",
    status: "current"
  }
];

// GET /api/professional-services/osha/chemicals - List chemicals in SDS library
router.get("/osha/chemicals", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { hazardClass, status, search } = req.query;

    // Query database for chemicals
    let query = db
      .select()
      .from(oshaChemicals)
      .where(eq(oshaChemicals.orgProfileId, orgProfileId!))
      .orderBy(desc(oshaChemicals.createdAt));

    const results = await query;

    // Apply filters in memory for now
    let filtered = results;
    if (hazardClass && hazardClass !== 'all') {
      filtered = filtered.filter(c => c.hazardClassification === hazardClass);
    }
    if (status && status !== 'all') {
      filtered = filtered.filter(c => c.status === status);
    }
    if (search) {
      const searchLower = String(search).toLowerCase();
      filtered = filtered.filter(c => 
        c.productName.toLowerCase().includes(searchLower) ||
        c.manufacturer.toLowerCase().includes(searchLower)
      );
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching chemicals:", error);
    res.status(500).json({ error: "Failed to fetch chemicals" });
  }
});

// POST /api/professional-services/osha/chemicals - Add chemical
router.post("/osha/chemicals", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newChemical = {
      id: `chem-${Date.now()}`,
      ...req.body,
      status: "current",
      sdsExpirationDate: new Date(new Date(req.body.sdsRevisionDate).getTime() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    auditLogger.log("professional_services", {
      action: "osha.chemical.created",
      entityType: "osha_chemical",
      entityId: newChemical.id,
      details: { productName: newChemical.productName, hazardClass: newChemical.hazardClass },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newChemical, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating chemical:", error);
    res.status(500).json({ error: "Failed to create chemical" });
  }
});

// PUT /api/professional-services/osha/chemicals/:id - Update chemical
router.put("/osha/chemicals/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockChemicals.findIndex(c => c.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Chemical not found" });
    }

    const updatedChemical = {
      ...mockChemicals[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.chemical.updated",
      entityType: "osha_chemical",
      entityId: id,
      details: { productName: updatedChemical.productName, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedChemical, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating chemical:", error);
    res.status(500).json({ error: "Failed to update chemical" });
  }
});

// DELETE /api/professional-services/osha/chemicals/:id - Remove chemical
router.delete("/osha/chemicals/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockChemicals.findIndex(c => c.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Chemical not found" });
    }

    const deletedChemical = mockChemicals[existingIndex];

    auditLogger.log("professional_services", {
      action: "osha.chemical.deleted",
      entityType: "osha_chemical",
      entityId: id,
      details: { productName: deletedChemical.productName },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ success: true, message: "Chemical removed from SDS library", complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error deleting chemical:", error);
    res.status(500).json({ error: "Failed to delete chemical" });
  }
});

// GET /api/professional-services/osha/injury-logs - List injury logs (Form 300)
router.get("/osha/injury-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { year, status } = req.query;

    // Query database
    const results = await db
      .select()
      .from(oshaInjuryLogs)
      .where(eq(oshaInjuryLogs.orgProfileId, orgProfileId!))
      .orderBy(desc(oshaInjuryLogs.dateOfInjury));

    // Apply filters
    let filtered = results;
    if (year) {
      const targetYear = parseInt(String(year));
      filtered = filtered.filter(l => l.dateOfInjury && new Date(l.dateOfInjury).getFullYear() === targetYear);
    }
    if (status && status !== 'all') {
      filtered = filtered.filter(l => l.status === status);
    }

    res.json({ data: filtered, totalCount: filtered.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching injury logs:", error);
    res.status(500).json({ error: "Failed to fetch injury logs" });
  }
});

// POST /api/professional-services/osha/injury-logs - Create injury log
router.post("/osha/injury-logs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newLog = {
      id: `inj-${Date.now()}`,
      ...req.body,
      status: "open"
    };

    auditLogger.log("professional_services", {
      action: "osha.injury.logged",
      entityType: "osha_injury_log",
      entityId: newLog.id,
      details: { caseNumber: newLog.caseNumber, employeeName: newLog.employeeName },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newLog, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating injury log:", error);
    res.status(500).json({ error: "Failed to create injury log" });
  }
});

// PUT /api/professional-services/osha/injury-logs/:id - Update injury log
router.put("/osha/injury-logs/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockInjuryLogs.findIndex(l => l.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Injury log not found" });
    }

    const updatedLog = {
      ...mockInjuryLogs[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.injury.updated",
      entityType: "osha_injury_log",
      entityId: id,
      details: { caseNumber: updatedLog.caseNumber, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedLog, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating injury log:", error);
    res.status(500).json({ error: "Failed to update injury log" });
  }
});

// GET /api/professional-services/osha/incident-reports - List incident reports (Form 301)
router.get("/osha/incident-reports", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    res.json({ data: mockIncidentReports, totalCount: mockIncidentReports.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching incident reports:", error);
    res.status(500).json({ error: "Failed to fetch incident reports" });
  }
});

// POST /api/professional-services/osha/incident-reports - Create incident report
router.post("/osha/incident-reports", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newReport = {
      id: `inc-${Date.now()}`,
      ...req.body,
      status: "draft"
    };

    auditLogger.log("professional_services", {
      action: "osha.incident.created",
      entityType: "osha_incident_report",
      entityId: newReport.id,
      details: { caseNumber: newReport.caseNumber },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newReport, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating incident report:", error);
    res.status(500).json({ error: "Failed to create incident report" });
  }
});

// PUT /api/professional-services/osha/incident-reports/:id - Update incident report
router.put("/osha/incident-reports/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockIncidentReports.findIndex(r => r.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Incident report not found" });
    }

    const updatedReport = {
      ...mockIncidentReports[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.incident.updated",
      entityType: "osha_incident_report",
      entityId: id,
      details: { caseNumber: updatedReport.caseNumber, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedReport, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating incident report:", error);
    res.status(500).json({ error: "Failed to update incident report" });
  }
});

// GET /api/professional-services/osha/annual-summaries - List annual summaries (Form 300A)
router.get("/osha/annual-summaries", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    res.json({ data: mockAnnualSummaries, totalCount: mockAnnualSummaries.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching annual summaries:", error);
    res.status(500).json({ error: "Failed to fetch annual summaries" });
  }
});

// POST /api/professional-services/osha/annual-summaries - Create annual summary
router.post("/osha/annual-summaries", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newSummary = {
      id: `sum-${req.body.year || Date.now()}`,
      ...req.body,
      status: "draft"
    };

    auditLogger.log("professional_services", {
      action: "osha.summary.created",
      entityType: "osha_annual_summary",
      entityId: newSummary.id,
      details: { year: newSummary.year },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newSummary, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating annual summary:", error);
    res.status(500).json({ error: "Failed to create annual summary" });
  }
});

// PUT /api/professional-services/osha/annual-summaries/:id - Update annual summary
router.put("/osha/annual-summaries/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockAnnualSummaries.findIndex(s => s.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Annual summary not found" });
    }

    const updatedSummary = {
      ...mockAnnualSummaries[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.summary.updated",
      entityType: "osha_annual_summary",
      entityId: id,
      details: { year: updatedSummary.year, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedSummary, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating annual summary:", error);
    res.status(500).json({ error: "Failed to update annual summary" });
  }
});

// GET /api/professional-services/osha/safety-programs - List safety programs
router.get("/osha/safety-programs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    // Query database
    const results = await db
      .select()
      .from(oshaSafetyPrograms)
      .where(eq(oshaSafetyPrograms.orgProfileId, orgProfileId!))
      .orderBy(desc(oshaSafetyPrograms.createdAt));

    res.json({ data: results, totalCount: results.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching safety programs:", error);
    res.status(500).json({ error: "Failed to fetch safety programs" });
  }
});

// POST /api/professional-services/osha/safety-programs - Create safety program
router.post("/osha/safety-programs", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newProgram = {
      id: `prog-${Date.now()}`,
      ...req.body,
      status: "current",
      sections: req.body.sections || []
    };

    auditLogger.log("professional_services", {
      action: "osha.program.created",
      entityType: "osha_safety_program",
      entityId: newProgram.id,
      details: { programType: newProgram.programType, programName: newProgram.programName },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newProgram, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating safety program:", error);
    res.status(500).json({ error: "Failed to create safety program" });
  }
});

// PUT /api/professional-services/osha/safety-programs/:id - Update safety program
router.put("/osha/safety-programs/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockSafetyPrograms.findIndex(p => p.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Safety program not found" });
    }

    const updatedProgram = {
      ...mockSafetyPrograms[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.program.updated",
      entityType: "osha_safety_program",
      entityId: id,
      details: { programType: updatedProgram.programType, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedProgram, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating safety program:", error);
    res.status(500).json({ error: "Failed to update safety program" });
  }
});

// GET /api/professional-services/osha/radiation-exposure - List radiation monitoring data
router.get("/osha/radiation-exposure", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    // Query database
    const results = await db
      .select()
      .from(oshaRadiationExposure)
      .where(eq(oshaRadiationExposure.orgProfileId, orgProfileId!))
      .orderBy(desc(oshaRadiationExposure.periodEndDate));

    res.json({ data: results, totalCount: results.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching radiation exposure:", error);
    res.status(500).json({ error: "Failed to fetch radiation exposure" });
  }
});

// POST /api/professional-services/osha/radiation-exposure - Add radiation reading
router.post("/osha/radiation-exposure", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newReading = {
      id: `rad-${Date.now()}`,
      ...req.body,
      alertLevel: calculateRadiationAlertLevel(req.body.ytdDeepDose, req.body.annualLimit)
    };

    auditLogger.log("professional_services", {
      action: "osha.radiation.created",
      entityType: "osha_radiation_exposure",
      entityId: newReading.id,
      details: { employeeName: newReading.employeeName, deepDose: newReading.deepDose },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newReading, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating radiation reading:", error);
    res.status(500).json({ error: "Failed to create radiation reading" });
  }
});

// PUT /api/professional-services/osha/radiation-exposure/:id - Update radiation reading
router.put("/osha/radiation-exposure/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockRadiationExposure.findIndex(r => r.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Radiation exposure record not found" });
    }

    const updatedReading = {
      ...mockRadiationExposure[existingIndex],
      ...req.body,
      id,
      alertLevel: calculateRadiationAlertLevel(
        req.body.ytdDeepDose ?? mockRadiationExposure[existingIndex].ytdDeepDose,
        req.body.annualLimit ?? mockRadiationExposure[existingIndex].annualLimit
      )
    };

    auditLogger.log("professional_services", {
      action: "osha.radiation.updated",
      entityType: "osha_radiation_exposure",
      entityId: id,
      details: { employeeName: updatedReading.employeeName, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedReading, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating radiation reading:", error);
    res.status(500).json({ error: "Failed to update radiation reading" });
  }
});

// GET /api/professional-services/osha/ppe-assessments - List PPE hazard assessments
router.get("/osha/ppe-assessments", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    // Query database
    const results = await db
      .select()
      .from(oshaPpeAssessments)
      .where(eq(oshaPpeAssessments.orgProfileId, orgProfileId!))
      .orderBy(desc(oshaPpeAssessments.assessmentDate));

    res.json({ data: results, totalCount: results.length, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error fetching PPE assessments:", error);
    res.status(500).json({ error: "Failed to fetch PPE assessments" });
  }
});

// POST /api/professional-services/osha/ppe-assessments - Create PPE assessment
router.post("/osha/ppe-assessments", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const newAssessment = {
      id: `ppe-${Date.now()}`,
      ...req.body,
      status: "current"
    };

    auditLogger.log("professional_services", {
      action: "osha.ppe.created",
      entityType: "osha_ppe_assessment",
      entityId: newAssessment.id,
      details: { workArea: newAssessment.workArea, workAreaName: newAssessment.workAreaName },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newAssessment, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating PPE assessment:", error);
    res.status(500).json({ error: "Failed to create PPE assessment" });
  }
});

// PUT /api/professional-services/osha/ppe-assessments/:id - Update PPE assessment
router.put("/osha/ppe-assessments/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const existingIndex = mockPPEAssessments.findIndex(a => a.id === id);
    
    if (existingIndex === -1) {
      return res.status(404).json({ error: "PPE assessment not found" });
    }

    const updatedAssessment = {
      ...mockPPEAssessments[existingIndex],
      ...req.body,
      id
    };

    auditLogger.log("professional_services", {
      action: "osha.ppe.updated",
      entityType: "osha_ppe_assessment",
      entityId: id,
      details: { workArea: updatedAssessment.workArea, changes: Object.keys(req.body) },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.json({ data: updatedAssessment, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error updating PPE assessment:", error);
    res.status(500).json({ error: "Failed to update PPE assessment" });
  }
});

// Helper function for radiation alert level calculation
function calculateRadiationAlertLevel(ytdDose: number, annualLimit: number): string {
  if (!ytdDose || !annualLimit) return "normal";
  const percentage = (ytdDose / annualLimit) * 100;
  if (percentage >= 75) return "critical";
  if (percentage >= 50) return "warning";
  if (percentage >= 25) return "elevated";
  return "normal";
}

// ==================== DEA BIENNIAL INVENTORY ====================

// Mock data for biennial inventory snapshots
const mockInventorySnapshots = [
  {
    id: "snap-1",
    inventoryDate: "2024-05-15",
    inventoryType: "biennial",
    status: "completed",
    performedBy: "Dr. Emily Martinez",
    witnessName: "Sarah Johnson",
    witnessSignature: "SJ",
    totalSubstances: 12,
    totalVariances: 1,
    significantVariances: 0,
    notes: "Annual biennial inventory completed. Minor variance in Ketamine explained by rounding during administration.",
    completedAt: "2024-05-15T16:30:00Z",
    createdAt: "2024-05-15T08:00:00Z"
  },
  {
    id: "snap-2",
    inventoryDate: "2022-05-15",
    inventoryType: "opening",
    status: "completed",
    performedBy: "Dr. Emily Martinez",
    witnessName: "Michael Chen",
    witnessSignature: "MC",
    totalSubstances: 8,
    totalVariances: 0,
    significantVariances: 0,
    notes: "Initial opening inventory for DEA registration.",
    completedAt: "2022-05-15T14:00:00Z",
    createdAt: "2022-05-15T09:00:00Z"
  }
];

const mockInventoryCounts = [
  {
    id: "count-1",
    snapshotId: "snap-1",
    substanceId: "sub-1",
    drugName: "Ketamine HCl",
    schedule: "III",
    containerId: "KET-2024-001",
    expectedBalance: 45.5,
    actualCount: 45.0,
    variance: -0.5,
    variancePercent: 1.1,
    unit: "mL",
    varianceExplained: true,
    varianceExplanation: "Minor rounding during administration - within acceptable tolerance",
    countedBy: "Dr. Emily Martinez",
    countedAt: "2024-05-15T10:15:00Z"
  },
  {
    id: "count-2",
    snapshotId: "snap-1",
    substanceId: "sub-2",
    drugName: "Diazepam",
    schedule: "IV",
    containerId: "DZP-2024-001",
    expectedBalance: 20.0,
    actualCount: 20.0,
    variance: 0,
    variancePercent: 0,
    unit: "mL",
    varianceExplained: true,
    varianceExplanation: null,
    countedBy: "Dr. Emily Martinez",
    countedAt: "2024-05-15T10:20:00Z"
  },
  {
    id: "count-3",
    snapshotId: "snap-1",
    substanceId: "sub-3",
    drugName: "Butorphanol Tartrate",
    schedule: "IV",
    containerId: "BUT-2024-001",
    expectedBalance: 8.0,
    actualCount: 8.0,
    variance: 0,
    variancePercent: 0,
    unit: "mL",
    varianceExplained: true,
    varianceExplanation: null,
    countedBy: "Dr. Emily Martinez",
    countedAt: "2024-05-15T10:25:00Z"
  }
];

const mockVarianceAlerts = [
  {
    id: "alert-1",
    snapshotId: "snap-1",
    substanceId: "sub-1",
    drugName: "Ketamine HCl",
    schedule: "III",
    containerId: "KET-2024-001",
    expectedBalance: 45.5,
    actualCount: 45.0,
    variance: -0.5,
    variancePercent: 1.1,
    unit: "mL",
    severity: "yellow",
    alertType: "minor_variance",
    explanation: "Minor rounding during administration - within acceptable tolerance",
    status: "resolved",
    resolvedBy: "Dr. Emily Martinez",
    resolvedAt: "2024-05-15T16:00:00Z",
    createdAt: "2024-05-15T10:15:00Z"
  },
  {
    id: "alert-2",
    snapshotId: "snap-0",
    substanceId: "sub-4",
    drugName: "Hydromorphone",
    schedule: "II",
    containerId: "HYD-2023-002",
    expectedBalance: 5.0,
    actualCount: 4.8,
    variance: -0.2,
    variancePercent: 4.0,
    unit: "mL",
    severity: "red",
    alertType: "schedule_ii_variance",
    explanation: "Spillage during administration documented in waste log. Witness confirmed.",
    status: "resolved",
    resolvedBy: "Dr. Emily Martinez",
    resolvedAt: "2023-11-20T11:00:00Z",
    createdAt: "2023-11-20T09:30:00Z"
  },
  {
    id: "alert-3",
    snapshotId: "snap-0",
    substanceId: "sub-5",
    drugName: "Phenobarbital",
    schedule: "IV",
    containerId: "PHB-2023-001",
    expectedBalance: 100.0,
    actualCount: 99.5,
    variance: -0.5,
    variancePercent: 0.5,
    unit: "mL",
    severity: "green",
    alertType: "minor_variance",
    explanation: null,
    status: "resolved",
    resolvedBy: "Sarah Johnson",
    resolvedAt: "2023-11-20T10:00:00Z",
    createdAt: "2023-11-20T09:45:00Z"
  }
];

// GET /api/professional-services/dea/inventory-snapshots - List biennial inventory snapshots
router.get("/dea/inventory-snapshots", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { status, type } = req.query;

    let filtered = [...mockInventorySnapshots];
    if (status) {
      filtered = filtered.filter(s => s.status === status);
    }
    if (type) {
      filtered = filtered.filter(s => s.inventoryType === type);
    }

    // Calculate next biennial due date (2 years from last completed biennial)
    const lastBiennial = mockInventorySnapshots.find(s => s.inventoryType === "biennial" || s.inventoryType === "opening");
    const nextBiennialDue = lastBiennial 
      ? new Date(new Date(lastBiennial.inventoryDate).setFullYear(new Date(lastBiennial.inventoryDate).getFullYear() + 2)).toISOString().split('T')[0]
      : null;

    res.json({
      data: filtered,
      totalCount: filtered.length,
      nextBiennialDue,
      initialInventoryDate: "2022-05-15",
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error fetching inventory snapshots:", error);
    res.status(500).json({ error: "Failed to fetch inventory snapshots" });
  }
});

// POST /api/professional-services/dea/inventory-snapshots - Create new inventory snapshot
router.post("/dea/inventory-snapshots", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { inventoryDate, inventoryType, performedBy, witnessName, witnessSignature, notes } = req.body;

    const newSnapshot = {
      id: `snap-${Date.now()}`,
      inventoryDate,
      inventoryType,
      status: "in_progress",
      performedBy,
      witnessName,
      witnessSignature,
      totalSubstances: 0,
      totalVariances: 0,
      significantVariances: 0,
      notes,
      completedAt: null,
      createdAt: new Date().toISOString()
    };

    auditLogger.log("professional_services", {
      action: "dea.inventory_snapshot.created",
      entityType: "dea_inventory_snapshot",
      entityId: newSnapshot.id,
      details: { inventoryType, inventoryDate, performedBy },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({ data: newSnapshot, complianceTrack: "traditional" });
  } catch (error) {
    logger.error("Error creating inventory snapshot:", error);
    res.status(500).json({ error: "Failed to create inventory snapshot" });
  }
});

// GET /api/professional-services/dea/inventory-snapshots/:id - Get snapshot details with counts
router.get("/dea/inventory-snapshots/:id", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { id } = req.params;
    const snapshot = mockInventorySnapshots.find(s => s.id === id);

    if (!snapshot) {
      return res.status(404).json({ error: "Inventory snapshot not found" });
    }

    const counts = mockInventoryCounts.filter(c => c.snapshotId === id);

    res.json({
      data: {
        ...snapshot,
        counts
      },
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error fetching inventory snapshot:", error);
    res.status(500).json({ error: "Failed to fetch inventory snapshot" });
  }
});

// POST /api/professional-services/dea/inventory-counts - Submit inventory counts
router.post("/dea/inventory-counts", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { snapshotId, counts, performedBy, witnessName, witnessSignature } = req.body;

    // Process counts and calculate variances
    const processedCounts = counts.map((count: any) => {
      const variance = count.actualCount - count.expectedBalance;
      const variancePercent = count.expectedBalance > 0 
        ? Math.abs((variance / count.expectedBalance) * 100) 
        : 0;
      
      return {
        id: `count-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        snapshotId,
        ...count,
        variance,
        variancePercent,
        countedBy: performedBy,
        countedAt: new Date().toISOString()
      };
    });

    // Count variances
    const totalVariances = processedCounts.filter((c: any) => c.variance !== 0).length;
    const significantVariances = processedCounts.filter((c: any) => 
      c.variancePercent > 2 || (c.schedule === "II" && c.variance !== 0)
    ).length;

    auditLogger.log("professional_services", {
      action: "dea.inventory_counts.submitted",
      entityType: "dea_inventory_counts",
      entityId: snapshotId,
      details: { 
        totalCounts: processedCounts.length,
        totalVariances,
        significantVariances,
        witnessName
      },
      userId: (req.user as any)?.id,
      orgProfileId: orgProfileId!,
    });

    res.status(201).json({
      data: {
        snapshotId,
        counts: processedCounts,
        totalVariances,
        significantVariances,
        status: significantVariances > 0 ? "requires_review" : "completed"
      },
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error submitting inventory counts:", error);
    res.status(500).json({ error: "Failed to submit inventory counts" });
  }
});

// GET /api/professional-services/dea/variance-alerts - Get active variance alerts
router.get("/dea/variance-alerts", async (req: Request, res: Response) => {
  try {
    const orgProfileId = await getOrgProfileId(req);
    if (!validateTenantAccess(req, res, orgProfileId)) return;

    const { status, severity } = req.query;

    let filtered = [...mockVarianceAlerts];
    if (status) {
      filtered = filtered.filter(a => a.status === status);
    }
    if (severity) {
      filtered = filtered.filter(a => a.severity === severity);
    }

    res.json({
      data: filtered,
      totalCount: filtered.length,
      activeCount: filtered.filter(a => a.status === "active").length,
      complianceTrack: "traditional"
    });
  } catch (error) {
    logger.error("Error fetching variance alerts:", error);
    res.status(500).json({ error: "Failed to fetch variance alerts" });
  }
});

export default router;
