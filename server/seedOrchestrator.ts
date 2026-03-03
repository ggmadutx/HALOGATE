import { seedProtocolSecurityData } from "./seed-protocol-security";
import { seedWorkflowDefinitions } from "./workflowOrchestration";
import { seedMicaDoraEnhancements } from "./seeds/micaDoraEnhancementsSeed";
import { seedCustomerData } from "./seeds/customerDataSeed";
import { seedRegulatoryAlerts } from "./seeds/regulatoryAlertsSeed";
import { seedAdminPortalData } from "./seeds/adminPortalSeed";
import { seedPartnerPortalData } from "./seeds/partnerPortalSeed";
import { seedMicaObligations } from "./seeds/micaObligationsSeed";
import { seedTrustCenter } from "./seeds/trustCenterSeed";
import { seedAccessReviewWorkflows } from "./seeds/accessReviewWorkflowSeed";
import { seedAssessmentTemplateContentOnStartup } from "./seeds/assessmentTemplateContentSeed";
import { seedComplianceFrameworks } from "./seeds/complianceFrameworksSeed";
import { seedIndustryReadinessPaths } from "./seeds/industryReadinessPathsSeed";
import { seedInternationalReadinessPaths } from "./seeds/internationalReadinessPathsSeed";
import { seedIndustryPolicyHierarchy } from "./seeds/industryPolicyHierarchySeed";
import { seedEUFrameworks } from "./seed-eu-frameworks";
import { seedUKFrameworks } from "./seed-uk-frameworks";
import { seedGeniusActFramework, seedGeniusActControlsToComplianceControls } from "./seeds/geniusActSeed";
import { seedGeniusActReadinessPath } from "./seeds/geniusActReadinessPathSeed";
import { seedPolicyDocuments } from "./seeds/policyDocumentsSeed";
import { seedTrainingCenter } from "./seeds/trainingCenterSeed";
import { seedAuditCenterData } from "./seeds/auditCenterSeed";
import { seedDataInventory } from "./seeds/dataInventorySeed";
import { seedIncidentBreachData } from "./seeds/incidentBreachSeed";
import { seedIncidentsData } from "./seeds/incidentsSeed";
import { seedVendorRiskData } from "./seeds/vendorRiskSeed";
import { seedComplianceCalendar } from "./seeds/complianceCalendarSeed";
import { seedProfessionalServices } from "./seeds/professionalServicesSeed";
import { seedAutomationWorkflows } from "./seeds/automationWorkflowsSeed";
import { seedMifidIICompliance } from "./seeds/mifidIISeed";
import { seedDltPilotCompliance } from "./seeds/dltPilotRegimeSeed";
import { seedHalogateAdminTenants } from "./seeds/halogateAdminTenantsSeed";
import { seedHalogateAdminSales } from "./seeds/halogateAdminSalesSeed";
import { seedHalogateAdminOperations } from "./seeds/halogateAdminOperationsSeed";
import { seedHalogateAdminStaff } from "./seeds/halogateAdminStaffSeed";
import { seedPublicLandingPage } from "./seeds/publicLandingPageSeed";
import { seedResellerPortal } from "./seeds/resellerPortalSeed";
import { seedMajorFrameworkControls } from "./seeds/majorFrameworksSeed";
import { seedAllReadinessData } from "./seeds/readinessPathsSeed";
import { seedOCCBankingFrameworks, seedOCCBankingControlsToComplianceControls } from "./seeds/occBankingFrameworksSeed";
import { seedOCCBankingReadinessPaths, seedOCCBankingPlaybook } from "./seeds/occBankingReadinessPathsSeed";
import { seedOccAuditEvidenceData } from "./seeds/occAuditEvidenceSeed";
import { seedMicaDoraIncidents } from "./seeds/micaDoraIncidentsSeed";
import { seedMicaDoraPolicyHierarchy } from "./seeds/micaDoraPolicyHierarchySeed";
import { seedMicaDoraReadinessPaths } from "./seeds/micaDoraReadinessPathsSeed";
import { seedPrivacyNotices } from "./seeds/privacyNoticesSeed";
import { seedDsarTestData } from "./seeds/dsarSeed";
import { seedAllEvidenceAuditPrepData } from "./seeds/evidenceAuditPrepSeed";
import { seedAllBlockchainContent } from "./seeds/blockchainComplianceContentSeed";
import { seedAccessReviewDataOnStartup } from "./seeds/accessReviewSeed";
import { seedComplianceGovernance } from "./seeds/complianceGovernanceSeed";
import { seedIncidentResponse } from "./seeds/incidentResponseSeed";
import { seedRiskAssessment } from "./seeds/riskAssessmentSeed";
import { seedInternalAudit } from "./seeds/internalAuditSeed";
import { seedSecurityTraining } from "./seeds/securityTrainingSeed";
import { seedPhysicalSecurity } from "./seeds/physicalSecuritySeed";
import { seedAuditStage2Data } from "./seeds/auditStage2Seed";
import { seedDoraResilienceData } from "./seeds/doraResilienceSeed";
import { seedVerificationData } from "./seeds/verificationSeed";
import { seedAdditionalFrameworks } from "./seeds/additionalFrameworksSeed";
import { seedPolicyTemplates } from "./seeds/policyTemplatesSeed";
import { seedOperationalData } from "./seeds/operationalDataSeed";
import { seedAuditReadinessData } from "./seeds/auditReadinessSeed";
import { seedAuditGapsData } from "./seeds/auditGapsSeed";
import { seedManager, type SeedTask } from "./lib/seedManager";
import { logger } from "./logger";

const seedLogger = logger.child({ service: "SeedOrchestrator" });

async function runSeedBatchManaged(tasks: SeedTask[], batchName: string): Promise<void> {
  await seedManager.runSeedsWithRetry(
    tasks.map(t => ({ ...t, batchName })),
    batchName
  );
}

export async function runAllSeeds(): Promise<void> {
  if (seedManager.shouldSkipOnStartup()) {
    seedLogger.info("SKIP_STARTUP_SEEDS=true, skipping automatic seed execution");
    return;
  }

  if (seedManager.isSeedingInProgress()) {
    seedLogger.info("Seeding already in progress, skipping duplicate run");
    return;
  }

  if (seedManager.areSeedsCompleted()) {
    seedLogger.info("Seeds already completed this session, skipping");
    return;
  }

  seedManager.setSeedingInProgress(true);
  const startTime = Date.now();
  seedLogger.info("Starting sequential seed process...");
  
  try {
    await seedManager.initialize();

    const batch1: SeedTask[] = [
      { name: "ProtocolSecurity", fn: seedProtocolSecurityData },
      { name: "WorkflowDefinitions", fn: seedWorkflowDefinitions },
      { name: "PublicLandingPage", fn: seedPublicLandingPage },
    ];
    
    const batch2: SeedTask[] = [
      { name: "MicaDoraEnhancements", fn: seedMicaDoraEnhancements },
      { name: "RegulatoryAlerts", fn: seedRegulatoryAlerts },
      { name: "MicaObligations", fn: seedMicaObligations },
    ];
    
    const batch3: SeedTask[] = [
      { name: "EUFrameworks", fn: seedEUFrameworks },
      { name: "UKFrameworks", fn: seedUKFrameworks },
      { name: "ComplianceFrameworks", fn: seedComplianceFrameworks },
    ];
    
    const batch4: SeedTask[] = [
      { name: "GeniusActFramework", fn: seedGeniusActFramework },
      { name: "GeniusActControls", fn: seedGeniusActControlsToComplianceControls },
      { name: "GeniusActReadiness", fn: seedGeniusActReadinessPath },
    ];
    
    const batch5: SeedTask[] = [
      { name: "MifidII", fn: seedMifidIICompliance },
      { name: "DltPilot", fn: seedDltPilotCompliance },
      { name: "MajorFrameworkControls", fn: seedMajorFrameworkControls },
    ];
    
    const batch6: SeedTask[] = [
      { name: "CustomerData", fn: seedCustomerData },
      { name: "TrustCenter", fn: seedTrustCenter },
      { name: "ComplianceCalendar", fn: seedComplianceCalendar },
    ];
    
    const batch7: SeedTask[] = [
      { name: "AdminPortal", fn: seedAdminPortalData },
      { name: "PartnerPortal", fn: seedPartnerPortalData },
      { name: "ResellerPortal", fn: seedResellerPortal },
    ];
    
    const batch8: SeedTask[] = [
      { name: "AdminTenants", fn: seedHalogateAdminTenants },
      { name: "AdminSales", fn: seedHalogateAdminSales },
      { name: "AdminOperations", fn: seedHalogateAdminOperations },
      { name: "AdminStaff", fn: seedHalogateAdminStaff },
    ];
    
    const batch9: SeedTask[] = [
      { name: "IndustryReadiness", fn: seedIndustryReadinessPaths },
      { name: "InternationalReadiness", fn: seedInternationalReadinessPaths },
      { name: "IndustryPolicyHierarchy", fn: seedIndustryPolicyHierarchy },
    ];
    
    const batch10: SeedTask[] = [
      { name: "PolicyDocuments", fn: seedPolicyDocuments },
      { name: "TrainingCenter", fn: seedTrainingCenter },
      { name: "AuditCenter", fn: seedAuditCenterData },
    ];
    
    const batch11: SeedTask[] = [
      { name: "DataInventory", fn: seedDataInventory },
      { name: "IncidentBreach", fn: seedIncidentBreachData },
      { name: "Incidents", fn: seedIncidentsData },
      { name: "VendorRisk", fn: seedVendorRiskData },
      { name: "ProfessionalServices", fn: seedProfessionalServices },
    ];
    
    const batch12: SeedTask[] = [
      { name: "AutomationWorkflows", fn: seedAutomationWorkflows },
      { name: "AccessReviewWorkflows", fn: seedAccessReviewWorkflows },
      { name: "AssessmentTemplates", fn: seedAssessmentTemplateContentOnStartup },
      { name: "AllReadinessData", fn: seedAllReadinessData },
    ];
    
    const batch13: SeedTask[] = [
      { name: "OCCBankingFrameworks", fn: seedOCCBankingFrameworks },
      { name: "OCCBankingControls", fn: seedOCCBankingControlsToComplianceControls },
      { name: "OCCBankingReadiness", fn: seedOCCBankingReadinessPaths },
      { name: "OCCBankingPlaybook", fn: seedOCCBankingPlaybook },
      { name: "OCCAuditEvidence", fn: seedOccAuditEvidenceData },
    ];
    
    const batch14: SeedTask[] = [
      { name: "MicaDoraIncidents", fn: seedMicaDoraIncidents },
      { name: "MicaDoraPolicyHierarchy", fn: seedMicaDoraPolicyHierarchy },
      { name: "MicaDoraReadinessPaths", fn: seedMicaDoraReadinessPaths },
      { name: "PrivacyNotices", fn: seedPrivacyNotices },
    ];
    
    const batch15: SeedTask[] = [
      { name: "DsarTestData", fn: seedDsarTestData },
      { name: "EvidenceAuditPrep", fn: seedAllEvidenceAuditPrepData },
      { name: "BlockchainContent", fn: seedAllBlockchainContent },
      { name: "AccessReview", fn: seedAccessReviewDataOnStartup },
    ];

    const batch16: SeedTask[] = [
      { name: "ComplianceGovernance", fn: seedComplianceGovernance },
    ];

    const batch17: SeedTask[] = [
      { name: "IncidentResponse", fn: seedIncidentResponse },
      { name: "RiskAssessment", fn: seedRiskAssessment },
      { name: "InternalAudit", fn: seedInternalAudit },
    ];

    const batch18: SeedTask[] = [
      { name: "SecurityTraining", fn: seedSecurityTraining },
      { name: "PhysicalSecurity", fn: seedPhysicalSecurity },
    ];

    const batch19: SeedTask[] = [
      { name: "AuditStage2", fn: seedAuditStage2Data },
    ];

    const batch20: SeedTask[] = [
      { name: "DoraResilience", fn: seedDoraResilienceData },
    ];

    const batch21: SeedTask[] = [
      { name: "VerificationData", fn: seedVerificationData },
    ];

    const batch22: SeedTask[] = [
      { name: "AdditionalFrameworks", fn: seedAdditionalFrameworks },
      { name: "PolicyTemplates", fn: seedPolicyTemplates },
    ];

    const batch23: SeedTask[] = [
      { name: "OperationalData", fn: seedOperationalData },
    ];

    const batch24: SeedTask[] = [
      { name: "AuditReadiness", fn: seedAuditReadinessData },
    ];

    const batch25: SeedTask[] = [
      { name: "AuditGaps", fn: seedAuditGapsData },
    ];
    
    await runSeedBatchManaged(batch1, "Core (1/25)");
    await runSeedBatchManaged(batch2, "Regulatory (2/25)");
    await runSeedBatchManaged(batch3, "Frameworks (3/25)");
    await runSeedBatchManaged(batch4, "GENIUS Act (4/25)");
    await runSeedBatchManaged(batch5, "EU Regulations (5/25)");
    await runSeedBatchManaged(batch6, "Customer Data (6/25)");
    await runSeedBatchManaged(batch7, "Portals (7/25)");
    await runSeedBatchManaged(batch8, "Admin Portal (8/25)");
    await runSeedBatchManaged(batch9, "Readiness Paths (9/25)");
    await runSeedBatchManaged(batch10, "Documents (10/25)");
    await runSeedBatchManaged(batch11, "Risk & Incidents (11/25)");
    await runSeedBatchManaged(batch12, "Workflows (12/25)");
    await runSeedBatchManaged(batch13, "OCC Banking (13/25)");
    await runSeedBatchManaged(batch14, "MiCA/DORA Extended & Privacy (14/25)");
    await runSeedBatchManaged(batch15, "Documentation & Content (15/25)");
    await runSeedBatchManaged(batch16, "Compliance Governance (16/25)");
    await runSeedBatchManaged(batch17, "Certification Gaps - Core (17/25)");
    await runSeedBatchManaged(batch18, "Certification Gaps - Training & Physical (18/25)");
    await runSeedBatchManaged(batch19, "Audit Stage 2 Readiness (19/25)");
    await runSeedBatchManaged(batch20, "DORA Resilience & Exit Strategy (20/25)");
    await runSeedBatchManaged(batch21, "Verification Data (21/25)");
    await runSeedBatchManaged(batch22, "Additional Frameworks (22/25)");
    await runSeedBatchManaged(batch23, "Operational Data (23/25)");
    await runSeedBatchManaged(batch24, "Audit Readiness (24/25)");
    await runSeedBatchManaged(batch25, "Audit Gaps (25/25)");
    
    seedManager.setSeedsCompleted(true);
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    seedLogger.info(`All seeds completed in ${duration}s`);
  } catch (error: any) {
    seedLogger.error("Seed orchestration failed", { error: error.message });
  } finally {
    seedManager.setSeedingInProgress(false);
  }
}

export async function triggerSeeds(): Promise<{ success: boolean; message: string; status?: any }> {
  if (seedManager.isSeedingInProgress()) {
    return { success: false, message: "Seeding already in progress" };
  }

  seedManager.setSeedsCompleted(false);
  
  runAllSeeds().catch(err => {
    seedLogger.error("Manual seed trigger failed", { error: err.message });
  });

  return { 
    success: true, 
    message: "Seeding started in background",
    status: await seedManager.getStatus()
  };
}

export async function getSeedStatus(): Promise<any> {
  return seedManager.getStatus();
}

export async function resetSeeds(failedOnly = false): Promise<{ success: boolean; message: string }> {
  try {
    if (failedOnly) {
      await seedManager.resetFailedSeeds();
      return { success: true, message: "Failed seeds reset to pending" };
    } else {
      await seedManager.resetAllSeeds();
      return { success: true, message: "All seed status records cleared" };
    }
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export { seedManager };
