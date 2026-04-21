import { seedHalogateCoreOrg } from "./seeds/halogateCoreOrgSeed";
import { seedProtocolSecurityData } from "./seeds/seedProtocolSecurity";
import { seedAuditorWorkspaceData } from "./seeds/seedAuditorWorkspace";
import { seedWorkflowDefinitions } from "./automation/workflowOrchestration";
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
import { seedEUFrameworks } from "./seeds/seedEuFrameworks";
import { seedUKFrameworks } from "./seeds/seedUkFrameworks";
import { seedGeniusActFramework, seedGeniusActControlsToComplianceControls } from "./seeds/geniusActSeed";
import { seedGeniusActReadinessPath } from "./seeds/geniusActReadinessPathSeed";
import {
  seedAfricaRegionalFrameworks,
  seedAfricaRegionalControlsToComplianceControls,
} from "./seeds/africaRegionalSeed";
import {
  seedUsCyberRulesFrameworks,
  seedUsCyberRulesControlsToComplianceControls,
} from "./seeds/usCyberRulesSeed";
import { seedComprehensiveControlsLibrary } from "./seeds/comprehensiveControlsSeed";
import { consolidateDuplicateFrameworks } from "./seeds/frameworkConsolidationSeed";
import {
  seedRegulatorySupplements,
  seedAfricaRegionalReadinessPath,
} from "./seeds/regulatorySupplementsSeed";
import { writeSystemInventorySnapshot } from "./lib/inventorySnapshot";
import { seedPolicyDocuments } from "./seeds/policyDocumentsSeed";
import { seedTrainingCenter } from "./seeds/trainingCenterSeed";
import { seedAuditCenterData } from "./seeds/auditCenterSeed";
import { seedDataInventory } from "./seeds/dataInventorySeed";
import { seedIncidentBreachData } from "./seeds/incidentBreachSeed";
import { seedIncidentsData } from "./seeds/incidentsSeed";
import { seedVendorRiskData } from "./seeds/vendorRiskSeed";
import { seedComplianceCalendar } from "./seeds/complianceCalendarSeed";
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
// Batch 26 — Global framework controls (platform-wide)
import { seedFedrampControls, seedFedrampControlsToComplianceControls } from "./seeds/fedrampControlsSeed";
import { seedSoxControls, seedSoxControlsToComplianceControls } from "./seeds/soxControlsSeed";
import { seedIndustryFrameworks, seedIndustryControlsToComplianceControls } from "./seeds/industryFrameworksSeed";
import { seedGlobalFrameworksExpansion, seedGlobalExpansionControlsToComplianceControls } from "./seeds/globalFrameworksExpansion";
// Batch 27 — Regional controls (platform-wide)
import { seedApacMenaFrameworks, seedApacMenaControlsToComplianceControls } from "./seeds/apacMenaControlsSeed";
import { seedApacTier3Frameworks, seedApacTier3ControlsToComplianceControls } from "./seeds/apacTier3ControlsSeed";
import { seedAsiaFrameworks, seedAsiaControlsToComplianceControls } from "./seeds/asiaControlsSeed";
import { seedKoreaAustraliaFrameworks, seedKoreaAustraliaControlsToComplianceControls } from "./seeds/koreaAustraliaControlsSeed";
import { seedNzLatamFrameworks, seedNzLatamControlsToComplianceControls } from "./seeds/nzLatamControlsSeed";
import { seedUSRegulatoryFrameworks, seedUSRegulatoryControlsToComplianceControls } from "./seeds/usRegulatoryFrameworksSeed";
// Batch 28 — MiCA/DORA modules
import { seedMicaModulesData } from "./seeds/micaModulesSeed";
import { seedMicaCompletionData } from "./seeds/micaCompletionSeed";
import { seedMicaGovernanceData } from "./seeds/micaGovernanceSeed";
import { seedMicaExtendedModulesData } from "./seeds/micaExtendedModulesSeed";
import { seedCaspEsmaData } from "./seeds/caspEsmaSeed";
import { seedDoraCompletionData } from "./seeds/doraCompletionSeed";
import { seedDoraModulesData } from "./seeds/doraModulesSeed";
import { seedCarfDataOnStartup } from "./seeds/carfSeedData";
// Batch 29 — ISO / Audit completion
import { seedIsoCompletionData } from "./seeds/isoCompletionSeed";
import { seedIsoEvidenceData } from "./seeds/isoEvidenceSeed";
import { seedAuditEvidencePackageData } from "./seeds/auditEvidencePackagingSeed";
import { seedPhase4Data } from "./seeds/auditPhase4Seed";
import { seedPhase3Data } from "./seeds/auditStage2Phase3Seed";
// Batch 30 — Application data
import { seedClientOnboardingDataOnStartup } from "./seeds/clientOnboardingSeed";
import { seedCustomerExperienceData } from "./seeds/customerExperienceSeed";
import { seedHelpCenterData } from "./seeds/helpCenterSeed";
import { seedRegulatoryUpdatesOnStartup } from "./seeds/regulatoryUpdatesSeed";
// Batch 31 — Platform feature data
import { seedAuditRemediation } from "./seeds/auditRemediationSeed";
import { seedMaturityQuestions } from "./seeds/maturityQuestionsSeed";
import { seedSmartRecommendations } from "./seeds/smartRecommendationsSeed";
import { seedAiAgents } from "./seeds/aiAgentsSeed";
import { seedGeoRules } from "./routes/regionalCompliance";
import { seedAiAssistantData } from "./seeds/aiAssistantSeed";
import { seedMandatoryRulesBaseline } from "./seeds/mandatoryRulesBaselineSeed";
import { seedHalogateOrgComplete } from "./seeds/halogateOrgCompleteSeed";
import { seedHealthcareGovernance } from "./seeds/healthcareGovernanceSeed";
import { seedJurisdictionMesh } from "./seeds/jurisdictionMeshSeed";
import { seedCrossMappings } from "./seeds/crossMappingsSeed";
import { seedTexasDrill } from "./seeds/texasDrillSeed";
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

    // batch0 runs BEFORE everything else so duplicate framework rows are
    // collapsed into the canonical id before any subsequent seed inserts new
    // controls, readiness paths, or FK refs.
    const batch0: SeedTask[] = [
      { name: "FrameworkConsolidation", fn: consolidateDuplicateFrameworks, alwaysRun: true },
    ];

    const batch1: SeedTask[] = [
      { name: "HalogateCoreOrg", fn: seedHalogateCoreOrg },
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
      { name: "AfricaRegionalFrameworks", fn: seedAfricaRegionalFrameworks },
      { name: "AfricaRegionalControls", fn: seedAfricaRegionalControlsToComplianceControls },
      { name: "UsCyberRulesFrameworks", fn: seedUsCyberRulesFrameworks },
      { name: "UsCyberRulesControls", fn: seedUsCyberRulesControlsToComplianceControls },
      { name: "ComprehensiveControlsLibrary", fn: seedComprehensiveControlsLibrary, alwaysRun: true },
      { name: "RegulatorySupplements", fn: seedRegulatorySupplements, alwaysRun: true },
      { name: "AfricaRegionalReadinessPath", fn: seedAfricaRegionalReadinessPath, alwaysRun: true },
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
      { name: "AdminStaff", fn: seedHalogateAdminStaff },
      { name: "AdminPortal", fn: seedAdminPortalData },
      { name: "PartnerPortal", fn: seedPartnerPortalData },
      { name: "ResellerPortal", fn: seedResellerPortal },
    ];
    
    const batch8: SeedTask[] = [
      { name: "AdminTenants", fn: seedHalogateAdminTenants },
      { name: "AdminSales", fn: seedHalogateAdminSales },
      { name: "AdminOperations", fn: seedHalogateAdminOperations },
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

    const batch26: SeedTask[] = [
      { name: "FedrampControls",            fn: seedFedrampControls },
      { name: "FedrampControlsMapping",     fn: seedFedrampControlsToComplianceControls },
      { name: "SoxControls",                fn: seedSoxControls },
      { name: "SoxControlsMapping",         fn: seedSoxControlsToComplianceControls },
      { name: "IndustryFrameworks",         fn: seedIndustryFrameworks },
      { name: "IndustryFrameworksMapping",  fn: seedIndustryControlsToComplianceControls },
      { name: "GlobalFrameworksExpansion",  fn: seedGlobalFrameworksExpansion },
      { name: "GlobalExpansionMapping",     fn: seedGlobalExpansionControlsToComplianceControls },
    ];

    const batch27: SeedTask[] = [
      { name: "ApacMenaFrameworks",         fn: seedApacMenaFrameworks },
      { name: "ApacMenaMapping",            fn: seedApacMenaControlsToComplianceControls },
      { name: "ApacTier3Frameworks",        fn: seedApacTier3Frameworks },
      { name: "ApacTier3Mapping",           fn: seedApacTier3ControlsToComplianceControls },
      { name: "AsiaFrameworks",             fn: seedAsiaFrameworks },
      { name: "AsiaMapping",                fn: seedAsiaControlsToComplianceControls },
      { name: "KoreaAustraliaFrameworks",   fn: seedKoreaAustraliaFrameworks },
      { name: "KoreaAustraliaMapping",      fn: seedKoreaAustraliaControlsToComplianceControls },
      { name: "NzLatamFrameworks",          fn: seedNzLatamFrameworks },
      { name: "NzLatamMapping",             fn: seedNzLatamControlsToComplianceControls },
      { name: "USRegulatoryFrameworks",     fn: seedUSRegulatoryFrameworks },
      { name: "USRegulatoryMapping",        fn: seedUSRegulatoryControlsToComplianceControls },
    ];

    const batch28: SeedTask[] = [
      { name: "MicaModules",                fn: seedMicaModulesData },
      { name: "MicaCompletion",             fn: seedMicaCompletionData },
      { name: "MicaGovernance",             fn: seedMicaGovernanceData },
      { name: "MicaExtendedModules",        fn: () => seedMicaExtendedModulesData("1") },
      { name: "CaspEsma",                   fn: seedCaspEsmaData },
      { name: "DoraCompletion",             fn: seedDoraCompletionData },
      { name: "DoraModules",                fn: () => seedDoraModulesData("1") },
      { name: "CarfData",                   fn: seedCarfDataOnStartup },
    ];

    const batch29: SeedTask[] = [
      { name: "IsoCompletion",              fn: () => seedIsoCompletionData("1") },
      { name: "IsoCompletionHalogate",      fn: () => seedIsoCompletionData("acce89a8-ef4e-461c-8b6a-c0d86e4b1aca") },
      { name: "IsoEvidence",                fn: () => seedIsoEvidenceData("1") },
      { name: "IsoEvidenceHalogate",        fn: () => seedIsoEvidenceData("acce89a8-ef4e-461c-8b6a-c0d86e4b1aca") },
      { name: "AuditEvidencePackaging",     fn: seedAuditEvidencePackageData },
      { name: "AuditPhase4",                fn: seedPhase4Data },
      { name: "AuditStage2Phase3",          fn: seedPhase3Data },
    ];

    const batch30: SeedTask[] = [
      { name: "ClientOnboarding",           fn: seedClientOnboardingDataOnStartup },
      { name: "CustomerExperience",         fn: seedCustomerExperienceData },
      { name: "HelpCenter",                 fn: seedHelpCenterData },
      { name: "RegulatoryUpdates",          fn: seedRegulatoryUpdatesOnStartup },
    ];

    const batch31: SeedTask[] = [
      { name: "AuditRemediation",           fn: seedAuditRemediation },
      { name: "MaturityQuestions",          fn: seedMaturityQuestions },
      { name: "SmartRecommendations",       fn: seedSmartRecommendations },
      { name: "AiAgents",                   fn: seedAiAgents },
    ];

    const batch32: SeedTask[] = [
      { name: "HalogateOrgComplete",        fn: seedHalogateOrgComplete },
    ];

    const batch33: SeedTask[] = [
      { name: "HealthcareGovernance",       fn: seedHealthcareGovernance },
    ];

    const batch34: SeedTask[] = [
      { name: "AuditorWorkspace",           fn: seedAuditorWorkspaceData },
    ];

    // Batch 35 — Jurisdiction mesh + cross-framework mappings (global reference data)
    const batch35: SeedTask[] = [
      { name: "JurisdictionMesh",           fn: seedJurisdictionMesh },
      { name: "CrossMappings",              fn: seedCrossMappings },
    ];

    // Batch 36 — Platform Persistence (Remediation)
    const batch36: SeedTask[] = [
      { name: "GeoConsentRules",            fn: () => seedGeoRules("1") },
      { name: "AiAssistantData",            fn: () => seedAiAssistantData("1") },
      { name: "AiAssistantDataHalogate",    fn: () => seedAiAssistantData("acce89a8-ef4e-461c-8b6a-c0d86e4b1aca") },
      { name: "MandatoryRulesBaseline",     fn: seedMandatoryRulesBaseline },
    ];

    // Batch 37 — Forensic Drills & Governance Simulation
    const batch37: SeedTask[] = [
      { name: "TexasTcdpaDrill",            fn: seedTexasDrill },
    ];

    await runSeedBatchManaged(batch0, "Framework Consolidation (0/36)");
    await runSeedBatchManaged(batch1, "Core (1/36)");
    await runSeedBatchManaged(batch2, "Regulatory (2/35)");
    await runSeedBatchManaged(batch3, "Frameworks (3/35)");
    await runSeedBatchManaged(batch4, "GENIUS Act (4/35)");
    await runSeedBatchManaged(batch5, "EU Regulations (5/35)");
    await runSeedBatchManaged(batch6, "Customer Data (6/35)");
    await runSeedBatchManaged(batch7, "Portals (7/35)");
    await runSeedBatchManaged(batch8, "Admin Portal (8/35)");
    await runSeedBatchManaged(batch9, "Readiness Paths (9/35)");
    await runSeedBatchManaged(batch10, "Documents (10/35)");
    await runSeedBatchManaged(batch11, "Risk & Incidents (11/35)");
    await runSeedBatchManaged(batch12, "Workflows (12/35)");
    await runSeedBatchManaged(batch13, "OCC Banking (13/35)");
    await runSeedBatchManaged(batch14, "MiCA/DORA Extended & Privacy (14/35)");
    await runSeedBatchManaged(batch15, "Documentation & Content (15/35)");
    await runSeedBatchManaged(batch16, "Compliance Governance (16/35)");
    await runSeedBatchManaged(batch17, "Certification Gaps - Core (17/35)");
    await runSeedBatchManaged(batch18, "Certification Gaps - Training & Physical (18/35)");
    await runSeedBatchManaged(batch19, "Audit Stage 2 Readiness (19/35)");
    await runSeedBatchManaged(batch20, "DORA Resilience & Exit Strategy (20/35)");
    await runSeedBatchManaged(batch21, "Verification Data (21/35)");
    await runSeedBatchManaged(batch22, "Additional Frameworks (22/35)");
    await runSeedBatchManaged(batch23, "Operational Data (23/35)");
    await runSeedBatchManaged(batch24, "Audit Readiness (24/35)");
    await runSeedBatchManaged(batch25, "Audit Gaps (25/35)");
    await runSeedBatchManaged(batch26, "Global Framework Controls (26/35)");
    await runSeedBatchManaged(batch27, "Regional Controls (27/35)");
    await runSeedBatchManaged(batch28, "MiCA/DORA Modules (28/35)");
    await runSeedBatchManaged(batch29, "ISO & Audit Completion (29/35)");
    await runSeedBatchManaged(batch30, "Application Data (30/35)");
    await runSeedBatchManaged(batch31, "Platform Feature Data (31/36)");
    await runSeedBatchManaged(batch32, "Halogate Org Complete (32/36)");
    await runSeedBatchManaged(batch33, "Healthcare Governance (33/36)");
    await runSeedBatchManaged(batch34, "Auditor Workspace (34/36)");
    await runSeedBatchManaged(batch35, "Jurisdiction Mesh & Cross-Mappings (35/36)");
    await runSeedBatchManaged(batch36, "Platform Persistence (36/36)");
    await runSeedBatchManaged(batch37, "Forensic Drills (37/37)");

    seedManager.setSeedsCompleted(true);
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    seedLogger.info(`All seeds completed in ${duration}s`);

    // Write a live system-inventory snapshot so the agent (and ops) always
    // have an accurate, ground-truth summary of what is seeded right now.
    await writeSystemInventorySnapshot();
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
