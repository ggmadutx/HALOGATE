import { db } from "./db";
import { eq, desc, and, ne, count, isNull, sql, or, inArray } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "./events/events";
import { logger } from "./logger";
import {
  users,
  dsarRequests,
  dataInventory,
  encryptionKeys,
  trainingModules,
  trainingProgress,
  trainingAssignments,
  trainingQuestions,
  trainingQuizAttempts,
  phishingSimulations,
  policies,
  auditLogs,
  roadmapTasks,
  incidents,
  smartContractAudits,
  lawEnforcementRequests,
  biometricConsents,
  cookieConsents,
  privacyControls,
  controlEvidence,
  controlAssessments,
  privacyLinterScans,
  dataLabels,
  permissionAudits,
  privacyArchitecture,
  regulatoryDocuments,
  piiLeakScans,
  implementationMilestones,
  privacyImpactAssessments,
  dataProtectionImpactAssessments,
  destructionCertificates,
  pricingInquiries,
  type User,
  type UpsertUser,
  userPreferences,
  type UserPreferences,
  type InsertUserPreferences,
  type DsarRequest,
  type InsertDsarRequest,
  type DataInventoryItem,
  type InsertDataInventoryItem,
  type EncryptionKey,
  type InsertEncryptionKey,
  type TrainingModule,
  type InsertTrainingModule,
  type TrainingProgressItem,
  type InsertTrainingProgress,
  type TrainingAssignment,
  type InsertTrainingAssignment,
  type TrainingQuestion,
  type InsertTrainingQuestion,
  type TrainingQuizAttempt,
  type InsertTrainingQuizAttempt,
  type PhishingSimulation,
  type InsertPhishingSimulation,
  type Policy,
  type InsertPolicy,
  type AuditLog,
  type InsertAuditLog,
  type RoadmapTask,
  type InsertRoadmapTask,
  type Incident,
  type InsertIncident,
  type SmartContractAudit,
  type InsertSmartContractAudit,
  type LawEnforcementRequest,
  type InsertLawEnforcementRequest,
  type BiometricConsent,
  type InsertBiometricConsent,
  type CookieConsent,
  type InsertCookieConsent,
  type PrivacyControl,
  type InsertPrivacyControl,
  type ControlEvidence,
  type InsertControlEvidence,
  type ControlAssessment,
  type InsertControlAssessment,
  type PrivacyLinterScan,
  type InsertPrivacyLinterScan,
  type DataLabel,
  type InsertDataLabel,
  type PermissionAudit,
  type InsertPermissionAudit,
  type PrivacyArchitecture,
  type InsertPrivacyArchitecture,
  type RegulatoryDocument,
  type InsertRegulatoryDocument,
  type PiiLeakScan,
  type InsertPiiLeakScan,
  type ImplementationMilestone,
  type InsertImplementationMilestone,
  type PrivacyImpactAssessment,
  type InsertPrivacyImpactAssessment,
  type DataProtectionImpactAssessment,
  type InsertDataProtectionImpactAssessment,
  type DestructionCertificate,
  type InsertDestructionCertificate,
  type PricingInquiry,
  type InsertPricingInquiry,
  exportAttestations,
  type ExportAttestation,
  type InsertExportAttestation,
  regulationAnalyses,
  generatedControls,
  type RegulationAnalysis,
  type InsertRegulationAnalysis,
  type GeneratedControl,
  type InsertGeneratedControl,
  playbookScenarios,
  playbookPhases,
  playbookMilestones,
  playbookActionItems,
  playbookChangeLogs,
  orgProfiles,
  lifecycleTasks,
  automationRules,
  automationLogs,
  lifecycleCheckpoints,
  type PlaybookScenario,
  type InsertPlaybookScenario,
  type PlaybookPhase,
  type InsertPlaybookPhase,
  type PlaybookMilestone,
  type InsertPlaybookMilestone,
  type PlaybookActionItem,
  type InsertPlaybookActionItem,
  type PlaybookChangeLog,
  type InsertPlaybookChangeLog,
  type OrgProfile,
  type InsertOrgProfile,
  type LifecycleTask,
  type InsertLifecycleTask,
  type AutomationRule,
  type InsertAutomationRule,
  type AutomationLog,
  type InsertAutomationLog,
  type LifecycleCheckpoint,
  type InsertLifecycleCheckpoint,
  consentRecords,
  cookieCategories,
  vendorRegistry,
  dataProcessingAgreements,
  ropaRecords,
  transferImpactAssessments,
  privacyRiskRegister,
  type ConsentRecord,
  type InsertConsentRecord,
  type CookieCategory,
  type InsertCookieCategory,
  type VendorRegistryEntry,
  type InsertVendorRegistryEntry,
  type DataProcessingAgreement,
  type InsertDataProcessingAgreement,
  type RopaRecord,
  type InsertRopaRecord,
  type TransferImpactAssessment,
  type InsertTransferImpactAssessment,
  type PrivacyRiskRegisterEntry,
  type InsertPrivacyRiskRegisterEntry,
  maturityAssessments,
  maturityQuestions,
  maturityResponses,
  auditFindings,
  kpiMetrics,
  piaTemplates,
  dsarSlaConfig,
  type MaturityAssessment,
  type InsertMaturityAssessment,
  type MaturityQuestion,
  type InsertMaturityQuestion,
  type MaturityResponse,
  type InsertMaturityResponse,
  type AuditFinding,
  type InsertAuditFinding,
  type KpiMetric,
  type InsertKpiMetric,
  type PiaTemplate,
  type InsertPiaTemplate,
  type DsarSlaConfig,
  type InsertDsarSlaConfig,
  apiKeys,
  webhooks,
  webhookLogs,
  apiUsageLogs,
  type ApiKey,
  type InsertApiKey,
  type Webhook,
  type InsertWebhook,
  type WebhookLog,
  type InsertWebhookLog,
  type ApiUsageLog,
  type InsertApiUsageLog,
  micaObligations,
  complianceArtifacts,
  ictControls,
  travelRuleTransmissions,
  complianceEvents,
  complianceReminders,
  blockchainIntegrations,
  walletProfiles,
  blockchainRiskEvents,
  blockchainCustomerConnections,
  blockchainConnectionEvents,
  blockchainConnectionAuditLog,
  type MicaObligation,
  type InsertMicaObligation,
  type ComplianceArtifact,
  type InsertComplianceArtifact,
  type IctControl,
  type InsertIctControl,
  type TravelRuleTransmission,
  type InsertTravelRuleTransmission,
  type ComplianceEvent,
  type InsertComplianceEvent,
  type ComplianceReminder,
  type InsertComplianceReminder,
  type BlockchainIntegration,
  type InsertBlockchainIntegration,
  type WalletProfile,
  type InsertWalletProfile,
  type BlockchainRiskEvent,
  type InsertBlockchainRiskEvent,
  type BlockchainCustomerConnection,
  type InsertBlockchainCustomerConnection,
  type BlockchainConnectionEvent,
  type InsertBlockchainConnectionEvent,
  type BlockchainConnectionAuditLog,
  type InsertBlockchainConnectionAuditLog,
  moduleVendors,
  moduleVendorAssessments,
  moduleDataProcessingAgreements,
  cmsConsentPolicies,
  cmsCookieCategories,
  cmsBannerConfigurations,
  cmsConsentRecords,
  dashboardMetrics,
  complianceScores,
  dashboardExports,
  aiSystems,
  aiAssessments,
  biasTests,
  trainingDatasets,
  aiRiskAssessments,
  aiGovernancePolicies,
  aiConversations,
  aiMessages,
  type ModuleVendor,
  type InsertModuleVendor,
  type ModuleVendorAssessment,
  type InsertModuleVendorAssessment,
  type ModuleDataProcessingAgreement,
  type InsertModuleDataProcessingAgreement,
  type CmsConsentPolicy,
  type InsertCmsConsentPolicy,
  type CmsCookieCategory,
  type InsertCmsCookieCategory,
  type CmsBannerConfiguration,
  type InsertCmsBannerConfiguration,
  type CmsConsentRecord,
  type InsertCmsConsentRecord,
  type DashboardMetric,
  type InsertDashboardMetric,
  type ComplianceScore,
  type InsertComplianceScore,
  type DashboardExport,
  type InsertDashboardExport,
  type AiSystem,
  type InsertAiSystem,
  type AiAssessment,
  type InsertAiAssessment,
  type BiasTest,
  type InsertBiasTest,
  type TrainingDataset,
  type InsertTrainingDataset,
  type AiRiskAssessment,
  type InsertAiRiskAssessment,
  type AiGovernancePolicy,
  type InsertAiGovernancePolicy,
  type AiConversation,
  type InsertAiConversation,
  type AiMessage,
  type InsertAiMessage,
  reports,
  type Report,
  type InsertReport,
  notifications,
  type Notification,
  type InsertNotification,
  type AirdropCompliance,
  type InsertAirdropCompliance,
  benchmarkScores,
  industryBenchmarks,
  type BenchmarkScore,
  type InsertBenchmarkScore,
  type IndustryBenchmark,
  type InsertIndustryBenchmark,
  demoRequests,
  type DemoRequest,
  type InsertDemoRequest,
  resellerPartners,
  resellerClientSubmissions,
  resellerEscalations,
  type ResellerPartner,
  type InsertResellerPartner,
  type ResellerClientSubmission,
  type InsertResellerClientSubmission,
  type ResellerEscalation,
  type InsertResellerEscalation,
  resellerManagedClients,
  resellerOnboardingProgress,
  resellerGovernanceConfigs,
  resellerClientHealthSnapshots,
  resellerAuditorAccess,
  resellerAuditorActivity,
  type ResellerManagedClient,
  type InsertResellerManagedClient,
  type ResellerOnboardingProgress,
  type InsertResellerOnboardingProgress,
  type ResellerGovernanceConfig,
  type InsertResellerGovernanceConfig,
  type ResellerClientHealthSnapshot,
  type InsertResellerClientHealthSnapshot,
  type ResellerAuditorAccess,
  type InsertResellerAuditorAccess,
  type ResellerAuditorActivity,
  type InsertResellerAuditorActivity,
  partnerCommissions,
  partnerTierHistory,
  partnerPerformanceSnapshots,
  type PartnerCommission,
  type InsertPartnerCommission,
  type PartnerTierHistory,
  type InsertPartnerTierHistory,
  type PartnerPerformanceSnapshot,
  type InsertPartnerPerformanceSnapshot,
  partnerDeals,
  type PartnerDeal,
  type InsertPartnerDeal,
  mdfRequests,
  insertMdfRequestSchema,
  type MdfRequest,
  type InsertMdfRequest,
  partnerSpecializations,
  insertPartnerSpecializationSchema,
  type PartnerSpecialization,
  type InsertPartnerSpecialization,
  qbrSessions,
  insertQbrSessionSchema,
  type QbrSession,
  type InsertQbrSession,
  partnerMdfBudgets,
  insertPartnerMdfBudgetSchema,
  type PartnerMdfBudget,
  type InsertPartnerMdfBudget,
  regulatoryAlerts,
  type RegulatoryAlert,
  type InsertRegulatoryAlert,
  dsarResponseTemplates,
  type DsarResponseTemplate,
  type InsertDsarResponseTemplate,
  dataFlowConnections,
  type DataFlowConnection,
  type InsertDataFlowConnection,
  scheduledReports,
  reportRunHistory,
  type ScheduledReport,
  type InsertScheduledReport,
  type ReportRunHistory,
  type InsertReportRunHistory,
  integrations,
  type Integration,
  type InsertIntegration,
  userSessions,
  type UserSession,
  type InsertUserSession,
  securityQuestionnaires,
  type SecurityQuestionnaire,
  type InsertSecurityQuestionnaire,
  regulatoryHierarchy,
  legalBasisJustifications,
  legitimateInterestAssessments,
  regulatoryCrossReferences,
  enterpriseControls,
  breachIncidents,
  breachNotificationRequirements,
  breachNotifications,
  consentPreferences,
  cookieScans,
  consentIntegrations,
  consentActivityLog,
  type RegulatoryHierarchy,
  type InsertRegulatoryHierarchy,
  type CookieScan,
  type InsertCookieScan,
  type ConsentIntegration,
  type InsertConsentIntegration,
  type ConsentActivityLog,
  type InsertConsentActivityLog,
  type LegalBasisJustification,
  type InsertLegalBasisJustification,
  type LegitimateInterestAssessment,
  type InsertLegitimateInterestAssessment,
  type RegulatoryCrossReference,
  type InsertRegulatoryCrossReference,
  type EnterpriseControl,
  type InsertEnterpriseControl,
  type BreachIncident,
  type InsertBreachIncident,
  type BreachNotificationRequirement,
  type InsertBreachNotificationRequirement,
  type BreachNotification,
  type InsertBreachNotification,
  type ConsentPreference,
  type InsertConsentPreference,
  thirdPartyVendors,
  vendorAssessments,
  vendorQuestionnaires,
  type ThirdPartyVendor,
  type InsertThirdPartyVendor,
  type VendorAssessment,
  type InsertVendorAssessment,
  type VendorQuestionnaire,
  type InsertVendorQuestionnaire,
  privacyPortalConfig,
  publicDsarRequests,
  type PrivacyPortalConfig,
  type InsertPrivacyPortalConfig,
  type PublicDsarRequest,
  type InsertPublicDsarRequest,
  regulatoryUpdates,
  regulatorySubscriptions,
  regulatoryImpactAnalysis,
  type RegulatoryUpdate,
  type InsertRegulatoryUpdate,
  type RegulatorySubscription,
  type InsertRegulatorySubscription,
  type RegulatoryImpactAnalysis,
  type InsertRegulatoryImpactAnalysis,
  evidenceItems,
  evidenceControlLinks,
  evidenceRequirements,
  type EvidenceItem,
  type InsertEvidenceItem,
  type EvidenceControlLink,
  type InsertEvidenceControlLink,
  type EvidenceRequirement,
  type InsertEvidenceRequirement,
  trustCenterSections,
  trustCenterCertifications,
  trustCenterDocuments,
  trustCenterFaqs,
  type TrustCenterSection,
  type InsertTrustCenterSection,
  type TrustCenterCertification,
  type InsertTrustCenterCertification,
  type TrustCenterDocument,
  type InsertTrustCenterDocument,
  type TrustCenterFaq,
  type InsertTrustCenterFaq,
  certifications,
  certificationEvidence,
  certificationReminders,
  type Certification,
  type InsertCertification,
  type CertificationEvidence,
  type InsertCertificationEvidence,
  type CertificationReminder,
  type InsertCertificationReminder,
  dataSources,
  dataDiscoveryScans,
  dataDiscoveryFindings,
  dataDiscoveryRemediations,
  type DataSource,
  type InsertDataSource,
  type DataDiscoveryScan,
  type InsertDataDiscoveryScan,
  type DataDiscoveryFinding,
  type InsertDataDiscoveryFinding,
  type DataDiscoveryRemediation,
  type InsertDataDiscoveryRemediation,
  privacyDesignProjects,
  privacyDesignChecklists,
  privacyDesignProjectChecks,
  privacyDesignApprovals,
  type PrivacyDesignProject,
  type InsertPrivacyDesignProject,
  type PrivacyDesignChecklist,
  type InsertPrivacyDesignChecklist,
  type PrivacyDesignProjectCheck,
  type InsertPrivacyDesignProjectCheck,
  type PrivacyDesignApproval,
  type InsertPrivacyDesignApproval,
  redactionProfiles,
  redactionRules,
  redactionLogs,
  type RedactionProfile,
  type InsertRedactionProfile,
  type RedactionRule,
  type InsertRedactionRule,
  type RedactionLog,
  type InsertRedactionLog,
  userMilestones,
  smartRecommendations,
  complianceHealthSnapshots,
  airdropCompliance,
  type OnboardingChecklist,
  type InsertOnboardingChecklist,
  type OnboardingProgress,
  type InsertOnboardingProgress,
  type GuidedTour,
  type InsertGuidedTour,
  type GuidedTourProgress,
  type InsertGuidedTourProgress,
  type QuickStartTemplate,
  type InsertQuickStartTemplate,
  helpPanels,
  knowledgeBaseArticles,
  glossaryTerms,
  guidedTourProgress,
  quickStartTemplates,
  type HelpPanel,
  type InsertHelpPanel,
  type KnowledgeBaseArticle,
  type InsertKnowledgeBaseArticle,
  type GlossaryTerm,
  type InsertGlossaryTerm,
  type UserMilestone,
  type InsertUserMilestone,
  type SmartRecommendation,
  type InsertSmartRecommendation,
  type ComplianceHealthSnapshot,
  type InsertComplianceHealthSnapshot,
  crossPortalNotifications,
  platformEvents,
  portalActivityLogs,
  type CrossPortalNotification,
  type InsertCrossPortalNotification,
  type PlatformEvent,
  type InsertPlatformEvent,
  type PortalActivityLog,
  type InsertPortalActivityLog,
  trustCenterConfigs,
  trustCenterPublications,
  type TrustCenterConfig,
  type InsertTrustCenterConfig,
  type TrustCenterPublication,
  type InsertTrustCenterPublication,
  supportTickets,
  ticketComments,
  slaPolicies,
  ticketStatusHistory,
  cannedResponses,
  type SupportTicket,
  type InsertSupportTicket,
  type TicketComment,
  type InsertTicketComment,
  type SlaPolicy,
  type InsertSlaPolicy,
  type CannedResponse,
  type InsertCannedResponse,
  type TicketStatusHistory,
  type InsertTicketStatusHistory,
  clientInvitations,
  type ClientInvitation,
  type InsertClientInvitation,
  platformStaff,
  type PlatformStaff,
  type InsertPlatformStaff,
  readinessPaths,
  complianceProcesses,
  auditReadinessScores,
  complianceGapRecords,
  type ReadinessPath,
  type InsertReadinessPath,
  type ComplianceProcess,
  type ComplianceGapRecord,
  type InsertComplianceGapRecord,
  type InsertComplianceProcess,
  type AuditReadinessScore,
  type InsertAuditReadinessScore,
  smartPathItems,
  smartPathPlans,
  type SmartPathItem,
  type SmartPathPlan,
  regulatoryUpdateAcknowledgements,
  type RegulatoryUpdateAcknowledgement,
  type InsertRegulatoryUpdateAcknowledgement,
  policyTemplates,
  policyDrafts,
  policyVersionHistory,
  type PolicyTemplate,
  type InsertPolicyTemplate,
  type PolicyDraft,
  type InsertPolicyDraft,
  type PolicyVersionHistory,
  type InsertPolicyVersionHistory,
  journeyProgress,
  journeyStepCompletions,
  type JourneyProgress,
  type InsertJourneyProgress,
  type JourneyStepCompletion,
  type InsertJourneyStepCompletion,
  ecosystemSyncRuns,
  syncFindings,
  type EcosystemSyncRun,
  type InsertEcosystemSyncRun,
  type SyncFinding,
  type InsertSyncFinding,
  ixbrlWhitePapers,
  ixbrlValidationResults,
  ixbrlValidationRuns,
  type IxbrlWhitePaper,
  type InsertIxbrlWhitePaper,
  type IxbrlValidationResult,
  type InsertIxbrlValidationResult,
  type IxbrlValidationRun,
  type InsertIxbrlValidationRun,
  carfReports,
  carfTransactions,
  carfTaxObligations,
  carfReportableUsers,
  type CarfReport,
  type InsertCarfReport,
  type CarfTransaction,
  type InsertCarfTransaction,
  type CarfTaxObligation,
  type InsertCarfTaxObligation,
  type CarfReportableUser,
  type InsertCarfReportableUser,
  executiveProfiles,
  executiveObligations,
  liabilityIncidents,
  complianceAttestations,
  type ExecutiveProfile,
  type InsertExecutiveProfile,
  type ExecutiveObligation,
  type InsertExecutiveObligation,
  type LiabilityIncident,
  type InsertLiabilityIncident,
  type ComplianceAttestation,
  type InsertComplianceAttestation,
  executiveLiabilityProfiles,
  executiveComplianceObligations,
  executiveLiabilityEvents,
  type ExecutiveLiabilityProfile,
  type InsertExecutiveLiabilityProfile,
  type ExecutiveComplianceObligation,
  type InsertExecutiveComplianceObligation,
  type ExecutiveLiabilityEvent,
  type InsertExecutiveLiabilityEvent,
  travelRuleVaspConnections,
  travelRuleProtocolStats,
  type TravelRuleVaspConnection,
  type InsertTravelRuleVaspConnection,
  type TravelRuleProtocolStats,
  type InsertTravelRuleProtocolStats,
  ncaPassportApplications,
  ncaPassportNotifications,
  ncaRequirements,
  type NcaPassportApplication,
  type InsertNcaPassportApplication,
  type NcaPassportNotification,
  type InsertNcaPassportNotification,
  type NcaRequirement,
  type InsertNcaRequirement,
  blockchainComplianceContent,
  complianceWorkbookProgress,
  complianceChecklistItems,
  type BlockchainComplianceContent,
  type InsertBlockchainComplianceContent,
  type ComplianceWorkbookProgress,
  type InsertComplianceWorkbookProgress,
  type ComplianceChecklistItem,
  type InsertComplianceChecklistItem,
  byokClientKeys,
  byokHandshakeEvents,
  sovereignReports,
  reportSignatures,
  sovereignReportAuditLog,
  esmaTaxonomyMappings,
  calculationLinkbaseRules,
  type ByokClientKey,
  type InsertByokClientKey,
  type ByokHandshakeEvent,
  type InsertByokHandshakeEvent,
  type SovereignReport,
  type InsertSovereignReport,
  type ReportSignature,
  type InsertReportSignature,
  type SovereignReportAuditLog,
  type InsertSovereignReportAuditLog,
  type EsmaTaxonomyMapping,
  type InsertEsmaTaxonomyMapping,
  type CalculationLinkbaseRule,
  type InsertCalculationLinkbaseRule,
  micaDoraIncidents,
  ncaNotifications,
  incidentEvidence,
  incidentTimeline,
  type MicaDoraIncident,
  type InsertMicaDoraIncident,
  type NcaNotification,
  type InsertNcaNotification,
  type IncidentEvidence,
  type InsertIncidentEvidence,
  type IncidentTimeline,
  type InsertIncidentTimeline,
  partnerBrandingConfigs,
  type PartnerBrandingConfig,
  type InsertPartnerBrandingConfig,
  diagrams,
  diagramNodes,
  diagramEdges,
  type Diagram,
  type InsertDiagram,
  type DiagramNode,
  type InsertDiagramNode,
  type DiagramEdge,
  type InsertDiagramEdge,
  type EvidencePackage,
  type InsertEvidencePackage,
  type AuditExportRequest,
  type InsertAuditExportRequest,
  type AuditControlMapping,
  type InsertAuditControlMapping,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string, orgProfileId: string): Promise<User | undefined>;
  getUserByEmail(email: string, orgProfileId: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, orgProfileId: string, data: Partial<User>): Promise<User | undefined>;
  getAllUsers(orgProfileId?: string): Promise<User[]>;
  getUsersByOrgProfile(orgProfileId?: string): Promise<User[]>;

  // User Preferences
  getUserPreferences(userId: string, orgProfileId: string): Promise<UserPreferences | null>;
  upsertUserPreferences(
    userId: string,
    orgProfileId: string,
    prefs: Partial<InsertUserPreferences>,
  ): Promise<UserPreferences>;

  // DSAR Requests
  getDsarRequests(orgProfileId?: string): Promise<DsarRequest[]>;
  getDsarRequest(id: string, orgProfileId?: string): Promise<DsarRequest | undefined>;
  createDsarRequest(dsar: InsertDsarRequest & { ticketNumber: string }): Promise<DsarRequest>;
  updateDsarRequest(
    id: string,
    orgProfileId: string,
    data: Partial<DsarRequest>,
  ): Promise<DsarRequest | undefined>;

  // DSAR Response Templates
  getDsarResponseTemplates(orgProfileId: string): Promise<DsarResponseTemplate[]>;
  getDsarResponseTemplate(
    id: string,
    orgProfileId: string,
  ): Promise<DsarResponseTemplate | undefined>;
  getDsarResponseTemplatesByType(
    type: string,
    orgProfileId: string,
  ): Promise<DsarResponseTemplate[]>;
  getDefaultDsarResponseTemplate(
    type: string,
    orgProfileId: string,
  ): Promise<DsarResponseTemplate | undefined>;
  createDsarResponseTemplate(template: InsertDsarResponseTemplate): Promise<DsarResponseTemplate>;
  updateDsarResponseTemplate(
    id: string,
    orgProfileId: string,
    data: Partial<DsarResponseTemplate>,
  ): Promise<DsarResponseTemplate | undefined>;
  deleteDsarResponseTemplate(id: string, orgProfileId: string): Promise<void>;

  // Data Inventory
  getDataInventory(orgProfileId: string): Promise<DataInventoryItem[]>;
  getDataInventoryItem(id: string, orgProfileId: string): Promise<DataInventoryItem | undefined>;
  createDataInventoryItem(item: InsertDataInventoryItem): Promise<DataInventoryItem>;
  updateDataInventoryItem(
    id: string,
    orgProfileId: string,
    data: Partial<DataInventoryItem>,
  ): Promise<DataInventoryItem | undefined>;
  deleteDataInventoryItem(id: string, orgProfileId: string): Promise<void>;

  // Encryption Keys
  getEncryptionKeys(orgProfileId: string): Promise<EncryptionKey[]>;
  getEncryptionKey(id: string, orgProfileId: string): Promise<EncryptionKey | undefined>;
  createEncryptionKey(key: InsertEncryptionKey): Promise<EncryptionKey>;
  deleteEncryptionKey(id: string, orgProfileId: string): Promise<void>;

  // Training Modules
  getTrainingModules(): Promise<TrainingModule[]>;
  getTrainingModule(moduleId: string): Promise<TrainingModule | undefined>;
  createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule>;

  // Training Progress
  getTrainingProgress(userId: string, orgProfileId: string): Promise<TrainingProgressItem[]>;
  getTrainingProgressByUserModule(
    moduleId: string,
    userId: string,
    orgProfileId: string,
  ): Promise<TrainingProgressItem | undefined>;
  getAllTrainingProgress(
    orgProfileId: string,
    limit?: number,
    offset?: number,
  ): Promise<TrainingProgressItem[]>;
  createTrainingProgress(
    orgProfileId: string,
    progress: InsertTrainingProgress,
  ): Promise<TrainingProgressItem>;
  updateTrainingProgress(
    id: string,
    orgProfileId: string,
    data: Partial<TrainingProgressItem>,
  ): Promise<TrainingProgressItem | undefined>;
  updateTrainingProgressByUser(
    moduleId: string,
    userId: string,
    orgProfileId: string,
    data: Partial<TrainingProgressItem>,
  ): Promise<TrainingProgressItem | undefined>;

  // Training Assignments
  getTrainingAssignments(): Promise<TrainingAssignment[]>;
  getTrainingAssignment(id: string): Promise<TrainingAssignment | undefined>;
  createTrainingAssignment(assignment: InsertTrainingAssignment): Promise<TrainingAssignment>;
  updateTrainingAssignment(
    id: string,
    data: Partial<TrainingAssignment>,
  ): Promise<TrainingAssignment | undefined>;
  deleteTrainingAssignment(id: string): Promise<void>;
  getAssignmentsForUser(userId: string): Promise<TrainingAssignment[]>;
  createBulkTrainingProgress(entries: InsertTrainingProgress[]): Promise<TrainingProgressItem[]>;

  // Training Quiz Questions
  getTrainingQuestions(moduleId: string): Promise<TrainingQuestion[]>;
  createTrainingQuestion(question: InsertTrainingQuestion): Promise<TrainingQuestion>;
  createBulkTrainingQuestions(questions: InsertTrainingQuestion[]): Promise<TrainingQuestion[]>;

  // Training Quiz Attempts
  getQuizAttempts(userId: string, moduleId: string): Promise<TrainingQuizAttempt[]>;
  getLatestQuizAttempt(userId: string, moduleId: string): Promise<TrainingQuizAttempt | undefined>;
  createQuizAttempt(attempt: InsertTrainingQuizAttempt): Promise<TrainingQuizAttempt>;

  // Phishing Simulations
  getPhishingSimulations(orgProfileId: string): Promise<PhishingSimulation[]>;
  getPhishingSimulation(id: number, orgProfileId: string): Promise<PhishingSimulation | undefined>;
  createPhishingSimulation(simulation: InsertPhishingSimulation): Promise<PhishingSimulation>;
  updatePhishingSimulation(
    id: number,
    orgProfileId: string,
    data: Partial<PhishingSimulation>,
  ): Promise<PhishingSimulation | undefined>;
  deletePhishingSimulation(id: number, orgProfileId: string): Promise<void>;

  // Policies
  getPolicies(): Promise<Policy[]>;
  getPolicy(id: string): Promise<Policy | undefined>;
  createPolicy(policy: InsertPolicy): Promise<Policy>;
  updatePolicy(id: string, data: Partial<Policy>): Promise<Policy | undefined>;

  // Audit Logs
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  getAuditLogsWithFilters(filters: {
    page?: number;
    limit?: number;
    action?: string;
    resourceType?: string;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{ logs: AuditLog[]; total: number }>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Roadmap Tasks
  getRoadmapTasks(orgProfileId: string): Promise<RoadmapTask[]>;
  createRoadmapTask(task: InsertRoadmapTask): Promise<RoadmapTask>;
  updateRoadmapTask(
    id: string,
    orgProfileId: string,
    data: Partial<RoadmapTask>,
  ): Promise<RoadmapTask | undefined>;

  // Incidents
  getIncidents(): Promise<Incident[]>;
  getIncident(id: string): Promise<Incident | undefined>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: string, data: Partial<Incident>): Promise<Incident | undefined>;

  // Smart Contract Audits
  getSmartContractAudits(): Promise<SmartContractAudit[]>;
  getSmartContractAudit(id: string): Promise<SmartContractAudit | undefined>;
  createSmartContractAudit(audit: InsertSmartContractAudit): Promise<SmartContractAudit>;
  updateSmartContractAudit(
    id: string,
    data: Partial<SmartContractAudit>,
  ): Promise<SmartContractAudit | undefined>;

  // Level 2: Law Enforcement Requests
  getLawEnforcementRequests(orgProfileId: string): Promise<LawEnforcementRequest[]>;
  getLawEnforcementRequest(
    id: string,
    orgProfileId: string,
  ): Promise<LawEnforcementRequest | undefined>;
  createLawEnforcementRequest(
    request: InsertLawEnforcementRequest & { caseNumber: string; orgProfileId: string },
  ): Promise<LawEnforcementRequest>;
  updateLawEnforcementRequest(
    id: string,
    orgProfileId: string,
    data: Partial<LawEnforcementRequest>,
  ): Promise<LawEnforcementRequest | undefined>;

  // Level 2: Biometric Consents (BIPA)
  getBiometricConsents(orgProfileId: string): Promise<BiometricConsent[]>;
  getBiometricConsentByEmail(
    email: string,
    orgProfileId: string,
  ): Promise<BiometricConsent | undefined>;
  createBiometricConsent(
    consent: InsertBiometricConsent & { orgProfileId: string },
  ): Promise<BiometricConsent>;
  updateBiometricConsent(
    id: string,
    orgProfileId: string,
    data: Partial<BiometricConsent>,
  ): Promise<BiometricConsent | undefined>;

  // Level 2: Cookie & Profiling Consents
  getCookieConsents(orgProfileId: string): Promise<CookieConsent[]>;
  getCookieConsentBySession(
    sessionId: string,
    orgProfileId: string,
  ): Promise<CookieConsent | undefined>;
  createCookieConsent(
    consent: InsertCookieConsent & { orgProfileId: string },
  ): Promise<CookieConsent>;
  updateCookieConsent(
    id: string,
    orgProfileId: string,
    data: Partial<CookieConsent>,
  ): Promise<CookieConsent | undefined>;

  // Privacy Controls Matrix (PCM)
  getPrivacyControls(orgProfileId: string): Promise<PrivacyControl[]>;
  getPrivacyControl(id: string, orgProfileId: string): Promise<PrivacyControl | undefined>;
  getPrivacyControlByControlId(
    controlId: string,
    orgProfileId: string,
  ): Promise<PrivacyControl | undefined>;
  createPrivacyControl(control: InsertPrivacyControl): Promise<PrivacyControl>;
  updatePrivacyControl(
    id: string,
    orgProfileId: string,
    data: Partial<PrivacyControl>,
  ): Promise<PrivacyControl | undefined>;

  // Control Evidence
  getControlEvidence(controlId: string): Promise<ControlEvidence[]>;
  createControlEvidence(evidence: InsertControlEvidence): Promise<ControlEvidence>;
  updateControlEvidence(
    id: string,
    data: Partial<ControlEvidence>,
  ): Promise<ControlEvidence | undefined>;
  deleteControlEvidence(id: string): Promise<boolean>;

  // Control Assessments
  getControlAssessments(controlId: string, orgProfileId?: string): Promise<ControlAssessment[]>;
  createControlAssessment(assessment: InsertControlAssessment): Promise<ControlAssessment>;

  // Privacy Linter Scans
  getPrivacyLinterScans(): Promise<PrivacyLinterScan[]>;
  createPrivacyLinterScan(scan: InsertPrivacyLinterScan): Promise<PrivacyLinterScan>;

  // Privacy Ops - Data Labels
  getDataLabels(): Promise<DataLabel[]>;
  getDataLabel(id: string): Promise<DataLabel | undefined>;
  createDataLabel(label: InsertDataLabel): Promise<DataLabel>;
  updateDataLabel(id: string, data: Partial<DataLabel>): Promise<DataLabel | undefined>;

  // Privacy Ops - Permission Audits
  getPermissionAudits(): Promise<PermissionAudit[]>;
  getPermissionAuditViolations(): Promise<PermissionAudit[]>;
  createPermissionAudit(audit: InsertPermissionAudit): Promise<PermissionAudit>;
  updatePermissionAudit(
    id: string,
    data: Partial<PermissionAudit>,
  ): Promise<PermissionAudit | undefined>;

  // Privacy Ops - Privacy Architecture
  getPrivacyArchitectureComponents(): Promise<PrivacyArchitecture[]>;
  getPrivacyArchitectureComponent(id: string): Promise<PrivacyArchitecture | undefined>;
  createPrivacyArchitectureComponent(
    component: InsertPrivacyArchitecture,
  ): Promise<PrivacyArchitecture>;
  updatePrivacyArchitectureComponent(
    id: string,
    data: Partial<PrivacyArchitecture>,
  ): Promise<PrivacyArchitecture | undefined>;

  // Folder 13: Regulatory Documents
  getRegulatoryDocuments(): Promise<RegulatoryDocument[]>;
  getRegulatoryDocument(id: string): Promise<RegulatoryDocument | undefined>;
  createRegulatoryDocument(doc: InsertRegulatoryDocument): Promise<RegulatoryDocument>;
  updateRegulatoryDocument(
    id: string,
    data: Partial<RegulatoryDocument>,
  ): Promise<RegulatoryDocument | undefined>;

  // PII Leak Scans
  getPiiLeakScans(): Promise<PiiLeakScan[]>;
  getUnresolvedPiiLeaks(): Promise<PiiLeakScan[]>;
  createPiiLeakScan(scan: InsertPiiLeakScan): Promise<PiiLeakScan>;
  updatePiiLeakScan(id: string, data: Partial<PiiLeakScan>): Promise<PiiLeakScan | undefined>;

  // Folder 16: Implementation Milestones
  getImplementationMilestones(): Promise<ImplementationMilestone[]>;
  getImplementationMilestone(id: string): Promise<ImplementationMilestone | undefined>;
  createImplementationMilestone(
    milestone: InsertImplementationMilestone,
  ): Promise<ImplementationMilestone>;
  updateImplementationMilestone(
    id: string,
    data: Partial<ImplementationMilestone>,
  ): Promise<ImplementationMilestone | undefined>;

  // Privacy Impact Assessments (PIA) - Internal governance
  getPrivacyImpactAssessments(orgProfileId: string): Promise<PrivacyImpactAssessment[]>;
  getPrivacyImpactAssessment(
    id: string,
    orgProfileId: string,
  ): Promise<PrivacyImpactAssessment | undefined>;
  createPrivacyImpactAssessment(
    pia: InsertPrivacyImpactAssessment & { assessmentNumber: string; orgProfileId: string },
  ): Promise<PrivacyImpactAssessment>;
  updatePrivacyImpactAssessment(
    id: string,
    orgProfileId: string,
    data: Partial<PrivacyImpactAssessment>,
  ): Promise<PrivacyImpactAssessment | undefined>;

  // Data Protection Impact Assessments (DPIA) - GDPR Article 35
  getDataProtectionImpactAssessments(
    orgProfileId: string,
  ): Promise<DataProtectionImpactAssessment[]>;
  getDataProtectionImpactAssessment(
    id: string,
    orgProfileId: string,
  ): Promise<DataProtectionImpactAssessment | undefined>;
  createDataProtectionImpactAssessment(
    dpia: InsertDataProtectionImpactAssessment & { assessmentNumber: string; orgProfileId: string },
  ): Promise<DataProtectionImpactAssessment>;
  updateDataProtectionImpactAssessment(
    id: string,
    orgProfileId: string,
    data: Partial<DataProtectionImpactAssessment>,
  ): Promise<DataProtectionImpactAssessment | undefined>;

  // Policy seeding
  seedPolicies(policies: InsertPolicy[]): Promise<Policy[]>;

  // Destruction Certificates
  getDestructionCertificates(): Promise<DestructionCertificate[]>;
  getDestructionCertificate(id: string): Promise<DestructionCertificate | undefined>;
  createDestructionCertificate(
    cert: InsertDestructionCertificate & { certificateNumber: string },
  ): Promise<DestructionCertificate>;
  updateDestructionCertificate(
    id: string,
    data: Partial<DestructionCertificate>,
  ): Promise<DestructionCertificate | undefined>;

  // Pricing Inquiries
  getPricingInquiries(): Promise<PricingInquiry[]>;
  getPricingInquiry(id: string): Promise<PricingInquiry | undefined>;
  createPricingInquiry(inquiry: InsertPricingInquiry): Promise<PricingInquiry>;
  updatePricingInquiry(
    id: string,
    data: Partial<PricingInquiry>,
  ): Promise<PricingInquiry | undefined>;

  // Regulatory Intelligence Engine
  getRegulationAnalyses(): Promise<RegulationAnalysis[]>;
  getRegulationAnalysis(id: string): Promise<RegulationAnalysis | undefined>;
  createRegulationAnalysis(analysis: InsertRegulationAnalysis): Promise<RegulationAnalysis>;
  updateRegulationAnalysis(
    id: string,
    data: Partial<RegulationAnalysis>,
  ): Promise<RegulationAnalysis | undefined>;
  getGeneratedControls(analysisId: string): Promise<GeneratedControl[]>;
  getAllGeneratedControls(): Promise<GeneratedControl[]>;
  createGeneratedControl(control: InsertGeneratedControl): Promise<GeneratedControl>;
  updateGeneratedControl(
    id: string,
    data: Partial<GeneratedControl>,
  ): Promise<GeneratedControl | undefined>;

  // Implementation Playbook - Scenarios
  getPlaybookScenarios(): Promise<PlaybookScenario[]>;
  getPlaybookScenario(id: string): Promise<PlaybookScenario | undefined>;
  createPlaybookScenario(scenario: InsertPlaybookScenario): Promise<PlaybookScenario>;
  updatePlaybookScenario(
    id: string,
    data: Partial<PlaybookScenario>,
  ): Promise<PlaybookScenario | undefined>;

  // Implementation Playbook - Phases
  getPlaybookPhases(scenarioId: string): Promise<PlaybookPhase[]>;
  getPlaybookPhase(id: string): Promise<PlaybookPhase | undefined>;
  createPlaybookPhase(phase: InsertPlaybookPhase): Promise<PlaybookPhase>;
  updatePlaybookPhase(id: string, data: Partial<PlaybookPhase>): Promise<PlaybookPhase | undefined>;

  // Implementation Playbook - Milestones
  getPlaybookMilestones(phaseId: string): Promise<PlaybookMilestone[]>;
  getPlaybookMilestone(id: string): Promise<PlaybookMilestone | undefined>;
  createPlaybookMilestone(milestone: InsertPlaybookMilestone): Promise<PlaybookMilestone>;
  updatePlaybookMilestone(
    id: string,
    data: Partial<PlaybookMilestone>,
  ): Promise<PlaybookMilestone | undefined>;

  // Implementation Playbook - Action Items
  getPlaybookActionItems(milestoneId: string): Promise<PlaybookActionItem[]>;
  getPlaybookActionItem(id: string): Promise<PlaybookActionItem | undefined>;
  createPlaybookActionItem(item: InsertPlaybookActionItem): Promise<PlaybookActionItem>;
  updatePlaybookActionItem(
    id: string,
    data: Partial<PlaybookActionItem>,
  ): Promise<PlaybookActionItem | undefined>;

  // Implementation Playbook - Change Logs
  getPlaybookChangeLogs(entityType: string, entityId: string): Promise<PlaybookChangeLog[]>;
  createPlaybookChangeLog(log: InsertPlaybookChangeLog): Promise<PlaybookChangeLog>;

  // Playbook Seeding
  seedChainLinkageScenario(): Promise<PlaybookScenario>;
  seedConsentGateScenario(): Promise<PlaybookScenario>;
  seedBreachResponseScenario(): Promise<PlaybookScenario>;
  seedPrivacyAnalyticsScenario(): Promise<PlaybookScenario>;
  seedMADueDiligenceScenario(): Promise<PlaybookScenario>;
  seedEmployeePrivacyScenario(): Promise<PlaybookScenario>;
  seedSmartContractPrivacyScenario(): Promise<PlaybookScenario>;
  seedDeFiComplianceScenario(): Promise<PlaybookScenario>;
  seedPostQuantumScenario(): Promise<PlaybookScenario>;
  seedAgenticAIScenario(): Promise<PlaybookScenario>;
  seedTradFiOnRampScenario(): Promise<PlaybookScenario>;
  seedZKPKYCScenario(): Promise<PlaybookScenario>;
  seedDSARAutomationScenario(): Promise<PlaybookScenario>;

  // Privacy Lifecycle Orchestrator
  // Org Profiles
  getOrgProfiles(): Promise<OrgProfile[]>;
  getOrgProfile(id: string): Promise<OrgProfile | undefined>;
  getOrgProfileBySlug(slug: string): Promise<OrgProfile | undefined>;
  getOrgProfileByUser(userId: string): Promise<OrgProfile | undefined>;
  createOrgProfile(profile: InsertOrgProfile): Promise<OrgProfile>;
  updateOrgProfile(id: string, data: Partial<OrgProfile>): Promise<OrgProfile | undefined>;
  completeOnboarding(id: string, userId: string): Promise<OrgProfile | undefined>;

  // Lifecycle Tasks
  getLifecycleTasks(orgProfileId: string): Promise<LifecycleTask[]>;
  getLifecycleTask(id: string, orgProfileId: string): Promise<LifecycleTask | undefined>;
  getLifecycleTasksByStage(stage: string, orgProfileId: string): Promise<LifecycleTask[]>;
  createLifecycleTask(task: InsertLifecycleTask): Promise<LifecycleTask>;
  updateLifecycleTask(
    id: string,
    orgProfileId: string,
    data: Partial<LifecycleTask>,
  ): Promise<LifecycleTask | undefined>;
  completeLifecycleTask(
    id: string,
    orgProfileId: string,
    userId: string,
  ): Promise<LifecycleTask | undefined>;

  // Automation Rules
  getAutomationRules(): Promise<AutomationRule[]>;
  getActiveAutomationRules(): Promise<AutomationRule[]>;
  getAutomationRule(id: string): Promise<AutomationRule | undefined>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(
    id: string,
    data: Partial<AutomationRule>,
  ): Promise<AutomationRule | undefined>;
  executeAutomationRule(
    ruleId: string,
    orgProfileId: string,
    triggerData: unknown,
  ): Promise<AutomationLog>;
  seedDefaultAutomationRules(): Promise<AutomationRule[]>;

  // Lifecycle Checkpoints
  getLifecycleCheckpoints(orgProfileId: string): Promise<LifecycleCheckpoint[]>;
  getLifecycleCheckpoint(
    orgProfileId: string,
    stage: string,
  ): Promise<LifecycleCheckpoint | undefined>;
  createLifecycleCheckpoint(checkpoint: InsertLifecycleCheckpoint): Promise<LifecycleCheckpoint>;
  updateLifecycleCheckpoint(
    id: string,
    data: Partial<LifecycleCheckpoint>,
  ): Promise<LifecycleCheckpoint | undefined>;

  // Lifecycle Dashboard
  getLifecycleDashboard(orgProfileId: string): Promise<{
    orgProfile: OrgProfile;
    checkpoints: LifecycleCheckpoint[];
    taskCounts: { stage: string; total: number; completed: number }[];
    recentTasks: LifecycleTask[];
  }>;

  // Privacy Program Gap Components

  // Consent Records
  getConsentRecords(): Promise<ConsentRecord[]>;
  getConsentRecord(id: string): Promise<ConsentRecord | undefined>;
  createConsentRecord(record: InsertConsentRecord): Promise<ConsentRecord>;
  updateConsentRecord(id: string, data: Partial<ConsentRecord>): Promise<ConsentRecord | undefined>;

  // Cookie Categories
  getCookieCategories(): Promise<CookieCategory[]>;
  createCookieCategory(category: InsertCookieCategory): Promise<CookieCategory>;
  updateCookieCategory(
    id: string,
    data: Partial<CookieCategory>,
  ): Promise<CookieCategory | undefined>;
  deleteCookieCategory(id: string): Promise<boolean>;

  // Vendor Registry
  getVendors(orgProfileId?: string): Promise<VendorRegistryEntry[]>;
  getVendor(id: string, orgProfileId?: string): Promise<VendorRegistryEntry | undefined>;
  createVendor(vendor: InsertVendorRegistryEntry): Promise<VendorRegistryEntry>;
  updateVendor(
    id: string,
    orgProfileId: string,
    data: Partial<VendorRegistryEntry>,
  ): Promise<VendorRegistryEntry | undefined>;

  // Data Processing Agreements
  getDpas(): Promise<DataProcessingAgreement[]>;
  getDpasByVendor(vendorId: string): Promise<DataProcessingAgreement[]>;
  createDpa(dpa: InsertDataProcessingAgreement): Promise<DataProcessingAgreement>;
  updateDpa(
    id: string,
    data: Partial<DataProcessingAgreement>,
  ): Promise<DataProcessingAgreement | undefined>;

  // RoPA Records
  getRopaRecords(): Promise<RopaRecord[]>;
  getRopaRecord(id: string): Promise<RopaRecord | undefined>;
  createRopaRecord(record: InsertRopaRecord): Promise<RopaRecord>;
  updateRopaRecord(id: string, data: Partial<RopaRecord>): Promise<RopaRecord | undefined>;

  // Transfer Impact Assessments — orgProfileId required for tenant isolation (Rule 6)
  getTias(orgProfileId?: string): Promise<TransferImpactAssessment[]>;
  getTia(id: string, orgProfileId?: string): Promise<TransferImpactAssessment | undefined>;
  createTia(
    orgProfileId: string,
    tia: InsertTransferImpactAssessment,
  ): Promise<TransferImpactAssessment>;
  updateTia(
    id: string,
    orgProfileId: string,
    data: Partial<TransferImpactAssessment>,
  ): Promise<TransferImpactAssessment | undefined>;

  // Privacy Risk Register
  getPrivacyRisks(): Promise<PrivacyRiskRegisterEntry[]>;
  getPrivacyRisk(id: string): Promise<PrivacyRiskRegisterEntry | undefined>;
  createPrivacyRisk(risk: InsertPrivacyRiskRegisterEntry): Promise<PrivacyRiskRegisterEntry>;
  updatePrivacyRisk(
    id: string,
    data: Partial<PrivacyRiskRegisterEntry>,
  ): Promise<PrivacyRiskRegisterEntry | undefined>;

  // ============================================
  // PHASE A & B GAP ANALYSIS FEATURES
  // ============================================

  // Maturity Assessments
  getMaturityAssessments(): Promise<MaturityAssessment[]>;
  getMaturityAssessment(id: string): Promise<MaturityAssessment | undefined>;
  createMaturityAssessment(
    assessment: InsertMaturityAssessment & { assessmentNumber: string },
  ): Promise<MaturityAssessment>;
  updateMaturityAssessment(
    id: string,
    data: Partial<MaturityAssessment>,
  ): Promise<MaturityAssessment | undefined>;

  // Maturity Questions
  getMaturityQuestions(): Promise<MaturityQuestion[]>;
  getMaturityQuestionsByDomain(domain: string): Promise<MaturityQuestion[]>;
  createMaturityQuestion(question: InsertMaturityQuestion): Promise<MaturityQuestion>;

  // Maturity Responses
  getMaturityResponsesByAssessment(assessmentId: string): Promise<MaturityResponse[]>;
  createMaturityResponse(response: InsertMaturityResponse): Promise<MaturityResponse>;
  updateMaturityResponse(
    id: string,
    data: Partial<MaturityResponse>,
  ): Promise<MaturityResponse | undefined>;

  // Audit Findings
  getAuditFindings(): Promise<AuditFinding[]>;
  getAuditFinding(id: string): Promise<AuditFinding | undefined>;
  createAuditFinding(
    finding: InsertAuditFinding & { findingNumber: string },
  ): Promise<AuditFinding>;
  updateAuditFinding(id: string, data: Partial<AuditFinding>): Promise<AuditFinding | undefined>;
  getAuditFindingsCount(): Promise<number>;

  // KPI Metrics
  getKpiMetrics(): Promise<KpiMetric[]>;
  getKpiMetricsByPeriod(periodType: string, startDate: Date, endDate: Date): Promise<KpiMetric[]>;
  createKpiMetric(metric: InsertKpiMetric): Promise<KpiMetric>;

  // PIA Templates
  getPiaTemplates(): Promise<PiaTemplate[]>;
  getPiaTemplate(id: string): Promise<PiaTemplate | undefined>;
  createPiaTemplate(template: InsertPiaTemplate): Promise<PiaTemplate>;
  updatePiaTemplate(id: string, data: Partial<PiaTemplate>): Promise<PiaTemplate | undefined>;

  // DSAR SLA Config
  getDsarSlaConfigs(): Promise<DsarSlaConfig[]>;
  getDsarSlaConfigByRegulation(regulation: string): Promise<DsarSlaConfig[]>;
  createDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig>;
  updateDsarSlaConfig(id: string, data: Partial<DsarSlaConfig>): Promise<DsarSlaConfig | undefined>;

  // API Keys
  getApiKeys(orgProfileId: string): Promise<ApiKey[]>;
  getApiKey(id: string): Promise<ApiKey | undefined>;
  getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined>;
  createApiKey(key: Omit<InsertApiKey, "keyHash"> & { keyHash: string }): Promise<ApiKey>;
  updateApiKey(id: string, data: Partial<ApiKey>): Promise<ApiKey | undefined>;
  revokeApiKey(id: string, revokedBy: string, reason?: string): Promise<ApiKey | undefined>;

  // Webhooks
  getWebhooks(orgProfileId: string): Promise<Webhook[]>;
  getWebhook(id: string): Promise<Webhook | undefined>;
  getWebhooksByEvent(eventType: string): Promise<Webhook[]>;
  createWebhook(webhook: InsertWebhook): Promise<Webhook>;
  updateWebhook(id: string, data: Partial<Webhook>): Promise<Webhook | undefined>;
  deleteWebhook(id: string): Promise<void>;

  // Webhook Logs
  getWebhookLogs(webhookId: string, limit?: number): Promise<WebhookLog[]>;
  createWebhookLog(log: InsertWebhookLog): Promise<WebhookLog>;
  updateWebhookLog(id: string, data: Partial<WebhookLog>): Promise<WebhookLog | undefined>;

  // API Usage Logs
  createApiUsageLog(log: InsertApiUsageLog): Promise<ApiUsageLog>;
  updateApiUsageLog(id: string, data: Partial<ApiUsageLog>): Promise<ApiUsageLog | undefined>;
  getApiUsageLogs(apiKeyId: string, limit?: number): Promise<ApiUsageLog[]>;

  // ===== MiCA/DORA Compliance Methods =====
  getMicaObligations(orgProfileId: string): Promise<MicaObligation[]>;
  getMicaObligation(id: string): Promise<MicaObligation | undefined>;
  createMicaObligation(data: InsertMicaObligation): Promise<MicaObligation>;
  updateMicaObligation(
    id: string,
    data: Partial<InsertMicaObligation>,
  ): Promise<MicaObligation | undefined>;
  deleteMicaObligation(id: string): Promise<void>;

  getComplianceArtifacts(orgProfileId: string): Promise<ComplianceArtifact[]>;
  getComplianceArtifact(id: string): Promise<ComplianceArtifact | undefined>;
  createComplianceArtifact(data: InsertComplianceArtifact): Promise<ComplianceArtifact>;
  updateComplianceArtifact(
    id: string,
    data: Partial<InsertComplianceArtifact>,
  ): Promise<ComplianceArtifact | undefined>;
  deleteComplianceArtifact(id: string): Promise<void>;

  getIctControls(orgProfileId: string): Promise<IctControl[]>;
  getIctControl(id: string): Promise<IctControl | undefined>;
  createIctControl(data: InsertIctControl): Promise<IctControl>;
  updateIctControl(id: string, data: Partial<InsertIctControl>): Promise<IctControl | undefined>;
  deleteIctControl(id: string): Promise<void>;

  getTravelRuleTransmissions(orgProfileId: string): Promise<TravelRuleTransmission[]>;
  getTravelRuleTransmission(id: string): Promise<TravelRuleTransmission | undefined>;
  createTravelRuleTransmission(data: InsertTravelRuleTransmission): Promise<TravelRuleTransmission>;

  // ===== Compliance Calendar Methods =====
  getComplianceEvents(orgProfileId: string): Promise<ComplianceEvent[]>;
  getComplianceEvent(id: string): Promise<ComplianceEvent | undefined>;
  createComplianceEvent(data: InsertComplianceEvent): Promise<ComplianceEvent>;
  updateComplianceEvent(
    id: string,
    data: Partial<InsertComplianceEvent>,
  ): Promise<ComplianceEvent | undefined>;
  deleteComplianceEvent(id: string): Promise<void>;

  getComplianceReminders(eventId: string): Promise<ComplianceReminder[]>;
  createComplianceReminder(data: InsertComplianceReminder): Promise<ComplianceReminder>;
  updateComplianceReminder(
    id: string,
    data: Partial<InsertComplianceReminder>,
  ): Promise<ComplianceReminder | undefined>;
  deleteComplianceReminder(id: string): Promise<void>;

  // ===== Blockchain Analytics Methods =====
  getBlockchainIntegrations(orgProfileId: string): Promise<BlockchainIntegration[]>;
  getBlockchainIntegration(id: string): Promise<BlockchainIntegration | undefined>;
  createBlockchainIntegration(data: InsertBlockchainIntegration): Promise<BlockchainIntegration>;
  updateBlockchainIntegration(
    id: string,
    data: Partial<InsertBlockchainIntegration>,
  ): Promise<BlockchainIntegration | undefined>;
  deleteBlockchainIntegration(id: string): Promise<void>;

  getWalletProfiles(orgProfileId: string): Promise<WalletProfile[]>;
  getWalletProfile(id: string): Promise<WalletProfile | undefined>;
  getWalletProfileByAddress(
    orgProfileId: string,
    address: string,
  ): Promise<WalletProfile | undefined>;
  createWalletProfile(data: InsertWalletProfile): Promise<WalletProfile>;
  updateWalletProfile(
    id: string,
    data: Partial<InsertWalletProfile>,
  ): Promise<WalletProfile | undefined>;
  deleteWalletProfile(id: string): Promise<void>;

  getBlockchainRiskEvents(orgProfileId: string): Promise<BlockchainRiskEvent[]>;
  getBlockchainRiskEvent(id: string): Promise<BlockchainRiskEvent | undefined>;
  createBlockchainRiskEvent(data: InsertBlockchainRiskEvent): Promise<BlockchainRiskEvent>;
  updateBlockchainRiskEvent(
    id: string,
    data: Partial<InsertBlockchainRiskEvent>,
  ): Promise<BlockchainRiskEvent | undefined>;

  // ===== Vendor Risk Management Methods =====
  getModuleVendors(orgProfileId: string): Promise<ModuleVendor[]>;
  getModuleVendor(id: string): Promise<ModuleVendor | undefined>;
  createModuleVendor(data: InsertModuleVendor): Promise<ModuleVendor>;
  updateModuleVendor(
    id: string,
    data: Partial<InsertModuleVendor>,
  ): Promise<ModuleVendor | undefined>;
  deleteModuleVendor(id: string): Promise<void>;

  getModuleVendorAssessments(vendorId: string): Promise<ModuleVendorAssessment[]>;
  createModuleVendorAssessment(data: InsertModuleVendorAssessment): Promise<ModuleVendorAssessment>;
  updateModuleVendorAssessment(
    id: string,
    data: Partial<InsertModuleVendorAssessment>,
  ): Promise<ModuleVendorAssessment | undefined>;
  deleteModuleVendorAssessment(id: string): Promise<void>;

  getModuleDataProcessingAgreements(vendorId: string): Promise<ModuleDataProcessingAgreement[]>;
  createModuleDataProcessingAgreement(
    data: InsertModuleDataProcessingAgreement,
  ): Promise<ModuleDataProcessingAgreement>;
  updateModuleDataProcessingAgreement(
    id: string,
    data: Partial<InsertModuleDataProcessingAgreement>,
  ): Promise<ModuleDataProcessingAgreement | undefined>;
  deleteModuleDataProcessingAgreement(id: string): Promise<void>;

  // ===== Consent Management Methods =====
  getCmsConsentPolicies(orgProfileId: string): Promise<CmsConsentPolicy[]>;
  getCmsConsentPolicy(id: string): Promise<CmsConsentPolicy | undefined>;
  createCmsConsentPolicy(data: InsertCmsConsentPolicy): Promise<CmsConsentPolicy>;
  updateCmsConsentPolicy(
    id: string,
    data: Partial<InsertCmsConsentPolicy>,
  ): Promise<CmsConsentPolicy | undefined>;
  deleteCmsConsentPolicy(id: string): Promise<void>;

  getCmsCookieCategories(orgProfileId: string): Promise<CmsCookieCategory[]>;
  createCmsCookieCategory(data: InsertCmsCookieCategory): Promise<CmsCookieCategory>;
  updateCmsCookieCategory(
    id: string,
    data: Partial<InsertCmsCookieCategory>,
  ): Promise<CmsCookieCategory | undefined>;
  deleteCmsCookieCategory(id: string): Promise<void>;

  getCmsBannerConfigurations(orgProfileId: string): Promise<CmsBannerConfiguration[]>;
  getActiveCmsBannerConfiguration(
    orgProfileId: string,
  ): Promise<CmsBannerConfiguration | undefined>;
  createCmsBannerConfiguration(data: InsertCmsBannerConfiguration): Promise<CmsBannerConfiguration>;
  updateCmsBannerConfiguration(
    id: string,
    data: Partial<InsertCmsBannerConfiguration>,
  ): Promise<CmsBannerConfiguration | undefined>;
  deleteCmsBannerConfiguration(id: string): Promise<void>;

  getCmsConsentRecords(orgProfileId: string): Promise<CmsConsentRecord[]>;
  createCmsConsentRecord(data: InsertCmsConsentRecord): Promise<CmsConsentRecord>;

  // ===== Executive Dashboard Methods =====
  getDashboardMetrics(orgProfileId: string): Promise<DashboardMetric[]>;
  createDashboardMetric(data: InsertDashboardMetric): Promise<DashboardMetric>;
  upsertDashboardMetric(
    orgProfileId: string,
    metricType: string,
    data: InsertDashboardMetric,
  ): Promise<DashboardMetric>;

  getComplianceScores(orgProfileId: string): Promise<ComplianceScore[]>;
  createComplianceScore(data: InsertComplianceScore): Promise<ComplianceScore>;
  upsertComplianceScore(
    orgProfileId: string,
    framework: string,
    data: InsertComplianceScore,
  ): Promise<ComplianceScore>;

  getDashboardExports(orgProfileId: string): Promise<DashboardExport[]>;
  getDashboardExport(id: string): Promise<DashboardExport | undefined>;
  createDashboardExport(data: InsertDashboardExport): Promise<DashboardExport>;
  updateDashboardExport(
    id: string,
    data: Partial<InsertDashboardExport>,
  ): Promise<DashboardExport | undefined>;
  deleteDashboardExport(id: string): Promise<void>;

  // ===== AI Governance Methods =====
  getAiSystems(orgProfileId: string): Promise<AiSystem[]>;
  getAiSystem(id: string): Promise<AiSystem | undefined>;
  createAiSystem(data: InsertAiSystem): Promise<AiSystem>;
  updateAiSystem(id: string, data: Partial<InsertAiSystem>): Promise<AiSystem | undefined>;
  deleteAiSystem(id: string): Promise<void>;

  getAiAssessments(aiSystemId: string, orgProfileId: string): Promise<AiAssessment[]>;
  createAiAssessment(data: InsertAiAssessment): Promise<AiAssessment>;
  updateAiAssessment(
    id: string,
    orgProfileId: string,
    data: Partial<InsertAiAssessment>,
  ): Promise<AiAssessment | undefined>;
  deleteAiAssessment(id: string, orgProfileId: string): Promise<void>;

  getBiasTests(aiSystemId: string, orgProfileId: string): Promise<BiasTest[]>;
  createBiasTest(data: InsertBiasTest): Promise<BiasTest>;
  updateBiasTest(
    id: string,
    orgProfileId: string,
    data: Partial<InsertBiasTest>,
  ): Promise<BiasTest | undefined>;
  deleteBiasTest(id: string, orgProfileId: string): Promise<void>;

  getTrainingDatasets(aiSystemId: string, orgProfileId: string): Promise<TrainingDataset[]>;
  createTrainingDataset(data: InsertTrainingDataset): Promise<TrainingDataset>;
  updateTrainingDataset(
    id: string,
    orgProfileId: string,
    data: Partial<InsertTrainingDataset>,
  ): Promise<TrainingDataset | undefined>;
  deleteTrainingDataset(id: string, orgProfileId: string): Promise<void>;

  // AI Risk Assessments (EU AI Act)
  getAiRiskAssessments(aiSystemId: string, orgProfileId: string): Promise<AiRiskAssessment[]>;
  getAiRiskAssessment(id: string, orgProfileId: string): Promise<AiRiskAssessment | undefined>;
  createAiRiskAssessment(data: InsertAiRiskAssessment): Promise<AiRiskAssessment>;
  updateAiRiskAssessment(
    id: string,
    orgProfileId: string,
    data: Partial<InsertAiRiskAssessment>,
  ): Promise<AiRiskAssessment | undefined>;
  deleteAiRiskAssessment(id: string, orgProfileId: string): Promise<void>;

  // AI Governance Policies
  getAiGovernancePolicies(orgProfileId: string): Promise<AiGovernancePolicy[]>;
  getAiGovernancePolicy(id: string): Promise<AiGovernancePolicy | undefined>;
  createAiGovernancePolicy(data: InsertAiGovernancePolicy): Promise<AiGovernancePolicy>;
  updateAiGovernancePolicy(
    id: string,
    data: Partial<InsertAiGovernancePolicy>,
  ): Promise<AiGovernancePolicy | undefined>;
  deleteAiGovernancePolicy(id: string): Promise<void>;

  // ===== AI Compliance Assistant Methods =====
  getAiConversations(userId: string): Promise<AiConversation[]>;
  getAiConversation(id: number): Promise<AiConversation | undefined>;
  createAiConversation(data: InsertAiConversation): Promise<AiConversation>;
  updateAiConversation(
    id: number,
    data: Partial<InsertAiConversation>,
  ): Promise<AiConversation | undefined>;
  deleteAiConversation(id: number): Promise<void>;
  getAiMessages(conversationId: number): Promise<AiMessage[]>;
  createAiMessage(data: InsertAiMessage): Promise<AiMessage>;

  // ===== PDF Report Generation Methods =====
  getReports(orgProfileId: string, limit?: number, offset?: number): Promise<Report[]>;
  getReport(id: number, orgProfileId: string): Promise<Report | undefined>;
  createReport(orgProfileId: string, data: InsertReport): Promise<Report>;
  updateReport(
    id: number,
    orgProfileId: string,
    data: Partial<InsertReport>,
  ): Promise<Report | undefined>;
  deleteReport(id: number, orgProfileId: string): Promise<void>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  getNotification(id: number): Promise<Notification | undefined>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  createNotification(data: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<Notification | undefined>;
  markAllNotificationsRead(userId: string): Promise<void>;
  deleteNotification(id: number): Promise<void>;

  // Cross-Portal Notifications
  getCrossPortalNotifications(
    userId?: string,
    audience?: string,
    orgProfileId?: string,
  ): Promise<CrossPortalNotification[]>;
  getCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined>;
  getCrossPortalUnreadCount(
    userId?: string,
    audience?: string,
    orgProfileId?: string,
  ): Promise<number>;
  createCrossPortalNotification(
    data: InsertCrossPortalNotification,
  ): Promise<CrossPortalNotification>;
  markCrossPortalNotificationRead(id: string): Promise<CrossPortalNotification | undefined>;
  dismissCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined>;

  // Platform Events
  getPlatformEvents(limit?: number): Promise<PlatformEvent[]>;
  getPlatformEventsByTopic(topic: string): Promise<PlatformEvent[]>;
  getPlatformEventsCount(since?: Date): Promise<number>;
  getEventsByType(): Promise<{ topic: string; count: number }[]>;
  createPlatformEvent(data: InsertPlatformEvent): Promise<PlatformEvent>;

  // Portal Activity Logs
  getPortalActivityLogs(limit?: number): Promise<PortalActivityLog[]>;
  getPortalActivityByPortal(portalType: string): Promise<PortalActivityLog[]>;
  getActivityTimeline(
    days?: number,
  ): Promise<{ date: string; count: number; portalType: string }[]>;
  createPortalActivityLog(data: InsertPortalActivityLog): Promise<PortalActivityLog>;

  // ===== Benchmark Scoring Methods =====
  getBenchmarkScores(orgProfileId: string): Promise<BenchmarkScore[]>;
  getBenchmarkScoresByFramework(orgProfileId: string, framework: string): Promise<BenchmarkScore[]>;
  createBenchmarkScore(data: InsertBenchmarkScore): Promise<BenchmarkScore>;
  upsertBenchmarkScore(
    orgProfileId: string,
    framework: string,
    category: string,
    data: InsertBenchmarkScore,
  ): Promise<BenchmarkScore>;
  batchUpsertBenchmarkScores(
    scores: Array<{
      orgProfileId: string;
      framework: string;
      category: string;
      data: InsertBenchmarkScore;
    }>,
  ): Promise<BenchmarkScore[]>;
  deleteBenchmarkScores(orgProfileId: string): Promise<void>;

  getIndustryBenchmarks(industry: string): Promise<IndustryBenchmark[]>;
  getIndustryBenchmarksByFramework(
    industry: string,
    framework: string,
  ): Promise<IndustryBenchmark[]>;
  createIndustryBenchmark(data: InsertIndustryBenchmark): Promise<IndustryBenchmark>;
  batchCreateIndustryBenchmarks(data: InsertIndustryBenchmark[]): Promise<IndustryBenchmark[]>;
  upsertIndustryBenchmark(
    industry: string,
    framework: string,
    category: string,
    data: InsertIndustryBenchmark,
  ): Promise<IndustryBenchmark>;

  // ===== Reseller Program Methods =====
  getResellerPartners(): Promise<ResellerPartner[]>;
  getResellerPartner(id: string): Promise<ResellerPartner | undefined>;
  getResellerPartnerByCode(code: string): Promise<ResellerPartner | undefined>;
  getResellerPartnerByUserId(userId: string): Promise<ResellerPartner | undefined>;
  createResellerPartner(data: InsertResellerPartner): Promise<ResellerPartner>;
  updateResellerPartner(
    id: string,
    data: Partial<ResellerPartner>,
  ): Promise<ResellerPartner | undefined>;
  getResellerClientSubmissions(): Promise<ResellerClientSubmission[]>;
  getResellerClientSubmission(id: string): Promise<ResellerClientSubmission | undefined>;
  getResellerClientSubmissionsByPartner(partnerId: string): Promise<ResellerClientSubmission[]>;
  createResellerClientSubmission(
    data: InsertResellerClientSubmission & { submissionNumber: string },
  ): Promise<ResellerClientSubmission>;
  updateResellerClientSubmission(
    id: string,
    data: Partial<ResellerClientSubmission>,
  ): Promise<ResellerClientSubmission | undefined>;

  // ===== Partner Analytics & Commissions =====
  getPartnerCommissions(partnerId?: string): Promise<PartnerCommission[]>;
  createPartnerCommission(data: InsertPartnerCommission): Promise<PartnerCommission>;
  updateCommissionStatus(
    id: string,
    status: string,
    approvedBy?: string,
  ): Promise<PartnerCommission | undefined>;

  // ===== Partner Branding Config =====
  getPartnerBrandingConfig(partnerId: string): Promise<PartnerBrandingConfig | undefined>;
  upsertPartnerBrandingConfig(data: InsertPartnerBrandingConfig): Promise<PartnerBrandingConfig>;
  getResellerClientSubmissionByOrgId(orgId: string): Promise<ResellerClientSubmission | undefined>;

  // ===== Partner Deal Registration =====
  getPartnerDealsByPartner(partnerId: string): Promise<PartnerDeal[]>;
  createPartnerDeal(data: InsertPartnerDeal): Promise<PartnerDeal>;

  getPartnerTierHistory(partnerId: string): Promise<PartnerTierHistory[]>;
  createTierHistoryEntry(data: InsertPartnerTierHistory): Promise<PartnerTierHistory>;

  getPartnerPerformanceSnapshots(partnerId: string): Promise<PartnerPerformanceSnapshot[]>;
  createPerformanceSnapshot(
    data: InsertPartnerPerformanceSnapshot,
  ): Promise<PartnerPerformanceSnapshot>;

  updateResellerPartnerTier(
    id: string,
    tier: string,
    updatedBy?: string,
  ): Promise<ResellerPartner | undefined>;

  // ===== Partner MDF Requests =====
  getMdfRequestsByPartner(partnerId: string): Promise<MdfRequest[]>;
  getMdfRequest(id: string): Promise<MdfRequest | undefined>;
  createMdfRequest(data: InsertMdfRequest): Promise<MdfRequest>;
  updateMdfRequest(id: string, data: Partial<MdfRequest>): Promise<MdfRequest | undefined>;

  // ===== Partner Specializations =====
  getPartnerSpecializations(partnerId: string): Promise<PartnerSpecialization[]>;
  createPartnerSpecialization(data: InsertPartnerSpecialization): Promise<PartnerSpecialization>;
  updatePartnerSpecialization(
    id: string,
    data: Partial<PartnerSpecialization>,
  ): Promise<PartnerSpecialization | undefined>;

  // ===== Partner QBR Sessions =====
  getQbrSessionsByPartner(partnerId: string): Promise<QbrSession[]>;
  getQbrSession(id: string): Promise<QbrSession | undefined>;
  createQbrSession(data: InsertQbrSession): Promise<QbrSession>;
  updateQbrSession(id: string, data: Partial<QbrSession>): Promise<QbrSession | undefined>;

  // ===== Partner MDF Budgets =====
  getPartnerMdfBudget(partnerId: string, fiscalYear: number): Promise<PartnerMdfBudget | undefined>;
  upsertPartnerMdfBudget(data: InsertPartnerMdfBudget): Promise<PartnerMdfBudget>;

  // ===== Regulatory Alerts =====
  getRegulatoryAlerts(regulation?: string): Promise<RegulatoryAlert[]>;
  getRegulatoryAlert(id: number): Promise<RegulatoryAlert | undefined>;
  getUnreadRegulatoryAlertsCount(): Promise<number>;
  createRegulatoryAlert(data: InsertRegulatoryAlert): Promise<RegulatoryAlert>;
  markRegulatoryAlertAsRead(id: number): Promise<RegulatoryAlert | undefined>;

  // ===== Data Flow Connections =====
  getDataFlowConnections(): Promise<DataFlowConnection[]>;
  getDataFlowConnection(id: string): Promise<DataFlowConnection | undefined>;
  createDataFlowConnection(data: InsertDataFlowConnection): Promise<DataFlowConnection>;
  updateDataFlowConnection(
    id: string,
    data: Partial<DataFlowConnection>,
  ): Promise<DataFlowConnection | undefined>;
  deleteDataFlowConnection(id: string): Promise<void>;

  // Scheduled Reports
  getScheduledReports(): Promise<ScheduledReport[]>;
  getScheduledReport(id: number): Promise<ScheduledReport | undefined>;
  createScheduledReport(report: InsertScheduledReport): Promise<ScheduledReport>;
  updateScheduledReport(
    id: number,
    data: Partial<ScheduledReport>,
  ): Promise<ScheduledReport | undefined>;
  deleteScheduledReport(id: number): Promise<void>;

  // Report Run History
  getReportRunHistory(scheduledReportId: number): Promise<ReportRunHistory[]>;
  createReportRunHistory(run: InsertReportRunHistory): Promise<ReportRunHistory>;
  updateReportRunHistory(
    id: number,
    data: Partial<ReportRunHistory>,
  ): Promise<ReportRunHistory | undefined>;

  // ===== Integrations =====
  getIntegrations(): Promise<Integration[]>;
  getIntegration(id: string): Promise<Integration | undefined>;
  createIntegration(data: InsertIntegration): Promise<Integration>;
  updateIntegration(id: string, data: Partial<Integration>): Promise<Integration | undefined>;
  deleteIntegration(id: string): Promise<void>;

  // ===== User Sessions =====
  getUserSessions(userId: string, orgProfileId: string): Promise<UserSession[]>;
  getUserSession(id: string, orgProfileId: string): Promise<UserSession | undefined>;
  createUserSession(orgProfileId: string, session: InsertUserSession): Promise<UserSession>;
  updateUserSession(
    id: string,
    orgProfileId: string,
    data: Partial<UserSession>,
  ): Promise<UserSession | undefined>;
  terminateSession(
    id: string,
    orgProfileId: string,
    reason: string,
  ): Promise<UserSession | undefined>;
  terminateAllOtherSessions(
    userId: string,
    orgProfileId: string,
    currentSessionId: string,
    reason: string,
  ): Promise<number>;
  getActiveSessionsCount(userId: string, orgProfileId: string): Promise<number>;

  // ===== Security Questionnaires =====
  getSecurityQuestionnaires(): Promise<SecurityQuestionnaire[]>;
  getSecurityQuestionnaire(id: number): Promise<SecurityQuestionnaire | undefined>;
  getSecurityQuestionnaireByOrg(orgId: string): Promise<SecurityQuestionnaire | undefined>;
  getSecurityQuestionnaireByUser(userId: string): Promise<SecurityQuestionnaire | undefined>;
  createSecurityQuestionnaire(
    questionnaire: InsertSecurityQuestionnaire,
  ): Promise<SecurityQuestionnaire>;
  updateSecurityQuestionnaire(
    id: number,
    data: Partial<SecurityQuestionnaire>,
  ): Promise<SecurityQuestionnaire | undefined>;
  deleteSecurityQuestionnaire(id: number): Promise<void>;

  // ===== Enterprise Privacy Features =====
  // Regulatory Hierarchy
  getRegulatoryHierarchyByOrg(orgProfileId: string): Promise<RegulatoryHierarchy[]>;
  getRegulatoryHierarchyByLevel(
    hierarchyLevel: string,
    orgProfileId: string,
  ): Promise<RegulatoryHierarchy[]>;
  createRegulatoryHierarchy(data: InsertRegulatoryHierarchy): Promise<RegulatoryHierarchy>;
  seedRegulatoryHierarchy(orgProfileId: string): Promise<void>;

  // Legal Basis Justifications
  getLegalBasisJustifications(orgProfileId: string): Promise<LegalBasisJustification[]>;
  getLegalBasisJustificationById(id: string): Promise<LegalBasisJustification | undefined>;
  createLegalBasisJustification(
    data: InsertLegalBasisJustification,
  ): Promise<LegalBasisJustification>;
  updateLegalBasisJustification(
    id: string,
    data: Partial<InsertLegalBasisJustification>,
  ): Promise<LegalBasisJustification>;

  // Legitimate Interest Assessments (LIA)
  getLegitimateInterestAssessments(orgProfileId: string): Promise<LegitimateInterestAssessment[]>;
  getLegitimateInterestAssessmentById(
    id: string,
  ): Promise<LegitimateInterestAssessment | undefined>;
  createLegitimateInterestAssessment(
    data: InsertLegitimateInterestAssessment,
  ): Promise<LegitimateInterestAssessment>;
  updateLegitimateInterestAssessment(
    id: string,
    data: Partial<InsertLegitimateInterestAssessment>,
  ): Promise<LegitimateInterestAssessment>;

  // Regulatory Cross-References
  getRegulatoryCrossReferences(): Promise<RegulatoryCrossReference[]>;
  getRegulatoryCrossReferencesByRegulation(regulation: string): Promise<RegulatoryCrossReference[]>;
  createRegulatoryCrossReference(
    data: InsertRegulatoryCrossReference,
  ): Promise<RegulatoryCrossReference>;
  seedRegulatoryCrossReferences(): Promise<void>;

  // Enterprise Controls
  getEnterpriseControls(orgProfileId: string): Promise<EnterpriseControl[]>;
  getEnterpriseControlById(id: string): Promise<EnterpriseControl | undefined>;
  createEnterpriseControl(data: InsertEnterpriseControl): Promise<EnterpriseControl>;
  updateEnterpriseControl(
    id: string,
    data: Partial<InsertEnterpriseControl>,
  ): Promise<EnterpriseControl>;
  seedEnterpriseControls(orgProfileId: string): Promise<void>;

  // Breach Incidents
  getBreachIncidents(orgProfileId: string): Promise<BreachIncident[]>;
  getBreachIncidentById(id: string): Promise<BreachIncident | undefined>;
  createBreachIncident(data: InsertBreachIncident): Promise<BreachIncident>;
  updateBreachIncident(id: string, data: Partial<InsertBreachIncident>): Promise<BreachIncident>;

  // Breach Notification Requirements
  getBreachNotificationRequirements(): Promise<BreachNotificationRequirement[]>;
  getBreachNotificationRequirementsByJurisdiction(
    jurisdiction: string,
  ): Promise<BreachNotificationRequirement[]>;
  seedBreachNotificationRequirements(): Promise<void>;

  // Consent Preferences
  getConsentPreferences(orgProfileId: string): Promise<ConsentPreference[]>;
  getConsentPreferenceByDataSubject(
    orgProfileId: string,
    dataSubjectId: string,
  ): Promise<ConsentPreference | undefined>;
  getConsentPreferenceById(
    id: string,
    orgProfileId?: string,
  ): Promise<ConsentPreference | undefined>;
  createConsentPreference(
    orgProfileId: string,
    data: InsertConsentPreference,
  ): Promise<ConsentPreference>;
  updateConsentPreference(
    id: string,
    orgProfileId: string,
    data: Partial<InsertConsentPreference>,
  ): Promise<ConsentPreference>;

  // Cookie Scans
  getCookieScans(orgProfileId: string): Promise<CookieScan[]>;
  createCookieScan(data: InsertCookieScan): Promise<CookieScan>;

  // Consent Integrations
  getConsentIntegrations(orgProfileId: string): Promise<ConsentIntegration[]>;
  createConsentIntegration(data: InsertConsentIntegration): Promise<ConsentIntegration>;
  updateConsentIntegration(
    id: string,
    data: Partial<InsertConsentIntegration>,
  ): Promise<ConsentIntegration>;

  // Consent Activity Log
  getConsentActivityLog(orgProfileId: string, limit?: number): Promise<ConsentActivityLog[]>;
  createConsentActivityLog(data: InsertConsentActivityLog): Promise<ConsentActivityLog>;

  // Seed Consent Hub Data
  seedConsentHubData(orgProfileId: string): Promise<void>;

  // ===== Third-Party Risk Management =====
  // Third-Party Vendors
  getThirdPartyVendors(orgProfileId?: string): Promise<ThirdPartyVendor[]>;
  getThirdPartyVendor(id: string): Promise<ThirdPartyVendor | undefined>;
  createThirdPartyVendor(data: InsertThirdPartyVendor): Promise<ThirdPartyVendor>;
  updateThirdPartyVendor(
    id: string,
    data: Partial<InsertThirdPartyVendor>,
  ): Promise<ThirdPartyVendor | undefined>;
  deleteThirdPartyVendor(id: string): Promise<void>;

  // Vendor Assessments
  getVendorAssessments(vendorId: string): Promise<VendorAssessment[]>;
  getVendorAssessment(id: string): Promise<VendorAssessment | undefined>;
  createVendorAssessment(data: InsertVendorAssessment): Promise<VendorAssessment>;
  updateVendorAssessment(
    id: string,
    data: Partial<InsertVendorAssessment>,
  ): Promise<VendorAssessment | undefined>;
  deleteVendorAssessment(id: string): Promise<void>;

  // Vendor Questionnaires
  getVendorQuestionnaires(vendorId: string): Promise<VendorQuestionnaire[]>;
  getVendorQuestionnaire(id: string): Promise<VendorQuestionnaire | undefined>;
  createVendorQuestionnaire(data: InsertVendorQuestionnaire): Promise<VendorQuestionnaire>;
  updateVendorQuestionnaire(
    id: string,
    data: Partial<InsertVendorQuestionnaire>,
  ): Promise<VendorQuestionnaire | undefined>;
  deleteVendorQuestionnaire(id: string): Promise<void>;

  // Privacy Portal Config
  getPrivacyPortalConfig(orgProfileId: string): Promise<PrivacyPortalConfig | undefined>;
  getPrivacyPortalConfigByOrgSlug(orgSlug: string): Promise<PrivacyPortalConfig | undefined>;
  createPrivacyPortalConfig(data: InsertPrivacyPortalConfig): Promise<PrivacyPortalConfig>;
  updatePrivacyPortalConfig(
    id: string,
    data: Partial<InsertPrivacyPortalConfig>,
  ): Promise<PrivacyPortalConfig | undefined>;

  // Public DSAR Requests
  getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]>;
  getPublicDsarRequest(id: string): Promise<PublicDsarRequest | undefined>;
  getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined>;
  createPublicDsarRequest(
    data: InsertPublicDsarRequest & { trackingCode: string },
  ): Promise<PublicDsarRequest>;
  updatePublicDsarRequest(
    id: string,
    data: Partial<PublicDsarRequest>,
  ): Promise<PublicDsarRequest | undefined>;

  // ===== Evidence Library =====
  // Evidence Items
  getEvidenceItems(orgProfileId?: string): Promise<EvidenceItem[]>;
  getEvidenceItem(id: string): Promise<EvidenceItem | undefined>;
  createEvidenceItem(data: InsertEvidenceItem): Promise<EvidenceItem>;
  updateEvidenceItem(
    id: string,
    data: Partial<InsertEvidenceItem>,
  ): Promise<EvidenceItem | undefined>;
  deleteEvidenceItem(id: string): Promise<void>;

  // Evidence Control Links
  getEvidenceControlLinks(evidenceId: string): Promise<EvidenceControlLink[]>;
  getEvidenceControlLinksByControl(controlId: string): Promise<EvidenceControlLink[]>;
  getEvidenceWithControlLinks(
    controlId: string,
    orgProfileId?: string,
  ): Promise<Array<EvidenceControlLink & { evidence: EvidenceItem | null }>>;
  createEvidenceControlLink(data: InsertEvidenceControlLink): Promise<EvidenceControlLink>;
  deleteEvidenceControlLink(id: string): Promise<void>;

  // Evidence Requirements
  getEvidenceRequirements(orgProfileId?: string): Promise<EvidenceRequirement[]>;
  getEvidenceRequirement(id: string): Promise<EvidenceRequirement | undefined>;
  createEvidenceRequirement(data: InsertEvidenceRequirement): Promise<EvidenceRequirement>;
  updateEvidenceRequirement(
    id: string,
    data: Partial<InsertEvidenceRequirement>,
  ): Promise<EvidenceRequirement | undefined>;

  // ===== Trust Center Module =====
  getTrustCenterSection(orgProfileId: string): Promise<TrustCenterSection | undefined>;
  upsertTrustCenterSection(data: InsertTrustCenterSection): Promise<TrustCenterSection>;
  getTrustCenterCertifications(orgProfileId: string): Promise<TrustCenterCertification[]>;
  createTrustCenterCertification(
    data: InsertTrustCenterCertification,
  ): Promise<TrustCenterCertification>;
  updateTrustCenterCertification(
    id: string,
    data: Partial<InsertTrustCenterCertification>,
  ): Promise<TrustCenterCertification | undefined>;
  deleteTrustCenterCertification(id: string): Promise<void>;
  getTrustCenterDocuments(orgProfileId: string): Promise<TrustCenterDocument[]>;
  createTrustCenterDocument(data: InsertTrustCenterDocument): Promise<TrustCenterDocument>;
  updateTrustCenterDocument(
    id: string,
    data: Partial<InsertTrustCenterDocument>,
  ): Promise<TrustCenterDocument | undefined>;
  deleteTrustCenterDocument(id: string): Promise<void>;
  getTrustCenterFaqs(orgProfileId: string): Promise<TrustCenterFaq[]>;
  createTrustCenterFaq(data: InsertTrustCenterFaq): Promise<TrustCenterFaq>;
  updateTrustCenterFaq(
    id: string,
    data: Partial<InsertTrustCenterFaq>,
  ): Promise<TrustCenterFaq | undefined>;
  deleteTrustCenterFaq(id: string): Promise<void>;

  // ===== Certification Tracking Module =====
  getCertifications(orgProfileId: string): Promise<Certification[]>;
  getCertification(id: string): Promise<Certification | undefined>;
  createCertification(data: InsertCertification): Promise<Certification>;
  updateCertification(
    id: string,
    data: Partial<InsertCertification>,
  ): Promise<Certification | undefined>;
  deleteCertification(id: string): Promise<void>;
  getCertificationEvidence(certificationId: string): Promise<CertificationEvidence[]>;
  createCertificationEvidence(data: InsertCertificationEvidence): Promise<CertificationEvidence>;
  deleteCertificationEvidence(id: string): Promise<void>;
  getCertificationReminders(certificationId: string): Promise<CertificationReminder[]>;
  createCertificationReminder(data: InsertCertificationReminder): Promise<CertificationReminder>;
  getUpcomingCertificationExpiries(orgProfileId: string, days: number): Promise<Certification[]>;

  // ===== Data Discovery Module =====
  getDataSources(orgProfileId: string): Promise<DataSource[]>;
  getDataSource(id: string): Promise<DataSource | undefined>;
  createDataSource(data: InsertDataSource): Promise<DataSource>;
  updateDataSource(id: string, data: Partial<InsertDataSource>): Promise<DataSource | undefined>;
  deleteDataSource(id: string): Promise<void>;
  getDataDiscoveryScans(orgProfileId: string): Promise<DataDiscoveryScan[]>;
  getDataDiscoveryScan(id: string): Promise<DataDiscoveryScan | undefined>;
  createDataDiscoveryScan(data: InsertDataDiscoveryScan): Promise<DataDiscoveryScan>;
  updateDataDiscoveryScan(
    id: string,
    data: Partial<InsertDataDiscoveryScan>,
  ): Promise<DataDiscoveryScan | undefined>;
  getDataDiscoveryFindings(
    orgProfileId: string,
    filters?: { scanId?: string; severity?: string; status?: string; dataType?: string },
  ): Promise<DataDiscoveryFinding[]>;
  createDataDiscoveryFinding(data: InsertDataDiscoveryFinding): Promise<DataDiscoveryFinding>;
  updateDataDiscoveryFinding(
    id: string,
    data: Partial<InsertDataDiscoveryFinding>,
  ): Promise<DataDiscoveryFinding | undefined>;
  getDataDiscoveryRemediations(findingId: string): Promise<DataDiscoveryRemediation[]>;
  createDataDiscoveryRemediation(
    data: InsertDataDiscoveryRemediation,
  ): Promise<DataDiscoveryRemediation>;
  updateDataDiscoveryRemediation(
    id: string,
    data: Partial<InsertDataDiscoveryRemediation>,
  ): Promise<DataDiscoveryRemediation | undefined>;

  // Blockchain Customer Connections
  getBlockchainConnections(orgId?: string): Promise<BlockchainCustomerConnection[]>;
  getBlockchainConnectionById(id: string): Promise<BlockchainCustomerConnection | undefined>;
  createBlockchainConnection(
    data: InsertBlockchainCustomerConnection,
  ): Promise<BlockchainCustomerConnection>;
  updateBlockchainConnection(
    id: string,
    data: Partial<InsertBlockchainCustomerConnection>,
  ): Promise<BlockchainCustomerConnection | undefined>;
  deleteBlockchainConnection(id: string): Promise<boolean>;

  // Blockchain Connection Events
  getBlockchainConnectionEvents(connectionId: string): Promise<BlockchainConnectionEvent[]>;
  createBlockchainConnectionEvent(
    data: InsertBlockchainConnectionEvent,
  ): Promise<BlockchainConnectionEvent>;

  // Blockchain Connection Audit Log
  getBlockchainConnectionAuditLog(connectionId: string): Promise<BlockchainConnectionAuditLog[]>;
  createBlockchainConnectionAuditEntry(
    data: InsertBlockchainConnectionAuditLog,
  ): Promise<BlockchainConnectionAuditLog>;

  // ===== Privacy by Design Module =====
  getPrivacyDesignProjects(orgProfileId: string): Promise<PrivacyDesignProject[]>;
  getPrivacyDesignProject(id: string): Promise<PrivacyDesignProject | undefined>;
  createPrivacyDesignProject(data: InsertPrivacyDesignProject): Promise<PrivacyDesignProject>;
  updatePrivacyDesignProject(
    id: string,
    data: Partial<InsertPrivacyDesignProject>,
  ): Promise<PrivacyDesignProject | undefined>;
  deletePrivacyDesignProject(id: string): Promise<void>;
  getPrivacyDesignChecklists(orgProfileId: string): Promise<PrivacyDesignChecklist[]>;
  createPrivacyDesignChecklist(data: InsertPrivacyDesignChecklist): Promise<PrivacyDesignChecklist>;
  getPrivacyDesignProjectChecks(projectId: string): Promise<PrivacyDesignProjectCheck[]>;
  updatePrivacyDesignProjectCheck(
    id: string,
    data: Partial<InsertPrivacyDesignProjectCheck>,
  ): Promise<PrivacyDesignProjectCheck | undefined>;
  getPrivacyDesignApprovals(projectId: string): Promise<PrivacyDesignApproval[]>;
  createPrivacyDesignApproval(data: InsertPrivacyDesignApproval): Promise<PrivacyDesignApproval>;

  // ===== Data Redaction Module =====
  getRedactionProfiles(orgProfileId: string): Promise<RedactionProfile[]>;
  getRedactionProfile(id: string): Promise<RedactionProfile | undefined>;
  createRedactionProfile(data: InsertRedactionProfile): Promise<RedactionProfile>;
  updateRedactionProfile(
    id: string,
    data: Partial<InsertRedactionProfile>,
  ): Promise<RedactionProfile | undefined>;
  deleteRedactionProfile(id: string): Promise<void>;
  getRedactionRules(profileId: string): Promise<RedactionRule[]>;
  createRedactionRule(data: InsertRedactionRule): Promise<RedactionRule>;
  updateRedactionRule(
    id: string,
    data: Partial<InsertRedactionRule>,
  ): Promise<RedactionRule | undefined>;
  deleteRedactionRule(id: string): Promise<void>;
  getRedactionLogs(
    orgProfileId: string,
    filters?: { profileId?: string; limit?: number; offset?: number },
  ): Promise<RedactionLog[]>;
  createRedactionLog(data: InsertRedactionLog): Promise<RedactionLog>;

  // ===== Customer Guidance System =====
  // Onboarding Checklists
  getOnboardingChecklists(): Promise<OnboardingChecklist[]>;
  getOnboardingChecklist(id: string): Promise<OnboardingChecklist | undefined>;
  createOnboardingChecklist(data: InsertOnboardingChecklist): Promise<OnboardingChecklist>;

  // Onboarding Progress
  getOnboardingProgress(userId: string, orgProfileId?: string): Promise<OnboardingProgress[]>;
  createOnboardingProgress(data: InsertOnboardingProgress): Promise<OnboardingProgress>;
  updateOnboardingProgress(
    id: string,
    data: Partial<OnboardingProgress>,
  ): Promise<OnboardingProgress | undefined>;

  // Guided Tours
  getGuidedTours(): Promise<GuidedTour[]>;
  getGuidedTour(id: string): Promise<GuidedTour | undefined>;

  // Guided Tour Progress
  getGuidedTourProgress(userId: string): Promise<GuidedTourProgress[]>;
  createGuidedTourProgress(data: InsertGuidedTourProgress): Promise<GuidedTourProgress>;
  updateGuidedTourProgress(
    id: string,
    data: Partial<GuidedTourProgress>,
  ): Promise<GuidedTourProgress | undefined>;

  // Quick Start Templates
  getQuickStartTemplates(): Promise<QuickStartTemplate[]>;
  getQuickStartTemplate(id: string): Promise<QuickStartTemplate | undefined>;
  getQuickStartTemplatesByIndustry(industry: string): Promise<QuickStartTemplate[]>;

  // Help Panels
  getHelpPanel(pageKey: string): Promise<HelpPanel | undefined>;
  createHelpPanel(data: InsertHelpPanel): Promise<HelpPanel>;
  updateHelpPanel(id: string, data: Partial<HelpPanel>): Promise<HelpPanel | undefined>;

  // Knowledge Base
  getKnowledgeBaseArticles(category?: string): Promise<KnowledgeBaseArticle[]>;
  getKnowledgeBaseArticle(id: string): Promise<KnowledgeBaseArticle | undefined>;
  getKnowledgeBaseArticleBySlug(slug: string): Promise<KnowledgeBaseArticle | undefined>;
  searchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]>;

  // Glossary
  getGlossaryTerms(category?: string): Promise<GlossaryTerm[]>;
  getGlossaryTerm(id: string): Promise<GlossaryTerm | undefined>;
  searchGlossaryTerms(query: string): Promise<GlossaryTerm[]>;

  // User Milestones
  getUserMilestones(userId: string, orgProfileId?: string): Promise<UserMilestone[]>;
  createUserMilestone(data: InsertUserMilestone): Promise<UserMilestone>;
  updateUserMilestone(id: string, data: Partial<UserMilestone>): Promise<UserMilestone | undefined>;

  // Smart Recommendations
  getSmartRecommendations(orgProfileId: string): Promise<SmartRecommendation[]>;
  createSmartRecommendation(data: InsertSmartRecommendation): Promise<SmartRecommendation>;
  updateSmartRecommendation(
    id: string,
    orgProfileId: string,
    data: Partial<SmartRecommendation>,
  ): Promise<SmartRecommendation | undefined>;

  // Compliance Health Snapshots
  getComplianceHealthSnapshots(
    orgProfileId: string,
    limit?: number,
  ): Promise<ComplianceHealthSnapshot[]>;
  getLatestComplianceHealthSnapshot(
    orgProfileId: string,
  ): Promise<ComplianceHealthSnapshot | undefined>;
  createComplianceHealthSnapshot(
    data: InsertComplianceHealthSnapshot,
  ): Promise<ComplianceHealthSnapshot>;

  // ===== Support Ticket / Helpdesk System =====
  // Support Tickets
  getSupportTickets(filters?: {
    orgProfileId?: string;
    status?: string;
    priority?: string;
    assignedToUserId?: string;
    resellerPartnerId?: string;
  }): Promise<SupportTicket[]>;
  getSupportTicket(id: string): Promise<SupportTicket | undefined>;
  getSupportTicketByNumber(ticketNumber: string): Promise<SupportTicket | undefined>;
  createSupportTicket(
    ticket: InsertSupportTicket & { ticketNumber: string },
  ): Promise<SupportTicket>;
  updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket | undefined>;

  // Ticket Comments
  getTicketComments(ticketId: string, includeInternal?: boolean): Promise<TicketComment[]>;
  createTicketComment(comment: InsertTicketComment): Promise<TicketComment>;

  // SLA Policies
  getSlaPolicies(): Promise<SlaPolicy[]>;
  getSlaPolicy(priority: string, subscriptionTier?: string): Promise<SlaPolicy | undefined>;
  createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy>;

  // Canned Responses
  getCannedResponses(category?: string): Promise<CannedResponse[]>;
  getCannedResponse(id: string): Promise<CannedResponse | undefined>;
  createCannedResponse(response: InsertCannedResponse): Promise<CannedResponse>;
  updateCannedResponse(
    id: string,
    data: Partial<CannedResponse>,
  ): Promise<CannedResponse | undefined>;

  // Ticket Status History
  createTicketStatusHistory(data: InsertTicketStatusHistory): Promise<TicketStatusHistory>;
  getTicketStatusHistory(ticketId: string): Promise<TicketStatusHistory[]>;
  getTicketStatusHistoryWithUsers(
    ticketId: string,
  ): Promise<
    Array<
      TicketStatusHistory & {
        changedByUser: {
          id: string;
          firstName: string | null;
          lastName: string | null;
          email: string;
        } | null;
      }
    >
  >;

  // Ticket Statistics (for dashboards)
  getTicketStats(filters?: { orgProfileId?: string; resellerPartnerId?: string }): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    slaBreached: number;
    avgResolutionTimeHours: number;
  }>;

  // Client Invitations
  createClientInvitation(invitation: InsertClientInvitation): Promise<ClientInvitation>;
  getClientInvitation(id: string): Promise<ClientInvitation | undefined>;
  getClientInvitationByToken(token: string): Promise<ClientInvitation | undefined>;
  getClientInvitations(filters?: {
    orgProfileId?: string;
    status?: string;
  }): Promise<ClientInvitation[]>;
  updateClientInvitation(
    id: string,
    data: Partial<ClientInvitation>,
  ): Promise<ClientInvitation | undefined>;
  acceptClientInvitation(token: string, userId: string): Promise<ClientInvitation | undefined>;
  revokeClientInvitation(
    id: string,
    revokedByUserId: string,
    reason?: string,
  ): Promise<ClientInvitation | undefined>;
  expireStaleInvitations(): Promise<number>;

  // ===== Platform Staff (Halogate Admin Portal IAM) =====
  getPlatformStaff(): Promise<PlatformStaff[]>;
  getPlatformStaffMember(id: string): Promise<PlatformStaff | undefined>;
  getPlatformStaffByEmail(email: string): Promise<PlatformStaff | undefined>;
  createPlatformStaff(staff: InsertPlatformStaff): Promise<PlatformStaff>;
  updatePlatformStaff(id: string, data: Partial<PlatformStaff>): Promise<PlatformStaff | undefined>;
  deactivatePlatformStaff(id: string): Promise<PlatformStaff | undefined>;

  // Airdrop Compliance
  getAirdropCompliance(): Promise<AirdropCompliance[]>;
  getAirdropComplianceStats(): Promise<{
    total_airdrops: number;
    completed: number;
    in_progress: number;
    total_distributed: number;
  }>;

  // ===== Blockchain Compliance Readiness =====
  // Readiness Paths
  getReadinessPaths(): Promise<ReadinessPath[]>;
  getReadinessPath(id: number): Promise<ReadinessPath | undefined>;
  createReadinessPath(path: InsertReadinessPath): Promise<ReadinessPath>;
  updateReadinessPath(
    id: number,
    data: Partial<InsertReadinessPath>,
  ): Promise<ReadinessPath | undefined>;

  // Compliance Processes
  getComplianceProcesses(): Promise<ComplianceProcess[]>;
  getComplianceProcess(id: number): Promise<ComplianceProcess | undefined>;
  createComplianceProcess(process: InsertComplianceProcess): Promise<ComplianceProcess>;
  updateComplianceProcess(
    id: number,
    data: Partial<InsertComplianceProcess>,
  ): Promise<ComplianceProcess | undefined>;

  // Audit Readiness Scores
  getAuditReadinessScores(orgId: number): Promise<(AuditReadinessScore & { isStale: boolean })[]>;
  getAuditReadinessScore(
    orgId: number,
    frameworkId: number,
  ): Promise<(AuditReadinessScore & { isStale: boolean }) | undefined>;
  createAuditReadinessScore(score: InsertAuditReadinessScore): Promise<AuditReadinessScore>;
  updateAuditReadinessScore(
    orgId: number,
    frameworkId: number,
    data: Partial<InsertAuditReadinessScore>,
  ): Promise<AuditReadinessScore | undefined>;

  // Compliance Gap Records
  getComplianceGaps(orgId: number): Promise<ComplianceGapRecord[]>;
  getComplianceGap(id: number): Promise<ComplianceGapRecord | undefined>;
  createComplianceGap(gap: InsertComplianceGapRecord): Promise<ComplianceGapRecord>;
  updateComplianceGap(
    id: number,
    data: Partial<InsertComplianceGapRecord>,
  ): Promise<ComplianceGapRecord | undefined>;

  // Smart Path Feedback Loop
  updateSmartPathItemFeedback(
    itemId: number,
    feedback: {
      feedbackStatus: "pending" | "effective" | "ineffective" | "skipped" | "not_applicable";
      feedbackNotes?: string;
      actualEffortHours?: number;
      completedAt?: Date;
    },
  ): Promise<SmartPathItem | undefined>;
  getSmartPathEffectivenessStats(planId: number): Promise<{
    totalItems: number;
    completedItems: number;
    effectiveCount: number;
    ineffectiveCount: number;
    skippedCount: number;
    notApplicableCount: number;
    pendingCount: number;
    successRate: number;
    avgEstimatedHours: number;
    avgActualHours: number;
    effortVariancePercent: number;
    itemsByStatus: { status: string; count: number }[];
  }>;

  // ===== Partner Escalation Performance Metrics =====
  getPartnerEscalations(partnerId?: string): Promise<ResellerEscalation[]>;
  getPartnerEscalation(id: string): Promise<ResellerEscalation | undefined>;
  createPartnerEscalation(data: InsertResellerEscalation): Promise<ResellerEscalation>;
  updatePartnerEscalation(
    id: string,
    data: Partial<ResellerEscalation>,
  ): Promise<ResellerEscalation | undefined>;
  resolvePartnerEscalation(
    id: string,
    resolvedBy: string,
    resolutionNotes: string,
  ): Promise<ResellerEscalation | undefined>;
  getPartnerEscalationMetrics(partnerId?: string): Promise<{
    avgResolutionTimeByIssueType: { issueType: string; avgMinutes: number; count: number }[];
    escalationVolumeTrends: { date: string; count: number; issueType: string }[];
    topRecurringIssues: { subject: string; count: number; issueType: string }[];
    handlerPerformance: {
      handler: string;
      escalationsHandled: number;
      avgResolutionMinutes: number;
    }[];
    slaCompliance: { total: number; withinSla: number; breached: number; complianceRate: number };
    summary: {
      totalEscalations: number;
      openEscalations: number;
      resolvedThisMonth: number;
      avgResolutionMinutes: number;
    };
  }>;

  // ===== Policy Workspace =====
  // Policy Templates
  getPolicyTemplates(): Promise<PolicyTemplate[]>;
  getPolicyTemplate(id: string): Promise<PolicyTemplate | undefined>;
  createPolicyTemplate(data: InsertPolicyTemplate): Promise<PolicyTemplate>;
  updatePolicyTemplate(
    id: string,
    data: Partial<InsertPolicyTemplate>,
  ): Promise<PolicyTemplate | undefined>;
  deletePolicyTemplate(id: string): Promise<boolean>;

  // Policy Drafts
  getPolicyDrafts(orgProfileId: string): Promise<PolicyDraft[]>;
  getPolicyDraft(id: string, orgProfileId: string): Promise<PolicyDraft | undefined>;
  createPolicyDraft(data: InsertPolicyDraft): Promise<PolicyDraft>;
  updatePolicyDraft(
    id: string,
    orgProfileId: string,
    data: Partial<InsertPolicyDraft>,
  ): Promise<PolicyDraft | undefined>;
  deletePolicyDraft(id: string, orgProfileId: string): Promise<boolean>;

  // Policy Version History
  getPolicyVersionHistory(policyId?: string): Promise<PolicyVersionHistory[]>;
  createPolicyVersionHistory(data: InsertPolicyVersionHistory): Promise<PolicyVersionHistory>;

  // Policy with returning
  createPolicyReturning(data: InsertPolicy): Promise<Policy>;

  // ===== Reseller Domain - Client Management =====
  // Reseller Managed Clients
  getResellerManagedClients(resellerId: string): Promise<ResellerManagedClient[]>;
  getResellerManagedClient(id: string): Promise<ResellerManagedClient | undefined>;
  createResellerManagedClient(data: InsertResellerManagedClient): Promise<ResellerManagedClient>;
  updateResellerManagedClient(
    id: string,
    data: Partial<ResellerManagedClient>,
  ): Promise<ResellerManagedClient | undefined>;
  deleteResellerManagedClient(id: string): Promise<boolean>;

  // Reseller Onboarding Progress
  getResellerOnboardingProgress(clientId: string): Promise<ResellerOnboardingProgress[]>;
  getResellerOnboardingProgressItem(id: string): Promise<ResellerOnboardingProgress | undefined>;
  createResellerOnboardingProgress(
    data: InsertResellerOnboardingProgress,
  ): Promise<ResellerOnboardingProgress>;
  updateResellerOnboardingProgress(
    id: string,
    data: Partial<ResellerOnboardingProgress>,
  ): Promise<ResellerOnboardingProgress | undefined>;
  upsertResellerOnboardingProgress(
    clientId: string,
    resellerId: string,
    data: {
      phaseId: string;
      stepId: string;
      stepTitle: string;
      isCompleted: boolean;
      notes?: string;
    },
  ): Promise<ResellerOnboardingProgress>;
  deleteResellerOnboardingProgress(id: string): Promise<boolean>;

  // Reseller Governance Configs
  getResellerGovernanceConfigs(clientId: string): Promise<ResellerGovernanceConfig[]>;
  getResellerGovernanceConfig(id: string): Promise<ResellerGovernanceConfig | undefined>;
  getActiveResellerGovernanceConfig(
    clientId: string,
  ): Promise<ResellerGovernanceConfig | undefined>;
  createResellerGovernanceConfig(
    data: InsertResellerGovernanceConfig,
  ): Promise<ResellerGovernanceConfig>;
  updateResellerGovernanceConfig(
    id: string,
    data: Partial<ResellerGovernanceConfig>,
  ): Promise<ResellerGovernanceConfig | undefined>;

  // Reseller Client Health Snapshots
  getResellerClientHealthSnapshots(clientId: string): Promise<ResellerClientHealthSnapshot[]>;
  getResellerClientHealthSnapshot(id: string): Promise<ResellerClientHealthSnapshot | undefined>;
  getLatestResellerClientHealthSnapshot(
    clientId: string,
  ): Promise<ResellerClientHealthSnapshot | undefined>;
  createResellerClientHealthSnapshot(
    data: InsertResellerClientHealthSnapshot,
  ): Promise<ResellerClientHealthSnapshot>;

  // Reseller Auditor Access
  getResellerAuditorAccessList(clientId: string): Promise<ResellerAuditorAccess[]>;
  getResellerAuditorAccess(id: string): Promise<ResellerAuditorAccess | undefined>;
  createResellerAuditorAccess(data: InsertResellerAuditorAccess): Promise<ResellerAuditorAccess>;
  updateResellerAuditorAccess(
    id: string,
    data: Partial<ResellerAuditorAccess>,
  ): Promise<ResellerAuditorAccess | undefined>;
  revokeResellerAuditorAccess(
    id: string,
    revokedBy: string,
  ): Promise<ResellerAuditorAccess | undefined>;

  // Reseller Auditor Activity
  getResellerAuditorActivity(clientId: string): Promise<ResellerAuditorActivity[]>;
  getResellerAuditorActivityByAccess(accessId: string): Promise<ResellerAuditorActivity[]>;
  createResellerAuditorActivity(
    data: InsertResellerAuditorActivity,
  ): Promise<ResellerAuditorActivity>;

  // ===== Executive Liability (MiCA Article 91) =====
  getExecutiveProfiles(organizationId: string): Promise<ExecutiveProfile[]>;
  getExecutiveProfile(id: string): Promise<ExecutiveProfile | undefined>;
  createExecutiveProfile(data: InsertExecutiveProfile): Promise<ExecutiveProfile>;
  updateExecutiveProfile(
    id: string,
    data: Partial<ExecutiveProfile>,
  ): Promise<ExecutiveProfile | undefined>;
  getExecutiveObligations(executiveId: string): Promise<ExecutiveObligation[]>;
  createExecutiveObligation(data: InsertExecutiveObligation): Promise<ExecutiveObligation>;
  updateExecutiveObligation(
    id: string,
    data: Partial<ExecutiveObligation>,
  ): Promise<ExecutiveObligation | undefined>;
  getLiabilityIncidents(executiveId: string): Promise<LiabilityIncident[]>;
  createLiabilityIncident(data: InsertLiabilityIncident): Promise<LiabilityIncident>;
  updateLiabilityIncident(
    id: string,
    data: Partial<LiabilityIncident>,
  ): Promise<LiabilityIncident | undefined>;
  getComplianceAttestations(executiveId: string): Promise<ComplianceAttestation[]>;
  createComplianceAttestation(data: InsertComplianceAttestation): Promise<ComplianceAttestation>;

  // ===== Travel Rule Interoperability =====
  getTravelRuleVaspConnections(orgId?: number): Promise<TravelRuleVaspConnection[]>;
  getTravelRuleVaspConnection(id: number): Promise<TravelRuleVaspConnection | undefined>;
  createTravelRuleVaspConnection(
    data: InsertTravelRuleVaspConnection,
  ): Promise<TravelRuleVaspConnection>;
  updateTravelRuleVaspConnection(
    id: number,
    data: Partial<TravelRuleVaspConnection>,
  ): Promise<TravelRuleVaspConnection | undefined>;
  searchTravelRuleVaspConnections(query: string): Promise<TravelRuleVaspConnection[]>;

  getTravelRuleProtocolStats(orgId?: number): Promise<TravelRuleProtocolStats[]>;
  getTravelRuleProtocolStatsByProtocol(
    protocol: string,
    orgId?: number,
  ): Promise<TravelRuleProtocolStats | undefined>;
  createTravelRuleProtocolStats(
    data: InsertTravelRuleProtocolStats,
  ): Promise<TravelRuleProtocolStats>;
  updateTravelRuleProtocolStats(
    id: number,
    data: Partial<TravelRuleProtocolStats>,
  ): Promise<TravelRuleProtocolStats | undefined>;
  upsertTravelRuleProtocolStats(
    protocol: string,
    orgId: number,
    data: Partial<InsertTravelRuleProtocolStats>,
  ): Promise<TravelRuleProtocolStats>;

  // ===== Blockchain Compliance Content Generation System =====
  // Blockchain Compliance Content
  getBlockchainComplianceContent(id: number): Promise<BlockchainComplianceContent | undefined>;
  getAllBlockchainComplianceContent(
    organizationId?: number,
  ): Promise<BlockchainComplianceContent[]>;
  getContentByFeature(
    featureArea: string,
    contentType?: string,
  ): Promise<BlockchainComplianceContent[]>;
  getContentByType(contentType: string): Promise<BlockchainComplianceContent[]>;
  getContentCountsByFeatureArea(): Promise<Array<{ featureArea: string; contentCount: number }>>;
  getContentSummaryByFeatureArea(): Promise<
    Array<{
      featureArea: string;
      contentCount: number;
      workbookCount: number;
      policyCount: number;
      assessmentCount: number;
      checklistCount: number;
      workflowCount: number;
    }>
  >;
  createBlockchainComplianceContent(
    data: InsertBlockchainComplianceContent,
  ): Promise<BlockchainComplianceContent>;
  updateBlockchainComplianceContent(
    id: number,
    data: Partial<BlockchainComplianceContent>,
  ): Promise<BlockchainComplianceContent | undefined>;
  deleteBlockchainComplianceContent(id: number): Promise<boolean>;

  // Compliance Workbook Progress
  getComplianceWorkbookProgress(id: number): Promise<ComplianceWorkbookProgress | undefined>;
  getAllComplianceWorkbookProgress(organizationId?: number): Promise<ComplianceWorkbookProgress[]>;
  getUserProgress(
    userId: number,
    contentId: number,
  ): Promise<ComplianceWorkbookProgress | undefined>;
  getUserAllProgress(userId: number): Promise<ComplianceWorkbookProgress[]>;
  createComplianceWorkbookProgress(
    data: InsertComplianceWorkbookProgress,
  ): Promise<ComplianceWorkbookProgress>;
  updateComplianceWorkbookProgress(
    id: number,
    data: Partial<ComplianceWorkbookProgress>,
  ): Promise<ComplianceWorkbookProgress | undefined>;
  deleteComplianceWorkbookProgress(id: number): Promise<boolean>;

  // Compliance Checklist Items
  getComplianceChecklistItem(id: number): Promise<ComplianceChecklistItem | undefined>;
  getChecklistItems(contentId: number): Promise<ComplianceChecklistItem[]>;
  createComplianceChecklistItem(
    data: InsertComplianceChecklistItem,
  ): Promise<ComplianceChecklistItem>;
  createBulkComplianceChecklistItems(
    data: InsertComplianceChecklistItem[],
  ): Promise<ComplianceChecklistItem[]>;
  updateComplianceChecklistItem(
    id: number,
    data: Partial<ComplianceChecklistItem>,
  ): Promise<ComplianceChecklistItem | undefined>;
  deleteComplianceChecklistItem(id: number): Promise<boolean>;
  deleteChecklistItemsByContent(contentId: number): Promise<boolean>;

  // ===== BYOK (Bring Your Own Key) System =====
  getByokClientKey(id: number): Promise<ByokClientKey | undefined>;
  getByokClientKeyByArn(keyArn: string): Promise<ByokClientKey | undefined>;
  getByokClientKeysByOrganization(organizationId: number): Promise<ByokClientKey[]>;
  getActiveByokKey(organizationId: number): Promise<ByokClientKey | undefined>;
  createByokClientKey(data: InsertByokClientKey): Promise<ByokClientKey>;
  updateByokClientKey(id: number, data: Partial<ByokClientKey>): Promise<ByokClientKey>;

  // BYOK Handshake Events
  getByokHandshakeEvents(keyId: number): Promise<ByokHandshakeEvent[]>;
  createByokHandshakeEvent(data: InsertByokHandshakeEvent): Promise<ByokHandshakeEvent>;

  // ===== Sovereign Reporting System =====
  getSovereignReport(id: number): Promise<SovereignReport | undefined>;
  getSovereignReportsByOrganization(organizationId: number): Promise<SovereignReport[]>;
  getSovereignReportsByType(reportType: string): Promise<SovereignReport[]>;
  createSovereignReport(data: InsertSovereignReport): Promise<SovereignReport>;
  updateSovereignReport(id: number, data: Partial<SovereignReport>): Promise<SovereignReport>;

  // Report Signatures
  getReportSignature(id: number): Promise<ReportSignature | undefined>;
  getReportSignaturesByReport(reportId: number): Promise<ReportSignature[]>;
  createReportSignature(data: InsertReportSignature): Promise<ReportSignature>;

  // Sovereign Report Audit Log
  getSovereignReportAuditLog(reportId: number): Promise<SovereignReportAuditLog[]>;
  createSovereignReportAuditLog(
    data: InsertSovereignReportAuditLog,
  ): Promise<SovereignReportAuditLog>;

  // ===== ESMA Taxonomy System =====
  getEsmaTaxonomyMappings(organizationId?: number): Promise<EsmaTaxonomyMapping[]>;
  getEsmaTaxonomyMapping(id: number): Promise<EsmaTaxonomyMapping | undefined>;
  createEsmaTaxonomyMapping(data: InsertEsmaTaxonomyMapping): Promise<EsmaTaxonomyMapping>;
  updateEsmaTaxonomyMapping(
    id: number,
    data: Partial<EsmaTaxonomyMapping>,
  ): Promise<EsmaTaxonomyMapping>;

  // Calculation Linkbase Rules
  getCalculationLinkbaseRules(reportType?: string): Promise<CalculationLinkbaseRule[]>;
  getCalculationLinkbaseRule(id: number): Promise<CalculationLinkbaseRule | undefined>;
  createCalculationLinkbaseRule(
    data: InsertCalculationLinkbaseRule,
  ): Promise<CalculationLinkbaseRule>;

  // ===== MiCA/DORA Incident Management =====
  // MiCA/DORA Incidents
  getMicaDoraIncidents(filters?: {
    orgProfileId?: string;
    phase?: string;
    classification?: string;
    priority?: string;
  }): Promise<MicaDoraIncident[]>;
  getMicaDoraIncident(id: string): Promise<MicaDoraIncident | undefined>;
  createMicaDoraIncident(data: InsertMicaDoraIncident): Promise<MicaDoraIncident>;
  updateMicaDoraIncident(
    id: string,
    data: Partial<MicaDoraIncident>,
  ): Promise<MicaDoraIncident | undefined>;
  deleteMicaDoraIncident(id: string): Promise<void>;

  // NCA Notifications
  getNcaNotifications(filters?: {
    orgProfileId?: string;
    incidentId?: string;
    status?: string;
  }): Promise<NcaNotification[]>;
  getNcaNotification(id: string): Promise<NcaNotification | undefined>;
  createNcaNotification(data: InsertNcaNotification): Promise<NcaNotification>;
  updateNcaNotification(
    id: string,
    data: Partial<NcaNotification>,
  ): Promise<NcaNotification | undefined>;

  // Incident Evidence
  getIncidentEvidence(incidentId: string): Promise<IncidentEvidence[]>;
  getIncidentEvidenceItem(id: string): Promise<IncidentEvidence | undefined>;
  createIncidentEvidence(data: InsertIncidentEvidence): Promise<IncidentEvidence>;
  updateIncidentEvidence(
    id: string,
    data: Partial<IncidentEvidence>,
  ): Promise<IncidentEvidence | undefined>;

  // Incident Timeline
  getIncidentTimeline(incidentId: string): Promise<IncidentTimeline[]>;
  createIncidentTimelineEntry(data: InsertIncidentTimeline): Promise<IncidentTimeline>;

  // MiCA/DORA Dashboard Stats
  getMicaDoraDashboardStats(orgProfileId?: string): Promise<{
    totalIncidents: number;
    byClassification: { classification: string; count: number }[];
    pendingNcaNotifications: number;
    slaBreaches: number;
    incidentsByPhase: { phase: string; count: number }[];
  }>;

  getDiagrams(orgProfileId: string, type?: string): Promise<Diagram[]>;
  getDiagram(id: string, orgProfileId: string): Promise<Diagram | undefined>;
  createDiagram(diagram: InsertDiagram): Promise<Diagram>;
  updateDiagram(
    id: string,
    orgProfileId: string,
    updates: Partial<InsertDiagram>,
  ): Promise<Diagram>;
  deleteDiagram(id: string, orgProfileId: string): Promise<void>;
  getDiagramNodes(diagramId: string): Promise<DiagramNode[]>;
  getDiagramEdges(diagramId: string): Promise<DiagramEdge[]>;
  saveDiagramGraph(
    diagramId: string,
    orgProfileId: string,
    nodes: InsertDiagramNode[],
    edges: InsertDiagramEdge[],
  ): Promise<{ nodes: DiagramNode[]; edges: DiagramEdge[] }>;

  // ===== Auditor Workspace =====
  getEvidencePackages(orgProfileId: string): Promise<EvidencePackage[]>;
  getEvidencePackage(id: string, orgProfileId: string): Promise<EvidencePackage | undefined>;
  createEvidencePackage(data: InsertEvidencePackage): Promise<EvidencePackage>;
  updateEvidencePackage(
    id: string,
    orgProfileId: string,
    data: Partial<EvidencePackage>,
  ): Promise<EvidencePackage | undefined>;
  deleteEvidencePackage(id: string, orgProfileId: string): Promise<void>;

  getAuditExportRequests(orgProfileId: string): Promise<AuditExportRequest[]>;
  getAuditExportRequest(id: string): Promise<AuditExportRequest | undefined>;
  createAuditExportRequest(data: InsertAuditExportRequest): Promise<AuditExportRequest>;
  updateAuditExportRequest(
    id: string,
    data: Partial<AuditExportRequest>,
  ): Promise<AuditExportRequest | undefined>;

  getAuditControlMappings(framework?: string): Promise<AuditControlMapping[]>;
  getAuditControlMapping(id: string): Promise<AuditControlMapping | undefined>;
  createAuditControlMapping(data: InsertAuditControlMapping): Promise<AuditControlMapping>;
  seedAuditControlMappings(mappings: InsertAuditControlMapping[]): Promise<AuditControlMapping[]>;

  // ===== Jurisdictional Assessments =====
  getEuFriaAssessments(orgProfileId?: string): Promise<EuFriaAssessment[]>;
  getEuFriaAssessment(id: string, orgProfileId?: string): Promise<EuFriaAssessment | undefined>;
  createEuFriaAssessment(data: InsertEuFriaAssessment): Promise<EuFriaAssessment>;
  updateEuFriaAssessment(
    id: string,
    data: Partial<EuFriaAssessment>,
    orgProfileId?: string,
  ): Promise<EuFriaAssessment | undefined>;

  getTexasTraigaReports(orgProfileId?: string): Promise<TexasTraigaReport[]>;
  getTexasTraigaReport(id: string, orgProfileId?: string): Promise<TexasTraigaReport | undefined>;
  createTexasTraigaReport(data: InsertTexasTraigaReport): Promise<TexasTraigaReport>;
  updateTexasTraigaReport(
    id: string,
    data: Partial<TexasTraigaReport>,
    orgProfileId?: string,
  ): Promise<TexasTraigaReport | undefined>;

  getTexasTcdpaAssessments(orgProfileId?: string): Promise<TexasTcdpaAssessment[]>;
  getTexasTcdpaAssessment(
    id: string,
    orgProfileId?: string,
  ): Promise<TexasTcdpaAssessment | undefined>;
  createTexasTcdpaAssessment(data: InsertTexasTcdpaAssessment): Promise<TexasTcdpaAssessment>;
  updateTexasTcdpaAssessment(
    id: string,
    data: Partial<TexasTcdpaAssessment>,
    orgProfileId?: string,
  ): Promise<TexasTcdpaAssessment | undefined>;

  getNdpaComplianceAuditReturns(orgProfileId?: string): Promise<NdpaComplianceAuditReturn[]>;
  getNdpaComplianceAuditReturn(
    id: string,
    orgProfileId?: string,
  ): Promise<NdpaComplianceAuditReturn | undefined>;
  createNdpaComplianceAuditReturn(
    data: InsertNdpaComplianceAuditReturn,
  ): Promise<NdpaComplianceAuditReturn>;
  updateNdpaComplianceAuditReturn(
    id: string,
    data: Partial<NdpaComplianceAuditReturn>,
    orgProfileId?: string,
  ): Promise<NdpaComplianceAuditReturn | undefined>;

  getNdpaDtiaAssessments(orgProfileId?: string): Promise<NdpaDtiaAssessment[]>;
  getNdpaDtiaAssessment(id: string, orgProfileId?: string): Promise<NdpaDtiaAssessment | undefined>;
  createNdpaDtiaAssessment(data: InsertNdpaDtiaAssessment): Promise<NdpaDtiaAssessment>;
  updateNdpaDtiaAssessment(
    id: string,
    data: Partial<NdpaDtiaAssessment>,
    orgProfileId?: string,
  ): Promise<NdpaDtiaAssessment | undefined>;

  getSaudiPdplAssessments(orgProfileId?: string): Promise<SaudiPdplAssessment[]>;
  getSaudiPdplAssessment(
    id: string,
    orgProfileId?: string,
  ): Promise<SaudiPdplAssessment | undefined>;
  createSaudiPdplAssessment(data: InsertSaudiPdplAssessment): Promise<SaudiPdplAssessment>;
  updateSaudiPdplAssessment(
    id: string,
    data: Partial<SaudiPdplAssessment>,
    orgProfileId?: string,
  ): Promise<SaudiPdplAssessment | undefined>;

  getChinaCacAssessments(orgProfileId?: string): Promise<ChinaCacAssessment[]>;
  getChinaCacAssessment(id: string, orgProfileId?: string): Promise<ChinaCacAssessment | undefined>;
  createChinaCacAssessment(data: InsertChinaCacAssessment): Promise<ChinaCacAssessment>;
  updateChinaCacAssessment(
    id: string,
    data: Partial<ChinaCacAssessment>,
    orgProfileId?: string,
  ): Promise<ChinaCacAssessment | undefined>;

  getIndiaDpdpaAssessments(orgProfileId?: string): Promise<IndiaDpdpaAssessment[]>;
  getIndiaDpdpaAssessment(
    id: string,
    orgProfileId?: string,
  ): Promise<IndiaDpdpaAssessment | undefined>;
  createIndiaDpdpaAssessment(data: InsertIndiaDpdpaAssessment): Promise<IndiaDpdpaAssessment>;
  updateIndiaDpdpaAssessment(
    id: string,
    data: Partial<IndiaDpdpaAssessment>,
    orgProfileId?: string,
  ): Promise<IndiaDpdpaAssessment | undefined>;

  // ===== Export Attestations =====
  getExportAttestations(
    orgProfileId: string,
    assessmentType: string,
    assessmentId: string,
  ): Promise<ExportAttestation[]>;
  createExportAttestation(data: InsertExportAttestation): Promise<ExportAttestation>;
}

// Domain storage imports
import {
  getUser,
  getUserByEmail,
  upsertUser,
  getAllUsers,
  getUsersByOrgProfile,
  getUserPreferences,
  upsertUserPreferences,
  updateUser,
  getUserSessions,
  getUserSession,
  createUserSession,
  updateUserSession,
  terminateSession,
  terminateAllOtherSessions,
  getActiveSessionsCount,
} from "./storage/userStorage";
import {
  getDsarRequests,
  getDsarRequest,
  createDsarRequest,
  updateDsarRequest,
  getDsarResponseTemplates,
  getDsarResponseTemplate,
  getDsarResponseTemplatesByType,
  getDefaultDsarResponseTemplate,
  createDsarResponseTemplate,
  updateDsarResponseTemplate,
  deleteDsarResponseTemplate,
  getDataInventory,
  getDataInventoryItem,
  createDataInventoryItem,
  updateDataInventoryItem,
  deleteDataInventoryItem,
  getEncryptionKeys,
  getEncryptionKey,
  createEncryptionKey,
  deleteEncryptionKey,
  getBiometricConsents,
  getBiometricConsentByEmail,
  createBiometricConsent,
  updateBiometricConsent,
  getCookieConsents,
  getCookieConsentBySession,
  createCookieConsent,
  updateCookieConsent,
  getPrivacyControls,
  getPrivacyControl,
  getPrivacyControlByControlId,
  createPrivacyControl,
  updatePrivacyControl,
  getControlEvidence,
  createControlEvidence,
  updateControlEvidence,
  deleteControlEvidence,
  getControlAssessments,
  createControlAssessment,
  getPrivacyLinterScans,
  createPrivacyLinterScan,
  getDataLabels,
  getDataLabel,
  createDataLabel,
  updateDataLabel,
  getPermissionAudits,
  getPermissionAuditViolations,
  createPermissionAudit,
  updatePermissionAudit,
  getPrivacyArchitectureComponents,
  getPrivacyArchitectureComponent,
  createPrivacyArchitectureComponent,
  updatePrivacyArchitectureComponent,
  getRegulatoryDocuments,
  getRegulatoryDocument,
  createRegulatoryDocument,
  updateRegulatoryDocument,
  getPiiLeakScans,
  getUnresolvedPiiLeaks,
  createPiiLeakScan,
  updatePiiLeakScan,
  getImplementationMilestones,
  getImplementationMilestone,
  createImplementationMilestone,
  updateImplementationMilestone,
  getPrivacyImpactAssessments,
  getPrivacyImpactAssessment,
  createPrivacyImpactAssessment,
  updatePrivacyImpactAssessment,
  getDataProtectionImpactAssessments,
  getDataProtectionImpactAssessment,
  createDataProtectionImpactAssessment,
  updateDataProtectionImpactAssessment,
  getCookieCategories,
  createCookieCategory,
  updateCookieCategory,
  deleteCookieCategory,
  getDpas,
  getDpasByVendor,
  createDpa,
  updateDpa,
  getRopaRecords,
  getRopaRecord,
  createRopaRecord,
  updateRopaRecord,
  getTias,
  getTia,
  createTia,
  updateTia,
  getPrivacyRisks,
  getPrivacyRisk,
  createPrivacyRisk,
  updatePrivacyRisk,
  getDataFlowConnections,
  getDataFlowConnection,
  createDataFlowConnection,
  updateDataFlowConnection,
  deleteDataFlowConnection,
  getPrivacyPortalConfig,
  getPrivacyPortalConfigByOrgSlug,
  createPrivacyPortalConfig,
  updatePrivacyPortalConfig,
  getPublicDsarRequests,
  getPublicDsarRequest,
  getPublicDsarRequestByTrackingCode,
  createPublicDsarRequest,
  updatePublicDsarRequest,
  getDataSources,
  getDataSource,
  createDataSource,
  updateDataSource,
  deleteDataSource,
  getDataDiscoveryScans,
  getDataDiscoveryScan,
  createDataDiscoveryScan,
  updateDataDiscoveryScan,
  getDataDiscoveryFindings,
  createDataDiscoveryFinding,
  updateDataDiscoveryFinding,
  getDataDiscoveryRemediations,
  createDataDiscoveryRemediation,
  updateDataDiscoveryRemediation,
  getPrivacyDesignProjects,
  getPrivacyDesignProject,
  createPrivacyDesignProject,
  updatePrivacyDesignProject,
  deletePrivacyDesignProject,
  getPrivacyDesignChecklists,
  createPrivacyDesignChecklist,
  getPrivacyDesignProjectChecks,
  updatePrivacyDesignProjectCheck,
  getPrivacyDesignApprovals,
  createPrivacyDesignApproval,
  getRedactionProfiles,
  getRedactionProfile,
  createRedactionProfile,
  updateRedactionProfile,
  deleteRedactionProfile,
  getRedactionRules,
  createRedactionRule,
  updateRedactionRule,
  deleteRedactionRule,
  getRedactionLogs,
  createRedactionLog,
} from "./storage/privacyStorage";
import {
  getTrainingModules,
  getTrainingModule,
  createTrainingModule,
  getTrainingProgress,
  getTrainingProgressByUserModule,
  createTrainingProgress,
  updateTrainingProgress,
  updateTrainingProgressByUser,
  getAllTrainingProgress,
  getTrainingAssignments,
  getTrainingAssignment,
  createTrainingAssignment,
  updateTrainingAssignment,
  deleteTrainingAssignment,
  getAssignmentsForUser,
  createBulkTrainingProgress,
  getTrainingQuestions,
  createTrainingQuestion,
  createBulkTrainingQuestions,
  getQuizAttempts,
  getLatestQuizAttempt,
  createQuizAttempt,
  getPhishingSimulations,
  getPhishingSimulation,
  createPhishingSimulation,
  updatePhishingSimulation,
  deletePhishingSimulation,
} from "./storage/trainingStorage";
import {
  getPolicies,
  getPolicy,
  createPolicy,
  updatePolicy,
  getRoadmapTasks,
  createRoadmapTask,
  updateRoadmapTask,
  seedPolicies,
  getPolicyTemplates,
  getPolicyTemplate,
  createPolicyTemplate,
  updatePolicyTemplate,
  deletePolicyTemplate,
  getPolicyDrafts,
  getPolicyDraft,
  createPolicyDraft,
  updatePolicyDraft,
  deletePolicyDraft,
  getPolicyVersionHistory,
  createPolicyVersionHistory,
  createPolicyReturning,
  getAiGovernancePolicies,
  getAiGovernancePolicy,
  createAiGovernancePolicy,
  updateAiGovernancePolicy,
  deleteAiGovernancePolicy,
} from "./storage/policyStorage";
import {
  getOrgProfiles,
  getOrgProfile,
  getOrgProfileBySlug,
  getOrgProfileByUser,
  createOrgProfile,
  updateOrgProfile,
  completeOnboarding,
  getLifecycleTasks,
  getLifecycleTask,
  getLifecycleTasksByStage,
  createLifecycleTask,
  updateLifecycleTask,
  completeLifecycleTask,
  getAutomationRules,
  getActiveAutomationRules,
  getAutomationRule,
  createAutomationRule,
  updateAutomationRule,
  executeAutomationRule,
  seedDefaultAutomationRules,
  getLifecycleCheckpoints,
  getLifecycleCheckpoint,
  createLifecycleCheckpoint,
  updateLifecycleCheckpoint,
  getLifecycleDashboard,
} from "./storage/orgStorage";
import {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  getSmartContractAudits,
  getSmartContractAudit,
  createSmartContractAudit,
  updateSmartContractAudit,
  getLawEnforcementRequests,
  getLawEnforcementRequest,
  createLawEnforcementRequest,
  updateLawEnforcementRequest,
  getDestructionCertificates,
  getDestructionCertificate,
  createDestructionCertificate,
  updateDestructionCertificate,
  getPricingInquiries,
  getPricingInquiry,
  createPricingInquiry,
  updatePricingInquiry,
  getRegulationAnalyses,
  getRegulationAnalysis,
  createRegulationAnalysis,
  updateRegulationAnalysis,
  getGeneratedControls,
  getAllGeneratedControls,
  createGeneratedControl,
  updateGeneratedControl,
  getPlaybookScenarios,
  getPlaybookScenario,
  createPlaybookScenario,
  updatePlaybookScenario,
  getPlaybookPhases,
  getPlaybookPhase,
  createPlaybookPhase,
  updatePlaybookPhase,
  getPlaybookMilestones,
  getPlaybookMilestone,
  createPlaybookMilestone,
  updatePlaybookMilestone,
  getPlaybookActionItems,
  getPlaybookActionItem,
  createPlaybookActionItem,
  updatePlaybookActionItem,
  getPlaybookChangeLogs,
  createPlaybookChangeLog,
  seedChainLinkageScenario,
  seedConsentGateScenario,
  seedBreachResponseScenario,
  seedPrivacyAnalyticsScenario,
  seedMADueDiligenceScenario,
  seedEmployeePrivacyScenario,
  seedSmartContractPrivacyScenario,
  seedDeFiComplianceScenario,
  seedPostQuantumScenario,
  seedAgenticAIScenario,
  seedTradFiOnRampScenario,
  seedZKPKYCScenario,
  seedDSARAutomationScenario,
  getConsentRecords,
  getConsentRecord,
  createConsentRecord,
  updateConsentRecord,
  getVendors,
  getVendor,
  createVendor,
  updateVendor,
  getModuleVendors,
  getModuleVendor,
  createModuleVendor,
  updateModuleVendor,
  deleteModuleVendor,
  getModuleVendorAssessments,
  createModuleVendorAssessment,
  updateModuleVendorAssessment,
  deleteModuleVendorAssessment,
  getModuleDataProcessingAgreements,
  createModuleDataProcessingAgreement,
  updateModuleDataProcessingAgreement,
  deleteModuleDataProcessingAgreement,
  getCmsConsentPolicies,
  getCmsConsentPolicy,
  createCmsConsentPolicy,
  updateCmsConsentPolicy,
  deleteCmsConsentPolicy,
  getCmsCookieCategories,
  createCmsCookieCategory,
  updateCmsCookieCategory,
  deleteCmsCookieCategory,
  getCmsBannerConfigurations,
  getActiveCmsBannerConfiguration,
  createCmsBannerConfiguration,
  updateCmsBannerConfiguration,
  deleteCmsBannerConfiguration,
  getCmsConsentRecords,
  createCmsConsentRecord,
  getDashboardMetrics,
  createDashboardMetric,
  upsertDashboardMetric,
  getComplianceScores,
  createComplianceScore,
  upsertComplianceScore,
  getDashboardExports,
  getDashboardExport,
  createDashboardExport,
  updateDashboardExport,
  deleteDashboardExport,
  getAiSystems,
  getAiSystem,
  createAiSystem,
  updateAiSystem,
  deleteAiSystem,
  getAiAssessments,
  createAiAssessment,
  updateAiAssessment,
  deleteAiAssessment,
  getBiasTests,
  createBiasTest,
  updateBiasTest,
  deleteBiasTest,
  getTrainingDatasets,
  createTrainingDataset,
  updateTrainingDataset,
  deleteTrainingDataset,
  getAiRiskAssessments,
  getAiRiskAssessment,
  createAiRiskAssessment,
  updateAiRiskAssessment,
  deleteAiRiskAssessment,
  getAiConversations,
  getAiConversation,
  createAiConversation,
  updateAiConversation,
  deleteAiConversation,
  getAiMessages,
  createAiMessage,
  getReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  getRegulatoryHierarchyByOrg,
  getRegulatoryHierarchyByLevel,
  createRegulatoryHierarchy,
  seedRegulatoryHierarchy,
  getLegalBasisJustifications,
  getLegalBasisJustificationById,
  createLegalBasisJustification,
  updateLegalBasisJustification,
  getLegitimateInterestAssessments,
  getLegitimateInterestAssessmentById,
  createLegitimateInterestAssessment,
  updateLegitimateInterestAssessment,
  getRegulatoryCrossReferences,
  getRegulatoryCrossReferencesByRegulation,
  createRegulatoryCrossReference,
  seedRegulatoryCrossReferences,
  getEnterpriseControls,
  getEnterpriseControlById,
  createEnterpriseControl,
  updateEnterpriseControl,
  seedEnterpriseControls,
  getBreachIncidents,
  getBreachIncidentById,
  createBreachIncident,
  updateBreachIncident,
  getBreachNotificationRequirements,
  getBreachNotificationRequirementsByJurisdiction,
  seedBreachNotificationRequirements,
  getConsentPreferences,
  getConsentPreferenceByDataSubject,
  getConsentPreferenceById,
  createConsentPreference,
  updateConsentPreference,
  getCookieScans,
  createCookieScan,
  getConsentIntegrations,
  createConsentIntegration,
  updateConsentIntegration,
  getConsentActivityLog,
  createConsentActivityLog,
  seedConsentHubData,
  getComplianceWorkbookProgress,
  getAllComplianceWorkbookProgress,
  getUserProgress,
  getUserAllProgress,
  createComplianceWorkbookProgress,
  updateComplianceWorkbookProgress,
  deleteComplianceWorkbookProgress,
  getComplianceChecklistItem,
  getChecklistItems,
  createComplianceChecklistItem,
  createBulkComplianceChecklistItems,
  updateComplianceChecklistItem,
  deleteComplianceChecklistItem,
  deleteChecklistItemsByContent,
} from "./storage/complianceStorage";
import {
  getEuFriaAssessments,
  getEuFriaAssessment,
  createEuFriaAssessment,
  updateEuFriaAssessment,
  getTexasTraigaReports,
  getTexasTraigaReport,
  createTexasTraigaReport,
  updateTexasTraigaReport,
  getTexasTcdpaAssessments,
  getTexasTcdpaAssessment,
  createTexasTcdpaAssessment,
  updateTexasTcdpaAssessment,
  getNdpaComplianceAuditReturns,
  getNdpaComplianceAuditReturn,
  createNdpaComplianceAuditReturn,
  updateNdpaComplianceAuditReturn,
  getNdpaDtiaAssessments,
  getNdpaDtiaAssessment,
  createNdpaDtiaAssessment,
  updateNdpaDtiaAssessment,
  getSaudiPdplAssessments,
  getSaudiPdplAssessment,
  createSaudiPdplAssessment,
  updateSaudiPdplAssessment,
  getChinaCacAssessments,
  getChinaCacAssessment,
  createChinaCacAssessment,
  updateChinaCacAssessment,
  getIndiaDpdpaAssessments,
  getIndiaDpdpaAssessment,
  createIndiaDpdpaAssessment,
  updateIndiaDpdpaAssessment,
} from "./storage/jurisdictionalStorage";
import { getExportAttestations, createExportAttestation } from "./storage/exportAttestationStorage";
import {
  getResellerPartners,
  getResellerPartnerByCode,
  getResellerPartnerByUserId,
  createResellerPartner,
  getResellerClientSubmissions,
  getResellerClientSubmission,
  getResellerClientSubmissionsByPartner,
  createResellerClientSubmission,
  updateResellerClientSubmission,
  getResellerPartner,
  updateResellerPartner,
  getPartnerCommissions,
  createPartnerCommission,
  updateCommissionStatus,
  getPartnerDealsByPartner,
  createPartnerDeal,
  getPartnerTierHistory,
  createTierHistoryEntry,
  getPartnerPerformanceSnapshots,
  createPerformanceSnapshot,
  updateResellerPartnerTier,
  getMdfRequestsByPartner,
  getMdfRequest,
  createMdfRequest,
  updateMdfRequest,
  getPartnerSpecializations,
  createPartnerSpecialization,
  updatePartnerSpecialization,
  getQbrSessionsByPartner,
  getQbrSession,
  createQbrSession,
  updateQbrSession,
  getPartnerMdfBudget,
  upsertPartnerMdfBudget,
  getPartnerEscalations,
  getPartnerEscalation,
  createPartnerEscalation,
  updatePartnerEscalation,
  resolvePartnerEscalation,
  getPartnerEscalationMetrics,
  getRegulatoryUpdateAcknowledgements,
  getRegulatoryUpdateAcknowledgementsByFramework,
  createRegulatoryUpdateAcknowledgement,
  getResellerManagedClients,
  getResellerManagedClient,
  createResellerManagedClient,
  updateResellerManagedClient,
  deleteResellerManagedClient,
  getResellerOnboardingProgress,
  getResellerOnboardingProgressItem,
  createResellerOnboardingProgress,
  updateResellerOnboardingProgress,
  deleteResellerOnboardingProgress,
  upsertResellerOnboardingProgress,
  getResellerGovernanceConfigs,
  getResellerGovernanceConfig,
  getActiveResellerGovernanceConfig,
  createResellerGovernanceConfig,
  updateResellerGovernanceConfig,
  getResellerClientHealthSnapshots,
  getResellerClientHealthSnapshot,
  getLatestResellerClientHealthSnapshot,
  createResellerClientHealthSnapshot,
  getResellerAuditorAccessList,
  getResellerAuditorAccess,
  createResellerAuditorAccess,
  updateResellerAuditorAccess,
  revokeResellerAuditorAccess,
  getResellerAuditorActivity,
  getResellerAuditorActivityByAccess,
  createResellerAuditorActivity,
  getJourneyProgressByOrg,
  createJourneyProgress,
  updateJourneyProgress,
  completeJourneyStep,
  getJourneyStepCompletions,
  createEcosystemSyncRun,
  updateEcosystemSyncRun,
  getLatestEcosystemSyncRun,
  getEcosystemSyncRun,
  getEcosystemSyncRuns,
  createSyncFinding,
  getUnresolvedSyncFindings,
  getSyncFindingsBySyncRun,
  resolveSyncFinding,
  getSyncFinding,
  getIxbrlWhitePapers,
  getIxbrlWhitePaper,
  createIxbrlWhitePaper,
  updateIxbrlWhitePaper,
  getIxbrlValidationResults,
  createIxbrlValidationResult,
  deleteIxbrlValidationResults,
  deleteIxbrlWhitePaper,
  getIxbrlValidationRuns,
  getIxbrlValidationRun,
  createIxbrlValidationRun,
  updateIxbrlValidationRun,
  getValidationHistory,
  getCarfReports,
  getCarfReport,
  createCarfReport,
  updateCarfReport,
  getCarfTransactions,
  createCarfTransaction,
  createCarfTransactions,
  getCarfTaxObligations,
  createCarfTaxObligation,
  createCarfTaxObligations,
  updateCarfTaxObligation,
  deleteCarfTaxObligationsByReport,
  getPartnerBrandingConfig,
  upsertPartnerBrandingConfig,
} from "./storage/partnerStorage";
import {
  getMicaObligations,
  getMicaObligation,
  createMicaObligation,
  updateMicaObligation,
  deleteMicaObligation,
  getComplianceArtifacts,
  getComplianceArtifact,
  createComplianceArtifact,
  updateComplianceArtifact,
  deleteComplianceArtifact,
  getIctControls,
  getIctControl,
  createIctControl,
  updateIctControl,
  deleteIctControl,
  getTravelRuleTransmissions,
  getTravelRuleTransmission,
  createTravelRuleTransmission,
  getComplianceEvents,
  getComplianceEvent,
  createComplianceEvent,
  updateComplianceEvent,
  deleteComplianceEvent,
  getComplianceReminders,
  createComplianceReminder,
  updateComplianceReminder,
  deleteComplianceReminder,
  getBlockchainIntegrations,
  getBlockchainIntegration,
  createBlockchainIntegration,
  updateBlockchainIntegration,
  deleteBlockchainIntegration,
  getWalletProfiles,
  getWalletProfile,
  getWalletProfileByAddress,
  createWalletProfile,
  updateWalletProfile,
  deleteWalletProfile,
  getBlockchainRiskEvents,
  getBlockchainRiskEvent,
  createBlockchainRiskEvent,
  updateBlockchainRiskEvent,
  getRegulatoryAlerts,
  getRegulatoryAlert,
  getUnreadRegulatoryAlertsCount,
  createRegulatoryAlert,
  markRegulatoryAlertAsRead,
  getRegulatoryUpdates,
  getRegulatoryUpdate,
  createRegulatoryUpdate,
  updateRegulatoryUpdate,
  deleteRegulatoryUpdate,
  getRegulatorySubscription,
  getAllRegulatorySubscriptions,
  createRegulatorySubscription,
  updateRegulatorySubscription,
  upsertRegulatorySubscription,
  getRegulatoryImpactAnalysesByUpdate,
  getRegulatoryImpactAnalysis,
  getAllRegulatoryImpactAnalyses,
  createRegulatoryImpactAnalysis,
  updateRegulatoryImpactAnalysis,
  deleteRegulatoryImpactAnalysis,
  seedRegulatoryUpdates,
  getReadinessPaths,
  getReadinessPath,
  createReadinessPath,
  updateReadinessPath,
  getComplianceProcesses,
  getComplianceProcess,
  createComplianceProcess,
  updateComplianceProcess,
  getAuditReadinessScores,
  getAuditReadinessScore,
  createAuditReadinessScore,
  updateAuditReadinessScore,
  getComplianceGaps,
  getComplianceGap,
  createComplianceGap,
  updateComplianceGap,
  updateSmartPathItemFeedback,
  getSmartPathEffectivenessStats,
  getCarfReportableUsers,
  getCarfReportableUser,
  createCarfReportableUser,
  createCarfReportableUsers,
  updateCarfReportableUser,
  deleteCarfReportableUsersByReport,
  aggregateTransactionsByUser,
  getExecutiveProfiles,
  getExecutiveProfile,
  createExecutiveProfile,
  updateExecutiveProfile,
  getExecutiveObligations,
  createExecutiveObligation,
  updateExecutiveObligation,
  getLiabilityIncidents,
  createLiabilityIncident,
  updateLiabilityIncident,
  getComplianceAttestations,
  createComplianceAttestation,
  getExecutiveLiabilityProfiles,
  getExecutiveLiabilityProfile,
  createExecutiveLiabilityProfile,
  updateExecutiveLiabilityProfile,
  getExecutivesByOrg,
  getExecutiveComplianceObligations,
  getExecutiveComplianceObligation,
  createExecutiveComplianceObligation,
  updateExecutiveComplianceObligation,
  getObligationsDue,
  getExecutiveLiabilityEvents,
  getExecutiveLiabilityEvent,
  createExecutiveLiabilityEvent,
  updateExecutiveLiabilityEvent,
  getLiabilityEventsByOrg,
  getTravelRuleVaspConnections,
  getTravelRuleVaspConnection,
  createTravelRuleVaspConnection,
  updateTravelRuleVaspConnection,
  searchTravelRuleVaspConnections,
  getTravelRuleProtocolStats,
  getTravelRuleProtocolStatsByProtocol,
  createTravelRuleProtocolStats,
  updateTravelRuleProtocolStats,
  upsertTravelRuleProtocolStats,
  getNcaPassportApplications,
  getNcaPassportApplication,
  createNcaPassportApplication,
  updateNcaPassportApplication,
  deleteNcaPassportApplication,
  getNcaPassportNotifications,
  getNcaPassportNotification,
  createNcaPassportNotification,
  updateNcaPassportNotification,
  getAllNcaRequirements,
  getNcaRequirement,
  getNcaRequirementByCode,
  createNcaRequirement,
  updateNcaRequirement,
  upsertNcaRequirement,
  getBlockchainComplianceContent,
  getAllBlockchainComplianceContent,
  getContentByFeature,
  getContentCountsByFeatureArea,
  getContentSummaryByFeatureArea,
  getContentByType,
  createBlockchainComplianceContent,
  updateBlockchainComplianceContent,
  deleteBlockchainComplianceContent,
  getByokClientKey,
  getByokClientKeyByArn,
  getByokClientKeysByOrganization,
  getActiveByokKey,
  createByokClientKey,
  updateByokClientKey,
  getByokHandshakeEvents,
  createByokHandshakeEvent,
  getSovereignReport,
  getSovereignReportsByOrganization,
  getSovereignReportsByType,
  createSovereignReport,
  updateSovereignReport,
  getReportSignature,
  getReportSignaturesByReport,
  createReportSignature,
  getSovereignReportAuditLog,
  createSovereignReportAuditLog,
  getEsmaTaxonomyMappings,
  getEsmaTaxonomyMapping,
  createEsmaTaxonomyMapping,
  updateEsmaTaxonomyMapping,
  getCalculationLinkbaseRules,
  getCalculationLinkbaseRule,
  createCalculationLinkbaseRule,
  getBlockchainConnections,
  getBlockchainConnectionById,
  createBlockchainConnection,
  updateBlockchainConnection,
  deleteBlockchainConnection,
  getBlockchainConnectionEvents,
  createBlockchainConnectionEvent,
  getBlockchainConnectionAuditLog,
  createBlockchainConnectionAuditEntry,
  getMicaDoraIncidents,
  getMicaDoraIncident,
  createMicaDoraIncident,
  updateMicaDoraIncident,
  deleteMicaDoraIncident,
  getNcaNotifications,
  getNcaNotification,
  createNcaNotification,
  updateNcaNotification,
  getIncidentEvidence,
  getIncidentEvidenceItem,
  createIncidentEvidence,
  updateIncidentEvidence,
  getIncidentTimeline,
  createIncidentTimelineEntry,
  getMicaDoraDashboardStats,
} from "./storage/regulatoryStorage";
import {
  getApiKeys,
  getApiKey,
  getApiKeyByHash,
  createApiKey,
  updateApiKey,
  revokeApiKey,
  getWebhooks,
  getWebhook,
  getWebhooksByEvent,
  createWebhook,
  updateWebhook,
  deleteWebhook,
  getWebhookLogs,
  createWebhookLog,
  updateWebhookLog,
  createApiUsageLog,
  updateApiUsageLog,
  getApiUsageLogs,
  getIntegrations,
  getIntegration,
  createIntegration,
  updateIntegration,
  deleteIntegration,
  getSecurityQuestionnaires,
  getSecurityQuestionnaire,
  getSecurityQuestionnaireByOrg,
  getSecurityQuestionnaireByUser,
  createSecurityQuestionnaire,
  updateSecurityQuestionnaire,
  deleteSecurityQuestionnaire,
  getThirdPartyVendors,
  getThirdPartyVendor,
  createThirdPartyVendor,
  updateThirdPartyVendor,
  deleteThirdPartyVendor,
  getVendorAssessments,
  getVendorAssessment,
  createVendorAssessment,
  updateVendorAssessment,
  deleteVendorAssessment,
  getVendorQuestionnaires,
  getVendorQuestionnaire,
  createVendorQuestionnaire,
  updateVendorQuestionnaire,
  deleteVendorQuestionnaire,
  getEvidenceItems,
  getEvidenceItem,
  createEvidenceItem,
  updateEvidenceItem,
  deleteEvidenceItem,
  getEvidenceControlLinks,
  getEvidenceControlLinksByControl,
  getEvidenceWithControlLinks,
  createEvidenceControlLink,
  deleteEvidenceControlLink,
  getEvidenceRequirements,
  getEvidenceRequirement,
  createEvidenceRequirement,
  updateEvidenceRequirement,
  getTrustCenterSection,
  upsertTrustCenterSection,
  getTrustCenterCertifications,
  createTrustCenterCertification,
  updateTrustCenterCertification,
  deleteTrustCenterCertification,
  getTrustCenterDocuments,
  createTrustCenterDocument,
  updateTrustCenterDocument,
  deleteTrustCenterDocument,
  getTrustCenterFaqs,
  createTrustCenterFaq,
  updateTrustCenterFaq,
  deleteTrustCenterFaq,
  getCertifications,
  getCertification,
  createCertification,
  updateCertification,
  deleteCertification,
  getCertificationEvidence,
  createCertificationEvidence,
  deleteCertificationEvidence,
  getCertificationReminders,
  createCertificationReminder,
  getUpcomingCertificationExpiries,
  getTrustCenterConfig,
  getTrustCenterConfigBySlug,
  createTrustCenterConfig,
  updateTrustCenterConfig,
  upsertTrustCenterConfig,
  getTrustCenterPublications,
  getActivePublication,
  createTrustCenterPublication,
  getLatestPublicationVersion,
  getResellerClientSubmissionByOrgId,
  getDiagrams,
  getDiagram,
  createDiagram,
  updateDiagram,
  deleteDiagram,
  getDiagramNodes,
  getDiagramEdges,
  saveDiagramGraph,
} from "./storage/enterpriseStorage";
import {
  getNotifications,
  getNotification,
  getUnreadNotificationCount,
  createNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  getDemoRequests,
  getDemoRequest,
  createDemoRequest,
  updateDemoRequest,
  getScheduledReports,
  getScheduledReport,
  createScheduledReport,
  updateScheduledReport,
  deleteScheduledReport,
  getReportRunHistory,
  createReportRunHistory,
  updateReportRunHistory,
  getOnboardingChecklists,
  getOnboardingChecklist,
  createOnboardingChecklist,
  getOnboardingProgress,
  createOnboardingProgress,
  updateOnboardingProgress,
  getGuidedTours,
  getGuidedTour,
  getGuidedTourProgress,
  createGuidedTourProgress,
  updateGuidedTourProgress,
  getQuickStartTemplates,
  getQuickStartTemplate,
  getQuickStartTemplatesByIndustry,
  getAllHelpPanels,
  getHelpPanel,
  createHelpPanel,
  updateHelpPanel,
  getKnowledgeBaseArticles,
  getKnowledgeBaseArticle,
  getKnowledgeBaseArticleBySlug,
  searchKnowledgeBase,
  getGlossaryTerms,
  getGlossaryTerm,
  searchGlossaryTerms,
  getUserMilestones,
  createUserMilestone,
  updateUserMilestone,
  getSmartRecommendations,
  createSmartRecommendation,
  updateSmartRecommendation,
  getComplianceHealthSnapshots,
  getLatestComplianceHealthSnapshot,
  createComplianceHealthSnapshot,
  getCrossPortalNotifications,
  getCrossPortalNotification,
  getCrossPortalUnreadCount,
  createCrossPortalNotification,
  markCrossPortalNotificationRead,
  dismissCrossPortalNotification,
  getPlatformEvents,
  getPlatformEventsByTopic,
  getPlatformEventsCount,
  getEventsByType,
  createPlatformEvent,
  getPortalActivityLogs,
  getPortalActivityByPortal,
  getActivityTimeline,
  createPortalActivityLog,
  getSupportTickets,
  getSupportTicket,
  getSupportTicketByNumber,
  createSupportTicket,
  updateSupportTicket,
  getTicketComments,
  createTicketComment,
  getSlaPolicies,
  getSlaPolicy,
  createSlaPolicy,
  getCannedResponses,
  getCannedResponse,
  createCannedResponse,
  updateCannedResponse,
  getTicketStats,
  createTicketStatusHistory,
  getTicketStatusHistory,
  getTicketStatusHistoryWithUsers,
  createClientInvitation,
  getClientInvitation,
  getClientInvitationByToken,
  getClientInvitations,
  updateClientInvitation,
  acceptClientInvitation,
  revokeClientInvitation,
  expireStaleInvitations,
  getPlatformStaff,
  getPlatformStaffMember,
  getPlatformStaffByEmail,
  createPlatformStaff,
  updatePlatformStaff,
  deactivatePlatformStaff,
  getAirdropCompliance,
  getAirdropComplianceStats,
} from "./storage/platformStorage";
import {
  getAuditLogs,
  getAuditLogsWithFilters,
  createAuditLog,
  getMaturityAssessments,
  getMaturityAssessment,
  createMaturityAssessment,
  updateMaturityAssessment,
  getMaturityQuestions,
  getMaturityQuestionsByDomain,
  createMaturityQuestion,
  getMaturityResponsesByAssessment,
  createMaturityResponse,
  updateMaturityResponse,
  getAuditFindings,
  getAuditFinding,
  createAuditFinding,
  updateAuditFinding,
  getAuditFindingsCount,
  getKpiMetrics,
  getKpiMetricsByPeriod,
  createKpiMetric,
  getPiaTemplates,
  getPiaTemplate,
  createPiaTemplate,
  updatePiaTemplate,
  getDsarSlaConfigs,
  getDsarSlaConfigByRegulation,
  createDsarSlaConfig,
  updateDsarSlaConfig,
  getBenchmarkScores,
  getBenchmarkScoresByFramework,
  createBenchmarkScore,
  upsertBenchmarkScore,
  batchUpsertBenchmarkScores,
  deleteBenchmarkScores,
  getIndustryBenchmarks,
  getIndustryBenchmarksByFramework,
  createIndustryBenchmark,
  batchCreateIndustryBenchmarks,
  upsertIndustryBenchmark,
} from "./storage/auditStorage";
import {
  getEvidencePackages,
  getEvidencePackage,
  createEvidencePackage,
  updateEvidencePackage,
  deleteEvidencePackage,
  getAuditExportRequests,
  getAuditExportRequest,
  createAuditExportRequest,
  updateAuditExportRequest,
  getAuditControlMappingsDb,
  getAuditControlMappingDb,
  createAuditControlMappingDb,
  seedAuditControlMappingsDb,
} from "./storage/auditorWorkspaceStorage";

export class DatabaseStorage implements IStorage {
  async getUser(...args: Parameters<IStorage["getUser"]>) {
    return getUser(...args);
  }
  async getUserByEmail(...args: Parameters<IStorage["getUserByEmail"]>) {
    return getUserByEmail(...args);
  }
  async upsertUser(...args: Parameters<IStorage["upsertUser"]>) {
    return upsertUser(...args);
  }
  async getAllUsers(...args: Parameters<IStorage["getAllUsers"]>) {
    return getAllUsers(...args);
  }
  async getUsersByOrgProfile(...args: Parameters<IStorage["getUsersByOrgProfile"]>) {
    return getUsersByOrgProfile(...args);
  }
  async getUserPreferences(...args: Parameters<IStorage["getUserPreferences"]>) {
    return getUserPreferences(...args);
  }
  async upsertUserPreferences(...args: Parameters<IStorage["upsertUserPreferences"]>) {
    return upsertUserPreferences(...args);
  }
  async updateUser(...args: Parameters<IStorage["updateUser"]>) {
    return updateUser(...args);
  }
  async getUserSessions(...args: Parameters<IStorage["getUserSessions"]>) {
    return getUserSessions(...args);
  }
  async getUserSession(...args: Parameters<IStorage["getUserSession"]>) {
    return getUserSession(...args);
  }
  async createUserSession(...args: Parameters<IStorage["createUserSession"]>) {
    return createUserSession(...args);
  }
  async updateUserSession(...args: Parameters<IStorage["updateUserSession"]>) {
    return updateUserSession(...args);
  }
  async terminateSession(...args: Parameters<IStorage["terminateSession"]>) {
    return terminateSession(...args);
  }
  async terminateAllOtherSessions(...args: Parameters<IStorage["terminateAllOtherSessions"]>) {
    return terminateAllOtherSessions(...args);
  }
  async getActiveSessionsCount(...args: Parameters<IStorage["getActiveSessionsCount"]>) {
    return getActiveSessionsCount(...args);
  }
  async getDsarRequests(...args: Parameters<IStorage["getDsarRequests"]>) {
    return getDsarRequests(...args);
  }
  async getDsarRequest(...args: Parameters<IStorage["getDsarRequest"]>) {
    return getDsarRequest(...args);
  }
  async createDsarRequest(...args: Parameters<IStorage["createDsarRequest"]>) {
    return createDsarRequest(...args);
  }
  async updateDsarRequest(...args: Parameters<IStorage["updateDsarRequest"]>) {
    return updateDsarRequest(...args);
  }
  async getDsarResponseTemplates(...args: Parameters<IStorage["getDsarResponseTemplates"]>) {
    return getDsarResponseTemplates(...args);
  }
  async getDsarResponseTemplate(...args: Parameters<IStorage["getDsarResponseTemplate"]>) {
    return getDsarResponseTemplate(...args);
  }
  async getDsarResponseTemplatesByType(
    ...args: Parameters<IStorage["getDsarResponseTemplatesByType"]>
  ) {
    return getDsarResponseTemplatesByType(...args);
  }
  async getDefaultDsarResponseTemplate(
    ...args: Parameters<IStorage["getDefaultDsarResponseTemplate"]>
  ) {
    return getDefaultDsarResponseTemplate(...args);
  }
  async createDsarResponseTemplate(...args: Parameters<IStorage["createDsarResponseTemplate"]>) {
    return createDsarResponseTemplate(...args);
  }
  async updateDsarResponseTemplate(...args: Parameters<IStorage["updateDsarResponseTemplate"]>) {
    return updateDsarResponseTemplate(...args);
  }
  async deleteDsarResponseTemplate(...args: Parameters<IStorage["deleteDsarResponseTemplate"]>) {
    return deleteDsarResponseTemplate(...args);
  }
  async getDataInventory(...args: Parameters<IStorage["getDataInventory"]>) {
    return getDataInventory(...args);
  }
  async getDataInventoryItem(...args: Parameters<IStorage["getDataInventoryItem"]>) {
    return getDataInventoryItem(...args);
  }
  async createDataInventoryItem(...args: Parameters<IStorage["createDataInventoryItem"]>) {
    return createDataInventoryItem(...args);
  }
  async updateDataInventoryItem(...args: Parameters<IStorage["updateDataInventoryItem"]>) {
    return updateDataInventoryItem(...args);
  }
  async deleteDataInventoryItem(...args: Parameters<IStorage["deleteDataInventoryItem"]>) {
    return deleteDataInventoryItem(...args);
  }
  async getEncryptionKeys(...args: Parameters<IStorage["getEncryptionKeys"]>) {
    return getEncryptionKeys(...args);
  }
  async getEncryptionKey(...args: Parameters<IStorage["getEncryptionKey"]>) {
    return getEncryptionKey(...args);
  }
  async createEncryptionKey(...args: Parameters<IStorage["createEncryptionKey"]>) {
    return createEncryptionKey(...args);
  }
  async deleteEncryptionKey(...args: Parameters<IStorage["deleteEncryptionKey"]>) {
    return deleteEncryptionKey(...args);
  }
  async getBiometricConsents(...args: Parameters<IStorage["getBiometricConsents"]>) {
    return getBiometricConsents(...args);
  }
  async getBiometricConsentByEmail(...args: Parameters<IStorage["getBiometricConsentByEmail"]>) {
    return getBiometricConsentByEmail(...args);
  }
  async createBiometricConsent(...args: Parameters<IStorage["createBiometricConsent"]>) {
    return createBiometricConsent(...args);
  }
  async updateBiometricConsent(...args: Parameters<IStorage["updateBiometricConsent"]>) {
    return updateBiometricConsent(...args);
  }
  async getCookieConsents(...args: Parameters<IStorage["getCookieConsents"]>) {
    return getCookieConsents(...args);
  }
  async getCookieConsentBySession(...args: Parameters<IStorage["getCookieConsentBySession"]>) {
    return getCookieConsentBySession(...args);
  }
  async createCookieConsent(...args: Parameters<IStorage["createCookieConsent"]>) {
    return createCookieConsent(...args);
  }
  async updateCookieConsent(...args: Parameters<IStorage["updateCookieConsent"]>) {
    return updateCookieConsent(...args);
  }
  async getPrivacyControls(...args: Parameters<IStorage["getPrivacyControls"]>) {
    return getPrivacyControls(...args);
  }
  async getPrivacyControl(...args: Parameters<IStorage["getPrivacyControl"]>) {
    return getPrivacyControl(...args);
  }
  async getPrivacyControlByControlId(
    ...args: Parameters<IStorage["getPrivacyControlByControlId"]>
  ) {
    return getPrivacyControlByControlId(...args);
  }
  async createPrivacyControl(...args: Parameters<IStorage["createPrivacyControl"]>) {
    return createPrivacyControl(...args);
  }
  async updatePrivacyControl(...args: Parameters<IStorage["updatePrivacyControl"]>) {
    return updatePrivacyControl(...args);
  }
  async getControlEvidence(...args: Parameters<IStorage["getControlEvidence"]>) {
    return getControlEvidence(...args);
  }
  async createControlEvidence(...args: Parameters<IStorage["createControlEvidence"]>) {
    return createControlEvidence(...args);
  }
  async updateControlEvidence(...args: Parameters<IStorage["updateControlEvidence"]>) {
    return updateControlEvidence(...args);
  }
  async deleteControlEvidence(...args: Parameters<IStorage["deleteControlEvidence"]>) {
    return deleteControlEvidence(...args);
  }
  async getControlAssessments(...args: Parameters<IStorage["getControlAssessments"]>) {
    return getControlAssessments(...args);
  }
  async createControlAssessment(...args: Parameters<IStorage["createControlAssessment"]>) {
    return createControlAssessment(...args);
  }
  async getPrivacyLinterScans(...args: Parameters<IStorage["getPrivacyLinterScans"]>) {
    return getPrivacyLinterScans(...args);
  }
  async createPrivacyLinterScan(...args: Parameters<IStorage["createPrivacyLinterScan"]>) {
    return createPrivacyLinterScan(...args);
  }
  async getDataLabels(...args: Parameters<IStorage["getDataLabels"]>) {
    return getDataLabels(...args);
  }
  async getDataLabel(...args: Parameters<IStorage["getDataLabel"]>) {
    return getDataLabel(...args);
  }
  async createDataLabel(...args: Parameters<IStorage["createDataLabel"]>) {
    return createDataLabel(...args);
  }
  async updateDataLabel(...args: Parameters<IStorage["updateDataLabel"]>) {
    return updateDataLabel(...args);
  }
  async getPermissionAudits(...args: Parameters<IStorage["getPermissionAudits"]>) {
    return getPermissionAudits(...args);
  }
  async getPermissionAuditViolations(
    ...args: Parameters<IStorage["getPermissionAuditViolations"]>
  ) {
    return getPermissionAuditViolations(...args);
  }
  async createPermissionAudit(...args: Parameters<IStorage["createPermissionAudit"]>) {
    return createPermissionAudit(...args);
  }
  async updatePermissionAudit(...args: Parameters<IStorage["updatePermissionAudit"]>) {
    return updatePermissionAudit(...args);
  }
  async getPrivacyArchitectureComponents(
    ...args: Parameters<IStorage["getPrivacyArchitectureComponents"]>
  ) {
    return getPrivacyArchitectureComponents(...args);
  }
  async getPrivacyArchitectureComponent(
    ...args: Parameters<IStorage["getPrivacyArchitectureComponent"]>
  ) {
    return getPrivacyArchitectureComponent(...args);
  }
  async createPrivacyArchitectureComponent(
    ...args: Parameters<IStorage["createPrivacyArchitectureComponent"]>
  ) {
    return createPrivacyArchitectureComponent(...args);
  }
  async updatePrivacyArchitectureComponent(
    ...args: Parameters<IStorage["updatePrivacyArchitectureComponent"]>
  ) {
    return updatePrivacyArchitectureComponent(...args);
  }
  async getRegulatoryDocuments(...args: Parameters<IStorage["getRegulatoryDocuments"]>) {
    return getRegulatoryDocuments(...args);
  }
  async getRegulatoryDocument(...args: Parameters<IStorage["getRegulatoryDocument"]>) {
    return getRegulatoryDocument(...args);
  }
  async createRegulatoryDocument(...args: Parameters<IStorage["createRegulatoryDocument"]>) {
    return createRegulatoryDocument(...args);
  }
  async updateRegulatoryDocument(...args: Parameters<IStorage["updateRegulatoryDocument"]>) {
    return updateRegulatoryDocument(...args);
  }
  async getPiiLeakScans(...args: Parameters<IStorage["getPiiLeakScans"]>) {
    return getPiiLeakScans(...args);
  }
  async getUnresolvedPiiLeaks(...args: Parameters<IStorage["getUnresolvedPiiLeaks"]>) {
    return getUnresolvedPiiLeaks(...args);
  }
  async createPiiLeakScan(...args: Parameters<IStorage["createPiiLeakScan"]>) {
    return createPiiLeakScan(...args);
  }
  async updatePiiLeakScan(...args: Parameters<IStorage["updatePiiLeakScan"]>) {
    return updatePiiLeakScan(...args);
  }
  async getImplementationMilestones(...args: Parameters<IStorage["getImplementationMilestones"]>) {
    return getImplementationMilestones(...args);
  }
  async getImplementationMilestone(...args: Parameters<IStorage["getImplementationMilestone"]>) {
    return getImplementationMilestone(...args);
  }
  async createImplementationMilestone(
    ...args: Parameters<IStorage["createImplementationMilestone"]>
  ) {
    return createImplementationMilestone(...args);
  }
  async updateImplementationMilestone(
    ...args: Parameters<IStorage["updateImplementationMilestone"]>
  ) {
    return updateImplementationMilestone(...args);
  }
  async getPrivacyImpactAssessments(...args: Parameters<IStorage["getPrivacyImpactAssessments"]>) {
    return getPrivacyImpactAssessments(...args);
  }
  async getPrivacyImpactAssessment(...args: Parameters<IStorage["getPrivacyImpactAssessment"]>) {
    return getPrivacyImpactAssessment(...args);
  }
  async createPrivacyImpactAssessment(
    ...args: Parameters<IStorage["createPrivacyImpactAssessment"]>
  ) {
    return createPrivacyImpactAssessment(...args);
  }
  async updatePrivacyImpactAssessment(
    ...args: Parameters<IStorage["updatePrivacyImpactAssessment"]>
  ) {
    return updatePrivacyImpactAssessment(...args);
  }
  async getDataProtectionImpactAssessments(
    ...args: Parameters<IStorage["getDataProtectionImpactAssessments"]>
  ) {
    return getDataProtectionImpactAssessments(...args);
  }
  async getDataProtectionImpactAssessment(
    ...args: Parameters<IStorage["getDataProtectionImpactAssessment"]>
  ) {
    return getDataProtectionImpactAssessment(...args);
  }
  async createDataProtectionImpactAssessment(
    ...args: Parameters<IStorage["createDataProtectionImpactAssessment"]>
  ) {
    return createDataProtectionImpactAssessment(...args);
  }
  async updateDataProtectionImpactAssessment(
    ...args: Parameters<IStorage["updateDataProtectionImpactAssessment"]>
  ) {
    return updateDataProtectionImpactAssessment(...args);
  }
  async getCookieCategories(...args: Parameters<IStorage["getCookieCategories"]>) {
    return getCookieCategories(...args);
  }
  async createCookieCategory(...args: Parameters<IStorage["createCookieCategory"]>) {
    return createCookieCategory(...args);
  }
  async updateCookieCategory(...args: Parameters<IStorage["updateCookieCategory"]>) {
    return updateCookieCategory(...args);
  }
  async deleteCookieCategory(...args: Parameters<IStorage["deleteCookieCategory"]>) {
    return deleteCookieCategory(...args);
  }
  async getDpas(...args: Parameters<IStorage["getDpas"]>) {
    return getDpas(...args);
  }
  async getDpasByVendor(...args: Parameters<IStorage["getDpasByVendor"]>) {
    return getDpasByVendor(...args);
  }
  async createDpa(...args: Parameters<IStorage["createDpa"]>) {
    return createDpa(...args);
  }
  async updateDpa(...args: Parameters<IStorage["updateDpa"]>) {
    return updateDpa(...args);
  }
  async getRopaRecords(...args: Parameters<IStorage["getRopaRecords"]>) {
    return getRopaRecords(...args);
  }
  async getRopaRecord(...args: Parameters<IStorage["getRopaRecord"]>) {
    return getRopaRecord(...args);
  }
  async createRopaRecord(...args: Parameters<IStorage["createRopaRecord"]>) {
    return createRopaRecord(...args);
  }
  async updateRopaRecord(...args: Parameters<IStorage["updateRopaRecord"]>) {
    return updateRopaRecord(...args);
  }
  async getTias(...args: Parameters<IStorage["getTias"]>) {
    return getTias(...args);
  }
  async getTia(...args: Parameters<IStorage["getTia"]>) {
    return getTia(...args);
  }
  async createTia(...args: Parameters<IStorage["createTia"]>) {
    return createTia(...args);
  }
  async updateTia(...args: Parameters<IStorage["updateTia"]>) {
    return updateTia(...args);
  }
  async getPrivacyRisks(...args: Parameters<IStorage["getPrivacyRisks"]>) {
    return getPrivacyRisks(...args);
  }
  async getPrivacyRisk(...args: Parameters<IStorage["getPrivacyRisk"]>) {
    return getPrivacyRisk(...args);
  }
  async createPrivacyRisk(...args: Parameters<IStorage["createPrivacyRisk"]>) {
    return createPrivacyRisk(...args);
  }
  async updatePrivacyRisk(...args: Parameters<IStorage["updatePrivacyRisk"]>) {
    return updatePrivacyRisk(...args);
  }
  async getDataFlowConnections(...args: Parameters<IStorage["getDataFlowConnections"]>) {
    return getDataFlowConnections(...args);
  }
  async getDataFlowConnection(...args: Parameters<IStorage["getDataFlowConnection"]>) {
    return getDataFlowConnection(...args);
  }
  async createDataFlowConnection(...args: Parameters<IStorage["createDataFlowConnection"]>) {
    return createDataFlowConnection(...args);
  }
  async updateDataFlowConnection(...args: Parameters<IStorage["updateDataFlowConnection"]>) {
    return updateDataFlowConnection(...args);
  }
  async deleteDataFlowConnection(...args: Parameters<IStorage["deleteDataFlowConnection"]>) {
    return deleteDataFlowConnection(...args);
  }
  async getPrivacyPortalConfig(...args: Parameters<IStorage["getPrivacyPortalConfig"]>) {
    return getPrivacyPortalConfig(...args);
  }
  async getPrivacyPortalConfigByOrgSlug(
    ...args: Parameters<IStorage["getPrivacyPortalConfigByOrgSlug"]>
  ) {
    return getPrivacyPortalConfigByOrgSlug(...args);
  }
  async createPrivacyPortalConfig(...args: Parameters<IStorage["createPrivacyPortalConfig"]>) {
    return createPrivacyPortalConfig(...args);
  }
  async updatePrivacyPortalConfig(...args: Parameters<IStorage["updatePrivacyPortalConfig"]>) {
    return updatePrivacyPortalConfig(...args);
  }
  async getPublicDsarRequests(...args: Parameters<IStorage["getPublicDsarRequests"]>) {
    return getPublicDsarRequests(...args);
  }
  async getPublicDsarRequest(...args: Parameters<IStorage["getPublicDsarRequest"]>) {
    return getPublicDsarRequest(...args);
  }
  async getPublicDsarRequestByTrackingCode(
    ...args: Parameters<IStorage["getPublicDsarRequestByTrackingCode"]>
  ) {
    return getPublicDsarRequestByTrackingCode(...args);
  }
  async createPublicDsarRequest(...args: Parameters<IStorage["createPublicDsarRequest"]>) {
    return createPublicDsarRequest(...args);
  }
  async updatePublicDsarRequest(...args: Parameters<IStorage["updatePublicDsarRequest"]>) {
    return updatePublicDsarRequest(...args);
  }
  async getDataSources(...args: Parameters<IStorage["getDataSources"]>) {
    return getDataSources(...args);
  }
  async getDataSource(...args: Parameters<IStorage["getDataSource"]>) {
    return getDataSource(...args);
  }
  async createDataSource(...args: Parameters<IStorage["createDataSource"]>) {
    return createDataSource(...args);
  }
  async updateDataSource(...args: Parameters<IStorage["updateDataSource"]>) {
    return updateDataSource(...args);
  }
  async deleteDataSource(...args: Parameters<IStorage["deleteDataSource"]>) {
    return deleteDataSource(...args);
  }
  async getDataDiscoveryScans(...args: Parameters<IStorage["getDataDiscoveryScans"]>) {
    return getDataDiscoveryScans(...args);
  }
  async getDataDiscoveryScan(...args: Parameters<IStorage["getDataDiscoveryScan"]>) {
    return getDataDiscoveryScan(...args);
  }
  async createDataDiscoveryScan(...args: Parameters<IStorage["createDataDiscoveryScan"]>) {
    return createDataDiscoveryScan(...args);
  }
  async updateDataDiscoveryScan(...args: Parameters<IStorage["updateDataDiscoveryScan"]>) {
    return updateDataDiscoveryScan(...args);
  }
  async getDataDiscoveryFindings(...args: Parameters<IStorage["getDataDiscoveryFindings"]>) {
    return getDataDiscoveryFindings(...args);
  }
  async createDataDiscoveryFinding(...args: Parameters<IStorage["createDataDiscoveryFinding"]>) {
    return createDataDiscoveryFinding(...args);
  }
  async updateDataDiscoveryFinding(...args: Parameters<IStorage["updateDataDiscoveryFinding"]>) {
    return updateDataDiscoveryFinding(...args);
  }
  async getDataDiscoveryRemediations(
    ...args: Parameters<IStorage["getDataDiscoveryRemediations"]>
  ) {
    return getDataDiscoveryRemediations(...args);
  }
  async createDataDiscoveryRemediation(
    ...args: Parameters<IStorage["createDataDiscoveryRemediation"]>
  ) {
    return createDataDiscoveryRemediation(...args);
  }
  async updateDataDiscoveryRemediation(
    ...args: Parameters<IStorage["updateDataDiscoveryRemediation"]>
  ) {
    return updateDataDiscoveryRemediation(...args);
  }
  async getPrivacyDesignProjects(...args: Parameters<IStorage["getPrivacyDesignProjects"]>) {
    return getPrivacyDesignProjects(...args);
  }
  async getPrivacyDesignProject(...args: Parameters<IStorage["getPrivacyDesignProject"]>) {
    return getPrivacyDesignProject(...args);
  }
  async createPrivacyDesignProject(...args: Parameters<IStorage["createPrivacyDesignProject"]>) {
    return createPrivacyDesignProject(...args);
  }
  async updatePrivacyDesignProject(...args: Parameters<IStorage["updatePrivacyDesignProject"]>) {
    return updatePrivacyDesignProject(...args);
  }
  async deletePrivacyDesignProject(...args: Parameters<IStorage["deletePrivacyDesignProject"]>) {
    return deletePrivacyDesignProject(...args);
  }
  async getPrivacyDesignChecklists(...args: Parameters<IStorage["getPrivacyDesignChecklists"]>) {
    return getPrivacyDesignChecklists(...args);
  }
  async createPrivacyDesignChecklist(
    ...args: Parameters<IStorage["createPrivacyDesignChecklist"]>
  ) {
    return createPrivacyDesignChecklist(...args);
  }
  async getPrivacyDesignProjectChecks(
    ...args: Parameters<IStorage["getPrivacyDesignProjectChecks"]>
  ) {
    return getPrivacyDesignProjectChecks(...args);
  }
  async updatePrivacyDesignProjectCheck(
    ...args: Parameters<IStorage["updatePrivacyDesignProjectCheck"]>
  ) {
    return updatePrivacyDesignProjectCheck(...args);
  }
  async getPrivacyDesignApprovals(...args: Parameters<IStorage["getPrivacyDesignApprovals"]>) {
    return getPrivacyDesignApprovals(...args);
  }
  async createPrivacyDesignApproval(...args: Parameters<IStorage["createPrivacyDesignApproval"]>) {
    return createPrivacyDesignApproval(...args);
  }
  async getRedactionProfiles(...args: Parameters<IStorage["getRedactionProfiles"]>) {
    return getRedactionProfiles(...args);
  }
  async getRedactionProfile(...args: Parameters<IStorage["getRedactionProfile"]>) {
    return getRedactionProfile(...args);
  }
  async createRedactionProfile(...args: Parameters<IStorage["createRedactionProfile"]>) {
    return createRedactionProfile(...args);
  }
  async updateRedactionProfile(...args: Parameters<IStorage["updateRedactionProfile"]>) {
    return updateRedactionProfile(...args);
  }
  async deleteRedactionProfile(...args: Parameters<IStorage["deleteRedactionProfile"]>) {
    return deleteRedactionProfile(...args);
  }
  async getRedactionRules(...args: Parameters<IStorage["getRedactionRules"]>) {
    return getRedactionRules(...args);
  }
  async createRedactionRule(...args: Parameters<IStorage["createRedactionRule"]>) {
    return createRedactionRule(...args);
  }
  async updateRedactionRule(...args: Parameters<IStorage["updateRedactionRule"]>) {
    return updateRedactionRule(...args);
  }
  async deleteRedactionRule(...args: Parameters<IStorage["deleteRedactionRule"]>) {
    return deleteRedactionRule(...args);
  }
  async getRedactionLogs(...args: Parameters<IStorage["getRedactionLogs"]>) {
    return getRedactionLogs(...args);
  }
  async createRedactionLog(...args: Parameters<IStorage["createRedactionLog"]>) {
    return createRedactionLog(...args);
  }
  async getTrainingModules(...args: Parameters<IStorage["getTrainingModules"]>) {
    return getTrainingModules(...args);
  }
  async getTrainingModule(...args: Parameters<IStorage["getTrainingModule"]>) {
    return getTrainingModule(...args);
  }
  async createTrainingModule(...args: Parameters<IStorage["createTrainingModule"]>) {
    return createTrainingModule(...args);
  }
  async getTrainingProgress(...args: Parameters<IStorage["getTrainingProgress"]>) {
    return getTrainingProgress(...args);
  }
  async getTrainingProgressByUserModule(
    ...args: Parameters<IStorage["getTrainingProgressByUserModule"]>
  ) {
    return getTrainingProgressByUserModule(...args);
  }
  async createTrainingProgress(...args: Parameters<IStorage["createTrainingProgress"]>) {
    return createTrainingProgress(...args);
  }
  async updateTrainingProgress(...args: Parameters<IStorage["updateTrainingProgress"]>) {
    return updateTrainingProgress(...args);
  }
  async updateTrainingProgressByUser(
    ...args: Parameters<IStorage["updateTrainingProgressByUser"]>
  ) {
    return updateTrainingProgressByUser(...args);
  }
  async getAllTrainingProgress(...args: Parameters<IStorage["getAllTrainingProgress"]>) {
    return getAllTrainingProgress(...args);
  }
  async getTrainingAssignments(...args: Parameters<IStorage["getTrainingAssignments"]>) {
    return getTrainingAssignments(...args);
  }
  async getTrainingAssignment(...args: Parameters<IStorage["getTrainingAssignment"]>) {
    return getTrainingAssignment(...args);
  }
  async createTrainingAssignment(...args: Parameters<IStorage["createTrainingAssignment"]>) {
    return createTrainingAssignment(...args);
  }
  async updateTrainingAssignment(...args: Parameters<IStorage["updateTrainingAssignment"]>) {
    return updateTrainingAssignment(...args);
  }
  async deleteTrainingAssignment(...args: Parameters<IStorage["deleteTrainingAssignment"]>) {
    return deleteTrainingAssignment(...args);
  }
  async getAssignmentsForUser(...args: Parameters<IStorage["getAssignmentsForUser"]>) {
    return getAssignmentsForUser(...args);
  }
  async createBulkTrainingProgress(...args: Parameters<IStorage["createBulkTrainingProgress"]>) {
    return createBulkTrainingProgress(...args);
  }
  async getTrainingQuestions(...args: Parameters<IStorage["getTrainingQuestions"]>) {
    return getTrainingQuestions(...args);
  }
  async createTrainingQuestion(...args: Parameters<IStorage["createTrainingQuestion"]>) {
    return createTrainingQuestion(...args);
  }
  async createBulkTrainingQuestions(...args: Parameters<IStorage["createBulkTrainingQuestions"]>) {
    return createBulkTrainingQuestions(...args);
  }
  async getQuizAttempts(...args: Parameters<IStorage["getQuizAttempts"]>) {
    return getQuizAttempts(...args);
  }
  async getLatestQuizAttempt(...args: Parameters<IStorage["getLatestQuizAttempt"]>) {
    return getLatestQuizAttempt(...args);
  }
  async createQuizAttempt(...args: Parameters<IStorage["createQuizAttempt"]>) {
    return createQuizAttempt(...args);
  }
  async getPhishingSimulations(...args: Parameters<IStorage["getPhishingSimulations"]>) {
    return getPhishingSimulations(...args);
  }
  async getPhishingSimulation(...args: Parameters<IStorage["getPhishingSimulation"]>) {
    return getPhishingSimulation(...args);
  }
  async createPhishingSimulation(...args: Parameters<IStorage["createPhishingSimulation"]>) {
    return createPhishingSimulation(...args);
  }
  async updatePhishingSimulation(...args: Parameters<IStorage["updatePhishingSimulation"]>) {
    return updatePhishingSimulation(...args);
  }
  async deletePhishingSimulation(...args: Parameters<IStorage["deletePhishingSimulation"]>) {
    return deletePhishingSimulation(...args);
  }
  async getPolicies(...args: Parameters<IStorage["getPolicies"]>) {
    return getPolicies(...args);
  }
  async getPolicy(...args: Parameters<IStorage["getPolicy"]>) {
    return getPolicy(...args);
  }
  async createPolicy(...args: Parameters<IStorage["createPolicy"]>) {
    return createPolicy(...args);
  }
  async updatePolicy(...args: Parameters<IStorage["updatePolicy"]>) {
    return updatePolicy(...args);
  }
  async getRoadmapTasks(...args: Parameters<IStorage["getRoadmapTasks"]>) {
    return getRoadmapTasks(...args);
  }
  async createRoadmapTask(...args: Parameters<IStorage["createRoadmapTask"]>) {
    return createRoadmapTask(...args);
  }
  async updateRoadmapTask(...args: Parameters<IStorage["updateRoadmapTask"]>) {
    return updateRoadmapTask(...args);
  }
  async getIncidents(...args: Parameters<IStorage["getIncidents"]>) {
    return getIncidents(...args);
  }
  async getIncident(...args: Parameters<IStorage["getIncident"]>) {
    return getIncident(...args);
  }
  async createIncident(...args: Parameters<IStorage["createIncident"]>) {
    return createIncident(...args);
  }
  async updateIncident(...args: Parameters<IStorage["updateIncident"]>) {
    return updateIncident(...args);
  }
  async getSmartContractAudits(...args: Parameters<IStorage["getSmartContractAudits"]>) {
    return getSmartContractAudits(...args);
  }
  async getSmartContractAudit(...args: Parameters<IStorage["getSmartContractAudit"]>) {
    return getSmartContractAudit(...args);
  }
  async createSmartContractAudit(...args: Parameters<IStorage["createSmartContractAudit"]>) {
    return createSmartContractAudit(...args);
  }
  async updateSmartContractAudit(...args: Parameters<IStorage["updateSmartContractAudit"]>) {
    return updateSmartContractAudit(...args);
  }
  async getLawEnforcementRequests(...args: Parameters<IStorage["getLawEnforcementRequests"]>) {
    return getLawEnforcementRequests(...args);
  }
  async getLawEnforcementRequest(...args: Parameters<IStorage["getLawEnforcementRequest"]>) {
    return getLawEnforcementRequest(...args);
  }
  async createLawEnforcementRequest(...args: Parameters<IStorage["createLawEnforcementRequest"]>) {
    return createLawEnforcementRequest(...args);
  }
  async updateLawEnforcementRequest(...args: Parameters<IStorage["updateLawEnforcementRequest"]>) {
    return updateLawEnforcementRequest(...args);
  }
  async seedPolicies(...args: Parameters<IStorage["seedPolicies"]>) {
    return seedPolicies(...args);
  }
  async getDestructionCertificates(...args: Parameters<IStorage["getDestructionCertificates"]>) {
    return getDestructionCertificates(...args);
  }
  async getDestructionCertificate(...args: Parameters<IStorage["getDestructionCertificate"]>) {
    return getDestructionCertificate(...args);
  }
  async createDestructionCertificate(
    ...args: Parameters<IStorage["createDestructionCertificate"]>
  ) {
    return createDestructionCertificate(...args);
  }
  async updateDestructionCertificate(
    ...args: Parameters<IStorage["updateDestructionCertificate"]>
  ) {
    return updateDestructionCertificate(...args);
  }
  async getPricingInquiries(...args: Parameters<IStorage["getPricingInquiries"]>) {
    return getPricingInquiries(...args);
  }
  async getPricingInquiry(...args: Parameters<IStorage["getPricingInquiry"]>) {
    return getPricingInquiry(...args);
  }
  async createPricingInquiry(...args: Parameters<IStorage["createPricingInquiry"]>) {
    return createPricingInquiry(...args);
  }
  async updatePricingInquiry(...args: Parameters<IStorage["updatePricingInquiry"]>) {
    return updatePricingInquiry(...args);
  }
  async getRegulationAnalyses(...args: Parameters<IStorage["getRegulationAnalyses"]>) {
    return getRegulationAnalyses(...args);
  }
  async getRegulationAnalysis(...args: Parameters<IStorage["getRegulationAnalysis"]>) {
    return getRegulationAnalysis(...args);
  }
  async createRegulationAnalysis(...args: Parameters<IStorage["createRegulationAnalysis"]>) {
    return createRegulationAnalysis(...args);
  }
  async updateRegulationAnalysis(...args: Parameters<IStorage["updateRegulationAnalysis"]>) {
    return updateRegulationAnalysis(...args);
  }
  async getGeneratedControls(...args: Parameters<IStorage["getGeneratedControls"]>) {
    return getGeneratedControls(...args);
  }
  async getAllGeneratedControls(...args: Parameters<IStorage["getAllGeneratedControls"]>) {
    return getAllGeneratedControls(...args);
  }
  async createGeneratedControl(...args: Parameters<IStorage["createGeneratedControl"]>) {
    return createGeneratedControl(...args);
  }
  async updateGeneratedControl(...args: Parameters<IStorage["updateGeneratedControl"]>) {
    return updateGeneratedControl(...args);
  }
  async getPlaybookScenarios(...args: Parameters<IStorage["getPlaybookScenarios"]>) {
    return getPlaybookScenarios(...args);
  }
  async getPlaybookScenario(...args: Parameters<IStorage["getPlaybookScenario"]>) {
    return getPlaybookScenario(...args);
  }
  async createPlaybookScenario(...args: Parameters<IStorage["createPlaybookScenario"]>) {
    return createPlaybookScenario(...args);
  }
  async updatePlaybookScenario(...args: Parameters<IStorage["updatePlaybookScenario"]>) {
    return updatePlaybookScenario(...args);
  }
  async getPlaybookPhases(...args: Parameters<IStorage["getPlaybookPhases"]>) {
    return getPlaybookPhases(...args);
  }
  async getPlaybookPhase(...args: Parameters<IStorage["getPlaybookPhase"]>) {
    return getPlaybookPhase(...args);
  }
  async createPlaybookPhase(...args: Parameters<IStorage["createPlaybookPhase"]>) {
    return createPlaybookPhase(...args);
  }
  async updatePlaybookPhase(...args: Parameters<IStorage["updatePlaybookPhase"]>) {
    return updatePlaybookPhase(...args);
  }
  async getPlaybookMilestones(...args: Parameters<IStorage["getPlaybookMilestones"]>) {
    return getPlaybookMilestones(...args);
  }
  async getPlaybookMilestone(...args: Parameters<IStorage["getPlaybookMilestone"]>) {
    return getPlaybookMilestone(...args);
  }
  async createPlaybookMilestone(...args: Parameters<IStorage["createPlaybookMilestone"]>) {
    return createPlaybookMilestone(...args);
  }
  async updatePlaybookMilestone(...args: Parameters<IStorage["updatePlaybookMilestone"]>) {
    return updatePlaybookMilestone(...args);
  }
  async getPlaybookActionItems(...args: Parameters<IStorage["getPlaybookActionItems"]>) {
    return getPlaybookActionItems(...args);
  }
  async getPlaybookActionItem(...args: Parameters<IStorage["getPlaybookActionItem"]>) {
    return getPlaybookActionItem(...args);
  }
  async createPlaybookActionItem(...args: Parameters<IStorage["createPlaybookActionItem"]>) {
    return createPlaybookActionItem(...args);
  }
  async updatePlaybookActionItem(...args: Parameters<IStorage["updatePlaybookActionItem"]>) {
    return updatePlaybookActionItem(...args);
  }
  async getPlaybookChangeLogs(...args: Parameters<IStorage["getPlaybookChangeLogs"]>) {
    return getPlaybookChangeLogs(...args);
  }
  async createPlaybookChangeLog(...args: Parameters<IStorage["createPlaybookChangeLog"]>) {
    return createPlaybookChangeLog(...args);
  }
  async seedChainLinkageScenario(...args: Parameters<IStorage["seedChainLinkageScenario"]>) {
    return seedChainLinkageScenario(...args);
  }
  async seedConsentGateScenario(...args: Parameters<IStorage["seedConsentGateScenario"]>) {
    return seedConsentGateScenario(...args);
  }
  async seedBreachResponseScenario(...args: Parameters<IStorage["seedBreachResponseScenario"]>) {
    return seedBreachResponseScenario(...args);
  }
  async seedPrivacyAnalyticsScenario(
    ...args: Parameters<IStorage["seedPrivacyAnalyticsScenario"]>
  ) {
    return seedPrivacyAnalyticsScenario(...args);
  }
  async seedMADueDiligenceScenario(...args: Parameters<IStorage["seedMADueDiligenceScenario"]>) {
    return seedMADueDiligenceScenario(...args);
  }
  async seedEmployeePrivacyScenario(...args: Parameters<IStorage["seedEmployeePrivacyScenario"]>) {
    return seedEmployeePrivacyScenario(...args);
  }
  async seedSmartContractPrivacyScenario(
    ...args: Parameters<IStorage["seedSmartContractPrivacyScenario"]>
  ) {
    return seedSmartContractPrivacyScenario(...args);
  }
  async seedDeFiComplianceScenario(...args: Parameters<IStorage["seedDeFiComplianceScenario"]>) {
    return seedDeFiComplianceScenario(...args);
  }
  async seedPostQuantumScenario(...args: Parameters<IStorage["seedPostQuantumScenario"]>) {
    return seedPostQuantumScenario(...args);
  }
  async seedAgenticAIScenario(...args: Parameters<IStorage["seedAgenticAIScenario"]>) {
    return seedAgenticAIScenario(...args);
  }
  async seedTradFiOnRampScenario(...args: Parameters<IStorage["seedTradFiOnRampScenario"]>) {
    return seedTradFiOnRampScenario(...args);
  }
  async seedZKPKYCScenario(...args: Parameters<IStorage["seedZKPKYCScenario"]>) {
    return seedZKPKYCScenario(...args);
  }
  async seedDSARAutomationScenario(...args: Parameters<IStorage["seedDSARAutomationScenario"]>) {
    return seedDSARAutomationScenario(...args);
  }
  async getOrgProfiles(...args: Parameters<IStorage["getOrgProfiles"]>) {
    return getOrgProfiles(...args);
  }
  async getOrgProfile(...args: Parameters<IStorage["getOrgProfile"]>) {
    return getOrgProfile(...args);
  }
  async getOrgProfileBySlug(...args: Parameters<IStorage["getOrgProfileBySlug"]>) {
    return getOrgProfileBySlug(...args);
  }
  async getOrgProfileByUser(...args: Parameters<IStorage["getOrgProfileByUser"]>) {
    return getOrgProfileByUser(...args);
  }
  async createOrgProfile(...args: Parameters<IStorage["createOrgProfile"]>) {
    return createOrgProfile(...args);
  }
  async updateOrgProfile(...args: Parameters<IStorage["updateOrgProfile"]>) {
    return updateOrgProfile(...args);
  }
  async completeOnboarding(...args: Parameters<IStorage["completeOnboarding"]>) {
    return completeOnboarding(...args);
  }
  async getLifecycleTasks(...args: Parameters<IStorage["getLifecycleTasks"]>) {
    return getLifecycleTasks(...args);
  }
  async getLifecycleTask(...args: Parameters<IStorage["getLifecycleTask"]>) {
    return getLifecycleTask(...args);
  }
  async getLifecycleTasksByStage(...args: Parameters<IStorage["getLifecycleTasksByStage"]>) {
    return getLifecycleTasksByStage(...args);
  }
  async createLifecycleTask(...args: Parameters<IStorage["createLifecycleTask"]>) {
    return createLifecycleTask(...args);
  }
  async updateLifecycleTask(...args: Parameters<IStorage["updateLifecycleTask"]>) {
    return updateLifecycleTask(...args);
  }
  async completeLifecycleTask(...args: Parameters<IStorage["completeLifecycleTask"]>) {
    return completeLifecycleTask(...args);
  }
  async getAutomationRules(...args: Parameters<IStorage["getAutomationRules"]>) {
    return getAutomationRules(...args);
  }
  async getActiveAutomationRules(...args: Parameters<IStorage["getActiveAutomationRules"]>) {
    return getActiveAutomationRules(...args);
  }
  async getAutomationRule(...args: Parameters<IStorage["getAutomationRule"]>) {
    return getAutomationRule(...args);
  }
  async createAutomationRule(...args: Parameters<IStorage["createAutomationRule"]>) {
    return createAutomationRule(...args);
  }
  async updateAutomationRule(...args: Parameters<IStorage["updateAutomationRule"]>) {
    return updateAutomationRule(...args);
  }
  async executeAutomationRule(...args: Parameters<IStorage["executeAutomationRule"]>) {
    return executeAutomationRule(...args);
  }
  async seedDefaultAutomationRules(...args: Parameters<IStorage["seedDefaultAutomationRules"]>) {
    return seedDefaultAutomationRules(...args);
  }
  async getLifecycleCheckpoints(...args: Parameters<IStorage["getLifecycleCheckpoints"]>) {
    return getLifecycleCheckpoints(...args);
  }
  async getLifecycleCheckpoint(...args: Parameters<IStorage["getLifecycleCheckpoint"]>) {
    return getLifecycleCheckpoint(...args);
  }
  async createLifecycleCheckpoint(...args: Parameters<IStorage["createLifecycleCheckpoint"]>) {
    return createLifecycleCheckpoint(...args);
  }
  async updateLifecycleCheckpoint(...args: Parameters<IStorage["updateLifecycleCheckpoint"]>) {
    return updateLifecycleCheckpoint(...args);
  }
  async getLifecycleDashboard(...args: Parameters<IStorage["getLifecycleDashboard"]>) {
    return getLifecycleDashboard(...args);
  }
  async getConsentRecords(...args: Parameters<IStorage["getConsentRecords"]>) {
    return getConsentRecords(...args);
  }
  async getConsentRecord(...args: Parameters<IStorage["getConsentRecord"]>) {
    return getConsentRecord(...args);
  }
  async createConsentRecord(...args: Parameters<IStorage["createConsentRecord"]>) {
    return createConsentRecord(...args);
  }
  async updateConsentRecord(...args: Parameters<IStorage["updateConsentRecord"]>) {
    return updateConsentRecord(...args);
  }
  async getVendors(...args: Parameters<IStorage["getVendors"]>) {
    return getVendors(...args);
  }
  async getVendor(...args: Parameters<IStorage["getVendor"]>) {
    return getVendor(...args);
  }
  async createVendor(...args: Parameters<IStorage["createVendor"]>) {
    return createVendor(...args);
  }
  async updateVendor(...args: Parameters<IStorage["updateVendor"]>) {
    return updateVendor(...args);
  }
  async getModuleVendors(...args: Parameters<IStorage["getModuleVendors"]>) {
    return getModuleVendors(...args);
  }
  async getModuleVendor(...args: Parameters<IStorage["getModuleVendor"]>) {
    return getModuleVendor(...args);
  }
  async createModuleVendor(...args: Parameters<IStorage["createModuleVendor"]>) {
    return createModuleVendor(...args);
  }
  async updateModuleVendor(...args: Parameters<IStorage["updateModuleVendor"]>) {
    return updateModuleVendor(...args);
  }
  async deleteModuleVendor(...args: Parameters<IStorage["deleteModuleVendor"]>) {
    return deleteModuleVendor(...args);
  }
  async getModuleVendorAssessments(...args: Parameters<IStorage["getModuleVendorAssessments"]>) {
    return getModuleVendorAssessments(...args);
  }
  async createModuleVendorAssessment(
    ...args: Parameters<IStorage["createModuleVendorAssessment"]>
  ) {
    return createModuleVendorAssessment(...args);
  }
  async updateModuleVendorAssessment(
    ...args: Parameters<IStorage["updateModuleVendorAssessment"]>
  ) {
    return updateModuleVendorAssessment(...args);
  }
  async deleteModuleVendorAssessment(
    ...args: Parameters<IStorage["deleteModuleVendorAssessment"]>
  ) {
    return deleteModuleVendorAssessment(...args);
  }
  async getModuleDataProcessingAgreements(
    ...args: Parameters<IStorage["getModuleDataProcessingAgreements"]>
  ) {
    return getModuleDataProcessingAgreements(...args);
  }
  async createModuleDataProcessingAgreement(
    ...args: Parameters<IStorage["createModuleDataProcessingAgreement"]>
  ) {
    return createModuleDataProcessingAgreement(...args);
  }
  async updateModuleDataProcessingAgreement(
    ...args: Parameters<IStorage["updateModuleDataProcessingAgreement"]>
  ) {
    return updateModuleDataProcessingAgreement(...args);
  }
  async deleteModuleDataProcessingAgreement(
    ...args: Parameters<IStorage["deleteModuleDataProcessingAgreement"]>
  ) {
    return deleteModuleDataProcessingAgreement(...args);
  }
  async getCmsConsentPolicies(...args: Parameters<IStorage["getCmsConsentPolicies"]>) {
    return getCmsConsentPolicies(...args);
  }
  async getCmsConsentPolicy(...args: Parameters<IStorage["getCmsConsentPolicy"]>) {
    return getCmsConsentPolicy(...args);
  }
  async createCmsConsentPolicy(...args: Parameters<IStorage["createCmsConsentPolicy"]>) {
    return createCmsConsentPolicy(...args);
  }
  async updateCmsConsentPolicy(...args: Parameters<IStorage["updateCmsConsentPolicy"]>) {
    return updateCmsConsentPolicy(...args);
  }
  async deleteCmsConsentPolicy(...args: Parameters<IStorage["deleteCmsConsentPolicy"]>) {
    return deleteCmsConsentPolicy(...args);
  }
  async getCmsCookieCategories(...args: Parameters<IStorage["getCmsCookieCategories"]>) {
    return getCmsCookieCategories(...args);
  }
  async createCmsCookieCategory(...args: Parameters<IStorage["createCmsCookieCategory"]>) {
    return createCmsCookieCategory(...args);
  }
  async updateCmsCookieCategory(...args: Parameters<IStorage["updateCmsCookieCategory"]>) {
    return updateCmsCookieCategory(...args);
  }
  async deleteCmsCookieCategory(...args: Parameters<IStorage["deleteCmsCookieCategory"]>) {
    return deleteCmsCookieCategory(...args);
  }
  async getCmsBannerConfigurations(...args: Parameters<IStorage["getCmsBannerConfigurations"]>) {
    return getCmsBannerConfigurations(...args);
  }
  async getActiveCmsBannerConfiguration(
    ...args: Parameters<IStorage["getActiveCmsBannerConfiguration"]>
  ) {
    return getActiveCmsBannerConfiguration(...args);
  }
  async createCmsBannerConfiguration(
    ...args: Parameters<IStorage["createCmsBannerConfiguration"]>
  ) {
    return createCmsBannerConfiguration(...args);
  }
  async updateCmsBannerConfiguration(
    ...args: Parameters<IStorage["updateCmsBannerConfiguration"]>
  ) {
    return updateCmsBannerConfiguration(...args);
  }
  async deleteCmsBannerConfiguration(
    ...args: Parameters<IStorage["deleteCmsBannerConfiguration"]>
  ) {
    return deleteCmsBannerConfiguration(...args);
  }
  async getCmsConsentRecords(...args: Parameters<IStorage["getCmsConsentRecords"]>) {
    return getCmsConsentRecords(...args);
  }
  async createCmsConsentRecord(...args: Parameters<IStorage["createCmsConsentRecord"]>) {
    return createCmsConsentRecord(...args);
  }
  async getDashboardMetrics(...args: Parameters<IStorage["getDashboardMetrics"]>) {
    return getDashboardMetrics(...args);
  }
  async createDashboardMetric(...args: Parameters<IStorage["createDashboardMetric"]>) {
    return createDashboardMetric(...args);
  }
  async upsertDashboardMetric(...args: Parameters<IStorage["upsertDashboardMetric"]>) {
    return upsertDashboardMetric(...args);
  }
  async getComplianceScores(...args: Parameters<IStorage["getComplianceScores"]>) {
    return getComplianceScores(...args);
  }
  async createComplianceScore(...args: Parameters<IStorage["createComplianceScore"]>) {
    return createComplianceScore(...args);
  }
  async upsertComplianceScore(...args: Parameters<IStorage["upsertComplianceScore"]>) {
    return upsertComplianceScore(...args);
  }
  async getDashboardExports(...args: Parameters<IStorage["getDashboardExports"]>) {
    return getDashboardExports(...args);
  }
  async getDashboardExport(...args: Parameters<IStorage["getDashboardExport"]>) {
    return getDashboardExport(...args);
  }
  async createDashboardExport(...args: Parameters<IStorage["createDashboardExport"]>) {
    return createDashboardExport(...args);
  }
  async updateDashboardExport(...args: Parameters<IStorage["updateDashboardExport"]>) {
    return updateDashboardExport(...args);
  }
  async deleteDashboardExport(...args: Parameters<IStorage["deleteDashboardExport"]>) {
    return deleteDashboardExport(...args);
  }
  async getAiSystems(...args: Parameters<IStorage["getAiSystems"]>) {
    return getAiSystems(...args);
  }
  async getAiSystem(...args: Parameters<IStorage["getAiSystem"]>) {
    return getAiSystem(...args);
  }
  async createAiSystem(...args: Parameters<IStorage["createAiSystem"]>) {
    return createAiSystem(...args);
  }
  async updateAiSystem(...args: Parameters<IStorage["updateAiSystem"]>) {
    return updateAiSystem(...args);
  }
  async deleteAiSystem(...args: Parameters<IStorage["deleteAiSystem"]>) {
    return deleteAiSystem(...args);
  }
  async getAiAssessments(...args: Parameters<IStorage["getAiAssessments"]>) {
    return getAiAssessments(...args);
  }
  async createAiAssessment(...args: Parameters<IStorage["createAiAssessment"]>) {
    return createAiAssessment(...args);
  }
  async updateAiAssessment(...args: Parameters<IStorage["updateAiAssessment"]>) {
    return updateAiAssessment(...args);
  }
  async deleteAiAssessment(...args: Parameters<IStorage["deleteAiAssessment"]>) {
    return deleteAiAssessment(...args);
  }
  async getBiasTests(...args: Parameters<IStorage["getBiasTests"]>) {
    return getBiasTests(...args);
  }
  async createBiasTest(...args: Parameters<IStorage["createBiasTest"]>) {
    return createBiasTest(...args);
  }
  async updateBiasTest(...args: Parameters<IStorage["updateBiasTest"]>) {
    return updateBiasTest(...args);
  }
  async deleteBiasTest(...args: Parameters<IStorage["deleteBiasTest"]>) {
    return deleteBiasTest(...args);
  }
  async getTrainingDatasets(...args: Parameters<IStorage["getTrainingDatasets"]>) {
    return getTrainingDatasets(...args);
  }
  async createTrainingDataset(...args: Parameters<IStorage["createTrainingDataset"]>) {
    return createTrainingDataset(...args);
  }
  async updateTrainingDataset(...args: Parameters<IStorage["updateTrainingDataset"]>) {
    return updateTrainingDataset(...args);
  }
  async deleteTrainingDataset(...args: Parameters<IStorage["deleteTrainingDataset"]>) {
    return deleteTrainingDataset(...args);
  }
  async getAiRiskAssessments(...args: Parameters<IStorage["getAiRiskAssessments"]>) {
    return getAiRiskAssessments(...args);
  }
  async getAiRiskAssessment(...args: Parameters<IStorage["getAiRiskAssessment"]>) {
    return getAiRiskAssessment(...args);
  }
  async createAiRiskAssessment(...args: Parameters<IStorage["createAiRiskAssessment"]>) {
    return createAiRiskAssessment(...args);
  }
  async updateAiRiskAssessment(...args: Parameters<IStorage["updateAiRiskAssessment"]>) {
    return updateAiRiskAssessment(...args);
  }
  async deleteAiRiskAssessment(...args: Parameters<IStorage["deleteAiRiskAssessment"]>) {
    return deleteAiRiskAssessment(...args);
  }
  async getAiGovernancePolicies(...args: Parameters<IStorage["getAiGovernancePolicies"]>) {
    return getAiGovernancePolicies(...args);
  }
  async getAiGovernancePolicy(...args: Parameters<IStorage["getAiGovernancePolicy"]>) {
    return getAiGovernancePolicy(...args);
  }
  async createAiGovernancePolicy(...args: Parameters<IStorage["createAiGovernancePolicy"]>) {
    return createAiGovernancePolicy(...args);
  }
  async updateAiGovernancePolicy(...args: Parameters<IStorage["updateAiGovernancePolicy"]>) {
    return updateAiGovernancePolicy(...args);
  }
  async deleteAiGovernancePolicy(...args: Parameters<IStorage["deleteAiGovernancePolicy"]>) {
    return deleteAiGovernancePolicy(...args);
  }
  async getAiConversations(...args: Parameters<IStorage["getAiConversations"]>) {
    return getAiConversations(...args);
  }
  async getAiConversation(...args: Parameters<IStorage["getAiConversation"]>) {
    return getAiConversation(...args);
  }
  async createAiConversation(...args: Parameters<IStorage["createAiConversation"]>) {
    return createAiConversation(...args);
  }
  async updateAiConversation(...args: Parameters<IStorage["updateAiConversation"]>) {
    return updateAiConversation(...args);
  }
  async deleteAiConversation(...args: Parameters<IStorage["deleteAiConversation"]>) {
    return deleteAiConversation(...args);
  }
  async getAiMessages(...args: Parameters<IStorage["getAiMessages"]>) {
    return getAiMessages(...args);
  }
  async createAiMessage(...args: Parameters<IStorage["createAiMessage"]>) {
    return createAiMessage(...args);
  }
  async getReports(...args: Parameters<IStorage["getReports"]>) {
    return getReports(...args);
  }
  async getReport(...args: Parameters<IStorage["getReport"]>) {
    return getReport(...args);
  }
  async createReport(...args: Parameters<IStorage["createReport"]>) {
    return createReport(...args);
  }
  async updateReport(...args: Parameters<IStorage["updateReport"]>) {
    return updateReport(...args);
  }
  async deleteReport(...args: Parameters<IStorage["deleteReport"]>) {
    return deleteReport(...args);
  }
  async getRegulatoryHierarchyByOrg(...args: Parameters<IStorage["getRegulatoryHierarchyByOrg"]>) {
    return getRegulatoryHierarchyByOrg(...args);
  }
  async getRegulatoryHierarchyByLevel(
    ...args: Parameters<IStorage["getRegulatoryHierarchyByLevel"]>
  ) {
    return getRegulatoryHierarchyByLevel(...args);
  }
  async createRegulatoryHierarchy(...args: Parameters<IStorage["createRegulatoryHierarchy"]>) {
    return createRegulatoryHierarchy(...args);
  }
  async seedRegulatoryHierarchy(...args: Parameters<IStorage["seedRegulatoryHierarchy"]>) {
    return seedRegulatoryHierarchy(...args);
  }
  async getLegalBasisJustifications(...args: Parameters<IStorage["getLegalBasisJustifications"]>) {
    return getLegalBasisJustifications(...args);
  }
  async getLegalBasisJustificationById(
    ...args: Parameters<IStorage["getLegalBasisJustificationById"]>
  ) {
    return getLegalBasisJustificationById(...args);
  }
  async createLegalBasisJustification(
    ...args: Parameters<IStorage["createLegalBasisJustification"]>
  ) {
    return createLegalBasisJustification(...args);
  }
  async updateLegalBasisJustification(
    ...args: Parameters<IStorage["updateLegalBasisJustification"]>
  ) {
    return updateLegalBasisJustification(...args);
  }
  async getLegitimateInterestAssessments(
    ...args: Parameters<IStorage["getLegitimateInterestAssessments"]>
  ) {
    return getLegitimateInterestAssessments(...args);
  }
  async getLegitimateInterestAssessmentById(
    ...args: Parameters<IStorage["getLegitimateInterestAssessmentById"]>
  ) {
    return getLegitimateInterestAssessmentById(...args);
  }
  async createLegitimateInterestAssessment(
    ...args: Parameters<IStorage["createLegitimateInterestAssessment"]>
  ) {
    return createLegitimateInterestAssessment(...args);
  }
  async updateLegitimateInterestAssessment(
    ...args: Parameters<IStorage["updateLegitimateInterestAssessment"]>
  ) {
    return updateLegitimateInterestAssessment(...args);
  }
  async getRegulatoryCrossReferences(
    ...args: Parameters<IStorage["getRegulatoryCrossReferences"]>
  ) {
    return getRegulatoryCrossReferences(...args);
  }
  async getRegulatoryCrossReferencesByRegulation(
    ...args: Parameters<IStorage["getRegulatoryCrossReferencesByRegulation"]>
  ) {
    return getRegulatoryCrossReferencesByRegulation(...args);
  }
  async createRegulatoryCrossReference(
    ...args: Parameters<IStorage["createRegulatoryCrossReference"]>
  ) {
    return createRegulatoryCrossReference(...args);
  }
  async seedRegulatoryCrossReferences(
    ...args: Parameters<IStorage["seedRegulatoryCrossReferences"]>
  ) {
    return seedRegulatoryCrossReferences(...args);
  }
  async getEnterpriseControls(...args: Parameters<IStorage["getEnterpriseControls"]>) {
    return getEnterpriseControls(...args);
  }
  async getEnterpriseControlById(...args: Parameters<IStorage["getEnterpriseControlById"]>) {
    return getEnterpriseControlById(...args);
  }
  async createEnterpriseControl(...args: Parameters<IStorage["createEnterpriseControl"]>) {
    return createEnterpriseControl(...args);
  }
  async updateEnterpriseControl(...args: Parameters<IStorage["updateEnterpriseControl"]>) {
    return updateEnterpriseControl(...args);
  }
  async seedEnterpriseControls(...args: Parameters<IStorage["seedEnterpriseControls"]>) {
    return seedEnterpriseControls(...args);
  }
  async getBreachIncidents(...args: Parameters<IStorage["getBreachIncidents"]>) {
    return getBreachIncidents(...args);
  }
  async getBreachIncidentById(...args: Parameters<IStorage["getBreachIncidentById"]>) {
    return getBreachIncidentById(...args);
  }
  async createBreachIncident(...args: Parameters<IStorage["createBreachIncident"]>) {
    return createBreachIncident(...args);
  }
  async updateBreachIncident(...args: Parameters<IStorage["updateBreachIncident"]>) {
    return updateBreachIncident(...args);
  }
  async getBreachNotificationRequirements(
    ...args: Parameters<IStorage["getBreachNotificationRequirements"]>
  ) {
    return getBreachNotificationRequirements(...args);
  }
  async getBreachNotificationRequirementsByJurisdiction(
    ...args: Parameters<IStorage["getBreachNotificationRequirementsByJurisdiction"]>
  ) {
    return getBreachNotificationRequirementsByJurisdiction(...args);
  }
  async seedBreachNotificationRequirements(
    ...args: Parameters<IStorage["seedBreachNotificationRequirements"]>
  ) {
    return seedBreachNotificationRequirements(...args);
  }
  async getConsentPreferences(...args: Parameters<IStorage["getConsentPreferences"]>) {
    return getConsentPreferences(...args);
  }
  async getConsentPreferenceByDataSubject(
    ...args: Parameters<IStorage["getConsentPreferenceByDataSubject"]>
  ) {
    return getConsentPreferenceByDataSubject(...args);
  }
  async getConsentPreferenceById(...args: Parameters<IStorage["getConsentPreferenceById"]>) {
    return getConsentPreferenceById(...args);
  }
  async createConsentPreference(...args: Parameters<IStorage["createConsentPreference"]>) {
    return createConsentPreference(...args);
  }
  async updateConsentPreference(...args: Parameters<IStorage["updateConsentPreference"]>) {
    return updateConsentPreference(...args);
  }
  async getCookieScans(...args: Parameters<IStorage["getCookieScans"]>) {
    return getCookieScans(...args);
  }
  async createCookieScan(...args: Parameters<IStorage["createCookieScan"]>) {
    return createCookieScan(...args);
  }
  async getConsentIntegrations(...args: Parameters<IStorage["getConsentIntegrations"]>) {
    return getConsentIntegrations(...args);
  }
  async createConsentIntegration(...args: Parameters<IStorage["createConsentIntegration"]>) {
    return createConsentIntegration(...args);
  }
  async updateConsentIntegration(...args: Parameters<IStorage["updateConsentIntegration"]>) {
    return updateConsentIntegration(...args);
  }
  async getConsentActivityLog(...args: Parameters<IStorage["getConsentActivityLog"]>) {
    return getConsentActivityLog(...args);
  }
  async createConsentActivityLog(...args: Parameters<IStorage["createConsentActivityLog"]>) {
    return createConsentActivityLog(...args);
  }
  async seedConsentHubData(...args: Parameters<IStorage["seedConsentHubData"]>) {
    return seedConsentHubData(...args);
  }
  async getPolicyTemplates(...args: Parameters<IStorage["getPolicyTemplates"]>) {
    return getPolicyTemplates(...args);
  }
  async getPolicyTemplate(...args: Parameters<IStorage["getPolicyTemplate"]>) {
    return getPolicyTemplate(...args);
  }
  async createPolicyTemplate(...args: Parameters<IStorage["createPolicyTemplate"]>) {
    return createPolicyTemplate(...args);
  }
  async updatePolicyTemplate(...args: Parameters<IStorage["updatePolicyTemplate"]>) {
    return updatePolicyTemplate(...args);
  }
  async deletePolicyTemplate(...args: Parameters<IStorage["deletePolicyTemplate"]>) {
    return deletePolicyTemplate(...args);
  }
  async getPolicyDrafts(...args: Parameters<IStorage["getPolicyDrafts"]>) {
    return getPolicyDrafts(...args);
  }
  async getPolicyDraft(...args: Parameters<IStorage["getPolicyDraft"]>) {
    return getPolicyDraft(...args);
  }
  async createPolicyDraft(...args: Parameters<IStorage["createPolicyDraft"]>) {
    return createPolicyDraft(...args);
  }
  async updatePolicyDraft(...args: Parameters<IStorage["updatePolicyDraft"]>) {
    return updatePolicyDraft(...args);
  }
  async deletePolicyDraft(...args: Parameters<IStorage["deletePolicyDraft"]>) {
    return deletePolicyDraft(...args);
  }
  async getPolicyVersionHistory(...args: Parameters<IStorage["getPolicyVersionHistory"]>) {
    return getPolicyVersionHistory(...args);
  }
  async createPolicyVersionHistory(...args: Parameters<IStorage["createPolicyVersionHistory"]>) {
    return createPolicyVersionHistory(...args);
  }
  async createPolicyReturning(...args: Parameters<IStorage["createPolicyReturning"]>) {
    return createPolicyReturning(...args);
  }
  async getComplianceWorkbookProgress(
    ...args: Parameters<IStorage["getComplianceWorkbookProgress"]>
  ) {
    return getComplianceWorkbookProgress(...args);
  }
  async getAllComplianceWorkbookProgress(
    ...args: Parameters<IStorage["getAllComplianceWorkbookProgress"]>
  ) {
    return getAllComplianceWorkbookProgress(...args);
  }
  async getUserProgress(...args: Parameters<IStorage["getUserProgress"]>) {
    return getUserProgress(...args);
  }
  async getUserAllProgress(...args: Parameters<IStorage["getUserAllProgress"]>) {
    return getUserAllProgress(...args);
  }
  async createComplianceWorkbookProgress(
    ...args: Parameters<IStorage["createComplianceWorkbookProgress"]>
  ) {
    return createComplianceWorkbookProgress(...args);
  }
  async updateComplianceWorkbookProgress(
    ...args: Parameters<IStorage["updateComplianceWorkbookProgress"]>
  ) {
    return updateComplianceWorkbookProgress(...args);
  }
  async deleteComplianceWorkbookProgress(
    ...args: Parameters<IStorage["deleteComplianceWorkbookProgress"]>
  ) {
    return deleteComplianceWorkbookProgress(...args);
  }
  async getComplianceChecklistItem(...args: Parameters<IStorage["getComplianceChecklistItem"]>) {
    return getComplianceChecklistItem(...args);
  }
  async getChecklistItems(...args: Parameters<IStorage["getChecklistItems"]>) {
    return getChecklistItems(...args);
  }
  async createComplianceChecklistItem(
    ...args: Parameters<IStorage["createComplianceChecklistItem"]>
  ) {
    return createComplianceChecklistItem(...args);
  }
  async createBulkComplianceChecklistItems(
    ...args: Parameters<IStorage["createBulkComplianceChecklistItems"]>
  ) {
    return createBulkComplianceChecklistItems(...args);
  }
  async updateComplianceChecklistItem(
    ...args: Parameters<IStorage["updateComplianceChecklistItem"]>
  ) {
    return updateComplianceChecklistItem(...args);
  }
  async deleteComplianceChecklistItem(
    ...args: Parameters<IStorage["deleteComplianceChecklistItem"]>
  ) {
    return deleteComplianceChecklistItem(...args);
  }
  async deleteChecklistItemsByContent(
    ...args: Parameters<IStorage["deleteChecklistItemsByContent"]>
  ) {
    return deleteChecklistItemsByContent(...args);
  }
  async getResellerPartners(...args: Parameters<IStorage["getResellerPartners"]>) {
    return getResellerPartners(...args);
  }
  async getResellerPartnerByCode(...args: Parameters<IStorage["getResellerPartnerByCode"]>) {
    return getResellerPartnerByCode(...args);
  }
  async getResellerPartnerByUserId(...args: Parameters<IStorage["getResellerPartnerByUserId"]>) {
    return getResellerPartnerByUserId(...args);
  }
  async createResellerPartner(...args: Parameters<IStorage["createResellerPartner"]>) {
    return createResellerPartner(...args);
  }
  async getResellerClientSubmissions(
    ...args: Parameters<IStorage["getResellerClientSubmissions"]>
  ) {
    return getResellerClientSubmissions(...args);
  }
  async getResellerClientSubmission(...args: Parameters<IStorage["getResellerClientSubmission"]>) {
    return getResellerClientSubmission(...args);
  }
  async getResellerClientSubmissionsByPartner(
    ...args: Parameters<IStorage["getResellerClientSubmissionsByPartner"]>
  ) {
    return getResellerClientSubmissionsByPartner(...args);
  }
  async createResellerClientSubmission(
    ...args: Parameters<IStorage["createResellerClientSubmission"]>
  ) {
    return createResellerClientSubmission(...args);
  }
  async updateResellerClientSubmission(
    ...args: Parameters<IStorage["updateResellerClientSubmission"]>
  ) {
    return updateResellerClientSubmission(...args);
  }
  async getResellerPartner(...args: Parameters<IStorage["getResellerPartner"]>) {
    return getResellerPartner(...args);
  }
  async updateResellerPartner(...args: Parameters<IStorage["updateResellerPartner"]>) {
    return updateResellerPartner(...args);
  }
  async getPartnerCommissions(...args: Parameters<IStorage["getPartnerCommissions"]>) {
    return getPartnerCommissions(...args);
  }
  async createPartnerCommission(...args: Parameters<IStorage["createPartnerCommission"]>) {
    return createPartnerCommission(...args);
  }
  async updateCommissionStatus(...args: Parameters<IStorage["updateCommissionStatus"]>) {
    return updateCommissionStatus(...args);
  }
  async getPartnerDealsByPartner(...args: Parameters<IStorage["getPartnerDealsByPartner"]>) {
    return getPartnerDealsByPartner(...args);
  }
  async createPartnerDeal(...args: Parameters<IStorage["createPartnerDeal"]>) {
    return createPartnerDeal(...args);
  }
  async getPartnerTierHistory(...args: Parameters<IStorage["getPartnerTierHistory"]>) {
    return getPartnerTierHistory(...args);
  }
  async createTierHistoryEntry(...args: Parameters<IStorage["createTierHistoryEntry"]>) {
    return createTierHistoryEntry(...args);
  }
  async getPartnerPerformanceSnapshots(
    ...args: Parameters<IStorage["getPartnerPerformanceSnapshots"]>
  ) {
    return getPartnerPerformanceSnapshots(...args);
  }
  async createPerformanceSnapshot(...args: Parameters<IStorage["createPerformanceSnapshot"]>) {
    return createPerformanceSnapshot(...args);
  }
  async updateResellerPartnerTier(...args: Parameters<IStorage["updateResellerPartnerTier"]>) {
    return updateResellerPartnerTier(...args);
  }
  async getMdfRequestsByPartner(...args: Parameters<IStorage["getMdfRequestsByPartner"]>) {
    return getMdfRequestsByPartner(...args);
  }
  async getMdfRequest(...args: Parameters<IStorage["getMdfRequest"]>) {
    return getMdfRequest(...args);
  }
  async createMdfRequest(...args: Parameters<IStorage["createMdfRequest"]>) {
    return createMdfRequest(...args);
  }
  async updateMdfRequest(...args: Parameters<IStorage["updateMdfRequest"]>) {
    return updateMdfRequest(...args);
  }
  async getPartnerSpecializations(...args: Parameters<IStorage["getPartnerSpecializations"]>) {
    return getPartnerSpecializations(...args);
  }
  async createPartnerSpecialization(...args: Parameters<IStorage["createPartnerSpecialization"]>) {
    return createPartnerSpecialization(...args);
  }
  async updatePartnerSpecialization(...args: Parameters<IStorage["updatePartnerSpecialization"]>) {
    return updatePartnerSpecialization(...args);
  }
  async getQbrSessionsByPartner(...args: Parameters<IStorage["getQbrSessionsByPartner"]>) {
    return getQbrSessionsByPartner(...args);
  }
  async getQbrSession(...args: Parameters<IStorage["getQbrSession"]>) {
    return getQbrSession(...args);
  }
  async createQbrSession(...args: Parameters<IStorage["createQbrSession"]>) {
    return createQbrSession(...args);
  }
  async updateQbrSession(...args: Parameters<IStorage["updateQbrSession"]>) {
    return updateQbrSession(...args);
  }
  async getPartnerMdfBudget(...args: Parameters<IStorage["getPartnerMdfBudget"]>) {
    return getPartnerMdfBudget(...args);
  }
  async upsertPartnerMdfBudget(...args: Parameters<IStorage["upsertPartnerMdfBudget"]>) {
    return upsertPartnerMdfBudget(...args);
  }
  async getPartnerEscalations(...args: Parameters<IStorage["getPartnerEscalations"]>) {
    return getPartnerEscalations(...args);
  }
  async getPartnerEscalation(...args: Parameters<IStorage["getPartnerEscalation"]>) {
    return getPartnerEscalation(...args);
  }
  async createPartnerEscalation(...args: Parameters<IStorage["createPartnerEscalation"]>) {
    return createPartnerEscalation(...args);
  }
  async updatePartnerEscalation(...args: Parameters<IStorage["updatePartnerEscalation"]>) {
    return updatePartnerEscalation(...args);
  }
  async resolvePartnerEscalation(...args: Parameters<IStorage["resolvePartnerEscalation"]>) {
    return resolvePartnerEscalation(...args);
  }
  async getPartnerEscalationMetrics(...args: Parameters<IStorage["getPartnerEscalationMetrics"]>) {
    return getPartnerEscalationMetrics(...args);
  }
  async getRegulatoryUpdateAcknowledgements(
    ...args: Parameters<IStorage["getRegulatoryUpdateAcknowledgements"]>
  ) {
    return getRegulatoryUpdateAcknowledgements(...args);
  }
  async getRegulatoryUpdateAcknowledgementsByFramework(
    ...args: Parameters<IStorage["getRegulatoryUpdateAcknowledgementsByFramework"]>
  ) {
    return getRegulatoryUpdateAcknowledgementsByFramework(...args);
  }
  async createRegulatoryUpdateAcknowledgement(
    ...args: Parameters<IStorage["createRegulatoryUpdateAcknowledgement"]>
  ) {
    return createRegulatoryUpdateAcknowledgement(...args);
  }
  async getResellerManagedClients(...args: Parameters<IStorage["getResellerManagedClients"]>) {
    return getResellerManagedClients(...args);
  }
  async getResellerManagedClient(...args: Parameters<IStorage["getResellerManagedClient"]>) {
    return getResellerManagedClient(...args);
  }
  async createResellerManagedClient(...args: Parameters<IStorage["createResellerManagedClient"]>) {
    return createResellerManagedClient(...args);
  }
  async updateResellerManagedClient(...args: Parameters<IStorage["updateResellerManagedClient"]>) {
    return updateResellerManagedClient(...args);
  }
  async deleteResellerManagedClient(...args: Parameters<IStorage["deleteResellerManagedClient"]>) {
    return deleteResellerManagedClient(...args);
  }
  async getResellerOnboardingProgress(
    ...args: Parameters<IStorage["getResellerOnboardingProgress"]>
  ) {
    return getResellerOnboardingProgress(...args);
  }
  async getResellerOnboardingProgressItem(
    ...args: Parameters<IStorage["getResellerOnboardingProgressItem"]>
  ) {
    return getResellerOnboardingProgressItem(...args);
  }
  async createResellerOnboardingProgress(
    ...args: Parameters<IStorage["createResellerOnboardingProgress"]>
  ) {
    return createResellerOnboardingProgress(...args);
  }
  async updateResellerOnboardingProgress(
    ...args: Parameters<IStorage["updateResellerOnboardingProgress"]>
  ) {
    return updateResellerOnboardingProgress(...args);
  }
  async deleteResellerOnboardingProgress(
    ...args: Parameters<IStorage["deleteResellerOnboardingProgress"]>
  ) {
    return deleteResellerOnboardingProgress(...args);
  }
  async upsertResellerOnboardingProgress(
    ...args: Parameters<IStorage["upsertResellerOnboardingProgress"]>
  ) {
    return upsertResellerOnboardingProgress(...args);
  }
  async getResellerGovernanceConfigs(
    ...args: Parameters<IStorage["getResellerGovernanceConfigs"]>
  ) {
    return getResellerGovernanceConfigs(...args);
  }
  async getResellerGovernanceConfig(...args: Parameters<IStorage["getResellerGovernanceConfig"]>) {
    return getResellerGovernanceConfig(...args);
  }
  async getActiveResellerGovernanceConfig(
    ...args: Parameters<IStorage["getActiveResellerGovernanceConfig"]>
  ) {
    return getActiveResellerGovernanceConfig(...args);
  }
  async createResellerGovernanceConfig(
    ...args: Parameters<IStorage["createResellerGovernanceConfig"]>
  ) {
    return createResellerGovernanceConfig(...args);
  }
  async updateResellerGovernanceConfig(
    ...args: Parameters<IStorage["updateResellerGovernanceConfig"]>
  ) {
    return updateResellerGovernanceConfig(...args);
  }
  async getResellerClientHealthSnapshots(
    ...args: Parameters<IStorage["getResellerClientHealthSnapshots"]>
  ) {
    return getResellerClientHealthSnapshots(...args);
  }
  async getResellerClientHealthSnapshot(
    ...args: Parameters<IStorage["getResellerClientHealthSnapshot"]>
  ) {
    return getResellerClientHealthSnapshot(...args);
  }
  async getLatestResellerClientHealthSnapshot(
    ...args: Parameters<IStorage["getLatestResellerClientHealthSnapshot"]>
  ) {
    return getLatestResellerClientHealthSnapshot(...args);
  }
  async createResellerClientHealthSnapshot(
    ...args: Parameters<IStorage["createResellerClientHealthSnapshot"]>
  ) {
    return createResellerClientHealthSnapshot(...args);
  }
  async getResellerAuditorAccessList(
    ...args: Parameters<IStorage["getResellerAuditorAccessList"]>
  ) {
    return getResellerAuditorAccessList(...args);
  }
  async getResellerAuditorAccess(...args: Parameters<IStorage["getResellerAuditorAccess"]>) {
    return getResellerAuditorAccess(...args);
  }
  async createResellerAuditorAccess(...args: Parameters<IStorage["createResellerAuditorAccess"]>) {
    return createResellerAuditorAccess(...args);
  }
  async updateResellerAuditorAccess(...args: Parameters<IStorage["updateResellerAuditorAccess"]>) {
    return updateResellerAuditorAccess(...args);
  }
  async revokeResellerAuditorAccess(...args: Parameters<IStorage["revokeResellerAuditorAccess"]>) {
    return revokeResellerAuditorAccess(...args);
  }
  async getResellerAuditorActivity(...args: Parameters<IStorage["getResellerAuditorActivity"]>) {
    return getResellerAuditorActivity(...args);
  }
  async getResellerAuditorActivityByAccess(
    ...args: Parameters<IStorage["getResellerAuditorActivityByAccess"]>
  ) {
    return getResellerAuditorActivityByAccess(...args);
  }
  async createResellerAuditorActivity(
    ...args: Parameters<IStorage["createResellerAuditorActivity"]>
  ) {
    return createResellerAuditorActivity(...args);
  }
  async getJourneyProgressByOrg(...args: Parameters<IStorage["getJourneyProgressByOrg"]>) {
    return getJourneyProgressByOrg(...args);
  }
  async createJourneyProgress(...args: Parameters<IStorage["createJourneyProgress"]>) {
    return createJourneyProgress(...args);
  }
  async updateJourneyProgress(...args: Parameters<IStorage["updateJourneyProgress"]>) {
    return updateJourneyProgress(...args);
  }
  async completeJourneyStep(...args: Parameters<IStorage["completeJourneyStep"]>) {
    return completeJourneyStep(...args);
  }
  async getJourneyStepCompletions(...args: Parameters<IStorage["getJourneyStepCompletions"]>) {
    return getJourneyStepCompletions(...args);
  }
  async createEcosystemSyncRun(...args: Parameters<IStorage["createEcosystemSyncRun"]>) {
    return createEcosystemSyncRun(...args);
  }
  async updateEcosystemSyncRun(...args: Parameters<IStorage["updateEcosystemSyncRun"]>) {
    return updateEcosystemSyncRun(...args);
  }
  async getLatestEcosystemSyncRun(...args: Parameters<IStorage["getLatestEcosystemSyncRun"]>) {
    return getLatestEcosystemSyncRun(...args);
  }
  async getEcosystemSyncRun(...args: Parameters<IStorage["getEcosystemSyncRun"]>) {
    return getEcosystemSyncRun(...args);
  }
  async getEcosystemSyncRuns(...args: Parameters<IStorage["getEcosystemSyncRuns"]>) {
    return getEcosystemSyncRuns(...args);
  }
  async createSyncFinding(...args: Parameters<IStorage["createSyncFinding"]>) {
    return createSyncFinding(...args);
  }
  async getUnresolvedSyncFindings(...args: Parameters<IStorage["getUnresolvedSyncFindings"]>) {
    return getUnresolvedSyncFindings(...args);
  }
  async getSyncFindingsBySyncRun(...args: Parameters<IStorage["getSyncFindingsBySyncRun"]>) {
    return getSyncFindingsBySyncRun(...args);
  }
  async resolveSyncFinding(...args: Parameters<IStorage["resolveSyncFinding"]>) {
    return resolveSyncFinding(...args);
  }
  async getSyncFinding(...args: Parameters<IStorage["getSyncFinding"]>) {
    return getSyncFinding(...args);
  }
  async getIxbrlWhitePapers(...args: Parameters<IStorage["getIxbrlWhitePapers"]>) {
    return getIxbrlWhitePapers(...args);
  }
  async getIxbrlWhitePaper(...args: Parameters<IStorage["getIxbrlWhitePaper"]>) {
    return getIxbrlWhitePaper(...args);
  }
  async createIxbrlWhitePaper(...args: Parameters<IStorage["createIxbrlWhitePaper"]>) {
    return createIxbrlWhitePaper(...args);
  }
  async updateIxbrlWhitePaper(...args: Parameters<IStorage["updateIxbrlWhitePaper"]>) {
    return updateIxbrlWhitePaper(...args);
  }
  async getIxbrlValidationResults(...args: Parameters<IStorage["getIxbrlValidationResults"]>) {
    return getIxbrlValidationResults(...args);
  }
  async createIxbrlValidationResult(...args: Parameters<IStorage["createIxbrlValidationResult"]>) {
    return createIxbrlValidationResult(...args);
  }
  async deleteIxbrlValidationResults(
    ...args: Parameters<IStorage["deleteIxbrlValidationResults"]>
  ) {
    return deleteIxbrlValidationResults(...args);
  }
  async deleteIxbrlWhitePaper(...args: Parameters<IStorage["deleteIxbrlWhitePaper"]>) {
    return deleteIxbrlWhitePaper(...args);
  }
  async getIxbrlValidationRuns(...args: Parameters<IStorage["getIxbrlValidationRuns"]>) {
    return getIxbrlValidationRuns(...args);
  }
  async getIxbrlValidationRun(...args: Parameters<IStorage["getIxbrlValidationRun"]>) {
    return getIxbrlValidationRun(...args);
  }
  async createIxbrlValidationRun(...args: Parameters<IStorage["createIxbrlValidationRun"]>) {
    return createIxbrlValidationRun(...args);
  }
  async updateIxbrlValidationRun(...args: Parameters<IStorage["updateIxbrlValidationRun"]>) {
    return updateIxbrlValidationRun(...args);
  }
  async getValidationHistory(...args: Parameters<IStorage["getValidationHistory"]>) {
    return getValidationHistory(...args);
  }
  async getCarfReports(...args: Parameters<IStorage["getCarfReports"]>) {
    return getCarfReports(...args);
  }
  async getCarfReport(...args: Parameters<IStorage["getCarfReport"]>) {
    return getCarfReport(...args);
  }
  async createCarfReport(...args: Parameters<IStorage["createCarfReport"]>) {
    return createCarfReport(...args);
  }
  async updateCarfReport(...args: Parameters<IStorage["updateCarfReport"]>) {
    return updateCarfReport(...args);
  }
  async getCarfTransactions(...args: Parameters<IStorage["getCarfTransactions"]>) {
    return getCarfTransactions(...args);
  }
  async createCarfTransaction(...args: Parameters<IStorage["createCarfTransaction"]>) {
    return createCarfTransaction(...args);
  }
  async createCarfTransactions(...args: Parameters<IStorage["createCarfTransactions"]>) {
    return createCarfTransactions(...args);
  }
  async getCarfTaxObligations(...args: Parameters<IStorage["getCarfTaxObligations"]>) {
    return getCarfTaxObligations(...args);
  }
  async createCarfTaxObligation(...args: Parameters<IStorage["createCarfTaxObligation"]>) {
    return createCarfTaxObligation(...args);
  }
  async createCarfTaxObligations(...args: Parameters<IStorage["createCarfTaxObligations"]>) {
    return createCarfTaxObligations(...args);
  }
  async updateCarfTaxObligation(...args: Parameters<IStorage["updateCarfTaxObligation"]>) {
    return updateCarfTaxObligation(...args);
  }
  async deleteCarfTaxObligationsByReport(
    ...args: Parameters<IStorage["deleteCarfTaxObligationsByReport"]>
  ) {
    return deleteCarfTaxObligationsByReport(...args);
  }
  async getPartnerBrandingConfig(...args: Parameters<IStorage["getPartnerBrandingConfig"]>) {
    return getPartnerBrandingConfig(...args);
  }
  async upsertPartnerBrandingConfig(...args: Parameters<IStorage["upsertPartnerBrandingConfig"]>) {
    return upsertPartnerBrandingConfig(...args);
  }
  async getMicaObligations(...args: Parameters<IStorage["getMicaObligations"]>) {
    return getMicaObligations(...args);
  }
  async getMicaObligation(...args: Parameters<IStorage["getMicaObligation"]>) {
    return getMicaObligation(...args);
  }
  async createMicaObligation(...args: Parameters<IStorage["createMicaObligation"]>) {
    return createMicaObligation(...args);
  }
  async updateMicaObligation(...args: Parameters<IStorage["updateMicaObligation"]>) {
    return updateMicaObligation(...args);
  }
  async deleteMicaObligation(...args: Parameters<IStorage["deleteMicaObligation"]>) {
    return deleteMicaObligation(...args);
  }
  async getComplianceArtifacts(...args: Parameters<IStorage["getComplianceArtifacts"]>) {
    return getComplianceArtifacts(...args);
  }
  async getComplianceArtifact(...args: Parameters<IStorage["getComplianceArtifact"]>) {
    return getComplianceArtifact(...args);
  }
  async createComplianceArtifact(...args: Parameters<IStorage["createComplianceArtifact"]>) {
    return createComplianceArtifact(...args);
  }
  async updateComplianceArtifact(...args: Parameters<IStorage["updateComplianceArtifact"]>) {
    return updateComplianceArtifact(...args);
  }
  async deleteComplianceArtifact(...args: Parameters<IStorage["deleteComplianceArtifact"]>) {
    return deleteComplianceArtifact(...args);
  }
  async getIctControls(...args: Parameters<IStorage["getIctControls"]>) {
    return getIctControls(...args);
  }
  async getIctControl(...args: Parameters<IStorage["getIctControl"]>) {
    return getIctControl(...args);
  }
  async createIctControl(...args: Parameters<IStorage["createIctControl"]>) {
    return createIctControl(...args);
  }
  async updateIctControl(...args: Parameters<IStorage["updateIctControl"]>) {
    return updateIctControl(...args);
  }
  async deleteIctControl(...args: Parameters<IStorage["deleteIctControl"]>) {
    return deleteIctControl(...args);
  }
  async getTravelRuleTransmissions(...args: Parameters<IStorage["getTravelRuleTransmissions"]>) {
    return getTravelRuleTransmissions(...args);
  }
  async getTravelRuleTransmission(...args: Parameters<IStorage["getTravelRuleTransmission"]>) {
    return getTravelRuleTransmission(...args);
  }
  async createTravelRuleTransmission(
    ...args: Parameters<IStorage["createTravelRuleTransmission"]>
  ) {
    return createTravelRuleTransmission(...args);
  }
  async getComplianceEvents(...args: Parameters<IStorage["getComplianceEvents"]>) {
    return getComplianceEvents(...args);
  }
  async getComplianceEvent(...args: Parameters<IStorage["getComplianceEvent"]>) {
    return getComplianceEvent(...args);
  }
  async createComplianceEvent(...args: Parameters<IStorage["createComplianceEvent"]>) {
    return createComplianceEvent(...args);
  }
  async updateComplianceEvent(...args: Parameters<IStorage["updateComplianceEvent"]>) {
    return updateComplianceEvent(...args);
  }
  async deleteComplianceEvent(...args: Parameters<IStorage["deleteComplianceEvent"]>) {
    return deleteComplianceEvent(...args);
  }
  async getComplianceReminders(...args: Parameters<IStorage["getComplianceReminders"]>) {
    return getComplianceReminders(...args);
  }
  async createComplianceReminder(...args: Parameters<IStorage["createComplianceReminder"]>) {
    return createComplianceReminder(...args);
  }
  async updateComplianceReminder(...args: Parameters<IStorage["updateComplianceReminder"]>) {
    return updateComplianceReminder(...args);
  }
  async deleteComplianceReminder(...args: Parameters<IStorage["deleteComplianceReminder"]>) {
    return deleteComplianceReminder(...args);
  }
  async getBlockchainIntegrations(...args: Parameters<IStorage["getBlockchainIntegrations"]>) {
    return getBlockchainIntegrations(...args);
  }
  async getBlockchainIntegration(...args: Parameters<IStorage["getBlockchainIntegration"]>) {
    return getBlockchainIntegration(...args);
  }
  async createBlockchainIntegration(...args: Parameters<IStorage["createBlockchainIntegration"]>) {
    return createBlockchainIntegration(...args);
  }
  async updateBlockchainIntegration(...args: Parameters<IStorage["updateBlockchainIntegration"]>) {
    return updateBlockchainIntegration(...args);
  }
  async deleteBlockchainIntegration(...args: Parameters<IStorage["deleteBlockchainIntegration"]>) {
    return deleteBlockchainIntegration(...args);
  }
  async getWalletProfiles(...args: Parameters<IStorage["getWalletProfiles"]>) {
    return getWalletProfiles(...args);
  }
  async getWalletProfile(...args: Parameters<IStorage["getWalletProfile"]>) {
    return getWalletProfile(...args);
  }
  async getWalletProfileByAddress(...args: Parameters<IStorage["getWalletProfileByAddress"]>) {
    return getWalletProfileByAddress(...args);
  }
  async createWalletProfile(...args: Parameters<IStorage["createWalletProfile"]>) {
    return createWalletProfile(...args);
  }
  async updateWalletProfile(...args: Parameters<IStorage["updateWalletProfile"]>) {
    return updateWalletProfile(...args);
  }
  async deleteWalletProfile(...args: Parameters<IStorage["deleteWalletProfile"]>) {
    return deleteWalletProfile(...args);
  }
  async getBlockchainRiskEvents(...args: Parameters<IStorage["getBlockchainRiskEvents"]>) {
    return getBlockchainRiskEvents(...args);
  }
  async getBlockchainRiskEvent(...args: Parameters<IStorage["getBlockchainRiskEvent"]>) {
    return getBlockchainRiskEvent(...args);
  }
  async createBlockchainRiskEvent(...args: Parameters<IStorage["createBlockchainRiskEvent"]>) {
    return createBlockchainRiskEvent(...args);
  }
  async updateBlockchainRiskEvent(...args: Parameters<IStorage["updateBlockchainRiskEvent"]>) {
    return updateBlockchainRiskEvent(...args);
  }
  async getRegulatoryAlerts(...args: Parameters<IStorage["getRegulatoryAlerts"]>) {
    return getRegulatoryAlerts(...args);
  }
  async getRegulatoryAlert(...args: Parameters<IStorage["getRegulatoryAlert"]>) {
    return getRegulatoryAlert(...args);
  }
  async getUnreadRegulatoryAlertsCount(
    ...args: Parameters<IStorage["getUnreadRegulatoryAlertsCount"]>
  ) {
    return getUnreadRegulatoryAlertsCount(...args);
  }
  async createRegulatoryAlert(...args: Parameters<IStorage["createRegulatoryAlert"]>) {
    return createRegulatoryAlert(...args);
  }
  async markRegulatoryAlertAsRead(...args: Parameters<IStorage["markRegulatoryAlertAsRead"]>) {
    return markRegulatoryAlertAsRead(...args);
  }
  async getRegulatoryUpdates(...args: Parameters<IStorage["getRegulatoryUpdates"]>) {
    return getRegulatoryUpdates(...args);
  }
  async getRegulatoryUpdate(...args: Parameters<IStorage["getRegulatoryUpdate"]>) {
    return getRegulatoryUpdate(...args);
  }
  async createRegulatoryUpdate(...args: Parameters<IStorage["createRegulatoryUpdate"]>) {
    return createRegulatoryUpdate(...args);
  }
  async updateRegulatoryUpdate(...args: Parameters<IStorage["updateRegulatoryUpdate"]>) {
    return updateRegulatoryUpdate(...args);
  }
  async deleteRegulatoryUpdate(...args: Parameters<IStorage["deleteRegulatoryUpdate"]>) {
    return deleteRegulatoryUpdate(...args);
  }
  async getRegulatorySubscription(...args: Parameters<IStorage["getRegulatorySubscription"]>) {
    return getRegulatorySubscription(...args);
  }
  async getAllRegulatorySubscriptions(
    ...args: Parameters<IStorage["getAllRegulatorySubscriptions"]>
  ) {
    return getAllRegulatorySubscriptions(...args);
  }
  async createRegulatorySubscription(
    ...args: Parameters<IStorage["createRegulatorySubscription"]>
  ) {
    return createRegulatorySubscription(...args);
  }
  async updateRegulatorySubscription(
    ...args: Parameters<IStorage["updateRegulatorySubscription"]>
  ) {
    return updateRegulatorySubscription(...args);
  }
  async upsertRegulatorySubscription(
    ...args: Parameters<IStorage["upsertRegulatorySubscription"]>
  ) {
    return upsertRegulatorySubscription(...args);
  }
  async getRegulatoryImpactAnalysesByUpdate(
    ...args: Parameters<IStorage["getRegulatoryImpactAnalysesByUpdate"]>
  ) {
    return getRegulatoryImpactAnalysesByUpdate(...args);
  }
  async getRegulatoryImpactAnalysis(...args: Parameters<IStorage["getRegulatoryImpactAnalysis"]>) {
    return getRegulatoryImpactAnalysis(...args);
  }
  async getAllRegulatoryImpactAnalyses(
    ...args: Parameters<IStorage["getAllRegulatoryImpactAnalyses"]>
  ) {
    return getAllRegulatoryImpactAnalyses(...args);
  }
  async createRegulatoryImpactAnalysis(
    ...args: Parameters<IStorage["createRegulatoryImpactAnalysis"]>
  ) {
    return createRegulatoryImpactAnalysis(...args);
  }
  async updateRegulatoryImpactAnalysis(
    ...args: Parameters<IStorage["updateRegulatoryImpactAnalysis"]>
  ) {
    return updateRegulatoryImpactAnalysis(...args);
  }
  async deleteRegulatoryImpactAnalysis(
    ...args: Parameters<IStorage["deleteRegulatoryImpactAnalysis"]>
  ) {
    return deleteRegulatoryImpactAnalysis(...args);
  }
  async seedRegulatoryUpdates(...args: Parameters<IStorage["seedRegulatoryUpdates"]>) {
    return seedRegulatoryUpdates(...args);
  }
  async getReadinessPaths(...args: Parameters<IStorage["getReadinessPaths"]>) {
    return getReadinessPaths(...args);
  }
  async getReadinessPath(...args: Parameters<IStorage["getReadinessPath"]>) {
    return getReadinessPath(...args);
  }
  async createReadinessPath(...args: Parameters<IStorage["createReadinessPath"]>) {
    return createReadinessPath(...args);
  }
  async updateReadinessPath(...args: Parameters<IStorage["updateReadinessPath"]>) {
    return updateReadinessPath(...args);
  }
  async getComplianceProcesses(...args: Parameters<IStorage["getComplianceProcesses"]>) {
    return getComplianceProcesses(...args);
  }
  async getComplianceProcess(...args: Parameters<IStorage["getComplianceProcess"]>) {
    return getComplianceProcess(...args);
  }
  async createComplianceProcess(...args: Parameters<IStorage["createComplianceProcess"]>) {
    return createComplianceProcess(...args);
  }
  async updateComplianceProcess(...args: Parameters<IStorage["updateComplianceProcess"]>) {
    return updateComplianceProcess(...args);
  }
  async getAuditReadinessScores(...args: Parameters<IStorage["getAuditReadinessScores"]>) {
    return getAuditReadinessScores(...args);
  }
  async getAuditReadinessScore(...args: Parameters<IStorage["getAuditReadinessScore"]>) {
    return getAuditReadinessScore(...args);
  }
  async createAuditReadinessScore(...args: Parameters<IStorage["createAuditReadinessScore"]>) {
    return createAuditReadinessScore(...args);
  }
  async updateAuditReadinessScore(...args: Parameters<IStorage["updateAuditReadinessScore"]>) {
    return updateAuditReadinessScore(...args);
  }
  async getComplianceGaps(...args: Parameters<IStorage["getComplianceGaps"]>) {
    return getComplianceGaps(...args);
  }
  async getComplianceGap(...args: Parameters<IStorage["getComplianceGap"]>) {
    return getComplianceGap(...args);
  }
  async createComplianceGap(...args: Parameters<IStorage["createComplianceGap"]>) {
    return createComplianceGap(...args);
  }
  async updateComplianceGap(...args: Parameters<IStorage["updateComplianceGap"]>) {
    return updateComplianceGap(...args);
  }
  async updateSmartPathItemFeedback(...args: Parameters<IStorage["updateSmartPathItemFeedback"]>) {
    return updateSmartPathItemFeedback(...args);
  }
  async getSmartPathEffectivenessStats(
    ...args: Parameters<IStorage["getSmartPathEffectivenessStats"]>
  ) {
    return getSmartPathEffectivenessStats(...args);
  }
  async getCarfReportableUsers(...args: Parameters<IStorage["getCarfReportableUsers"]>) {
    return getCarfReportableUsers(...args);
  }
  async getCarfReportableUser(...args: Parameters<IStorage["getCarfReportableUser"]>) {
    return getCarfReportableUser(...args);
  }
  async createCarfReportableUser(...args: Parameters<IStorage["createCarfReportableUser"]>) {
    return createCarfReportableUser(...args);
  }
  async createCarfReportableUsers(...args: Parameters<IStorage["createCarfReportableUsers"]>) {
    return createCarfReportableUsers(...args);
  }
  async updateCarfReportableUser(...args: Parameters<IStorage["updateCarfReportableUser"]>) {
    return updateCarfReportableUser(...args);
  }
  async deleteCarfReportableUsersByReport(
    ...args: Parameters<IStorage["deleteCarfReportableUsersByReport"]>
  ) {
    return deleteCarfReportableUsersByReport(...args);
  }
  async aggregateTransactionsByUser(...args: Parameters<IStorage["aggregateTransactionsByUser"]>) {
    return aggregateTransactionsByUser(...args);
  }
  async getExecutiveProfiles(...args: Parameters<IStorage["getExecutiveProfiles"]>) {
    return getExecutiveProfiles(...args);
  }
  async getExecutiveProfile(...args: Parameters<IStorage["getExecutiveProfile"]>) {
    return getExecutiveProfile(...args);
  }
  async createExecutiveProfile(...args: Parameters<IStorage["createExecutiveProfile"]>) {
    return createExecutiveProfile(...args);
  }
  async updateExecutiveProfile(...args: Parameters<IStorage["updateExecutiveProfile"]>) {
    return updateExecutiveProfile(...args);
  }
  async getExecutiveObligations(...args: Parameters<IStorage["getExecutiveObligations"]>) {
    return getExecutiveObligations(...args);
  }
  async createExecutiveObligation(...args: Parameters<IStorage["createExecutiveObligation"]>) {
    return createExecutiveObligation(...args);
  }
  async updateExecutiveObligation(...args: Parameters<IStorage["updateExecutiveObligation"]>) {
    return updateExecutiveObligation(...args);
  }
  async getLiabilityIncidents(...args: Parameters<IStorage["getLiabilityIncidents"]>) {
    return getLiabilityIncidents(...args);
  }
  async createLiabilityIncident(...args: Parameters<IStorage["createLiabilityIncident"]>) {
    return createLiabilityIncident(...args);
  }
  async updateLiabilityIncident(...args: Parameters<IStorage["updateLiabilityIncident"]>) {
    return updateLiabilityIncident(...args);
  }
  async getComplianceAttestations(...args: Parameters<IStorage["getComplianceAttestations"]>) {
    return getComplianceAttestations(...args);
  }
  async createComplianceAttestation(...args: Parameters<IStorage["createComplianceAttestation"]>) {
    return createComplianceAttestation(...args);
  }
  async getExecutiveLiabilityProfiles(
    ...args: Parameters<IStorage["getExecutiveLiabilityProfiles"]>
  ) {
    return getExecutiveLiabilityProfiles(...args);
  }
  async getExecutiveLiabilityProfile(
    ...args: Parameters<IStorage["getExecutiveLiabilityProfile"]>
  ) {
    return getExecutiveLiabilityProfile(...args);
  }
  async createExecutiveLiabilityProfile(
    ...args: Parameters<IStorage["createExecutiveLiabilityProfile"]>
  ) {
    return createExecutiveLiabilityProfile(...args);
  }
  async updateExecutiveLiabilityProfile(
    ...args: Parameters<IStorage["updateExecutiveLiabilityProfile"]>
  ) {
    return updateExecutiveLiabilityProfile(...args);
  }
  async getExecutivesByOrg(...args: Parameters<IStorage["getExecutivesByOrg"]>) {
    return getExecutivesByOrg(...args);
  }
  async getExecutiveComplianceObligations(
    ...args: Parameters<IStorage["getExecutiveComplianceObligations"]>
  ) {
    return getExecutiveComplianceObligations(...args);
  }
  async getExecutiveComplianceObligation(
    ...args: Parameters<IStorage["getExecutiveComplianceObligation"]>
  ) {
    return getExecutiveComplianceObligation(...args);
  }
  async createExecutiveComplianceObligation(
    ...args: Parameters<IStorage["createExecutiveComplianceObligation"]>
  ) {
    return createExecutiveComplianceObligation(...args);
  }
  async updateExecutiveComplianceObligation(
    ...args: Parameters<IStorage["updateExecutiveComplianceObligation"]>
  ) {
    return updateExecutiveComplianceObligation(...args);
  }
  async getObligationsDue(...args: Parameters<IStorage["getObligationsDue"]>) {
    return getObligationsDue(...args);
  }
  async getExecutiveLiabilityEvents(...args: Parameters<IStorage["getExecutiveLiabilityEvents"]>) {
    return getExecutiveLiabilityEvents(...args);
  }
  async getExecutiveLiabilityEvent(...args: Parameters<IStorage["getExecutiveLiabilityEvent"]>) {
    return getExecutiveLiabilityEvent(...args);
  }
  async createExecutiveLiabilityEvent(
    ...args: Parameters<IStorage["createExecutiveLiabilityEvent"]>
  ) {
    return createExecutiveLiabilityEvent(...args);
  }
  async updateExecutiveLiabilityEvent(
    ...args: Parameters<IStorage["updateExecutiveLiabilityEvent"]>
  ) {
    return updateExecutiveLiabilityEvent(...args);
  }
  async getLiabilityEventsByOrg(...args: Parameters<IStorage["getLiabilityEventsByOrg"]>) {
    return getLiabilityEventsByOrg(...args);
  }
  async getTravelRuleVaspConnections(
    ...args: Parameters<IStorage["getTravelRuleVaspConnections"]>
  ) {
    return getTravelRuleVaspConnections(...args);
  }
  async getTravelRuleVaspConnection(...args: Parameters<IStorage["getTravelRuleVaspConnection"]>) {
    return getTravelRuleVaspConnection(...args);
  }
  async createTravelRuleVaspConnection(
    ...args: Parameters<IStorage["createTravelRuleVaspConnection"]>
  ) {
    return createTravelRuleVaspConnection(...args);
  }
  async updateTravelRuleVaspConnection(
    ...args: Parameters<IStorage["updateTravelRuleVaspConnection"]>
  ) {
    return updateTravelRuleVaspConnection(...args);
  }
  async searchTravelRuleVaspConnections(
    ...args: Parameters<IStorage["searchTravelRuleVaspConnections"]>
  ) {
    return searchTravelRuleVaspConnections(...args);
  }
  async getTravelRuleProtocolStats(...args: Parameters<IStorage["getTravelRuleProtocolStats"]>) {
    return getTravelRuleProtocolStats(...args);
  }
  async getTravelRuleProtocolStatsByProtocol(
    ...args: Parameters<IStorage["getTravelRuleProtocolStatsByProtocol"]>
  ) {
    return getTravelRuleProtocolStatsByProtocol(...args);
  }
  async createTravelRuleProtocolStats(
    ...args: Parameters<IStorage["createTravelRuleProtocolStats"]>
  ) {
    return createTravelRuleProtocolStats(...args);
  }
  async updateTravelRuleProtocolStats(
    ...args: Parameters<IStorage["updateTravelRuleProtocolStats"]>
  ) {
    return updateTravelRuleProtocolStats(...args);
  }
  async upsertTravelRuleProtocolStats(
    ...args: Parameters<IStorage["upsertTravelRuleProtocolStats"]>
  ) {
    return upsertTravelRuleProtocolStats(...args);
  }
  async getNcaPassportApplications(...args: Parameters<IStorage["getNcaPassportApplications"]>) {
    return getNcaPassportApplications(...args);
  }
  async getNcaPassportApplication(...args: Parameters<IStorage["getNcaPassportApplication"]>) {
    return getNcaPassportApplication(...args);
  }
  async createNcaPassportApplication(
    ...args: Parameters<IStorage["createNcaPassportApplication"]>
  ) {
    return createNcaPassportApplication(...args);
  }
  async updateNcaPassportApplication(
    ...args: Parameters<IStorage["updateNcaPassportApplication"]>
  ) {
    return updateNcaPassportApplication(...args);
  }
  async deleteNcaPassportApplication(
    ...args: Parameters<IStorage["deleteNcaPassportApplication"]>
  ) {
    return deleteNcaPassportApplication(...args);
  }
  async getNcaPassportNotifications(...args: Parameters<IStorage["getNcaPassportNotifications"]>) {
    return getNcaPassportNotifications(...args);
  }
  async getNcaPassportNotification(...args: Parameters<IStorage["getNcaPassportNotification"]>) {
    return getNcaPassportNotification(...args);
  }
  async createNcaPassportNotification(
    ...args: Parameters<IStorage["createNcaPassportNotification"]>
  ) {
    return createNcaPassportNotification(...args);
  }
  async updateNcaPassportNotification(
    ...args: Parameters<IStorage["updateNcaPassportNotification"]>
  ) {
    return updateNcaPassportNotification(...args);
  }
  async getAllNcaRequirements(...args: Parameters<IStorage["getAllNcaRequirements"]>) {
    return getAllNcaRequirements(...args);
  }
  async getNcaRequirement(...args: Parameters<IStorage["getNcaRequirement"]>) {
    return getNcaRequirement(...args);
  }
  async getNcaRequirementByCode(...args: Parameters<IStorage["getNcaRequirementByCode"]>) {
    return getNcaRequirementByCode(...args);
  }
  async createNcaRequirement(...args: Parameters<IStorage["createNcaRequirement"]>) {
    return createNcaRequirement(...args);
  }
  async updateNcaRequirement(...args: Parameters<IStorage["updateNcaRequirement"]>) {
    return updateNcaRequirement(...args);
  }
  async upsertNcaRequirement(...args: Parameters<IStorage["upsertNcaRequirement"]>) {
    return upsertNcaRequirement(...args);
  }
  async getBlockchainComplianceContent(
    ...args: Parameters<IStorage["getBlockchainComplianceContent"]>
  ) {
    return getBlockchainComplianceContent(...args);
  }
  async getAllBlockchainComplianceContent(
    ...args: Parameters<IStorage["getAllBlockchainComplianceContent"]>
  ) {
    return getAllBlockchainComplianceContent(...args);
  }
  async getContentByFeature(...args: Parameters<IStorage["getContentByFeature"]>) {
    return getContentByFeature(...args);
  }
  async getContentCountsByFeatureArea(
    ...args: Parameters<IStorage["getContentCountsByFeatureArea"]>
  ) {
    return getContentCountsByFeatureArea(...args);
  }
  async getContentSummaryByFeatureArea(
    ...args: Parameters<IStorage["getContentSummaryByFeatureArea"]>
  ) {
    return getContentSummaryByFeatureArea(...args);
  }
  async getContentByType(...args: Parameters<IStorage["getContentByType"]>) {
    return getContentByType(...args);
  }
  async createBlockchainComplianceContent(
    ...args: Parameters<IStorage["createBlockchainComplianceContent"]>
  ) {
    return createBlockchainComplianceContent(...args);
  }
  async updateBlockchainComplianceContent(
    ...args: Parameters<IStorage["updateBlockchainComplianceContent"]>
  ) {
    return updateBlockchainComplianceContent(...args);
  }
  async deleteBlockchainComplianceContent(
    ...args: Parameters<IStorage["deleteBlockchainComplianceContent"]>
  ) {
    return deleteBlockchainComplianceContent(...args);
  }
  async getByokClientKey(...args: Parameters<IStorage["getByokClientKey"]>) {
    return getByokClientKey(...args);
  }
  async getByokClientKeyByArn(...args: Parameters<IStorage["getByokClientKeyByArn"]>) {
    return getByokClientKeyByArn(...args);
  }
  async getByokClientKeysByOrganization(
    ...args: Parameters<IStorage["getByokClientKeysByOrganization"]>
  ) {
    return getByokClientKeysByOrganization(...args);
  }
  async getActiveByokKey(...args: Parameters<IStorage["getActiveByokKey"]>) {
    return getActiveByokKey(...args);
  }
  async createByokClientKey(...args: Parameters<IStorage["createByokClientKey"]>) {
    return createByokClientKey(...args);
  }
  async updateByokClientKey(...args: Parameters<IStorage["updateByokClientKey"]>) {
    return updateByokClientKey(...args);
  }
  async getByokHandshakeEvents(...args: Parameters<IStorage["getByokHandshakeEvents"]>) {
    return getByokHandshakeEvents(...args);
  }
  async createByokHandshakeEvent(...args: Parameters<IStorage["createByokHandshakeEvent"]>) {
    return createByokHandshakeEvent(...args);
  }
  async getSovereignReport(...args: Parameters<IStorage["getSovereignReport"]>) {
    return getSovereignReport(...args);
  }
  async getSovereignReportsByOrganization(
    ...args: Parameters<IStorage["getSovereignReportsByOrganization"]>
  ) {
    return getSovereignReportsByOrganization(...args);
  }
  async getSovereignReportsByType(...args: Parameters<IStorage["getSovereignReportsByType"]>) {
    return getSovereignReportsByType(...args);
  }
  async createSovereignReport(...args: Parameters<IStorage["createSovereignReport"]>) {
    return createSovereignReport(...args);
  }
  async updateSovereignReport(...args: Parameters<IStorage["updateSovereignReport"]>) {
    return updateSovereignReport(...args);
  }
  async getReportSignature(...args: Parameters<IStorage["getReportSignature"]>) {
    return getReportSignature(...args);
  }
  async getReportSignaturesByReport(...args: Parameters<IStorage["getReportSignaturesByReport"]>) {
    return getReportSignaturesByReport(...args);
  }
  async createReportSignature(...args: Parameters<IStorage["createReportSignature"]>) {
    return createReportSignature(...args);
  }
  async getSovereignReportAuditLog(...args: Parameters<IStorage["getSovereignReportAuditLog"]>) {
    return getSovereignReportAuditLog(...args);
  }
  async createSovereignReportAuditLog(
    ...args: Parameters<IStorage["createSovereignReportAuditLog"]>
  ) {
    return createSovereignReportAuditLog(...args);
  }
  async getEsmaTaxonomyMappings(...args: Parameters<IStorage["getEsmaTaxonomyMappings"]>) {
    return getEsmaTaxonomyMappings(...args);
  }
  async getEsmaTaxonomyMapping(...args: Parameters<IStorage["getEsmaTaxonomyMapping"]>) {
    return getEsmaTaxonomyMapping(...args);
  }
  async createEsmaTaxonomyMapping(...args: Parameters<IStorage["createEsmaTaxonomyMapping"]>) {
    return createEsmaTaxonomyMapping(...args);
  }
  async updateEsmaTaxonomyMapping(...args: Parameters<IStorage["updateEsmaTaxonomyMapping"]>) {
    return updateEsmaTaxonomyMapping(...args);
  }
  async getCalculationLinkbaseRules(...args: Parameters<IStorage["getCalculationLinkbaseRules"]>) {
    return getCalculationLinkbaseRules(...args);
  }
  async getCalculationLinkbaseRule(...args: Parameters<IStorage["getCalculationLinkbaseRule"]>) {
    return getCalculationLinkbaseRule(...args);
  }
  async createCalculationLinkbaseRule(
    ...args: Parameters<IStorage["createCalculationLinkbaseRule"]>
  ) {
    return createCalculationLinkbaseRule(...args);
  }
  async getBlockchainConnections(...args: Parameters<IStorage["getBlockchainConnections"]>) {
    return getBlockchainConnections(...args);
  }
  async getBlockchainConnectionById(...args: Parameters<IStorage["getBlockchainConnectionById"]>) {
    return getBlockchainConnectionById(...args);
  }
  async createBlockchainConnection(...args: Parameters<IStorage["createBlockchainConnection"]>) {
    return createBlockchainConnection(...args);
  }
  async updateBlockchainConnection(...args: Parameters<IStorage["updateBlockchainConnection"]>) {
    return updateBlockchainConnection(...args);
  }
  async deleteBlockchainConnection(...args: Parameters<IStorage["deleteBlockchainConnection"]>) {
    return deleteBlockchainConnection(...args);
  }
  async getBlockchainConnectionEvents(
    ...args: Parameters<IStorage["getBlockchainConnectionEvents"]>
  ) {
    return getBlockchainConnectionEvents(...args);
  }
  async createBlockchainConnectionEvent(
    ...args: Parameters<IStorage["createBlockchainConnectionEvent"]>
  ) {
    return createBlockchainConnectionEvent(...args);
  }
  async getBlockchainConnectionAuditLog(
    ...args: Parameters<IStorage["getBlockchainConnectionAuditLog"]>
  ) {
    return getBlockchainConnectionAuditLog(...args);
  }
  async createBlockchainConnectionAuditEntry(
    ...args: Parameters<IStorage["createBlockchainConnectionAuditEntry"]>
  ) {
    return createBlockchainConnectionAuditEntry(...args);
  }
  async getMicaDoraIncidents(...args: Parameters<IStorage["getMicaDoraIncidents"]>) {
    return getMicaDoraIncidents(...args);
  }
  async getMicaDoraIncident(...args: Parameters<IStorage["getMicaDoraIncident"]>) {
    return getMicaDoraIncident(...args);
  }
  async createMicaDoraIncident(...args: Parameters<IStorage["createMicaDoraIncident"]>) {
    return createMicaDoraIncident(...args);
  }
  async updateMicaDoraIncident(...args: Parameters<IStorage["updateMicaDoraIncident"]>) {
    return updateMicaDoraIncident(...args);
  }
  async deleteMicaDoraIncident(...args: Parameters<IStorage["deleteMicaDoraIncident"]>) {
    return deleteMicaDoraIncident(...args);
  }
  async getNcaNotifications(...args: Parameters<IStorage["getNcaNotifications"]>) {
    return getNcaNotifications(...args);
  }
  async getNcaNotification(...args: Parameters<IStorage["getNcaNotification"]>) {
    return getNcaNotification(...args);
  }
  async createNcaNotification(...args: Parameters<IStorage["createNcaNotification"]>) {
    return createNcaNotification(...args);
  }
  async updateNcaNotification(...args: Parameters<IStorage["updateNcaNotification"]>) {
    return updateNcaNotification(...args);
  }
  async getIncidentEvidence(...args: Parameters<IStorage["getIncidentEvidence"]>) {
    return getIncidentEvidence(...args);
  }
  async getIncidentEvidenceItem(...args: Parameters<IStorage["getIncidentEvidenceItem"]>) {
    return getIncidentEvidenceItem(...args);
  }
  async createIncidentEvidence(...args: Parameters<IStorage["createIncidentEvidence"]>) {
    return createIncidentEvidence(...args);
  }
  async updateIncidentEvidence(...args: Parameters<IStorage["updateIncidentEvidence"]>) {
    return updateIncidentEvidence(...args);
  }
  async getIncidentTimeline(...args: Parameters<IStorage["getIncidentTimeline"]>) {
    return getIncidentTimeline(...args);
  }
  async createIncidentTimelineEntry(...args: Parameters<IStorage["createIncidentTimelineEntry"]>) {
    return createIncidentTimelineEntry(...args);
  }
  async getMicaDoraDashboardStats(...args: Parameters<IStorage["getMicaDoraDashboardStats"]>) {
    return getMicaDoraDashboardStats(...args);
  }
  async getApiKeys(...args: Parameters<IStorage["getApiKeys"]>) {
    return getApiKeys(...args);
  }
  async getApiKey(...args: Parameters<IStorage["getApiKey"]>) {
    return getApiKey(...args);
  }
  async getApiKeyByHash(...args: Parameters<IStorage["getApiKeyByHash"]>) {
    return getApiKeyByHash(...args);
  }
  async createApiKey(...args: Parameters<IStorage["createApiKey"]>) {
    return createApiKey(...args);
  }
  async updateApiKey(...args: Parameters<IStorage["updateApiKey"]>) {
    return updateApiKey(...args);
  }
  async revokeApiKey(...args: Parameters<IStorage["revokeApiKey"]>) {
    return revokeApiKey(...args);
  }
  async getWebhooks(...args: Parameters<IStorage["getWebhooks"]>) {
    return getWebhooks(...args);
  }
  async getWebhook(...args: Parameters<IStorage["getWebhook"]>) {
    return getWebhook(...args);
  }
  async getWebhooksByEvent(...args: Parameters<IStorage["getWebhooksByEvent"]>) {
    return getWebhooksByEvent(...args);
  }
  async createWebhook(...args: Parameters<IStorage["createWebhook"]>) {
    return createWebhook(...args);
  }
  async updateWebhook(...args: Parameters<IStorage["updateWebhook"]>) {
    return updateWebhook(...args);
  }
  async deleteWebhook(...args: Parameters<IStorage["deleteWebhook"]>) {
    return deleteWebhook(...args);
  }
  async getWebhookLogs(...args: Parameters<IStorage["getWebhookLogs"]>) {
    return getWebhookLogs(...args);
  }
  async createWebhookLog(...args: Parameters<IStorage["createWebhookLog"]>) {
    return createWebhookLog(...args);
  }
  async updateWebhookLog(...args: Parameters<IStorage["updateWebhookLog"]>) {
    return updateWebhookLog(...args);
  }
  async createApiUsageLog(...args: Parameters<IStorage["createApiUsageLog"]>) {
    return createApiUsageLog(...args);
  }
  async updateApiUsageLog(...args: Parameters<IStorage["updateApiUsageLog"]>) {
    return updateApiUsageLog(...args);
  }
  async getApiUsageLogs(...args: Parameters<IStorage["getApiUsageLogs"]>) {
    return getApiUsageLogs(...args);
  }
  async getIntegrations(...args: Parameters<IStorage["getIntegrations"]>) {
    return getIntegrations(...args);
  }
  async getIntegration(...args: Parameters<IStorage["getIntegration"]>) {
    return getIntegration(...args);
  }
  async createIntegration(...args: Parameters<IStorage["createIntegration"]>) {
    return createIntegration(...args);
  }
  async updateIntegration(...args: Parameters<IStorage["updateIntegration"]>) {
    return updateIntegration(...args);
  }
  async deleteIntegration(...args: Parameters<IStorage["deleteIntegration"]>) {
    return deleteIntegration(...args);
  }
  async getSecurityQuestionnaires(...args: Parameters<IStorage["getSecurityQuestionnaires"]>) {
    return getSecurityQuestionnaires(...args);
  }
  async getSecurityQuestionnaire(...args: Parameters<IStorage["getSecurityQuestionnaire"]>) {
    return getSecurityQuestionnaire(...args);
  }
  async getSecurityQuestionnaireByOrg(
    ...args: Parameters<IStorage["getSecurityQuestionnaireByOrg"]>
  ) {
    return getSecurityQuestionnaireByOrg(...args);
  }
  async getSecurityQuestionnaireByUser(
    ...args: Parameters<IStorage["getSecurityQuestionnaireByUser"]>
  ) {
    return getSecurityQuestionnaireByUser(...args);
  }
  async createSecurityQuestionnaire(...args: Parameters<IStorage["createSecurityQuestionnaire"]>) {
    return createSecurityQuestionnaire(...args);
  }
  async updateSecurityQuestionnaire(...args: Parameters<IStorage["updateSecurityQuestionnaire"]>) {
    return updateSecurityQuestionnaire(...args);
  }
  async deleteSecurityQuestionnaire(...args: Parameters<IStorage["deleteSecurityQuestionnaire"]>) {
    return deleteSecurityQuestionnaire(...args);
  }
  async getThirdPartyVendors(...args: Parameters<IStorage["getThirdPartyVendors"]>) {
    return getThirdPartyVendors(...args);
  }
  async getThirdPartyVendor(...args: Parameters<IStorage["getThirdPartyVendor"]>) {
    return getThirdPartyVendor(...args);
  }
  async createThirdPartyVendor(...args: Parameters<IStorage["createThirdPartyVendor"]>) {
    return createThirdPartyVendor(...args);
  }
  async updateThirdPartyVendor(...args: Parameters<IStorage["updateThirdPartyVendor"]>) {
    return updateThirdPartyVendor(...args);
  }
  async deleteThirdPartyVendor(...args: Parameters<IStorage["deleteThirdPartyVendor"]>) {
    return deleteThirdPartyVendor(...args);
  }
  async getVendorAssessments(...args: Parameters<IStorage["getVendorAssessments"]>) {
    return getVendorAssessments(...args);
  }
  async getVendorAssessment(...args: Parameters<IStorage["getVendorAssessment"]>) {
    return getVendorAssessment(...args);
  }
  async createVendorAssessment(...args: Parameters<IStorage["createVendorAssessment"]>) {
    return createVendorAssessment(...args);
  }
  async updateVendorAssessment(...args: Parameters<IStorage["updateVendorAssessment"]>) {
    return updateVendorAssessment(...args);
  }
  async deleteVendorAssessment(...args: Parameters<IStorage["deleteVendorAssessment"]>) {
    return deleteVendorAssessment(...args);
  }
  async getVendorQuestionnaires(...args: Parameters<IStorage["getVendorQuestionnaires"]>) {
    return getVendorQuestionnaires(...args);
  }
  async getVendorQuestionnaire(...args: Parameters<IStorage["getVendorQuestionnaire"]>) {
    return getVendorQuestionnaire(...args);
  }
  async createVendorQuestionnaire(...args: Parameters<IStorage["createVendorQuestionnaire"]>) {
    return createVendorQuestionnaire(...args);
  }
  async updateVendorQuestionnaire(...args: Parameters<IStorage["updateVendorQuestionnaire"]>) {
    return updateVendorQuestionnaire(...args);
  }
  async deleteVendorQuestionnaire(...args: Parameters<IStorage["deleteVendorQuestionnaire"]>) {
    return deleteVendorQuestionnaire(...args);
  }
  async getEvidenceItems(...args: Parameters<IStorage["getEvidenceItems"]>) {
    return getEvidenceItems(...args);
  }
  async getEvidenceItem(...args: Parameters<IStorage["getEvidenceItem"]>) {
    return getEvidenceItem(...args);
  }
  async createEvidenceItem(...args: Parameters<IStorage["createEvidenceItem"]>) {
    return createEvidenceItem(...args);
  }
  async updateEvidenceItem(...args: Parameters<IStorage["updateEvidenceItem"]>) {
    return updateEvidenceItem(...args);
  }
  async deleteEvidenceItem(...args: Parameters<IStorage["deleteEvidenceItem"]>) {
    return deleteEvidenceItem(...args);
  }
  async getEvidenceControlLinks(...args: Parameters<IStorage["getEvidenceControlLinks"]>) {
    return getEvidenceControlLinks(...args);
  }
  async getEvidenceControlLinksByControl(
    ...args: Parameters<IStorage["getEvidenceControlLinksByControl"]>
  ) {
    return getEvidenceControlLinksByControl(...args);
  }
  async getEvidenceWithControlLinks(...args: Parameters<IStorage["getEvidenceWithControlLinks"]>) {
    return getEvidenceWithControlLinks(...args);
  }
  async createEvidenceControlLink(...args: Parameters<IStorage["createEvidenceControlLink"]>) {
    return createEvidenceControlLink(...args);
  }
  async deleteEvidenceControlLink(...args: Parameters<IStorage["deleteEvidenceControlLink"]>) {
    return deleteEvidenceControlLink(...args);
  }
  async getEvidenceRequirements(...args: Parameters<IStorage["getEvidenceRequirements"]>) {
    return getEvidenceRequirements(...args);
  }
  async getEvidenceRequirement(...args: Parameters<IStorage["getEvidenceRequirement"]>) {
    return getEvidenceRequirement(...args);
  }
  async createEvidenceRequirement(...args: Parameters<IStorage["createEvidenceRequirement"]>) {
    return createEvidenceRequirement(...args);
  }
  async updateEvidenceRequirement(...args: Parameters<IStorage["updateEvidenceRequirement"]>) {
    return updateEvidenceRequirement(...args);
  }
  async getTrustCenterSection(...args: Parameters<IStorage["getTrustCenterSection"]>) {
    return getTrustCenterSection(...args);
  }
  async upsertTrustCenterSection(...args: Parameters<IStorage["upsertTrustCenterSection"]>) {
    return upsertTrustCenterSection(...args);
  }
  async getTrustCenterCertifications(
    ...args: Parameters<IStorage["getTrustCenterCertifications"]>
  ) {
    return getTrustCenterCertifications(...args);
  }
  async createTrustCenterCertification(
    ...args: Parameters<IStorage["createTrustCenterCertification"]>
  ) {
    return createTrustCenterCertification(...args);
  }
  async updateTrustCenterCertification(
    ...args: Parameters<IStorage["updateTrustCenterCertification"]>
  ) {
    return updateTrustCenterCertification(...args);
  }
  async deleteTrustCenterCertification(
    ...args: Parameters<IStorage["deleteTrustCenterCertification"]>
  ) {
    return deleteTrustCenterCertification(...args);
  }
  async getTrustCenterDocuments(...args: Parameters<IStorage["getTrustCenterDocuments"]>) {
    return getTrustCenterDocuments(...args);
  }
  async createTrustCenterDocument(...args: Parameters<IStorage["createTrustCenterDocument"]>) {
    return createTrustCenterDocument(...args);
  }
  async updateTrustCenterDocument(...args: Parameters<IStorage["updateTrustCenterDocument"]>) {
    return updateTrustCenterDocument(...args);
  }
  async deleteTrustCenterDocument(...args: Parameters<IStorage["deleteTrustCenterDocument"]>) {
    return deleteTrustCenterDocument(...args);
  }
  async getTrustCenterFaqs(...args: Parameters<IStorage["getTrustCenterFaqs"]>) {
    return getTrustCenterFaqs(...args);
  }
  async createTrustCenterFaq(...args: Parameters<IStorage["createTrustCenterFaq"]>) {
    return createTrustCenterFaq(...args);
  }
  async updateTrustCenterFaq(...args: Parameters<IStorage["updateTrustCenterFaq"]>) {
    return updateTrustCenterFaq(...args);
  }
  async deleteTrustCenterFaq(...args: Parameters<IStorage["deleteTrustCenterFaq"]>) {
    return deleteTrustCenterFaq(...args);
  }
  async getCertifications(...args: Parameters<IStorage["getCertifications"]>) {
    return getCertifications(...args);
  }
  async getCertification(...args: Parameters<IStorage["getCertification"]>) {
    return getCertification(...args);
  }
  async createCertification(...args: Parameters<IStorage["createCertification"]>) {
    return createCertification(...args);
  }
  async updateCertification(...args: Parameters<IStorage["updateCertification"]>) {
    return updateCertification(...args);
  }
  async deleteCertification(...args: Parameters<IStorage["deleteCertification"]>) {
    return deleteCertification(...args);
  }
  async getCertificationEvidence(...args: Parameters<IStorage["getCertificationEvidence"]>) {
    return getCertificationEvidence(...args);
  }
  async createCertificationEvidence(...args: Parameters<IStorage["createCertificationEvidence"]>) {
    return createCertificationEvidence(...args);
  }
  async deleteCertificationEvidence(...args: Parameters<IStorage["deleteCertificationEvidence"]>) {
    return deleteCertificationEvidence(...args);
  }
  async getCertificationReminders(...args: Parameters<IStorage["getCertificationReminders"]>) {
    return getCertificationReminders(...args);
  }
  async createCertificationReminder(...args: Parameters<IStorage["createCertificationReminder"]>) {
    return createCertificationReminder(...args);
  }
  async getUpcomingCertificationExpiries(
    ...args: Parameters<IStorage["getUpcomingCertificationExpiries"]>
  ) {
    return getUpcomingCertificationExpiries(...args);
  }
  async getTrustCenterConfig(...args: Parameters<IStorage["getTrustCenterConfig"]>) {
    return getTrustCenterConfig(...args);
  }
  async getTrustCenterConfigBySlug(...args: Parameters<IStorage["getTrustCenterConfigBySlug"]>) {
    return getTrustCenterConfigBySlug(...args);
  }
  async createTrustCenterConfig(...args: Parameters<IStorage["createTrustCenterConfig"]>) {
    return createTrustCenterConfig(...args);
  }
  async updateTrustCenterConfig(...args: Parameters<IStorage["updateTrustCenterConfig"]>) {
    return updateTrustCenterConfig(...args);
  }
  async upsertTrustCenterConfig(...args: Parameters<IStorage["upsertTrustCenterConfig"]>) {
    return upsertTrustCenterConfig(...args);
  }
  async getTrustCenterPublications(...args: Parameters<IStorage["getTrustCenterPublications"]>) {
    return getTrustCenterPublications(...args);
  }
  async getActivePublication(...args: Parameters<IStorage["getActivePublication"]>) {
    return getActivePublication(...args);
  }
  async createTrustCenterPublication(
    ...args: Parameters<IStorage["createTrustCenterPublication"]>
  ) {
    return createTrustCenterPublication(...args);
  }
  async getLatestPublicationVersion(...args: Parameters<IStorage["getLatestPublicationVersion"]>) {
    return getLatestPublicationVersion(...args);
  }
  async getResellerClientSubmissionByOrgId(
    ...args: Parameters<IStorage["getResellerClientSubmissionByOrgId"]>
  ) {
    return getResellerClientSubmissionByOrgId(...args);
  }
  async getDiagrams(...args: Parameters<IStorage["getDiagrams"]>) {
    return getDiagrams(...args);
  }
  async getDiagram(...args: Parameters<IStorage["getDiagram"]>) {
    return getDiagram(...args);
  }
  async createDiagram(...args: Parameters<IStorage["createDiagram"]>) {
    return createDiagram(...args);
  }
  async updateDiagram(...args: Parameters<IStorage["updateDiagram"]>) {
    return updateDiagram(...args);
  }
  async deleteDiagram(...args: Parameters<IStorage["deleteDiagram"]>) {
    return deleteDiagram(...args);
  }
  async getDiagramNodes(...args: Parameters<IStorage["getDiagramNodes"]>) {
    return getDiagramNodes(...args);
  }
  async getDiagramEdges(...args: Parameters<IStorage["getDiagramEdges"]>) {
    return getDiagramEdges(...args);
  }
  async saveDiagramGraph(...args: Parameters<IStorage["saveDiagramGraph"]>) {
    return saveDiagramGraph(...args);
  }
  async getNotifications(...args: Parameters<IStorage["getNotifications"]>) {
    return getNotifications(...args);
  }
  async getNotification(...args: Parameters<IStorage["getNotification"]>) {
    return getNotification(...args);
  }
  async getUnreadNotificationCount(...args: Parameters<IStorage["getUnreadNotificationCount"]>) {
    return getUnreadNotificationCount(...args);
  }
  async createNotification(...args: Parameters<IStorage["createNotification"]>) {
    return createNotification(...args);
  }
  async markNotificationRead(...args: Parameters<IStorage["markNotificationRead"]>) {
    return markNotificationRead(...args);
  }
  async markAllNotificationsRead(...args: Parameters<IStorage["markAllNotificationsRead"]>) {
    return markAllNotificationsRead(...args);
  }
  async deleteNotification(...args: Parameters<IStorage["deleteNotification"]>) {
    return deleteNotification(...args);
  }
  async getDemoRequests(...args: Parameters<IStorage["getDemoRequests"]>) {
    return getDemoRequests(...args);
  }
  async getDemoRequest(...args: Parameters<IStorage["getDemoRequest"]>) {
    return getDemoRequest(...args);
  }
  async createDemoRequest(...args: Parameters<IStorage["createDemoRequest"]>) {
    return createDemoRequest(...args);
  }
  async updateDemoRequest(...args: Parameters<IStorage["updateDemoRequest"]>) {
    return updateDemoRequest(...args);
  }
  async getScheduledReports(...args: Parameters<IStorage["getScheduledReports"]>) {
    return getScheduledReports(...args);
  }
  async getScheduledReport(...args: Parameters<IStorage["getScheduledReport"]>) {
    return getScheduledReport(...args);
  }
  async createScheduledReport(...args: Parameters<IStorage["createScheduledReport"]>) {
    return createScheduledReport(...args);
  }
  async updateScheduledReport(...args: Parameters<IStorage["updateScheduledReport"]>) {
    return updateScheduledReport(...args);
  }
  async deleteScheduledReport(...args: Parameters<IStorage["deleteScheduledReport"]>) {
    return deleteScheduledReport(...args);
  }
  async getReportRunHistory(...args: Parameters<IStorage["getReportRunHistory"]>) {
    return getReportRunHistory(...args);
  }
  async createReportRunHistory(...args: Parameters<IStorage["createReportRunHistory"]>) {
    return createReportRunHistory(...args);
  }
  async updateReportRunHistory(...args: Parameters<IStorage["updateReportRunHistory"]>) {
    return updateReportRunHistory(...args);
  }
  async getOnboardingChecklists(...args: Parameters<IStorage["getOnboardingChecklists"]>) {
    return getOnboardingChecklists(...args);
  }
  async getOnboardingChecklist(...args: Parameters<IStorage["getOnboardingChecklist"]>) {
    return getOnboardingChecklist(...args);
  }
  async createOnboardingChecklist(...args: Parameters<IStorage["createOnboardingChecklist"]>) {
    return createOnboardingChecklist(...args);
  }
  async getOnboardingProgress(...args: Parameters<IStorage["getOnboardingProgress"]>) {
    return getOnboardingProgress(...args);
  }
  async createOnboardingProgress(...args: Parameters<IStorage["createOnboardingProgress"]>) {
    return createOnboardingProgress(...args);
  }
  async updateOnboardingProgress(...args: Parameters<IStorage["updateOnboardingProgress"]>) {
    return updateOnboardingProgress(...args);
  }
  async getGuidedTours(...args: Parameters<IStorage["getGuidedTours"]>) {
    return getGuidedTours(...args);
  }
  async getGuidedTour(...args: Parameters<IStorage["getGuidedTour"]>) {
    return getGuidedTour(...args);
  }
  async getGuidedTourProgress(...args: Parameters<IStorage["getGuidedTourProgress"]>) {
    return getGuidedTourProgress(...args);
  }
  async createGuidedTourProgress(...args: Parameters<IStorage["createGuidedTourProgress"]>) {
    return createGuidedTourProgress(...args);
  }
  async updateGuidedTourProgress(...args: Parameters<IStorage["updateGuidedTourProgress"]>) {
    return updateGuidedTourProgress(...args);
  }
  async getQuickStartTemplates(...args: Parameters<IStorage["getQuickStartTemplates"]>) {
    return getQuickStartTemplates(...args);
  }
  async getQuickStartTemplate(...args: Parameters<IStorage["getQuickStartTemplate"]>) {
    return getQuickStartTemplate(...args);
  }
  async getQuickStartTemplatesByIndustry(
    ...args: Parameters<IStorage["getQuickStartTemplatesByIndustry"]>
  ) {
    return getQuickStartTemplatesByIndustry(...args);
  }
  async getAllHelpPanels(...args: Parameters<IStorage["getAllHelpPanels"]>) {
    return getAllHelpPanels(...args);
  }
  async getHelpPanel(...args: Parameters<IStorage["getHelpPanel"]>) {
    return getHelpPanel(...args);
  }
  async createHelpPanel(...args: Parameters<IStorage["createHelpPanel"]>) {
    return createHelpPanel(...args);
  }
  async updateHelpPanel(...args: Parameters<IStorage["updateHelpPanel"]>) {
    return updateHelpPanel(...args);
  }
  async getKnowledgeBaseArticles(...args: Parameters<IStorage["getKnowledgeBaseArticles"]>) {
    return getKnowledgeBaseArticles(...args);
  }
  async getKnowledgeBaseArticle(...args: Parameters<IStorage["getKnowledgeBaseArticle"]>) {
    return getKnowledgeBaseArticle(...args);
  }
  async getKnowledgeBaseArticleBySlug(
    ...args: Parameters<IStorage["getKnowledgeBaseArticleBySlug"]>
  ) {
    return getKnowledgeBaseArticleBySlug(...args);
  }
  async searchKnowledgeBase(...args: Parameters<IStorage["searchKnowledgeBase"]>) {
    return searchKnowledgeBase(...args);
  }
  async getGlossaryTerms(...args: Parameters<IStorage["getGlossaryTerms"]>) {
    return getGlossaryTerms(...args);
  }
  async getGlossaryTerm(...args: Parameters<IStorage["getGlossaryTerm"]>) {
    return getGlossaryTerm(...args);
  }
  async searchGlossaryTerms(...args: Parameters<IStorage["searchGlossaryTerms"]>) {
    return searchGlossaryTerms(...args);
  }
  async getUserMilestones(...args: Parameters<IStorage["getUserMilestones"]>) {
    return getUserMilestones(...args);
  }
  async createUserMilestone(...args: Parameters<IStorage["createUserMilestone"]>) {
    return createUserMilestone(...args);
  }
  async updateUserMilestone(...args: Parameters<IStorage["updateUserMilestone"]>) {
    return updateUserMilestone(...args);
  }
  async getSmartRecommendations(...args: Parameters<IStorage["getSmartRecommendations"]>) {
    return getSmartRecommendations(...args);
  }
  async createSmartRecommendation(...args: Parameters<IStorage["createSmartRecommendation"]>) {
    return createSmartRecommendation(...args);
  }
  async updateSmartRecommendation(...args: Parameters<IStorage["updateSmartRecommendation"]>) {
    return updateSmartRecommendation(...args);
  }
  async getComplianceHealthSnapshots(
    ...args: Parameters<IStorage["getComplianceHealthSnapshots"]>
  ) {
    return getComplianceHealthSnapshots(...args);
  }
  async getLatestComplianceHealthSnapshot(
    ...args: Parameters<IStorage["getLatestComplianceHealthSnapshot"]>
  ) {
    return getLatestComplianceHealthSnapshot(...args);
  }
  async createComplianceHealthSnapshot(
    ...args: Parameters<IStorage["createComplianceHealthSnapshot"]>
  ) {
    return createComplianceHealthSnapshot(...args);
  }
  async getCrossPortalNotifications(...args: Parameters<IStorage["getCrossPortalNotifications"]>) {
    return getCrossPortalNotifications(...args);
  }
  async getCrossPortalNotification(...args: Parameters<IStorage["getCrossPortalNotification"]>) {
    return getCrossPortalNotification(...args);
  }
  async getCrossPortalUnreadCount(...args: Parameters<IStorage["getCrossPortalUnreadCount"]>) {
    return getCrossPortalUnreadCount(...args);
  }
  async createCrossPortalNotification(
    ...args: Parameters<IStorage["createCrossPortalNotification"]>
  ) {
    return createCrossPortalNotification(...args);
  }
  async markCrossPortalNotificationRead(
    ...args: Parameters<IStorage["markCrossPortalNotificationRead"]>
  ) {
    return markCrossPortalNotificationRead(...args);
  }
  async dismissCrossPortalNotification(
    ...args: Parameters<IStorage["dismissCrossPortalNotification"]>
  ) {
    return dismissCrossPortalNotification(...args);
  }
  async getPlatformEvents(...args: Parameters<IStorage["getPlatformEvents"]>) {
    return getPlatformEvents(...args);
  }
  async getPlatformEventsByTopic(...args: Parameters<IStorage["getPlatformEventsByTopic"]>) {
    return getPlatformEventsByTopic(...args);
  }
  async getPlatformEventsCount(...args: Parameters<IStorage["getPlatformEventsCount"]>) {
    return getPlatformEventsCount(...args);
  }
  async getEventsByType(...args: Parameters<IStorage["getEventsByType"]>) {
    return getEventsByType(...args);
  }
  async createPlatformEvent(...args: Parameters<IStorage["createPlatformEvent"]>) {
    return createPlatformEvent(...args);
  }
  async getPortalActivityLogs(...args: Parameters<IStorage["getPortalActivityLogs"]>) {
    return getPortalActivityLogs(...args);
  }
  async getPortalActivityByPortal(...args: Parameters<IStorage["getPortalActivityByPortal"]>) {
    return getPortalActivityByPortal(...args);
  }
  async getActivityTimeline(...args: Parameters<IStorage["getActivityTimeline"]>) {
    return getActivityTimeline(...args);
  }
  async createPortalActivityLog(...args: Parameters<IStorage["createPortalActivityLog"]>) {
    return createPortalActivityLog(...args);
  }
  async getSupportTickets(...args: Parameters<IStorage["getSupportTickets"]>) {
    return getSupportTickets(...args);
  }
  async getSupportTicket(...args: Parameters<IStorage["getSupportTicket"]>) {
    return getSupportTicket(...args);
  }
  async getSupportTicketByNumber(...args: Parameters<IStorage["getSupportTicketByNumber"]>) {
    return getSupportTicketByNumber(...args);
  }
  async createSupportTicket(...args: Parameters<IStorage["createSupportTicket"]>) {
    return createSupportTicket(...args);
  }
  async updateSupportTicket(...args: Parameters<IStorage["updateSupportTicket"]>) {
    return updateSupportTicket(...args);
  }
  async getTicketComments(...args: Parameters<IStorage["getTicketComments"]>) {
    return getTicketComments(...args);
  }
  async createTicketComment(...args: Parameters<IStorage["createTicketComment"]>) {
    return createTicketComment(...args);
  }
  async getSlaPolicies(...args: Parameters<IStorage["getSlaPolicies"]>) {
    return getSlaPolicies(...args);
  }
  async getSlaPolicy(...args: Parameters<IStorage["getSlaPolicy"]>) {
    return getSlaPolicy(...args);
  }
  async createSlaPolicy(...args: Parameters<IStorage["createSlaPolicy"]>) {
    return createSlaPolicy(...args);
  }
  async getCannedResponses(...args: Parameters<IStorage["getCannedResponses"]>) {
    return getCannedResponses(...args);
  }
  async getCannedResponse(...args: Parameters<IStorage["getCannedResponse"]>) {
    return getCannedResponse(...args);
  }
  async createCannedResponse(...args: Parameters<IStorage["createCannedResponse"]>) {
    return createCannedResponse(...args);
  }
  async updateCannedResponse(...args: Parameters<IStorage["updateCannedResponse"]>) {
    return updateCannedResponse(...args);
  }
  async getTicketStats(...args: Parameters<IStorage["getTicketStats"]>) {
    return getTicketStats(...args);
  }
  async createTicketStatusHistory(...args: Parameters<IStorage["createTicketStatusHistory"]>) {
    return createTicketStatusHistory(...args);
  }
  async getTicketStatusHistory(...args: Parameters<IStorage["getTicketStatusHistory"]>) {
    return getTicketStatusHistory(...args);
  }
  async getTicketStatusHistoryWithUsers(
    ...args: Parameters<IStorage["getTicketStatusHistoryWithUsers"]>
  ) {
    return getTicketStatusHistoryWithUsers(...args);
  }
  async createClientInvitation(...args: Parameters<IStorage["createClientInvitation"]>) {
    return createClientInvitation(...args);
  }
  async getClientInvitation(...args: Parameters<IStorage["getClientInvitation"]>) {
    return getClientInvitation(...args);
  }
  async getClientInvitationByToken(...args: Parameters<IStorage["getClientInvitationByToken"]>) {
    return getClientInvitationByToken(...args);
  }
  async getClientInvitations(...args: Parameters<IStorage["getClientInvitations"]>) {
    return getClientInvitations(...args);
  }
  async updateClientInvitation(...args: Parameters<IStorage["updateClientInvitation"]>) {
    return updateClientInvitation(...args);
  }
  async acceptClientInvitation(...args: Parameters<IStorage["acceptClientInvitation"]>) {
    return acceptClientInvitation(...args);
  }
  async revokeClientInvitation(...args: Parameters<IStorage["revokeClientInvitation"]>) {
    return revokeClientInvitation(...args);
  }
  async expireStaleInvitations(...args: Parameters<IStorage["expireStaleInvitations"]>) {
    return expireStaleInvitations(...args);
  }
  async getPlatformStaff(...args: Parameters<IStorage["getPlatformStaff"]>) {
    return getPlatformStaff(...args);
  }
  async getPlatformStaffMember(...args: Parameters<IStorage["getPlatformStaffMember"]>) {
    return getPlatformStaffMember(...args);
  }
  async getPlatformStaffByEmail(...args: Parameters<IStorage["getPlatformStaffByEmail"]>) {
    return getPlatformStaffByEmail(...args);
  }
  async createPlatformStaff(...args: Parameters<IStorage["createPlatformStaff"]>) {
    return createPlatformStaff(...args);
  }
  async updatePlatformStaff(...args: Parameters<IStorage["updatePlatformStaff"]>) {
    return updatePlatformStaff(...args);
  }
  async deactivatePlatformStaff(...args: Parameters<IStorage["deactivatePlatformStaff"]>) {
    return deactivatePlatformStaff(...args);
  }
  async getAirdropCompliance(...args: Parameters<IStorage["getAirdropCompliance"]>) {
    return getAirdropCompliance(...args);
  }
  async getAirdropComplianceStats(...args: Parameters<IStorage["getAirdropComplianceStats"]>) {
    return getAirdropComplianceStats(...args);
  }
  async getAuditLogs(...args: Parameters<IStorage["getAuditLogs"]>) {
    return getAuditLogs(...args);
  }
  async getAuditLogsWithFilters(...args: Parameters<IStorage["getAuditLogsWithFilters"]>) {
    return getAuditLogsWithFilters(...args);
  }
  async createAuditLog(...args: Parameters<IStorage["createAuditLog"]>) {
    return createAuditLog(...args);
  }
  async getMaturityAssessments(...args: Parameters<IStorage["getMaturityAssessments"]>) {
    return getMaturityAssessments(...args);
  }
  async getMaturityAssessment(...args: Parameters<IStorage["getMaturityAssessment"]>) {
    return getMaturityAssessment(...args);
  }
  async createMaturityAssessment(...args: Parameters<IStorage["createMaturityAssessment"]>) {
    return createMaturityAssessment(...args);
  }
  async updateMaturityAssessment(...args: Parameters<IStorage["updateMaturityAssessment"]>) {
    return updateMaturityAssessment(...args);
  }
  async getMaturityQuestions(...args: Parameters<IStorage["getMaturityQuestions"]>) {
    return getMaturityQuestions(...args);
  }
  async getMaturityQuestionsByDomain(
    ...args: Parameters<IStorage["getMaturityQuestionsByDomain"]>
  ) {
    return getMaturityQuestionsByDomain(...args);
  }
  async createMaturityQuestion(...args: Parameters<IStorage["createMaturityQuestion"]>) {
    return createMaturityQuestion(...args);
  }
  async getMaturityResponsesByAssessment(
    ...args: Parameters<IStorage["getMaturityResponsesByAssessment"]>
  ) {
    return getMaturityResponsesByAssessment(...args);
  }
  async createMaturityResponse(...args: Parameters<IStorage["createMaturityResponse"]>) {
    return createMaturityResponse(...args);
  }
  async updateMaturityResponse(...args: Parameters<IStorage["updateMaturityResponse"]>) {
    return updateMaturityResponse(...args);
  }
  async getAuditFindings(...args: Parameters<IStorage["getAuditFindings"]>) {
    return getAuditFindings(...args);
  }
  async getAuditFinding(...args: Parameters<IStorage["getAuditFinding"]>) {
    return getAuditFinding(...args);
  }
  async createAuditFinding(...args: Parameters<IStorage["createAuditFinding"]>) {
    return createAuditFinding(...args);
  }
  async updateAuditFinding(...args: Parameters<IStorage["updateAuditFinding"]>) {
    return updateAuditFinding(...args);
  }
  async getAuditFindingsCount(...args: Parameters<IStorage["getAuditFindingsCount"]>) {
    return getAuditFindingsCount(...args);
  }
  async getKpiMetrics(...args: Parameters<IStorage["getKpiMetrics"]>) {
    return getKpiMetrics(...args);
  }
  async getKpiMetricsByPeriod(...args: Parameters<IStorage["getKpiMetricsByPeriod"]>) {
    return getKpiMetricsByPeriod(...args);
  }
  async createKpiMetric(...args: Parameters<IStorage["createKpiMetric"]>) {
    return createKpiMetric(...args);
  }
  async getPiaTemplates(...args: Parameters<IStorage["getPiaTemplates"]>) {
    return getPiaTemplates(...args);
  }
  async getPiaTemplate(...args: Parameters<IStorage["getPiaTemplate"]>) {
    return getPiaTemplate(...args);
  }
  async createPiaTemplate(...args: Parameters<IStorage["createPiaTemplate"]>) {
    return createPiaTemplate(...args);
  }
  async updatePiaTemplate(...args: Parameters<IStorage["updatePiaTemplate"]>) {
    return updatePiaTemplate(...args);
  }
  async getDsarSlaConfigs(...args: Parameters<IStorage["getDsarSlaConfigs"]>) {
    return getDsarSlaConfigs(...args);
  }
  async getDsarSlaConfigByRegulation(
    ...args: Parameters<IStorage["getDsarSlaConfigByRegulation"]>
  ) {
    return getDsarSlaConfigByRegulation(...args);
  }
  async createDsarSlaConfig(...args: Parameters<IStorage["createDsarSlaConfig"]>) {
    return createDsarSlaConfig(...args);
  }
  async updateDsarSlaConfig(...args: Parameters<IStorage["updateDsarSlaConfig"]>) {
    return updateDsarSlaConfig(...args);
  }
  async getBenchmarkScores(...args: Parameters<IStorage["getBenchmarkScores"]>) {
    return getBenchmarkScores(...args);
  }
  async getBenchmarkScoresByFramework(
    ...args: Parameters<IStorage["getBenchmarkScoresByFramework"]>
  ) {
    return getBenchmarkScoresByFramework(...args);
  }
  async createBenchmarkScore(...args: Parameters<IStorage["createBenchmarkScore"]>) {
    return createBenchmarkScore(...args);
  }
  async upsertBenchmarkScore(...args: Parameters<IStorage["upsertBenchmarkScore"]>) {
    return upsertBenchmarkScore(...args);
  }
  async batchUpsertBenchmarkScores(...args: Parameters<IStorage["batchUpsertBenchmarkScores"]>) {
    return batchUpsertBenchmarkScores(...args);
  }
  async deleteBenchmarkScores(...args: Parameters<IStorage["deleteBenchmarkScores"]>) {
    return deleteBenchmarkScores(...args);
  }
  async getIndustryBenchmarks(...args: Parameters<IStorage["getIndustryBenchmarks"]>) {
    return getIndustryBenchmarks(...args);
  }
  async getIndustryBenchmarksByFramework(
    ...args: Parameters<IStorage["getIndustryBenchmarksByFramework"]>
  ) {
    return getIndustryBenchmarksByFramework(...args);
  }
  async createIndustryBenchmark(...args: Parameters<IStorage["createIndustryBenchmark"]>) {
    return createIndustryBenchmark(...args);
  }
  async batchCreateIndustryBenchmarks(
    ...args: Parameters<IStorage["batchCreateIndustryBenchmarks"]>
  ) {
    return batchCreateIndustryBenchmarks(...args);
  }
  async upsertIndustryBenchmark(...args: Parameters<IStorage["upsertIndustryBenchmark"]>) {
    return upsertIndustryBenchmark(...args);
  }
  async getEvidencePackages(...args: Parameters<IStorage["getEvidencePackages"]>) {
    return getEvidencePackages(...args);
  }
  async getEvidencePackage(...args: Parameters<IStorage["getEvidencePackage"]>) {
    return getEvidencePackage(...args);
  }
  async createEvidencePackage(...args: Parameters<IStorage["createEvidencePackage"]>) {
    return createEvidencePackage(...args);
  }
  async updateEvidencePackage(...args: Parameters<IStorage["updateEvidencePackage"]>) {
    return updateEvidencePackage(...args);
  }
  async deleteEvidencePackage(...args: Parameters<IStorage["deleteEvidencePackage"]>) {
    return deleteEvidencePackage(...args);
  }
  async getAuditExportRequests(...args: Parameters<IStorage["getAuditExportRequests"]>) {
    return getAuditExportRequests(...args);
  }
  async getAuditExportRequest(...args: Parameters<IStorage["getAuditExportRequest"]>) {
    return getAuditExportRequest(...args);
  }
  async createAuditExportRequest(...args: Parameters<IStorage["createAuditExportRequest"]>) {
    return createAuditExportRequest(...args);
  }
  async updateAuditExportRequest(...args: Parameters<IStorage["updateAuditExportRequest"]>) {
    return updateAuditExportRequest(...args);
  }
  async getAuditControlMappings(...args: Parameters<IStorage["getAuditControlMappings"]>) {
    return getAuditControlMappingsDb(...args);
  }
  async getAuditControlMapping(...args: Parameters<IStorage["getAuditControlMapping"]>) {
    return getAuditControlMappingDb(...args);
  }
  async createAuditControlMapping(...args: Parameters<IStorage["createAuditControlMapping"]>) {
    return createAuditControlMappingDb(...args);
  }
  async seedAuditControlMappings(...args: Parameters<IStorage["seedAuditControlMappings"]>) {
    return seedAuditControlMappingsDb(...args);
  }

  // Jurisdictional Assessments
  async getEuFriaAssessments(...args: Parameters<IStorage["getEuFriaAssessments"]>) {
    return getEuFriaAssessments(...args);
  }
  async getEuFriaAssessment(...args: Parameters<IStorage["getEuFriaAssessment"]>) {
    return getEuFriaAssessment(...args);
  }
  async createEuFriaAssessment(...args: Parameters<IStorage["createEuFriaAssessment"]>) {
    return createEuFriaAssessment(...args);
  }
  async updateEuFriaAssessment(...args: Parameters<IStorage["updateEuFriaAssessment"]>) {
    return updateEuFriaAssessment(...args);
  }

  async getTexasTraigaReports(...args: Parameters<IStorage["getTexasTraigaReports"]>) {
    return getTexasTraigaReports(...args);
  }
  async getTexasTraigaReport(...args: Parameters<IStorage["getTexasTraigaReport"]>) {
    return getTexasTraigaReport(...args);
  }
  async createTexasTraigaReport(...args: Parameters<IStorage["createTexasTraigaReport"]>) {
    return createTexasTraigaReport(...args);
  }
  async updateTexasTraigaReport(...args: Parameters<IStorage["updateTexasTraigaReport"]>) {
    return updateTexasTraigaReport(...args);
  }

  async getTexasTcdpaAssessments(...args: Parameters<IStorage["getTexasTcdpaAssessments"]>) {
    return getTexasTcdpaAssessments(...args);
  }
  async getTexasTcdpaAssessment(...args: Parameters<IStorage["getTexasTcdpaAssessment"]>) {
    return getTexasTcdpaAssessment(...args);
  }
  async createTexasTcdpaAssessment(...args: Parameters<IStorage["createTexasTcdpaAssessment"]>) {
    return createTexasTcdpaAssessment(...args);
  }
  async updateTexasTcdpaAssessment(...args: Parameters<IStorage["updateTexasTcdpaAssessment"]>) {
    return updateTexasTcdpaAssessment(...args);
  }

  async getNdpaComplianceAuditReturns(
    ...args: Parameters<IStorage["getNdpaComplianceAuditReturns"]>
  ) {
    return getNdpaComplianceAuditReturns(...args);
  }
  async getNdpaComplianceAuditReturn(
    ...args: Parameters<IStorage["getNdpaComplianceAuditReturn"]>
  ) {
    return getNdpaComplianceAuditReturn(...args);
  }
  async createNdpaComplianceAuditReturn(
    ...args: Parameters<IStorage["createNdpaComplianceAuditReturn"]>
  ) {
    return createNdpaComplianceAuditReturn(...args);
  }
  async updateNdpaComplianceAuditReturn(
    ...args: Parameters<IStorage["updateNdpaComplianceAuditReturn"]>
  ) {
    return updateNdpaComplianceAuditReturn(...args);
  }

  async getNdpaDtiaAssessments(...args: Parameters<IStorage["getNdpaDtiaAssessments"]>) {
    return getNdpaDtiaAssessments(...args);
  }
  async getNdpaDtiaAssessment(...args: Parameters<IStorage["getNdpaDtiaAssessment"]>) {
    return getNdpaDtiaAssessment(...args);
  }
  async createNdpaDtiaAssessment(...args: Parameters<IStorage["createNdpaDtiaAssessment"]>) {
    return createNdpaDtiaAssessment(...args);
  }
  async updateNdpaDtiaAssessment(...args: Parameters<IStorage["updateNdpaDtiaAssessment"]>) {
    return updateNdpaDtiaAssessment(...args);
  }

  async getSaudiPdplAssessments(...args: Parameters<IStorage["getSaudiPdplAssessments"]>) {
    return getSaudiPdplAssessments(...args);
  }
  async getSaudiPdplAssessment(...args: Parameters<IStorage["getSaudiPdplAssessment"]>) {
    return getSaudiPdplAssessment(...args);
  }
  async createSaudiPdplAssessment(...args: Parameters<IStorage["createSaudiPdplAssessment"]>) {
    return createSaudiPdplAssessment(...args);
  }
  async updateSaudiPdplAssessment(...args: Parameters<IStorage["updateSaudiPdplAssessment"]>) {
    return updateSaudiPdplAssessment(...args);
  }

  async getChinaCacAssessments(...args: Parameters<IStorage["getChinaCacAssessments"]>) {
    return getChinaCacAssessments(...args);
  }
  async getChinaCacAssessment(...args: Parameters<IStorage["getChinaCacAssessment"]>) {
    return getChinaCacAssessment(...args);
  }
  async createChinaCacAssessment(...args: Parameters<IStorage["createChinaCacAssessment"]>) {
    return createChinaCacAssessment(...args);
  }
  async updateChinaCacAssessment(...args: Parameters<IStorage["updateChinaCacAssessment"]>) {
    return updateChinaCacAssessment(...args);
  }

  async getIndiaDpdpaAssessments(...args: Parameters<IStorage["getIndiaDpdpaAssessments"]>) {
    return getIndiaDpdpaAssessments(...args);
  }
  async getIndiaDpdpaAssessment(...args: Parameters<IStorage["getIndiaDpdpaAssessment"]>) {
    return getIndiaDpdpaAssessment(...args);
  }
  async createIndiaDpdpaAssessment(...args: Parameters<IStorage["createIndiaDpdpaAssessment"]>) {
    return createIndiaDpdpaAssessment(...args);
  }
  async updateIndiaDpdpaAssessment(...args: Parameters<IStorage["updateIndiaDpdpaAssessment"]>) {
    return updateIndiaDpdpaAssessment(...args);
  }

  async getExportAttestations(...args: Parameters<IStorage["getExportAttestations"]>) {
    return getExportAttestations(...args);
  }
  async createExportAttestation(...args: Parameters<IStorage["createExportAttestation"]>) {
    return createExportAttestation(...args);
  }
}

export const storage = new DatabaseStorage();
