import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

// --- ENGINE SHELLS (THE BIG 6) ---
const SovereignDataEngine = lazy(() => import("@/modules/SovereignDataEngine"));
const AuditReadyWorkspace = lazy(() => import("@/modules/AuditReadyWorkspace"));
const MarketAccessIntelligence = lazy(() => import("@/modules/MarketAccessIntelligence"));
const TPRMHub = lazy(() => import("@/modules/TPRMHub"));
const GriotIntelligence = lazy(() => import("@/modules/GriotIntelligence"));
const SystemEnterprise = lazy(() => import("@/modules/SystemEnterprise"));

// --- CORE SYSTEM & NAVIGATION ---
const NotFound = lazy(() => import("@/pages/not-found"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const FeatureHub = lazy(() => import("@/pages/navigation/FeatureHub"));
const AuditorDashboard = lazy(() => import("@/pages/AuditorDashboard"));
const ClientOnboardingWizard = lazy(() => import("@/pages/onboarding/ClientOnboarding"));

// --- PRIVACY STANDALONE PAGES ---
const PrivacyAssessmentSuite = lazy(() => import("@/pages/privacy/PrivacyAssessmentSuite"));
const PrivacyComplaintTracking = lazy(() => import("@/pages/privacy/PrivacyComplaintTracking"));

// --- HIGH-IMPACT STANDALONE MODULES ---
const Policies = lazy(() => import("@/pages/compliance/Policies"));
const PolicyDetail = lazy(() => import("@/pages/compliance/PolicyDetail"));
const PolicyWorkspace = lazy(() => import("@/pages/compliance/PolicyWorkspace"));
const TrainingCenter = lazy(() => import("@/pages/training/TrainingCenter"));
const Incidents = lazy(() => import("@/pages/incidents/Incidents"));
const Settings = lazy(() => import("@/pages/settings/Settings"));
const Billing = lazy(() => import("@/pages/settings/Billing"));
const Reports = lazy(() => import("@/pages/analytics/Reports"));
const IntegrationHub = lazy(() => import("@/pages/integrations/IntegrationHub"));
const EvidenceHub = lazy(() => import("@/pages/audit/EvidenceHub"));
const AuditPackageExport = lazy(() => import("@/pages/audit/AuditPackageExport"));
const CrossBorderBridge = lazy(() => import("@/pages/compliance/CrossBorderBridge"));
const UsComplianceHub = lazy(() => import("@/pages/compliance/UsComplianceHub"));
const CertificationHub = lazy(() => import("@/pages/compliance/CertificationHub"));
const ComplianceCalendarPage = lazy(() => import("@/pages/compliance/ComplianceCalendar"));
const CaspLicensing = lazy(() => import("@/pages/blockchain/CaspLicensing"));
const RCSAPage = lazy(() => import("@/pages/compliance/RCSAPage"));
const AIVerificationHub = lazy(() => import("@/pages/ai/AIVerificationHub"));
const ValidationHub = lazy(() => import("@/pages/compliance/ValidationHub"));
const AutonomousFleetHub = lazy(() => import("@/pages/regulatory/AutonomousFleetHub"));
const LogicTraceExplorer = lazy(() => import("@/pages/regulatory/LogicTraceExplorer"));
const LogicTraceHistory = lazy(() => import("@/pages/regulatory/LogicTraceHistory"));
const RegionalAssessmentHub = lazy(() => import("@/pages/compliance/RegionalAssessmentHub"));

const TravelRuleGateway = lazy(() => import("@/pages/blockchain/TravelRuleGateway"));
const SmartContractAudit = lazy(() => import("@/pages/blockchain/SmartContractAudit"));
const DeFiCompliance = lazy(() => import("@/pages/blockchain/DeFiCompliance"));
const L2BridgeMonitoring = lazy(() => import("@/pages/blockchain/L2BridgeMonitoring"));
const DAOGovernance = lazy(() => import("@/pages/blockchain/DAOGovernance"));
const StablecoinReserves = lazy(() => import("@/pages/blockchain/StablecoinReserves"));
const ProofOfReserves = lazy(() => import("@/pages/blockchain/ProofOfReserves"));
const ZKAttestation = lazy(() => import("@/pages/blockchain/ZKAttestation"));
const NFTCompliance = lazy(() => import("@/pages/blockchain/NFTCompliance"));

// --- AUDIT & ISO CERTIFICATION PAGES ---
const AuditReportBuilder = lazy(() => import("@/pages/audit/AuditReportBuilder"));
const CAPARegister = lazy(() => import("@/pages/audit/CAPARegister"));
const CompetenceMatrix = lazy(() => import("@/pages/audit/CompetenceMatrix"));
const ContinualImprovement = lazy(() => import("@/pages/audit/ContinualImprovement"));
const ControlGapAnalysis = lazy(() => import("@/pages/audit/ControlGapAnalysis"));

// --- HEALTHCARE & RESILIENCE ---
const HealthcareGovernance = lazy(() => import("@/pages/healthcare/HealthcareGovernance"));
const StrategicResilienceHub = lazy(() => import("@/pages/resilience/StrategicResilienceHub"));

// --- COMPLIANCE & OPERATIONS ---
const ComprehensiveProgram = lazy(() => import("@/pages/compliance/ComprehensiveProgram"));
const ImplementationRoadmap = lazy(() => import("@/pages/compliance/ImplementationRoadmap"));
const AutomationStudio = lazy(() => import("@/pages/operations/AutomationStudio"));
const AutonomousAgents = lazy(() => import("@/pages/operations/AutonomousAgents"));

// --- PRIVACY & SECURITY ---
const BiometricPrivacy = lazy(() => import("@/pages/privacy/BiometricPrivacy"));
const DataRedaction = lazy(() => import("@/pages/privacy/DataRedaction"));
const DestructionCertificates = lazy(() => import("@/pages/privacy/DestructionCertificates"));
const BreachManagement = lazy(() => import("@/pages/incidents/BreachManagement"));
const CyberInsurance = lazy(() => import("@/pages/security/CyberInsurance"));
const WhistleblowerPortal = lazy(() => import("@/pages/security/WhistleblowerPortal"));
const VulnerabilityManagement = lazy(() => import("@/pages/security/VulnerabilityManagement"));

// --- TRAINING & ANALYTICS ---
const Achievements = lazy(() => import("@/pages/training/Achievements"));
const Benchmarks = lazy(() => import("@/pages/analytics/Benchmarks"));

// --- Sidebar consolidation hubs ---
const ReadinessHub = lazy(() => import("@/pages/hubs/ReadinessHub"));
const RegionalProgramsHub = lazy(() => import("@/pages/hubs/RegionalProgramsHub"));
const CapaHub = lazy(() => import("@/pages/hubs/CapaHub"));
const AnalyticsAggregator = lazy(() => import("@/pages/analytics/AnalyticsAggregator"));

// --- BLOCKCHAIN (ADDITIONAL) ---
const CARFTaxReporting = lazy(() => import("@/pages/blockchain/CARFTaxReporting"));
const FlashLoanRisk = lazy(() => import("@/pages/blockchain/FlashLoanRisk"));
const MEVProtection = lazy(() => import("@/pages/blockchain/MEVProtection"));

// --- TRUST ---
const TrustCenterSettings = lazy(() => import("@/pages/trust/TrustCenterSettings"));

/**
 * AUTHENTICATED ROUTES
 * Consolidating 65+ legacy features into 24 High-Impact Modules under 6 Power Engines.
 * Canonical URL Structure: /:engine/:module
 */
export const authenticatedRoutes: RouteConfig[] = [
  // --- 1. CORE ENGINES (6) ---
  {
    path: "/sovereign/:tab?",
    component: SovereignDataEngine,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/audit/:tab?",
    component: AuditReadyWorkspace,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/market/:tab?",
    component: MarketAccessIntelligence,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/tprm/:tab?", component: TPRMHub, category: "authenticated", requiresAuth: true },
  {
    path: "/ops/:tab?",
    component: GriotIntelligence,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/system/:tab?",
    component: SystemEnterprise,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 2. GLOBAL NAVIGATION & CONTROL ---
  { path: "/dashboard", component: Dashboard, category: "authenticated", requiresAuth: true },
  {
    path: "/mission-control",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/dashboard",
  },
  { path: "/features", component: FeatureHub, category: "authenticated", requiresAuth: true },
  {
    path: "/features/:domainId",
    component: FeatureHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/onboarding",
    component: ClientOnboardingWizard,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/auditor", component: AuditorDashboard, category: "authenticated", requiresAuth: true },
  {
    path: "/auditor-dashboard",
    component: AuditorDashboard,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/auditor-verification",
    component: lazy(() => import("@/pages/AuditorVerificationPortal")),
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/compliance/validation-hub",
    component: ValidationHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/war-room",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/halogate-admin/burn-in",
  },

  // --- 3. THEMATIC CENTERS ---
  { path: "/policies", component: Policies, category: "authenticated", requiresAuth: true },
  { path: "/policies/:id", component: PolicyDetail, category: "authenticated", requiresAuth: true },
  {
    path: "/policy-workspace",
    component: PolicyWorkspace,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/training", component: TrainingCenter, category: "authenticated", requiresAuth: true },
  { path: "/reporting", component: Reports, category: "authenticated", requiresAuth: true },
  {
    path: "/integrations",
    component: IntegrationHub,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/settings", component: Settings, category: "authenticated", requiresAuth: true },
  { path: "/billing", component: Billing, category: "authenticated", requiresAuth: true },
  {
    path: "/cross-border-bridge",
    component: CrossBorderBridge,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/us-compliance",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/regional-programs?tab=us",
  },
  {
    path: "/certifications",
    component: CertificationHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/compliance-calendar",
    component: ComplianceCalendarPage,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/casp-licensing",
    component: CaspLicensing,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/rcsa",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/readiness?tab=rcsa",
  },
  { path: "/readiness", component: ReadinessHub, category: "authenticated", requiresAuth: true },
  {
    path: "/regional-programs",
    component: RegionalProgramsHub,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/capa", component: CapaHub, category: "authenticated", requiresAuth: true },
  {
    path: "/privacy-assessments",
    component: PrivacyAssessmentSuite,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/regulatory-assessments",
    component: RegionalAssessmentHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/complaint-tracking",
    component: PrivacyComplaintTracking,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 4. STANDALONE WEB3 PAGES ---
  {
    path: "/travel-rule",
    component: TravelRuleGateway,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/smart-contract-audit",
    component: SmartContractAudit,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/defi-compliance",
    component: DeFiCompliance,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/l2-bridge-monitoring",
    component: L2BridgeMonitoring,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/dao-governance",
    component: DAOGovernance,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/stablecoin-reserves",
    component: StablecoinReserves,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/proof-of-reserves",
    component: ProofOfReserves,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/zk-attestation",
    component: ZKAttestation,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/nft-compliance",
    component: NFTCompliance,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/ai-verification-hub",
    component: AIVerificationHub,
    category: "authenticated",
    requiresAuth: true,
  },
  { path: "/incidents", component: Incidents, category: "authenticated", requiresAuth: true },
  {
    path: "/compliance/us-hub",
    component: UsComplianceHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/compliance/certification-hub",
    component: CertificationHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/regulatory/autonomous-fleet",
    component: AutonomousFleetHub,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/regulatory/logic-traces",
    component: LogicTraceHistory,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/regulatory/logic-trace/:id",
    component: LogicTraceExplorer,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 5. AUDIT & ISO CERTIFICATION ---
  {
    path: "/audit-report-builder",
    component: AuditReportBuilder,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/capa-register",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/capa?tab=tracker",
  },
  {
    path: "/competence-matrix",
    component: CompetenceMatrix,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/continual-improvement",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/capa?tab=improvement",
  },
  {
    path: "/control-gap-analysis",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/readiness?tab=gap-analysis",
  },

  // --- 6. HEALTHCARE & RESILIENCE ---
  {
    path: "/healthcare-governance",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/regional-programs?tab=hipaa",
  },
  {
    path: "/strategic-resilience",
    component: StrategicResilienceHub,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 7. COMPLIANCE & OPERATIONS ---
  {
    path: "/comprehensive-program",
    component: ComprehensiveProgram,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/implementation-roadmap",
    component: ImplementationRoadmap,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/automation-studio",
    component: AutomationStudio,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/autonomous-agents",
    component: AutonomousAgents,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 8. PRIVACY & SECURITY ---
  {
    path: "/biometric-privacy",
    component: BiometricPrivacy,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/data-redaction",
    component: DataRedaction,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/destruction-certificates",
    component: DestructionCertificates,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/breach-management",
    component: BreachManagement,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/cyber-insurance",
    component: CyberInsurance,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/whistleblower",
    component: WhistleblowerPortal,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/vulnerability-management",
    component: VulnerabilityManagement,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 9. TRAINING & ANALYTICS ---
  { path: "/achievements", component: Achievements, category: "authenticated", requiresAuth: true },
  {
    path: "/benchmarks",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/readiness?tab=benchmarks",
  },
  {
    path: "/analytics-aggregator",
    component: AnalyticsAggregator,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 10. BLOCKCHAIN (ADDITIONAL) ---
  {
    path: "/carf-tax-reporting",
    component: CARFTaxReporting,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/flash-loan-risk",
    component: FlashLoanRisk,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/mev-protection",
    component: MEVProtection,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- 11. TRUST ---
  {
    path: "/trust-center-settings",
    component: TrustCenterSettings,
    category: "authenticated",
    requiresAuth: true,
  },

  // --- THE KILL LIST (REDIRECTIONS) ---
  {
    path: "/action-items",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/compliance-calendar",
  },
  // Sovereign Data Engine Redirects
  {
    path: "/data-inventory",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/inventory",
  },
  {
    path: "/dsar",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/rights",
  },
  {
    path: "/consent-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/consent",
  },
  {
    path: "/privacy-by-design",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/design",
  },
  {
    path: "/privacy-portal-admin",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/transparency",
  },
  {
    path: "/data-discovery",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/inventory",
  },
  {
    path: "/ropa-generator",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/inventory",
  },
  {
    path: "/data-portability",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/rights",
  },
  {
    path: "/crypto-shredding",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/sovereign/inventory",
  },

  // Audit-Ready Workspace Redirects
  { path: "/evidence-hub", component: EvidenceHub, category: "authenticated", requiresAuth: true },
  {
    path: "/audit-package-export",
    component: AuditPackageExport,
    category: "authenticated",
    requiresAuth: true,
  },
  {
    path: "/evidence-library",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/evidence-hub",
  },
  {
    path: "/assessment-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/manager",
  },
  {
    path: "/pia",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/privacy-assessments",
  },
  {
    path: "/dpia",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/privacy-assessments",
  },

  // Legacy/aliased link redirects (sweep)
  {
    path: "/compliance-copilot",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/griot",
  },
  {
    path: "/ai-recommendations",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/griot",
  },
  {
    path: "/security-questionnaire",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/risk-controls",
  },
  {
    path: "/maturity-assessment",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/benchmarks",
  },
  {
    path: "/playbooks",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/training",
  },
  {
    path: "/certification-tracking",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/certifications",
  },
  {
    path: "/audit-center",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit",
  },
  {
    path: "/notification-center",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/dashboard",
  },
  {
    path: "/mica-dora-incidents",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/incidents",
  },
  {
    path: "/lifecycle/onboarding",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/onboarding",
  },
  {
    path: "/pre-flight-check",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/halogate-admin/pre-flight",
  },
  {
    path: "/invoices",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/billing",
  },
  {
    path: "/billing-settings",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/billing",
  },
  {
    path: "/policy-draft/:id",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/policy-workspace",
  },
  {
    path: "/audit-readiness",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/manager",
  },
  {
    path: "/enterprise-controls",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/risk-controls",
  },
  {
    path: "/controls-library",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/risk-controls",
  },
  {
    path: "/compliance-autopilot",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/journeys",
  },
  {
    path: "/readiness-paths",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/journeys",
  },
  {
    path: "/certification-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/iso",
  },
  {
    path: "/statement-of-applicability",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/iso",
  },
  {
    path: "/remediation-dashboard",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/audit/remediation",
  },

  // Market Access Intelligence Redirects
  {
    path: "/regulator-submissions",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/market/mesh",
  },
  {
    path: "/global-market-access",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/market/mesh",
  },
  {
    path: "/mica-dora-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/market/mica-dora",
  },
  {
    path: "/mica-dora",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/market/mica-dora",
  },
  {
    path: "/blockchain-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/evidence-hub?tab=blockchain-verification",
  },
  {
    path: "/audit-workspace-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/evidence-hub?tab=audit-overview",
  },

  // TPRM Hub Redirects
  {
    path: "/vendor-management",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/tprm/vendors",
  },
  {
    path: "/vendor-inventory",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/tprm/vendors",
  },
  {
    path: "/partner-command-center",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/tprm/partners",
  },
  {
    path: "/third-party-risk",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/tprm/risk",
  },

  // Operations & Intelligence Redirects
  {
    path: "/ops-center",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/center",
  },
  {
    path: "/ai-assistant",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/griot",
  },
  {
    path: "/ops/halo",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/griot",
  },
  {
    path: "/ai-governance",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/ai-gov",
  },
  {
    path: "/regulatory-intelligence",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/intel",
  },
  {
    path: "/griot",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/ops/griot",
  },

  // System & Enterprise Redirects
  {
    path: "/iam",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/iam",
  },
  {
    path: "/access-control",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/iam",
  },
  {
    path: "/security-posture",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/security",
  },
  {
    path: "/incident-hub",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/incidents",
  },
  {
    path: "/audit-logs",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/logs",
  },
  {
    path: "/platform-status",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system/status",
  },
  {
    path: "/system-enterprise",
    component: NotFound,
    category: "authenticated",
    requiresAuth: true,
    redirectTo: "/system",
  },
];
