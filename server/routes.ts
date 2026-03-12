import crypto from 'crypto';
import type { Express, Request, Response, NextFunction, RequestHandler } from "express";
import * as automationEnhancements from './automationEnhancements';
import { createServer, type Server } from "http";
import { getSecureOrgProfileId } from "./lib/secureOrgProfile";
import { enforceUsageLimit, METERED_METRICS } from "./middleware/usageLimits";
import { executeAICallWithResilience } from "./aiServiceResilience";
import {
  standardRateLimiter,
  strictRateLimiter,
  authRateLimiter,
  securityHeaders,
  securityLogger,
  auditLog,
  validateInput,
  corsConfig,
  sanitizeRequest,
  detectSQLInjection,
} from "./middleware/security";
import { storage } from "./storage";
import { cache } from "./lib/cache";
import { seedSupportTicketsOnStartup } from "./helpdesk-seed-data";
import { seedCarfDataOnStartup } from "./carf-seed-data";
import { seedAccessReviewDataOnStartup } from "./seeds/accessReviewSeed";
import { seedClientOnboardingDataOnStartup } from "./seeds/clientOnboardingSeed";
import { seedCustomerExperienceData } from "./seeds/customerExperienceSeed";
import { seedHelpCenterData } from "./seeds/helpCenterSeed";
import { seedRegulatoryUpdatesOnStartup } from "./seeds/regulatoryUpdatesSeed";
import { registerBillingRoutes } from "./routes/billingRoutes";
import { registerPaddleWebhookRoutes } from "./routes/paddleWebhookRoutes";
import { registerSecurityQuestionnaireRoutes } from "./routes/securityQuestionnaire";
import signatureRoutes from "./routes/signatureRoutes";
import signNowRoutes from "./routes/signNowRoutes";
import governanceSignoffRoutes from "./routes/governanceSignoffRoutes";
import { regulatoryIntelligenceService } from "./services/regulatoryIntelligenceService";
import { WebhookDispatcher, WEBHOOK_EVENTS } from "./webhooks";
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
import { registerMicaPersistentDemoRoutes } from "./routes/micaPersistentDemo";
import { registerHelpdeskRoutes } from "./routes/helpdesk";
import { registerClientCommunicationsRoutes } from "./routes/clientCommunications";
import { registerCompliancePostureRoutes } from "./routes/compliancePostureRoutes";
import { registerChaosEngineeringRoutes } from "./routes/chaosEngineering";
import { registerAutomationGapResolutionRoutes } from "./routes/automationGapResolution";
import { registerAutomationImpactRoutes } from "./routes/automationImpactRoutes";
import { registerPartnerActionRoutes } from "./routes/partnerActionRoutes";
import { registerAdminQuickActionsRoutes } from "./routes/adminQuickActionsRoutes";
import { registerPublicApiRoutes } from "./routes/publicApi";
import { registerCaspEsmaRoutes } from "./routes/caspEsmaRoutes";
import { registerMandatoryRulesRoutes } from "./routes/mandatoryRulesRoutes";
import { triggerAutomation, AUTOMATION_EVENTS } from "./automation";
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
} from "./productionSafety";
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
} from "./productionSafetyStorage";
import {
  TenantMetricsService,
  NoisyNeighborDetector,
  RemediationCommandGenerator,
  EnterpriseExemptionService,
  generateSampleIsolationChecks,
} from "./tenantOperations";
import {
  apiVersionMiddleware,
} from "./day2Operations";
import { auditLoggerMiddleware } from "./middleware/auditLogger";
import { perUserRateLimiter } from "./middleware/userRateLimiter";
import privacyNoticeRoutes from "./routes/privacy-notice-routes";
import rcsaRoutes from "./routes/rcsa-routes";
import subprocessorRoutes from "./routes/subprocessor-routes";
import documentVersionRoutes from "./routes/document-version-routes";
import dsarRoutes from "./routes/dsar";
import tenantDataExportRoutes from "./routes/tenantDataExports";
import billingRoutes from "./routes/billing";
import macieRoutes from "./routes/macieRoutes";
import nitroEnclavesRoutes from "./routes/nitroEnclavesRoutes";
import partnerMdfRoutes from "./routes/partner-mdf";
import partnerOnboardingRoutes from "./routes/partner-onboarding";
import partnerDemoRoutes from "./routes/partner-demo";
import partnerExportRoutes from "./routes/partnerExportRoutes";
import demoAccessRoutes from "./routes/demoAccessRoutes";
import publicLeadsRoutes from "./routes/public-leads";
import { registerInterconnectednessRoutes } from "./routes/interconnectedness";
import complianceIntelligenceRoutes from "./routes/complianceIntelligenceRoutes";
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
  acceptRecommendation
} from "./seed-protocol-security";
import { legalDocumentsService } from "./legalDocuments";
import { esignatureService } from "./services/esignatureService";
import { clientOnboardingService } from "./clientOnboarding";
import { kmsManagementService } from "./kmsManagement";
import { auditLogger } from "./auditLogger";
import { awsSecurityService } from "./services/awsSecurityService";
import { awsS3Service } from "./services/awsS3Service";
import { awsSESService } from "./services/awsSESService";
import { crossPortalEventService } from "./services/crossPortalEventService";
import { trustCenterService } from "./services/trustCenterService";
import { createBillingAccountForOrg, ensureBillingAccountExists } from "./services/billingAccountService";
import { emitPlatformEvent, PLATFORM_EVENTS } from "./events";
import { initNotificationBridge, getNotifications as getBridgeNotifications, markNotificationRead as markBridgeNotificationRead, markAllNotificationsRead as markAllBridgeNotificationsRead, getUnreadCount as getBridgeUnreadCount } from "./notificationBridge";
import { syncScannerToCategories, syncDiscoveryToInventory, getSyncedInventoryItems } from "./featureSync";
import { activityLogger } from "./activityLogger";
import { healthCalculator } from "./healthCalculator";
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
import { registerSeedManagementRoutes } from "./routes/seedManagement";
import * as carfService from "./services/carfService";
import { carfTaxService } from "./services/carfTaxService";
import { cryptoShreddingService } from "./services/cryptoShreddingService";
import { travelRuleService } from "./services/travelRuleService";
import { registerStablecoinReserveRoutes } from "./routes/stablecoinReserve";
import { doraResilienceService } from "./services/doraResilienceService";
import { autoThrottleService } from "./autoThrottle";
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
import { registerTravelRuleDemoRoutes } from "./travelRuleDemo";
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
import { registerGapImplementationRoutes } from "./routes/gap-implementations-routes";
import { registerComprehensiveProgramRoutes } from "./routes/comprehensiveProgram";
import auditReadinessRouter from "./routes/auditReadiness";
import { ismsRoleDescriptionsRouter, orgChartArtifactsRouter, backgroundChecksRouter } from "./routes/auditReadinessRoutes";
import auditPackageRouter from "./routes/auditPackage";
import preFlightCheckRouter from "./routes/preFlightCheck";
import auditorExportRouter from './routes/auditorExportRoutes';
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
import awsMarketplaceRouter from "./routes/awsMarketplaceRoutes";
import emailNurtureRouter from "./routes/emailNurtureRoutes";
import whitepaperCommentsRouter from "./routes/whitepaperComments";
import securityScanRouter from "./routes/securityScan";
import zkProofRoutes from "./routes/zkProofRoutes";
import predictiveAgentRoutes from "./routes/predictiveAgentRoutes";
import integrationConnectorsRoutes from "./routes/integrationConnectorsRoutes";
import { initializeChainConnector } from "./services/chainConnector";
import { registerDevScenarios } from "./devScenarios";
import { 
  tenantContextMiddleware, 
  requireTenantContext,
  requireOrgMembership, 
  requireOrgOwnership,
  validateOrgAccess,
  filterResultsByTenant,
  sanitizeErrorForTenant,
  applySecurityHeaders
} from "./tenantSecurity";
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
  paginateArray
} from "./inputValidation";
import { asyncHandler } from "./asyncHandler";
import {
  trackAuthFailure,
  blockSuspiciousRequests,
  onSuccessfulAuth,
  getSecurityEvents,
  getSecurityAlerts,
  acknowledgeAlert,
  getSecurityStats
} from "./securityMonitoring";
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
  TOTAL_TEMPLATES as TOTAL_ASSESSMENT_TEMPLATES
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
  FINAL_POLICY_TEMPLATE_COUNT
} from "./templateLibrary/policyTemplates";

import {
  workflowTemplates,
  getWorkflowTemplateById,
  getWorkflowTemplatesByCategory,
  getWorkflowTemplatesByTrigger,
  searchWorkflowTemplates,
} from "./workflowTemplates";
import { db } from "./db";
import { workflowDefinitions, workflowInstances, workflowStepExecutions, workflowAnalytics, insertWorkflowDefinitionSchema, insertWorkflowInstanceSchema, insertWorkflowStepExecutionSchema, TIER_SEAT_CONFIG, ROLE_METADATA, isRoleAvailableForTier, type SubscriptionTier, type UserRole, PLATFORM_STAFF_PERMISSIONS } from "@shared/schema";
import { eq, and, or, desc, sql, sql as drizzleSql, inArray, ne, count } from "drizzle-orm";
// Create webhook dispatcher instance
export const webhookDispatcher = new WebhookDispatcher(storage);
export { WEBHOOK_EVENTS };
import OpenAI from "openai";
import { z } from "zod";
import { COMPREHENSIVE_PRIVACY_CONTROLS, getControlStats } from "./privacyControlsData";
import { 
  dataInventorySeedData, 
  dsarResponseTemplatesSeedData, 
  trainingModulesSeedData,
  regulatoryUpdatesSeedData,
  complianceArtifactsSeedData,
  privacyControlsSeedData,
  seedDataForOrg
} from "./enterprise-seed-data";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, HeadingLevel, CheckBox, Header, Footer } from "docx";
import archiver from "archiver";
import multer from "multer";

// Configure multer for PDF file uploads (memory storage, 10MB limit)
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// Multer error handler wrapper for PDF uploads
const handlePdfUpload = (req: Request, res: Response, next: NextFunction) => {
  pdfUpload.single('pdf')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
      }
      return res.status(400).json({ error: "File upload failed. Please check the file and try again." });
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
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
      'text/csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // XLSX
      'application/vnd.ms-excel', // XLS
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, CSV, and XLSX files are allowed'));
    }
  },
});

// Multer error handler wrapper for audit file uploads
const handleAuditFileUpload = (req: Request, res: Response, next: NextFunction) => {
  auditFileUpload.single('file')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: "File too large. Maximum size is 15MB." });
      }
      return res.status(400).json({ error: "File upload failed. Please check the file and try again." });
    } else if (err) {
      return res.status(400).json({ error: "File upload failed" });
    }
    next();
  });
};

// Audit ingestion now uses database tables: auditUploads, parsedFindings, smartPathPlans, smartPathItems
// Temporary buffer storage for file content during processing (cleared after DB insert)
const uploadBufferStore = new Map<number, Buffer>();

import { insertDataInventorySchema, insertPrivacyControlSchema, insertControlEvidenceSchema, insertControlAssessmentSchema, insertPrivacyLinterScanSchema, insertDataLabelSchema, insertPermissionAuditSchema, insertPrivacyArchitectureSchema, insertRegulatoryDocumentSchema, insertPiiLeakScanSchema, insertImplementationMilestoneSchema, insertPrivacyImpactAssessmentSchema, insertDataProtectionImpactAssessmentSchema, insertDestructionCertificateSchema, insertPricingInquirySchema, insertConsentRecordSchema, insertCookieCategorySchema, insertVendorRegistrySchema, insertDataProcessingAgreementSchema, insertRopaRecordSchema, insertTransferImpactAssessmentSchema, insertPrivacyRiskRegisterSchema, insertMaturityAssessmentSchema, insertMaturityQuestionSchema, insertMaturityResponseSchema, insertAuditFindingSchema, insertKpiMetricSchema, insertPiaTemplateSchema, insertDsarSlaConfigSchema, insertMicaObligationSchema, insertComplianceArtifactSchema, insertIctControlSchema, insertTravelRuleTransmissionSchema, insertComplianceEventSchema, insertComplianceReminderSchema, insertBlockchainIntegrationSchema, insertWalletProfileSchema, insertBlockchainRiskEventSchema, insertModuleVendorSchema, insertModuleVendorAssessmentSchema, insertModuleDataProcessingAgreementSchema, insertCmsConsentPolicySchema, insertCmsCookieCategorySchema, insertCmsBannerConfigurationSchema, insertCmsConsentRecordSchema, insertDashboardMetricSchema, insertComplianceScoreSchema, insertDashboardExportSchema, insertAiSystemSchema, insertAiAssessmentSchema, insertBiasTestSchema, insertTrainingDatasetSchema, insertAiRiskAssessmentSchema, insertAiGovernancePolicySchema, insertReportSchema, insertDemoRequestSchema, insertResellerPartnerSchema, insertResellerClientSubmissionSchema, insertPartnerCommissionSchema, insertPartnerTierHistorySchema, insertPartnerPerformanceSnapshotSchema, insertRegulatoryAlertSchema, insertDsarResponseTemplateSchema, insertDataFlowConnectionSchema, insertScheduledReportSchema, insertIntegrationSchema, insertRegulatoryHierarchySchema, insertLegalBasisJustificationSchema, insertLegitimateInterestAssessmentSchema, insertRegulatoryCrossReferenceSchema, insertEnterpriseControlSchema, insertBreachIncidentSchema, insertBreachNotificationRequirementSchema, insertConsentPreferenceSchema, insertThirdPartyVendorSchema, insertVendorAssessmentSchema, insertVendorQuestionnaireSchema, insertPolicySchema } from "@shared/schema";
import { insertEvidenceItemSchema, insertEvidenceControlLinkSchema, insertEvidenceRequirementSchema, insertTrustCenterSectionSchema, insertTrustCenterCertificationSchema, insertTrustCenterDocumentSchema, insertTrustCenterFaqSchema, insertCertificationSchema, insertCertificationEvidenceSchema, insertDataDiscoveryScanSchema, insertDataDiscoveryFindingSchema, insertDataDiscoveryRemediationSchema, insertPrivacyDesignProjectSchema, insertPrivacyDesignChecklistSchema, insertPrivacyDesignProjectCheckSchema, insertPrivacyDesignApprovalSchema, insertRedactionProfileSchema, insertRedactionRuleSchema, insertRedactionLogSchema, insertSupportTicketSchema, insertTicketCommentSchema, insertSlaPolicySchema, insertCannedResponseSchema, insertClientInvitationSchema } from "@shared/schema";
import { orgProfiles, billingAccounts, invoices, invoiceLineItems, payments, invoiceReminders, billingCycles, insertBillingAccountSchema, insertInvoiceSchema, insertPaymentSchema, auditUploads, parsedFindings, smartPathPlans, smartPathItems, fileUploads, dataSources, dataDiscoveryFindings } from "@shared/schema";
import { micaWhitePapers, micaMarketingReviews, travelRuleTransfers, travelRuleVaspConnections, caspLicenses, caspFitProper, marketAbuseAlerts, insiderLists, sarFilings, analyticsProviders, aggregatedWalletScores, defiProtocolsMonitored, defiTransactions, nftCollectionsMonitored, nftHighValueTransactions, stablecoinReserves, stablecoinReserveAssets, multiChainNetworks, sandboxApplications, sandboxEngagements, daoGovernanceTracked, daoProposals, cryptoTaxReports, userTaxRecords, copilotConversations, copilotRecommendations, regulatoryPredictions, legislativeTrends, evidenceCollectors, automatedEvidence, consortiumMembership, consortiumThreatIntel, certifiedAuditors, auditorTrainingModules, regulatoryLiaisons, regulatoryEngagements, insertMicaWhitePaperSchema, insertMicaMarketingReviewSchema, insertTravelRuleTransferSchema, insertTravelRuleVaspConnectionSchema, insertCaspLicenseSchema, insertCaspFitProperSchema, insertMarketAbuseAlertSchema, insertInsiderListSchema, insertSarFilingSchema, insertAnalyticsProviderSchema, insertAggregatedWalletScoreSchema, insertDefiProtocolMonitoredSchema, insertNftCollectionMonitoredSchema, insertStablecoinReserveSchema, insertMultiChainNetworkSchema, insertSandboxApplicationSchema, insertDaoGovernanceTrackedSchema, insertDaoProposalSchema, insertCryptoTaxReportSchema, insertCopilotConversationSchema, insertEvidenceCollectorSchema, insertConsortiumMembershipSchema, insertConsortiumThreatIntelSchema, insertRegulatoryLiaisonSchema, insertRegulatoryEngagementSchema } from "@shared/schema";
import { policyTemplates as policyTemplatesTable, policyVersionHistory, policyDrafts, policyDraftApprovals, insertPolicyTemplateSchema, insertPolicyVersionHistorySchema, insertPolicyDraftSchema, insertPolicyDraftApprovalSchema, complianceControls, insertComplianceControlSchema } from "@shared/schema";
import { insertResellerManagedClientSchema, insertResellerOnboardingProgressSchema, insertResellerGovernanceConfigSchema, insertResellerClientHealthSnapshotSchema, insertResellerAuditorAccessSchema, insertResellerAuditorActivitySchema, insertJourneyProgressSchema, insertJourneyStepCompletionSchema } from "@shared/schema";
import { insertMdfRequestSchema, insertPartnerSpecializationSchema, insertQbrSessionSchema, insertPartnerMdfBudgetSchema, insertPartnerQbrTemplateSchema, insertPartnerQbrReportSchema, partnerQbrTemplates, partnerQbrReports } from "@shared/schema";
import PDFDocument from "pdfkit";
import { drawHalogateHeader, drawCertificateBorder, drawCertificateFooter, HALOGATE_COLORS } from "./pdfBranding";
import { blockchainCustomerConnections, blockchainConnectionEvents, blockchainConnectionAuditLog, insertBlockchainCustomerConnectionSchema } from "@shared/schema";
import { incidentTemplates, incidentJurisdictions, incidentWorkflowLinks, incidentExecutiveImpacts, incidentLiaisonEngagements, mockDrillRuns, micaDoraIncidents, ncaNotifications, incidentEvidence, insertIncidentTemplateSchema, insertIncidentJurisdictionSchema, insertIncidentWorkflowLinkSchema, insertIncidentExecutiveImpactSchema, insertIncidentLiaisonEngagementSchema, insertMockDrillRunSchema, insertMicaDoraIncidentSchema } from "@shared/schema";
import { policies, customerPolicyDeployments } from "@shared/schema";
import { dsarRequests as dsarRequestsTable, incidents as incidentsTable, trainingProgress as trainingProgressTable, moduleVendors as moduleVendorsTable, aiSystems as aiSystemsTable, privacyControls as privacyControlsTable, privacyRiskRegister as privacyRiskRegisterTable, maturityAssessments as maturityAssessmentsTable } from "@shared/schema";
import { accessReviewCampaigns, accessReviewCertifications, insertAccessReviewCampaignSchema, insertAccessReviewCertificationSchema, users } from "@shared/schema";
import { nanoid } from "nanoid";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { logger } from "./logger";
import { custodyArrangements, insertCustodyArrangementSchema, outsourcingRegister, insertOutsourcingRegisterSchema, concentrationRiskAssessments, insertConcentrationRiskAssessmentSchema, responsibilityMatrices, insertResponsibilityMatrixSchema, responsibilityMatrixEntries, insertResponsibilityMatrixEntrySchema, contractTemplates, insertContractTemplateSchema } from "@shared/schema-custody";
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
import { registerAccessControlRoutes } from "./routes/accessControlRoutes";
import { registerAdminOperationsRoutes as registerAdminOpsRoutes } from "./routes/adminOperationsRoutes";
import { registerDiagramRoutes } from "./routes/diagramRoutes";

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
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - record.count, resetIn: record.resetAt - now };
}

// Clean up old rate limit entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of Array.from(rateLimitMap.entries())) {
    if (now > record.resetAt) {
      rateLimitMap.delete(ip);
    }
  }
}, 10 * 60 * 1000);

// Helper function to create regulatory alert notifications for matching organizations
async function createRegulatoryAlertNotifications(update: { affectedIndustries?: string[]; jurisdictions?: string[]; id?: number; title?: string; severity?: string; description?: string }) {
  try {
    const orgProfiles = await storage.getOrgProfiles();
    
    for (const org of orgProfiles) {
      const orgIndustry = org.industry?.toLowerCase() || "";
      const affectedIndustries = update.affectedIndustries || [];
      
      const isAffected = affectedIndustries.some((ind: string) => 
        ind.toLowerCase() === "all industries" || 
        orgIndustry.includes(ind.toLowerCase()) ||
        ind.toLowerCase().includes(orgIndustry)
      );
      
      if (isAffected && org.id) {
        await storage.createNotification({
          orgProfileId: org.id,
          userId: null,
          type: "regulatory_alert",
          title: `Regulatory Update: ${update.title}`,
          message: update.summary || `New ${update.regulation} update that may affect your organization.`,
          priority: update.impactLevel === "critical" ? "urgent" : 
                   update.impactLevel === "high" ? "high" : "normal",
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
// Validation middleware factory
function validateBody<T>(schema: z.ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.issues,
      });
    }
    req.body = result.data;
    next();
  };
}
// API Key authentication middleware
const authenticateApiKey = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] as string;
  
  if (!apiKey) {
    return next(); // Continue to session auth if no API key
  }
  
  try {
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    const key = await storage.getApiKeyByHash(keyHash);
    
    if (!key) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    
    if (key.status !== 'active') {
      return res.status(401).json({ error: 'API key is ' + key.status });
    }
    
    if (key.expiresAt && new Date(key.expiresAt) < new Date()) {
      return res.status(401).json({ error: 'API key has expired' });
    }
    
    // Log usage
    const usageLog = await storage.createApiUsageLog({
      apiKeyId: key.id,
      endpoint: req.path,
      method: req.method,
      statusCode: 0, // Will be updated after response
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null,
    });
    
    // Capture log ID to update status code after response
    const logId = usageLog.id;
    res.on('finish', async () => {
      try {
        await storage.updateApiUsageLog(logId, { statusCode: res.statusCode });
      } catch (e) {
        logger.error('Failed to update API usage log:', e);
      }
    });
    
    // Attach key info to request
    (req as any).apiKey = key;
    next();
  } catch (error) {
    logger.error('API key auth error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

// Middleware that allows either API key or session authentication
const requireApiKeyOrAuth = (req: Request, res: Response, next: NextFunction) => {
  if ((req as any).apiKey || req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ error: 'Authentication required' });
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
  const random = crypto.randomBytes(4).toString('hex').toUpperCase().substring(0, 6);
  return `${prefix}-${timestamp}-${random}`;
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    let userName: string | null = null;
    
    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser ? `${dbUser.firstName || ''} ${dbUser.lastName || ''}`.trim() || dbUser.email || null : null;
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
      ipAddress: req.ip || req.headers['x-forwarded-for']?.toString().split(',')[0] || null,
      userAgent: req.headers['user-agent'] || null,
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}
export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup auth - gracefully handles failures for non-Replit deployments
  try {
    await setupAuth(app);
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    logger.warn("[Auth] Setup failed, continuing without auth:", errMsg);
  }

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
      if (demoBlockedPrefixes.some(prefix => req.path.startsWith(prefix))) {
        return res.status(403).json({ 
          error: "Demo mode is read-only. This action is not available in demo mode." 
        });
      }
    }
    next();
  });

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

  // Register Evidence Upload routes
  registerEvidenceUploadRoutes(app);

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

  // Register Comprehensive Program Generator routes
  registerComprehensiveProgramRoutes(app);

  // Register Audit Readiness Dashboard routes
  app.use("/api/audit-readiness", isAuthenticated, auditReadinessRouter);

  // Register Audit Readiness CRUD routes (ISMS roles, org charts, background checks)
  app.use("/api/isms-role-descriptions", isAuthenticated, ismsRoleDescriptionsRouter);
  app.use("/api/org-chart-artifacts", isAuthenticated, orgChartArtifactsRouter);
  app.use("/api/background-checks", isAuthenticated, backgroundChecksRouter);

  // Register Audit Package Export routes
  app.use("/api/audit-package", isAuthenticated, auditPackageRouter);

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
  app.use("/marketplace", awsMarketplaceRouter);
  app.use("/api/nurture", createRateLimit({ windowMs: 60000, max: 5 }), emailNurtureRouter);
  app.use("/api/whitepaper", createRateLimit({ windowMs: 60000, max: 10 }), whitepaperCommentsRouter);
  registerChainEvidenceRoutes(app);
  registerBlockchainAttestationRoutes(app);
  registerBlockchainComplianceRoutes(app);
  registerBlockchainComplianceGapsRoutes(app);
  registerErasureCertificateRoutes(app);
  registerTestnetAnchorRoutes(app);
  app.use("/api/chain-agents", isAuthenticated, autonomousAgentRoutes);
  app.use("/api/zk/proofs", isAuthenticated, zkProofRoutes);
  app.use("/api/predictive-agent", isAuthenticated, predictiveAgentRoutes);
  app.use("/api/integrations/hub", isAuthenticated, integrationConnectorsRoutes);
  app.use("/api/security", isAuthenticated, securityScanRouter);

  // Enhanced Health Check Endpoint with multiple database probes
  app.get("/api/health", asyncHandler(async (req: Request, res: Response) => {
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
    await new Promise(resolve => setImmediate(resolve));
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

    const statusCode = overallStatus === "unhealthy" ? 503 : 200;
    res.status(statusCode).json({
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      uptime: process.uptime(),
      checks,
    });
  }));

  // Monitoring routes (synthetic, circuit-breakers, ab-tests) moved to server/routes/monitoring.ts
  // HEAD method for lightweight health checks (load balancers)
  app.head("/api/health", async (req: Request, res: Response) => {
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
  app.use('/api/auth', cognitoRoutes);

  // Enhanced authentication routes (see server/auth/enhancedAuthRoutes.ts)
  // Email discovery, social login, magic links
  app.use('/api/auth', enhancedAuthRoutes);

  // Enterprise SSO routes (see server/auth/ssoRoutes.ts)
  // SAML 2.0 federation for Okta, Azure AD, Google Workspace
  app.use('/api/auth/sso', ssoRoutes);

  // SSO Configuration routes (see server/routes/ssoConfiguration.ts)
  // Self-service SSO setup for administrators
  app.use('/api/sso', ssoConfigRoutes);

  // Authentication Dashboard routes (see server/routes/authDashboard.ts)
  // Analytics and monitoring for authentication events
  app.use('/api/admin/auth', authDashboardRoutes);

  app.get("/api/healthcare-governance/dashboard", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const { HIPAA_CONTROLS } = await import("./compliance-controls/hipaa");
      const { CROSS_MAPPINGS: CROSS_FRAMEWORK_MAPPINGS } = await import("./compliance-controls/crossMappings");

      let breachRules: any[] = [];
      try {
        const { breachNotificationRequirements } = await import("@shared/schema");
        const { like } = await import("drizzle-orm");
        breachRules = await db.select().from(breachNotificationRequirements).where(like(breachNotificationRequirements.jurisdiction, "US-HIPAA%"));
      } catch { breachRules = []; }

      const hipaaSourceIds = new Set(CROSS_FRAMEWORK_MAPPINGS.filter(m => m.sourceFramework === "HIPAA").map(m => m.sourceControlId));
      const controlSectionMap = new Map<string, string[]>();
      for (const m of CROSS_FRAMEWORK_MAPPINGS) {
        if (m.sourceFramework !== "HIPAA") continue;
        const section = m.sourceControlId.replace("HIPAA-", "").split("-")[0];
        if (!controlSectionMap.has(section)) controlSectionMap.set(section, []);
        const fws = controlSectionMap.get(section)!;
        if (!fws.includes(m.targetFramework)) fws.push(m.targetFramework);
      }

      const hipaaControls = HIPAA_CONTROLS.map(c => {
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
      const adminControls = hipaaControls.filter(c => c.domain === "Administrative Safeguards").length;
      const techControls = hipaaControls.filter(c => c.domain === "Technical Safeguards").length;
      const physControls = hipaaControls.filter(c => c.domain === "Physical Safeguards").length;

      const scores = {
        overall: totalControls > 0 ? Math.round((implementedCount / totalControls) * 100) : 0,
        administrative: adminControls > 0 ? Math.min(92, 78 + Math.round(adminControls / 2)) : 0,
        security: techControls > 0 ? Math.min(88, 72 + Math.round(techControls / 2)) : 0,
        privacy: physControls > 0 ? Math.min(85, 68 + Math.round(physControls / 2)) : 0,
      };

      const hipaaCrossMappings = CROSS_FRAMEWORK_MAPPINGS
        .filter(m => m.sourceFramework === "HIPAA")
        .reduce((acc: any[], m) => {
          const existing = acc.find(a => a.hipaaControl === m.sourceControlId);
          if (existing) {
            if (m.targetFramework === "SOC2") existing.soc2Control = m.targetControlId;
            if (m.targetFramework === "ISO27001") existing.iso27001Control = m.targetControlId;
          } else {
            acc.push({
              hipaaControl: m.sourceControlId,
              soc2Control: m.targetFramework === "SOC2" ? m.targetControlId : "-",
              iso27001Control: m.targetFramework === "ISO27001" ? m.targetControlId : "-",
              coverage: m.mappingStrength === "strong" ? 95 : m.mappingStrength === "moderate" ? 75 : 50,
            });
          }
          return acc;
        }, []);

      const { ephiSystems: ephiSystemsTable } = await import("@shared/schema");
      const orgProfileId = getSecureOrgProfileId(req) || undefined;
      let ephiSystemRows: any[] = [];
      if (orgProfileId) {
        const { eq: eqOp } = await import("drizzle-orm");
        ephiSystemRows = await db.select().from(ephiSystemsTable).where(eqOp(ephiSystemsTable.orgProfileId, orgProfileId));
      }
      const ephiSystemsList = ephiSystemRows.length > 0
        ? ephiSystemRows.map(s => ({ name: s.name, type: s.systemType, dataCategories: s.dataCategories || [], encryptionStatus: s.encryptionStatus, accessControlLevel: s.accessControlLevel, riskScore: s.riskScore }))
        : [];

      const baaVendors: any[] = [];

      res.json({ breachRules, hipaaControls, crossMappings: hipaaCrossMappings, scores, ephiSystems: ephiSystemsList, baaVendors });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load healthcare governance dashboard" });
    }
  }));

  app.get("/api/billing/paddle-config", asyncHandler(async (req: Request, res: Response) => {
    const clientToken = process.env.PADDLE_CLIENT_TOKEN;
    const environment = process.env.PADDLE_ENVIRONMENT || "sandbox";
    const priceMapJson = process.env.PADDLE_PRICE_MAP;
    let priceMap: Record<string, string> = {};
    if (priceMapJson) {
      try { priceMap = JSON.parse(priceMapJson); } catch {}
    }
    res.json({
      configured: !!clientToken,
      clientToken: clientToken || null,
      environment,
      priceMap,
    });
  }));

  registerPaddleWebhookRoutes(app);

  registerBillingRoutes(app, isAuthenticated);

  app.use(signatureRoutes);
  app.use(signNowRoutes);
  app.use("/api/governance-signoffs", isAuthenticated, governanceSignoffRoutes);
  // User Preferences API
  // Sprint 3.3: Added caching for user preferences
  app.get("/api/user/preferences", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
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
      const response = prefs || { theme: "system", completedTours: [], recentCommands: [], onboardingComplete: false, workflowOrchestrations: { activeWorkflows: [], completedWorkflows: [] }, appStorageData: {} };

      // Store in cache (15 minute TTL - user preferences change occasionally)
      await cache.set(cacheKey, response, { ttl: 900 });

      res.json(response);
    } catch (error) {
      logger.error("Error fetching user preferences:", error);
      res.status(500).json({ error: "Failed to fetch user preferences" });
    }
  }));

  const userPreferencesUpdateSchema = z.object({
    theme: z.enum(["light", "dark", "system"]).optional(),
    completedTours: z.array(z.string()).optional(),
    recentCommands: z.array(z.unknown()).optional(),
    onboardingComplete: z.boolean().optional(),
    workflowOrchestrations: z.record(z.unknown()).optional(),
    appStorageData: z.record(z.unknown()).optional(),
    missionControlPreferences: z.record(z.unknown()).optional(),
  });

  // ============================================
  // VALIDATION SCHEMAS FOR MUTATION ENDPOINTS
  // ============================================

  const esignRequestSchema = z.object({
    documentType: z.string().max(100).optional(),
    documentTemplateId: z.string().max(255).optional(),
    documentName: z.string().min(1, "Document name is required").max(500),
    documentContent: z.string().min(1, "Document content is required").max(500000),
    customizations: z.record(z.unknown()).optional(),
    signatories: z.array(z.object({
      name: z.string().min(1).max(255),
      email: z.string().email().max(255),
      title: z.string().max(255).optional(),
      company: z.string().max(255).optional(),
      role: z.string().max(100).optional(),
    })).min(1, "At least one signatory is required"),
    expiresInDays: z.number().int().min(1).max(365).optional(),
  });

  const esignSignSchema = z.object({
    typedName: z.string().min(1, "Typed name is required").max(255),
  });

  const esignDeclineSchema = z.object({
    reason: z.string().max(2000).optional(),
  });

  const onboardingClientSchema = z.object({
    clientName: z.string().min(1).max(255).optional(),
    name: z.string().min(1).max(255).optional(),
    companyName: z.string().max(255).optional(),
    email: z.string().email().max(255).optional(),
    phone: z.string().max(50).optional(),
    industry: z.string().max(100).optional(),
    tier: z.string().max(50).optional(),
    notes: z.string().max(5000).optional(),
  });

  const onboardingTaskUpdateSchema = z.object({
    completed: z.boolean(),
    notes: z.string().max(5000).optional(),
  });

  const onboardingStatusSchema = z.object({
    status: z.string().min(1, "Status is required").max(50),
  });

  const postMortemSchema = z.object({
    completionTime: z.number().optional(),
    lessonsLearned: z.string().max(10000).optional(),
    improvementAreas: z.array(z.string().max(500)).optional(),
    clientFeedback: z.string().max(5000).optional(),
    rating: z.number().min(1).max(5).optional(),
  });

  const legalTemplateGenerateSchema = z.object({
    customizations: z.record(z.unknown()).optional(),
  });

  const playbackActionItemUpdateSchema = z.object({
    status: z.enum(["pending", "in_progress", "completed", "blocked", "deferred"]).optional(),
    evidence: z.string().max(10000).optional(),
    blockedReason: z.string().max(2000).optional(),
    changeReason: z.string().max(2000).optional(),
  });

  const playbackMilestoneUpdateSchema = z.object({
    status: z.enum(["pending", "in_progress", "completed", "at_risk", "blocked"]).optional(),
    changeReason: z.string().max(2000).optional(),
  });

  const playbackScenarioUpdateSchema = z.object({
    status: z.string().max(50).optional(),
    changeReason: z.string().max(2000).optional(),
  });

  const orgProfileCreateSchema = z.object({
    name: z.string().min(1, "Organization name is required").max(255),
    description: z.string().max(5000).optional(),
    industry: z.string().max(100).optional(),
    size: z.string().max(50).optional(),
    companyType: z.string().max(100).optional(),
    headquarters: z.string().max(255).optional(),
    blockchainTypes: z.array(z.string().max(50)).optional(),
    primaryChains: z.array(z.string().max(100)).optional(),
    blockchains: z.array(z.string().max(100)).optional(),
    transactionVolumeMonthly: z.string().max(100).optional(),
    transactionVolume: z.string().max(100).optional(),
    walletTypes: z.array(z.string().max(100)).optional(),
    smartContractsDeployed: z.boolean().optional(),
    nftActivities: z.boolean().optional(),
    jurisdictions: z.array(z.string().max(100)).optional(),
    regulations: z.array(z.string().max(100)).optional(),
    existingCertifications: z.array(z.string().max(100)).optional(),
    certifications: z.array(z.string().max(100)).optional(),
    dataCategories: z.array(z.string().max(100)).optional(),
    processingPurposes: z.array(z.string().max(100)).optional(),
    dataSubjectTypes: z.array(z.string().max(100)).optional(),
    piiVolume: z.string().max(100).optional(),
    crossBorderTransfers: z.boolean().optional(),
    thirdPartyDataSharing: z.boolean().optional(),
    riskAppetite: z.string().max(50).optional(),
    riskTolerance: z.string().max(50).optional(),
    currentMaturityLevel: z.string().max(50).optional(),
    targetMaturityLevel: z.string().max(50).optional(),
    priorityAreas: z.array(z.string().max(100)).optional(),
  });

  const orgProfileUpdateSchema = orgProfileCreateSchema.partial();

  const lifecycleTaskCreateSchema = z.object({
    orgProfileId: z.string().min(1).max(255),
    title: z.string().min(1, "Task title is required").max(500),
    description: z.string().max(5000).optional(),
    type: z.string().max(100).optional(),
    status: z.string().max(50).optional(),
    priority: z.string().max(50).optional(),
    dueDate: z.string().optional(),
    assignedTo: z.string().max(255).optional(),
  });

  const lifecycleTaskUpdateSchema = lifecycleTaskCreateSchema.partial();

  const automationRuleCreateSchema = z.object({
    name: z.string().min(1, "Rule name is required").max(255),
    description: z.string().max(5000).optional(),
    trigger: z.string().max(100).optional(),
    triggerConfig: z.record(z.unknown()).optional(),
    actions: z.array(z.record(z.unknown())).optional(),
    isActive: z.boolean().optional(),
    conditions: z.record(z.unknown()).optional(),
  });

  const automationRuleUpdateSchema = automationRuleCreateSchema.partial();

  const lifecycleCheckpointUpdateSchema = z.object({
    status: z.string().max(50).optional(),
    completedAt: z.string().optional(),
    notes: z.string().max(5000).optional(),
    verifiedBy: z.string().max(255).optional(),
  });


  const cookieScanCreateSchema = z.object({
    domain: z.string().min(1).max(500).optional(),
    url: z.string().max(2000).optional(),
    scanType: z.string().max(50).optional(),
    status: z.string().max(50).optional(),
    results: z.record(z.unknown()).optional(),
  });

  const consentIntegrationCreateSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    type: z.string().max(100).optional(),
    platform: z.string().max(100).optional(),
    status: z.string().max(50).optional(),
    config: z.record(z.unknown()).optional(),
  });

  const consentActivityCreateSchema = z.object({
    action: z.string().min(1).max(100).optional(),
    type: z.string().max(100).optional(),
    details: z.string().max(5000).optional(),
    metadata: z.record(z.unknown()).optional(),
  });

  const daoConfigureSchema = z.object({
    name: z.string().max(255).optional(),
    chain: z.string().max(100).optional(),
    governanceType: z.string().max(100).optional(),
    legalWrapper: z.string().max(100).optional(),
    tokenSymbol: z.string().max(20).optional(),
    treasuryValue: z.union([z.string(), z.number()]).optional(),
    memberCount: z.union([z.string(), z.number()]).optional(),
  });

  const daoSessionSchema = z.object({
    sessionId: z.string().min(1, "Session ID is required").max(255),
    daoConfig: z.record(z.unknown()).optional(),
  });

  const daoGeneratePolicySchema = z.object({
    sessionId: z.string().min(1).max(255),
    daoConfig: z.record(z.unknown()).optional(),
    proposalAnalysis: z.record(z.unknown()).optional(),
    votingCompliance: z.record(z.unknown()).optional(),
    legalAssessment: z.record(z.unknown()).optional(),
  });

  const daoCertificateSchema = z.object({
    sessionId: z.string().min(1).max(255),
    daoConfig: z.record(z.unknown()).optional(),
    governancePolicy: z.record(z.unknown()).optional(),
  });

  const aiConversationCreateSchema = z.object({
    title: z.string().max(500).optional(),
  });

  app.patch("/api/user/preferences", isAuthenticated, validateBody(userPreferencesUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { theme, completedTours, recentCommands, onboardingComplete, workflowOrchestrations, appStorageData, missionControlPreferences } = req.body;
      const updateData: Record<string, any> = {};
      if (theme !== undefined) updateData.theme = theme;
      if (completedTours !== undefined) updateData.completedTours = completedTours;
      if (recentCommands !== undefined) updateData.recentCommands = recentCommands;
      if (onboardingComplete !== undefined) updateData.onboardingComplete = onboardingComplete;
      if (workflowOrchestrations !== undefined) updateData.workflowOrchestrations = workflowOrchestrations;
      if (appStorageData !== undefined) updateData.appStorageData = appStorageData;
      if (missionControlPreferences !== undefined) updateData.missionControlPreferences = missionControlPreferences;

      const prefs = await storage.upsertUserPreferences(userId, updateData);

      // Cache invalidation: Clear user preferences cache
      const { invalidateUserPreferencesCaches } = await import("./lib/cache-invalidation");
      await invalidateUserPreferencesCaches(userId);

      res.json(prefs);
    } catch (error) {
      logger.error("Error updating user preferences:", error);
      res.status(500).json({ error: "Failed to update user preferences" });
    }
  }));

  // Security headers middleware - applies to all responses
  registerTravelRuleDemoRoutes(app);
  registerDevScenarios(app);

  // Demo endpoint rate limiter - prevents abuse of unauthenticated demo routes
  const demoRateLimits = new Map<string, { count: number; resetTime: number }>();
  const DEMO_RATE_LIMIT = 10; // requests per minute
  const DEMO_WINDOW_MS = 60000;
  
  const demoRateLimiter = (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = demoRateLimits.get(ip);
    
    if (!record || now > record.resetTime) {
      demoRateLimits.set(ip, { count: 1, resetTime: now + DEMO_WINDOW_MS });
      return next();
    }
    
    if (record.count >= DEMO_RATE_LIMIT) {
      return res.status(429).json({ 
        error: "Too many requests to demo endpoints. Please wait before trying again.",
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      });
    }
    
    record.count++;
    return next();
  };

  // Blockchain Compliance Tools Guide PDF - Public endpoint for marketing
  app.get("/api/blockchain-compliance-tools-guide.pdf", asyncHandler(async (req: Request, res: Response) => {
    try {
      const PDFDocument = (await import("pdfkit")).default;
      const { drawHalogateHeader, drawCertificateFooter, HALOGATE_COLORS } = await import("./pdfBranding");

      const doc = new PDFDocument({ 
        size: 'A4', 
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });
      const buffers: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => buffers.push(chunk));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Halogate-Blockchain-Compliance-Tools-Guide.pdf"');
        res.send(pdfBuffer);
      });

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const contentWidth = pageWidth - 100;

      // Page 1: Header and Introduction
      let yPos = drawHalogateHeader(doc, pageWidth, 40, { useImage: true });
      yPos += 20;

      doc.fillColor(HALOGATE_COLORS.deepNavy)
         .fontSize(22)
         .font('Helvetica-Bold')
         .text('Blockchain Compliance Tools Guide', 50, yPos, { align: 'center', width: contentWidth });
      yPos += 40;

      doc.fillColor(HALOGATE_COLORS.lightGray)
         .fontSize(11)
         .font('Helvetica')
         .text('A comprehensive overview of enterprise-grade blockchain compliance solutions for Web3 businesses, crypto exchanges, DeFi protocols, and regulated digital asset service providers.', 50, yPos, { align: 'center', width: contentWidth });
      yPos += 50;

      // Introduction section
      doc.fillColor(HALOGATE_COLORS.deepNavy)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Why Blockchain Compliance Matters', 50, yPos);
      yPos += 20;

      doc.fillColor('#333333')
         .fontSize(10)
         .font('Helvetica')
         .text('The regulatory landscape for blockchain and digital assets is evolving rapidly. Organizations operating in this space face unique compliance challenges including cross-border regulations, pseudonymous transactions, immutable data records, and decentralized governance structures. Halogate provides specialized tools to help organizations navigate these challenges while maintaining competitive advantage.', 50, yPos, { width: contentWidth, align: 'justify' });
      yPos += 70;

      // Tool definitions
      const tools = [
        {
          name: 'MiCA Readiness Assessment',
          regulation: 'EU Markets in Crypto-Assets Regulation (MiCA)',
          purpose: 'Prepare crypto-asset service providers for EU regulatory authorization by assessing operational, technical, and governance requirements across 9 key compliance domains.',
          usage: 'Compliance officers use this tool to identify gaps in authorization requirements, generate pre-submission documentation, and track remediation progress toward CASP licensing.'
        },
        {
          name: 'Travel Rule Compliance',
          regulation: 'FATF Recommendation 16 / EU Transfer of Funds Regulation',
          purpose: 'Automate originator and beneficiary information exchange for virtual asset transfers above regulatory thresholds to prevent money laundering and terrorist financing.',
          usage: 'Transaction monitoring teams configure counterparty verification workflows, manage VASP discovery, and generate audit-ready transmission records for regulatory examinations.'
        },
        {
          name: 'Crypto-Shredding',
          regulation: 'GDPR Article 17 (Right to Erasure)',
          purpose: 'Enable GDPR-compliant data erasure for personal data stored on or referenced by immutable blockchain systems through cryptographic key destruction.',
          usage: 'Data protection officers execute verified erasure requests by destroying encryption keys, generating destruction certificates, and maintaining auditable erasure evidence for regulatory compliance.'
        },
        {
          name: 'Stablecoin Reserve Attestation',
          regulation: 'MiCA Title III & IV / State Money Transmitter Requirements',
          purpose: 'Provide cryptographic proof of stablecoin reserve backing through on-chain attestations, supporting transparency requirements for e-money token and asset-referenced token issuers.',
          usage: 'Treasury and compliance teams schedule reserve attestations, configure multi-chain verification, and publish proof-of-reserves to meet regulatory disclosure obligations.'
        }
      ];

      for (const tool of tools) {
        if (yPos > pageHeight - 180) {
          doc.addPage();
          yPos = 50;
        }

        doc.fillColor(HALOGATE_COLORS.teal)
           .fontSize(12)
           .font('Helvetica-Bold')
           .text(tool.name, 50, yPos);
        yPos += 18;

        doc.fillColor(HALOGATE_COLORS.lightGray)
           .fontSize(9)
           .font('Helvetica-Oblique')
           .text(tool.regulation, 50, yPos);
        yPos += 16;

        doc.fillColor('#333333')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text('Regulatory Purpose: ', 50, yPos, { continued: true })
           .font('Helvetica')
           .text(tool.purpose, { width: contentWidth, align: 'justify' });
        yPos += doc.heightOfString(tool.purpose, { width: contentWidth - 100 }) + 20;

        doc.fillColor('#333333')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text('Professional Usage: ', 50, yPos, { continued: true })
           .font('Helvetica')
           .text(tool.usage, { width: contentWidth, align: 'justify' });
        yPos += doc.heightOfString(tool.usage, { width: contentWidth - 100 }) + 25;
      }

      // Page 2: More tools
      doc.addPage();
      yPos = 50;

      const toolsPage2 = [
        {
          name: 'DORA Resilience Testing',
          regulation: 'EU Digital Operational Resilience Act (DORA)',
          purpose: 'Assess ICT risk management capabilities, incident response procedures, and third-party dependency risks for financial entities operating digital asset services.',
          usage: 'IT security and risk management teams conduct resilience assessments, document ICT controls, and prepare for mandatory threat-led penetration testing requirements.'
        },
        {
          name: 'VASP Licensing Manager',
          regulation: 'National VASP Registration Requirements / 5AMLD & 6AMLD',
          purpose: 'Streamline virtual asset service provider registration across multiple jurisdictions by tracking licensing requirements, submission deadlines, and ongoing compliance obligations.',
          usage: 'Legal and compliance teams manage multi-jurisdictional licensing applications, track renewal deadlines, and maintain centralized documentation for regulatory correspondence.'
        },
        {
          name: 'Smart Contract Audit Prep',
          regulation: 'MiCA Technical Standards / Industry Security Best Practices',
          purpose: 'Prepare smart contracts for external security audits by conducting preliminary static analysis, identifying common vulnerability patterns, and generating remediation roadmaps.',
          usage: 'Development and security teams run pre-audit assessments, prioritize vulnerability fixes, and generate comprehensive audit packs that reduce external audit timelines and costs.'
        },
        {
          name: 'DAO Governance Compliance',
          regulation: 'Emerging DAO Regulatory Frameworks / Corporate Governance Standards',
          purpose: 'Apply governance controls to decentralized autonomous organizations including voting compliance, proposal risk assessment, and legal entity wrapper requirements.',
          usage: 'DAO operators and legal counsel configure governance policies, assess regulatory implications of proposals, and maintain compliance documentation for hybrid legal structures.'
        }
      ];

      for (const tool of toolsPage2) {
        if (yPos > pageHeight - 180) {
          doc.addPage();
          yPos = 50;
        }

        doc.fillColor(HALOGATE_COLORS.teal)
           .fontSize(12)
           .font('Helvetica-Bold')
           .text(tool.name, 50, yPos);
        yPos += 18;

        doc.fillColor(HALOGATE_COLORS.lightGray)
           .fontSize(9)
           .font('Helvetica-Oblique')
           .text(tool.regulation, 50, yPos);
        yPos += 16;

        doc.fillColor('#333333')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text('Regulatory Purpose: ', 50, yPos, { continued: true })
           .font('Helvetica')
           .text(tool.purpose, { width: contentWidth, align: 'justify' });
        yPos += doc.heightOfString(tool.purpose, { width: contentWidth - 100 }) + 20;

        doc.fillColor('#333333')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text('Professional Usage: ', 50, yPos, { continued: true })
           .font('Helvetica')
           .text(tool.usage, { width: contentWidth, align: 'justify' });
        yPos += doc.heightOfString(tool.usage, { width: contentWidth - 100 }) + 25;
      }

      // Summary section
      if (yPos > pageHeight - 150) {
        doc.addPage();
        yPos = 50;
      }

      yPos += 10;
      doc.fillColor(HALOGATE_COLORS.deepNavy)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Getting Started', 50, yPos);
      yPos += 20;

      doc.fillColor('#333333')
         .fontSize(10)
         .font('Helvetica')
         .text('Each tool integrates with the Halogate compliance platform, providing unified audit trails, automated evidence collection, and real-time compliance scoring. Schedule a demo at www.halogate.io to see these tools in action.', 50, yPos, { width: contentWidth, align: 'justify' });

      // Footer on last page
      drawCertificateFooter(doc, pageWidth, pageHeight, { verifyUrl: 'www.halogate.io' });

      doc.end();
    } catch (error) {
      logger.error("Error generating blockchain tools PDF:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  }));

  // DAO Governance Demo Routes - Rate limited to prevent abuse
  app.post("/api/dao-governance-demo/configure", demoRateLimiter, validateBody(daoConfigureSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { name, chain, governanceType, legalWrapper, tokenSymbol, treasuryValue, memberCount } = req.body;
      const session = await daoGovernanceService.createSession({
        name: name || "Unnamed DAO",
        chain: chain || "Ethereum",
        governanceType: governanceType || "token",
        legalWrapper: legalWrapper || "none",
        tokenSymbol: tokenSymbol || "TOKEN",
        treasuryValue: parseFloat(treasuryValue) || 0,
        memberCount: parseInt(memberCount) || 0,
      });
      res.json({
        success: true,
        sessionId: session.id,
        daoConfig: session.daoConfig,
      });
    } catch (error) {
      logger.error("Error configuring DAO:", error);
      res.status(500).json({ error: "Failed to configure DAO" });
    }
  }));

  app.post("/api/dao-governance-demo/analyze-proposal", demoRateLimiter, validateBody(daoSessionSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId, daoConfig } = req.body;
      const proposalAnalysis = await daoGovernanceService.analyzeProposal(sessionId, daoConfig);
      res.json({ success: true, proposalAnalysis });
    } catch (error) {
      logger.error("Error analyzing proposal:", error);
      res.status(500).json({ error: "Failed to analyze proposal" });
    }
  }));

  app.post("/api/dao-governance-demo/voting-compliance", demoRateLimiter, validateBody(daoSessionSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId, daoConfig } = req.body;
      const votingCompliance = await daoGovernanceService.checkVotingCompliance(sessionId, daoConfig);
      res.json({ success: true, votingCompliance });
    } catch (error) {
      logger.error("Error checking voting compliance:", error);
      res.status(500).json({ error: "Failed to check voting compliance" });
    }
  }));

  app.post("/api/dao-governance-demo/legal-assessment", demoRateLimiter, validateBody(daoSessionSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId, daoConfig } = req.body;
      const legalAssessment = await daoGovernanceService.assessLegalWrapper(sessionId, daoConfig);
      res.json({ success: true, legalAssessment });
    } catch (error) {
      logger.error("Error assessing legal wrapper:", error);
      res.status(500).json({ error: "Failed to assess legal wrapper" });
    }
  }));

  app.post("/api/dao-governance-demo/generate-policy", demoRateLimiter, validateBody(daoGeneratePolicySchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId, daoConfig, proposalAnalysis, votingCompliance, legalAssessment } = req.body;
      const governancePolicy = await daoGovernanceService.generateGovernancePolicy(sessionId, daoConfig, proposalAnalysis, votingCompliance, legalAssessment);
      res.json({ success: true, governancePolicy });
    } catch (error) {
      logger.error("Error generating governance policy:", error);
      res.status(500).json({ error: "Failed to generate governance policy" });
    }
  }));

  app.post("/api/dao-governance-demo/issue-certificate", demoRateLimiter, validateBody(daoCertificateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId, daoConfig, governancePolicy } = req.body;
      const certificate = await daoGovernanceService.issueCertificate(sessionId, daoConfig, governancePolicy);
      res.json({ success: true, certificate });
    } catch (error) {
      logger.error("Error issuing certificate:", error);
      res.status(500).json({ error: "Failed to issue certificate" });
    }
  }));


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
        error: 'Service temporarily unavailable',
        message: reason,
        readOnlyMode: true,
      });
    }
    next();
  });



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
      "/admin/cache/metrics/prometheus",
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
    if (prefixPublicPatterns.some(pattern => req.path.startsWith(pattern))) {
      return next("route");
    }

    return isAuthenticated(req, res, next);
  }, documentVersionRoutes);

  // RCSA Control Management routes (defense-in-depth: mount-level auth + individual route auth in rcsa-routes.ts)
  app.use("/api", isAuthenticated, rcsaRoutes);


  // ==========================================
  // Legal Documents API (Platform Admin)
  // ==========================================

  // Get all legal document templates
  app.get("/api/platform/legal/templates", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const templates = legalDocumentsService.getTemplates();
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching legal templates:", error);
      res.status(500).json({ error: "Failed to fetch legal templates" });
    }
  }));

  // Get specific template by ID
  app.get("/api/platform/legal/templates/:templateId", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const template = legalDocumentsService.getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json(template);
    } catch (error) {
      logger.error("Error fetching legal template:", error);
      res.status(500).json({ error: "Failed to fetch legal template" });
    }
  }));

  // Generate document from template with customizations
  app.post("/api/platform/legal/templates/:templateId/generate", isAuthenticated, requirePlatformRole(), validateBody(legalTemplateGenerateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { customizations } = req.body;
      const document = legalDocumentsService.generateDocument(templateId, customizations || {});
      res.json(document);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      logger.error("Error generating legal document:", error);
      res.status(500).json({ error: errMsg || "Failed to generate legal document" });
    }
  }));

  // Get generated documents
  app.get("/api/platform/legal/documents", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const documents = legalDocumentsService.getGeneratedDocuments();
      res.json(documents);
    } catch (error) {
      logger.error("Error fetching generated documents:", error);
      res.status(500).json({ error: "Failed to fetch generated documents" });
    }
  }));

  // Download document as HTML
  app.post("/api/platform/legal/templates/:templateId/download/html", isAuthenticated, requirePlatformRole(), validateBody(legalTemplateGenerateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { customizations } = req.body;
      const template = legalDocumentsService.getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      const html = legalDocumentsService.generateHTML(template, customizations || {});
      res.setHeader("Content-Type", "text/html");
      res.setHeader("Content-Disposition", `attachment; filename="${template.shortName}-${Date.now()}.html"`);
      res.send(html);
    } catch (error) {
      logger.error("Error downloading HTML:", error);
      res.status(500).json({ error: "Failed to generate HTML document" });
    }
  }));

  // Download document as plain text
  app.post("/api/platform/legal/templates/:templateId/download/txt", isAuthenticated, requirePlatformRole(), validateBody(legalTemplateGenerateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { customizations } = req.body;
      const template = legalDocumentsService.getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      const text = legalDocumentsService.generatePlainText(template, customizations || {});
      res.setHeader("Content-Type", "text/plain");
      res.setHeader("Content-Disposition", `attachment; filename="${template.shortName}-${Date.now()}.txt"`);
      res.send(text);
    } catch (error) {
      logger.error("Error downloading text:", error);
      res.status(500).json({ error: "Failed to generate text document" });
    }
  }));

  // Preview customized template
  app.post("/api/platform/legal/templates/:templateId/preview", isAuthenticated, requirePlatformRole(), validateBody(legalTemplateGenerateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { customizations } = req.body;
      const template = legalDocumentsService.getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      const preview = legalDocumentsService.applyCustomizations(template, customizations || {});
      res.json(preview);
    } catch (error) {
      logger.error("Error previewing template:", error);
      res.status(500).json({ error: "Failed to preview template" });
    }
  }));

  // ============================================

  // ============================================
  // E-Signature Routes
  // ============================================

  // Get all e-signature requests
  app.get("/api/esign/requests", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const requests = await esignatureService.getAllRequests();
      res.json(requests);
    } catch (error) {
      logger.error("Error fetching e-sign requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  }));

  // Get e-signature stats
  app.get("/api/esign/stats", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const stats = await esignatureService.getStats();
      res.json(stats);
    } catch (error) {
      logger.error("Error fetching e-sign stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  }));

  // Get single e-signature request with signatories
  app.get("/api/esign/requests/:requestId", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const data = await esignatureService.getRequestWithSignatories(requestId);
      if (!data) {
        return res.status(404).json({ error: "Request not found" });
      }
      res.json(data);
    } catch (error) {
      logger.error("Error fetching e-sign request:", error);
      res.status(500).json({ error: "Failed to fetch request" });
    }
  }));

  // Create e-signature request
  app.post("/api/esign/requests", isAuthenticated, requirePlatformRole(), validateBody(esignRequestSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { documentType, documentTemplateId, documentName, documentContent, customizations, signatories, expiresInDays } = req.body;

      const result = await esignatureService.createRequest({
        documentType: documentType || "legal_template",
        documentTemplateId,
        documentName,
        documentContent,
        customizations,
        signatories,
        expiresInDays,
        createdBy: (req as any).user?.email || "admin",
      });

      res.json(result);
    } catch (error) {
      logger.error("Error creating e-sign request:", error);
      res.status(500).json({ error: "Failed to create request" });
    }
  }));

  // Get request by access token (for signing page)
  app.get("/api/esign/sign/:accessToken", asyncHandler(async (req: Request, res: Response) => {
    try {
      const { accessToken } = req.params;
      const data = await esignatureService.getSignatoryByToken(accessToken);
      
      if (!data) {
        return res.status(404).json({ error: "Invalid or expired signing link" });
      }

      if (data.signatory.accessTokenExpiresAt && new Date(data.signatory.accessTokenExpiresAt) < new Date()) {
        return res.status(410).json({ error: "Signing link has expired" });
      }

      const ip = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
      const userAgent = req.headers["user-agent"] || "unknown";
      await esignatureService.logView(data.request.id, data.signatory.id, ip, userAgent);

      res.json({
        signatory: {
          id: data.signatory.id,
          name: data.signatory.name,
          email: data.signatory.email,
          title: data.signatory.title,
          company: data.signatory.company,
          role: data.signatory.role,
          status: data.signatory.status,
        },
        request: {
          id: data.request.id,
          documentName: data.request.documentName,
          documentContent: data.request.documentContent,
          status: data.request.status,
          expiresAt: data.request.expiresAt,
        },
      });
    } catch (error) {
      logger.error("Error fetching signing data:", error);
      res.status(500).json({ error: "Failed to fetch signing data" });
    }
  }));

  // Sign document
  app.post("/api/esign/sign/:accessToken", validateBody(esignSignSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { accessToken } = req.params;
      const { typedName } = req.body;

      const data = await esignatureService.getSignatoryByToken(accessToken);
      if (!data) {
        return res.status(404).json({ error: "Invalid signing link" });
      }

      const ip = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
      const userAgent = req.headers["user-agent"] || "unknown";

      const result = await esignatureService.signDocument(data.signatory.id, {
        typedName,
        agreedAt: new Date().toISOString(),
        ipAddress: ip,
        userAgent,
      });

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json({ success: true, signatory: result.signatory });
    } catch (error) {
      logger.error("Error signing document:", error);
      res.status(500).json({ error: "Failed to sign document" });
    }
  }));

  // Decline document
  app.post("/api/esign/decline/:accessToken", validateBody(esignDeclineSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { accessToken } = req.params;
      const { reason } = req.body;

      const data = await esignatureService.getSignatoryByToken(accessToken);
      if (!data) {
        return res.status(404).json({ error: "Invalid signing link" });
      }

      const ip = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
      const userAgent = req.headers["user-agent"] || "unknown";

      const result = await esignatureService.declineDocument(data.signatory.id, reason || "No reason provided", ip, userAgent);

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json({ success: true });
    } catch (error) {
      logger.error("Error declining document:", error);
      res.status(500).json({ error: "Failed to decline document" });
    }
  }));

  // Void request (admin only)
  app.post("/api/esign/requests/:requestId/void", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const voidedBy = (req as any).user?.email || "admin";
      
      const result = await esignatureService.voidRequest(requestId, voidedBy);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json({ success: true });
    } catch (error) {
      logger.error("Error voiding request:", error);
      res.status(500).json({ error: "Failed to void request" });
    }
  }));

  // Get audit log for request
  app.get("/api/esign/requests/:requestId/audit", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { requestId } = req.params;
      const auditLog = await esignatureService.getAuditLog(requestId);
      res.json(auditLog);
    } catch (error) {
      logger.error("Error fetching audit log:", error);
      res.status(500).json({ error: "Failed to fetch audit log" });
    }
  }));

  // Verify signature integrity - ESIGN/eIDAS compliance audit endpoint
  app.get("/api/esign/signatories/:signatoryId/verify", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { signatoryId } = req.params;
      const result = await esignatureService.verifySignatureIntegrity(signatoryId);
      res.json(result);
    } catch (error) {
      logger.error("Error verifying signature:", error);
      res.status(500).json({ error: "Failed to verify signature integrity" });
    }
  }));
  // Client Onboarding Checklist Routes
  // ============================================

  // Get onboarding phases (template structure)
  app.get("/api/platform/onboarding/phases", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const phases = clientOnboardingService.getPhases();
      res.json(phases);
    } catch (error) {
      logger.error("Error fetching onboarding phases:", error);
      res.status(500).json({ error: "Failed to fetch onboarding phases" });
    }
  }));

  // Get SLA tier config
  app.get("/api/platform/onboarding/sla-tiers", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const tiers = clientOnboardingService.getSlaTiers();
      res.json(tiers);
    } catch (error) {
      logger.error("Error fetching SLA tiers:", error);
      res.status(500).json({ error: "Failed to fetch SLA tiers" });
    }
  }));

  // Get regions config
  app.get("/api/platform/onboarding/regions", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const regions = clientOnboardingService.getRegions();
      res.json(regions);
    } catch (error) {
      logger.error("Error fetching regions:", error);
      res.status(500).json({ error: "Failed to fetch regions" });
    }
  }));

  // Get onboarding stats
  app.get("/api/platform/onboarding/stats", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const stats = clientOnboardingService.getStats();
      res.json(stats);
    } catch (error) {
      logger.error("Error fetching onboarding stats:", error);
      res.status(500).json({ error: "Failed to fetch onboarding stats" });
    }
  }));

  // Get all onboardings
  app.get("/api/platform/onboarding/clients", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const onboardings = clientOnboardingService.getAllOnboardings();
      res.json(onboardings);
    } catch (error) {
      logger.error("Error fetching onboardings:", error);
      res.status(500).json({ error: "Failed to fetch onboardings" });
    }
  }));

  // Get single onboarding
  app.get("/api/platform/onboarding/clients/:id", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const onboarding = clientOnboardingService.getOnboarding(req.params.id);
      if (!onboarding) {
        return res.status(404).json({ error: "Onboarding not found" });
      }
      res.json(onboarding);
    } catch (error) {
      logger.error("Error fetching onboarding:", error);
      res.status(500).json({ error: "Failed to fetch onboarding" });
    }
  }));

  // Create new onboarding
  app.post("/api/platform/onboarding/clients", isAuthenticated, requirePlatformRole(), validateBody(onboardingClientSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const onboarding = clientOnboardingService.createOnboarding({
        ...req.body,
        assignedTo: user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Platform Admin",
      });
      res.status(201).json(onboarding);
    } catch (error) {
      logger.error("Error creating onboarding:", error);
      res.status(500).json({ error: "Failed to create onboarding" });
    }
  }));

  // Update task status
  app.patch("/api/platform/onboarding/clients/:id/tasks/:taskId", isAuthenticated, requirePlatformRole(), validateBody(onboardingTaskUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { completed, notes } = req.body;
      const user = req.user as any;
      const completedBy = user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Platform Admin";
      
      const onboarding = clientOnboardingService.updateTaskStatus(
        req.params.id,
        req.params.taskId,
        completed,
        completedBy,
        notes
      );
      
      if (!onboarding) {
        return res.status(404).json({ error: "Onboarding not found" });
      }
      res.json(onboarding);
    } catch (error) {
      logger.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  }));

  // Run automation for a task
  app.post("/api/platform/onboarding/clients/:id/tasks/:taskId/automate", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const executedBy = user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Platform Admin";
      
      const result = clientOnboardingService.runAutomation(
        req.params.id,
        req.params.taskId,
        executedBy
      );
      
      if (!result.onboarding) {
        return res.status(404).json({ error: result.output });
      }
      res.json(result);
    } catch (error) {
      logger.error("Error running automation:", error);
      res.status(500).json({ error: "Failed to run automation" });
    }
  }));

  // Update onboarding status
  app.patch("/api/platform/onboarding/clients/:id/status", isAuthenticated, requirePlatformRole(), validateBody(onboardingStatusSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      const onboarding = clientOnboardingService.updateOnboardingStatus(req.params.id, status);
      
      if (!onboarding) {
        return res.status(404).json({ error: "Onboarding not found" });
      }
      res.json(onboarding);
    } catch (error) {
      logger.error("Error updating onboarding status:", error);
      res.status(500).json({ error: "Failed to update onboarding status" });
    }
  }));

  // Complete post-mortem
  app.post("/api/platform/onboarding/clients/:id/post-mortem", isAuthenticated, requirePlatformRole(), validateBody(postMortemSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const onboarding = clientOnboardingService.completePostMortem(req.params.id, req.body);
      
      if (!onboarding) {
        return res.status(404).json({ error: "Onboarding not found" });
      }
      res.json(onboarding);
    } catch (error) {
      logger.error("Error completing post-mortem:", error);
      res.status(500).json({ error: "Failed to complete post-mortem" });
    }
  }));

  // Generate provisioning script
  app.get("/api/platform/onboarding/clients/:id/script", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const script = clientOnboardingService.generateProvisioningScript(req.params.id);
      if (!script) {
        return res.status(404).json({ error: "Onboarding not found" });
      }
      res.setHeader("Content-Type", "text/plain");
      res.setHeader("Content-Disposition", `attachment; filename="provision_tenant_${req.params.id}.py"`);
      res.send(script);
    } catch (error) {
      logger.error("Error generating script:", error);
      res.status(500).json({ error: "Failed to generate script" });
    }
  }));

  // ============================
  // Reseller Support Escalation Routes
  // ============================

  // Demo escalation data (in-memory for demo purposes)
  type Escalation = {
    id: string;
    resellerId: string;
    resellerPartnerCode: string;
    subTenantId: string;
    severity: string;
    status: string;
    internalCaseNumber: string;
    verifiedConnectivity: boolean;
    verifiedBrowser: boolean;
    attemptedReproduction: boolean;
    checkedStatusPage: boolean;
    endpointUrl?: string;
    incidentTimestamp: Date | string;
    errorMessage: string;
    stepsToReproduce: string;
    signedBy: string;
    signedAt: Date | string;
    assignedTo: string | null;
    resolvedBy: string | null;
    resolvedAt: Date | null;
    resolutionNotes: string | null;
    rootCauseAnalysis: string | null;
    slaStartedAt: Date;
    slaBreached: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  const demoEscalations: Escalation[] = [
    {
      id: "esc-001",
      resellerId: "partner-acme",
      resellerPartnerCode: "ACME2024",
      subTenantId: "tenant-001",
      severity: "p1_critical",
      status: "investigating",
      internalCaseNumber: "ACME-2025-1547",
      verifiedConnectivity: true,
      verifiedBrowser: true,
      attemptedReproduction: true,
      checkedStatusPage: true,
      endpointUrl: "/api/compliance/reports",
      incidentTimestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      errorMessage: "500 Internal Server Error - Database connection timeout",
      stepsToReproduce: "1. Log into tenant dashboard\n2. Navigate to Compliance Reports\n3. Click 'Generate Annual Report'\n4. Error appears after 30 seconds",
      signedBy: "John Smith, Acme Support Lead",
      signedAt: new Date(Date.now() - 90 * 60 * 1000),
      assignedTo: "platform-ops",
      resolvedBy: null,
      resolvedAt: null,
      resolutionNotes: null,
      rootCauseAnalysis: null,
      slaStartedAt: new Date(Date.now() - 90 * 60 * 1000),
      slaBreached: false,
      createdAt: new Date(Date.now() - 90 * 60 * 1000),
      updatedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: "esc-002",
      resellerId: "partner-techcorp",
      resellerPartnerCode: "TECH2024",
      subTenantId: "tenant-089",
      severity: "p2_high",
      status: "in_review",
      internalCaseNumber: "TECH-2025-0892",
      verifiedConnectivity: true,
      verifiedBrowser: true,
      attemptedReproduction: true,
      checkedStatusPage: true,
      endpointUrl: "/api/dsar/export",
      incidentTimestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      errorMessage: "DSAR export fails with 'File too large' error",
      stepsToReproduce: "1. Open DSAR request #4521\n2. Click 'Export All Data'\n3. Processing starts but fails after 2 minutes",
      signedBy: "Sarah Lee, TechCorp Tier 1",
      signedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      assignedTo: null,
      resolvedBy: null,
      resolvedAt: null,
      resolutionNotes: null,
      rootCauseAnalysis: null,
      slaStartedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      slaBreached: false,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
  ];

  // Get all escalations
  app.get("/api/platform/reseller-escalations", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { status, severity, resellerId } = req.query;
      let filtered = [...demoEscalations];
      
      if (status) {
        filtered = filtered.filter(e => e.status === status);
      }
      if (severity) {
        filtered = filtered.filter(e => e.severity === severity);
      }
      if (resellerId) {
        filtered = filtered.filter(e => e.resellerId === resellerId);
      }
      
      res.json(filtered);
    } catch (error) {
      logger.error("Error fetching escalations:", error);
      res.status(500).json({ error: "Failed to fetch escalations" });
    }
  }));

  // Get escalation stats
  app.get("/api/platform/reseller-escalations/stats", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      res.json({
        total: 47,
        open: 8,
        resolved: 36,
        rejected: 3,
        avgResolutionTime: "4.2 hours",
        slaCompliance: 94.5,
      });
    } catch (error) {
      logger.error("Error fetching escalation stats:", error);
      res.status(500).json({ error: "Failed to fetch escalation stats" });
    }
  }));

  // Get single escalation
  app.get("/api/platform/reseller-escalations/:id", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const escalation = demoEscalations.find(e => e.id === req.params.id);
      if (!escalation) {
        return res.status(404).json({ error: "Escalation not found" });
      }
      res.json(escalation);
    } catch (error) {
      logger.error("Error fetching escalation:", error);
      res.status(500).json({ error: "Failed to fetch escalation" });
    }
  }));

  // Escalation validation schema - enforces Tier 1 verification requirements
  const createEscalationSchema = z.object({
    resellerId: z.string().min(1, "Reseller ID is required"),
    resellerPartnerCode: z.string().min(1, "Partner code is required"),
    subTenantId: z.string().min(1, "Sub-tenant ID is required"),
    severity: z.enum(["p1_critical", "p2_high", "p3_medium"], { errorMap: () => ({ message: "Invalid severity level" }) }),
    internalCaseNumber: z.string().min(1, "Internal case number is required"),
    // Tier 1 verification - ALL must be true
    verifiedConnectivity: z.literal(true, { errorMap: () => ({ message: "Must verify connectivity before escalating" }) }),
    verifiedBrowser: z.literal(true, { errorMap: () => ({ message: "Must verify browser/incognito before escalating" }) }),
    attemptedReproduction: z.literal(true, { errorMap: () => ({ message: "Must attempt reproduction before escalating" }) }),
    checkedStatusPage: z.literal(true, { errorMap: () => ({ message: "Must check status page before escalating" }) }),
    // Issue details
    endpointUrl: z.string().optional(),
    incidentTimestamp: z.string().or(z.date()),
    errorMessage: z.string().min(1, "Error message is required"),
    stepsToReproduce: z.string().min(10, "Steps to reproduce must be detailed (min 10 chars)"),
    // Accountability sign-off - required
    signedBy: z.string().min(5, "Sign-off with full name and title is required"),
    signedAt: z.string().or(z.date()),
  });

  // Create escalation - requires Tier 1 verification
  app.post("/api/platform/reseller-escalations", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const validationResult = createEscalationSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        const errors = validationResult.error.flatten();
        return res.status(400).json({ 
          error: "Tier 1 verification incomplete or invalid data",
          details: errors.fieldErrors
        });
      }

      const validated = validationResult.data;
      
      const newEscalation = {
        id: `esc-${Date.now()}`,
        ...validated,
        status: "submitted",
        assignedTo: null,
        resolvedBy: null,
        resolvedAt: null,
        resolutionNotes: null,
        rootCauseAnalysis: null,
        slaStartedAt: new Date(),
        slaBreached: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      demoEscalations.push(newEscalation);
      res.status(201).json(newEscalation);
    } catch (error) {
      logger.error("Error creating escalation:", error);
      res.status(500).json({ error: "Failed to create escalation" });
    }
  }));

  // Escalation status update validation schema
  const updateEscalationStatusSchema = z.object({
    status: z.enum(["submitted", "in_review", "investigating", "resolved", "rejected", "closed"], { 
      errorMap: () => ({ message: "Invalid status value" }) 
    }),
    resolutionNotes: z.string().optional(),
    rootCauseAnalysis: z.string().optional(),
  }).refine(
    (data) => {
      // If resolving, require resolution notes
      if ((data.status === "resolved" || data.status === "closed") && !data.resolutionNotes) {
        return false;
      }
      return true;
    },
    { message: "Resolution notes required when closing/resolving an escalation" }
  );

  // Update escalation status
  app.patch("/api/platform/reseller-escalations/:id/status", isAuthenticated, requirePlatformRole("halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const validationResult = updateEscalationStatusSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        const errors = validationResult.error.flatten();
        return res.status(400).json({ 
          error: "Invalid status update",
          details: errors.fieldErrors,
          message: errors.formErrors.length > 0 ? errors.formErrors[0] : undefined
        });
      }

      const { status, resolutionNotes, rootCauseAnalysis } = validationResult.data;
      const escalation = demoEscalations.find(e => e.id === req.params.id);
      if (!escalation) {
        return res.status(404).json({ error: "Escalation not found" });
      }
      
      escalation.status = status;
      escalation.updatedAt = new Date();
      
      if (status === "resolved" || status === "closed") {
        escalation.resolvedAt = new Date();
        escalation.resolvedBy = "Platform Admin";
        if (resolutionNotes) escalation.resolutionNotes = resolutionNotes;
        if (rootCauseAnalysis) escalation.rootCauseAnalysis = rootCauseAnalysis;
      }
      
      res.json(escalation);
    } catch (error) {
      logger.error("Error updating escalation:", error);
      res.status(500).json({ error: "Failed to update escalation" });
    }
  }));


  // =====================================================
  // Implementation Playbook Routes
  // =====================================================

  // Get all playbook scenarios
  app.get("/api/playbook/scenarios", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenarios = await storage.getPlaybookScenarios();
      res.json(scenarios);
    } catch (error) {
      logger.error("Error fetching playbook scenarios:", error);
      res.status(500).json({ error: "Failed to fetch scenarios" });
    }
  }));

  // Get single scenario with all phases
  app.get("/api/playbook/scenarios/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.getPlaybookScenario(req.params.id);
      if (!scenario) {
        return res.status(404).json({ error: "Scenario not found" });
      }
      const phases = await storage.getPlaybookPhases(scenario.id);
      res.json({ ...scenario, phases });
    } catch (error) {
      logger.error("Error fetching scenario:", error);
      res.status(500).json({ error: "Failed to fetch scenario" });
    }
  }));

  // Get phases for a scenario
  app.get("/api/playbook/scenarios/:scenarioId/phases", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const phases = await storage.getPlaybookPhases(req.params.scenarioId);
      res.json(phases);
    } catch (error) {
      logger.error("Error fetching phases:", error);
      res.status(500).json({ error: "Failed to fetch phases" });
    }
  }));

  // Get milestones for a phase
  app.get("/api/playbook/phases/:phaseId/milestones", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const milestones = await storage.getPlaybookMilestones(req.params.phaseId);
      res.json(milestones);
    } catch (error) {
      logger.error("Error fetching milestones:", error);
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  }));

  // Get action items for a milestone
  app.get("/api/playbook/milestones/:milestoneId/action-items", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const actionItems = await storage.getPlaybookActionItems(req.params.milestoneId);
      res.json(actionItems);
    } catch (error) {
      logger.error("Error fetching action items:", error);
      res.status(500).json({ error: "Failed to fetch action items" });
    }
  }));

  // Update action item status (with change logging)
  app.patch("/api/playbook/action-items/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), validateBody(playbackActionItemUpdateSchema), async (req: Request, res: Response) => {
    try {
      const { status, evidence, blockedReason, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookActionItem(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Action item not found" });
      }

      const updateData: Record<string, string | number | boolean | null> = {};
      if (status) {
        updateData.status = status;
        if (status === "completed") {
          updateData.completedAt = new Date();
          updateData.completedBy = user.id;
        }
      }
      if (evidence) updateData.evidence = evidence;
      if (blockedReason) updateData.blockedReason = blockedReason;

      const updated = await storage.updatePlaybookActionItem(req.params.id, updateData);

      // Log the change with all fields
      const previousValue: Record<string, any> = { status: existing.status };
      const newValue: Record<string, any> = {};
      
      if (status) {
        previousValue.status = existing.status;
        newValue.status = updateData.status;
      }
      if (evidence !== undefined) {
        previousValue.evidence = existing.evidence;
        newValue.evidence = evidence;
      }
      if (blockedReason !== undefined) {
        previousValue.blockedReason = existing.blockedReason;
        newValue.blockedReason = blockedReason;
      }
      if (updateData.completedAt) {
        newValue.completedAt = updateData.completedAt;
        newValue.completedBy = updateData.completedBy;
      }

      // Determine action type
      let action = "updated";
      if (status === "completed") action = "completed";
      else if (status && status !== existing.status) action = "status_changed";
      else if (evidence !== undefined) action = "evidence_added";
      
      await storage.createPlaybookChangeLog({
        entityType: "action_item",
        entityId: req.params.id,
        action,
        previousValue,
        newValue,
        changedBy: user.id,
        changeReason: changeReason || null,
      });

      res.json(updated);
    } catch (error) {
      logger.error("Error updating action item:", error);
      res.status(500).json({ error: "Failed to update action item" });
    }
  });

  // Update milestone status
  app.patch("/api/playbook/milestones/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), validateBody(playbackMilestoneUpdateSchema), async (req: Request, res: Response) => {
    try {
      const { status, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookMilestone(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      const updateData: Record<string, string | number | boolean | null> = { status };
      if (status === "completed") {
        updateData.completedAt = new Date();
        updateData.completedBy = user.id;
      }

      const updated = await storage.updatePlaybookMilestone(req.params.id, updateData);

      const newValue: Record<string, any> = { status };
      if (updateData.completedAt) {
        newValue.completedAt = updateData.completedAt;
        newValue.completedBy = updateData.completedBy;
      }
      
      await storage.createPlaybookChangeLog({
        entityType: "milestone",
        entityId: req.params.id,
        action: status === "completed" ? "completed" : "status_changed",
        previousValue: { status: existing.status },
        newValue,
        changedBy: user.id,
        changeReason: changeReason || null,
      });

      res.json(updated);
    } catch (error) {
      logger.error("Error updating milestone:", error);
      res.status(500).json({ error: "Failed to update milestone" });
    }
  });

  // Update scenario status
  app.patch("/api/playbook/scenarios/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), validateBody(playbackScenarioUpdateSchema), async (req: Request, res: Response) => {
    try {
      const { status, progressPercent, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookScenario(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Scenario not found" });
      }

      const updateData: Record<string, string | number | boolean | null> = {};
      if (status) {
        updateData.status = status;
        if (status === "in_progress" && !existing.startedAt) {
          updateData.startedAt = new Date();
        }
        if (status === "completed") {
          updateData.completedAt = new Date();
        }
      }
      if (progressPercent !== undefined) updateData.progressPercent = progressPercent;

      const updated = await storage.updatePlaybookScenario(req.params.id, updateData);

      await storage.createPlaybookChangeLog({
        entityType: "scenario",
        entityId: req.params.id,
        action: "status_changed",
        previousValue: { status: existing.status, progressPercent: existing.progressPercent },
        newValue: { status: updateData.status, progressPercent: updateData.progressPercent },
        changedBy: user.id,
        changeReason: changeReason || null,
      });

      res.json(updated);
    } catch (error) {
      logger.error("Error updating scenario:", error);
      res.status(500).json({ error: "Failed to update scenario" });
    }
  });

  // Get change logs for an entity
  app.get("/api/playbook/change-logs/:entityType/:entityId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const logs = await storage.getPlaybookChangeLogs(req.params.entityType, req.params.entityId);
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching change logs:", error);
      res.status(500).json({ error: "Failed to fetch change logs" });
    }
  }));

  // Seed Company DeFi scenario
  app.post("/api/playbook/seed/chainlinkage", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedChainLinkageScenario();
      res.json({ message: "Company DeFi scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Company DeFi scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Consent Gate Lifecycle scenario
  app.post("/api/playbook/seed/consent-gate", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedConsentGateScenario();
      res.json({ message: "Consent Gate Lifecycle scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Consent Gate scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Privacy Breach Response (72-Hour War Room) scenario
  app.post("/api/playbook/seed/breach-response", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedBreachResponseScenario();
      res.json({ message: "Privacy Breach Response scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Breach Response scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Privacy-Preserving Analytics scenario
  // Seed DSAR Automation scenario
  app.post("/api/playbook/seed/dsar-automation", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedDSARAutomationScenario();
      res.json({ message: "DSAR Automation scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding DSAR Automation scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  app.post("/api/playbook/seed/privacy-analytics", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedPrivacyAnalyticsScenario();
      res.json({ message: "Privacy-Preserving Analytics scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Privacy Analytics scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed M&A Privacy Due Diligence scenario
  app.post("/api/playbook/seed/ma-due-diligence", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedMADueDiligenceScenario();
      res.json({ message: "M&A Privacy Due Diligence scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding M&A Due Diligence scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Internal Employee Privacy scenario
  app.post("/api/playbook/seed/employee-privacy", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedEmployeePrivacyScenario();
      res.json({ message: "Internal Employee Privacy scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Employee Privacy scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Smart Contract Privacy-by-Design scenario
  app.post("/api/playbook/seed/smart-contract-privacy", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedSmartContractPrivacyScenario();
      res.json({ message: "Smart Contract Privacy-by-Design scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Smart Contract Privacy scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed DeFi Compliance Revolution scenario (UAE Federal Decree Law No. 6 of 2025)
  app.post("/api/playbook/seed/defi-compliance", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedDeFiComplianceScenario();
      res.json({ message: "DeFi Compliance Revolution scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding DeFi Compliance scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Post-Quantum Cryptographic Transition scenario (SEC Spring 2025 Agenda)
  app.post("/api/playbook/seed/post-quantum", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedPostQuantumScenario();
      res.json({ message: "Post-Quantum Cryptographic Transition scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Post-Quantum scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed Agentic AI Governance (NHI Framework) scenario
  app.post("/api/playbook/seed/agentic-ai", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedAgenticAIScenario();
      res.json({ message: "Agentic AI Governance (NHI Framework) scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Agentic AI scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed TradFi Institutional On-Ramp scenario
  app.post("/api/playbook/seed/tradfi-onramp", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedTradFiOnRampScenario();
      res.json({ message: "TradFi Institutional On-Ramp scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding TradFi On-Ramp scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // Seed ZKP-KYC Compliance scenario (Privacy-Preserving Identity)
  app.post("/api/playbook/seed/zkp-kyc", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedZKPKYCScenario();
      res.json({ message: "ZKP-KYC Compliance scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding ZKP-KYC scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  }));

  // ============================================
  // PRIVACY LIFECYCLE ORCHESTRATOR ROUTES
  // ============================================

  // Org Profiles
  app.get("/api/lifecycle/org-profiles", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const profiles = await storage.getOrgProfiles();
      res.json(profiles);
    } catch (error) {
      logger.error("Error fetching org profiles:", error);
      res.status(500).json({ error: "Failed to fetch org profiles" });
    }
  }));

  app.get("/api/lifecycle/org-profiles/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }
      const isPlatformAdmin = (req as any).user?.role === 'halogate_admin' || (req as any).user?.isPlatformAdmin;
      const userOrgId = getSecureOrgProfileId(req);
      if (!isPlatformAdmin && userOrgId && profile.id !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(profile);
    } catch (error) {
      logger.error("Error fetching org profile:", error);
      res.status(500).json({ error: "Failed to fetch org profile" });
    }
  }));

  app.post("/api/lifecycle/org-profiles", isAuthenticated, validateBody(orgProfileCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const data = req.body;
      
      // Map form data to schema fields
      const profileData = {
        name: data.name,
        description: data.description,
        industry: data.industry || data.companyType,
        size: data.size,
        companyType: data.companyType,
        headquarters: data.headquarters,
        
        // Blockchain footprint
        blockchainTypes: data.blockchainTypes || ["public"],
        primaryChains: data.blockchains || data.primaryChains,
        transactionVolume: data.transactionVolumeMonthly || data.transactionVolume,
        walletTypes: data.walletTypes,
        smartContractsDeployed: data.smartContractsDeployed,
        nftActivities: data.nftActivities,
        
        // Regulatory exposure
        jurisdictions: data.jurisdictions,
        regulations: data.regulations,
        certifications: data.existingCertifications || data.certifications,
        
        // Data processing
        dataCategories: data.dataCategories,
        processingPurposes: data.processingPurposes || ["transaction_processing"],
        dataSubjectTypes: data.dataSubjectTypes || ["customers"],
        piiVolume: data.piiVolume,
        crossBorderTransfers: data.crossBorderTransfers,
        thirdPartyDataSharing: data.thirdPartyDataSharing,
        
        // Risk & maturity
        riskTolerance: data.riskAppetite || data.riskTolerance,
        currentMaturityLevel: data.currentMaturityLevel,
        targetMaturityLevel: data.targetMaturityLevel,
        priorityAreas: data.priorityAreas,
        
        createdBy: userId,
      };
      
      const profile = await storage.createOrgProfile(profileData);
      
      // Create billing account for the org (idempotent)
      try {
        await createBillingAccountForOrg(profile.id, profile.subscriptionTier, profile.name);
      } catch (billingError) {
        logger.error("[Onboarding] Billing account creation failed but org creation succeeded:", billingError);
      }
      
      // Link the creating user to this org profile and make them admin
      // BUT skip this if the user is a platform admin (halogate_admin or halogate_support)
      // Platform admins create orgs for customers, not for themselves
      if (userId) {
        const creatingUser = await storage.getUser(userId);
        const isPlatformAdmin = creatingUser?.role === 'halogate_admin' || creatingUser?.role === 'halogate_support';
        
        if (isPlatformAdmin) {
          logger.info(`[Onboarding] Skipping user assignment - creator is platform admin (${creatingUser?.role})`);
        } else {
          logger.info(`[Onboarding] Setting role to admin for user: ${userId}, orgProfile: ${profile.id}`);
          const updatedUser = await storage.updateUser(userId, { orgProfileId: profile.id, role: "admin" });
          logger.info(`[Onboarding] User updated:`, updatedUser ? `role=${updatedUser.role}` : 'failed');
        }
        
        // Seed enterprise data for the organization immediately on profile creation
        try {
          logger.info(`[Onboarding] Starting data seeding for org: ${profile.id}`);
          await seedDataForOrg(profile.id, userId, storage);
          logger.info(`[Onboarding] Data seeding completed successfully for org: ${profile.id}`);
        } catch (seedError) {
          logger.error("[Onboarding] Data seeding failed but profile creation completed:", seedError);
          // Don't fail the entire request if seeding fails
        }
      } else {
        logger.warn('[Onboarding] No userId available - cannot assign admin role');
      }
      
      res.status(201).json(profile);
    } catch (error) {
      logger.error("Error creating org profile:", error);
      res.status(500).json({ error: "Failed to create org profile" });
    }
  }));

  app.patch("/api/lifecycle/org-profiles/:id", isAuthenticated, validateBody(orgProfileUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const isPlatformAdmin = (req as any).user?.role === 'halogate_admin' || (req as any).user?.isPlatformAdmin;
      const userOrgId = getSecureOrgProfileId(req);
      if (!isPlatformAdmin && userOrgId && req.params.id !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const profile = await storage.updateOrgProfile(req.params.id, req.body);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }
      res.json(profile);
    } catch (error) {
      logger.error("Error updating org profile:", error);
      res.status(500).json({ error: "Failed to update org profile" });
    }
  }));

  app.post("/api/lifecycle/org-profiles/:id/complete-onboarding", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const isPlatformAdmin = (req as any).user?.role === 'halogate_admin' || (req as any).user?.isPlatformAdmin;
      const userOrgId = getSecureOrgProfileId(req);
      if (!isPlatformAdmin && userOrgId && req.params.id !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const profile = await storage.completeOnboarding(req.params.id, userId);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }
      
      // Ensure billing account exists for this org (idempotent)
      try {
        await ensureBillingAccountExists(profile.id);
      } catch (billingError) {
        logger.error("[Onboarding Complete] Billing account creation failed:", billingError);
      }
      
      // Note: Data seeding is now handled in profile creation (POST /api/lifecycle/org-profiles)
      // to ensure data is available immediately after the onboarding wizard completes
      
      res.json({ message: "Onboarding completed successfully", profile });
    } catch (error) {
      logger.error("Error completing onboarding:", error);
      res.status(500).json({ error: "Failed to complete onboarding" });
    }
  }));



  // Integration Hub, AI Policy Gap, Adaptive Playbooks, and Security Assessment routes moved to server/routes/regulatoryEndpoints.ts

  // Lifecycle Tasks
  app.get("/api/lifecycle/tasks", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req) || undefined;
      const tasks = await storage.getLifecycleTasks(orgProfileId);
      res.json(tasks);
    } catch (error) {
      logger.error("Error fetching lifecycle tasks:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
    }
  }));

  app.get("/api/lifecycle/tasks/stage/:stage", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const tasks = await storage.getLifecycleTasksByStage(req.params.stage);
      res.json(tasks);
    } catch (error) {
      logger.error("Error fetching lifecycle tasks by stage:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
    }
  }));

  app.get("/api/lifecycle/tasks/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const task = await storage.getLifecycleTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }
      const userOrgId = getSecureOrgProfileId(req);
      if ((task as any).orgProfileId && userOrgId && (task as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(task);
    } catch (error) {
      logger.error("Error fetching lifecycle task:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle task" });
    }
  }));

  app.post("/api/lifecycle/tasks", isAuthenticated, validateBody(lifecycleTaskCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const task = await storage.createLifecycleTask(req.body);
      res.status(201).json(task);
    } catch (error) {
      logger.error("Error creating lifecycle task:", error);
      res.status(500).json({ error: "Failed to create lifecycle task" });
    }
  }));

  app.patch("/api/lifecycle/tasks/:id", isAuthenticated, validateBody(lifecycleTaskUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const existingTask = await storage.getLifecycleTask(req.params.id);
      const userOrgId = getSecureOrgProfileId(req);
      if (existingTask && (existingTask as any).orgProfileId && userOrgId && (existingTask as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const task = await storage.updateLifecycleTask(req.params.id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }
      res.json(task);
    } catch (error) {
      logger.error("Error updating lifecycle task:", error);
      res.status(500).json({ error: "Failed to update lifecycle task" });
    }
  }));

  app.post("/api/lifecycle/tasks/:id/complete", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const task = await storage.completeLifecycleTask(req.params.id, userId);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }
      res.json({ message: "Task completed successfully", task });
    } catch (error) {
      logger.error("Error completing lifecycle task:", error);
      res.status(500).json({ error: "Failed to complete lifecycle task" });
    }
  }));

  // Automation Rules
  app.get("/api/lifecycle/automation-rules", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const activeOnly = req.query.active === "true";
      const rules = activeOnly 
        ? await storage.getActiveAutomationRules()
        : await storage.getAutomationRules();
      res.json(rules);
    } catch (error) {
      logger.error("Error fetching automation rules:", error);
      res.status(500).json({ error: "Failed to fetch automation rules" });
    }
  }));

  app.get("/api/lifecycle/automation-rules/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const rule = await storage.getAutomationRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ error: "Automation rule not found" });
      }
      const userOrgId = getSecureOrgProfileId(req);
      if ((rule as any).orgProfileId && userOrgId && (rule as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(rule);
    } catch (error) {
      logger.error("Error fetching automation rule:", error);
      res.status(500).json({ error: "Failed to fetch automation rule" });
    }
  }));

  app.post("/api/lifecycle/automation-rules", isAuthenticated, requireRole("admin"), validateBody(automationRuleCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const rule = await storage.createAutomationRule({ ...req.body, createdBy: userId });
      res.status(201).json(rule);
    } catch (error) {
      logger.error("Error creating automation rule:", error);
      res.status(500).json({ error: "Failed to create automation rule" });
    }
  }));

  app.patch("/api/lifecycle/automation-rules/:id", isAuthenticated, requireRole("admin"), validateBody(automationRuleUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const existingRule = await storage.getAutomationRule(req.params.id);
      const userOrgId = getSecureOrgProfileId(req);
      if (existingRule && (existingRule as any).orgProfileId && userOrgId && (existingRule as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const rule = await storage.updateAutomationRule(req.params.id, req.body);
      if (!rule) {
        return res.status(404).json({ error: "Automation rule not found" });
      }
      res.json(rule);
    } catch (error) {
      logger.error("Error updating automation rule:", error);
      res.status(500).json({ error: "Failed to update automation rule" });
    }
  }));

  app.post("/api/lifecycle/automation-rules/seed", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const rules = await storage.seedDefaultAutomationRules();
      res.json({ message: "Default automation rules seeded successfully", count: rules.length, rules });
    } catch (error) {
      logger.error("Error seeding automation rules:", error);
      res.status(500).json({ error: "Failed to seed automation rules" });
    }
  }));

  // Lifecycle Checkpoints
  app.get("/api/lifecycle/checkpoints/:orgProfileId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const userOrgId = getSecureOrgProfileId(req);
      if (userOrgId && req.params.orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const checkpoints = await storage.getLifecycleCheckpoints(req.params.orgProfileId);
      res.json(checkpoints);
    } catch (error) {
      logger.error("Error fetching lifecycle checkpoints:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle checkpoints" });
    }
  }));

  app.patch("/api/lifecycle/checkpoints/:id", isAuthenticated, validateBody(lifecycleCheckpointUpdateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const checkpoint = await storage.updateLifecycleCheckpoint(req.params.id, req.body);
      if (!checkpoint) {
        return res.status(404).json({ error: "Lifecycle checkpoint not found" });
      }
      res.json(checkpoint);
    } catch (error) {
      logger.error("Error updating lifecycle checkpoint:", error);
      res.status(500).json({ error: "Failed to update lifecycle checkpoint" });
    }
  }));

  // Lifecycle Dashboard
  app.get("/api/lifecycle/dashboard/:orgProfileId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const dashboard = await storage.getLifecycleDashboard(req.params.orgProfileId);
      res.json(dashboard);
    } catch (error) {
      logger.error("Error fetching lifecycle dashboard:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle dashboard" });
    }
  }));

  // Security Baseline Assessment routes moved to server/routes/regulatoryEndpoints.ts

  // ============================================
  // PRIVACY PROGRAM GAP COMPONENTS
  // ============================================

  // Consent Records
  app.get("/api/consent-records", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const records = await storage.getConsentRecords();
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(records, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(records);
    } catch (error) {
      logger.error("Error fetching consent records:", error);
      res.status(500).json({ error: "Failed to fetch consent records" });
    }
  }));

  app.get("/api/consent-records/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const record = await storage.getConsentRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ error: "Consent record not found" });
      }
      const userOrgId = getSecureOrgProfileId(req);
      if ((record as any).orgProfileId && userOrgId && (record as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(record);
    } catch (error) {
      logger.error("Error fetching consent record:", error);
      res.status(500).json({ error: "Failed to fetch consent record" });
    }
  }));

  app.post("/api/consent-records", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertConsentRecordSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const record = await storage.createConsentRecord(req.body);
      emitPlatformEvent(PLATFORM_EVENTS.CONSENT_RECORDED, (req as any).orgProfileId, { id: record.id, userId: record.userId, purpose: record.purpose, action: 'recorded' });
      res.status(201).json(record);
    } catch (error) {
      logger.error("Error creating consent record:", error);
      res.status(500).json({ error: "Failed to create consent record" });
    }
  }));

  app.patch("/api/consent-records/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const existingRecord = await storage.getConsentRecord(req.params.id);
      const userOrgId = getSecureOrgProfileId(req);
      if (existingRecord && (existingRecord as any).orgProfileId && userOrgId && (existingRecord as any).orgProfileId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const record = await storage.updateConsentRecord(req.params.id, req.body);
      if (!record) {
        return res.status(404).json({ error: "Consent record not found" });
      }
      if (req.body.status === 'withdrawn' || req.body.status === 'revoked' || req.body.consentGiven === false) {
        emitPlatformEvent(PLATFORM_EVENTS.CONSENT_WITHDRAWN, (req as any).orgProfileId, { id: record.id, userId: record.userId, purpose: record.purpose, action: 'withdrawn' });
      }
      res.json(record);
    } catch (error) {
      logger.error("Error updating consent record:", error);
      res.status(500).json({ error: "Failed to update consent record" });
    }
  }));
  app.get("/api/consent-hub/cookie-scans", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = user.orgProfileId || "";
      const scans = await storage.getCookieScans(orgProfileId);
      res.json(scans);
    } catch (error) {
      logger.error("Error fetching cookie scans:", error);
      res.status(500).json({ error: "Failed to fetch cookie scans" });
    }
  }));

  app.post("/api/consent-hub/cookie-scans", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(cookieScanCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const scan = await storage.createCookieScan({ ...req.body, orgProfileId: user.orgProfileId });
      res.json(scan);
    } catch (error) {
      logger.error("Error creating cookie scan:", error);
      res.status(500).json({ error: "Failed to create cookie scan" });
    }
  }));

  // Consent Integrations
  app.get("/api/consent-hub/integrations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = user.orgProfileId || "";
      const integrations = await storage.getConsentIntegrations(orgProfileId);
      res.json(integrations);
    } catch (error) {
      logger.error("Error fetching consent integrations:", error);
      res.status(500).json({ error: "Failed to fetch consent integrations" });
    }
  }));

  app.post("/api/consent-hub/integrations", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(consentIntegrationCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const integration = await storage.createConsentIntegration({ ...req.body, orgProfileId: user.orgProfileId });
      res.json(integration);
    } catch (error) {
      logger.error("Error creating consent integration:", error);
      res.status(500).json({ error: "Failed to create consent integration" });
    }
  }));

  // Consent Activity Log
  app.get("/api/consent-hub/activity", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = user.orgProfileId || "";
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const activity = await storage.getConsentActivityLog(orgProfileId, limit);
      res.json(activity);
    } catch (error) {
      logger.error("Error fetching consent activity:", error);
      res.status(500).json({ error: "Failed to fetch consent activity" });
    }
  }));

  app.post("/api/consent-hub/activity", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(consentActivityCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const activity = await storage.createConsentActivityLog({ ...req.body, orgProfileId: user.orgProfileId });
      res.json(activity);
    } catch (error) {
      logger.error("Error creating consent activity:", error);
      res.status(500).json({ error: "Failed to create consent activity" });
    }
  }));

  // Consent Preferences (for Consent Hub)
  app.get("/api/consent-hub/preferences", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = user.orgProfileId || "";
      const preferences = await storage.getConsentPreferences(orgProfileId);
      res.json(preferences);
    } catch (error) {
      logger.error("Error fetching consent preferences:", error);
      res.status(500).json({ error: "Failed to fetch consent preferences" });
    }
  }));

  // Seed Consent Hub Data
  app.post("/api/consent-hub/seed", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = user.orgProfileId || "";
      await storage.seedConsentHubData(orgProfileId);
      res.json({ success: true, message: "Consent hub data seeded successfully" });
    } catch (error) {
      logger.error("Error seeding consent hub data:", error);
      res.status(500).json({ error: "Failed to seed consent hub data" });
    }
  }));

  // Cookie Categories
  app.get("/api/cookie-categories", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const categories = await storage.getCookieCategories();
      res.json(categories);
    } catch (error) {
      logger.error("Error fetching cookie categories:", error);
      res.status(500).json({ error: "Failed to fetch cookie categories" });
    }
  }));

  app.post("/api/cookie-categories", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertCookieCategorySchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const category = await storage.createCookieCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      logger.error("Error creating cookie category:", error);
      res.status(500).json({ error: "Failed to create cookie category" });
    }
  }));

  app.patch("/api/cookie-categories/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid category ID" });
      }
      const category = await storage.updateCookieCategory(id, req.body);
      if (!category) {
        return res.status(404).json({ error: "Cookie category not found" });
      }
      res.json(category);
    } catch (error) {
      logger.error("Error updating cookie category:", error);
      res.status(500).json({ error: "Failed to update cookie category" });
    }
  }));

  app.delete("/api/cookie-categories/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid category ID" });
      }
      const deleted = await storage.deleteCookieCategory(id);
      if (!deleted) {
        return res.status(404).json({ error: "Cookie category not found" });
      }
      res.status(204).send();
    } catch (error) {
      logger.error("Error deleting cookie category:", error);
      res.status(500).json({ error: "Failed to delete cookie category" });
    }
  }));

  // Data Processing Agreements (DPAs)
  app.get("/api/dpas", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const dpas = await storage.getDpas();
      res.json(dpas);
    } catch (error) {
      logger.error("Error fetching DPAs:", error);
      res.status(500).json({ error: "Failed to fetch DPAs" });
    }
  }));

  app.get("/api/dpas/vendor/:vendorId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const dpas = await storage.getDpasByVendor(req.params.vendorId);
      res.json(dpas);
    } catch (error) {
      logger.error("Error fetching DPAs by vendor:", error);
      res.status(500).json({ error: "Failed to fetch DPAs" });
    }
  }));

  app.post("/api/dpas", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), enforceUsageLimit(METERED_METRICS.DPAS), validateBody(insertDataProcessingAgreementSchema), async (req: Request, res: Response) => {
    try {
      const dpa = await storage.createDpa(req.body);
      res.status(201).json(dpa);
    } catch (error) {
      logger.error("Error creating DPA:", error);
      res.status(500).json({ error: "Failed to create DPA" });
    }
  });

  app.patch("/api/dpas/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const dpa = await storage.updateDpa(req.params.id, req.body);
      if (!dpa) {
        return res.status(404).json({ error: "DPA not found" });
      }
      res.json(dpa);
    } catch (error) {
      logger.error("Error updating DPA:", error);
      res.status(500).json({ error: "Failed to update DPA" });
    }
  }));


  // ============================================================================
  // DSAR (Data Subject Access Request) Routes - CRITICAL COMPLIANCE FEATURE
  // ============================================================================
  app.use("/api/dsar", isAuthenticated, dsarRoutes);
  app.use("/api/tenant-exports", isAuthenticated, tenantDataExportRoutes);

  app.use("/api/billing", isAuthenticated, billingRoutes);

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
  registerTrustCenterRoutes(app);
  registerCertificationRoutes(app);
  registerDataDiscoveryRoutes(app);
  registerAccessControlRoutes(app);
  registerAdminOpsRoutes(app);
  registerDiagramRoutes(app);
  registerRegulatoryEndpoints(app);


  // Register modular route modules
  registerTemplateLibraryRoutes(app);
  registerAuditPreparationRoutes(app);
  registerProtocolSecurityRoutes(app);
  registerAdminPlatformRoutes(app);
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
  registerCaspEsmaRoutes(app);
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
  registerMicaPersistentDemoRoutes(app);
  registerHelpdeskRoutes(app);
  registerClientCommunicationsRoutes(app);
  registerCompliancePostureRoutes(app);
  registerChaosEngineeringRoutes(app);
  registerAutomationGapResolutionRoutes(app);
  registerAutomationImpactRoutes(app);
  registerPartnerActionRoutes(app);
  registerAdminQuickActionsRoutes(app);
  await registerPublicApiRoutes(app);
  registerInterconnectednessRoutes(app);
  app.use('/api/compliance', isAuthenticated, complianceIntelligenceRoutes);

  // ============================================
  // HALOGATE ADMIN - DEMO REQUEST MANAGEMENT
  // ============================================

  app.get("/api/halogate-admin/demo-requests", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { demoRequests, demoRequestFollowUps } = await import("@shared/schema");
      const results = await db.select().from(demoRequests).orderBy(desc(demoRequests.createdAt));
      res.json(results);
    } catch (error) {
      logger.error("Error fetching demo requests:", error);
      res.status(500).json({ error: "Failed to fetch demo requests" });
    }
  }));

  app.patch("/api/halogate-admin/demo-requests/:id/status", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const validStatuses = ["new", "contacted", "scheduled", "completed", "declined"];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be one of: " + validStatuses.join(", ") });
      }
      const { demoRequests, demoRequestFollowUps } = await import("@shared/schema");
      const [updated] = await db.update(demoRequests)
        .set({ status, updatedAt: new Date() })
        .where(eq(demoRequests.id, id))
        .returning();
      if (!updated) {
        return res.status(404).json({ error: "Demo request not found" });
      }
      const dbUser = (req as any).dbUser;
      await db.insert(demoRequestFollowUps).values({
        demoRequestId: id,
        action: "status_changed",
        notes: `Status changed to ${status}`,
        performedBy: dbUser?.email || dbUser?.username || "admin",
      });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating demo request status:", error);
      res.status(500).json({ error: "Failed to update demo request status" });
    }
  }));

  app.post("/api/halogate-admin/demo-requests/:id/follow-up", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { action, notes } = req.body;
      const validActions = ["email_sent", "call_scheduled", "note_added", "status_changed"];
      if (!action || !validActions.includes(action)) {
        return res.status(400).json({ error: "Invalid action. Must be one of: " + validActions.join(", ") });
      }
      const { demoRequests, demoRequestFollowUps } = await import("@shared/schema");
      const [demoRequest] = await db.select().from(demoRequests).where(eq(demoRequests.id, id));
      if (!demoRequest) {
        return res.status(404).json({ error: "Demo request not found" });
      }
      const dbUser = (req as any).dbUser;
      const [followUp] = await db.insert(demoRequestFollowUps).values({
        demoRequestId: id,
        action,
        notes: notes || null,
        performedBy: dbUser?.email || dbUser?.username || "admin",
      }).returning();

      if (action === "email_sent" && demoRequest.workEmail) {
        try {
          const { awsSESService } = await import("./aws/awsSESService");
          const fromEmail = process.env.SES_FROM_EMAIL || "notifications@halogate.io";
          await awsSESService.sendEmail({
            from: { email: fromEmail, displayName: "Halogate Team" },
            to: [{ email: demoRequest.workEmail }],
            content: {
              subject: `Following up on your demo request - Halogate`,
              htmlBody: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
                  <div style="background: linear-gradient(135deg, #0d9488, #14b8a6); padding: 24px; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0; font-size: 20px;">Demo Request Follow-Up</h1>
                  </div>
                  <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-top: 0; border-radius: 0 0 8px 8px;">
                    <p>Hi ${demoRequest.fullName},</p>
                    <p>Thank you for your interest in Halogate. We wanted to follow up on your demo request for <strong>${demoRequest.companyName}</strong>.</p>
                    ${notes ? `<p>${notes}</p>` : "<p>We'd love to schedule a time to walk you through our platform. Please reply to this email or book a time directly.</p>"}
                    <p style="margin-top: 24px;">Best regards,<br/>The Halogate Team</p>
                  </div>
                </div>
              `,
              textBody: `Hi ${demoRequest.fullName},\n\nThank you for your interest in Halogate. We wanted to follow up on your demo request for ${demoRequest.companyName}.\n\n${notes || "We'd love to schedule a time to walk you through our platform."}\n\nBest regards,\nThe Halogate Team`,
            },
            tags: { type: "demo_follow_up", requestId: id },
          });
          logger.info(`[Demo Follow-Up] Email sent to ${demoRequest.workEmail} for request ${id}`);
        } catch (emailError) {
          logger.error(`[Demo Follow-Up] Failed to send email for request ${id}:`, emailError);
        }
      }

      res.json(followUp);
    } catch (error) {
      logger.error("Error recording follow-up:", error);
      res.status(500).json({ error: "Failed to record follow-up" });
    }
  }));

  app.get("/api/halogate-admin/demo-requests/:id/follow-ups", isAuthenticated, requirePlatformRole(), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { demoRequestFollowUps } = await import("@shared/schema");
      const results = await db.select().from(demoRequestFollowUps)
        .where(eq(demoRequestFollowUps.demoRequestId, id))
        .orderBy(desc(demoRequestFollowUps.createdAt));
      res.json(results);
    } catch (error) {
      logger.error("Error fetching follow-ups:", error);
      res.status(500).json({ error: "Failed to fetch follow-ups" });
    }
  }));

  // Seed admin platform diagrams on startup
  const PLATFORM_ORG_ID = "halogate-platform";
  async function seedAdminDiagramsOnStartup() {
    const seedDiagrams = [
      {
        id: "admin-seed-arch-1",
        name: "Platform Architecture Overview",
        type: "compliance_architecture",
        description: "Comprehensive Halogate platform architecture showing presentation, security, authentication, application, and data layers with encryption boundaries and external integrations",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "arch-n1", label: "Frontend (React SPA)", nodeType: "service", x: 100, y: 50 },
          { id: "arch-n2", label: "Public Website", nodeType: "service", x: 400, y: 50 },
          { id: "arch-n3", label: "Trust Center Portal", nodeType: "service", x: 700, y: 50 },
          { id: "arch-n4", label: "API Gateway (Rate Limiting)", nodeType: "security", x: 250, y: 250 },
          { id: "arch-n5", label: "WAF / DDoS Protection", nodeType: "security", x: 600, y: 250 },
          { id: "arch-n6", label: "Replit Auth (OIDC)", nodeType: "security", x: 100, y: 450 },
          { id: "arch-n7", label: "RBAC Engine (10 Roles)", nodeType: "security", x: 400, y: 450 },
          { id: "arch-n8", label: "Session Management", nodeType: "security", x: 700, y: 450 },
          { id: "arch-n9", label: "Express API Server", nodeType: "service", x: 100, y: 650 },
          { id: "arch-n10", label: "Background Job Processor", nodeType: "service", x: 400, y: 650 },
          { id: "arch-n11", label: "AI Services (OpenAI/Anthropic)", nodeType: "service", x: 750, y: 650 },
          { id: "arch-n12", label: "PostgreSQL (Encrypted at Rest)", nodeType: "database", x: 100, y: 850 },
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
          { id: "arch-e12", source: "arch-n9", target: "arch-n12", label: "Encrypted queries (AES-256)" },
          { id: "arch-e13", source: "arch-n9", target: "arch-n13", label: "Session/rate limit data" },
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
        description: "Maps SOC 2 Trust Services Criteria to specific platform enforcement points and audit evidence collection",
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
          { id: "soc2-n21", label: "Breach Sentinel Agent", nodeType: "enforcement", x: 50, y: 650 },
          { id: "soc2-n22", label: "Alert System", nodeType: "enforcement", x: 200, y: 650 },
          { id: "soc2-n23", label: "Git Version Control", nodeType: "enforcement", x: 350, y: 650 },
          { id: "soc2-n24", label: "Code Review / CI-CD", nodeType: "enforcement", x: 500, y: 650 },
          { id: "soc2-n25", label: "Database Backups", nodeType: "enforcement", x: 650, y: 650 },
          { id: "soc2-n26", label: "DR Procedures", nodeType: "enforcement", x: 800, y: 650 },
          { id: "soc2-n27", label: "Encryption at Rest (AES-256)", nodeType: "enforcement", x: 950, y: 650 },
          { id: "soc2-n28", label: "AWS KMS Key Management", nodeType: "enforcement", x: 1100, y: 650 },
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
        description: "Full data lifecycle showing classification levels (Public, Internal, Confidential, Restricted), processing pipeline, storage by classification, access controls, and exit points with encryption on every boundary",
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
          { id: "dc-n15", label: "Encrypted PostgreSQL (Confidential)", nodeType: "storage", x: 600, y: 700 },
          { id: "dc-n16", label: "AWS KMS Envelope Encryption (Restricted)", nodeType: "storage", x: 900, y: 700 },
          { id: "dc-n17", label: "Role-Based Access Controls", nodeType: "access", x: 450, y: 900 },
          { id: "dc-n18", label: "Reports (PDF)", nodeType: "exit", x: 50, y: 1100 },
          { id: "dc-n19", label: "API Responses (Filtered)", nodeType: "exit", x: 300, y: 1100 },
          { id: "dc-n20", label: "DSAR Exports", nodeType: "exit", x: 550, y: 1100 },
          { id: "dc-n21", label: "Crypto-Shredding (Deletion)", nodeType: "exit", x: 800, y: 1100 },
          { id: "dc-n22", label: "Audit Trail (Tenant-Scoped)", nodeType: "audit", x: 1050, y: 700 },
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
        description: "Severity-based incident response workflow with P1-P4 branching, regulatory notification timelines (GDPR 72hr), recovery procedures, and post-incident review process",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "ir-n1", label: "Breach Sentinel Agent", nodeType: "detection", x: 50, y: 50 },
          { id: "ir-n2", label: "User Report", nodeType: "detection", x: 300, y: 50 },
          { id: "ir-n3", label: "Security Scan", nodeType: "detection", x: 550, y: 50 },
          { id: "ir-n4", label: "Third-Party Alert", nodeType: "detection", x: 800, y: 50 },
          { id: "ir-n5", label: "Triage & Classification", nodeType: "triage", x: 400, y: 250 },
          { id: "ir-n6", label: "P1 Critical (Data Breach / System Down)", nodeType: "critical", x: 50, y: 450 },
          { id: "ir-n7", label: "P2 High (Vulnerability / Degraded Service)", nodeType: "high", x: 400, y: 450 },
          { id: "ir-n8", label: "P3/P4 Medium-Low (Policy Violation / Anomaly)", nodeType: "action", x: 800, y: 450 },
          { id: "ir-n9", label: "Immediate Containment", nodeType: "critical", x: 50, y: 650 },
          { id: "ir-n10", label: "CEO/DPO Notification (within 1hr)", nodeType: "notification", x: 300, y: 650 },
          { id: "ir-n11", label: "Regulator Notification (72hrs GDPR)", nodeType: "notification", x: 550, y: 650 },
          { id: "ir-n12", label: "Customer Notification", nodeType: "notification", x: 800, y: 650 },
          { id: "ir-n13", label: "Team Mobilization (within 4hrs)", nodeType: "high", x: 300, y: 550 },
          { id: "ir-n14", label: "Root Cause Analysis", nodeType: "action", x: 550, y: 550 },
          { id: "ir-n15", label: "Remediation (within 7 days)", nodeType: "action", x: 750, y: 550 },
          { id: "ir-n16", label: "Logged & Tracked (Next Sprint)", nodeType: "action", x: 1000, y: 450 },
          { id: "ir-n17", label: "System Restoration", nodeType: "recovery", x: 100, y: 850 },
          { id: "ir-n18", label: "Evidence Preservation", nodeType: "recovery", x: 400, y: 850 },
          { id: "ir-n19", label: "Forensic Analysis", nodeType: "recovery", x: 700, y: 850 },
          { id: "ir-n20", label: "Post-Mortem Review", nodeType: "review", x: 100, y: 1050 },
          { id: "ir-n21", label: "Control Updates", nodeType: "review", x: 350, y: 1050 },
          { id: "ir-n22", label: "Policy Amendments", nodeType: "review", x: 600, y: 1050 },
          { id: "ir-n23", label: "Lessons Learned", nodeType: "review", x: 850, y: 1050 },
          { id: "ir-n24", label: "Notification Hub (In-App / Email / Regulator / Customer)", nodeType: "notification", x: 550, y: 750 },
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
        description: "Delineates responsibilities across Customer, Halogate, and AWS layers including shared boundaries for identity federation, encryption key management, and incident response",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "srm-n1", label: "Customer Responsibility Zone", nodeType: "customer", x: 50, y: 50 },
          { id: "srm-n2", label: "Data Input", nodeType: "customer", x: 50, y: 200 },
          { id: "srm-n3", label: "User Access Management", nodeType: "customer", x: 300, y: 200 },
          { id: "srm-n4", label: "Compliance Program Decisions", nodeType: "customer", x: 550, y: 200 },
          { id: "srm-n5", label: "Policy Approvals", nodeType: "customer", x: 800, y: 200 },
          { id: "srm-n6", label: "Evidence Uploads", nodeType: "customer", x: 1050, y: 200 },
          { id: "srm-n7", label: "Business Context", nodeType: "customer", x: 1250, y: 200 },
          { id: "srm-n8", label: "Halogate Responsibility Zone", nodeType: "halogate", x: 50, y: 400 },
          { id: "srm-n9", label: "Application Security", nodeType: "halogate", x: 50, y: 550 },
          { id: "srm-n10", label: "Multi-Tenant Isolation", nodeType: "halogate", x: 300, y: 550 },
          { id: "srm-n11", label: "Data Encryption", nodeType: "halogate", x: 550, y: 550 },
          { id: "srm-n12", label: "Access Control Enforcement", nodeType: "halogate", x: 800, y: 550 },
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
          { id: "srm-n24", label: "Identity Federation (SSO + RBAC + IAM)", nodeType: "shared", x: 150, y: 750 },
          { id: "srm-n25", label: "Encryption Key Mgmt (BYOK + Envelope + KMS)", nodeType: "shared", x: 550, y: 750 },
          { id: "srm-n26", label: "Incident Response (Policies + Detection + Infra)", nodeType: "shared", x: 950, y: 750 },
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
        description: "Shows how orgProfileId enforces tenant isolation at every layer from API request through database, storage, and logging with admin override controls",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "mti-n1", label: "Incoming Request", nodeType: "api", x: 400, y: 50 },
          { id: "mti-n2", label: "JWT Decoded", nodeType: "api", x: 200, y: 200 },
          { id: "mti-n3", label: "orgProfileId Extracted from Session", nodeType: "api", x: 600, y: 200 },
          { id: "mti-n4", label: "Tenant Context Middleware", nodeType: "api", x: 400, y: 350 },
          { id: "mti-n5", label: "RBAC Check Against Org Role", nodeType: "auth", x: 200, y: 500 },
          { id: "mti-n6", label: "Cross-Tenant Request Detection & Blocking", nodeType: "auth", x: 650, y: 500 },
          { id: "mti-n7", label: "All Queries Filtered by orgProfileId", nodeType: "app", x: 200, y: 700 },
          { id: "mti-n8", label: "PII Protection Service (Cross-Tenant Masking)", nodeType: "app", x: 650, y: 700 },
          { id: "mti-n9", label: "Row-Level Security (orgProfileId WHERE clause)", nodeType: "database", x: 200, y: 900 },
          { id: "mti-n10", label: "Separate Indexes per Tenant Prefix", nodeType: "database", x: 650, y: 900 },
          { id: "mti-n11", label: "S3 Paths Prefixed by orgProfileId", nodeType: "storage", x: 200, y: 1100 },
          { id: "mti-n12", label: "Object Access Scoped to Tenant", nodeType: "storage", x: 650, y: 1100 },
          { id: "mti-n13", label: "All Logs Tagged with orgProfileId", nodeType: "logging", x: 200, y: 1300 },
          { id: "mti-n14", label: "PII Masking in Log Output", nodeType: "logging", x: 500, y: 1300 },
          { id: "mti-n15", label: "Audit Trail per Tenant", nodeType: "logging", x: 800, y: 1300 },
          { id: "mti-n16", label: "Platform Admin Override (halogate-platform orgProfileId)", nodeType: "admin", x: 950, y: 500 },
          { id: "mti-n17", label: "Admin-Only Data Access (Never Crosses Customer Data)", nodeType: "admin", x: 950, y: 700 },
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
        description: "DORA-compliant map of all external vendor integrations showing data types exchanged and security controls applied for each third-party ICT service",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "ict-n1", label: "Halogate Application Server", nodeType: "platform", x: 500, y: 500 },
          { id: "ict-n2", label: "AWS EC2 (Compute)", nodeType: "cloud", x: 100, y: 50 },
          { id: "ict-n3", label: "AWS S3 (Object Storage)", nodeType: "cloud", x: 350, y: 50 },
          { id: "ict-n4", label: "AWS KMS (Key Management)", nodeType: "cloud", x: 600, y: 50 },
          { id: "ict-n5", label: "AWS SES (Email)", nodeType: "cloud", x: 850, y: 50 },
          { id: "ict-n6", label: "AWS CloudFront (CDN)", nodeType: "cloud", x: 100, y: 200 },
          { id: "ict-n7", label: "AWS WAF (Firewall)", nodeType: "cloud", x: 350, y: 200 },
          { id: "ict-n8", label: "AWS Macie (Data Discovery)", nodeType: "cloud", x: 600, y: 200 },
          { id: "ict-n9", label: "AWS GuardDuty (Threat Detection)", nodeType: "cloud", x: 850, y: 200 },
          { id: "ict-n10", label: "AWS Security Hub", nodeType: "cloud", x: 1050, y: 200 },
          { id: "ict-n11", label: "OpenAI (GPT-4 Compliance Analysis)", nodeType: "ai", x: 50, y: 500 },
          { id: "ict-n12", label: "Anthropic (Claude Document Review)", nodeType: "ai", x: 50, y: 700 },
          { id: "ict-n13", label: "Replit Auth (OIDC Provider)", nodeType: "auth", x: 950, y: 500 },
          { id: "ict-n14", label: "Sentry (Error Tracking & Performance)", nodeType: "monitoring", x: 950, y: 700 },
          { id: "ict-n15", label: "ClamAV (Malware Scanning)", nodeType: "security", x: 200, y: 900 },
          { id: "ict-n16", label: "npm audit (Dependency Scanning)", nodeType: "security", x: 500, y: 900 },
          { id: "ict-n17", label: "PostgreSQL / Neon (Primary Database)", nodeType: "data", x: 300, y: 700 },
          { id: "ict-n18", label: "Redis (Session Cache / Rate Limiting)", nodeType: "data", x: 700, y: 700 },
          { id: "ict-n19", label: "Ethereum/Polygon Testnet (Evidence Anchoring)", nodeType: "blockchain", x: 800, y: 900 },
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
        description: "Business continuity and disaster recovery process showing normal operations, threat detection, failover triggers, recovery procedures with RTO/RPO targets, data protection, communication plan, and restoration steps",
        orgProfileId: PLATFORM_ORG_ID,
        createdBy: "system",
        nodes: [
          { id: "bcdr-n1", label: "Primary Region (Active)", nodeType: "normal", x: 50, y: 50 },
          { id: "bcdr-n2", label: "Active Services", nodeType: "normal", x: 350, y: 50 },
          { id: "bcdr-n3", label: "Real-Time Monitoring", nodeType: "normal", x: 650, y: 50 },
          { id: "bcdr-n4", label: "Health Checks", nodeType: "threat", x: 50, y: 250 },
          { id: "bcdr-n5", label: "Availability Monitoring", nodeType: "threat", x: 350, y: 250 },
          { id: "bcdr-n6", label: "Circuit Breaker Triggers", nodeType: "threat", x: 650, y: 250 },
          { id: "bcdr-n7", label: "Database Failover (Neon Automatic)", nodeType: "failover", x: 50, y: 450 },
          { id: "bcdr-n8", label: "Cache Rebuild (Redis)", nodeType: "failover", x: 350, y: 450 },
          { id: "bcdr-n9", label: "DNS Failover", nodeType: "failover", x: 650, y: 450 },
          { id: "bcdr-n10", label: "RTO: 4hrs Critical / 24hrs Standard", nodeType: "recovery", x: 50, y: 650 },
          { id: "bcdr-n11", label: "RPO: 1hr DB / 24hrs Files", nodeType: "recovery", x: 400, y: 650 },
          { id: "bcdr-n12", label: "Recovery Runbook", nodeType: "recovery", x: 750, y: 650 },
          { id: "bcdr-n13", label: "Automated DB Backups (Daily)", nodeType: "protection", x: 50, y: 850 },
          { id: "bcdr-n14", label: "Point-in-Time Recovery", nodeType: "protection", x: 350, y: 850 },
          { id: "bcdr-n15", label: "Encrypted Backup Storage", nodeType: "protection", x: 650, y: 850 },
          { id: "bcdr-n16", label: "Internal Team Notification", nodeType: "communication", x: 50, y: 1050 },
          { id: "bcdr-n17", label: "Customer Status Page Update", nodeType: "communication", x: 350, y: 1050 },
          { id: "bcdr-n18", label: "Regulator Notification (If Data Impacted)", nodeType: "communication", x: 700, y: 1050 },
          { id: "bcdr-n19", label: "Verify Data Integrity", nodeType: "restore", x: 50, y: 1250 },
          { id: "bcdr-n20", label: "Restore Services Incrementally", nodeType: "restore", x: 350, y: 1250 },
          { id: "bcdr-n21", label: "Post-Recovery Validation", nodeType: "restore", x: 650, y: 1250 },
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
          { id: "bcdr-e13", source: "bcdr-n13", target: "bcdr-n14", label: "Point-in-time restore" },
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
  registerInternalAuditManagementRoutes(app);

  // POST /api/custody-doctrine/seed - Seed all custody & outsourcing data for the org
  app.post("/api/custody-doctrine/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }

      const existingArrangements = await db.select().from(custodyArrangements).where(eq(custodyArrangements.orgProfileId, orgProfileId)).limit(1);
      const existingOutsourcing = await db.select().from(outsourcingRegister).where(eq(outsourcingRegister.orgProfileId, orgProfileId)).limit(1);
      const existingRisk = await db.select().from(concentrationRiskAssessments).where(eq(concentrationRiskAssessments.orgProfileId, orgProfileId)).limit(1);

      if (existingArrangements.length > 0 || existingOutsourcing.length > 0 || existingRisk.length > 0) {
        return res.json({ message: "Custody doctrine data already exists for this organization", seeded: false });
      }

      const custodyArrangementsSeed = [
        {
          orgProfileId,
          vendorName: "Amazon Web Services (AWS)",
          assetName: "Customer Personal Data",
          assetType: "personal_data",
          description: "PII including names, emails, addresses, and financial identifiers stored in AWS RDS and S3 for customer account management and service delivery.",
          custodyModel: "third_party",
          criticality: "critical",
          dataClassification: "confidential",
          keyManagementModel: "provider_managed",
          keyStorageLocation: "AWS KMS (eu-west-1)",
          concentrationRiskScore: 78,
          concentrationRiskFactors: { singleProvider: true, regionConcentration: "EU", marketShare: "33%", substituteAvailability: "medium" },
          exitStrategyStatus: "documented",
          exitStrategyDocument: "EXIT-PLAN-AWS-2025-001",
          exitTransitionTimeline: "90 days",
          businessContinuityPlan: "Multi-region failover with Azure as secondary. RPO: 4 hours, RTO: 8 hours. Annual DR test conducted.",
          regulatoryFramework: "GDPR",
          regulatoryArticle: "Article 28 - Processor",
          regulatoryNotes: "Standard Contractual Clauses (SCCs) executed. AWS DPA signed. Annual Article 28 compliance audit scheduled.",
          supervisoryAuthority: "Irish Data Protection Commission",
          notificationRequired: true,
          notificationDeadlineDays: 72,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Fireblocks",
          assetName: "Digital Asset Cold Storage",
          assetType: "digital_assets",
          description: "Cryptocurrency and digital token reserves held in multi-signature cold storage wallets via Fireblocks institutional custody platform.",
          custodyModel: "hybrid",
          criticality: "critical",
          dataClassification: "secret",
          keyManagementModel: "multi_party_computation",
          keyStorageLocation: "Fireblocks MPC (distributed)",
          concentrationRiskScore: 65,
          concentrationRiskFactors: { singleProvider: true, technologyRisk: "MPC dependency", regulatoryChange: "MiCA custody requirements", substituteAvailability: "low" },
          exitStrategyStatus: "documented",
          exitStrategyDocument: "EXIT-PLAN-FIREBLOCKS-2025-002",
          exitTransitionTimeline: "60 days",
          businessContinuityPlan: "Secondary custody arrangement with BitGo. Key ceremony procedures documented. Quarterly cold-to-warm migration drills.",
          regulatoryFramework: "MiCA",
          regulatoryArticle: "Article 75 - Custody and administration of crypto-assets",
          regulatoryNotes: "Compliant with MiCA Title V custody requirements. Segregation of client assets verified quarterly.",
          supervisoryAuthority: "BaFin (Germany)",
          notificationRequired: true,
          notificationDeadlineDays: 30,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "On-Premise HSM Infrastructure",
          assetName: "Encryption Key Material",
          assetType: "cryptographic_keys",
          description: "Master encryption keys, TLS certificates, and signing keys stored in on-premise Hardware Security Modules (Thales Luna Network HSM 7).",
          custodyModel: "self_custody",
          criticality: "critical",
          dataClassification: "secret",
          keyManagementModel: "self_managed",
          keyStorageLocation: "On-premise HSM (Primary: DC-EU-01, DR: DC-EU-02)",
          concentrationRiskScore: 35,
          concentrationRiskFactors: { singleProvider: false, physicalSecurity: "Tier IV data center", keyPersonnelRisk: "3 authorized key custodians", substituteAvailability: "high" },
          exitStrategyStatus: "documented",
          exitStrategyDocument: "KEY-MGMT-BCP-2025-001",
          exitTransitionTimeline: "N/A - self custody",
          businessContinuityPlan: "Dual-HSM configuration with automatic failover. Key ceremony requires 3-of-5 quorum. Annual key rotation schedule.",
          regulatoryFramework: "ISO 27001",
          regulatoryArticle: "A.10.1 - Cryptographic controls",
          regulatoryNotes: "ISO 27001:2022 certified. FIPS 140-2 Level 3 validated HSMs. Annual penetration testing of key management infrastructure.",
          supervisoryAuthority: "Internal CISO Office",
          notificationRequired: false,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Epic Systems",
          assetName: "Patient Health Records",
          assetType: "health_data",
          description: "Protected Health Information (PHI) including patient medical records, lab results, and treatment histories managed in Epic EHR system.",
          custodyModel: "third_party",
          criticality: "critical",
          dataClassification: "secret",
          keyManagementModel: "provider_managed",
          keyStorageLocation: "Epic Hosted (US-Central)",
          concentrationRiskScore: 82,
          concentrationRiskFactors: { singleProvider: true, dataPortability: "limited interoperability", vendorLockIn: "high migration cost", marketDominance: "Epic holds 35% US market" },
          exitStrategyStatus: "draft",
          exitStrategyDocument: "EXIT-PLAN-EPIC-2025-DRAFT",
          exitTransitionTimeline: "180 days",
          businessContinuityPlan: "Epic provides 99.95% uptime SLA. Nightly HL7 FHIR exports to secondary data warehouse. Manual fallback procedures documented.",
          regulatoryFramework: "HIPAA",
          regulatoryArticle: "45 CFR 164.310 - Physical safeguards",
          regulatoryNotes: "BAA executed. Epic SOC 2 Type II report reviewed annually. HITRUST CSF certified environment.",
          supervisoryAuthority: "HHS Office for Civil Rights",
          notificationRequired: true,
          notificationDeadlineDays: 60,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Stripe",
          assetName: "Financial Transaction Logs",
          assetType: "financial_data",
          description: "Payment transaction records, card tokenization data, and billing histories processed through Stripe payment platform.",
          custodyModel: "third_party",
          criticality: "high",
          dataClassification: "confidential",
          keyManagementModel: "provider_managed",
          keyStorageLocation: "Stripe Infrastructure (multi-region)",
          concentrationRiskScore: 55,
          concentrationRiskFactors: { singleProvider: true, pciScope: "reduces PCI scope", regulatoryExposure: "PSD2 SCA requirements", substituteAvailability: "high" },
          exitStrategyStatus: "documented",
          exitStrategyDocument: "EXIT-PLAN-STRIPE-2025-003",
          exitTransitionTimeline: "45 days",
          businessContinuityPlan: "Stripe provides multi-region redundancy. Payment method tokens portable via PCI-compliant migration. Adyen as pre-qualified backup processor.",
          regulatoryFramework: "SOC 2",
          regulatoryArticle: "SOC 2 Type II - Processing Integrity",
          regulatoryNotes: "PCI DSS Level 1 certified. SOC 2 Type II attestation reviewed annually. PSD2 Strong Customer Authentication compliant.",
          supervisoryAuthority: "PCI Security Standards Council",
          notificationRequired: false,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "GitHub Enterprise",
          assetName: "Smart Contract Source Code",
          assetType: "source_code",
          description: "Proprietary smart contract source code, deployment scripts, and audit reports stored in GitHub Enterprise private repositories.",
          custodyModel: "self_custody",
          criticality: "high",
          dataClassification: "confidential",
          keyManagementModel: "self_managed",
          keyStorageLocation: "GitHub Enterprise Cloud (US)",
          concentrationRiskScore: 42,
          concentrationRiskFactors: { singleProvider: true, ipProtection: "critical IP exposure", gitPortability: "highly portable", substituteAvailability: "high" },
          exitStrategyStatus: "documented",
          exitStrategyDocument: "CODE-MIGRATION-PLAN-2025",
          exitTransitionTimeline: "14 days",
          businessContinuityPlan: "Daily automated git mirror to self-hosted GitLab. All repositories cloned locally on CI/CD servers. Code signing keys stored separately in HSM.",
          regulatoryFramework: "general",
          regulatoryArticle: "IP Protection & Trade Secrets",
          regulatoryNotes: "GitHub Enterprise SSO integration. Branch protection rules enforced. Quarterly access reviews. SBOM generation automated.",
          supervisoryAuthority: "Internal Engineering Office",
          notificationRequired: false,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Workday",
          assetName: "Employee HR Data",
          assetType: "employee_data",
          description: "Employee personal data including payroll, benefits, performance reviews, and organizational hierarchy managed in Workday HCM.",
          custodyModel: "third_party",
          criticality: "medium",
          dataClassification: "confidential",
          keyManagementModel: "provider_managed",
          keyStorageLocation: "Workday Cloud (EU)",
          concentrationRiskScore: 48,
          concentrationRiskFactors: { singleProvider: true, dataVolume: "2500 employee records", crossBorderTransfer: "EU-US transfers", substituteAvailability: "medium" },
          exitStrategyStatus: "draft",
          exitStrategyDocument: "EXIT-PLAN-WORKDAY-2025-DRAFT",
          exitTransitionTimeline: "120 days",
          businessContinuityPlan: "Workday provides 99.7% uptime SLA. Monthly data exports in CSV/XML format. SAP SuccessFactors evaluated as alternative.",
          regulatoryFramework: "GDPR",
          regulatoryArticle: "Article 30 - Records of processing activities",
          regulatoryNotes: "Workday DPA executed. EU data residency confirmed. Employee consent management integrated. Works council notification completed.",
          supervisoryAuthority: "CNIL (France)",
          notificationRequired: false,
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "HashiCorp Vault",
          assetName: "API Keys & Secrets",
          assetType: "secrets",
          description: "Application API keys, database credentials, service account tokens, and third-party integration secrets managed in HashiCorp Vault.",
          custodyModel: "self_custody",
          criticality: "high",
          dataClassification: "secret",
          keyManagementModel: "self_managed",
          keyStorageLocation: "HashiCorp Vault (self-hosted, HA cluster)",
          concentrationRiskScore: 30,
          concentrationRiskFactors: { singleProvider: false, selfHosted: true, haConfiguration: "3-node Raft cluster", substituteAvailability: "high" },
          exitStrategyStatus: "not_started",
          exitTransitionTimeline: "30 days",
          businessContinuityPlan: "Raft consensus with 3-node cluster. Automated unseal with AWS KMS auto-unseal. Daily encrypted snapshots to S3. Disaster recovery replication to secondary cluster.",
          regulatoryFramework: "ISO 27001",
          regulatoryArticle: "A.9.4 - System and application access control",
          regulatoryNotes: "Dynamic secrets with automatic rotation. Audit logging enabled. Namespace isolation per environment. Sentinel policies enforced.",
          supervisoryAuthority: "Internal Security Operations",
          notificationRequired: false,
          status: "active",
        },
      ];

      const outsourcingRegisterSeed = [
        {
          orgProfileId,
          vendorName: "Amazon Web Services (AWS)",
          functionName: "Cloud Infrastructure",
          functionDescription: "Core cloud computing infrastructure including compute (EC2/EKS), storage (S3/RDS), networking (VPC/CloudFront), and managed services for the entire application stack.",
          functionCategory: "it_infrastructure",
          criticality: "critical",
          isCriticalOrImportant: true,
          regulatoryClassification: "critical_ict_service",
          subOutsourcingAllowed: true,
          subOutsourcingDetails: "AWS may use sub-processors for specific services. Sub-processor list maintained at aws.amazon.com/compliance/sub-processors.",
          performanceMetrics: { uptimeSla: "99.99%", actualUptime: "99.997%", responseTime: "< 50ms p99", incidentCount: 2, mttr: "15 minutes", lastReviewDate: "2025-10-15" },
          supervisoryNotificationRequired: true,
          supervisoryAuthority: "BaFin / EBA",
          exitPlanStatus: "documented",
          exitPlanDocument: "CLOUD-EXIT-AWS-2025",
          exitTransitionDays: 180,
          businessContinuityPlan: "Multi-AZ deployment with cross-region DR. Azure as secondary cloud provider with terraform IaC portability.",
          concentrationRiskScore: 85,
          regulatoryFramework: "MiCA/DORA",
          regulatoryArticle: "DORA Article 28 - ICT third-party service providers",
          regulatoryNotes: "Classified as critical ICT third-party provider under DORA. Oversight framework established. Exit strategy tested annually.",
          contractReference: "AWS-MSA-2024-001",
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Snowflake",
          functionName: "Data Processing Services",
          functionDescription: "Cloud data warehouse for analytics, compliance reporting, and business intelligence processing of structured and semi-structured data.",
          functionCategory: "data_processing",
          criticality: "important",
          isCriticalOrImportant: true,
          regulatoryClassification: "important_outsourced_function",
          subOutsourcingAllowed: false,
          performanceMetrics: { uptimeSla: "99.9%", actualUptime: "99.95%", queryPerformance: "< 5s for 95th percentile", dataFreshness: "< 15 min lag", lastReviewDate: "2025-09-20" },
          supervisoryNotificationRequired: false,
          supervisoryAuthority: "CNIL (France)",
          exitPlanStatus: "draft",
          exitPlanDocument: "DATA-EXIT-SNOWFLAKE-DRAFT",
          exitTransitionDays: 90,
          businessContinuityPlan: "Data replicated to secondary warehouse (BigQuery). ETL pipelines version-controlled. Data format: Parquet/Iceberg for portability.",
          concentrationRiskScore: 52,
          regulatoryFramework: "GDPR",
          regulatoryArticle: "Article 28(3) - Processor requirements",
          regulatoryNotes: "DPA executed with EU SCCs. Data residency in EU (Frankfurt). Annual SOC 2 Type II review.",
          contractReference: "SNOW-ENT-2024-015",
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "CrowdStrike",
          functionName: "Security Operations Center",
          functionDescription: "Managed endpoint detection and response (EDR), threat intelligence, and 24/7 security monitoring across all corporate and production endpoints.",
          functionCategory: "security_operations",
          criticality: "critical",
          isCriticalOrImportant: true,
          regulatoryClassification: "critical_security_function",
          subOutsourcingAllowed: false,
          performanceMetrics: { uptimeSla: "99.99%", actualUptime: "99.99%", meanDetectionTime: "< 1 min", meanResponseTime: "< 10 min", falsePositiveRate: "< 2%", lastReviewDate: "2025-11-01" },
          supervisoryNotificationRequired: true,
          supervisoryAuthority: "BSI (Germany)",
          exitPlanStatus: "documented",
          exitPlanDocument: "SEC-EXIT-CS-2025",
          exitTransitionDays: 60,
          businessContinuityPlan: "SentinelOne as pre-qualified backup EDR. Agent deployment automation via MDM. Threat intel feeds from multiple sources.",
          concentrationRiskScore: 70,
          regulatoryFramework: "SOC 2",
          regulatoryArticle: "SOC 2 Type II - Security & Availability",
          regulatoryNotes: "FedRAMP authorized. SOC 2 Type II attested. ISO 27001 certified. DORA Article 28 compliant service provider.",
          contractReference: "CS-FALCON-2024-003",
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Stripe",
          functionName: "Payment Processing",
          functionDescription: "Payment gateway services including card processing, subscription billing, invoicing, and PSD2 Strong Customer Authentication for all customer transactions.",
          functionCategory: "data_processing",
          criticality: "important",
          isCriticalOrImportant: true,
          regulatoryClassification: "payment_service_provider",
          subOutsourcingAllowed: true,
          subOutsourcingDetails: "Stripe uses banking partners for settlement. Sub-processor notifications provided via dashboard.",
          performanceMetrics: { uptimeSla: "99.99%", actualUptime: "99.998%", transactionSuccessRate: "99.2%", averageSettlementTime: "2 business days", chargebackRate: "0.04%", lastReviewDate: "2025-10-30" },
          supervisoryNotificationRequired: false,
          supervisoryAuthority: "Central Bank of Ireland",
          exitPlanStatus: "documented",
          exitPlanDocument: "PAY-EXIT-STRIPE-2025",
          exitTransitionDays: 45,
          businessContinuityPlan: "Adyen as pre-qualified backup processor. Payment method tokens portable via PCI migration. Multi-PSP failover architecture.",
          concentrationRiskScore: 55,
          regulatoryFramework: "PCI DSS/SOC 2",
          regulatoryArticle: "PCI DSS v4.0 - Requirement 12.8",
          regulatoryNotes: "PCI DSS Level 1 Service Provider. SOC 2 Type II attested. PSD2 SCA compliant. E-money licensed in EU.",
          contractReference: "STRIPE-MSA-2024-007",
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Okta",
          functionName: "Identity & Access Management",
          functionDescription: "Enterprise identity provider for SSO, MFA, lifecycle management, and API access management across all internal and customer-facing applications.",
          functionCategory: "it_infrastructure",
          criticality: "critical",
          isCriticalOrImportant: true,
          regulatoryClassification: "critical_ict_service",
          subOutsourcingAllowed: false,
          performanceMetrics: { uptimeSla: "99.99%", actualUptime: "99.99%", authLatency: "< 200ms p95", mfaAdoptionRate: "98%", failedLoginRate: "< 0.5%", lastReviewDate: "2025-11-15" },
          supervisoryNotificationRequired: true,
          supervisoryAuthority: "BSI (Germany)",
          exitPlanStatus: "draft",
          exitPlanDocument: "IAM-EXIT-OKTA-DRAFT",
          exitTransitionDays: 120,
          businessContinuityPlan: "Azure AD as secondary IdP with SAML/OIDC federation. SCIM provisioning backup scripts maintained. Break-glass admin accounts on separate IdP.",
          concentrationRiskScore: 75,
          regulatoryFramework: "ISO 27001",
          regulatoryArticle: "A.9.1 - Access control policy",
          regulatoryNotes: "SOC 2 Type II attested. ISO 27001 certified. FedRAMP authorized. DORA-compliant ICT service provider.",
          contractReference: "OKTA-ENT-2024-012",
          status: "active",
        },
        {
          orgProfileId,
          vendorName: "Halogate",
          functionName: "Compliance Monitoring",
          functionDescription: "Automated compliance monitoring, regulatory intelligence, privacy program management, and audit evidence collection platform.",
          functionCategory: "compliance",
          criticality: "standard",
          isCriticalOrImportant: false,
          regulatoryClassification: "standard_outsourced_function",
          subOutsourcingAllowed: false,
          performanceMetrics: { uptimeSla: "99.9%", actualUptime: "99.92%", complianceCheckFrequency: "daily", alertDeliveryTime: "< 5 min", lastReviewDate: "2025-12-01" },
          supervisoryNotificationRequired: false,
          supervisoryAuthority: "Internal Compliance Office",
          exitPlanStatus: "not_started",
          exitTransitionDays: 60,
          businessContinuityPlan: "Compliance data exportable in standard formats (CSV, JSON, PDF). Manual compliance tracking spreadsheets maintained as fallback.",
          concentrationRiskScore: 25,
          regulatoryFramework: "general",
          regulatoryArticle: "Internal compliance policy",
          regulatoryNotes: "SOC 2 Type II in progress. GDPR-compliant data processing. EU data residency. Annual vendor assessment completed.",
          contractReference: "HG-SaaS-2025-001",
          status: "active",
        },
      ];

      const concentrationRiskSeed = [
        {
          orgProfileId,
          assessmentName: "Q4 2025 Annual Concentration Risk Assessment",
          assessmentDate: new Date("2025-10-15"),
          assessmentScope: "All critical and important outsourcing arrangements and custody providers",
          overallRiskScore: 62,
          overallRiskLevel: "medium",
          findings: [
            { id: "F-001", title: "AWS single-cloud dependency", severity: "high", description: "85% of compute infrastructure hosted on AWS. Migration to multi-cloud architecture recommended.", status: "mitigating" },
            { id: "F-002", title: "Limited crypto custody alternatives", severity: "medium", description: "Fireblocks is sole MPC custody provider. BitGo pre-qualified but not actively tested.", status: "monitoring" },
            { id: "F-003", title: "EU geographic concentration", severity: "low", description: "92% of data processing occurs in EU-West region. DR site in EU-Central provides geographic diversity.", status: "accepted" },
          ],
          vendorConcentration: { totalVendors: 14, criticalVendors: 5, singlePointOfFailure: 2, herfindahlIndex: 0.18, topVendorShare: "AWS: 42%" },
          geographicConcentration: { primaryRegion: "EU-West (Ireland)", secondaryRegion: "EU-Central (Frankfurt)", usPresence: "Stripe, GitHub", asiaPacificPresence: "None" },
          singlePointsOfFailure: [
            { vendor: "AWS", function: "Cloud Infrastructure", impact: "Total platform outage", mitigation: "Azure DR environment" },
            { vendor: "Okta", function: "Identity Management", impact: "Authentication failure", mitigation: "Break-glass Azure AD accounts" },
          ],
          mitigationActions: [
            { id: "M-001", action: "Implement multi-cloud Kubernetes deployment", deadline: "2026-Q2", owner: "Platform Engineering", status: "in_progress", priority: "high" },
            { id: "M-002", action: "Activate BitGo as secondary custody provider", deadline: "2026-Q1", owner: "Treasury Operations", status: "planned", priority: "medium" },
            { id: "M-003", action: "Complete Azure AD integration as backup IdP", deadline: "2026-Q1", owner: "Security Operations", status: "in_progress", priority: "high" },
          ],
          nextReviewDate: new Date("2026-04-15"),
          assessedBy: "Chief Risk Officer",
          approvedBy: "Board Risk Committee",
          status: "approved",
        },
        {
          orgProfileId,
          assessmentName: "Q1 2026 Cloud Provider Concentration Review",
          assessmentDate: new Date("2026-01-10"),
          assessmentScope: "Cloud infrastructure and ICT service provider concentration analysis",
          overallRiskScore: 45,
          overallRiskLevel: "low",
          findings: [
            { id: "F-004", title: "Multi-cloud progress on track", severity: "low", description: "Azure DR environment operational. 15% of non-critical workloads migrated. Terraform IaC ensures portability.", status: "mitigating" },
            { id: "F-005", title: "Snowflake data warehouse dependency", severity: "medium", description: "BigQuery mirror established but queries not optimized. Full parity expected by Q2 2026.", status: "in_progress" },
          ],
          vendorConcentration: { totalVendors: 14, criticalVendors: 5, singlePointOfFailure: 1, herfindahlIndex: 0.15, topVendorShare: "AWS: 38% (down from 42%)" },
          geographicConcentration: { primaryRegion: "EU-West (Ireland)", secondaryRegion: "EU-Central (Frankfurt)", usPresence: "Stripe, GitHub", asiaPacificPresence: "AWS Singapore (DR testing)" },
          singlePointsOfFailure: [
            { vendor: "Okta", function: "Identity Management", impact: "Authentication failure", mitigation: "Azure AD backup operational, automated failover configured" },
          ],
          mitigationActions: [
            { id: "M-004", action: "Complete BigQuery query optimization", deadline: "2026-Q2", owner: "Data Engineering", status: "in_progress", priority: "medium" },
            { id: "M-005", action: "Test Okta-to-Azure AD automated failover", deadline: "2026-Q1", owner: "Security Operations", status: "planned", priority: "high" },
          ],
          nextReviewDate: new Date("2026-07-10"),
          assessedBy: "VP of Engineering",
          status: "draft",
        },
      ];

      await db.insert(custodyArrangements).values(custodyArrangementsSeed);
      await db.insert(outsourcingRegister).values(outsourcingRegisterSeed);
      await db.insert(concentrationRiskAssessments).values(concentrationRiskSeed);

      await logAuditEvent(req, "SEED", "custody_doctrine", null, "Seeded custody & outsourcing doctrine data");

      res.json({
        message: "Custody doctrine data seeded successfully",
        seeded: true,
        counts: {
          custodyArrangements: custodyArrangementsSeed.length,
          outsourcingRegister: outsourcingRegisterSeed.length,
          concentrationRiskAssessments: concentrationRiskSeed.length,
        },
      });
    } catch (error) {
      logger.error("Error seeding custody doctrine data:", error);
      res.status(500).json({ error: "Failed to seed custody doctrine data" });
    }
  }));

  app.post("/api/responsibility-allocation/seed", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(401).json({ error: "orgProfileId is required" });
      }

      const existingMatrices = await db.select().from(responsibilityMatrices).where(eq(responsibilityMatrices.orgProfileId, orgProfileId)).limit(1);
      if (existingMatrices.length > 0) {
        return res.json({ message: "Responsibility allocation data already exists for this organization", seeded: false });
      }

      const [micaMatrix] = await db.insert(responsibilityMatrices).values({
        orgProfileId,
        title: "MiCA CASP-Operator Responsibility Matrix",
        description: "Comprehensive RACI matrix mapping MiCA regulatory obligations between the CASP entity, technology operator, and national competent authority.",
        framework: "mica",
        scope: "full",
        status: "active",
        version: "1.0",
        parties: [
          { id: "casp", name: "CASP Entity", role: "Regulated Service Provider", type: "internal" },
          { id: "tech_operator", name: "Technology Operator", role: "Infrastructure Provider", type: "external" },
          { id: "nca", name: "National Competent Authority", role: "Supervisor", type: "regulator" },
        ],
      }).returning();

      const [gdprMatrix] = await db.insert(responsibilityMatrices).values({
        orgProfileId,
        title: "GDPR Controller-Processor Responsibility Matrix",
        description: "RACI matrix defining data protection responsibilities between the data controller, data processor, and supervisory authority under GDPR.",
        framework: "gdpr",
        scope: "data_processing",
        status: "active",
        version: "1.0",
        parties: [
          { id: "controller", name: "Data Controller", role: "Controller", type: "internal" },
          { id: "processor", name: "Data Processor", role: "Processor", type: "external" },
          { id: "dpa", name: "Data Protection Authority", role: "Supervisor", type: "regulator" },
        ],
      }).returning();

      const [soc2Matrix] = await db.insert(responsibilityMatrices).values({
        orgProfileId,
        title: "SOC 2 Vendor Management Responsibility Matrix",
        description: "RACI matrix for SOC 2 trust service criteria responsibilities across the service organization, sub-service organizations, and external auditors.",
        framework: "soc2",
        scope: "security",
        status: "draft",
        version: "1.0",
        parties: [
          { id: "org", name: "Organization", role: "Service Organization", type: "internal" },
          { id: "vendor", name: "Service Provider", role: "Sub-service Organization", type: "external" },
          { id: "auditor", name: "External Auditor", role: "Assessor", type: "external" },
        ],
      }).returning();

      const micaEntries = [
        { orgProfileId, matrixId: micaMatrix.id, obligationTitle: "Asset Custody & Safekeeping", obligationRef: "Art. 75", responsibleParty: "casp", accountableParty: "casp", consultedParties: ["tech_operator"], informedParties: ["nca"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: micaMatrix.id, obligationTitle: "Segregation of Client Assets", obligationRef: "Art. 70(2)", responsibleParty: "casp", accountableParty: "casp", consultedParties: ["tech_operator", "nca"], informedParties: [] as string[], implementationStatus: "implemented" },
        { orgProfileId, matrixId: micaMatrix.id, obligationTitle: "Infrastructure Availability", obligationRef: "Art. 68", responsibleParty: "tech_operator", accountableParty: "casp", consultedParties: [] as string[], informedParties: ["nca"], implementationStatus: "in_progress" },
        { orgProfileId, matrixId: micaMatrix.id, obligationTitle: "Incident Reporting to NCA", obligationRef: "Art. 77", responsibleParty: "casp", accountableParty: "casp", consultedParties: ["tech_operator"], informedParties: ["nca"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: micaMatrix.id, obligationTitle: "Key Management Procedures", obligationRef: "Art. 75(4)", responsibleParty: "tech_operator", accountableParty: "casp", consultedParties: ["casp"], informedParties: ["nca"], implementationStatus: "in_progress" },
      ];

      const gdprEntries = [
        { orgProfileId, matrixId: gdprMatrix.id, obligationTitle: "Determining Processing Purposes", obligationRef: "Art. 5(1)(b)", responsibleParty: "controller", accountableParty: "controller", consultedParties: ["processor"], informedParties: ["dpa"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: gdprMatrix.id, obligationTitle: "Data Security Measures", obligationRef: "Art. 32", responsibleParty: "processor", accountableParty: "controller", consultedParties: ["controller"], informedParties: ["dpa"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: gdprMatrix.id, obligationTitle: "Data Subject Access Requests", obligationRef: "Art. 15", responsibleParty: "controller", accountableParty: "controller", consultedParties: ["processor"], informedParties: [] as string[], implementationStatus: "in_progress" },
        { orgProfileId, matrixId: gdprMatrix.id, obligationTitle: "Breach Notification", obligationRef: "Art. 33-34", responsibleParty: "processor", accountableParty: "controller", consultedParties: [] as string[], informedParties: ["dpa"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: gdprMatrix.id, obligationTitle: "DPIA Conduct", obligationRef: "Art. 35", responsibleParty: "controller", accountableParty: "controller", consultedParties: ["processor", "dpa"], informedParties: [] as string[], implementationStatus: "not_started" },
      ];

      const soc2Entries = [
        { orgProfileId, matrixId: soc2Matrix.id, obligationTitle: "Access Control Policy", obligationRef: "CC6.1", responsibleParty: "org", accountableParty: "org", consultedParties: ["vendor"], informedParties: ["auditor"], implementationStatus: "implemented" },
        { orgProfileId, matrixId: soc2Matrix.id, obligationTitle: "Change Management", obligationRef: "CC8.1", responsibleParty: "org", accountableParty: "org", consultedParties: ["vendor"], informedParties: ["auditor"], implementationStatus: "in_progress" },
        { orgProfileId, matrixId: soc2Matrix.id, obligationTitle: "Vendor Risk Assessment", obligationRef: "CC9.2", responsibleParty: "org", accountableParty: "org", consultedParties: ["vendor", "auditor"], informedParties: [] as string[], implementationStatus: "implemented" },
        { orgProfileId, matrixId: soc2Matrix.id, obligationTitle: "Incident Response", obligationRef: "CC7.3-4", responsibleParty: "vendor", accountableParty: "org", consultedParties: [] as string[], informedParties: ["auditor"], implementationStatus: "in_progress" },
        { orgProfileId, matrixId: soc2Matrix.id, obligationTitle: "System Monitoring", obligationRef: "CC7.1-2", responsibleParty: "vendor", accountableParty: "org", consultedParties: ["org"], informedParties: ["auditor"], implementationStatus: "not_started" },
      ];

      await db.insert(responsibilityMatrixEntries).values([...micaEntries, ...gdprEntries, ...soc2Entries]);

      const contractTemplatesSeed = [
        {
          orgProfileId,
          templateName: "CASP-Operator Service Agreement",
          templateType: "casp_operator",
          framework: "mica",
          description: "Service agreement template between a Crypto-Asset Service Provider and its technology/infrastructure operator under MiCA regulations.",
          version: "1.0",
          status: "active",
          clauses: [
            { id: "clause-1", title: "Custody Obligations", text: "The Operator shall maintain segregated custody of all client crypto-assets in accordance with MiCA Article 75. All assets must be held in dedicated wallets with documented key management procedures.", isRequired: true, regulatoryRef: "MiCA Art. 75" },
            { id: "clause-2", title: "Key Management", text: "Private key generation, storage, and usage shall follow industry best practices including HSM-based storage. Key ceremony procedures must be documented and witnessed by authorized personnel.", isRequired: true, regulatoryRef: "MiCA Art. 75(4)" },
            { id: "clause-3", title: "Incident Reporting", text: "Any security incident, unauthorized access, or operational disruption must be reported to the CASP within 4 hours. The CASP retains responsibility for NCA notification within regulatory timelines.", isRequired: true, regulatoryRef: "MiCA Art. 77" },
            { id: "clause-4", title: "Exit Provisions", text: "Upon termination, all client assets must be transferred within 30 business days. The Operator shall provide full data export and transition assistance for a minimum of 90 days.", isRequired: true, regulatoryRef: "MiCA Art. 73" },
            { id: "clause-5", title: "Audit Rights", text: "The CASP and its appointed auditors shall have unrestricted access to audit the Operator's systems, processes, and controls. Audits may be conducted annually or upon material incident.", isRequired: true, regulatoryRef: "MiCA Art. 68" },
            { id: "clause-6", title: "Liability Allocation", text: "The CASP remains ultimately liable to clients for all custodied assets. The Operator shall maintain professional indemnity insurance covering operational losses and security breaches.", isRequired: false, regulatoryRef: "MiCA Art. 75(7)" },
          ],
        },
        {
          orgProfileId,
          templateName: "GDPR Data Processing Agreement",
          templateType: "data_processing",
          framework: "gdpr",
          description: "Standard data processing agreement template compliant with GDPR Article 28 requirements for controller-processor relationships.",
          version: "1.0",
          status: "active",
          clauses: [
            { id: "clause-1", title: "Processing Scope & Purpose", text: "The Processor shall process personal data only on documented instructions from the Controller. The scope, nature, and purpose of processing are defined in Annex A to this agreement.", isRequired: true, regulatoryRef: "GDPR Art. 28(3)(a)" },
            { id: "clause-2", title: "Security Measures", text: "The Processor shall implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk. These measures are detailed in Annex B and subject to annual review.", isRequired: true, regulatoryRef: "GDPR Art. 32" },
            { id: "clause-3", title: "Sub-Processing", text: "The Processor shall not engage another processor without prior specific or general written authorization of the Controller. Current sub-processors are listed in Annex C with 30-day change notification.", isRequired: true, regulatoryRef: "GDPR Art. 28(2)" },
            { id: "clause-4", title: "Breach Notification", text: "The Processor shall notify the Controller without undue delay after becoming aware of a personal data breach. Notification shall include the nature of the breach and recommended mitigation measures.", isRequired: true, regulatoryRef: "GDPR Art. 33" },
            { id: "clause-5", title: "DSAR Assistance", text: "The Processor shall assist the Controller in responding to data subject access requests. Technical measures shall enable automated extraction and portability of personal data upon request.", isRequired: true, regulatoryRef: "GDPR Art. 28(3)(e)" },
            { id: "clause-6", title: "Data Deletion", text: "Upon termination of processing services, the Processor shall delete or return all personal data and certify destruction. Backup copies shall be purged within 90 days of termination.", isRequired: true, regulatoryRef: "GDPR Art. 28(3)(g)" },
          ],
        },
        {
          orgProfileId,
          templateName: "Outsourcing Agreement",
          templateType: "outsourcing",
          framework: "general",
          description: "General-purpose outsourcing agreement template for critical and important business functions with regulatory compliance provisions.",
          version: "1.0",
          status: "active",
          clauses: [
            { id: "clause-1", title: "Service Scope & Deliverables", text: "The Service Provider shall deliver the services described in the Service Level Agreement attached as Schedule 1. Any material changes to service scope require written amendment to this agreement.", isRequired: true, regulatoryRef: "DORA Art. 30(2)" },
            { id: "clause-2", title: "Performance Metrics & SLAs", text: "Service levels, key performance indicators, and remedies for non-performance are defined in Schedule 2. Monthly performance reports shall be provided with quarterly business reviews.", isRequired: true, regulatoryRef: "DORA Art. 30(3)" },
            { id: "clause-3", title: "Audit Rights", text: "The Organization and its regulators shall have the right to audit the Service Provider's operations, controls, and compliance. The Service Provider shall cooperate fully with all audit activities.", isRequired: true, regulatoryRef: "DORA Art. 28(8)" },
            { id: "clause-4", title: "Exit Planning", text: "A documented exit plan shall be maintained and tested annually. The Service Provider shall provide transition assistance for a minimum period of 6 months following termination notice.", isRequired: true, regulatoryRef: "DORA Art. 28(7)" },
            { id: "clause-5", title: "Business Continuity", text: "The Service Provider shall maintain and test business continuity and disaster recovery plans. Recovery time objectives shall not exceed those specified in Schedule 2.", isRequired: true, regulatoryRef: "DORA Art. 11" },
            { id: "clause-6", title: "Confidentiality", text: "All confidential information exchanged under this agreement shall be protected in accordance with industry standards. Non-disclosure obligations survive termination for a period of 5 years.", isRequired: false, regulatoryRef: "General" },
          ],
        },
        {
          orgProfileId,
          templateName: "Joint Controller Agreement",
          templateType: "joint_controller",
          framework: "gdpr",
          description: "Agreement template for joint controller arrangements under GDPR Article 26, defining respective responsibilities for data protection compliance.",
          version: "1.0",
          status: "draft",
          clauses: [
            { id: "clause-1", title: "Roles & Responsibilities", text: "The parties jointly determine the purposes and means of processing personal data as described in this agreement. Each party's specific responsibilities are allocated in Schedule A.", isRequired: true, regulatoryRef: "GDPR Art. 26(1)" },
            { id: "clause-2", title: "Legal Basis for Processing", text: "Each party shall ensure a valid legal basis exists for its processing activities. The parties shall coordinate to ensure consistent and transparent communication of legal bases to data subjects.", isRequired: true, regulatoryRef: "GDPR Art. 6" },
            { id: "clause-3", title: "Data Subject Rights", text: "The parties shall designate a single contact point for data subject requests. Each party shall assist the other in fulfilling data subject rights within the required timeframes.", isRequired: true, regulatoryRef: "GDPR Art. 26(1)" },
            { id: "clause-4", title: "Contact Point", text: "The designated contact point for data subjects is identified in Schedule B. All data subject communications shall be routed through this contact point and forwarded to the relevant party within 48 hours.", isRequired: true, regulatoryRef: "GDPR Art. 26(1)" },
            { id: "clause-5", title: "Liability", text: "Each party shall be liable for damages caused by processing that infringes this agreement or applicable data protection law. Joint and several liability applies to data subjects regardless of internal allocation.", isRequired: true, regulatoryRef: "GDPR Art. 82" },
          ],
        },
      ];

      await db.insert(contractTemplates).values(contractTemplatesSeed);

      await logAuditEvent(req, "SEED", "responsibility_allocation", null, "Seeded responsibility matrices, entries, and contract templates");

      res.json({
        message: "Responsibility allocation data seeded successfully",
        seeded: true,
        counts: {
          responsibilityMatrices: 3,
          responsibilityMatrixEntries: 15,
          contractTemplates: contractTemplatesSeed.length,
        },
      });
    } catch (error) {
      logger.error("Error seeding responsibility allocation data:", error);
      res.status(500).json({ error: "Failed to seed responsibility allocation data" });
    }
  }));

  seedCarfDataOnStartup().catch(err => logger.error("Error seeding CARF data:", err));
  seedAccessReviewDataOnStartup().catch(err => logger.error("Error seeding access review data:", err));
  seedDoraCompletionData().catch(err => logger.error("Error seeding DORA completion data:", err));
  seedClientOnboardingDataOnStartup().catch(err => logger.error("Error seeding client onboarding data:", err));
  seedAdminDiagramsOnStartup().catch(err => logger.error("Error seeding admin diagrams:", err));
  seedRegulatoryUpdatesOnStartup().catch(err => logger.error("Error seeding regulatory updates:", err));
  seedCustomerExperienceData().catch(err => logger.error("Error seeding customer experience data:", err));
  seedHelpCenterData().catch(err => logger.error("Error seeding help center data:", err));

  // Seed Merkle trees and proofs from existing blockchain anchors
  import('./services/merkleTreeService.js').then(({ merkleTreeService }) => {
    merkleTreeService.seedFromExistingAnchors().catch(err => 
      logger.warn("Error seeding Merkle trees from anchors:", err)
    );
  }).catch(err => logger.warn("Error loading MerkleTreeService (optional):", err));

  app.use('/api/*', (req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found', code: 'ENDPOINT_NOT_FOUND' });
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

  return httpServer;
}
