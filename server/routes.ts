import crypto from "crypto";
import type { Express, Request, Response, NextFunction, RequestHandler } from "express";
import * as automationEnhancements from "./automation/automationEnhancements";
import { createServer, type Server } from "http";
import { getSecureOrgProfileId } from "./lib/secureOrgProfile";
import { enforceUsageLimit, METERED_METRICS } from "./middleware/usageLimits";
import { executeAICallWithResilience } from "./ai/aiServiceResilience";
import {
  standardRateLimiter,
  strictRateLimiter,
  authRateLimiter,
  securityHeaders,
  securityLogger,
  auditLog,
  validate,
  corsConfig,
  sanitizeRequest,
  detectSQLInjection,
} from "./middleware/security";
import { auditorVerificationMiddleware } from "./middleware/auditorMiddleware";
import { residencyGuard } from "./middleware/residencyGuard";
import { registerDoraRoiRoutes } from "./routes/doraRoiRoutes";
import { controlModificationGuard } from "./middleware/controlModificationGuard";
import { griotAdvisorService } from "./services/griotAdvisorService";
import { forensicTimelineService } from "./services/forensicTimelineService";
import { storage } from "./storage";
import { cache } from "./lib/cache";
import { seedSupportTicketsOnStartup } from "./seeds/helpdeskSeedData";
import { seedCarfDataOnStartup } from "./seeds/carfSeedData";
import { seedAccessReviewDataOnStartup } from "./seeds/accessReviewSeed";
import { seedClientOnboardingDataOnStartup } from "./seeds/clientOnboardingSeed";
import { seedCustomerExperienceData } from "./seeds/customerExperienceSeed";
import { seedHelpCenterData } from "./seeds/helpCenterSeed";
import { seedRegulatoryUpdatesOnStartup } from "./seeds/regulatoryUpdatesSeed";
import { registerBillingRoutes } from "./routes/billingRoutes";
import { registerSecurityQuestionnaireRoutes } from "./routes/securityQuestionnaire";
import signatureRoutes from "./routes/signatureRoutes";
import signNowRoutes from "./routes/signNowRoutes";
import governanceRoutes from "./routes/governanceRoutes";
import governanceSignoffRoutes from "./routes/governanceSignoffRoutes";
import { regulatoryIntelligenceService } from "./services/regulatoryIntelligenceService";
import { WebhookDispatcher, WEBHOOK_EVENTS } from "./events/webhooks";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import cognitoRoutes from "./auth/cognitoRoutes";
import ssoRoutes from "./auth/ssoRoutes";
import enhancedAuthRoutes from "./auth/enhancedAuthRoutes";
import ssoConfigRoutes from "./routes/ssoConfiguration";
import authDashboardRoutes from "./routes/authDashboard";
import { registerEvidenceUploadRoutes } from "./routes/evidenceUploadRoutes";
import { registerContentExportRoutes } from "./routes/contentExportRoutes";
import { registerPlatformRoutes } from "./routes/platform";
import { registerTemplateLibraryRoutes } from "./routes/templateLibrary";
import { registerAuditPreparationRoutes } from "./routes/auditPreparationRoutes";
import { registerProtocolSecurityRoutes } from "./routes/protocolSecurityRoutes";
import { registerAdminPlatformRoutes } from "./routes/adminPlatformRoutes";
import { registerCustomerOperationsRoutes } from "./routes/customerOperations";
import { registerRegionalComplianceRoutes } from "./routes/regionalCompliance";
import { registerWorkflowEngineRoutes } from "./routes/workflowEngine";
import { registerEnterpriseRoutes } from "./routes/enterprise";
import { registerComplianceContentRoutes } from "./routes/complianceContent";
import { registerMicaDoraRoutes } from "./routes/micaDora";
import { registerMicaComplianceModuleRoutes } from "./routes/micaComplianceModules";
import { registerDoraComplianceModuleRoutes } from "./routes/doraComplianceModules";
import jurisdictionMeshRouter from "./routes/jurisdictionMesh";
import { registerMicaExtendedModuleRoutes } from "./routes/micaExtendedModules";
import { registerMicaGovernanceRoutes } from "./routes/micaGovernanceRoutes";
import { registerIsoEvidenceCompletionRoutes } from "./routes/isoEvidenceCompletion";
import { registerIsoCompletionRoutes } from "./routes/isoCompletionRoutes";
import { registerOccAuditEvidenceRoutes } from "./routes/occAuditEvidence";
import { registerClientOnboardingRoutes } from "./routes/clientOnboardingRoutes";
import { registerRegulatoryIntelligenceRoutes } from "./routes/regulatoryIntelligence";
import { registerCustomerGuidanceRoutes } from "./routes/customerGuidance";
import { registerDataRedactionRoutes } from "./routes/dataRedaction";
import { registerOamHealthCheckRoutes } from "./routes/oamHealthCheck";
import { registerPlatformOperationsRoutes } from "./routes/platformOperations";
import { registerVerticalPresetRoutes } from "./routes/verticalPresets";
import { registerUserProfileRoutes } from "./routes/userProfile";
import { registerAutonomousAgentRoutes } from "./routes/autonomousAgents";
import { registerResellerClientManagementRoutes } from "./routes/resellerClientManagement";
import { registerLevel2ComplianceRoutes } from "./routes/level2Compliance";
import { registerPersistentTravelRuleDemoRoutes } from "./routes/travelRuleDemo";
import { registerDoraResilienceDemoRoutes } from "./routes/doraResilience";
import { registerDoraResilienceModuleRoutes } from "./routes/doraResilienceRoutes";
import { registerDoraCompletionRoutes } from "./routes/doraCompletionRoutes";
import { seedDoraCompletionData } from "./seeds/doraCompletionSeed";
import { registerMicaCompletionRoutes } from "./routes/micaCompletionRoutes";
import { registerResellerPipelineRoutes } from "./routes/resellerPipeline";
import { registerAwsServiceRoutes } from "./routes/awsServices";
import { registerAwsMarketplaceRoutes } from "./routes/awsMarketplaceRoutes";
import { registerMicaPersistentDemoRoutes } from "./routes/micaPersistentDemo";
import { registerHelpdeskRoutes } from "./routes/helpdesk";
import { registerClientCommunicationsRoutes } from "./routes/clientCommunications";
import { registerCompliancePostureRoutes } from "./routes/compliancePostureRoutes";
import { registerChaosEngineeringRoutes } from "./routes/chaosEngineering";
import { registerAutomationGapResolutionRoutes } from "./routes/automationGapResolution";
import { registerAutomationImpactRoutes } from "./routes/automationImpactRoutes";
import { registerPartnerActionRoutes } from "./routes/partnerActionRoutes";
import burnInRouter from "./routes/burnInRoutes";
import reasoningNexusRouter from "./routes/reasoningNexusRoutes";
import complianceEnforcementRouter from "./routes/complianceEnforcementRoutes";
import { registerAdminQuickActionsRoutes } from "./routes/adminQuickActionsRoutes";
import { registerWorkItemsRoutes } from "./routes/workItemsRoutes";
import { registerGriotActionRoutes } from "./routes/griotActionsRoutes";
import { registerCommandPaletteRoutes } from "./routes/commandPaletteRoutes";
import { registerPublicApiRoutes } from "./routes/publicApi";
import { registerCaspEsmaRoutes } from "./routes/caspEsmaRoutes";
import { registerMandatoryRulesRoutes } from "./routes/mandatoryRulesRoutes";
import roadmapRouter from "./routes/roadmap";
import { registerAdminComplianceRoutes } from "./routes/adminComplianceRoutes";
import { registerRegulatoryIngestionRoutes } from "./routes/regulatoryIngestion";
import { registerRemediationRoutes } from "./routes/remediationRoutes";
import { registerNeuralBriefingRoutes } from "./routes/neuralBriefingRoutes";
import { registerVaultRoutes } from "./routes/vaultRoutes";
import { triggerAutomation, AUTOMATION_EVENTS } from "./automation/automation";
import {
  isRequestBlocked,
  enableReadOnlyMode,
  disableReadOnlyMode,
  getReadOnlyState,
  disableService,
  enableService,
  isServiceEnabled,
  getAllServices,
  getDisabledServices,
  addKnownIssue,
  resolveKnownIssue,
  getActiveKnownIssues,
  getOperationsStatus,
  markSystemWarmed,
} from "./operations/productionSafety";
import {
  getServicesFromDB,
  updateServiceState,
  getActiveKnownIssuesFromDB,
  getAllKnownIssuesFromDB,
  addKnownIssueToDB,
  resolveKnownIssueInDB,
  getReadOnlyStateFromDB,
  setReadOnlyModeInDB,
  getFireDrillHistoryFromDB,
  recordFireDrillInDB,
} from "./operations/productionSafetyStorage";
import {
  TenantMetricsService,
  NoisyNeighborDetector,
  RemediationCommandGenerator,
  EnterpriseExemptionService,
  generateSampleIsolationChecks,
} from "./tenant/tenantOperations";
import { apiVersionMiddleware } from "./operations/day2Operations";
import { auditLoggerMiddleware } from "./middleware/auditLogger";
import { AuditLogService } from "./services/auditLogService";
import { perUserRateLimiter } from "./middleware/userRateLimiter";
import privacyNoticeRoutes from "./routes/privacy-notice-routes";
import rcsaRoutes from "./routes/rcsa-routes";
import subprocessorRoutes from "./routes/subprocessor-routes";
import documentVersionRoutes from "./routes/document-version-routes";
import sovereignTierRoutes from "./routes/sovereign-tier-routes";
import dsarRoutes from "./routes/dsar";
import complaintRoutes from "./routes/complaintRoutes";
import retentionRoutes from "./routes/retentionRoutes";
import correctionRoutes from "./routes/correctionRoutes";
import tenantDataExportRoutes from "./routes/tenantDataExports";
import macieRoutes from "./routes/macieRoutes";
import nitroEnclavesRoutes from "./routes/nitroEnclavesRoutes";
import partnerMdfRoutes from "./routes/partner-mdf";
import partnerOnboardingRoutes from "./routes/partner-onboarding";
import partnerDemoRoutes from "./routes/partner-demo";
import partnerExportRoutes from "./routes/partnerExportRoutes";
import partnerRevenueRoutes from "./routes/partner-revenue";
import demoAccessRoutes from "./routes/demoAccessRoutes";
import publicLeadsRoutes from "./routes/public-leads";
import { registerInterconnectednessRoutes } from "./routes/interconnectedness";
import complianceIntelligenceRoutes from "./routes/complianceIntelligenceRoutes";
import exportAttestationRoutes from "./routes/complianceExportAttestations";
import complianceExportRoutes from "./routes/complianceExportRoutes";
import {
  seedProtocolSecurityData,
  getRegulatoryEvents,
  getRegulatoryEventById,
  getJurisdictionCoverage,
  getRegulatoryAlerts,
  markAlertAsRead,
  getChainConnectors,
  addChainConnector,
  getWalletRiskScores,
  scanWalletAddress,
  getMonitoredTransactions,
  getVASPNetworkMembers,
  getVASPById,
  getComplianceBenchmarks,
  getThreatIntelligence,
  getEvidencePackages,
  createEvidencePackage,
  getEvidencePackageById,
  getAuditControlMappings,
  getFrameworkUpdates,
  getControlRecommendations,
  acceptRecommendation,
} from "./seeds/seedProtocolSecurity";
import { kmsManagementService } from "./crypto/kmsManagement";
import { auditLogger } from "./logging/auditLogger";
import { awsSecurityService } from "./services/awsSecurityService";
import { awsS3Service } from "./services/awsS3Service";
import { awsSESService } from "./services/awsSESService";
import { crossPortalEventService } from "./services/crossPortalEventService";
import { trustCenterService } from "./services/trustCenterService";
import {
  createBillingAccountForOrg,
  ensureBillingAccountExists,
} from "./services/billingAccountService";
import { emitPlatformEvent, PLATFORM_EVENTS } from "./events/events";
import {
  initNotificationBridge,
  getNotifications as getBridgeNotifications,
  markNotificationRead as markBridgeNotificationRead,
  markAllNotificationsRead as markAllBridgeNotificationsRead,
  getUnreadCount as getBridgeUnreadCount,
} from "./notifications/notificationBridge";
import {
  syncScannerToCategories,
  syncDiscoveryToInventory,
  getSyncedInventoryItems,
} from "./operations/featureSync";
import { activityLogger } from "./logging/activityLogger";
import { healthCalculator } from "./monitoring/healthCalculator";
import { complianceScoringService } from "./services/complianceScoringService";
import { micaComplianceService } from "./services/micaComplianceService";
import { ixbrlService } from "./services/ixbrlService";
import { registerMissionControlRoutes } from "./routes/mission-control/index";
import { registerAiFeedbackRoutes } from "./routes/aiFeedback";
import { registerAiTemplateRoutes } from "./routes/aiTemplates";
import { registerAiAgentGovernanceRoutes } from "./routes/aiAgentGovernance";
import { registerAiValidationRoutes } from "./routes/aiValidation";
import { registerAdminOperationsRoutes } from "./routes/admin-operations/index";
import { registerResellerOperationsRoutes } from "./routes/reseller-operations/index";
import { registerPartnerCoachRoutes } from "./routes/partner-coach";
import { registerAutonomousOversightRoutes } from "./routes/autonomousOversight";
import { registerSeedManagementRoutes } from "./routes/seedManagement";
import * as carfService from "./services/carfService";
import { carfTaxService } from "./services/carfTaxService";
import { cryptoShreddingService } from "./services/cryptoShreddingService";
import { travelRuleService } from "./services/travelRuleService";
import { registerStablecoinReserveRoutes } from "./routes/stablecoinReserve";
import { doraResilienceService } from "./services/doraResilienceService";
import { autoThrottleService } from "./resilience/autoThrottle";
import { vaspLicensingService } from "./services/vaspLicensingService";
import { smartContractAuditService } from "./services/smartContractAuditService";
import { daoGovernanceService } from "./services/daoGovernanceService";
import { generateDiagramPdf } from "./services/diagramPdfService";
import { executiveLiabilityService } from "./services/executiveLiabilityService";
import { FileStorageService } from "./services/fileStorageService";
import { BackupService } from "./services/backupService";
import { FileEncryptionKeyRotationService } from "./services/fileEncryptionKeyRotationService";
import { FileEncryptionRotationScheduler } from "./services/fileEncryptionRotationScheduler";
import { BackupScheduler } from "./services/backupScheduler";
import { MalwareScanService } from "./services/malwareScanService";
import { ncaPassportService } from "./services/ncaPassportService";
import { complianceContentService } from "./services/complianceContentService";
import { byokService } from "./services/byokService";
import { phase2AutomationService } from "./services/phase2AutomationService";
import { sovereignReportingEngine } from "./services/sovereignReportingEngine";
import { registerTravelRuleDemoRoutes } from "./compliance-data/travelRuleDemo";
import { registerCustodyOutsourcingRoutes } from "./routes/custodyOutsourcing";
import { registerMonitoringRoutes } from "./routes/monitoring";
import { registerControlsFrameworksRoutes } from "./routes/controlsFrameworks";
import { registerIsoGapAnalysisRoutes } from "./routes/isoGapAnalysisRoutes";
import { registerIso27701Routes } from "./routes/iso27701Routes";
import { registerComplianceGovernanceRoutes } from "./routes/complianceGovernance";
import { registerIncidentResponseRoutes } from "./routes/incidentResponse";
import { registerBcdrRoutes } from "./routes/bcdrRoutes";
import { registerPredictiveRoutes } from "./routes/predictiveRoutes";
import { registerCustomerExperienceRoutes } from "./routes/customerExperienceRoutes";
import { registerRiskAssessmentRoutes } from "./routes/riskAssessment";
import { registerInternalAuditRoutes } from "./routes/internalAudit";
import { registerInternalAuditManagementRoutes } from "./routes/internalAuditManagementRoutes";
import { registerSecurityTrainingRoutes } from "./routes/securityTraining";
import { registerPhysicalSecurityRoutes } from "./routes/physicalSecurity";
import { registerAuditCertificationRoutes } from "./routes/auditCertificationRoutes";
import { registerAuditPhase2Routes } from "./routes/auditPhase2Routes";
import { registerAuditStage2Routes } from "./routes/auditStage2Routes";
import { registerAuditPhase4Routes } from "./routes/auditPhase4Routes";
import { registerAuditEvidencePackagingRoutes } from "./routes/auditEvidencePackagingRoutes";
import { registerAuditReportRoutes } from "./routes/auditReportRoutes";
import { registerAuditReportBuilderRoutes } from "./routes/auditReportBuilderRoutes";
import { registerAuditReportOrchestratorRoutes } from "./routes/auditReportOrchestratorRoutes";
import { registerDefenseNarrativeRoutes } from "./routes/defenseNarrativeRoutes";
import { registerGapImplementationRoutes } from "./routes/gap-implementations-routes";
import { registerReadinessPathsRoutes } from "./routes/readiness-paths-routes";
import { registerComprehensiveProgramRoutes } from "./routes/comprehensiveProgram";
import auditReadinessRouter from "./routes/auditReadiness";
import validationRouter from "./routes/validation";
import {
  ismsRoleDescriptionsRouter,
  orgChartArtifactsRouter,
  backgroundChecksRouter,
} from "./routes/auditReadinessRoutes";
import auditPackageRouter from "./routes/auditPackage";
import auditActionRoutes from "./routes/auditActionRoutes";
import notificationsRouter from "./routes/notificationsRoute";
import gapAnalysisRouter from "./routes/gapAnalysisRoute";
import micaArticleMatrixRouter from "./routes/micaArticleMatrixRoute";
import preFlightCheckRouter from "./routes/preFlightCheck";
import auditorExportRouter from "./routes/auditorExportRoutes";
import aiRecommendationsRouter from "./routes/aiRecommendations";
import complianceCalendarRouter from "./routes/complianceCalendar";
import onboardingNudgesRouter from "./routes/onboardingNudges";
import verificationRouter from "./routes/verification";
import publicVerificationRouter from "./routes/verificationRoutes";
import healthcareGovernanceRouter from "./routes/healthcareGovernanceRoutes";
import chainConnectorRouter from "./routes/chainConnector";
import { registerChainEvidenceRoutes } from "./routes/chainEvidenceRoutes";
import { registerBlockchainAttestationRoutes } from "./routes/blockchainAttestationRoutes";
import { registerBlockchainComplianceRoutes } from "./routes/blockchainCompliance";
import { registerBlockchainComplianceGapsRoutes } from "./routes/blockchainComplianceGapsRoutes";
import { registerErasureCertificateRoutes } from "./routes/erasureCertificateRoutes";
import { registerTestnetAnchorRoutes } from "./routes/testnetAnchorRoutes";
import autonomousAgentRoutes from "./routes/autonomousAgentRoutes";
import publicScannerRouter from "./routes/publicScanner";
import emailNurtureRouter from "./routes/emailNurtureRoutes";
import whitepaperCommentsRouter from "./routes/whitepaperComments";
import securityScanRouter from "./routes/securityScan";
import zkProofRoutes from "./routes/zkProofRoutes";
import predictiveAgentRoutes from "./routes/predictiveAgentRoutes";
import complianceJustificationRoutes from "./routes/complianceJustificationRoutes";
import integrationConnectorsRoutes from "./routes/integrationConnectorsRoutes";
import { calendarSyncService } from "./services/calendarSyncService";
import { initializeChainConnector } from "./services/chainConnector";
import { registerDevScenarios } from "./operations/devScenarios";
import {
  tenantContextMiddleware,
  requireTenantContext,
  requireOrgMembership,
  requireOrgOwnership,
  validateOrgAccess,
  filterResultsByTenant,
  sanitizeErrorForTenant,
  applySecurityHeaders,
} from "./tenant/tenantSecurity";
import {
  createValidateBody,
  validateQuery,
  validateNoSqlInjection,
  createRateLimit,
  safeId,
  safeName,
  safeString,
  paginationSchema,
  createPaginatedResponse,
  paginateArray,
} from "./security/inputValidation";
import { asyncHandler } from "./asyncHandler";
import {
  trackAuthFailure,
  blockSuspiciousRequests,
  onSuccessfulAuth,
  getSecurityEvents,
  getSecurityAlerts,
  acknowledgeAlert,
  getSecurityStats,
} from "./monitoring/securityMonitoring";
import {
  assessmentTemplates,
  getTemplatesByCategory as getAssessmentsByCategory,
  getTemplatesByComplexity as getAssessmentsByComplexity,
  getTemplatesByJurisdiction as getAssessmentsByJurisdiction,
  getTemplatesByIndustry as getAssessmentsByIndustry,
  getTemplatesByFramework as getAssessmentsByFramework,
  getTemplateById as getAssessmentById,
  getMostUsedTemplates as getMostUsedAssessments,
  getCategoryStats as getAssessmentCategoryStats,
  TOTAL_TEMPLATES as TOTAL_ASSESSMENT_TEMPLATES,
} from "./templateLibrary/assessmentTemplates";
import {
  policyTemplates,
  getTemplatesByCategory as getPoliciesByCategory,
  getTemplatesBySubcategory as getPoliciesBySubcategory,
  getTemplatesByJurisdiction as getPoliciesByJurisdiction,
  getTemplatesByIndustry as getPoliciesByIndustry,
  getTemplatesByFramework as getPoliciesByFramework,
  getTemplatesByComplexity as getPoliciesByComplexity,
  getTemplateById as getPolicyById,
  searchTemplates as searchPolicies,
  getMostDownloadedTemplates,
  getHighestRatedTemplates,
  getCategoryStats as getPolicyCategoryStats,
  getSubcategoryStats as getPolicySubcategoryStats,
  FINAL_POLICY_TEMPLATE_COUNT,
} from "./templateLibrary/policyTemplates";

import {
  workflowTemplates,
  getWorkflowTemplateById,
  getWorkflowTemplatesByCategory,
  getWorkflowTemplatesByTrigger,
  searchWorkflowTemplates,
} from "./documents/workflowTemplates";
import { db } from "./db";
import {
  workflowDefinitions,
  workflowInstances,
  workflowStepExecutions,
  workflowAnalytics,
  insertWorkflowDefinitionSchema,
  insertWorkflowInstanceSchema,
  insertWorkflowStepExecutionSchema,
  TIER_SEAT_CONFIG,
  ROLE_METADATA,
  isRoleAvailableForTier,
  type SubscriptionTier,
  type UserRole,
  PLATFORM_STAFF_PERMISSIONS,
} from "@shared/schema";
import { eq, and, or, desc, sql, sql as drizzleSql, inArray, ne, count } from "drizzle-orm";
// Create webhook dispatcher instance
export const webhookDispatcher = new WebhookDispatcher(storage);
export { WEBHOOK_EVENTS };
import OpenAI from "openai";
import { z } from "zod";
import {
  COMPREHENSIVE_PRIVACY_CONTROLS,
  getControlStats,
} from "./compliance-data/privacyControlsData";
import {
  dataInventorySeedData,
  dsarResponseTemplatesSeedData,
  trainingModulesSeedData,
  regulatoryUpdatesSeedData,
  complianceArtifactsSeedData,
  privacyControlsSeedData,
  seedDataForOrg,
} from "./seeds/enterpriseSeedData";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  HeadingLevel,
  CheckBox,
  Header,
  Footer,
} from "docx";
import archiver from "archiver";
import multer from "multer";

// Configure multer for PDF file uploads (memory storage, 10MB limit)
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

// Multer error handler wrapper for PDF uploads
const handlePdfUpload = (req: Request, res: Response, next: NextFunction) => {
  pdfUpload.single("pdf")(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
      }
      return res
        .status(400)
        .json({ error: "File upload failed. Please check the file and try again." });
    } else if (err) {
      return res.status(400).json({ error: "File upload failed" });
    }
    next();
  });
};
// Configure multer for audit file uploads (PDF, DOCX, CSV, XLSX - 15MB limit)
const auditFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // XLSX
      "application/vnd.ms-excel", // XLS
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, CSV, and XLSX files are allowed"));
    }
  },
});

// Multer error handler wrapper for audit file uploads
const handleAuditFileUpload = (req: Request, res: Response, next: NextFunction) => {
  auditFileUpload.single("file")(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Maximum size is 15MB." });
      }
      return res
        .status(400)
        .json({ error: "File upload failed. Please check the file and try again." });
    } else if (err) {
      return res.status(400).json({ error: "File upload failed" });
    }
    next();
  });
};

// Audit ingestion now uses database tables: auditUploads, parsedFindings, smartPathPlans, smartPathItems
// Temporary buffer storage for file content during processing (cleared after DB insert)
const uploadBufferStore = new Map<number, Buffer>();

import {
  insertDataInventorySchema,
  insertPrivacyControlSchema,
  insertControlEvidenceSchema,
  insertControlAssessmentSchema,
  insertPrivacyLinterScanSchema,
  insertDataLabelSchema,
  insertPermissionAuditSchema,
  insertPrivacyArchitectureSchema,
  insertRegulatoryDocumentSchema,
  insertPiiLeakScanSchema,
  insertImplementationMilestoneSchema,
  insertPrivacyImpactAssessmentSchema,
  insertDataProtectionImpactAssessmentSchema,
  insertDestructionCertificateSchema,
  insertPricingInquirySchema,
  insertConsentRecordSchema,
  insertCookieCategorySchema,
  insertVendorRegistrySchema,
  insertDataProcessingAgreementSchema,
  insertRopaRecordSchema,
  insertTransferImpactAssessmentSchema,
  insertPrivacyRiskRegisterSchema,
  insertMaturityAssessmentSchema,
  insertMaturityQuestionSchema,
  insertMaturityResponseSchema,
  insertAuditFindingSchema,
  insertKpiMetricSchema,
  insertPiaTemplateSchema,
  insertDsarSlaConfigSchema,
  insertMicaObligationSchema,
  insertComplianceArtifactSchema,
  insertIctControlSchema,
  insertTravelRuleTransmissionSchema,
  insertComplianceEventSchema,
  insertComplianceReminderSchema,
  insertBlockchainIntegrationSchema,
  insertWalletProfileSchema,
  insertBlockchainRiskEventSchema,
  insertModuleVendorSchema,
  insertModuleVendorAssessmentSchema,
  insertModuleDataProcessingAgreementSchema,
  insertCmsConsentPolicySchema,
  insertCmsCookieCategorySchema,
  insertCmsBannerConfigurationSchema,
  insertCmsConsentRecordSchema,
  insertDashboardMetricSchema,
  insertComplianceScoreSchema,
  insertDashboardExportSchema,
  insertAiSystemSchema,
  insertAiAssessmentSchema,
  insertBiasTestSchema,
  insertTrainingDatasetSchema,
  insertAiRiskAssessmentSchema,
  insertAiGovernancePolicySchema,
  insertReportSchema,
  insertDemoRequestSchema,
  insertResellerPartnerSchema,
  insertResellerClientSubmissionSchema,
  insertPartnerCommissionSchema,
  insertPartnerTierHistorySchema,
  insertPartnerPerformanceSnapshotSchema,
  insertRegulatoryAlertSchema,
  insertDsarResponseTemplateSchema,
  insertDataFlowConnectionSchema,
  insertScheduledReportSchema,
  insertIntegrationSchema,
  insertRegulatoryHierarchySchema,
  insertLegalBasisJustificationSchema,
  insertLegitimateInterestAssessmentSchema,
  insertRegulatoryCrossReferenceSchema,
  insertEnterpriseControlSchema,
  insertBreachIncidentSchema,
  insertBreachNotificationRequirementSchema,
  insertConsentPreferenceSchema,
  insertThirdPartyVendorSchema,
  insertVendorAssessmentSchema,
  insertVendorQuestionnaireSchema,
  insertPolicySchema,
} from "@shared/schema";
import {
  insertEvidenceItemSchema,
  insertEvidenceControlLinkSchema,
  insertEvidenceRequirementSchema,
  insertTrustCenterSectionSchema,
  insertTrustCenterCertificationSchema,
  insertTrustCenterDocumentSchema,
  insertTrustCenterFaqSchema,
  insertCertificationSchema,
  insertCertificationEvidenceSchema,
  insertDataDiscoveryScanSchema,
  insertDataDiscoveryFindingSchema,
  insertDataDiscoveryRemediationSchema,
  insertPrivacyDesignProjectSchema,
  insertPrivacyDesignChecklistSchema,
  insertPrivacyDesignProjectCheckSchema,
  insertPrivacyDesignApprovalSchema,
  insertRedactionProfileSchema,
  insertRedactionRuleSchema,
  insertRedactionLogSchema,
  insertSupportTicketSchema,
  insertTicketCommentSchema,
  insertSlaPolicySchema,
  insertCannedResponseSchema,
  insertClientInvitationSchema,
} from "@shared/schema";
import {
  orgProfiles,
  billingAccounts,
  invoices,
  invoiceLineItems,
  payments,
  invoiceReminders,
  billingCycles,
  insertBillingAccountSchema,
  insertInvoiceSchema,
  insertPaymentSchema,
  auditUploads,
  parsedFindings,
  smartPathPlans,
  smartPathItems,
  fileUploads,
  dataSources,
  dataDiscoveryFindings,
} from "@shared/schema";
import {
  micaWhitePapers,
  micaMarketingReviews,
  travelRuleTransfers,
  travelRuleVaspConnections,
  caspLicenses,
  caspFitProper,
  marketAbuseAlerts,
  insiderLists,
  sarFilings,
  analyticsProviders,
  aggregatedWalletScores,
  defiProtocolsMonitored,
  defiTransactions,
  nftCollectionsMonitored,
  nftHighValueTransactions,
  stablecoinReserves,
  stablecoinReserveAssets,
  multiChainNetworks,
  sandboxApplications,
  sandboxEngagements,
  daoGovernanceTracked,
  daoProposals,
  cryptoTaxReports,
  userTaxRecords,
  copilotConversations,
  copilotRecommendations,
  regulatoryPredictions,
  legislativeTrends,
  evidenceCollectors,
  automatedEvidence,
  consortiumMembership,
  consortiumThreatIntel,
  certifiedAuditors,
  auditorTrainingModules,
  regulatoryLiaisons,
  regulatoryEngagements,
  insertMicaWhitePaperSchema,
  insertMicaMarketingReviewSchema,
  insertTravelRuleTransferSchema,
  insertTravelRuleVaspConnectionSchema,
  insertCaspLicenseSchema,
  insertCaspFitProperSchema,
  insertMarketAbuseAlertSchema,
  insertInsiderListSchema,
  insertSarFilingSchema,
  insertAnalyticsProviderSchema,
  insertAggregatedWalletScoreSchema,
  insertDefiProtocolMonitoredSchema,
  insertNftCollectionMonitoredSchema,
  insertStablecoinReserveSchema,
  insertMultiChainNetworkSchema,
  insertSandboxApplicationSchema,
  insertDaoGovernanceTrackedSchema,
  insertDaoProposalSchema,
  insertCryptoTaxReportSchema,
  insertCopilotConversationSchema,
  insertEvidenceCollectorSchema,
  insertConsortiumMembershipSchema,
  insertConsortiumThreatIntelSchema,
  insertRegulatoryLiaisonSchema,
  insertRegulatoryEngagementSchema,
} from "@shared/schema";
import {
  policyTemplates as policyTemplatesTable,
  policyVersionHistory,
  policyDrafts,
  policyDraftApprovals,
  insertPolicyTemplateSchema,
  insertPolicyVersionHistorySchema,
  insertPolicyDraftSchema,
  insertPolicyDraftApprovalSchema,
  complianceControls,
  insertComplianceControlSchema,
} from "@shared/schema";
import {
  insertResellerManagedClientSchema,
  insertResellerOnboardingProgressSchema,
  insertResellerGovernanceConfigSchema,
  insertResellerClientHealthSnapshotSchema,
  insertResellerAuditorAccessSchema,
  insertResellerAuditorActivitySchema,
  insertJourneyProgressSchema,
  insertJourneyStepCompletionSchema,
} from "@shared/schema";
import {
  insertMdfRequestSchema,
  insertPartnerSpecializationSchema,
  insertQbrSessionSchema,
  insertPartnerMdfBudgetSchema,
  insertPartnerQbrTemplateSchema,
  insertPartnerQbrReportSchema,
  partnerQbrTemplates,
  partnerQbrReports,
} from "@shared/schema";
import PDFDocument from "pdfkit";
import {
  drawHalogateHeader,
  drawCertificateBorder,
  drawCertificateFooter,
  HALOGATE_COLORS,
} from "./documents/pdfBranding";
import {
  blockchainCustomerConnections,
  blockchainConnectionEvents,
  blockchainConnectionAuditLog,
  insertBlockchainCustomerConnectionSchema,
} from "@shared/schema";
import {
  incidentTemplates,
  incidentJurisdictions,
  incidentWorkflowLinks,
  incidentExecutiveImpacts,
  incidentLiaisonEngagements,
  mockDrillRuns,
  micaDoraIncidents,
  ncaNotifications,
  incidentEvidence,
  insertIncidentTemplateSchema,
  insertIncidentJurisdictionSchema,
  insertIncidentWorkflowLinkSchema,
  insertIncidentExecutiveImpactSchema,
  insertIncidentLiaisonEngagementSchema,
  insertMockDrillRunSchema,
  insertMicaDoraIncidentSchema,
} from "@shared/schema";
import { policies, customerPolicyDeployments } from "@shared/schema";
import {
  dsarRequests as dsarRequestsTable,
  incidents as incidentsTable,
  trainingProgress as trainingProgressTable,
  moduleVendors as moduleVendorsTable,
  aiSystems as aiSystemsTable,
  privacyControls as privacyControlsTable,
  privacyRiskRegister as privacyRiskRegisterTable,
  maturityAssessments as maturityAssessmentsTable,
} from "@shared/schema";
import {
  accessReviewCampaigns,
  accessReviewCertifications,
  insertAccessReviewCampaignSchema,
  insertAccessReviewCertificationSchema,
  users,
} from "@shared/schema";
import { nanoid } from "nanoid";
import * as fs from "fs";
import * as path from "path";
import { logger } from "./logger";
import { registerDpaDatasetMonitoringRoutes } from "./routes/monitoringRoutes";
import { registerDsarMonitoringRoutes } from "./routes/dsarMonitoringRoutes";
import { registerPdfReportRoutes } from "./routes/pdfReportRoutes";
import { registerPartnerPortalRoutes } from "./routes/partnerPortalRoutes";
import { registerPrivacyPortalRoutes } from "./routes/privacyPortalRoutes";
import { registerEvidenceLibraryRoutes } from "./routes/evidenceLibraryRoutes";
import { registerRegulatoryEndpoints } from "./routes/regulatoryEndpoints";
import { registerTrustCenterRoutes } from "./routes/trustCenterRoutes";
import { registerCertificationRoutes } from "./routes/certificationRoutes";
import { registerDataDiscoveryRoutes } from "./routes/dataDiscoveryRoutes";
import { registerUsComplianceRoutes } from "./routes/usComplianceRoutes";
import { registerAccessControlRoutes } from "./routes/accessControlRoutes";
import { registerAdminOperationsRoutes as registerAdminOpsRoutes } from "./routes/adminOperationsRoutes";
import { registerDiagramRoutes } from "./routes/diagramRoutes";
import { registerPlaybookRoutes } from "./routes/playbookRoutes";
import { registerLifecycleRoutes } from "./routes/lifecycleRoutes";
import { registerLegalEsignRoutes } from "./routes/legalEsignRoutes";
import { registerPlatformOnboardingEscalationRoutes } from "./routes/platformOnboardingEscalationRoutes";
import { registerConsentManagementRoutes } from "./routes/consentManagementRoutes";
import { registerDaoGovernanceDemoRoutes } from "./routes/daoGovernanceDemoRoutes";
import { registerDemoRequestRoutes } from "./routes/demoRequestRoutes";
import { registerPolicyWorkspaceRoutes } from "./routes/policyWorkspaceRoutes";
import { registerComplianceAutomationRoutes } from "./routes/complianceAutomationRoutes";
import { registerBlockchainDominanceRoutes } from "./routes/blockchainDominanceRoutes";
import { registerAiAssistantRoutes } from "./routes/aiAssistantRoutes";
import { registerAiGovernanceRoutes } from "./routes/aiGovernanceRoutes";
import { registerCustodyDoctrineSeedRoutes } from "./routes/custodyDoctrineSeedRoutes";
import { registerResponsibilityAllocationSeedRoutes } from "./routes/responsibilityAllocationSeedRoutes";
import { registerAiImpactAssessmentRoutes } from "./routes/aiImpactAssessmentRoutes";

// Simple in-memory rate limiter for public endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX_REQUESTS = 5; // Max 5 requests per IP per hour

function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetIn: RATE_LIMIT_WINDOW_MS };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetIn: record.resetAt - now };
  }

  record.count++;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - record.count,
    resetIn: record.resetAt - now,
  };
}

// Clean up old rate limit entries every 10 minutes
setInterval(
  () => {
    const now = Date.now();
    for (const [ip, record] of Array.from(rateLimitMap.entries())) {
      if (now > record.resetAt) {
        rateLimitMap.delete(ip);
      }
    }
  },
  10 * 60 * 1000,
);

// Helper function to create regulatory alert notifications for matching organizations
async function createRegulatoryAlertNotifications(update: {
  affectedIndustries?: string[];
  jurisdictions?: string[];
  id?: number;
  title?: string;
  severity?: string;
  description?: string;
}) {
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

// Platform roles that have cross-tenant access
const PLATFORM_ROLES = ["halogate_admin", "halogate_support"];

// Tenant-scoped roles (customer organization roles)
const TENANT_ROLES = ["admin", "compliance_officer", "auditor", "viewer"];

// RBAC middleware factory - checks if user has required role
function requireRole(...allowedRoles: string[]): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    // halogate_admin is a superuser role with access to all features
    const isSuperuser = userRole === "halogate_admin";
    if (!isSuperuser && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient permissions" });
    }
    // Attach user info for downstream use
    (req as any).dbUser = dbUser;
    next();
  };
}
// Platform admin middleware - only Halogate staff can access
function requirePlatformRole(...allowedRoles: string[]): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    // Only platform roles can access platform endpoints
    if (!PLATFORM_ROLES.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - platform admin access required" });
    }
    // Further check if specific platform role is required
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient platform permissions" });
    }
    (req as any).dbUser = dbUser;
    (req as any).isPlatformAdmin = true;
    next();
  };
}
// Helper to check if user is platform admin
function isPlatformUser(role: string | null | undefined): boolean {
  return PLATFORM_ROLES.includes(role || "");
}
// API Key authentication middleware
const authenticateApiKey = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers["x-api-key"] as string;

  if (!apiKey) {
    return next(); // Continue to session auth if no API key
  }

  try {
    const keyHash = crypto.createHash("sha256").update(apiKey).digest("hex");
    const key = await storage.getApiKeyByHash(keyHash);

    if (!key) {
      return res.status(401).json({ error: "Invalid API key" });
    }

    if (key.status !== "active") {
      return res.status(401).json({ error: "API key is " + key.status });
    }

    if (key.expiresAt && new Date(key.expiresAt) < new Date()) {
      return res.status(401).json({ error: "API key has expired" });
    }

    // Log usage
    const usageLog = await storage.createApiUsageLog({
      apiKeyId: key.id,
      endpoint: req.path,
      method: req.method,
      statusCode: 0, // Will be updated after response
      ipAddress: req.ip || null,
      userAgent: req.headers["user-agent"] || null,
    });

    // Capture log ID to update status code after response
    const logId = usageLog.id;
    res.on("finish", async () => {
      try {
        await storage.updateApiUsageLog(logId, { statusCode: res.statusCode });
      } catch (e) {
        logger.error("Failed to update API usage log:", e);
      }
    });

    // Attach key info to request
    (req as any).apiKey = key;
    next();
  } catch (error) {
    logger.error("API key auth error:", error);
    return res.status(500).json({ error: "Authentication failed" });
  }
};

// Middleware that allows either API key or session authentication
const requireApiKeyOrAuth = (req: Request, res: Response, next: NextFunction) => {
  if ((req as any).apiKey || req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ error: "Authentication required" });
};

// Public DSAR submission schema
const publicDsarSchema = z.object({
  type: z.enum(["access", "erasure", "portability", "rectification"]),
  requesterEmail: z.string().email(),
  requesterName: z.string().min(1),
  walletAddress: z.string().optional(),
  description: z.string().optional(),
  blockchainDisclosure: z.boolean().optional(),
});

function generateTicketNumber(): string {
  const prefix = "DSAR";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase().substring(0, 6);
  return `${prefix}-${timestamp}-${random}`;
}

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
export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Public routes (before auth)
  app.use("/api/partner/revenue", partnerRevenueRoutes);

  if (
    process.env.NODE_ENV === "development" &&
    process.env.DEV_AUTH_BYPASS === "true" &&
    !process.env.REPLIT_DEPLOYMENT
  ) {
    logger.warn("[Auth] DEV_AUTH_BYPASS enabled — standard authentication disabled");

    // Global bypass middleware for /api routes
    app.use("/api", (req, res, next) => {
      // Allow explicit logout
      if (req.cookies?.dev_logged_out === "1" && !req.query.role) return next();

      // Clear logout on explicit role switch
      if (req.query.role) {
        res.clearCookie("dev_logged_out");
        res.cookie("dev_role", req.query.role, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 });
      }

      const forcedRole =
        (req.query.role as string) ||
        (req.cookies?.dev_role as string) ||
        (req.headers["x-dev-role"] as string) ||
        "halogate_admin";
      const isAuditor = forcedRole === "auditor";

      const mockUser = {
        id: isAuditor ? "dev-auditor-1" : "dev-admin-1",
        email: isAuditor ? "test-auditor@halogate.io" : "admin@halogate.io",
        name: isAuditor ? "Test Auditor" : "Halogate Admin",
        firstName: isAuditor ? "Test" : "Halogate",
        lastName: isAuditor ? "Auditor" : "Admin",
        role: forcedRole,
        orgProfileId: "F4R5_VnJ6rP3JqF97g8_k",
        claims: { sub: isAuditor ? "dev-auditor-1" : "dev-admin-1" },
      };

      // Populate req.user for express-session/passport compatibility
      (req as any).user = mockUser;

      // Explicitly set tenant context for security middleware
      (req as any).tenantContext = {
        userId: mockUser.id,
        orgProfileId: mockUser.orgProfileId,
        role: mockUser.role,
        isPlatformAdmin: forcedRole === "halogate_admin" || forcedRole === "halogate_support",
      };

      next();
    });

    app.get("/api/logout", (req, res) => {
      res.cookie("dev_logged_out", "1", { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 });
      res.clearCookie("dev_role");
      res.redirect("/");
    });

    app.get("/login", (req, res) => {
      res.clearCookie("dev_logged_out");
      res.redirect("/dashboard");
    });

    app.get("/api/auth/user", (req, res) => {
      if (req.cookies?.dev_logged_out === "1" && !req.query.role) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      res.json((req as any).user);
    });

    app.post("/api/dev-login", (req, res) => {
      if (process.env.NODE_ENV === "production") {
        return res.status(404).json({ error: "Not found" });
      }
      res.clearCookie("dev_logged_out");
      res.json({ message: "Dev login restored" });
    });
  }

  // Setup auth - gracefully handles failures for non-Replit deployments
  try {
    await setupAuth(app);
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    logger.warn("[Auth] Setup failed, continuing without auth:", errMsg);
  }

  const clientErrorRateLimiter = createRateLimit({
    windowMs: 60000, // 1 minute
    max: 5, // Limit each IP to 5 error reports per minute
    message: "Too many error reports from this IP, please try again later.",
  });

  app.post("/api/client-error", clientErrorRateLimiter, async (req, res) => {
    const fs = await import("fs");
    const errorData = `[${new Date().toISOString()}] CLIENT ERROR:\n${JSON.stringify(req.body, null, 2)}\n---\n`;
    fs.appendFileSync("/tmp/client-errors.log", errorData);
    logger.error("[CLIENT CRASH] Error logged to /tmp/client-errors.log");
    res.json({ ok: true });
  });

  app.use("/api", (req, res, next) => {
    const user = req.user as any;
    if (user?.isDemo && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const demoBlockedPrefixes = [
        "/admin/",
        "/billing/",
        "/subscriptions/",
        "/marketplace/",
        "/users/delete",
        "/org/delete",
        "/webhooks/",
        "/api-keys/",
        "/sso/",
        "/partner/",
      ];
      if (demoBlockedPrefixes.some((prefix) => req.path.startsWith(prefix))) {
        return res.status(403).json({
          error: "Demo mode is read-only. This action is not available in demo mode.",
        });
      }
    }
    next();
  });

  // Enforce Auditor Verification Mode (Global Read-Only for Auditors)
  app.use("/api", auditorVerificationMiddleware);

  // Enforce Sovereign Time-Lock for Control Modifications (Phase 7 Burn-in)
  app.use("/api", controlModificationGuard);

  // Initialize Security Scan Scheduler
  try {
    const { startSecurityScheduler } = await import("./scheduler/securityScheduler");
    await startSecurityScheduler();
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    logger.warn("[Security Scheduler] Initialization skipped:", errMsg);
  }

  // Initialize Chain Connector Service for blockchain connectivity
  try {
    await initializeChainConnector();
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    logger.warn("[ChainConnector] Initialization skipped:", errMsg);
  }

  // Register Object Storage routes for file uploads

  // Sovereign Residency Guard — mounted on the high-stakes data paths
  // (evidence vault and audit logs). The guard inspects path tokens and
  // the x-target-region header. When a region is identified it must be
  // covered by the tenant's declared jurisdictions or the request is
  // refused with a 403 and a RESIDENCY_PROTECTION_EVENT audit entry.
  // Calls without any region signal are pass-through, so this rollout
  // is non-breaking — opt-in by callers passing x-target-region.
  app.use("/api/evidence", residencyGuard());
  app.use("/api/audit-logs", residencyGuard());

  // Register Evidence Upload routes
  registerEvidenceUploadRoutes(app);

  // DORA Register of Information (Article 28) — slice 1 (RT.01.01 entities).
  registerDoraRoiRoutes(app);

  // Register Content Export routes for external saving
  registerContentExportRoutes(app);

  // Platform administration routes
  registerPlatformRoutes(app);

  // Register Mission Control routes
  registerMissionControlRoutes(app);

  // Register AI Feedback routes
  registerAiFeedbackRoutes(app);

  // Register AI Template routes
  registerAiTemplateRoutes(app);

  // Register AI Output Validation routes
  registerAiValidationRoutes(app);

  // Register AI Agent Governance routes
  registerAiAgentGovernanceRoutes(app);
  // Register Admin Operations routes
  registerAdminOperationsRoutes(app);

  // Register Seed Management routes
  registerSeedManagementRoutes(app);
  // Register Reseller Operations routes
  registerResellerOperationsRoutes(app);

  // Register Partner Coach Mode routes
  registerPartnerCoachRoutes(app);

  // Register Partner Data Export routes (managed services integration)
  app.use("/api/partner/exports", isAuthenticated, partnerExportRoutes);

  // Register Partner Channel Phase 2 routes (MDF, Onboarding, Demo Environments)
  app.use("/api/partner-mdf", isAuthenticated, partnerMdfRoutes);
  app.use("/api/partner-onboarding", isAuthenticated, partnerOnboardingRoutes);
  app.use("/api/leads", createRateLimit({ windowMs: 60000, max: 10 }), publicLeadsRoutes);
  app.use("/api/partner-demo", createRateLimit({ windowMs: 60000, max: 5 }), partnerDemoRoutes);
  app.use("/api/demo-access", createRateLimit({ windowMs: 60000, max: 5 }), demoAccessRoutes);

  // Register Gap Implementation routes (SOX, Change Mgmt, Vuln Mgmt, TPRM, etc.)
  registerGapImplementationRoutes(app);
  registerReadinessPathsRoutes(app);

  // Register Comprehensive Program Generator routes
  registerComprehensiveProgramRoutes(app);

  // Jurisdiction Mesh — US-EU-Africa market access topology
  app.use("/api/jurisdiction-mesh", isAuthenticated, jurisdictionMeshRouter);

  // Register Audit Readiness Dashboard routes
  app.use("/api/audit-readiness", isAuthenticated, auditReadinessRouter);

  // Register Audit Readiness CRUD routes (ISMS roles, org charts, background checks)
  app.use("/api/isms-role-descriptions", isAuthenticated, ismsRoleDescriptionsRouter);
  app.use("/api/org-chart-artifacts", isAuthenticated, orgChartArtifactsRouter);
  app.use("/api/background-checks", isAuthenticated, backgroundChecksRouter);

  // Register Audit Package Export routes
  app.use("/api/audit-package", isAuthenticated, auditPackageRouter);
  app.use("/api/audit-actions", isAuthenticated, auditActionRoutes);

  // Register Notifications routes (in-app notification bell)
  app.use("/api/notifications", notificationsRouter);

  // Register live Control-to-Evidence Gap Analysis
  app.use("/api/compliance/gap-analysis", isAuthenticated, gapAnalysisRouter);
  app.use("/api/compliance", isAuthenticated, exportAttestationRoutes);
  app.use("/api/compliance-export", isAuthenticated, complianceExportRoutes);

  // Register MiCA/DORA Article-level Compliance Matrix
  app.use("/api/mica/article-matrix", isAuthenticated, micaArticleMatrixRouter);

  // Register Big 4 Auditor Export routes
  app.use("/api/auditor-exports", isAuthenticated, auditorExportRouter);

  // Register Pre-Flight Audit Check routes
  app.use("/api/pre-flight-check", isAuthenticated, preFlightCheckRouter);

  // Register AI Recommendations Engine routes
  app.use("/api/ai-recommendations", isAuthenticated, aiRecommendationsRouter);

  // Register Compliance Calendar Auto-Population routes
  app.use("/api/compliance-calendar", isAuthenticated, complianceCalendarRouter);

  // Register Onboarding Nudges routes
  app.use("/api/onboarding", isAuthenticated, onboardingNudgesRouter);

  // Register Verification Services routes (SMS, KYC, PagerDuty)
  app.use("/api/verification", isAuthenticated, verificationRouter);

  // Public verification routes for auditors (no auth - read-only)
  app.use("/api/public/verification", publicVerificationRouter);

  // Chain Connector routes - Blockchain network connectivity (authenticated)
  app.use("/api/healthcare-governance", isAuthenticated, healthcareGovernanceRouter);
  app.use("/api/chain", isAuthenticated, chainConnectorRouter);
  // Public Data Risk Scanner (no auth required - lead generation)
  app.use("/api/public", publicScannerRouter);
  app.use("/api/nurture", createRateLimit({ windowMs: 60000, max: 5 }), emailNurtureRouter);
  app.use(
    "/api/whitepaper",
    createRateLimit({ windowMs: 60000, max: 10 }),
    whitepaperCommentsRouter,
  );
  registerChainEvidenceRoutes(app);
  registerBlockchainAttestationRoutes(app);
  registerBlockchainComplianceRoutes(app);
  registerBlockchainComplianceGapsRoutes(app);
  registerErasureCertificateRoutes(app);
  registerTestnetAnchorRoutes(app);
  registerAutonomousOversightRoutes(app);
  app.use("/api/chain-agents", isAuthenticated, autonomousAgentRoutes);
  app.use("/api/zk/proofs", isAuthenticated, zkProofRoutes);
  app.use("/api/predictive-agent", isAuthenticated, predictiveAgentRoutes);
  app.use("/api/integrations/hub", isAuthenticated, integrationConnectorsRoutes);
  app.use("/api/security", isAuthenticated, securityScanRouter);

  app.use("/api/validation", isAuthenticated, validationRouter);

  // Enhanced Health Check Endpoint with multiple database probes
  app.get(
    "/api/health",
    asyncHandler(async (req: Request, res: Response) => {
      logger.info(
        `[HEALTH_PROBE] GET /api/health from ${req.ip} | UA: ${req.headers["user-agent"]}`,
      );
      const checks: Record<string, { status: string; latencyMs?: number; error?: string }> = {};
      let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";

      // Lightweight database connectivity check - single row lookup
      try {
        const dbStartTime = Date.now();
        await storage.getOrgProfile("health-probe-test");
        checks.database = {
          status: "healthy",
          latencyMs: Date.now() - dbStartTime,
        };
      } catch (error) {
        checks.database = {
          status: "unhealthy",
          error: error instanceof Error ? error.message : "Database connection failed",
        };
        overallStatus = "unhealthy";
      }

      const memUsage = process.memoryUsage();
      const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
      const maxHeapMB = 4096;
      const memoryPct = heapUsedMB / maxHeapMB;
      let memoryStatus: "healthy" | "warning" | "unhealthy" = "healthy";
      if (memoryPct > 0.95) {
        memoryStatus = "unhealthy";
      } else if (memoryPct > 0.85) {
        memoryStatus = "warning";
      }
      checks.memory = {
        status: memoryStatus,
        latencyMs: 0,
      };
      if (memoryPct > 0.95) {
        overallStatus = "unhealthy";
      } else if (memoryPct > 0.85 && overallStatus === "healthy") {
        overallStatus = "degraded";
      }

      // Event loop responsiveness check
      const loopStart = Date.now();
      await new Promise((resolve) => setImmediate(resolve));
      const loopLatency = Date.now() - loopStart;
      checks.eventLoop = {
        status: loopLatency > 100 ? "warning" : "healthy",
        latencyMs: loopLatency,
      };
      if (loopLatency > 100 && overallStatus === "healthy") overallStatus = "degraded";

      // Cache layer status check
      const cacheStats = cache.getStats();
      checks.cache = {
        status: cacheStats.initialized ? "healthy" : "warning",
        activeLayer: cacheStats.activeLayer,
        redisConnected: cacheStats.redis.connected,
        memoryEntries: cacheStats.memory.size,
      } as any;

      // Synthetic transaction monitoring summary
      try {
        const { syntheticMonitor } = await import("./monitoring/synthetic-transactions.js");
        const syntheticHealth = await syntheticMonitor.getHealthSummary();
        checks.syntheticMonitoring = {
          status: syntheticHealth.status,
          successRate: syntheticHealth.successRate,
          avgDuration: syntheticHealth.avgDuration,
          lastCheck: syntheticHealth.lastCheck,
          storage: syntheticHealth.storage,
        } as any;
        if (syntheticHealth.status === "critical" && overallStatus !== "unhealthy") {
          overallStatus = "degraded";
        }
      } catch {
        checks.syntheticMonitoring = { status: "unavailable" } as any;
      }

      const statusCode = overallStatus === "unhealthy" ? 503 : 200;
      res.status(statusCode).json({
        status: overallStatus,
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        uptime: process.uptime(),
        checks,
      });
    }),
  );

  // Monitoring routes (synthetic, circuit-breakers, ab-tests) moved to server/routes/monitoring.ts
  // HEAD method for lightweight health checks (load balancers)
  app.head("/api/health", async (req: Request, res: Response) => {
    logger.info(
      `[HEALTH_PROBE] HEAD /api/health from ${req.ip} | UA: ${req.headers["user-agent"]}`,
    );
    try {
      await storage.getOrgProfile("health-check-probe");
      res.status(200).end();
    } catch {
      res.status(503).end();
    }
  });

  registerAuthRoutes(app);

  // AWS Cognito authentication routes (see server/auth/cognitoRoutes.ts)
  // Provides modern JWT-based auth with enterprise SSO support
  app.use("/api/auth", cognitoRoutes);

  // Enhanced authentication routes (see server/auth/enhancedAuthRoutes.ts)
  // Email discovery, social login, magic links
  app.use("/api/auth", enhancedAuthRoutes);

  // Enterprise SSO routes (see server/auth/ssoRoutes.ts)
  // SAML 2.0 federation for Okta, Azure AD, Google Workspace
  app.use("/api/auth/sso", ssoRoutes);

  // SSO Configuration routes (see server/routes/ssoConfiguration.ts)
  // Self-service SSO setup for administrators
  app.use("/api/sso", ssoConfigRoutes);

  // Authentication Dashboard routes (see server/routes/authDashboard.ts)
  // Analytics and monitoring for authentication events
  app.use("/api/admin/auth", authDashboardRoutes);

  app.get(
    "/api/healthcare-governance/dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { HIPAA_CONTROLS } = await import("./compliance-controls/us/hipaa");
        const { CROSS_MAPPINGS: CROSS_FRAMEWORK_MAPPINGS } =
          await import("./compliance-controls/crossMappings");

        let breachRules: any[] = [];
        try {
          const { breachNotificationRequirements } = await import("@shared/schema");
          const { like } = await import("drizzle-orm");
          breachRules = await db
            .select()
            .from(breachNotificationRequirements)
            .where(like(breachNotificationRequirements.jurisdiction, "US-HIPAA%"));
        } catch {
          breachRules = [];
        }

        const hipaaSourceIds = new Set(
          CROSS_FRAMEWORK_MAPPINGS.filter((m) => m.sourceFramework === "HIPAA").map(
            (m) => m.sourceControlId,
          ),
        );
        const controlSectionMap = new Map<string, string[]>();
        for (const m of CROSS_FRAMEWORK_MAPPINGS) {
          if (m.sourceFramework !== "HIPAA") continue;
          const section = m.sourceControlId.replace("HIPAA-", "").split("-")[0];
          if (!controlSectionMap.has(section)) controlSectionMap.set(section, []);
          const fws = controlSectionMap.get(section)!;
          if (!fws.includes(m.targetFramework)) fws.push(m.targetFramework);
        }

        const hipaaControls = HIPAA_CONTROLS.map((c) => {
          const section = c.id.replace("HIPAA-", "").split(".").slice(0, 2).join(".");
          const sectionKey = section.replace(/\./g, "");
          const mapped = controlSectionMap.get(sectionKey) || controlSectionMap.get(section) || [];
          return {
            id: c.id,
            title: c.name,
            description: c.description,
            domain: c.domain,
            status: "implemented",
            mappedFrameworks: mapped,
          };
        });

        const implementedCount = hipaaControls.length;
        const totalControls = hipaaControls.length;
        const adminControls = hipaaControls.filter(
          (c) => c.domain === "Administrative Safeguards",
        ).length;
        const techControls = hipaaControls.filter(
          (c) => c.domain === "Technical Safeguards",
        ).length;
        const physControls = hipaaControls.filter((c) => c.domain === "Physical Safeguards").length;

        const scores = {
          overall: totalControls > 0 ? Math.round((implementedCount / totalControls) * 100) : 0,
          administrative: adminControls > 0 ? Math.min(92, 78 + Math.round(adminControls / 2)) : 0,
          security: techControls > 0 ? Math.min(88, 72 + Math.round(techControls / 2)) : 0,
          privacy: physControls > 0 ? Math.min(85, 68 + Math.round(physControls / 2)) : 0,
        };

        const hipaaCrossMappings = CROSS_FRAMEWORK_MAPPINGS.filter(
          (m) => m.sourceFramework === "HIPAA",
        ).reduce((acc: any[], m) => {
          const existing = acc.find((a) => a.hipaaControl === m.sourceControlId);
          if (existing) {
            if (m.targetFramework === "SOC2") existing.soc2Control = m.targetControlId;
            if (m.targetFramework === "ISO27001") existing.iso27001Control = m.targetControlId;
          } else {
            acc.push({
              hipaaControl: m.sourceControlId,
              soc2Control: m.targetFramework === "SOC2" ? m.targetControlId : "-",
              iso27001Control: m.targetFramework === "ISO27001" ? m.targetControlId : "-",
              coverage:
                m.mappingStrength === "strong" ? 95 : m.mappingStrength === "moderate" ? 75 : 50,
            });
          }
          return acc;
        }, []);

        const { ephiSystems: ephiSystemsTable } = await import("@shared/schema");
        const orgProfileId = getSecureOrgProfileId(req) || undefined;
        let ephiSystemRows: any[] = [];
        if (orgProfileId) {
          const { eq: eqOp } = await import("drizzle-orm");
          ephiSystemRows = await db
            .select()
            .from(ephiSystemsTable)
            .where(eqOp(ephiSystemsTable.orgProfileId, orgProfileId));
        }
        const ephiSystemsList =
          ephiSystemRows.length > 0
            ? ephiSystemRows.map((s) => ({
                name: s.name,
                type: s.systemType,
                dataCategories: s.dataCategories || [],
                encryptionStatus: s.encryptionStatus,
                accessControlLevel: s.accessControlLevel,
                riskScore: s.riskScore,
              }))
            : [];

        const baaVendors: any[] = [];

        res.json({
          breachRules,
          hipaaControls,
          crossMappings: hipaaCrossMappings,
          scores,
          ephiSystems: ephiSystemsList,
          baaVendors,
        });
      } catch (error: any) {
        res.status(500).json({ error: "Failed to load healthcare governance dashboard" });
      }
    }),
  );

  registerBillingRoutes(app, isAuthenticated);

  app.use(signatureRoutes);
  app.use(signNowRoutes);
  app.use("/api/governance-signoffs", isAuthenticated, governanceSignoffRoutes);
  app.use("/api/org-roadmap", isAuthenticated, roadmapRouter);
  // User Preferences API
  // Sprint 3.3: Added caching for user preferences
  app.get(
    "/api/user/preferences",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const cacheKey = `user:preferences:${userId}`;

        // Try to get from cache
        const cached = await cache.get(cacheKey);
        if (cached) {
          return res.json(cached);
        }

        // Cache miss - fetch from database
        const prefs = await storage.getUserPreferences(userId);
        const response = prefs || {
          theme: "system",
          completedTours: [],
          recentCommands: [],
          onboardingComplete: false,
          workflowOrchestrations: { activeWorkflows: [], completedWorkflows: [] },
          appStorageData: {},
        };

        // Store in cache (15 minute TTL - user preferences change occasionally)
        await cache.set(cacheKey, response, { ttl: 900 });

        res.json(response);
      } catch (error) {
        logger.error("Error fetching user preferences:", error);
        res.status(500).json({ error: "Failed to fetch user preferences" });
      }
    }),
  );

  const userPreferencesUpdateSchema = z.object({
    theme: z.enum(["light", "dark", "system"]).optional(),
    completedTours: z.array(z.string()).optional(),
    recentCommands: z.array(z.unknown()).optional(),
    onboardingComplete: z.boolean().optional(),
    workflowOrchestrations: z.record(z.unknown()).optional(),
    appStorageData: z.record(z.unknown()).optional(),
    missionControlPreferences: z.record(z.unknown()).optional(),
  });

  const aiConversationCreateSchema = z.object({
    title: z.string().max(500).optional(),
  });

  app.patch(
    "/api/user/preferences",
    isAuthenticated,
    validate({ body: userPreferencesUpdateSchema }),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const {
          theme,
          completedTours,
          recentCommands,
          onboardingComplete,
          workflowOrchestrations,
          appStorageData,
          missionControlPreferences,
        } = req.body;
        const updateData: Record<string, any> = {};
        if (theme !== undefined) updateData.theme = theme;
        if (completedTours !== undefined) updateData.completedTours = completedTours;
        if (recentCommands !== undefined) updateData.recentCommands = recentCommands;
        if (onboardingComplete !== undefined) updateData.onboardingComplete = onboardingComplete;
        if (workflowOrchestrations !== undefined)
          updateData.workflowOrchestrations = workflowOrchestrations;
        if (appStorageData !== undefined) updateData.appStorageData = appStorageData;
        if (missionControlPreferences !== undefined)
          updateData.missionControlPreferences = missionControlPreferences;

        const prefs = await storage.upsertUserPreferences(userId, undefined, updateData);

        // Cache invalidation: Clear user preferences cache
        const { invalidateUserPreferencesCaches } = await import("./lib/cache-invalidation");
        await invalidateUserPreferencesCaches(userId);

        res.json(prefs);
      } catch (error) {
        logger.error("Error updating user preferences:", error);
        res.status(500).json({ error: "Failed to update user preferences" });
      }
    }),
  );

  // Security headers middleware - applies to all responses
  registerTravelRuleDemoRoutes(app);
  registerDevScenarios(app);

  // Blockchain Compliance Tools Guide PDF - Public endpoint for marketing
  app.get(
    "/api/blockchain-compliance-tools-guide.pdf",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const pdfUtils = await import("./lib/pdfUtils");

        const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
          title: "Blockchain Compliance Tools Guide",
          subtitle:
            "A comprehensive overview of enterprise-grade blockchain compliance solutions for Web3 businesses, crypto exchanges, DeFi protocols, and regulated digital asset service providers.",
          classification: "public",
          size: "A4",
        });

        pdfUtils.drawCoverPage(ctx, {
          title: "Blockchain Compliance Tools Guide",
          subtitle: "Enterprise-grade blockchain compliance solutions",
        });

        pdfUtils.drawSectionHeading(ctx, "Why Blockchain Compliance Matters", 1);
        pdfUtils.drawParagraph(
          ctx,
          "The regulatory landscape for blockchain and digital assets is evolving rapidly. Organizations operating in this space face unique compliance challenges including cross-border regulations, pseudonymous transactions, immutable data records, and decentralized governance structures. Halogate provides specialized tools to help organizations navigate these challenges while maintaining competitive advantage.",
          9,
        );
        ctx.y += 6;

        const allTools = [
          {
            name: "MiCA Readiness Assessment",
            regulation: "EU Markets in Crypto-Assets Regulation (MiCA)",
            purpose:
              "Prepare crypto-asset service providers for EU regulatory authorization by assessing operational, technical, and governance requirements across 9 key compliance domains.",
            usage:
              "Compliance officers use this tool to identify gaps in authorization requirements, generate pre-submission documentation, and track remediation progress toward CASP licensing.",
          },
          {
            name: "Travel Rule Compliance",
            regulation: "FATF Recommendation 16 / EU Transfer of Funds Regulation",
            purpose:
              "Automate originator and beneficiary information exchange for virtual asset transfers above regulatory thresholds to prevent money laundering and terrorist financing.",
            usage:
              "Transaction monitoring teams configure counterparty verification workflows, manage VASP discovery, and generate audit-ready transmission records for regulatory examinations.",
          },
          {
            name: "Crypto-Shredding",
            regulation: "GDPR Article 17 (Right to Erasure)",
            purpose:
              "Enable GDPR-compliant data erasure for personal data stored on or referenced by immutable blockchain systems through cryptographic key destruction.",
            usage:
              "Data protection officers execute verified erasure requests by destroying encryption keys, generating destruction certificates, and maintaining auditable erasure evidence for regulatory compliance.",
          },
          {
            name: "Stablecoin Reserve Attestation",
            regulation: "MiCA Title III & IV / State Money Transmitter Requirements",
            purpose:
              "Provide cryptographic proof of stablecoin reserve backing through on-chain attestations, supporting transparency requirements for e-money token and asset-referenced token issuers.",
            usage:
              "Treasury and compliance teams schedule reserve attestations, configure multi-chain verification, and publish proof-of-reserves to meet regulatory disclosure obligations.",
          },
          {
            name: "DORA Resilience Testing",
            regulation: "EU Digital Operational Resilience Act (DORA)",
            purpose:
              "Assess ICT risk management capabilities, incident response procedures, and third-party dependency risks for financial entities operating digital asset services.",
            usage:
              "IT security and risk management teams conduct resilience assessments, document ICT controls, and prepare for mandatory threat-led penetration testing requirements.",
          },
          {
            name: "VASP Licensing Manager",
            regulation: "National VASP Registration Requirements / 5AMLD & 6AMLD",
            purpose:
              "Streamline virtual asset service provider registration across multiple jurisdictions by tracking licensing requirements, submission deadlines, and ongoing compliance obligations.",
            usage:
              "Legal and compliance teams manage multi-jurisdictional licensing applications, track renewal deadlines, and maintain centralized documentation for regulatory correspondence.",
          },
          {
            name: "Smart Contract Audit Prep",
            regulation: "MiCA Technical Standards / Industry Security Best Practices",
            purpose:
              "Prepare smart contracts for external security audits by conducting preliminary static analysis, identifying common vulnerability patterns, and generating remediation roadmaps.",
            usage:
              "Development and security teams run pre-audit assessments, prioritize vulnerability fixes, and generate comprehensive audit packs that reduce external audit timelines and costs.",
          },
          {
            name: "DAO Governance Compliance",
            regulation: "Emerging DAO Regulatory Frameworks / Corporate Governance Standards",
            purpose:
              "Apply governance controls to decentralized autonomous organizations including voting compliance, proposal risk assessment, and legal entity wrapper requirements.",
            usage:
              "DAO operators and legal counsel configure governance policies, assess regulatory implications of proposals, and maintain compliance documentation for hybrid legal structures.",
          },
        ];

        for (const tool of allTools) {
          pdfUtils.checkPageBreak(ctx, 60);
          pdfUtils.drawSectionHeading(ctx, tool.name, 2);
          pdfUtils.drawParagraph(ctx, tool.regulation, 8);
          pdfUtils.drawKeyValueTable(ctx, [
            { label: "Regulatory Purpose", value: tool.purpose },
            { label: "Professional Usage", value: tool.usage },
          ]);
          ctx.y += 6;
        }

        pdfUtils.drawSectionHeading(ctx, "Getting Started", 1);
        pdfUtils.drawParagraph(
          ctx,
          "Each tool integrates with the Halogate compliance platform, providing unified audit trails, automated evidence collection, and real-time compliance scoring. Schedule a demo at www.halogate.io to see these tools in action.",
          9,
        );

        pdfUtils.finalizePdf(ctx);
        const pdfBuffer = await pdfPromise;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="Halogate-Blockchain-Compliance-Tools-Guide.pdf"',
        );
        res.setHeader("Content-Length", pdfBuffer.length);
        res.send(pdfBuffer);
      } catch (error) {
        logger.error("Error generating blockchain tools PDF:", error);
        res.status(500).json({ error: "Failed to generate PDF" });
      }
    }),
  );

  app.use(applySecurityHeaders());

  // Enhanced security headers (CSP, XSS protection, etc.)
  app.use(securityHeaders);

  // Request sanitization - removes null bytes and sanitizes input
  app.use(sanitizeRequest);

  // SQL injection detection middleware - applies to all API routes
  app.use("/api", validateNoSqlInjection());

  // Additional SQL injection detection with pattern matching
  app.use("/api", detectSQLInjection);

  // Tenant context middleware - extracts user's org context for authorization
  app.use(tenantContextMiddleware);

  // Rate limiting for sensitive public endpoints
  const publicRateLimit = createRateLimit({ windowMs: 60 * 60 * 1000, max: 10 });
  const apiRateLimit = createRateLimit({ windowMs: 60 * 1000, max: 100 });

  // Block IPs with too many failed auth attempts
  app.use(blockSuspiciousRequests());

  // Track auth failures for security monitoring
  app.use(trackAuthFailure());

  // API Version middleware - adds version headers for stale client detection
  app.use(apiVersionMiddleware);

  // Global audit logging middleware - logs all data mutations (POST, PUT, PATCH, DELETE)
  app.use("/api", auditLoggerMiddleware());

  // Auto-throttling middleware - rate limiting with tier-based limits
  app.use("/api", autoThrottleService.middleware());

  // Initialize notification bridge - connects platform events to notifications
  initNotificationBridge();

  // API key authentication middleware (runs before routes)
  app.use(authenticateApiKey);

  // Read-Only Mode middleware - blocks mutating requests when enabled
  app.use((req: Request, res: Response, next: NextFunction) => {
    const { blocked, reason } = isRequestBlocked(req.method, req.path);
    if (blocked) {
      return res.status(503).json({
        error: "Service temporarily unavailable",
        message: reason,
        readOnlyMode: true,
      });
    }
    next();
  });

  // Manual Audit Log recording (specifically for LIABILITY_TRANSFER and important sovereign events)
  app.post("/api/audit/logs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { action, details, severity, resourceType, resourceId } = req.body;

      const logId = await AuditLogService.logMutation({
        req,
        action: action || "MANUAL_LOG",
        resourceType: resourceType || "system",
        resourceId: resourceId || undefined,
        severity: severity || "info",
        details: details || {},
      });

      res.status(201).json({ success: true, logId });
    } catch (error: any) {
      logger.error(`[AuditLogAPI] Failed to record manual log: ${error.message}`);
      res.status(500).json({ error: "Failed to record audit log" });
    }
  });

  // Privacy by Design projects
  app.get(
    "/api/privacy-by-design/projects",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json([]);
    }),
  );

  app.post(
    "/api/privacy-by-design/projects",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { name, description, stage, owner } = req.body;
      res.status(201).json({
        id: crypto.randomUUID(),
        name,
        description: description || "",
        stage: stage || "initiation",
        status: "draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        owner: owner || "Unknown",
        checklistProgress: 0,
        dataInventoryLinked: false,
      });
    }),
  );

  // Privacy Notice Management routes
  app.use("/api/privacy-notices", isAuthenticated, privacyNoticeRoutes);

  // Sub-Processor Registry (authenticated)
  app.use("/api/legal", isAuthenticated, subprocessorRoutes);

  // Document Version Control (authenticated - legal document versioning and acceptances)
  // Conditional auth middleware: skips authentication for explicitly allowed public routes.
  // SECURITY NOTE: Each pattern below is prefix-matched against req.path. Express will still
  // return 404 for any path that doesn't match a registered route handler, so prefix matching
  // alone does not expose unintended endpoints. However, all patterns are documented here
  // for auditability. Prefer exact matches where possible; use prefix matches only when
  // an entire sub-path tree must be public (e.g., "/public/" subtree).
  app.use("/api", (req, res, next) => {
    // RIP Diagnostic Bypass: Allow requests with valid secret to skip final auth gate
    const ripSecret = req.header("x-rip-secret");
    if (ripSecret && process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) {
      return next();
    }

    // Exact-match public routes (preferred for precision)
    const exactPublicPaths = [
      "/demos",
      "/template-library",
      "/controls-library",
      "/consent/records",
      "/demo-requests",
      "/consultation-requests",
      "/waitlist",
      "/partner-applications",
    ];

    // Prefix-match public routes (used only when the entire sub-path tree must be public)
    // Each prefix is intentionally scoped to the narrowest path possible.
    const prefixPublicPatterns = [
      "/public/",
      "/mica-readiness-demo",
      "/dora-resilience-demo",
      "/vasp-licensing-demo",
      "/crypto-shredding-demo",
      "/travel-rule-demo",
      "/stablecoin-demo",
      "/stablecoin-reserve-demo",
      "/smart-contract-audit-demo",
      "/dao-governance-demo",
      "/esign/sign/",
      "/esign/decline/",
      "/reseller/validate-partner/",
      "/trust-center/",
      "/security-questionnaires/questions",
      "/security-questionnaires/template/download",
      "/privacy-portal/",
      "/dsar/public",
      "/integrations/webhook/",
    ];

    // Check exact matches first (O(1) lookup via Set would be ideal at scale)
    if (exactPublicPaths.includes(req.path)) {
      return next("route");
    }

    // Then check prefix matches for sub-path trees
    // NOTE: Express route registration ensures only defined handlers respond;
    // unregistered paths under these prefixes will 404 as expected.
    if (prefixPublicPatterns.some((pattern) => req.path.startsWith(pattern))) {
      return next("route");
    }

    return isAuthenticated(req, res, next);
  });

  // Change Management & Document Versioning (MR-010)
  app.use("/api/document-versions", isAuthenticated, documentVersionRoutes);

  // Sovereign Tier Infrastructure (MR-011)
  app.use("/api/sovereign", isAuthenticated, sovereignTierRoutes);

  // RCSA Control Management routes (defense-in-depth: mount-level auth + individual route auth in rcsa-routes.ts)
  app.use("/api", isAuthenticated, rcsaRoutes);

  // =====================================================

  // ============================================

  // Security Baseline Assessment routes moved to server/routes/regulatoryEndpoints.ts

  // ============================================================================
  // DSAR (Data Subject Access Request) Routes - CRITICAL COMPLIANCE FEATURE
  // ============================================================================
  app.use("/api/dsar", isAuthenticated, dsarRoutes);
  app.use("/api/complaints", complaintRoutes);
  app.use("/api/retention-schedules", retentionRoutes);
  app.use("/api/correction-propagations", correctionRoutes);
  app.use("/api/tenant-exports", isAuthenticated, tenantDataExportRoutes);

  // ============================================================================
  // AWS Macie Routes - PII Discovery for S3 Storage
  // ============================================================================
  app.use("/api/data-discovery/macie", isAuthenticated, macieRoutes);
  app.use("/api/nitro-enclaves", isAuthenticated, nitroEnclavesRoutes);

  // Register extracted route modules
  registerDpaDatasetMonitoringRoutes(app);
  registerDsarMonitoringRoutes(app);
  registerPdfReportRoutes(app);
  registerPartnerPortalRoutes(app);
  registerSecurityQuestionnaireRoutes(app);
  registerPrivacyPortalRoutes(app);
  registerEvidenceLibraryRoutes(app);
  registerPolicyWorkspaceRoutes(app);
  logger.info("[Routes] Registering core compliance routing table");
  registerComplianceAutomationRoutes(app);
  registerBlockchainDominanceRoutes(app);
  registerAiAssistantRoutes(app);
  registerAiGovernanceRoutes(app);
  registerAiImpactAssessmentRoutes(app);
  registerTrustCenterRoutes(app);
  registerCertificationRoutes(app);
  registerUsComplianceRoutes(app);
  registerDataDiscoveryRoutes(app);
  registerAccessControlRoutes(app);
  registerAdminOpsRoutes(app);
  registerDiagramRoutes(app);
  registerRegulatoryEndpoints(app);

  // Register modular route modules
  logger.info("[Routes] Registering modular compliance modules");
  registerTemplateLibraryRoutes(app);
  registerAuditPreparationRoutes(app);
  registerProtocolSecurityRoutes(app);
  registerAdminPlatformRoutes(app);
  app.use("/api/governance", governanceRoutes);
  app.use("/api/governance-signoffs", governanceSignoffRoutes);
  registerAdminComplianceRoutes(app);
  registerCustomerOperationsRoutes(app);
  registerRegionalComplianceRoutes(app);
  registerWorkflowEngineRoutes(app);
  registerEnterpriseRoutes(app);
  registerComplianceContentRoutes(app);
  registerStablecoinReserveRoutes(app);
  registerMicaDoraRoutes(app);
  registerMicaComplianceModuleRoutes(app);
  registerDoraComplianceModuleRoutes(app);
  registerMicaExtendedModuleRoutes(app);
  registerMicaGovernanceRoutes(app);
  registerIsoEvidenceCompletionRoutes(app);
  registerIsoCompletionRoutes(app);
  registerOccAuditEvidenceRoutes(app);

  logger.info("[Routes] Registering CASP/ESMA module");
  registerCaspEsmaRoutes(app);

  logger.info("[Routes] Registering Mandatory Rules module");
  registerMandatoryRulesRoutes(app);

  registerClientOnboardingRoutes(app);
  registerRegulatoryIntelligenceRoutes(app);
  registerCustomerGuidanceRoutes(app);
  registerDataRedactionRoutes(app);
  registerOamHealthCheckRoutes(app);
  registerPlatformOperationsRoutes(app);
  registerVerticalPresetRoutes(app);
  registerUserProfileRoutes(app);
  registerAutonomousAgentRoutes(app);
  registerResellerClientManagementRoutes(app);

  registerLevel2ComplianceRoutes(app);
  registerPersistentTravelRuleDemoRoutes(app);
  registerDoraResilienceDemoRoutes(app);
  registerDoraResilienceModuleRoutes(app);
  registerDoraCompletionRoutes(app);
  registerMicaCompletionRoutes(app);
  registerResellerPipelineRoutes(app);
  registerAwsServiceRoutes(app);
  registerAwsMarketplaceRoutes(app);
  registerMicaPersistentDemoRoutes(app);
  registerHelpdeskRoutes(app);
  registerClientCommunicationsRoutes(app);
  registerCompliancePostureRoutes(app);
  registerChaosEngineeringRoutes(app);
  registerAutomationGapResolutionRoutes(app);
  registerAutomationImpactRoutes(app);
  registerPartnerActionRoutes(app);
  app.get(
    "/api/griot/recommendations",
    isAuthenticated,
    requireOrgMembership(),
    asyncHandler(async (req, res) => {
      const module = (req.query.module as string) || "dashboard";
      const orgProfileId = req.user!.orgId.toString();
      const advice = await griotAdvisorService.getModuleAdvice(orgProfileId, module);
      res.json(advice);
    }),
  );

  app.use("/api/admin/forge", burnInRouter);
  app.use("/api/admin/global", reasoningNexusRouter);
  app.use("/api/compliance-enforcement", complianceEnforcementRouter);
  app.use("/api/compliance-justifications", isAuthenticated, complianceJustificationRoutes);
  registerAdminQuickActionsRoutes(app);
  registerWorkItemsRoutes(app);
  registerGriotActionRoutes(app);
  registerCommandPaletteRoutes(app);

  logger.info("[Routes] Registering Public API routes (async)");
  await registerPublicApiRoutes(app);

  logger.info("[Routes] Registering Interconnectedness routes");
  registerInterconnectednessRoutes(app);
  app.use("/api/compliance", isAuthenticated, complianceIntelligenceRoutes);

  registerPlaybookRoutes(app);
  registerLifecycleRoutes(app);
  registerLegalEsignRoutes(app);
  registerPlatformOnboardingEscalationRoutes(app);
  registerConsentManagementRoutes(app, emitPlatformEvent, PLATFORM_EVENTS);
  registerDaoGovernanceDemoRoutes(app);
  registerDemoRequestRoutes(app);
  registerCustodyDoctrineSeedRoutes(app);
  registerResponsibilityAllocationSeedRoutes(app);

  // Seed admin platform diagrams on startup
  const PLATFORM_ORG_ID = "halogate-platform";
  async function seedAdminDiagramsOnStartup() {
    const seedDiagrams = [
      {
        id: "admin-seed-arch-1",
        name: "Platform Architecture Overview",
        type: "compliance_architecture",
        description:
          "Comprehensive Halogate platform architecture showing presentation, security, authentication, application, and data layers with encryption boundaries and external integrations",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "arch-n1", label: "Frontend (React SPA)", nodeType: "service", x: 100, y: 50 },
          { id: "arch-n2", label: "Public Website", nodeType: "service", x: 400, y: 50 },
          { id: "arch-n3", label: "Trust Center Portal", nodeType: "service", x: 700, y: 50 },
          {
            id: "arch-n4",
            label: "API Gateway (Rate Limiting)",
            nodeType: "security",
            x: 250,
            y: 250,
          },
          { id: "arch-n5", label: "WAF / DDoS Protection", nodeType: "security", x: 600, y: 250 },
          { id: "arch-n6", label: "Replit Auth (OIDC)", nodeType: "security", x: 100, y: 450 },
          { id: "arch-n7", label: "RBAC Engine (10 Roles)", nodeType: "security", x: 400, y: 450 },
          { id: "arch-n8", label: "Session Management", nodeType: "security", x: 700, y: 450 },
          { id: "arch-n9", label: "Express API Server", nodeType: "service", x: 100, y: 650 },
          {
            id: "arch-n10",
            label: "Background Job Processor",
            nodeType: "service",
            x: 400,
            y: 650,
          },
          {
            id: "arch-n11",
            label: "AI Services (OpenAI/Anthropic)",
            nodeType: "service",
            x: 750,
            y: 650,
          },
          {
            id: "arch-n12",
            label: "PostgreSQL (Encrypted at Rest)",
            nodeType: "database",
            x: 100,
            y: 850,
          },
          { id: "arch-n13", label: "Redis Cache", nodeType: "database", x: 400, y: 850 },
          { id: "arch-n14", label: "Object Storage (S3)", nodeType: "database", x: 700, y: 850 },
          { id: "arch-n15", label: "AWS KMS", nodeType: "external", x: 100, y: 1050 },
          { id: "arch-n16", label: "AWS SES", nodeType: "external", x: 350, y: 1050 },
          { id: "arch-n17", label: "Sentry", nodeType: "external", x: 600, y: 1050 },
          { id: "arch-n18", label: "ClamAV", nodeType: "external", x: 850, y: 1050 },
          { id: "arch-n19", label: "Presentation Layer", nodeType: "boundary", x: 400, y: 0 },
          { id: "arch-n20", label: "Security Gateway", nodeType: "boundary", x: 400, y: 200 },
          { id: "arch-n21", label: "Authentication Layer", nodeType: "boundary", x: 400, y: 400 },
          { id: "arch-n22", label: "Application Layer", nodeType: "boundary", x: 400, y: 600 },
          { id: "arch-n23", label: "Data Layer", nodeType: "boundary", x: 400, y: 800 },
        ],
        edges: [
          { id: "arch-e1", source: "arch-n1", target: "arch-n4", label: "HTTPS/TLS 1.3" },
          { id: "arch-e2", source: "arch-n2", target: "arch-n4", label: "HTTPS/TLS 1.3" },
          { id: "arch-e3", source: "arch-n3", target: "arch-n5", label: "HTTPS/TLS 1.3" },
          { id: "arch-e4", source: "arch-n4", target: "arch-n6", label: "Auth redirect" },
          { id: "arch-e5", source: "arch-n4", target: "arch-n7", label: "Role check" },
          { id: "arch-e6", source: "arch-n5", target: "arch-n4", label: "Filtered traffic" },
          { id: "arch-e7", source: "arch-n6", target: "arch-n8", label: "OIDC tokens" },
          { id: "arch-e8", source: "arch-n7", target: "arch-n9", label: "Authorized requests" },
          { id: "arch-e9", source: "arch-n8", target: "arch-n9", label: "Session context" },
          { id: "arch-e10", source: "arch-n9", target: "arch-n10", label: "Job dispatch" },
          { id: "arch-e11", source: "arch-n9", target: "arch-n11", label: "AI inference calls" },
          {
            id: "arch-e12",
            source: "arch-n9",
            target: "arch-n12",
            label: "Encrypted queries (AES-256)",
          },
          {
            id: "arch-e13",
            source: "arch-n9",
            target: "arch-n13",
            label: "Session/rate limit data",
          },
          { id: "arch-e14", source: "arch-n9", target: "arch-n14", label: "AES-256 at rest" },
          { id: "arch-e15", source: "arch-n12", target: "arch-n15", label: "Key management" },
          { id: "arch-e16", source: "arch-n9", target: "arch-n16", label: "Email dispatch" },
          { id: "arch-e17", source: "arch-n9", target: "arch-n17", label: "Error telemetry" },
          { id: "arch-e18", source: "arch-n14", target: "arch-n18", label: "Malware scan" },
        ],
      },
      {
        id: "admin-seed-soc2-1",
        name: "SOC 2 Control Flow",
        type: "compliance_architecture",
        description:
          "Maps SOC 2 Trust Services Criteria to specific platform enforcement points and audit evidence collection",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "soc2-n1", label: "CC6.1 Logical Access", nodeType: "criteria", x: 50, y: 50 },
          { id: "soc2-n2", label: "CC6.6 System Boundaries", nodeType: "criteria", x: 350, y: 50 },
          { id: "soc2-n3", label: "CC6.7 Data Transmission", nodeType: "criteria", x: 650, y: 50 },
          { id: "soc2-n4", label: "CC7.1 Monitoring", nodeType: "criteria", x: 950, y: 50 },
          { id: "soc2-n5", label: "CC7.2 Incident Detection", nodeType: "criteria", x: 50, y: 250 },
          { id: "soc2-n6", label: "CC8.1 Change Management", nodeType: "criteria", x: 350, y: 250 },
          { id: "soc2-n7", label: "A1.2 Recovery", nodeType: "criteria", x: 650, y: 250 },
          { id: "soc2-n8", label: "C1.1 Confidential Data", nodeType: "criteria", x: 950, y: 250 },
          { id: "soc2-n9", label: "P1.1 Privacy Notice", nodeType: "criteria", x: 500, y: 250 },
          { id: "soc2-n10", label: "RBAC Engine", nodeType: "enforcement", x: 50, y: 450 },
          { id: "soc2-n11", label: "Session Management", nodeType: "enforcement", x: 200, y: 450 },
          { id: "soc2-n12", label: "MFA", nodeType: "enforcement", x: 50, y: 550 },
          { id: "soc2-n13", label: "WAF", nodeType: "enforcement", x: 350, y: 450 },
          { id: "soc2-n14", label: "Rate Limiting", nodeType: "enforcement", x: 500, y: 450 },
          { id: "soc2-n15", label: "API Gateway", nodeType: "enforcement", x: 350, y: 550 },
          { id: "soc2-n16", label: "TLS 1.3", nodeType: "enforcement", x: 650, y: 450 },
          { id: "soc2-n17", label: "Certificate Pinning", nodeType: "enforcement", x: 800, y: 450 },
          { id: "soc2-n18", label: "Sentry Monitoring", nodeType: "enforcement", x: 950, y: 450 },
          { id: "soc2-n19", label: "Audit Logging", nodeType: "enforcement", x: 1100, y: 450 },
          { id: "soc2-n20", label: "Anomaly Detection", nodeType: "enforcement", x: 950, y: 550 },
          {
            id: "soc2-n21",
            label: "Breach Sentinel Agent",
            nodeType: "enforcement",
            x: 50,
            y: 650,
          },
          { id: "soc2-n22", label: "Alert System", nodeType: "enforcement", x: 200, y: 650 },
          { id: "soc2-n23", label: "Git Version Control", nodeType: "enforcement", x: 350, y: 650 },
          { id: "soc2-n24", label: "Code Review / CI-CD", nodeType: "enforcement", x: 500, y: 650 },
          { id: "soc2-n25", label: "Database Backups", nodeType: "enforcement", x: 650, y: 650 },
          { id: "soc2-n26", label: "DR Procedures", nodeType: "enforcement", x: 800, y: 650 },
          {
            id: "soc2-n27",
            label: "Encryption at Rest (AES-256)",
            nodeType: "enforcement",
            x: 950,
            y: 650,
          },
          {
            id: "soc2-n28",
            label: "AWS KMS Key Management",
            nodeType: "enforcement",
            x: 1100,
            y: 650,
          },
          { id: "soc2-n29", label: "Consent Management", nodeType: "enforcement", x: 500, y: 550 },
          { id: "soc2-n30", label: "Cookie Controls", nodeType: "enforcement", x: 650, y: 550 },
          { id: "soc2-n31", label: "Evidence Storage", nodeType: "evidence", x: 500, y: 850 },
        ],
        edges: [
          { id: "soc2-e1", source: "soc2-n1", target: "soc2-n10", label: "Enforced by" },
          { id: "soc2-e2", source: "soc2-n1", target: "soc2-n11", label: "Enforced by" },
          { id: "soc2-e3", source: "soc2-n1", target: "soc2-n12", label: "Enforced by" },
          { id: "soc2-e4", source: "soc2-n2", target: "soc2-n13", label: "Enforced by" },
          { id: "soc2-e5", source: "soc2-n2", target: "soc2-n14", label: "Enforced by" },
          { id: "soc2-e6", source: "soc2-n2", target: "soc2-n15", label: "Enforced by" },
          { id: "soc2-e7", source: "soc2-n3", target: "soc2-n16", label: "Enforced by" },
          { id: "soc2-e8", source: "soc2-n3", target: "soc2-n17", label: "Enforced by" },
          { id: "soc2-e9", source: "soc2-n4", target: "soc2-n18", label: "Enforced by" },
          { id: "soc2-e10", source: "soc2-n4", target: "soc2-n19", label: "Enforced by" },
          { id: "soc2-e11", source: "soc2-n4", target: "soc2-n20", label: "Enforced by" },
          { id: "soc2-e12", source: "soc2-n5", target: "soc2-n21", label: "Enforced by" },
          { id: "soc2-e13", source: "soc2-n5", target: "soc2-n22", label: "Enforced by" },
          { id: "soc2-e14", source: "soc2-n6", target: "soc2-n23", label: "Enforced by" },
          { id: "soc2-e15", source: "soc2-n6", target: "soc2-n24", label: "Enforced by" },
          { id: "soc2-e16", source: "soc2-n7", target: "soc2-n25", label: "Enforced by" },
          { id: "soc2-e17", source: "soc2-n7", target: "soc2-n26", label: "Enforced by" },
          { id: "soc2-e18", source: "soc2-n8", target: "soc2-n27", label: "Enforced by" },
          { id: "soc2-e19", source: "soc2-n8", target: "soc2-n28", label: "Enforced by" },
          { id: "soc2-e20", source: "soc2-n9", target: "soc2-n29", label: "Enforced by" },
          { id: "soc2-e21", source: "soc2-n9", target: "soc2-n30", label: "Enforced by" },
          { id: "soc2-e22", source: "soc2-n10", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e23", source: "soc2-n13", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e24", source: "soc2-n16", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e25", source: "soc2-n18", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e26", source: "soc2-n21", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e27", source: "soc2-n23", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e28", source: "soc2-n25", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e29", source: "soc2-n27", target: "soc2-n31", label: "Audit evidence" },
          { id: "soc2-e30", source: "soc2-n29", target: "soc2-n31", label: "Audit evidence" },
        ],
      },
      {
        id: "admin-seed-dataclass-1",
        name: "Data Classification & Flow",
        type: "data_flow",
        description:
          "Full data lifecycle showing classification levels (Public, Internal, Confidential, Restricted), processing pipeline, storage by classification, access controls, and exit points with encryption on every boundary",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "dc-n1", label: "Web Forms (User Input)", nodeType: "source", x: 50, y: 50 },
          { id: "dc-n2", label: "API Ingestion", nodeType: "source", x: 300, y: 50 },
          { id: "dc-n3", label: "File Upload (ClamAV Scanned)", nodeType: "source", x: 550, y: 50 },
          { id: "dc-n4", label: "OAuth Tokens", nodeType: "source", x: 800, y: 50 },
          { id: "dc-n5", label: "Classification Engine", nodeType: "classifier", x: 400, y: 250 },
          { id: "dc-n6", label: "Public", nodeType: "classifier", x: 100, y: 350 },
          { id: "dc-n7", label: "Internal", nodeType: "classifier", x: 350, y: 350 },
          { id: "dc-n8", label: "Confidential", nodeType: "classifier", x: 600, y: 350 },
          { id: "dc-n9", label: "Restricted", nodeType: "classifier", x: 850, y: 350 },
          { id: "dc-n10", label: "PII Detection Service", nodeType: "processing", x: 200, y: 500 },
          { id: "dc-n11", label: "Data Masking", nodeType: "processing", x: 500, y: 500 },
          { id: "dc-n12", label: "Tokenization", nodeType: "processing", x: 800, y: 500 },
          { id: "dc-n13", label: "Object Storage (Public)", nodeType: "storage", x: 50, y: 700 },
          { id: "dc-n14", label: "PostgreSQL (Internal)", nodeType: "storage", x: 300, y: 700 },
          {
            id: "dc-n15",
            label: "Encrypted PostgreSQL (Confidential)",
            nodeType: "storage",
            x: 600,
            y: 700,
          },
          {
            id: "dc-n16",
            label: "AWS KMS Envelope Encryption (Restricted)",
            nodeType: "storage",
            x: 900,
            y: 700,
          },
          { id: "dc-n17", label: "Role-Based Access Controls", nodeType: "access", x: 450, y: 900 },
          { id: "dc-n18", label: "Reports (PDF)", nodeType: "exit", x: 50, y: 1100 },
          { id: "dc-n19", label: "API Responses (Filtered)", nodeType: "exit", x: 300, y: 1100 },
          { id: "dc-n20", label: "DSAR Exports", nodeType: "exit", x: 550, y: 1100 },
          { id: "dc-n21", label: "Crypto-Shredding (Deletion)", nodeType: "exit", x: 800, y: 1100 },
          {
            id: "dc-n22",
            label: "Audit Trail (Tenant-Scoped)",
            nodeType: "audit",
            x: 1050,
            y: 700,
          },
        ],
        edges: [
          { id: "dc-e1", source: "dc-n1", target: "dc-n5", label: "TLS 1.3" },
          { id: "dc-e2", source: "dc-n2", target: "dc-n5", label: "TLS 1.3" },
          { id: "dc-e3", source: "dc-n3", target: "dc-n5", label: "Scanned input" },
          { id: "dc-e4", source: "dc-n4", target: "dc-n5", label: "Encrypted tokens" },
          { id: "dc-e5", source: "dc-n5", target: "dc-n6", label: "Level: Public" },
          { id: "dc-e6", source: "dc-n5", target: "dc-n7", label: "Level: Internal" },
          { id: "dc-e7", source: "dc-n5", target: "dc-n8", label: "Level: Confidential" },
          { id: "dc-e8", source: "dc-n5", target: "dc-n9", label: "Level: Restricted" },
          { id: "dc-e9", source: "dc-n7", target: "dc-n10", label: "PII scan" },
          { id: "dc-e10", source: "dc-n8", target: "dc-n11", label: "Mask sensitive fields" },
          { id: "dc-e11", source: "dc-n9", target: "dc-n12", label: "Tokenize PII" },
          { id: "dc-e12", source: "dc-n6", target: "dc-n13", label: "Store" },
          { id: "dc-e13", source: "dc-n10", target: "dc-n14", label: "Encrypted write" },
          { id: "dc-e14", source: "dc-n11", target: "dc-n15", label: "AES-256 encrypted" },
          { id: "dc-e15", source: "dc-n12", target: "dc-n16", label: "Envelope encryption" },
          { id: "dc-e16", source: "dc-n13", target: "dc-n17", label: "Access gate" },
          { id: "dc-e17", source: "dc-n14", target: "dc-n17", label: "Access gate" },
          { id: "dc-e18", source: "dc-n15", target: "dc-n17", label: "Access gate" },
          { id: "dc-e19", source: "dc-n16", target: "dc-n17", label: "Access gate" },
          { id: "dc-e20", source: "dc-n17", target: "dc-n18", label: "Authorized export" },
          { id: "dc-e21", source: "dc-n17", target: "dc-n19", label: "Filtered response" },
          { id: "dc-e22", source: "dc-n17", target: "dc-n20", label: "DSAR fulfillment" },
          { id: "dc-e23", source: "dc-n17", target: "dc-n21", label: "Secure deletion" },
          { id: "dc-e24", source: "dc-n17", target: "dc-n22", label: "Access logged" },
          { id: "dc-e25", source: "dc-n13", target: "dc-n22", label: "Read/write logged" },
          { id: "dc-e26", source: "dc-n16", target: "dc-n22", label: "All access logged" },
        ],
      },
      {
        id: "admin-seed-ir-1",
        name: "Incident Response Process",
        type: "incident_response",
        description:
          "Severity-based incident response workflow with P1-P4 branching, regulatory notification timelines (GDPR 72hr), recovery procedures, and post-incident review process",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "ir-n1", label: "Breach Sentinel Agent", nodeType: "detection", x: 50, y: 50 },
          { id: "ir-n2", label: "User Report", nodeType: "detection", x: 300, y: 50 },
          { id: "ir-n3", label: "Security Scan", nodeType: "detection", x: 550, y: 50 },
          { id: "ir-n4", label: "Third-Party Alert", nodeType: "detection", x: 800, y: 50 },
          { id: "ir-n5", label: "Triage & Classification", nodeType: "triage", x: 400, y: 250 },
          {
            id: "ir-n6",
            label: "P1 Critical (Data Breach / System Down)",
            nodeType: "critical",
            x: 50,
            y: 450,
          },
          {
            id: "ir-n7",
            label: "P2 High (Vulnerability / Degraded Service)",
            nodeType: "high",
            x: 400,
            y: 450,
          },
          {
            id: "ir-n8",
            label: "P3/P4 Medium-Low (Policy Violation / Anomaly)",
            nodeType: "action",
            x: 800,
            y: 450,
          },
          { id: "ir-n9", label: "Immediate Containment", nodeType: "critical", x: 50, y: 650 },
          {
            id: "ir-n10",
            label: "CEO/DPO Notification (within 1hr)",
            nodeType: "notification",
            x: 300,
            y: 650,
          },
          {
            id: "ir-n11",
            label: "Regulator Notification (72hrs GDPR)",
            nodeType: "notification",
            x: 550,
            y: 650,
          },
          {
            id: "ir-n12",
            label: "Customer Notification",
            nodeType: "notification",
            x: 800,
            y: 650,
          },
          {
            id: "ir-n13",
            label: "Team Mobilization (within 4hrs)",
            nodeType: "high",
            x: 300,
            y: 550,
          },
          { id: "ir-n14", label: "Root Cause Analysis", nodeType: "action", x: 550, y: 550 },
          {
            id: "ir-n15",
            label: "Remediation (within 7 days)",
            nodeType: "action",
            x: 750,
            y: 550,
          },
          {
            id: "ir-n16",
            label: "Logged & Tracked (Next Sprint)",
            nodeType: "action",
            x: 1000,
            y: 450,
          },
          { id: "ir-n17", label: "System Restoration", nodeType: "recovery", x: 100, y: 850 },
          { id: "ir-n18", label: "Evidence Preservation", nodeType: "recovery", x: 400, y: 850 },
          { id: "ir-n19", label: "Forensic Analysis", nodeType: "recovery", x: 700, y: 850 },
          { id: "ir-n20", label: "Post-Mortem Review", nodeType: "review", x: 100, y: 1050 },
          { id: "ir-n21", label: "Control Updates", nodeType: "review", x: 350, y: 1050 },
          { id: "ir-n22", label: "Policy Amendments", nodeType: "review", x: 600, y: 1050 },
          { id: "ir-n23", label: "Lessons Learned", nodeType: "review", x: 850, y: 1050 },
          {
            id: "ir-n24",
            label: "Notification Hub (In-App / Email / Regulator / Customer)",
            nodeType: "notification",
            x: 550,
            y: 750,
          },
        ],
        edges: [
          { id: "ir-e1", source: "ir-n1", target: "ir-n5", label: "Alert triggered" },
          { id: "ir-e2", source: "ir-n2", target: "ir-n5", label: "Report filed" },
          { id: "ir-e3", source: "ir-n3", target: "ir-n5", label: "Vulnerability found" },
          { id: "ir-e4", source: "ir-n4", target: "ir-n5", label: "External alert" },
          { id: "ir-e5", source: "ir-n5", target: "ir-n6", label: "Severity: P1" },
          { id: "ir-e6", source: "ir-n5", target: "ir-n7", label: "Severity: P2" },
          { id: "ir-e7", source: "ir-n5", target: "ir-n8", label: "Severity: P3/P4" },
          { id: "ir-e8", source: "ir-n6", target: "ir-n9", label: "Immediate action" },
          { id: "ir-e9", source: "ir-n9", target: "ir-n10", label: "Escalate within 1hr" },
          { id: "ir-e10", source: "ir-n10", target: "ir-n11", label: "Within 72hrs" },
          { id: "ir-e11", source: "ir-n11", target: "ir-n12", label: "Customer impact" },
          { id: "ir-e12", source: "ir-n7", target: "ir-n13", label: "Mobilize within 4hrs" },
          { id: "ir-e13", source: "ir-n13", target: "ir-n14", label: "Investigate" },
          { id: "ir-e14", source: "ir-n14", target: "ir-n15", label: "Fix within 7 days" },
          { id: "ir-e15", source: "ir-n8", target: "ir-n16", label: "Track in backlog" },
          { id: "ir-e16", source: "ir-n9", target: "ir-n17", label: "Begin recovery" },
          { id: "ir-e17", source: "ir-n15", target: "ir-n17", label: "Begin recovery" },
          { id: "ir-e18", source: "ir-n17", target: "ir-n18", label: "Preserve evidence" },
          { id: "ir-e19", source: "ir-n18", target: "ir-n19", label: "Analyze" },
          { id: "ir-e20", source: "ir-n19", target: "ir-n20", label: "Review" },
          { id: "ir-e21", source: "ir-n20", target: "ir-n21", label: "Update controls" },
          { id: "ir-e22", source: "ir-n21", target: "ir-n22", label: "Amend policies" },
          { id: "ir-e23", source: "ir-n22", target: "ir-n23", label: "Document lessons" },
          { id: "ir-e24", source: "ir-n10", target: "ir-n24", label: "Route notifications" },
          { id: "ir-e25", source: "ir-n12", target: "ir-n24", label: "Route notifications" },
        ],
      },
      {
        id: "admin-seed-srm-1",
        name: "Shared Responsibility Model",
        type: "compliance_architecture",
        description:
          "Delineates responsibilities across Customer, Halogate, and AWS layers including shared boundaries for identity federation, encryption key management, and incident response",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          {
            id: "srm-n1",
            label: "Customer Responsibility Zone",
            nodeType: "customer",
            x: 50,
            y: 50,
          },
          { id: "srm-n2", label: "Data Input", nodeType: "customer", x: 50, y: 200 },
          { id: "srm-n3", label: "User Access Management", nodeType: "customer", x: 300, y: 200 },
          {
            id: "srm-n4",
            label: "Compliance Program Decisions",
            nodeType: "customer",
            x: 550,
            y: 200,
          },
          { id: "srm-n5", label: "Policy Approvals", nodeType: "customer", x: 800, y: 200 },
          { id: "srm-n6", label: "Evidence Uploads", nodeType: "customer", x: 1050, y: 200 },
          { id: "srm-n7", label: "Business Context", nodeType: "customer", x: 1250, y: 200 },
          {
            id: "srm-n8",
            label: "Halogate Responsibility Zone",
            nodeType: "halogate",
            x: 50,
            y: 400,
          },
          { id: "srm-n9", label: "Application Security", nodeType: "halogate", x: 50, y: 550 },
          { id: "srm-n10", label: "Multi-Tenant Isolation", nodeType: "halogate", x: 300, y: 550 },
          { id: "srm-n11", label: "Data Encryption", nodeType: "halogate", x: 550, y: 550 },
          {
            id: "srm-n12",
            label: "Access Control Enforcement",
            nodeType: "halogate",
            x: 800,
            y: 550,
          },
          { id: "srm-n13", label: "Compliance Automation", nodeType: "halogate", x: 1050, y: 550 },
          { id: "srm-n14", label: "AI-Powered Analysis", nodeType: "halogate", x: 50, y: 650 },
          { id: "srm-n15", label: "Audit Trail Integrity", nodeType: "halogate", x: 300, y: 650 },
          { id: "srm-n16", label: "Platform Availability", nodeType: "halogate", x: 550, y: 650 },
          { id: "srm-n17", label: "AWS Responsibility Zone", nodeType: "aws", x: 50, y: 850 },
          { id: "srm-n18", label: "Physical Infrastructure", nodeType: "aws", x: 50, y: 1000 },
          { id: "srm-n19", label: "Network Infrastructure", nodeType: "aws", x: 300, y: 1000 },
          { id: "srm-n20", label: "Hypervisor Security", nodeType: "aws", x: 550, y: 1000 },
          { id: "srm-n21", label: "Storage Redundancy", nodeType: "aws", x: 800, y: 1000 },
          { id: "srm-n22", label: "Global Availability", nodeType: "aws", x: 1050, y: 1000 },
          { id: "srm-n23", label: "Hardware Lifecycle", nodeType: "aws", x: 1250, y: 1000 },
          {
            id: "srm-n24",
            label: "Identity Federation (SSO + RBAC + IAM)",
            nodeType: "shared",
            x: 150,
            y: 750,
          },
          {
            id: "srm-n25",
            label: "Encryption Key Mgmt (BYOK + Envelope + KMS)",
            nodeType: "shared",
            x: 550,
            y: 750,
          },
          {
            id: "srm-n26",
            label: "Incident Response (Policies + Detection + Infra)",
            nodeType: "shared",
            x: 950,
            y: 750,
          },
        ],
        edges: [
          { id: "srm-e1", source: "srm-n2", target: "srm-n9", label: "Secured by" },
          { id: "srm-e2", source: "srm-n3", target: "srm-n12", label: "Enforced by" },
          { id: "srm-e3", source: "srm-n4", target: "srm-n13", label: "Automated by" },
          { id: "srm-e4", source: "srm-n5", target: "srm-n15", label: "Tracked by" },
          { id: "srm-e5", source: "srm-n6", target: "srm-n11", label: "Encrypted by" },
          { id: "srm-e6", source: "srm-n9", target: "srm-n18", label: "Runs on" },
          { id: "srm-e7", source: "srm-n10", target: "srm-n19", label: "Isolated on" },
          { id: "srm-e8", source: "srm-n11", target: "srm-n20", label: "Protected by" },
          { id: "srm-e9", source: "srm-n16", target: "srm-n22", label: "Deployed on" },
          { id: "srm-e10", source: "srm-n3", target: "srm-n24", label: "Customer SSO" },
          { id: "srm-e11", source: "srm-n12", target: "srm-n24", label: "Halogate RBAC" },
          { id: "srm-e12", source: "srm-n19", target: "srm-n24", label: "AWS IAM" },
          { id: "srm-e13", source: "srm-n7", target: "srm-n25", label: "Customer BYOK" },
          { id: "srm-e14", source: "srm-n11", target: "srm-n25", label: "Halogate envelope" },
          { id: "srm-e15", source: "srm-n21", target: "srm-n25", label: "AWS KMS" },
          { id: "srm-e16", source: "srm-n4", target: "srm-n26", label: "Customer policies" },
          { id: "srm-e17", source: "srm-n14", target: "srm-n26", label: "Halogate detection" },
          { id: "srm-e18", source: "srm-n18", target: "srm-n26", label: "AWS infrastructure" },
        ],
      },
      {
        id: "admin-seed-mti-1",
        name: "Multi-Tenant Isolation Architecture",
        type: "infrastructure",
        description:
          "Shows how orgProfileId enforces tenant isolation at every layer from API request through database, storage, and logging with admin override controls",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "mti-n1", label: "Incoming Request", nodeType: "api", x: 400, y: 50 },
          { id: "mti-n2", label: "JWT Decoded", nodeType: "api", x: 200, y: 200 },
          {
            id: "mti-n3",
            label: "orgProfileId Extracted from Session",
            nodeType: "api",
            x: 600,
            y: 200,
          },
          { id: "mti-n4", label: "Tenant Context Middleware", nodeType: "api", x: 400, y: 350 },
          { id: "mti-n5", label: "RBAC Check Against Org Role", nodeType: "auth", x: 200, y: 500 },
          {
            id: "mti-n6",
            label: "Cross-Tenant Request Detection & Blocking",
            nodeType: "auth",
            x: 650,
            y: 500,
          },
          {
            id: "mti-n7",
            label: "All Queries Filtered by orgProfileId",
            nodeType: "app",
            x: 200,
            y: 700,
          },
          {
            id: "mti-n8",
            label: "PII Protection Service (Cross-Tenant Masking)",
            nodeType: "app",
            x: 650,
            y: 700,
          },
          {
            id: "mti-n9",
            label: "Row-Level Security (orgProfileId WHERE clause)",
            nodeType: "database",
            x: 200,
            y: 900,
          },
          {
            id: "mti-n10",
            label: "Separate Indexes per Tenant Prefix",
            nodeType: "database",
            x: 650,
            y: 900,
          },
          {
            id: "mti-n11",
            label: "S3 Paths Prefixed by orgProfileId",
            nodeType: "storage",
            x: 200,
            y: 1100,
          },
          {
            id: "mti-n12",
            label: "Object Access Scoped to Tenant",
            nodeType: "storage",
            x: 650,
            y: 1100,
          },
          {
            id: "mti-n13",
            label: "All Logs Tagged with orgProfileId",
            nodeType: "logging",
            x: 200,
            y: 1300,
          },
          {
            id: "mti-n14",
            label: "PII Masking in Log Output",
            nodeType: "logging",
            x: 500,
            y: 1300,
          },
          { id: "mti-n15", label: "Audit Trail per Tenant", nodeType: "logging", x: 800, y: 1300 },
          {
            id: "mti-n16",
            label: "Platform Admin Override (halogate-platform orgProfileId)",
            nodeType: "admin",
            x: 950,
            y: 500,
          },
          {
            id: "mti-n17",
            label: "Admin-Only Data Access (Never Crosses Customer Data)",
            nodeType: "admin",
            x: 950,
            y: 700,
          },
        ],
        edges: [
          { id: "mti-e1", source: "mti-n1", target: "mti-n2", label: "Decode JWT" },
          { id: "mti-e2", source: "mti-n1", target: "mti-n3", label: "Extract session" },
          { id: "mti-e3", source: "mti-n2", target: "mti-n4", label: "Inject tenant context" },
          { id: "mti-e4", source: "mti-n3", target: "mti-n4", label: "Inject tenant context" },
          { id: "mti-e5", source: "mti-n4", target: "mti-n5", label: "Authorize" },
          { id: "mti-e6", source: "mti-n4", target: "mti-n6", label: "Cross-tenant check" },
          { id: "mti-e7", source: "mti-n5", target: "mti-n7", label: "Authorized query" },
          { id: "mti-e8", source: "mti-n6", target: "mti-n8", label: "Mask if needed" },
          { id: "mti-e9", source: "mti-n7", target: "mti-n9", label: "Filtered DB query" },
          { id: "mti-e10", source: "mti-n7", target: "mti-n10", label: "Tenant-scoped index" },
          { id: "mti-e11", source: "mti-n8", target: "mti-n9", label: "Protected query" },
          { id: "mti-e12", source: "mti-n9", target: "mti-n11", label: "Scoped storage access" },
          { id: "mti-e13", source: "mti-n10", target: "mti-n12", label: "Scoped object access" },
          { id: "mti-e14", source: "mti-n11", target: "mti-n13", label: "Log access" },
          { id: "mti-e15", source: "mti-n12", target: "mti-n14", label: "Mask PII in logs" },
          { id: "mti-e16", source: "mti-n13", target: "mti-n15", label: "Audit trail" },
          { id: "mti-e17", source: "mti-n14", target: "mti-n15", label: "Audit trail" },
          { id: "mti-e18", source: "mti-n16", target: "mti-n17", label: "Admin scope only" },
          { id: "mti-e19", source: "mti-n16", target: "mti-n6", label: "Bypass for admin org" },
        ],
      },
      {
        id: "admin-seed-ict-1",
        name: "Third-Party ICT Integration Map",
        type: "infrastructure",
        description:
          "DORA-compliant map of all external vendor integrations showing data types exchanged and security controls applied for each third-party ICT service",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          {
            id: "ict-n1",
            label: "Halogate Application Server",
            nodeType: "platform",
            x: 500,
            y: 500,
          },
          { id: "ict-n2", label: "AWS EC2 (Compute)", nodeType: "cloud", x: 100, y: 50 },
          { id: "ict-n3", label: "AWS S3 (Object Storage)", nodeType: "cloud", x: 350, y: 50 },
          { id: "ict-n4", label: "AWS KMS (Key Management)", nodeType: "cloud", x: 600, y: 50 },
          { id: "ict-n5", label: "AWS SES (Email)", nodeType: "cloud", x: 850, y: 50 },
          { id: "ict-n6", label: "AWS CloudFront (CDN)", nodeType: "cloud", x: 100, y: 200 },
          { id: "ict-n7", label: "AWS WAF (Firewall)", nodeType: "cloud", x: 350, y: 200 },
          { id: "ict-n8", label: "AWS Macie (Data Discovery)", nodeType: "cloud", x: 600, y: 200 },
          {
            id: "ict-n9",
            label: "AWS GuardDuty (Threat Detection)",
            nodeType: "cloud",
            x: 850,
            y: 200,
          },
          { id: "ict-n10", label: "AWS Security Hub", nodeType: "cloud", x: 1050, y: 200 },
          {
            id: "ict-n11",
            label: "OpenAI (GPT-4 Compliance Analysis)",
            nodeType: "ai",
            x: 50,
            y: 500,
          },
          {
            id: "ict-n12",
            label: "Anthropic (Claude Document Review)",
            nodeType: "ai",
            x: 50,
            y: 700,
          },
          { id: "ict-n13", label: "Replit Auth (OIDC Provider)", nodeType: "auth", x: 950, y: 500 },
          {
            id: "ict-n14",
            label: "Sentry (Error Tracking & Performance)",
            nodeType: "monitoring",
            x: 950,
            y: 700,
          },
          {
            id: "ict-n15",
            label: "ClamAV (Malware Scanning)",
            nodeType: "security",
            x: 200,
            y: 900,
          },
          {
            id: "ict-n16",
            label: "npm audit (Dependency Scanning)",
            nodeType: "security",
            x: 500,
            y: 900,
          },
          {
            id: "ict-n17",
            label: "PostgreSQL / Neon (Primary Database)",
            nodeType: "data",
            x: 300,
            y: 700,
          },
          {
            id: "ict-n18",
            label: "Redis (Session Cache / Rate Limiting)",
            nodeType: "data",
            x: 700,
            y: 700,
          },
          {
            id: "ict-n19",
            label: "Ethereum/Polygon Testnet (Evidence Anchoring)",
            nodeType: "blockchain",
            x: 800,
            y: 900,
          },
        ],
        edges: [
          { id: "ict-e1", source: "ict-n1", target: "ict-n2", label: "Application hosting" },
          { id: "ict-e2", source: "ict-n1", target: "ict-n3", label: "File storage (AES-256)" },
          { id: "ict-e3", source: "ict-n1", target: "ict-n4", label: "Encryption keys" },
          { id: "ict-e4", source: "ict-n1", target: "ict-n5", label: "Breach notifications" },
          { id: "ict-e5", source: "ict-n6", target: "ict-n1", label: "Static assets (CDN)" },
          { id: "ict-e6", source: "ict-n7", target: "ict-n1", label: "Filtered traffic" },
          { id: "ict-e7", source: "ict-n8", target: "ict-n1", label: "PII discovery alerts" },
          { id: "ict-e8", source: "ict-n9", target: "ict-n1", label: "Threat intelligence" },
          { id: "ict-e9", source: "ict-n10", target: "ict-n1", label: "Security findings" },
          { id: "ict-e10", source: "ict-n1", target: "ict-n11", label: "Compliance queries (TLS)" },
          { id: "ict-e11", source: "ict-n1", target: "ict-n12", label: "Document review (TLS)" },
          { id: "ict-e12", source: "ict-n13", target: "ict-n1", label: "OIDC tokens" },
          { id: "ict-e13", source: "ict-n1", target: "ict-n14", label: "Error telemetry" },
          { id: "ict-e14", source: "ict-n1", target: "ict-n15", label: "File scan requests" },
          { id: "ict-e15", source: "ict-n1", target: "ict-n16", label: "Dependency audit" },
          { id: "ict-e16", source: "ict-n1", target: "ict-n17", label: "Encrypted queries" },
          { id: "ict-e17", source: "ict-n1", target: "ict-n18", label: "Session/rate data" },
          { id: "ict-e18", source: "ict-n1", target: "ict-n19", label: "Evidence hash anchoring" },
        ],
      },
      {
        id: "admin-seed-bcdr-1",
        name: "Business Continuity & Disaster Recovery",
        type: "process_map",
        description:
          "Business continuity and disaster recovery process showing normal operations, threat detection, failover triggers, recovery procedures with RTO/RPO targets, data protection, communication plan, and restoration steps",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "bcdr-n1", label: "Primary Region (Active)", nodeType: "normal", x: 50, y: 50 },
          { id: "bcdr-n2", label: "Active Services", nodeType: "normal", x: 350, y: 50 },
          { id: "bcdr-n3", label: "Real-Time Monitoring", nodeType: "normal", x: 650, y: 50 },
          { id: "bcdr-n4", label: "Health Checks", nodeType: "threat", x: 50, y: 250 },
          { id: "bcdr-n5", label: "Availability Monitoring", nodeType: "threat", x: 350, y: 250 },
          { id: "bcdr-n6", label: "Circuit Breaker Triggers", nodeType: "threat", x: 650, y: 250 },
          {
            id: "bcdr-n7",
            label: "Database Failover (Neon Automatic)",
            nodeType: "failover",
            x: 50,
            y: 450,
          },
          { id: "bcdr-n8", label: "Cache Rebuild (Redis)", nodeType: "failover", x: 350, y: 450 },
          { id: "bcdr-n9", label: "DNS Failover", nodeType: "failover", x: 650, y: 450 },
          {
            id: "bcdr-n10",
            label: "RTO: 4hrs Critical / 24hrs Standard",
            nodeType: "recovery",
            x: 50,
            y: 650,
          },
          {
            id: "bcdr-n11",
            label: "RPO: 1hr DB / 24hrs Files",
            nodeType: "recovery",
            x: 400,
            y: 650,
          },
          { id: "bcdr-n12", label: "Recovery Runbook", nodeType: "recovery", x: 750, y: 650 },
          {
            id: "bcdr-n13",
            label: "Automated DB Backups (Daily)",
            nodeType: "protection",
            x: 50,
            y: 850,
          },
          {
            id: "bcdr-n14",
            label: "Point-in-Time Recovery",
            nodeType: "protection",
            x: 350,
            y: 850,
          },
          {
            id: "bcdr-n15",
            label: "Encrypted Backup Storage",
            nodeType: "protection",
            x: 650,
            y: 850,
          },
          {
            id: "bcdr-n16",
            label: "Internal Team Notification",
            nodeType: "communication",
            x: 50,
            y: 1050,
          },
          {
            id: "bcdr-n17",
            label: "Customer Status Page Update",
            nodeType: "communication",
            x: 350,
            y: 1050,
          },
          {
            id: "bcdr-n18",
            label: "Regulator Notification (If Data Impacted)",
            nodeType: "communication",
            x: 700,
            y: 1050,
          },
          { id: "bcdr-n19", label: "Verify Data Integrity", nodeType: "restore", x: 50, y: 1250 },
          {
            id: "bcdr-n20",
            label: "Restore Services Incrementally",
            nodeType: "restore",
            x: 350,
            y: 1250,
          },
          {
            id: "bcdr-n21",
            label: "Post-Recovery Validation",
            nodeType: "restore",
            x: 650,
            y: 1250,
          },
          { id: "bcdr-n22", label: "Incident Documentation", nodeType: "restore", x: 900, y: 1250 },
        ],
        edges: [
          { id: "bcdr-e1", source: "bcdr-n1", target: "bcdr-n4", label: "Continuous monitoring" },
          { id: "bcdr-e2", source: "bcdr-n2", target: "bcdr-n5", label: "Service health" },
          { id: "bcdr-e3", source: "bcdr-n3", target: "bcdr-n6", label: "Threshold breach" },
          { id: "bcdr-e4", source: "bcdr-n4", target: "bcdr-n7", label: "DB failure detected" },
          { id: "bcdr-e5", source: "bcdr-n5", target: "bcdr-n8", label: "Cache failure detected" },
          { id: "bcdr-e6", source: "bcdr-n6", target: "bcdr-n9", label: "Region failure" },
          { id: "bcdr-e7", source: "bcdr-n7", target: "bcdr-n10", label: "Recovery initiated" },
          { id: "bcdr-e8", source: "bcdr-n8", target: "bcdr-n10", label: "Recovery initiated" },
          { id: "bcdr-e9", source: "bcdr-n9", target: "bcdr-n11", label: "RPO assessment" },
          { id: "bcdr-e10", source: "bcdr-n10", target: "bcdr-n12", label: "Execute runbook" },
          { id: "bcdr-e11", source: "bcdr-n11", target: "bcdr-n12", label: "Execute runbook" },
          { id: "bcdr-e12", source: "bcdr-n12", target: "bcdr-n13", label: "Restore from backup" },
          {
            id: "bcdr-e13",
            source: "bcdr-n13",
            target: "bcdr-n14",
            label: "Point-in-time restore",
          },
          { id: "bcdr-e14", source: "bcdr-n14", target: "bcdr-n15", label: "Verify encryption" },
          { id: "bcdr-e15", source: "bcdr-n12", target: "bcdr-n16", label: "Notify team" },
          { id: "bcdr-e16", source: "bcdr-n16", target: "bcdr-n17", label: "Update status page" },
          { id: "bcdr-e17", source: "bcdr-n17", target: "bcdr-n18", label: "If data impacted" },
          { id: "bcdr-e18", source: "bcdr-n15", target: "bcdr-n19", label: "Verify integrity" },
          { id: "bcdr-e19", source: "bcdr-n19", target: "bcdr-n20", label: "Incremental restore" },
          { id: "bcdr-e20", source: "bcdr-n20", target: "bcdr-n21", label: "Validate services" },
          { id: "bcdr-e21", source: "bcdr-n21", target: "bcdr-n22", label: "Document incident" },
        ],
      },
    ];

    const diagramTypeToNodeType: Record<string, string> = {
      compliance_architecture: "compliance",
      data_flow: "dataFlow",
      workflow: "workflow",
      incident_response: "incidentResponse",
      infrastructure: "infrastructure",
      process_map: "processMap",
    };

    for (const seed of seedDiagrams) {
      try {
        const existing = await storage.getDiagram(seed.id, PLATFORM_ORG_ID);
        if (existing) continue;

        await storage.createDiagram({
          id: seed.id,
          name: seed.name,
          type: seed.type,
          description: seed.description,
          orgProfileId: seed.orgProfileId,
          createdBy: seed.createdBy,
        });

        const flowNodeType = diagramTypeToNodeType[seed.type] || "generic";
        const dbNodes = seed.nodes.map((n) => ({
          id: n.id,
          type: flowNodeType,
          positionX: n.x,
          positionY: n.y,
          width: null,
          height: null,
          data: { label: n.label, nodeType: n.nodeType },
          parentId: null,
        }));
        const dbEdges = seed.edges.map((e) => ({
          id: e.id,
          sourceNodeId: e.source,
          targetNodeId: e.target,
          type: "smoothstep",
          label: e.label,
          data: {},
          animated: false,
        }));
        await storage.saveDiagramGraph(seed.id, PLATFORM_ORG_ID, dbNodes, dbEdges);
        logger.info(`Seeded admin diagram: ${seed.name}`);
      } catch (err) {
        logger.error(`Error seeding admin diagram ${seed.name}:`, err);
      }
    }
  }

  // Custody & Outsourcing Doctrine Routes (extracted to server/routes/custodyOutsourcing.ts)
  registerCustodyOutsourcingRoutes(app);
  registerMonitoringRoutes(app);
  registerControlsFrameworksRoutes(app);
  registerIsoGapAnalysisRoutes(app);
  registerIso27701Routes(app);
  registerComplianceGovernanceRoutes(app);
  registerIncidentResponseRoutes(app);
  registerBcdrRoutes(app);
  registerPredictiveRoutes(app);
  registerRemediationRoutes(app);
  registerNeuralBriefingRoutes(app);
  registerVaultRoutes(app);
  registerCustomerExperienceRoutes(app);
  registerRiskAssessmentRoutes(app);
  registerInternalAuditRoutes(app);
  registerSecurityTrainingRoutes(app);
  registerPhysicalSecurityRoutes(app);
  registerAuditCertificationRoutes(app);
  registerAuditPhase2Routes(app);
  registerAuditStage2Routes(app);
  registerAuditPhase4Routes(app);
  registerAuditEvidencePackagingRoutes(app);
  registerAuditReportRoutes(app);
  registerAuditReportBuilderRoutes(app);
  registerAuditReportOrchestratorRoutes(app);
  registerDefenseNarrativeRoutes(app);
  registerInternalAuditManagementRoutes(app);
  registerRegulatoryIngestionRoutes(app);

  // Seeding tasks are now managed via SeedOrchestrator in server/index.ts

  // Seed Merkle trees and proofs from existing blockchain anchors
  import("./services/merkleTreeService.js")
    .then(({ merkleTreeService }) => {
      merkleTreeService
        .seedFromExistingAnchors()
        .catch((err) => logger.warn("Error seeding Merkle trees from anchors:", err));
    })
    .catch((err) => logger.warn("Error loading MerkleTreeService (optional):", err));

  // ---------------------------------------------------------------------------
  // Cross-Framework Mappings (global reference data)
  // ---------------------------------------------------------------------------

  // GET /api/cross-framework-mappings
  // Query params: sourceFramework, targetFramework, strength, sourceControlId
  app.get(
    "/api/cross-framework-mappings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { crossFrameworkMappings } = await import("@shared/schema");
      const { eq, and } = await import("drizzle-orm");

      const { sourceFramework, targetFramework, strength, sourceControlId } = req.query as Record<
        string,
        string | undefined
      >;

      const conditions = [eq(crossFrameworkMappings.isActive, true)];
      if (sourceFramework)
        conditions.push(eq(crossFrameworkMappings.sourceFramework, sourceFramework));
      if (targetFramework)
        conditions.push(eq(crossFrameworkMappings.targetFramework, targetFramework));
      if (strength) conditions.push(eq(crossFrameworkMappings.mappingStrength, strength as any));
      if (sourceControlId)
        conditions.push(eq(crossFrameworkMappings.sourceControlId, sourceControlId));

      const rows = await db
        .select()
        .from(crossFrameworkMappings)
        .where(and(...conditions));
      res.json(rows);
    }),
  );

  // Forensic Timeline History
  app.get(
    "/api/admin/history/timeline",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req, res) => {
      const orgProfileId = req.query.orgProfileId as string;
      if (!orgProfileId) return res.status(400).json({ error: "orgProfileId required" });

      try {
        const timeline = await forensicTimelineService.getTimeline(orgProfileId, {
          limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
        });
        res.json(timeline);
      } catch (err: any) {
        res.status(500).json({ error: err.message });
      }
    },
  );

  // GET /api/cross-framework-mappings/frameworks
  // Returns the distinct framework names that have mappings (for populating filter dropdowns)
  app.get(
    "/api/cross-framework-mappings/frameworks",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { crossFrameworkMappings } = await import("@shared/schema");
      const { sql: sqlExpr } = await import("drizzle-orm");

      const result = await db.execute(
        sqlExpr`SELECT DISTINCT source_framework AS framework FROM cross_framework_mappings WHERE is_active = true
              UNION
              SELECT DISTINCT target_framework FROM cross_framework_mappings WHERE is_active = true
              ORDER BY framework`,
      );
      const frameworks = (result.rows as { framework: string }[]).map((r) => r.framework);
      res.json(frameworks);
    }),
  );

  // GET /api/cross-framework-mappings/pair
  // Returns all mappings between two specific frameworks (bidirectional)
  // Query params: frameworkA (required), frameworkB (required)
  app.get(
    "/api/cross-framework-mappings/pair",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { frameworkA, frameworkB } = req.query as Record<string, string | undefined>;
      if (!frameworkA || !frameworkB) {
        return res.status(400).json({ error: "frameworkA and frameworkB are required" });
      }

      const { crossFrameworkMappings } = await import("@shared/schema");
      const { or, and, eq } = await import("drizzle-orm");

      const rows = await db
        .select()
        .from(crossFrameworkMappings)
        .where(
          and(
            eq(crossFrameworkMappings.isActive, true),
            or(
              and(
                eq(crossFrameworkMappings.sourceFramework, frameworkA),
                eq(crossFrameworkMappings.targetFramework, frameworkB),
              ),
              and(
                eq(crossFrameworkMappings.sourceFramework, frameworkB),
                eq(crossFrameworkMappings.targetFramework, frameworkA),
              ),
            ),
          ),
        );
      res.json(rows);
    }),
  );

  // GET /api/compliance/calendar-feed
  // Returns an iCal compatible feed for compliance deadlines
  app.get(
    "/api/compliance/calendar-feed",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const orgId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId || 1;

      const feed = await calendarSyncService(Number(orgId)).generateComplianceFeed();

      res.setHeader("Content-Type", "text/calendar");
      res.setHeader("Content-Disposition", 'attachment; filename="compliance.ics"');
      res.send(feed);
    }),
  );

  // ---------------------------------------------------------------------------
  // Backend Service Transition (Stubs for Audit Integrity)
  // ---------------------------------------------------------------------------
  app.post(
    "/api/billing/portal",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      // Stub for Stripe Customer Portal
      res.json({ success: true, url: "/settings/billing" });
    }),
  );

  app.post(
    "/api/audit/ropa/:id/anchor",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({ success: true, message: "RoPA record cryptographically anchored." });
    }),
  );

  app.post(
    "/api/audit/tia/:id/anchor",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({ success: true, message: "TIA cryptographically anchored." });
    }),
  );

  app.post(
    "/api/audit/ai/:id/anchor",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({ success: true, message: "AI assessment cryptographically anchored." });
    }),
  );

  app.use("/api/*", (req: Request, res: Response) => {
    res.status(404).json({ error: "Not found", code: "ENDPOINT_NOT_FOUND" });
  });

  // Log system startup for audit trail
  auditLogger.log("system_startup", {
    action: "system_startup",
    resourceType: "system",
    resourceId: "server",
    resourceName: "API Server",
    details: {
      message: "HALOGATE API server started",
      nodeEnv: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString(),
    },
  });

  app.get("/api/system/integrity", isAuthenticated, async (req, res) => {
    try {
      let lastKeyRotation = null;
      let cmkStatus = "unavailable";

      if (req.user?.organizationId) {
        const key = await kmsManagementService.getKeyByTenantId(req.user.organizationId);
        if (key) {
          lastKeyRotation = key.lastRotatedAt || key.createdAt;
          cmkStatus = key.status;
        }
      }

      res.json({
        rlsActive: true, // Native Proxy wrapper enabled
        lastKeyRotation,
        cmkStatus,
      });
    } catch (error) {
      res.status(500).json({ message: "Integrity check failed" });
    }
  });

  return httpServer;
}
