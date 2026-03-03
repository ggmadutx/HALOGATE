import fs from 'fs';

const content = fs.readFileSync('shared/schema.ts', 'utf-8');
const lines = content.split('\n');

const IMPORTS_HEADER = `import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";
`;

// ============================================================================
// Step 1: Find all top-level export boundaries
// ============================================================================
// Each entry: { lineNum, name, kind }
const exports = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const lineNum = i + 1;
  
  // Match export declarations
  let m;
  if ((m = line.match(/^export\s+const\s+(\w+)\s*(?::|=)/))) {
    exports.push({ lineNum, name: m[1], kind: 'const' });
  } else if ((m = line.match(/^export\s+type\s+(\w+)\s*=/))) {
    exports.push({ lineNum, name: m[1], kind: 'type' });
  } else if ((m = line.match(/^export\s+interface\s+(\w+)/))) {
    exports.push({ lineNum, name: m[1], kind: 'interface' });
  } else if ((m = line.match(/^export\s+function\s+(\w+)/))) {
    exports.push({ lineNum, name: m[1], kind: 'function' });
  } else if ((m = line.match(/^const\s+(\w+)\s*(?::|=)/))) {
    exports.push({ lineNum, name: m[1], kind: 'const_private' });
  }
}

console.log(`Found ${exports.length} top-level declarations`);

// ============================================================================
// Step 2: Domain assignment map
// ============================================================================
const domainMap = {};
function assign(domain, names) {
  for (const name of names) domainMap[name] = domain;
}

// CORE
assign('core', [
  'userRoleEnum', 'userStatusEnum', 'platformStaffRoleEnum', 'onboardingModeEnum',
  'subscriptionTierEnum', 'airdropComplianceStatusEnum',
  'lifecycleStageEnum', 'orgMaturityEnum', 'lifecycleTaskTypeEnum', 'automationTriggerEnum',
  'SubscriptionTier', 'UserRole', 'TierSeatConfig', 'ConnectorCategory', 'ConnectorTierConfig',
  'TIER_SEAT_CONFIG', 'TIER_ORDER', 'CONNECTOR_TIER_CONFIG',
  'isConnectorAvailableForTier', 'getMinimumTierForConnector', 'getAvailableConnectorsForTier',
  'RoleMetadata', 'ROLE_METADATA', 'isRoleAvailableForTier', 'getMinimumTierForRole',
  'PlatformStaffRole', 'PlatformPermissionSection', 'PlatformRoleDefinition',
  'PLATFORM_PERMISSION_SECTIONS', 'PLATFORM_ROLE_DEFINITIONS', 'PLATFORM_STAFF_PERMISSIONS',
  'getStaffPermissions', 'hasPermissionSection', 'getAccessibleSections',
  'getRolesByDomain', 'getActiveRoles', 'getOrgChart',
  'airdropCompliance', 'insertAirdropComplianceSchema', 'InsertAirdropCompliance', 'AirdropCompliance',
  'sessions', 'users', 'demoAccessLinks', 'userPreferences',
  'marketplaceSubscriptions', 'emailNurtureSubscriptions', 'platformStaff',
  'insertUserSchema', 'UpsertUser', 'User', 'InsertUser',
  'insertDemoAccessLinkSchema', 'InsertDemoAccessLink', 'DemoAccessLink',
  'insertUserPreferencesSchema', 'InsertUserPreferences', 'UserPreferences',
  'insertMarketplaceSubscriptionSchema', 'InsertMarketplaceSubscription', 'MarketplaceSubscription',
  'insertEmailNurtureSubscriptionSchema', 'InsertEmailNurtureSubscription', 'EmailNurtureSubscription',
  'insertPlatformStaffSchema', 'InsertPlatformStaff', 'PlatformStaff',
  'usersRelations', 'marketplaceSubscriptionsRelations',
]);

// PRIVACY
assign('privacy', [
  'dsarStatusEnum', 'dsarTypeEnum', 'dataClassificationEnum', 'storageLocationEnum',
  'dsarTemplateTypeEnum', 'encryptionKeyStatusEnum', 'proofTypeEnum',
  'cryptoShreddingSessionStatusEnum', 'lawEnforcementStatusEnum',
  'controlDomainEnum', 'controlFrequencyEnum', 'controlStatusEnum',
  'privacyArchitectureStatusEnum', 'piaStatusEnum', 'dpiaStatusEnum',
  'highRiskTriggerEnum', 'lawfulBasisEnum',
  'dsarRequests', 'dsarResponseTemplates', 'dataInventory',
  'encryptionKeys', 'shreddingEvents', 'proofArtifacts', 'recoveryChallenges',
  'cryptoShreddingDemos', 'cryptoShreddingSessions', 'cryptoShreddingAuditLog',
  'destructionCertificates', 'lawEnforcementRequests', 'biometricConsents', 'cookieConsents',
  'privacyControls', 'privacyArchitecture', 'privacyLinterScans', 'dataLabels', 'permissionAudits',
  'piiLeakScans', 'dpias', 'privacyImpactAssessments', 'dataProtectionImpactAssessments',
  'dsarSlaConfig', 'dsarRequestsRelations', 'controlEvidence', 'controlAssessments',
  'insertDsarRequestSchema', 'DsarRequest', 'InsertDsarRequest',
  'insertDsarResponseTemplateSchema', 'InsertDsarResponseTemplate', 'DsarResponseTemplate',
  'insertDataInventorySchema', 'DataInventoryItem', 'InsertDataInventoryItem',
  'insertEncryptionKeySchema', 'InsertEncryptionKey', 'EncryptionKey',
  'insertShreddingEventSchema', 'InsertShreddingEvent', 'ShreddingEvent',
  'insertProofArtifactSchema', 'InsertProofArtifact', 'ProofArtifact',
  'insertRecoveryChallengeSchema', 'InsertRecoveryChallenge', 'RecoveryChallenge',
  'insertCryptoShreddingDemoSchema', 'InsertCryptoShreddingDemo', 'CryptoShreddingDemo',
  'insertCryptoShreddingSessionSchema', 'InsertCryptoShreddingSession', 'CryptoShreddingSession',
  'insertCryptoShreddingAuditLogSchema', 'InsertCryptoShreddingAuditLog', 'CryptoShreddingAuditLog',
  'insertDestructionCertificateSchema', 'DestructionCertificate', 'InsertDestructionCertificate',
  'insertLawEnforcementRequestSchema', 'LawEnforcementRequest', 'InsertLawEnforcementRequest',
  'insertBiometricConsentSchema', 'BiometricConsent', 'InsertBiometricConsent',
  'insertCookieConsentSchema', 'CookieConsent', 'InsertCookieConsent',
  'insertPrivacyControlSchema', 'PrivacyControl', 'InsertPrivacyControl',
  'insertControlEvidenceSchema', 'ControlEvidence', 'InsertControlEvidence',
  'insertControlAssessmentSchema', 'ControlAssessment', 'InsertControlAssessment',
  'insertPrivacyLinterScanSchema', 'PrivacyLinterScan', 'InsertPrivacyLinterScan',
  'insertDataLabelSchema', 'DataLabel', 'InsertDataLabel',
  'insertPermissionAuditSchema', 'PermissionAudit', 'InsertPermissionAudit',
  'insertPrivacyArchitectureSchema', 'PrivacyArchitecture', 'InsertPrivacyArchitecture',
  'insertPrivacyImpactAssessmentSchema', 'PrivacyImpactAssessment', 'InsertPrivacyImpactAssessment',
  'insertDataProtectionImpactAssessmentSchema', 'DataProtectionImpactAssessment', 'InsertDataProtectionImpactAssessment',
  'insertPiiLeakScanSchema', 'PiiLeakScan', 'InsertPiiLeakScan',
  'insertDpiaSchema', 'Dpia', 'InsertDpia',
  'insertDsarSlaConfigSchema', 'DsarSlaConfigRecord', 'InsertDsarSlaConfig',
  'consentRecords', 'consentIntegrations', 'consentTemplates', 'consentDashboards',
  'insertConsentRecordSchema', 'InsertConsentRecord', 'ConsentRecord',
  'insertConsentIntegrationSchema', 'InsertConsentIntegration', 'ConsentIntegration',
  'insertConsentTemplateSchema', 'InsertConsentTemplate', 'ConsentTemplate',
  'insertConsentDashboardSchema', 'InsertConsentDashboard', 'ConsentDashboard',
  'consentPurposeEnum', 'consentStatusEnum', 'consentMethodEnum',
  'privacyByDesignStatusEnum', 'privacyByDesignReviews',
  'insertPrivacyByDesignReviewSchema', 'InsertPrivacyByDesignReview', 'PrivacyByDesignReview',
  'dataRedactionPolicies', 'insertDataRedactionPolicySchema', 'InsertDataRedactionPolicy', 'DataRedactionPolicy',
]);

// TRAINING
assign('training', [
  'trainingStatusEnum', 'policyStatusEnum', 'assignmentScopeEnum',
  'trainingModules', 'trainingProgress', 'trainingAssignments',
  'trainingQuestions', 'trainingQuizAttempts', 'phishingSimulations',
  'policies', 'policyTemplates', 'policyVersionHistory', 'policyDrafts', 'policyDraftApprovals',
  'trainingProgressRelations', 'trainingAssignmentsRelations',
  'insertTrainingModuleSchema', 'TrainingModule', 'InsertTrainingModule',
  'insertTrainingProgressSchema', 'TrainingProgressItem', 'InsertTrainingProgress',
  'insertTrainingAssignmentSchema', 'TrainingAssignment', 'InsertTrainingAssignment',
  'insertTrainingQuestionSchema', 'TrainingQuestion', 'InsertTrainingQuestion',
  'insertTrainingQuizAttemptSchema', 'TrainingQuizAttempt', 'InsertTrainingQuizAttempt',
  'insertPhishingSimulationSchema', 'PhishingSimulation', 'InsertPhishingSimulation',
  'insertPolicySchema', 'Policy', 'InsertPolicy',
  'insertPolicyTemplateSchema', 'PolicyTemplate', 'InsertPolicyTemplate',
  'insertPolicyVersionHistorySchema', 'PolicyVersionHistoryRecord', 'InsertPolicyVersionHistory',
  'insertPolicyDraftSchema', 'PolicyDraft', 'InsertPolicyDraft',
  'insertPolicyDraftApprovalSchema', 'PolicyDraftApproval', 'InsertPolicyDraftApproval',
]);

// COMPLIANCE
assign('compliance', [
  'roadmapPhaseEnum', 'incidentSeverityEnum', 'protocolUpgradeStatusEnum',
  'securityAuditStatusEnum', 'jurisdictionEnum', 'slaStatusEnum',
  'complianceControls', 'auditLogs', 'securityScanResults', 'securityScanSchedules',
  'roadmapTasks', 'incidents', 'smartContractAudits',
  'regulatoryDocuments', 'implementationMilestones',
  'complianceCalendar', 'comprehensivePrograms', 'vendorManagement', 'vendors',
  'policyWorkspace', 'evidenceLibrary', 'datasetTracking',
  'frameworkVersions', 'controlMappings', 'expertCredentials',
  'controlMappingReviews', 'controlMappingAuditLog', 'mappingValidationConfig',
  'insertRoadmapTaskSchema', 'RoadmapTask', 'InsertRoadmapTask',
  'insertIncidentSchema', 'Incident', 'InsertIncident',
  'insertSmartContractAuditSchema', 'SmartContractAudit', 'InsertSmartContractAudit',
  'insertRegulatoryDocumentSchema', 'RegulatoryDocument', 'InsertRegulatoryDocument',
  'insertImplementationMilestoneSchema', 'ImplementationMilestone', 'InsertImplementationMilestone',
  'insertComplianceControlSchema', 'ComplianceControl', 'InsertComplianceControl',
  'insertAuditLogSchema', 'AuditLog', 'InsertAuditLog',
  'insertSecurityScanResultSchema', 'SecurityScanResult', 'InsertSecurityScanResult',
  'insertSecurityScanScheduleSchema', 'SecurityScanSchedule', 'InsertSecurityScanSchedule',
  'insertComplianceCalendarSchema', 'ComplianceCalendarEvent', 'InsertComplianceCalendar',
  'insertComprehensiveProgramSchema', 'ComprehensiveProgram', 'InsertComprehensiveProgram',
  'insertVendorSchema', 'Vendor', 'InsertVendor',
  'insertVendorManagementSchema', 'VendorManagementRecord', 'InsertVendorManagement',
  'insertPolicyWorkspaceSchema', 'PolicyWorkspaceItem', 'InsertPolicyWorkspace',
  'insertEvidenceLibrarySchema', 'EvidenceLibraryItem', 'InsertEvidenceLibrary',
  'insertDatasetTrackingSchema', 'DatasetTrackingItem', 'InsertDatasetTracking',
  'insertFrameworkVersionSchema', 'FrameworkVersion', 'InsertFrameworkVersion',
  'insertControlMappingSchema', 'ControlMapping', 'InsertControlMapping',
  'insertExpertCredentialSchema', 'ExpertCredential', 'InsertExpertCredential',
  'insertControlMappingReviewSchema', 'ControlMappingReview', 'InsertControlMappingReview',
  'insertControlMappingAuditLogSchema', 'ControlMappingAuditLogEntry', 'InsertControlMappingAuditLog',
  'insertMappingValidationConfigSchema', 'MappingValidationConfigRecord', 'InsertMappingValidationConfig',
  'complianceProgramStatusEnum', 'vendorRiskLevelEnum', 'vendorStatusEnum',
  'controlMappingStatusEnum', 'mappingDirectionEnum', 'confidenceLevelEnum',
  'playbookStatusEnum', 'actionItemPriorityEnum',
  'playbookScenarios', 'playbookPhases', 'playbookActionItems', 'playbookProgress',
  'insertPlaybookScenarioSchema', 'PlaybookScenario', 'InsertPlaybookScenario',
  'insertPlaybookPhaseSchema', 'PlaybookPhase', 'InsertPlaybookPhase',
  'insertPlaybookActionItemSchema', 'PlaybookActionItem', 'InsertPlaybookActionItem',
  'insertPlaybookProgressSchema', 'PlaybookProgress', 'InsertPlaybookProgress',
  'complianceTaskStatusEnum', 'complianceTaskPriorityEnum',
  'crossFrameworkMappings', 'insertCrossFrameworkMappingSchema', 'InsertCrossFrameworkMapping', 'CrossFrameworkMapping',
]);

// REGULATORY
assign('regulatory', [
  'micaObligations', 'micaCompletionTasks', 'micaGovernanceStructures',
  'micaGovernancePolicies', 'micaGovernanceReviews', 'micaGovernanceRoles',
  'doraCompletionTasks', 'doraResilienceTests', 'doraRiskAssessments',
  'doraIctIncidents', 'doraThirdPartyProviders',
  'regulationAnalyses', 'generatedControls',
  'impactLevelEnum', 'automationReadinessEnum', 'halogatePillarEnum',
  'insertRegulationAnalysisSchema', 'RegulationAnalysis', 'InsertRegulationAnalysis',
  'insertGeneratedControlSchema', 'GeneratedControl', 'InsertGeneratedControl',
  'micaObligationStatusEnum', 'micaCategoryEnum', 'micaGovernanceStatusEnum',
  'insertMicaObligationSchema', 'InsertMicaObligation', 'MicaObligation',
  'insertMicaCompletionTaskSchema', 'InsertMicaCompletionTask', 'MicaCompletionTask',
  'insertMicaGovernanceStructureSchema', 'InsertMicaGovernanceStructure', 'MicaGovernanceStructure',
  'insertMicaGovernancePolicySchema', 'InsertMicaGovernancePolicy', 'MicaGovernancePolicy',
  'insertMicaGovernanceReviewSchema', 'InsertMicaGovernanceReview', 'MicaGovernanceReview',
  'insertMicaGovernanceRoleSchema', 'InsertMicaGovernanceRole', 'MicaGovernanceRole',
  'doraTaskStatusEnum', 'doraCategoryEnum', 'doraTestStatusEnum',
  'insertDoraCompletionTaskSchema', 'InsertDoraCompletionTask', 'DoraCompletionTask',
  'insertDoraResilienceTestSchema', 'InsertDoraResilienceTest', 'DoraResilienceTest',
  'insertDoraRiskAssessmentSchema', 'InsertDoraRiskAssessment', 'DoraRiskAssessment',
  'insertDoraIctIncidentSchema', 'InsertDoraIctIncident', 'DoraIctIncident',
  'insertDoraThirdPartyProviderSchema', 'InsertDoraThirdPartyProvider', 'DoraThirdPartyProvider',
  'caspLicenseStatusEnum', 'caspEntities', 'insertCaspEntitySchema', 'InsertCaspEntity', 'CaspEntity',
  'esmaObligations', 'insertEsmaObligationSchema', 'InsertEsmaObligation', 'EsmaObligation',
  'carfReports', 'insertCarfReportSchema', 'InsertCarfReport', 'CarfReport',
  'carfTransactions', 'insertCarfTransactionSchema', 'InsertCarfTransaction', 'CarfTransaction',
  'regulationScopeEnum', 'obligationTypeEnum',
  'ncaPassportApplications', 'ncaPassportNotifications', 'ncaRequirements',
  'insertNcaPassportApplicationSchema', 'InsertNcaPassportApplication', 'NcaPassportApplication',
  'insertNcaPassportNotificationSchema', 'InsertNcaPassportNotification', 'NcaPassportNotification',
  'insertNcaRequirementSchema', 'InsertNcaRequirement', 'NcaRequirement',
  'ncaPassportStatusEnum', 'ncaNotificationTypeEnum',
  'oamSubmissions', 'insertOamSubmissionSchema', 'InsertOamSubmission', 'OamSubmission',
  'oamSubmissionStatusEnum',
  'blockchainComplianceFeatureAreaEnum', 'blockchainComplianceContentTypeEnum',
  'documentHierarchyLevelEnum', 'blockchainComplianceContentStatusEnum',
  'blockchainComplianceContent', 'complianceWorkbookProgress', 'complianceChecklistItems',
  'insertBlockchainComplianceContentSchema', 'InsertBlockchainComplianceContent', 'BlockchainComplianceContent',
  'insertComplianceWorkbookProgressSchema', 'InsertComplianceWorkbookProgress', 'ComplianceWorkbookProgress',
  'insertComplianceChecklistItemSchema', 'InsertComplianceChecklistItem', 'ComplianceChecklistItem',
  'byokKeyStatusEnum', 'byokKeyTypeEnum', 'byokClientKeys', 'byokHandshakeEvents',
  'insertByokClientKeySchema', 'InsertByokClientKey', 'ByokClientKey',
  'insertByokHandshakeEventSchema', 'InsertByokHandshakeEvent', 'ByokHandshakeEvent',
  'sovereignReportStatusEnum', 'sovereignReportTypeEnum', 'sovereignReports',
  'insertSovereignReportSchema', 'InsertSovereignReport', 'SovereignReport',
  'dataResidencyStatusEnum', 'dataResidencyRegions',
  'insertDataResidencyRegionSchema', 'InsertDataResidencyRegion', 'DataResidencyRegion',
  'ncaRegistrations', 'ncaRegistrationStatusEnum',
  'insertNcaRegistrationSchema', 'InsertNcaRegistration', 'NcaRegistration',
  'ncaSupervisionStatusEnum', 'ncaSupervisionReports',
  'insertNcaSupervisionReportSchema', 'InsertNcaSupervisionReport', 'NcaSupervisionReport',
  'ncaNotifications', 'insertNcaNotificationSchema', 'InsertNcaNotification', 'NcaNotification',
  'regulatoryChanges', 'insertRegulatoryChangeSchema', 'InsertRegulatoryChange', 'RegulatoryChange',
  'regulatoryChangeStatusEnum', 'regulatoryChangeImpactEnum',
  'hipaaComplianceTasks', 'hipaaRiskAssessments', 'hipaaBreachReports',
  'insertHipaaComplianceTaskSchema', 'InsertHipaaComplianceTask', 'HipaaComplianceTask',
  'insertHipaaRiskAssessmentSchema', 'InsertHipaaRiskAssessment', 'HipaaRiskAssessment',
  'insertHipaaBreachReportSchema', 'InsertHipaaBreachReport', 'HipaaBreachReport',
  'hipaaTaskStatusEnum', 'hipaaRiskLevelEnum', 'hipaaBreachStatusEnum',
  'pciDssControls', 'pciDssAssessments', 'pciDssVulnerabilities',
  'insertPciDssControlSchema', 'InsertPciDssControl', 'PciDssControl',
  'insertPciDssAssessmentSchema', 'InsertPciDssAssessment', 'PciDssAssessment',
  'insertPciDssVulnerabilitySchema', 'InsertPciDssVulnerability', 'PciDssVulnerability',
  'pciDssControlStatusEnum', 'pciDssAssessmentStatusEnum', 'pciDssSeverityEnum',
  'nistCsfControls', 'nistCsfAssessments', 'nistCsfGapAnalyses',
  'insertNistCsfControlSchema', 'InsertNistCsfControl', 'NistCsfControl',
  'insertNistCsfAssessmentSchema', 'InsertNistCsfAssessment', 'NistCsfAssessment',
  'insertNistCsfGapAnalysisSchema', 'InsertNistCsfGapAnalysis', 'NistCsfGapAnalysis',
  'nistCsfStatusEnum', 'nistCsfTierEnum', 'nistCsfFunctionEnum',
  'oshaHazardControls', 'oshaSafetyPrograms', 'oshaRadiationExposure', 'oshaPpeAssessments',
  'insertOshaHazardControlSchema', 'InsertOshaHazardControl', 'OshaHazardControl',
  'insertOshaSafetyProgramSchema', 'InsertOshaSafetyProgram', 'OshaSafetyProgram',
  'insertOshaRadiationExposureSchema', 'InsertOshaRadiationExposure', 'OshaRadiationExposure',
  'insertOshaPpeAssessmentSchema', 'InsertOshaPpeAssessment', 'OshaPpeAssessment',
  'oshaHazardTypeEnum', 'oshaControlTypeEnum', 'oshaRadiationTypeEnum',
]);

// PARTNER
assign('partner', [
  'partnerDeals', 'partnerCommissions', 'partnerSpecializations',
  'partnerMdfBudgets', 'partnerCoachSessions', 'partnerBrandingConfigs',
  'partnerQbrTemplates', 'partnerQbrReports',
  'resellerClientSubmissions', 'resellerClientHealthSnapshots',
  'insertPartnerDealSchema', 'PartnerDeal', 'InsertPartnerDeal',
  'insertPartnerCommissionSchema', 'PartnerCommission', 'InsertPartnerCommission',
  'insertPartnerSpecializationSchema', 'PartnerSpecialization', 'InsertPartnerSpecialization',
  'insertPartnerMdfBudgetSchema', 'PartnerMdfBudget', 'InsertPartnerMdfBudget',
  'insertPartnerCoachSessionSchema', 'PartnerCoachSession', 'InsertPartnerCoachSession',
  'insertPartnerBrandingConfigSchema', 'PartnerBrandingConfig', 'InsertPartnerBrandingConfig',
  'insertPartnerQbrTemplateSchema', 'PartnerQbrTemplate', 'InsertPartnerQbrTemplate',
  'insertPartnerQbrReportSchema', 'PartnerQbrReport', 'InsertPartnerQbrReport',
  'insertResellerClientSubmissionSchema', 'ResellerClientSubmission', 'InsertResellerClientSubmission',
  'insertResellerClientHealthSnapshotSchema', 'ResellerClientHealthSnapshot', 'InsertResellerClientHealthSnapshot',
  'partnerDealStageEnum', 'partnerCommissionStatusEnum', 'partnerSpecializationLevelEnum',
  'partnerMdfStatusEnum', 'partnerCoachStatusEnum',
  'partnerPortalStats', 'partnerActivities', 'partnerApplications',
  'insertPartnerPortalStatsSchema', 'PartnerPortalStat', 'InsertPartnerPortalStats',
  'insertPartnerActivitySchema', 'PartnerActivity', 'InsertPartnerActivity',
  'insertPartnerApplicationSchema', 'PartnerApplication', 'InsertPartnerApplication',
  'partnerStatusEnum', 'partnerTierEnum', 'partnerActivityTypeEnum',
  'resellerApplications', 'resellerClients',
  'insertResellerApplicationSchema', 'ResellerApplication', 'InsertResellerApplication',
  'insertResellerClientSchema', 'ResellerClient', 'InsertResellerClient',
  'resellerApplicationStatusEnum', 'resellerTierEnum',
  'partnerMdfRequests', 'insertPartnerMdfRequestSchema', 'PartnerMdfRequest', 'InsertPartnerMdfRequest',
  'partnerClients', 'insertPartnerClientSchema', 'PartnerClient', 'InsertPartnerClient',
  'partnerQbrSessions', 'insertPartnerQbrSessionSchema', 'PartnerQbrSession', 'InsertPartnerQbrSession',
]);

// ENTERPRISE
assign('enterprise', [
  'apiKeys', 'webhooks', 'webhookLogs', 'apiUsageLogs',
  'notifications', 'orgProfiles', 'benchmarkScores',
  'integrations', 'userSessions', 'securityQuestionnaires',
  'trustCenterSections', 'trustCenterCertifications', 'trustCenterDocuments', 'trustCenterFaqs',
  'certificationTracking',
  'dataDiscoveryScans', 'dataDiscoveryFindings', 'dataDiscoveryRemediations',
  'supportTickets', 'billingInvoices', 'pricingInquiries',
  'pricingInquiryTierEnum',
  'insertApiKeySchema', 'ApiKey', 'InsertApiKey',
  'insertWebhookSchema', 'Webhook', 'InsertWebhook',
  'insertWebhookLogSchema', 'WebhookLog', 'InsertWebhookLog',
  'insertApiUsageLogSchema', 'ApiUsageLog', 'InsertApiUsageLog',
  'insertNotificationSchema', 'Notification', 'InsertNotification',
  'insertOrgProfileSchema', 'OrgProfile', 'InsertOrgProfile',
  'insertBenchmarkScoreSchema', 'BenchmarkScore', 'InsertBenchmarkScore',
  'insertIntegrationSchema', 'Integration', 'InsertIntegration',
  'insertUserSessionSchema', 'UserSession', 'InsertUserSession',
  'insertSecurityQuestionnaireSchema', 'SecurityQuestionnaire', 'InsertSecurityQuestionnaire',
  'insertTrustCenterSectionSchema', 'TrustCenterSection', 'InsertTrustCenterSection',
  'insertTrustCenterCertificationSchema', 'TrustCenterCertification', 'InsertTrustCenterCertification',
  'insertTrustCenterDocumentSchema', 'TrustCenterDocument', 'InsertTrustCenterDocument',
  'insertTrustCenterFaqSchema', 'TrustCenterFaq', 'InsertTrustCenterFaq',
  'insertCertificationTrackingSchema', 'CertificationTrackingRecord', 'InsertCertificationTracking',
  'insertDataDiscoveryScanSchema', 'DataDiscoveryScan', 'InsertDataDiscoveryScan',
  'insertDataDiscoveryFindingSchema', 'DataDiscoveryFinding', 'InsertDataDiscoveryFinding',
  'insertDataDiscoveryRemediationSchema', 'DataDiscoveryRemediation', 'InsertDataDiscoveryRemediation',
  'insertSupportTicketSchema', 'SupportTicket', 'InsertSupportTicket',
  'insertBillingInvoiceSchema', 'BillingInvoice', 'InsertBillingInvoice',
  'insertPricingInquirySchema', 'PricingInquiry', 'InsertPricingInquiry',
  'trustCenterConfigs', 'trustCenterPublications',
  'insertTrustCenterConfigSchema', 'TrustCenterConfig', 'InsertTrustCenterConfig',
  'insertTrustCenterPublicationSchema', 'TrustCenterPublication', 'InsertTrustCenterPublication',
  'crossPortalNotifications', 'insertCrossPortalNotificationSchema', 'InsertCrossPortalNotification', 'CrossPortalNotification',
  'helpdeskArticles', 'helpdeskCategories', 'helpdeskFeedback',
  'insertHelpdeskArticleSchema', 'HelpdeskArticle', 'InsertHelpdeskArticle',
  'insertHelpdeskCategorySchema', 'HelpdeskCategory', 'InsertHelpdeskCategory',
  'insertHelpdeskFeedbackSchema', 'HelpdeskFeedback', 'InsertHelpdeskFeedback',
  'customerGuidanceSteps', 'customerGuidanceProgress',
  'insertCustomerGuidanceStepSchema', 'CustomerGuidanceStep', 'InsertCustomerGuidanceStep',
  'insertCustomerGuidanceProgressSchema', 'CustomerGuidanceProgress', 'InsertCustomerGuidanceProgress',
  'thirdPartyRiskAssessments', 'thirdPartyVendors',
  'insertThirdPartyRiskAssessmentSchema', 'ThirdPartyRiskAssessment', 'InsertThirdPartyRiskAssessment',
  'insertThirdPartyVendorSchema', 'ThirdPartyVendor', 'InsertThirdPartyVendor',
  'ticketStatusEnum', 'ticketPriorityEnum',
  'blockchainIntegrations', 'insertBlockchainIntegrationSchema', 'InsertBlockchainIntegration', 'BlockchainIntegration',
  'securityQuestionnaireStatusEnum',
  'accessReviewCampaignStatusEnum', 'accessReviewDecisionEnum',
  'accessReviewCampaigns', 'accessReviewCertifications',
  'insertAccessReviewCampaignSchema', 'InsertAccessReviewCampaign', 'AccessReviewCampaign',
  'insertAccessReviewCertificationSchema', 'InsertAccessReviewCertification', 'AccessReviewCertification',
  'soxControlCategoryEnum', 'soxTestStatusEnum', 'sodConflictSeverityEnum',
  'soxControls', 'sodConflicts',
  'insertSoxControlSchema', 'InsertSoxControl', 'SoxControl',
  'insertSodConflictSchema', 'InsertSodConflict', 'SodConflict',
  'pamRequestStatusEnum', 'pamAccessLevelEnum',
  'privilegedAccessRequests', 'privilegedSessionLogs',
  'insertPrivilegedAccessRequestSchema', 'InsertPrivilegedAccessRequest', 'PrivilegedAccessRequest',
  'insertPrivilegedSessionLogSchema', 'InsertPrivilegedSessionLog', 'PrivilegedSessionLog',
  'aiGenerationHistory', 'insertAiGenerationHistorySchema', 'InsertAiGenerationHistory', 'AiGenerationHistory',
  'aiValidationStatusEnum', 'aiOutputValidations',
  'insertAiOutputValidationSchema', 'InsertAiOutputValidation', 'AiOutputValidation',
  'TemplatePerformanceComparison',
  'breachNotifications', 'insertBreachNotificationSchema', 'InsertBreachNotification', 'BreachNotification',
  'breachStatusEnum', 'breachSeverityEnum',
]);

// BLOCKCHAIN
assign('blockchain', [
  'blockchainTypeEnum', 'blockchainProviderEnum', 'walletRiskLevelEnum',
  'chainEvidence', 'monitoredAddresses', 'chainNetworkStatus',
  'bridgeProtocols', 'bridgeIncidents', 'bridgeRiskAssessments',
  'restakingProtocols', 'restakingValidators', 'stakingComplianceEvents',
  'digitalSignatures', 'attestationRequests', 'signatureAuditLog',
  'zkCircuits', 'zkProofs', 'proofRequests', 'travelRuleTransmissions',
  'insertChainEvidenceSchema', 'ChainEvidence', 'InsertChainEvidence',
  'insertMonitoredAddressSchema', 'MonitoredAddress', 'InsertMonitoredAddress',
  'insertChainNetworkStatusSchema', 'ChainNetworkStatus', 'InsertChainNetworkStatus',
  'insertBridgeProtocolSchema', 'BridgeProtocol', 'InsertBridgeProtocol',
  'insertBridgeIncidentSchema', 'BridgeIncident', 'InsertBridgeIncident',
  'insertBridgeRiskAssessmentSchema', 'BridgeRiskAssessment', 'InsertBridgeRiskAssessment',
  'insertRestakingProtocolsSchema', 'RestakingProtocols', 'InsertRestakingProtocols',
  'insertRestakingValidatorsSchema', 'RestakingValidators', 'InsertRestakingValidators',
  'insertStakingComplianceEventsSchema', 'StakingComplianceEvents', 'InsertStakingComplianceEvents',
  'insertDigitalSignatureSchema', 'DigitalSignature', 'InsertDigitalSignature',
  'insertAttestationRequestSchema', 'AttestationRequest', 'InsertAttestationRequest',
  'insertSignatureAuditLogSchema', 'SignatureAuditLogEntry', 'InsertSignatureAuditLog',
  'insertZkCircuitSchema', 'ZkCircuit', 'InsertZkCircuit',
  'insertZkProofSchema', 'ZkProof', 'InsertZkProof',
  'insertProofRequestSchema', 'ProofRequest', 'InsertProofRequest',
  'insertTravelRuleTransmissionSchema', 'TravelRuleTransmission', 'InsertTravelRuleTransmission',
  'signatureStatusEnum', 'signatureTypeEnum',
  'zkProofStatusEnum', 'zkProofTypeEnum',
  'travelRuleStatusEnum', 'travelRuleProtocolEnum',
]);

// AUDIT
assign('audit', [
  'auditFindings', 'kpiMetrics', 'piaTemplates',
  'maturityAssessments', 'maturityQuestions', 'maturityResponses',
  'maturityDomainEnum', 'maturityLevelEnum',
  'findingSeverityEnum', 'findingStatusEnum', 'findingSourceEnum',
  'frameworkAssessments', 'documentVersions', 'documentAcceptances', 'documentChangeLogs',
  'internalAuditPlans', 'controlMonitoringRecords',
  'controlEffectivenessTests', 'evidenceSnapshots',
  'continualImprovementRegister',
  'statementOfApplicability', 'soaControlEntries', 'managementReviews',
  'capaRegister', 'riskTreatmentPlans', 'assetRegister',
  'isoClauseMapping', 'controlClauseLinks',
  'competenceMatrix', 'communicationRegister',
  'backupVerificationLogs', 'governanceSignoffs',
  'insertAuditFindingSchema', 'AuditFinding', 'InsertAuditFinding',
  'insertKpiMetricSchema', 'KpiMetric', 'InsertKpiMetric',
  'insertPiaTemplateSchema', 'PiaTemplate', 'InsertPiaTemplate',
  'insertMaturityAssessmentSchema', 'MaturityAssessment', 'InsertMaturityAssessment',
  'insertMaturityQuestionSchema', 'MaturityQuestion', 'InsertMaturityQuestion',
  'insertMaturityResponseSchema', 'MaturityResponse', 'InsertMaturityResponse',
  'insertFrameworkAssessmentSchema', 'FrameworkAssessment', 'InsertFrameworkAssessment',
  'insertDocumentVersionSchema', 'DocumentVersion', 'InsertDocumentVersion',
  'insertDocumentAcceptanceSchema', 'DocumentAcceptance', 'InsertDocumentAcceptance',
  'insertDocumentChangeLogSchema', 'DocumentChangeLog', 'InsertDocumentChangeLog',
  'insertInternalAuditPlanSchema', 'InternalAuditPlan', 'InsertInternalAuditPlan',
  'insertControlMonitoringRecordSchema', 'ControlMonitoringRecord', 'InsertControlMonitoringRecord',
  'insertControlEffectivenessTestSchema', 'ControlEffectivenessTest', 'InsertControlEffectivenessTest',
  'insertEvidenceSnapshotSchema', 'EvidenceSnapshot', 'InsertEvidenceSnapshot',
  'insertContinualImprovementRegisterSchema', 'ContinualImprovementRegister', 'InsertContinualImprovementRegister',
  'insertStatementOfApplicabilitySchema', 'StatementOfApplicability', 'InsertStatementOfApplicability',
  'insertSoaControlEntrySchema', 'SoaControlEntry', 'InsertSoaControlEntry',
  'insertManagementReviewSchema', 'ManagementReview', 'InsertManagementReview',
  'insertCapaRegisterSchema', 'CapaRegister', 'InsertCapaRegister',
  'insertRiskTreatmentPlanSchema', 'RiskTreatmentPlan', 'InsertRiskTreatmentPlan',
  'insertAssetRegisterSchema', 'AssetRegister', 'InsertAssetRegister',
  'insertIsoClauseMappingSchema', 'IsoClauseMapping', 'InsertIsoClauseMapping',
  'insertControlClauseLinkSchema', 'ControlClauseLink', 'InsertControlClauseLink',
  'insertCompetenceMatrixSchema', 'CompetenceMatrix', 'InsertCompetenceMatrix',
  'insertCommunicationRegisterSchema', 'CommunicationRegister', 'InsertCommunicationRegister',
  'insertBackupVerificationLogSchema', 'BackupVerificationLog', 'InsertBackupVerificationLog',
  'insertGovernanceSignoffSchema', 'GovernanceSignoff', 'InsertGovernanceSignoff',
  'capaStatusEnum', 'riskTreatmentStatusEnum',
]);

// PLATFORM
assign('platform', [
  'platformStatusServices', 'platformIncidents', 'platformMaintenance',
  'customerFeedback', 'releaseNotes', 'releaseNoteReads',
  'pageViews', 'tenantDataExports', 'publicScanResults', 'scannerMetrics',
  'diagrams', 'diagramNodes', 'diagramEdges',
  'aiAgents', 'aiAgentControlMappings', 'aiAgentAuditEvents',
  'dependencyInventory', 'businessContinuityTargets',
  'workflowModeUsage', 'dismissedRecommendations',
  'insertPlatformStatusServiceSchema', 'PlatformStatusService', 'InsertPlatformStatusService',
  'insertPlatformIncidentSchema', 'PlatformIncident', 'InsertPlatformIncident',
  'insertPlatformMaintenanceSchema', 'PlatformMaintenance', 'InsertPlatformMaintenance',
  'insertCustomerFeedbackSchema', 'CustomerFeedback', 'InsertCustomerFeedback',
  'insertReleaseNoteSchema', 'ReleaseNote', 'InsertReleaseNote',
  'insertReleaseNoteReadSchema', 'ReleaseNoteRead', 'InsertReleaseNoteRead',
  'insertPageViewSchema', 'PageView', 'InsertPageView',
  'insertTenantDataExportSchema', 'TenantDataExport', 'InsertTenantDataExport',
  'insertPublicScanResultSchema', 'PublicScanResult', 'InsertPublicScanResult',
  'insertScannerMetricSchema', 'ScannerMetric', 'InsertScannerMetric',
  'insertDiagramSchema', 'Diagram', 'InsertDiagram',
  'insertDiagramNodeSchema', 'DiagramNode', 'InsertDiagramNode',
  'insertDiagramEdgeSchema', 'DiagramEdge', 'InsertDiagramEdge',
  'insertAiAgentSchema', 'AiAgent', 'InsertAiAgent',
  'insertAiAgentControlMappingSchema', 'AiAgentControlMapping', 'InsertAiAgentControlMapping',
  'insertAiAgentAuditEventSchema', 'AiAgentAuditEvent', 'InsertAiAgentAuditEvent',
  'insertDependencyInventorySchema', 'DependencyInventoryItem', 'InsertDependencyInventory',
  'insertBusinessContinuityTargetSchema', 'BusinessContinuityTarget', 'InsertBusinessContinuityTarget',
  'insertWorkflowModeUsageSchema', 'WorkflowModeUsageRecord', 'InsertWorkflowModeUsage',
  'insertDismissedRecommendationSchema', 'DismissedRecommendation', 'InsertDismissedRecommendation',
  'diagramTypeEnum', 'aiAgentStatusEnum', 'aiAgentRiskLevelEnum', 'aiAgentTypeEnum', 'aiAgentAccessScopeEnum',
  'tenantDataExportStatusEnum',
]);

// ============================================================================
// Step 3: Parse blocks and assign to domains
// ============================================================================

// Each "block" is a contiguous section of code belonging to one export
// We track: { name, domain, startLine (0-indexed), endLine (0-indexed exclusive) }
const blockAssignments = [];

for (let i = 0; i < exports.length; i++) {
  const exp = exports[i];
  const startLine = exp.lineNum - 1; // 0-indexed
  const endLine = (i + 1 < exports.length) ? exports[i + 1].lineNum - 1 : lines.length;
  
  // Include preceding comment lines
  let actualStart = startLine;
  while (actualStart > 0 && (lines[actualStart - 1].trim() === '' || lines[actualStart - 1].startsWith('//'))) {
    // Don't go before previous export's end
    if (i > 0 && actualStart - 1 < exports[i - 1].lineNum) break;
    actualStart--;
  }
  
  const domain = domainMap[exp.name];
  blockAssignments.push({
    name: exp.name,
    domain: domain || null,
    startLine: actualStart,
    endLine,
  });
}

// Assign unassigned blocks to the nearest domain
let lastKnownDomain = 'enterprise'; // default fallback
for (const block of blockAssignments) {
  if (block.domain) {
    lastKnownDomain = block.domain;
  } else {
    block.domain = lastKnownDomain;
    console.log(`Auto-assigned "${block.name}" (line ${block.startLine + 1}) to ${lastKnownDomain}`);
  }
}

// ============================================================================
// Step 4: Collect lines per domain
// ============================================================================
const domainLines = {};
const domains = ['core', 'privacy', 'training', 'compliance', 'regulatory', 'partner', 'enterprise', 'blockchain', 'audit', 'platform'];
for (const d of domains) domainLines[d] = [];

// Sort blocks by start line to maintain order
blockAssignments.sort((a, b) => a.startLine - b.startLine);

for (const block of blockAssignments) {
  const blockLines = lines.slice(block.startLine, block.endLine);
  domainLines[block.domain].push(...blockLines);
}

// ============================================================================
// Step 5: Analyze cross-references and generate imports
// ============================================================================

// Build a map of what each domain exports
const domainExports = {};
for (const d of domains) domainExports[d] = new Set();
for (const block of blockAssignments) {
  if (block.name && !block.name.startsWith('__')) {
    domainExports[block.domain].add(block.name);
  }
}

// For each domain, find references to exports from other domains
function findCrossReferences(domainContent, thisDomain) {
  const refs = {}; // domain -> Set of names
  const contentStr = domainContent.join('\n');
  
  for (const [otherDomain, exportNames] of Object.entries(domainExports)) {
    if (otherDomain === thisDomain) continue;
    
    for (const name of exportNames) {
      // Check if this name is referenced in the content (but not defined)
      // Use word boundary matching
      const regex = new RegExp(`\\b${name}\\b`);
      if (regex.test(contentStr)) {
        if (!refs[otherDomain]) refs[otherDomain] = new Set();
        refs[otherDomain].add(name);
      }
    }
  }
  
  return refs;
}

// ============================================================================
// Step 6: Write domain files
// ============================================================================

for (const domain of domains) {
  const domainContent = domainLines[domain];
  if (domainContent.length === 0) {
    console.log(`WARNING: ${domain} has no content!`);
    continue;
  }
  
  // Find cross-references
  const crossRefs = findCrossReferences(domainContent, domain);
  
  // Build import section
  let importSection = IMPORTS_HEADER;
  
  for (const [otherDomain, names] of Object.entries(crossRefs)) {
    const sortedNames = [...names].sort();
    importSection += `\nimport { ${sortedNames.join(', ')} } from './${otherDomain}';\n`;
  }
  
  // Build file content
  const fileContent = importSection + '\n' + domainContent.join('\n') + '\n';
  
  const filePath = `shared/schema/${domain}.ts`;
  fs.writeFileSync(filePath, fileContent);
  console.log(`Wrote ${filePath} (${domainContent.length} lines, cross-refs: ${Object.keys(crossRefs).join(', ') || 'none'})`);
}

// ============================================================================
// Step 7: Print summary
// ============================================================================
console.log('\n=== SUMMARY ===');
for (const domain of domains) {
  console.log(`${domain}: ${domainLines[domain].length} lines, ${domainExports[domain].size} exports`);
}

// Show all unassigned
const allAssigned = new Set(Object.keys(domainMap));
const allFound = new Set(exports.map(e => e.name));
const missing = [...allAssigned].filter(n => !allFound.has(n));
if (missing.length > 0) {
  console.log(`\nWARNING: ${missing.length} names in domainMap not found in file:`);
  for (const n of missing) console.log(`  - ${n}`);
}
