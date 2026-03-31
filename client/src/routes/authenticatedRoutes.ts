import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

const NotFound = lazy(() => import("@/pages/not-found"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ClientRecordDetail = lazy(() => import("@/pages/operations/ClientRecordDetail"));
const DSARManagement = lazy(() => import("@/pages/privacy/DSARManagement"));
const DataInventory = lazy(() => import("@/pages/privacy/DataInventory"));
const CryptoShredding = lazy(() => import("@/pages/privacy/CryptoShredding"));
const DataPortability = lazy(() => import("@/pages/privacy/DataPortability"));
const TrainingCenter = lazy(() => import("@/pages/training/TrainingCenter"));
const Achievements = lazy(() => import("@/pages/training/Achievements"));
const Policies = lazy(() => import("@/pages/compliance/Policies"));
const PolicyDetail = lazy(() => import("@/pages/compliance/PolicyDetail"));
const AccessControl = lazy(() => import("@/pages/security/AccessControl"));
const AccessReviews = lazy(() => import("@/pages/security/AccessReviews"));

const PrivacyControls = lazy(() => import("@/pages/compliance/PrivacyControls"));
const EnterpriseControls = lazy(() => import("@/pages/compliance/EnterpriseControls"));
const RegulatoryIntelligence = lazy(() => import("@/pages/regulatory/RegulatoryIntelligence"));
const RegulatoryCrossReference = lazy(() => import("@/pages/regulatory/RegulatoryCrossReference"));
const LegalHierarchy = lazy(() => import("@/pages/privacy/LegalHierarchy"));
const LegalBasisJustification = lazy(() => import("@/pages/privacy/LegalBasisJustification"));
const ConsentPreferenceCenter = lazy(() => import("@/pages/privacy/ConsentPreferenceCenter"));
const ImplementationRoadmap = lazy(() => import("@/pages/compliance/ImplementationRoadmap"));
const DPIA = lazy(() => import("@/pages/privacy/DPIA"));
const PrivacyImpact = lazy(() => import("@/pages/privacy/PrivacyImpact"));
const ImplementationPlaybook = lazy(() => import("@/pages/compliance/ImplementationPlaybook"));
const Playbooks = lazy(() => import("@/pages/compliance/Playbooks"));

const ComplianceProcesses = lazy(() => import("@/pages/compliance/ComplianceProcesses"));
const UnifiedProgress = lazy(() => import("@/pages/compliance/UnifiedProgress"));
const ComplianceAutopilotPage = lazy(() => import("@/pages/compliance/ComplianceAutopilotPage"));
const AutomationHub = lazy(() => import("@/pages/operations/AutomationHub"));
const AutomationStudio = lazy(() => import("@/pages/operations/AutomationStudio"));
const AutonomousAgents = lazy(() => import("@/pages/operations/AutonomousAgents"));
const OperationsCommandCenter = lazy(() => import("@/pages/operations/OperationsCommandCenter"));
const ValidationDashboard = lazy(() => import("@/pages/operations/ValidationDashboard"));
const PredictiveComplianceAgent = lazy(() => import("@/pages/operations/PredictiveComplianceAgent"));
const LifecycleOnboarding = lazy(() => import("@/pages/compliance/LifecycleOnboarding"));
const First30Days = lazy(() => import("@/pages/compliance/First30Days"));
const ComplianceGapAssessment = lazy(() => import("@/pages/compliance/ComplianceGapAssessment"));
const LifecycleDashboard = lazy(() => import("@/pages/compliance/LifecycleDashboard"));
const ProgramBlueprint = lazy(() => import("@/pages/compliance/ProgramBlueprint"));
const SecurityQuestionnaire = lazy(() => import("@/pages/security/SecurityQuestionnaire"));
const ComprehensiveProgram = lazy(() => import("@/pages/compliance/ComprehensiveProgram"));
const ComplianceGuidanceHub = lazy(() => import("@/pages/guidance/ComplianceGuidanceHub"));
const AuditFindings = lazy(() => import("@/pages/audit/AuditFindings"));
const AuditPackageExport = lazy(() => import("@/pages/audit/AuditPackageExport"));
const ControlGapAnalysis = lazy(() => import("@/pages/audit/ControlGapAnalysis"));
const PreFlightAuditCheck = lazy(() => import("@/pages/audit/PreFlightAuditCheck"));
const VendorManagement = lazy(() => import("@/pages/third-party/VendorManagement"));
const ThirdPartyRisk = lazy(() => import("@/pages/third-party/ThirdPartyRisk"));
const CustodyOutsourcing = lazy(() => import("@/pages/third-party/CustodyOutsourcing"));
const ResponsibilityAllocation = lazy(() => import("@/pages/third-party/ResponsibilityAllocation"));
const ConsentManagement = lazy(() => import("@/pages/privacy/ConsentManagement"));
const ConsentHub = lazy(() => import("@/pages/privacy/ConsentHub"));
const ConsentPlatform = lazy(() => import("@/pages/privacy/ConsentPlatform"));
const PrivacyNoticeManagement = lazy(() => import("@/pages/privacy/PrivacyNoticeManagement"));
const ConsentOrchestration = lazy(() => import("@/pages/privacy/ConsentOrchestration"));
const RopaGenerator = lazy(() => import("@/pages/privacy/RopaGenerator"));
const PiaTemplates = lazy(() => import("@/pages/compliance/PiaTemplates"));
const PolicyWorkspace = lazy(() => import("@/pages/compliance/PolicyWorkspace"));
const PolicyDraftEditor = lazy(() => import("@/pages/compliance/PolicyDraftEditor"));
const TemplateLandscape = lazy(() => import("@/pages/templates/TemplateLandscape"));
const TemplateLibrary = lazy(() => import("@/pages/templates/TemplateLibrary"));
const ControlsLibrary = lazy(() => import("@/pages/compliance/ControlsLibrary"));
const ScorecardExport = lazy(() => import("@/pages/compliance/ScorecardExport"));
const EvidenceChainVisualization = lazy(() => import("@/pages/compliance/EvidenceChainVisualization"));
const ISOGapAnalysis = lazy(() => import("@/pages/compliance/ISOGapAnalysis"));
const ComplianceGovernance = lazy(() => import("@/pages/compliance/ComplianceGovernance"));
const CertIncidentResponse = lazy(() => import("@/pages/compliance/IncidentResponse"));
const InternalAuditProgram = lazy(() => import("@/pages/compliance/InternalAuditProgram"));
const SecurityTraining = lazy(() => import("@/pages/compliance/SecurityTraining"));
const PhysicalSecurityEvidence = lazy(() => import("@/pages/compliance/PhysicalSecurityEvidence"));
const SdkExamples = lazy(() => import("@/pages/integrations/sdk-examples"));
const ApiDocumentation = lazy(() => import("@/pages/integrations/api-documentation"));
const ApiKeys = lazy(() => import("@/pages/integrations/api-keys"));
const IntegrationHub = lazy(() => import("@/pages/integrations/IntegrationHub"));
const Webhooks = lazy(() => import("@/pages/integrations/webhooks"));
const ComplianceCalendar = lazy(() => import("@/pages/compliance/ComplianceCalendar"));
const ExecutiveDashboard = lazy(() => import("@/pages/analytics/ExecutiveDashboard"));
const ComplianceCommandCenter = lazy(() => import("@/pages/analytics/ComplianceCommandCenter"));
const StrategicResilienceHub = lazy(() => import("@/pages/resilience/StrategicResilienceHub"));
const AIVerificationHub = lazy(() => import("@/pages/ai/AIVerificationHub"));
const CrossBorderBridge = lazy(() => import("@/pages/compliance/CrossBorderBridge"));
const Reports = lazy(() => import("@/pages/analytics/Reports"));
const AIGovernance = lazy(() => import("@/pages/ai/AIGovernance"));
const AIAgentGovernance = lazy(() => import("@/pages/ai/AIAgentGovernance"));
const AITrustDashboardPage = lazy(() => import("@/pages/ai/AITrustDashboard"));
const SOXCompliance = lazy(() => import("@/pages/regulatory/SOXCompliance"));
const ChangeManagement = lazy(() => import("@/pages/operations/ChangeManagement"));
const VulnerabilityManagement = lazy(() => import("@/pages/security/VulnerabilityManagement"));
const BCDRTesting = lazy(() => import("@/pages/security/BCDRTesting"));
const PhysicalSecurity = lazy(() => import("@/pages/security/PhysicalSecurity"));
const CyberInsurance = lazy(() => import("@/pages/security/CyberInsurance"));
const MicaDora = lazy(() => import("@/pages/regulatory/MicaDora"));
const MicaArticleMatrix = lazy(() => import("@/pages/blockchain/MicaArticleMatrix"));
const MicaDoraIncidents = lazy(() => import("@/pages/regulatory/MicaDoraIncidents"));
const MicaDoraHub = lazy(() => import("@/pages/regulatory/MicaDoraHub"));
const NCAPassportTracker = lazy(() => import("@/pages/regulatory/NCAPassportTracker"));
const BlockchainAnalytics = lazy(() => import("@/pages/blockchain/BlockchainAnalytics"));
const ChainIntegrations = lazy(() => import("@/pages/blockchain/ChainIntegrations"));
const ChainPartnerships = lazy(() => import("@/pages/blockchain/ChainPartnerships"));
const BlockchainConnections = lazy(() => import("@/pages/blockchain/BlockchainConnections"));
const AnalyticsAggregator = lazy(() => import("@/pages/analytics/AnalyticsAggregator"));
const DeFiCompliance = lazy(() => import("@/pages/blockchain/DeFiCompliance"));
const NFTCompliance = lazy(() => import("@/pages/blockchain/NFTCompliance"));
const StablecoinReserves = lazy(() => import("@/pages/blockchain/StablecoinReserves"));
const AIAssistant = lazy(() => import("@/pages/ai/AIAssistant"));
const AIRecommendations = lazy(() => import("@/pages/ai/AIRecommendations"));
const AIMonitoringDashboard = lazy(() => import("@/pages/ai/AIMonitoringDashboard"));
const Notifications = lazy(() => import("@/pages/settings/Notifications"));
const NotificationCenter = lazy(() => import("@/pages/settings/NotificationCenter"));
const AutomationRulesManager = lazy(() => import("@/pages/operations/AutomationRulesManager"));
const Benchmarks = lazy(() => import("@/pages/analytics/Benchmarks"));
const AssessmentHub = lazy(() => import("@/pages/compliance/AssessmentHub"));
const EvidenceHub = lazy(() => import("@/pages/audit/EvidenceHub"));
const ComplianceNetwork = lazy(() => import("@/pages/compliance/ComplianceNetwork"));
const AuditLog = lazy(() => import("@/pages/audit/AuditLog"));
const Settings = lazy(() => import("@/pages/settings/Settings"));
const Billing = lazy(() => import("@/pages/settings/Billing"));
const BillingSettings = lazy(() => import("@/pages/settings/BillingSettings"));
const Invoices = lazy(() => import("@/pages/settings/Invoices"));
const InvoiceDetail = lazy(() => import("@/pages/settings/InvoiceDetail"));
const PrivacyAssessmentSuite = lazy(() => import("@/pages/privacy/PrivacyAssessmentSuite"));
const GuidanceCenter = lazy(() => import("@/pages/compliance/GuidanceCenter"));
const ReadinessPathsPage = lazy(() => import("@/pages/compliance/ReadinessPathsPage"));
const NavigationAnalyticsDashboard = lazy(() => import("@/pages/analytics/NavigationAnalyticsDashboard"));
const ChainNetworksDashboard = lazy(() => import("@/pages/blockchain/ChainNetworksDashboard"));
const CustomerChainEvidence = lazy(() => import("@/pages/blockchain/CustomerChainEvidence"));
const DiagramEditor = lazy(() => import("@/pages/diagrams/DiagramEditor"));
const LGPDCompliance = lazy(() => import("@/pages/regulatory/LGPDCompliance"));
const APACCompliance = lazy(() => import("@/pages/regulatory/APACCompliance"));
const DPDPACompliance = lazy(() => import("@/pages/regulatory/DPDPACompliance"));
const RegionalCompliance = lazy(() => import("@/pages/regulatory/RegionalCompliance"));
const GdprCompliance = lazy(() => import("@/pages/regulatory/GdprCompliance"));
const BiometricPrivacy = lazy(() => import("@/pages/privacy/BiometricPrivacy"));
const CookieProfiling = lazy(() => import("@/pages/privacy/CookieProfiling"));
const DestructionCertificates = lazy(() => import("@/pages/privacy/DestructionCertificates"));
const IncidentHub = lazy(() => import("@/pages/incidents/IncidentHub"));
const PrivacyLinter = lazy(() => import("@/pages/privacy/PrivacyLinter"));
const SmartContractAudit = lazy(() => import("@/pages/blockchain/SmartContractAudit"));
const BlockchainAuditReadiness = lazy(() => import("@/pages/blockchain/BlockchainAuditReadiness"));
const PrivacyOps = lazy(() => import("@/pages/privacy/PrivacyOps"));
const RCSAPage = lazy(() => import("@/pages/compliance/RCSAPage"));
const RegulatoryDefense = lazy(() => import("@/pages/regulatory/RegulatoryDefense"));
const MicaWhitePaper = lazy(() => import("@/pages/regulatory/MicaWhitePaper"));
const IXBRLWhitePaper = lazy(() => import("@/pages/regulatory/IXBRLWhitePaper"));
const TravelRuleGateway = lazy(() => import("@/pages/blockchain/TravelRuleGateway"));
const CaspLicensing = lazy(() => import("@/pages/blockchain/CaspLicensing"));
const BsaAmlCompliance = lazy(() => import("@/pages/blockchain/BsaAmlCompliance"));
const MarketAbuseSurveillance = lazy(() => import("@/pages/blockchain/MarketAbuseSurveillance"));
const MultiChainCompliance = lazy(() => import("@/pages/blockchain/MultiChainCompliance"));
const SandboxProgram = lazy(() => import("@/pages/blockchain/SandboxProgram"));
const DAOGovernance = lazy(() => import("@/pages/blockchain/DAOGovernance"));
const TaxReporting = lazy(() => import("@/pages/blockchain/TaxReporting"));
const CARFTaxReporting = lazy(() => import("@/pages/blockchain/CARFTaxReporting"));
const ComplianceCopilot = lazy(() => import("@/pages/compliance/ComplianceCopilot"));
const PredictiveIntel = lazy(() => import("@/pages/operations/PredictiveIntel"));
const VASPConsortium = lazy(() => import("@/pages/blockchain/VASPConsortium"));
const RegulatoryLiaison = lazy(() => import("@/pages/regulatory/RegulatoryLiaison"));
const CrossBorderTransfers = lazy(() => import("@/pages/privacy/CrossBorderTransfers"));
const WhistleblowerPortal = lazy(() => import("@/pages/security/WhistleblowerPortal"));
const ChainStatus = lazy(() => import("@/pages/blockchain/ChainStatus"));
const L2BridgeMonitoring = lazy(() => import("@/pages/blockchain/L2BridgeMonitoring"));
const RemediationDashboard = lazy(() => import("@/pages/operations/RemediationDashboard"));
const ZKAttestation = lazy(() => import("@/pages/blockchain/ZKAttestation"));
const ZKComplianceProofs = lazy(() => import("@/pages/blockchain/ZKComplianceProofs"));
const ProofOfReserves = lazy(() => import("@/pages/blockchain/ProofOfReserves"));
const RuntimeMonitoring = lazy(() => import("@/pages/blockchain/RuntimeMonitoring"));
const GlobalMarketAccess = lazy(() => import("@/pages/global-market-access"));
const RegulatoryKnowledgeGraph = lazy(() => import("@/pages/regulatory/RegulatoryKnowledgeGraph"));
const RegulatorSubmissions = lazy(() => import("@/pages/regulatory/RegulatorSubmissions"));
const ConsortiumAlerts = lazy(() => import("@/pages/blockchain/ConsortiumAlerts"));
const AttestationMarketplace = lazy(() => import("@/pages/blockchain/AttestationMarketplace"));
const CompliancePassport = lazy(() => import("@/pages/compliance/CompliancePassport"));
const PolicyProvenance = lazy(() => import("@/pages/blockchain/PolicyProvenance"));
const HealthcareGovernance = lazy(() => import("@/pages/healthcare/HealthcareGovernance"));
const RegulatorExports = lazy(() => import("@/pages/regulatory/RegulatorExports"));
const ExecutiveLiability = lazy(() => import("@/pages/regulatory/ExecutiveLiability"));
const BYOKManagement = lazy(() => import("@/pages/security/BYOKManagement"));
const SovereignReporting = lazy(() => import("@/pages/regulatory/SovereignReporting"));
const DigitalSignatureHub = lazy(() => import("@/pages/security/DigitalSignatureHub"));
const Agreements = lazy(() => import("@/pages/security/Agreements"));
const ClientOnboardingWizard = lazy(() => import("@/pages/onboarding/ClientOnboarding"));
const MissionControlGrid = lazy(() => import("@/components/dashboard/MissionControlGrid").then(mod => ({ default: mod.MissionControlGrid })));
const StatementOfApplicability = lazy(() => import("@/pages/audit/StatementOfApplicability"));
const RiskTreatmentPlan = lazy(() => import("@/pages/audit/RiskTreatmentPlan"));
const OccCryptoCustodyAuditProgram = lazy(() => import("@/pages/blockchain/OccCryptoCustodyAuditProgram"));
const CertificationHub = lazy(() => import("@/pages/audit/CertificationHub"));
const DataDiscovery = lazy(() => import("@/pages/privacy/DataDiscovery"));
const PrivacyByDesign = lazy(() => import("@/pages/privacy/PrivacyByDesign"));
const DataRedaction = lazy(() => import("@/pages/privacy/DataRedaction"));
const PrivacyPortalAdmin = lazy(() => import("@/pages/privacy/PrivacyPortalAdmin"));
const TrustCenterSettings = lazy(() => import("@/pages/trust/TrustCenterSettings"));
const SupportTickets = lazy(() => import("@/pages/settings/SupportTickets"));
const PlatformStatus = lazy(() => import("@/pages/PlatformStatus"));
const ReleaseNotes = lazy(() => import("@/pages/ReleaseNotes"));
const CustomerPortalManual = lazy(() => import("@/pages/operations/CustomerPortalManual"));
const WorkflowBuilder = lazy(() => import("@/pages/operations/WorkflowBuilder"));
const ISO27701GapAnalysis = lazy(() => import("@/pages/compliance/ISO27701GapAnalysis"));
const AuditReportBuilder = lazy(() => import("@/pages/audit/AuditReportBuilder"));
const InternalAuditManagement = lazy(() => import("@/pages/audit/InternalAuditManagement"));
const EvidenceAnchoring = lazy(() => import("@/pages/compliance/EvidenceAnchoring"));
const FeatureHub = lazy(() => import("@/pages/navigation/FeatureHub"));
const PrivacyComplaintTracking = lazy(() => import("@/pages/privacy/PrivacyComplaintTracking"));
const RetentionScheduleManagement = lazy(() => import("@/pages/privacy/RetentionScheduleManagement"));
const DataCorrectionPropagation = lazy(() => import("@/pages/privacy/DataCorrectionPropagation"));

export const authenticatedRoutes: RouteConfig[] = [
  { path: "/features/:domainId", component: FeatureHub, category: "authenticated", requiresAuth: true },
  { path: "/features", component: FeatureHub, category: "authenticated", requiresAuth: true },
  { path: "/lifecycle/onboarding", component: LifecycleOnboarding, category: "authenticated", requiresAuth: true },
  { path: "/onboarding", component: ClientOnboardingWizard, category: "authenticated", requiresAuth: true },
  { path: "/lifecycle/blueprint/:id", component: ProgramBlueprint, category: "authenticated", requiresAuth: true },
  { path: "/lifecycle", component: LifecycleDashboard, category: "authenticated", requiresAuth: true },
  { path: "/first-30-days", component: First30Days, category: "authenticated", requiresAuth: true },
  { path: "/policies", component: Policies, category: "authenticated", requiresAuth: true },
  { path: "/policies/:id", component: PolicyDetail, category: "authenticated", requiresAuth: true },
  { path: "/data-inventory", component: DataInventory, category: "authenticated", requiresAuth: true },
  { path: "/data-portability", component: DataPortability, category: "authenticated", requiresAuth: true },
  { path: "/pia-templates", component: PiaTemplates, category: "authenticated", requiresAuth: true },
  { path: "/policy-templates", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/policy-workspace?tab=template-library" },
  { path: "/policy-workspace", component: PolicyWorkspace, category: "authenticated", requiresAuth: true },
  { path: "/policy-draft/:id", component: PolicyDraftEditor, category: "authenticated", requiresAuth: true },
  { path: "/pia", component: PrivacyImpact, category: "authenticated", requiresAuth: true },
  { path: "/dpia", component: DPIA, category: "authenticated", requiresAuth: true },
  { path: "/assessment-hub", component: AssessmentHub, category: "authenticated", requiresAuth: true },
  { path: "/evidence-hub", component: EvidenceHub, category: "authenticated", requiresAuth: true },
  { path: "/evidence-anchoring", component: EvidenceAnchoring, category: "authenticated", requiresAuth: true, premiumFeature: "evidence_integrity" },
  { path: "/compliance-gap-assessment", component: ComplianceGapAssessment, category: "authenticated", requiresAuth: true, redirectTo: "/assessment-hub?tab=gap" },
  { path: "/maturity-assessment", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/assessment-hub?tab=maturity" },
  { path: "/security-questionnaire", component: SecurityQuestionnaire, category: "authenticated", requiresAuth: true },
  { path: "/comprehensive-program", component: ComprehensiveProgram, category: "authenticated", requiresAuth: true },
  { path: "/guidance/:topic", component: ComplianceGuidanceHub, category: "authenticated", requiresAuth: true },
  { path: "/audit-readiness", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=audit-overview" },
  { path: "/control-gap-analysis", component: ControlGapAnalysis, category: "authenticated", requiresAuth: true },
  { path: "/stage2-readiness", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=audit-overview" },
  { path: "/stage2-readiness-hub", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=audit-overview" },
  { path: "/audit-package-export", component: AuditPackageExport, category: "authenticated", requiresAuth: true },
  { path: "/auditor-exports", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=evidence-exports" },
  { path: "/pre-flight-audit-check", component: PreFlightAuditCheck, category: "authenticated", requiresAuth: true },
  { path: "/benchmarks", component: Benchmarks, category: "authenticated", requiresAuth: true },
  { path: "/compliance-network", component: ComplianceNetwork, category: "authenticated", requiresAuth: true },
  { path: "/training", component: TrainingCenter, category: "authenticated", requiresAuth: true },
  { path: "/achievements", component: Achievements, category: "authenticated", requiresAuth: true },
  { path: "/privacy-controls", component: PrivacyControls, category: "authenticated", requiresAuth: true },
  { path: "/enterprise-controls", component: EnterpriseControls, category: "authenticated", requiresAuth: true },

  { path: "/crypto-shredding", component: CryptoShredding, category: "authenticated", requiresAuth: true },
  { path: "/access-control", component: AccessControl, category: "authenticated", requiresAuth: true },
  { path: "/access-reviews", component: AccessReviews, category: "authenticated", requiresAuth: true },
  { path: "/implementation-playbook", component: ImplementationPlaybook, category: "authenticated", requiresAuth: true },
  { path: "/playbooks", component: Playbooks, category: "authenticated", requiresAuth: true },
  { path: "/compliance-autopilot", component: ComplianceAutopilotPage, category: "authenticated", requiresAuth: true },
  { path: "/readiness-paths", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/compliance-processes", component: ComplianceProcesses, category: "authenticated", requiresAuth: true },
  { path: "/diagrams", component: DiagramEditor, category: "authenticated", requiresAuth: true },
  { path: "/diagrams/:id", component: DiagramEditor, category: "authenticated", requiresAuth: true },
  { path: "/automation-hub", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/automation-studio", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/autonomous-agents", component: AutonomousAgents, category: "authenticated", requiresAuth: true },
  { path: "/operations-center", component: OperationsCommandCenter, category: "authenticated", requiresAuth: true },
  { path: "/validation-dashboard", component: ValidationDashboard, category: "authenticated", requiresAuth: true },
  { path: "/predictive-agent", component: PredictiveComplianceAgent, category: "authenticated", requiresAuth: true },
  { path: "/unified-progress", component: UnifiedProgress, category: "authenticated", requiresAuth: true },
  { path: "/regulatory-intelligence", component: RegulatoryIntelligence, category: "authenticated", requiresAuth: true, premiumFeature: "regulatory_intelligence" },
  { path: "/law-enforcement", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/incident-hub?tab=law-enforcement" },
  { path: "/regulatory-cross-reference", component: RegulatoryCrossReference, category: "authenticated", requiresAuth: true },
  { path: "/legal-hierarchy", component: LegalHierarchy, category: "authenticated", requiresAuth: true },
  { path: "/legal-basis-justification", component: LegalBasisJustification, category: "authenticated", requiresAuth: true },
  { path: "/privacy-assessment-suite", component: PrivacyAssessmentSuite, category: "authenticated", requiresAuth: true },
  { path: "/transfer-impact-assessment", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/privacy-assessment-suite?tab=transfer-impact" },
  { path: "/lia", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/privacy-assessment-suite?tab=legitimate-interest" },
  { path: "/consent-preference-center", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/consent-hub?tab=preferences" },
  { path: "/implementation-roadmap", component: ImplementationRoadmap, category: "authenticated", requiresAuth: true },
  { path: "/mission-control", component: MissionControlGrid, category: "authenticated", requiresAuth: true },
  { path: "/dashboard", component: Dashboard, category: "authenticated", requiresAuth: true },
  { path: "/client-record/:clientId", component: ClientRecordDetail, category: "authenticated", requiresAuth: true },
  { path: "/navigation-analytics", component: NavigationAnalyticsDashboard, category: "authenticated", requiresAuth: true },
  { path: "/executive-dashboard", component: ExecutiveDashboard, category: "authenticated", requiresAuth: true, premiumFeature: "executive_dashboard" },
  { path: "/compliance-command-center", component: ComplianceCommandCenter, category: "authenticated", requiresAuth: true },
  { path: "/strategic-resilience", component: StrategicResilienceHub, category: "authenticated", requiresAuth: true },
  { path: "/ai-verification-hub", component: AIVerificationHub, category: "authenticated", requiresAuth: true },
  { path: "/cross-border-bridge", component: CrossBorderBridge, category: "authenticated", requiresAuth: true },
  { path: "/reports", component: Reports, category: "authenticated", requiresAuth: true },
  { path: "/dsar", component: DSARManagement, category: "authenticated", requiresAuth: true },
  { path: "/privacy-complaints", component: PrivacyComplaintTracking, category: "authenticated", requiresAuth: true },
  { path: "/retention-schedules", component: RetentionScheduleManagement, category: "authenticated", requiresAuth: true },
  { path: "/data-correction-propagation", component: DataCorrectionPropagation, category: "authenticated", requiresAuth: true },
  { path: "/incident-hub", component: IncidentHub, category: "authenticated", requiresAuth: true },
  { path: "/incidents", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/incident-hub" },
  { path: "/incident-response", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/incident-hub" },
  { path: "/incident-command", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/incident-hub?tab=command" },
  { path: "/audit-workspace-hub", component: NotFound, category: "authenticated", requiresAuth: true, auditDisclaimer: true, redirectTo: "/evidence-hub?tab=audit-overview" },
  { path: "/audit-center", component: NotFound, category: "authenticated", requiresAuth: true, auditDisclaimer: true, redirectTo: "/evidence-hub?tab=audit-overview" },
  { path: "/audit-preparation", component: NotFound, category: "authenticated", requiresAuth: true, auditDisclaimer: true, redirectTo: "/evidence-hub?tab=preparation" },
  { path: "/auditor-workspace", component: NotFound, category: "authenticated", requiresAuth: true, auditDisclaimer: true, redirectTo: "/evidence-hub?tab=evidence-exports" },
  { path: "/breach-management", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/incident-hub?tab=breach" },
  { path: "/audit-findings", component: AuditFindings, category: "authenticated", requiresAuth: true, auditDisclaimer: true, redirectTo: "/evidence-hub?tab=findings" },
  { path: "/audit-log", component: AuditLog, category: "authenticated", requiresAuth: true },
  { path: "/ai-governance", component: AIGovernance, category: "authenticated", requiresAuth: true, premiumFeature: "ai_governance" },
  { path: "/ai-agent-governance", component: AIAgentGovernance, category: "authenticated", requiresAuth: true, premiumFeature: "ai_agent_governance" },
  { path: "/ai-trust-dashboard", component: AITrustDashboardPage, category: "authenticated", requiresAuth: true, premiumFeature: "ai_agent_governance" },
  { path: "/mica-dora", component: MicaDora, category: "authenticated", requiresAuth: true },
  { path: "/mica-article-matrix", component: MicaArticleMatrix, category: "authenticated", requiresAuth: true },
  { path: "/mica-dora-hub", component: MicaDoraHub, category: "authenticated", requiresAuth: true },
  { path: "/global-market-access", component: GlobalMarketAccess, category: "authenticated", requiresAuth: true },
  { path: "/mica-dora-incidents", component: MicaDoraIncidents, category: "authenticated", requiresAuth: true },
  { path: "/executive-liability", component: ExecutiveLiability, category: "authenticated", requiresAuth: true },
  { path: "/nca-passport-tracker", component: NCAPassportTracker, category: "authenticated", requiresAuth: true },
  { path: "/mica-white-paper", component: MicaWhitePaper, category: "authenticated", requiresAuth: true },
  { path: "/ixbrl-white-paper", component: IXBRLWhitePaper, category: "authenticated", requiresAuth: true },
  { path: "/travel-rule", component: TravelRuleGateway, category: "authenticated", requiresAuth: true },
  { path: "/casp-licensing", component: CaspLicensing, category: "authenticated", requiresAuth: true },
  { path: "/bsa-aml", component: BsaAmlCompliance, category: "authenticated", requiresAuth: true },
  { path: "/market-abuse", component: MarketAbuseSurveillance, category: "authenticated", requiresAuth: true },
  { path: "/lgpd-compliance", component: LGPDCompliance, category: "authenticated", requiresAuth: true },
  { path: "/apac-compliance", component: APACCompliance, category: "authenticated", requiresAuth: true },
  { path: "/dpdpa-compliance", component: DPDPACompliance, category: "authenticated", requiresAuth: true },
  { path: "/regional-compliance", component: RegionalCompliance, category: "authenticated", requiresAuth: true },
  { path: "/gdpr-compliance", component: GdprCompliance, category: "authenticated", requiresAuth: true },
  { path: "/statement-of-applicability", component: StatementOfApplicability, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=statement-of-applicability" },
  { path: "/management-review", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=management-review" },
  { path: "/capa-register", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=capa-register" },
  { path: "/risk-treatment-plan", component: RiskTreatmentPlan, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=risk-treatment" },
  { path: "/asset-register", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=asset-register" },
  { path: "/iso-clause-mapping", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=iso-clause-mapping" },
  { path: "/iso-27701-gap-analysis", component: ISO27701GapAnalysis, category: "authenticated", requiresAuth: true },
  { path: "/audit-report-builder", component: AuditReportBuilder, category: "authenticated", requiresAuth: true },
  { path: "/internal-audit-management", component: InternalAuditManagement, category: "authenticated", requiresAuth: true },
  { path: "/continual-improvement", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=improvement" },
  { path: "/internal-audit-plans", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=audit-plans" },
  { path: "/control-effectiveness-testing", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=control-testing" },
  { path: "/evidence-snapshots", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=snapshots" },
  { path: "/competence-matrix", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=improvement" },
  { path: "/communication-register", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=improvement" },
  { path: "/compliance-evidence", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=evidence-portal" },
  { path: "/healthcare-governance", component: HealthcareGovernance, category: "authenticated", requiresAuth: true },
  { path: "/blockchain-hub", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/blockchain-analytics", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/chain-integrations", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/chain-partnerships", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/chain-evidence", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/chain-status", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/blockchain-connections", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/analytics-aggregator", component: AnalyticsAggregator, category: "authenticated", requiresAuth: true },
  { path: "/defi-compliance", component: DeFiCompliance, category: "authenticated", requiresAuth: true },
  { path: "/nft-compliance", component: NFTCompliance, category: "authenticated", requiresAuth: true },
  { path: "/stablecoin-reserves", component: StablecoinReserves, category: "authenticated", requiresAuth: true },
  { path: "/multichain-compliance", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/sandbox-program", component: SandboxProgram, category: "authenticated", requiresAuth: true },
  { path: "/dao-governance", component: DAOGovernance, category: "authenticated", requiresAuth: true },
  { path: "/tax-reporting", component: TaxReporting, category: "authenticated", requiresAuth: true },
  { path: "/carf-tax-reporting", component: CARFTaxReporting, category: "authenticated", requiresAuth: true },
  { path: "/compliance-copilot", component: ComplianceCopilot, category: "authenticated", requiresAuth: true },
  { path: "/predictive-intel", component: PredictiveIntel, category: "authenticated", requiresAuth: true },
  { path: "/evidence-automation", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=automation" },
  { path: "/token-launch", component: NFTCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/nft-compliance?tab=token-launch" },
  { path: "/airdrop-compliance", component: NFTCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/nft-compliance?tab=airdrop" },
  { path: "/consortium", component: VASPConsortium, category: "authenticated", requiresAuth: true },
  { path: "/regulatory-liaison", component: RegulatoryLiaison, category: "authenticated", requiresAuth: true },
  { path: "/bridge-risk", component: L2BridgeMonitoring, category: "authenticated", requiresAuth: true, redirectTo: "/l2-bridge-monitoring?tab=bridge-risk" },
  { path: "/restaking-compliance", component: DeFiCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/defi-compliance?tab=restaking" },
  { path: "/l2-controls", component: L2BridgeMonitoring, category: "authenticated", requiresAuth: true, redirectTo: "/l2-bridge-monitoring?tab=l2-controls" },
  { path: "/l2-bridge-monitoring", component: L2BridgeMonitoring, category: "authenticated", requiresAuth: true },
  { path: "/remediation-dashboard", component: RemediationDashboard, category: "authenticated", requiresAuth: true },
  { path: "/zk-attestation", component: ZKAttestation, category: "authenticated", requiresAuth: true },
  { path: "/zk-compliance-proofs", component: ZKComplianceProofs, category: "authenticated", requiresAuth: true },
  { path: "/proof-of-reserves", component: ProofOfReserves, category: "authenticated", requiresAuth: true },
  { path: "/runtime-monitoring", component: RuntimeMonitoring, category: "authenticated", requiresAuth: true },
  { path: "/oracle-security", component: SmartContractAudit, category: "authenticated", requiresAuth: true, redirectTo: "/smart-contract-audit?tab=oracle-security" },
  { path: "/protocol-upgrades", component: SmartContractAudit, category: "authenticated", requiresAuth: true, redirectTo: "/smart-contract-audit?tab=protocol-upgrades" },
  { path: "/knowledge-graph", component: RegulatoryKnowledgeGraph, category: "authenticated", requiresAuth: true },
  { path: "/regulator-submissions", component: RegulatorSubmissions, category: "authenticated", requiresAuth: true },
  { path: "/consortium-alerts", component: ConsortiumAlerts, category: "authenticated", requiresAuth: true },
  { path: "/attestation-marketplace", component: AttestationMarketplace, category: "authenticated", requiresAuth: true },
  { path: "/digital-signatures", component: DigitalSignatureHub, category: "authenticated", requiresAuth: true },
  { path: "/agreements", component: Agreements, category: "authenticated", requiresAuth: true },
  { path: "/compliance-passport", component: CompliancePassport, category: "authenticated", requiresAuth: true },
  { path: "/policy-provenance", component: PolicyProvenance, category: "authenticated", requiresAuth: true },
  { path: "/regulator-exports", component: RegulatorExports, category: "authenticated", requiresAuth: true },
  { path: "/mev-protection", component: DeFiCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/defi-compliance?tab=mev" },
  { path: "/flash-loan-risk", component: DeFiCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/defi-compliance?tab=flash-loans" },
  { path: "/governance-attacks", component: DAOGovernance, category: "authenticated", requiresAuth: true, redirectTo: "/dao-governance?tab=attacks" },
  { path: "/cross-border-transfers", component: CrossBorderTransfers, category: "authenticated", requiresAuth: true },
  { path: "/whistleblower", component: WhistleblowerPortal, category: "authenticated", requiresAuth: true },
  { path: "/liquidity-pools", component: DeFiCompliance, category: "authenticated", requiresAuth: true, redirectTo: "/defi-compliance?tab=liquidity" },
  { path: "/smart-contract-audit", component: SmartContractAudit, category: "authenticated", requiresAuth: true, premiumFeature: "smart_contract_audit" },
  { path: "/blockchain-audit-readiness", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=blockchain-verification" },
  { path: "/occ-crypto-custody-audit-program", component: OccCryptoCustodyAuditProgram, category: "authenticated", requiresAuth: true },
  { path: "/byok-management", component: BYOKManagement, category: "authenticated", requiresAuth: true },
  { path: "/sovereign-reporting", component: SovereignReporting, category: "authenticated", requiresAuth: true },
  { path: "/vendor-management", component: VendorManagement, category: "authenticated", requiresAuth: true },
  { path: "/vendor-risk", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/vendor-management?tab=risk" },
  { path: "/third-party-risk", component: ThirdPartyRisk, category: "authenticated", requiresAuth: true, redirectTo: "/vendor-management?tab=third-party" },
  { path: "/custody-outsourcing", component: CustodyOutsourcing, category: "authenticated", requiresAuth: true },
  { path: "/responsibility-allocation", component: ResponsibilityAllocation, category: "authenticated", requiresAuth: true },
  { path: "/sox-compliance", component: SOXCompliance, category: "authenticated", requiresAuth: true },
  { path: "/change-management", component: ChangeManagement, category: "authenticated", requiresAuth: true },
  { path: "/vulnerability-management", component: VulnerabilityManagement, category: "authenticated", requiresAuth: true },
  { path: "/bcdr-testing", component: BCDRTesting, category: "authenticated", requiresAuth: true },
  { path: "/physical-security", component: PhysicalSecurity, category: "authenticated", requiresAuth: true },
  { path: "/cyber-insurance", component: CyberInsurance, category: "authenticated", requiresAuth: true },
  { path: "/data-discovery", component: DataDiscovery, category: "authenticated", requiresAuth: true },
  { path: "/destruction-certificates", component: DestructionCertificates, category: "authenticated", requiresAuth: true },
  { path: "/rcsa", component: RCSAPage, category: "authenticated", requiresAuth: true },
  { path: "/privacy-ops", component: PrivacyOps, category: "authenticated", requiresAuth: true },
  { path: "/regulatory-defense", component: RegulatoryDefense, category: "authenticated", requiresAuth: true },
  { path: "/ai-assistant", component: AIAssistant, category: "authenticated", requiresAuth: true },
  { path: "/ai-recommendations", component: AIRecommendations, category: "authenticated", requiresAuth: true },
  { path: "/ai-monitoring", component: AIMonitoringDashboard, category: "authenticated", requiresAuth: true },
  { path: "/notifications", component: Notifications, category: "authenticated", requiresAuth: true },
  { path: "/compliance-benchmarking", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/assessment-hub?tab=benchmarking" },
  { path: "/evidence-library", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/evidence-hub?tab=evidence-library" },
  { path: "/ropa-generator", component: RopaGenerator, category: "authenticated", requiresAuth: true },
  { path: "/consent-management", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/consent-hub?tab=records" },
  { path: "/consent-hub", component: ConsentHub, category: "authenticated", requiresAuth: true },
  { path: "/consent-platform", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/consent-hub?tab=platform" },
  { path: "/privacy-notices", component: PrivacyNoticeManagement, category: "authenticated", requiresAuth: true },
  { path: "/consent-orchestration", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/consent-hub?tab=orchestration" },
  { path: "/template-landscape", component: TemplateLandscape, category: "authenticated", requiresAuth: true },
  { path: "/template-library", component: TemplateLibrary, category: "authenticated", requiresAuth: true },
  { path: "/controls-library", component: ControlsLibrary, category: "authenticated", requiresAuth: true },
  { path: "/scorecard-export", component: ScorecardExport, category: "authenticated", requiresAuth: true },
  { path: "/evidence-chain", component: EvidenceChainVisualization, category: "authenticated", requiresAuth: true },
  { path: "/notification-center", component: NotificationCenter, category: "authenticated", requiresAuth: true },
  { path: "/automation-rules", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/iso-gap-analysis", component: ISOGapAnalysis, category: "authenticated", requiresAuth: true },
  { path: "/compliance-governance", component: ComplianceGovernance, category: "authenticated", requiresAuth: true },
  { path: "/cert-incident-response", component: CertIncidentResponse, category: "authenticated", requiresAuth: true },
  { path: "/cert-risk-assessment", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/assessment-hub?tab=risk" },
  { path: "/internal-audit-program", component: InternalAuditProgram, category: "authenticated", requiresAuth: true },
  { path: "/security-training", component: SecurityTraining, category: "authenticated", requiresAuth: true },
  { path: "/physical-security-evidence", component: PhysicalSecurityEvidence, category: "authenticated", requiresAuth: true },
  { path: "/sdk-examples", component: SdkExamples, category: "authenticated", requiresAuth: true },
  { path: "/api-documentation", component: ApiDocumentation, category: "authenticated", requiresAuth: true },
  { path: "/integration-hub", component: IntegrationHub, category: "authenticated", requiresAuth: true },
  { path: "/api-keys", component: ApiKeys, category: "authenticated", requiresAuth: true },
  { path: "/webhooks", component: Webhooks, category: "authenticated", requiresAuth: true },
  { path: "/compliance-calendar", component: ComplianceCalendar, category: "authenticated", requiresAuth: true },
  { path: "/biometric-privacy", component: BiometricPrivacy, category: "authenticated", requiresAuth: true },
  { path: "/cookie-profiling", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/consent-hub?tab=platform" },
  { path: "/privacy-linter", component: PrivacyLinter, category: "authenticated", requiresAuth: true },
  { path: "/privacy-by-design", component: PrivacyByDesign, category: "authenticated", requiresAuth: true },
  { path: "/data-redaction", component: DataRedaction, category: "authenticated", requiresAuth: true },
  { path: "/customer-portal-manual", component: CustomerPortalManual, category: "authenticated", requiresAuth: true },
  { path: "/privacy-portal-admin", component: PrivacyPortalAdmin, category: "authenticated", requiresAuth: true },
  { path: "/trust-center-settings", component: TrustCenterSettings, category: "authenticated", requiresAuth: true },
  { path: "/certification-tracking", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=certification-tracking" },
  { path: "/certification-hub", component: CertificationHub, category: "authenticated", requiresAuth: true },
  { path: "/iso-certification-hub", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/certification-hub?tab=statement-of-applicability" },
  { path: "/support-tickets", component: SupportTickets, category: "authenticated", requiresAuth: true },
  { path: "/settings", component: Settings, category: "authenticated", requiresAuth: true },
  { path: "/billing", component: Billing, category: "authenticated", requiresAuth: true },
  { path: "/billing-settings", component: BillingSettings, category: "authenticated", requiresAuth: true },
  { path: "/invoices", component: Invoices, category: "authenticated", requiresAuth: true },
  { path: "/invoices/:id", component: InvoiceDetail, category: "authenticated", requiresAuth: true },
  { path: "/guidance-center", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/support", component: SupportTickets, category: "authenticated", requiresAuth: true },
  { path: "/attestations", component: AttestationMarketplace, category: "authenticated", requiresAuth: true },
  { path: "/cookie-governance", component: CookieProfiling, category: "authenticated", requiresAuth: true },
  { path: "/workflow-builder", component: NotFound, category: "authenticated", requiresAuth: true, redirectTo: "/compliance-autopilot" },
  { path: "/platform-status", component: PlatformStatus, category: "authenticated", requiresAuth: true },
  { path: "/release-notes", component: ReleaseNotes, category: "authenticated", requiresAuth: true },
  { path: "/whats-new", component: ReleaseNotes, category: "authenticated", requiresAuth: true },
];
