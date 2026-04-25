import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

export interface AdminRouteConfig extends RouteConfig {
  requiredPermission?: { sectionId: string; access: "read" | "full" };
}

const GriotAdminDashboard = lazy(() => import("@/pages/halogate-admin/HalogateAdminDashboard"));
const GriotAdminDemoRequests = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminDemoRequests"),
);
const GriotAdminPartnerAnalytics = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminPartnerAnalytics"),
);
const GriotAdminCommissions = lazy(() => import("@/pages/halogate-admin/HalogateAdminCommissions"));
const GriotAdminPartnerApplications = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminPartnerApplications"),
);
const GriotAdminPartners = lazy(() => import("@/pages/halogate-admin/HalogateAdminPartners"));
const HalogateAdminPartnerSubmissions = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminPartnerSubmissions"),
);
const HalogateAdminResellers = lazy(() => import("@/pages/halogate-admin/HalogateAdminResellers"));
const GriotAdminHelpdesk = lazy(() => import("@/pages/halogate-admin/HalogateAdminHelpdesk"));
const GriotAdminOperationsCenter = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminOperationsCenter"),
);
const OperationsCommandCenter = lazy(
  () => import("@/pages/halogate-admin/OperationsCommandCenter"),
);
const CustomerHealthDashboard = lazy(
  () => import("@/pages/halogate-admin/CustomerHealthDashboard"),
);
const BillingDashboard = lazy(() => import("@/pages/halogate-admin/BillingDashboard"));
const OrganizationsManagement = lazy(
  () => import("@/pages/halogate-admin/OrganizationsManagement"),
);
const StaffManagement = lazy(() => import("@/pages/halogate-admin/StaffManagement"));
const CacheMonitoringDashboard = lazy(
  () => import("@/pages/halogate-admin/CacheMonitoringDashboard"),
);
const AdminProfile = lazy(() => import("@/pages/halogate-admin/AdminProfile"));
const AdminSettings = lazy(() => import("@/pages/halogate-admin/AdminSettings"));
const GriotAdminAccessReviews = lazy(
  () => import("@/pages/halogate-admin/HalogateAdminAccessReviews"),
);
const FrameworkManagement = lazy(() => import("@/pages/halogate-admin/FrameworkManagement"));
const InfrastructureMonitor = lazy(() => import("@/pages/halogate-admin/InfrastructureMonitor"));
const AdminDiagramHub = lazy(() => import("@/pages/halogate-admin/AdminDiagramHub"));
const QuestionnaireManagement = lazy(
  () => import("@/pages/halogate-admin/QuestionnaireManagement"),
);
const CustodyOversight = lazy(() => import("@/pages/halogate-admin/CustodyOversight"));
const AdminDiagramEditor = lazy(() => import("@/pages/halogate-admin/AdminDiagramEditor"));
const DemoAccessManagement = lazy(() => import("@/pages/halogate-admin/DemoAccessManagement"));
const SanctionsScreening = lazy(() => import("@/pages/halogate-admin/SanctionsScreening"));
const AuthenticationAnalytics = lazy(() => import("@/pages/analytics/AuthenticationAnalytics"));
const AdminDataTransfers = lazy(() => import("@/pages/admin/AdminDataTransfers"));
const MandatoryRulesCheck = lazy(() => import("@/pages/admin/MandatoryRulesCheck"));
const PlatformOperations = lazy(() => import("@/pages/operations/PlatformOperations"));
const ChainEvidenceDashboard = lazy(() => import("@/pages/blockchain/chain-evidence-dashboard"));
const TenantHealthMonitoring = lazy(() => import("@/pages/analytics/TenantHealthMonitoring"));
const OperationsManual = lazy(() => import("@/pages/operations/OperationsManual"));
const PulseAutomation = lazy(() => import("@/pages/operations/PulseAutomation"));
const ThrottleDashboard = lazy(() => import("@/pages/operations/ThrottleDashboard"));
const LegalDocuments = lazy(() => import("@/pages/regulatory/LegalDocuments"));
const ClientOnboarding = lazy(() => import("@/pages/operations/ClientOnboarding"));
const ClientCommunications = lazy(() => import("@/pages/operations/ClientCommunications"));
const KMSManagement = lazy(() => import("@/pages/security/KMSManagement"));
const PortalAnalytics = lazy(() => import("@/pages/analytics/PortalAnalytics"));
const ClientEscalations = lazy(() => import("@/pages/operations/ClientEscalations"));
const BulkOperations = lazy(() => import("@/pages/operations/BulkOperations"));
const TrainingAdmin = lazy(() => import("@/pages/training/TrainingAdmin"));
const RCSAControlsDashboard = lazy(() => import("@/pages/compliance/RCSAControlsDashboard"));
const AiMonitoringDashboard = lazy(() => import("@/pages/analytics/AiMonitoringDashboard"));
const TemplateContentStudio = lazy(() => import("@/pages/templates/TemplateContentStudio"));
const TemplateLandscape = lazy(() => import("@/pages/templates/TemplateLandscape"));
const TemplateLibrary = lazy(() => import("@/pages/templates/TemplateLibrary"));
const ControlsLibrary = lazy(() => import("@/pages/compliance/ControlsLibrary"));
const ApiDocumentation = lazy(() => import("@/pages/integrations/api-documentation"));
const PolicyWorkspace = lazy(() => import("@/pages/compliance/PolicyWorkspace"));
const WorkflowBuilder = lazy(() => import("@/pages/operations/WorkflowBuilder"));
const ChangeManagement = lazy(() => import("@/pages/operations/ChangeManagement"));
const AuditLog = lazy(() => import("@/pages/audit/AuditLog"));
const AuditFindings = lazy(() => import("@/pages/audit/AuditFindings"));
const AuditPackageExport = lazy(() => import("@/pages/audit/AuditPackageExport"));
const PreFlightAuditCheck = lazy(() => import("@/pages/audit/PreFlightAuditCheck"));
const StatementOfApplicability = lazy(() => import("@/pages/audit/StatementOfApplicability"));
const RiskTreatmentPlan = lazy(() => import("@/pages/audit/RiskTreatmentPlan"));
const GovernanceSignOff = lazy(() => import("@/pages/audit/GovernanceSignOff"));
const ISOGapAnalysis = lazy(() => import("@/pages/compliance/ISOGapAnalysis"));
const AITrustGovernance = lazy(() => import("@/pages/halogate-admin/AITrustGovernance"));
const BitcoinAnchoringOversight = lazy(
  () => import("@/pages/halogate-admin/BitcoinAnchoringOversight"),
);
const GlobalComplianceHub = lazy(() => import("@/pages/halogate-admin/GlobalComplianceHub"));
const BurnInHUD = lazy(() => import("@/pages/admin/BurnInHUD"));

export const adminRoutes: AdminRouteConfig[] = [
  {
    path: "/halogate-admin/compliance-insights",
    component: GlobalComplianceHub,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.frameworks", access: "read" },
  },
  {
    path: "/halogate-admin/demo-requests",
    component: GriotAdminDemoRequests,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "read" },
  },
  {
    path: "/halogate-admin/demo-access",
    component: DemoAccessManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "full" },
  },
  {
    path: "/halogate-admin/customer-health",
    component: CustomerHealthDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.health", access: "read" },
  },
  {
    path: "/halogate-admin/billing",
    component: BillingDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "finance.billing", access: "read" },
  },
  {
    path: "/halogate-admin/auth-analytics",
    component: AuthenticationAnalytics,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "security.iam", access: "read" },
  },
  {
    path: "/halogate-admin/organizations",
    component: OrganizationsManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "full" },
  },
  {
    path: "/halogate-admin/partners",
    component: GriotAdminPartners,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.manage", access: "read" },
  },
  {
    path: "/halogate-admin/partner-applications",
    component: GriotAdminPartnerApplications,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.manage", access: "full" },
  },
  {
    path: "/halogate-admin/partner-submissions",
    component: HalogateAdminPartnerSubmissions,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.manage", access: "read" },
  },
  {
    path: "/halogate-admin/resellers",
    component: HalogateAdminResellers,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.manage", access: "read" },
  },
  {
    path: "/halogate-admin/partner-analytics",
    component: GriotAdminPartnerAnalytics,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.commissions", access: "read" },
  },
  {
    path: "/halogate-admin/commissions",
    component: GriotAdminCommissions,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "partners.commissions", access: "full" },
  },
  {
    path: "/halogate-admin/helpdesk",
    component: GriotAdminHelpdesk,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.support", access: "full" },
  },
  {
    path: "/halogate-admin/ops-center",
    component: GriotAdminOperationsCenter,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "read" },
  },
  {
    path: "/halogate-admin/command-center",
    component: OperationsCommandCenter,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "read" },
  },
  {
    path: "/halogate-admin/operations",
    component: PlatformOperations,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "read" },
  },
  {
    path: "/halogate-admin/chain-evidence",
    component: ChainEvidenceDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "blockchain.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/staff",
    component: StaffManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "hr.staff", access: "full" },
  },
  {
    path: "/halogate-admin/access-reviews",
    component: GriotAdminAccessReviews,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "security.iam", access: "read" },
  },
  {
    path: "/halogate-admin/tenant-health",
    component: TenantHealthMonitoring,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.infra", access: "read" },
  },
  {
    path: "/halogate-admin/ops-manual",
    component: OperationsManual,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "read" },
  },
  {
    path: "/halogate-admin/pulse",
    component: PulseAutomation,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "full" },
  },
  {
    path: "/halogate-admin/throttle",
    component: ThrottleDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.infra", access: "full" },
  },
  {
    path: "/halogate-admin/legal",
    component: LegalDocuments,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "privacy.oversight", access: "read" },
  },
  {
    path: "/halogate-admin/onboarding",
    component: ClientOnboarding,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.clients", access: "full" },
  },
  {
    path: "/halogate-admin/communications",
    component: ClientCommunications,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.support", access: "full" },
  },
  {
    path: "/halogate-admin/template-landscape",
    component: TemplateLandscape,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "read" },
  },
  {
    path: "/halogate-admin/workflow-builder",
    component: WorkflowBuilder,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "full" },
  },
  {
    path: "/halogate-admin/kms",
    component: KMSManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "security.kms", access: "full" },
  },
  {
    path: "/halogate-admin/portal-analytics",
    component: PortalAnalytics,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/escalations",
    component: ClientEscalations,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "operations.support", access: "full" },
  },
  {
    path: "/halogate-admin/bulk-operations",
    component: BulkOperations,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.infra", access: "full" },
  },
  {
    path: "/halogate-admin/training-admin",
    component: TrainingAdmin,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "hr.training", access: "full" },
  },
  {
    path: "/halogate-admin/rcsa-controls",
    component: RCSAControlsDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.frameworks", access: "full" },
  },
  {
    path: "/halogate-admin/cache-monitoring",
    component: CacheMonitoringDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/ai-monitoring",
    component: AiMonitoringDashboard,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/template-content-studio",
    component: TemplateContentStudio,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "full" },
  },
  {
    path: "/halogate-admin/api-docs",
    component: ApiDocumentation,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "read" },
  },
  {
    path: "/halogate-admin/profile",
    component: AdminProfile,
    category: "admin",
    requiresAuth: true,
  },
  {
    path: "/halogate-admin/settings",
    component: AdminSettings,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.settings", access: "full" },
  },
  {
    path: "/halogate-admin/controls-library",
    component: ControlsLibrary,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.frameworks", access: "read" },
  },
  {
    path: "/halogate-admin/template-library",
    component: TemplateLibrary,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "read" },
  },
  {
    path: "/halogate-admin/frameworks",
    component: FrameworkManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.frameworks", access: "read" },
  },
  {
    path: "/halogate-admin/infrastructure",
    component: InfrastructureMonitor,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.infra", access: "read" },
  },
  {
    path: "/halogate-admin/diagrams/:id",
    component: AdminDiagramEditor,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "full" },
  },
  {
    path: "/halogate-admin/diagrams",
    component: AdminDiagramHub,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.content", access: "read" },
  },
  {
    path: "/halogate-admin/questionnaires",
    component: QuestionnaireManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.evidence", access: "full" },
  },
  {
    path: "/halogate-admin/custody-oversight",
    component: CustodyOversight,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "security.kms", access: "read" },
  },
  {
    path: "/halogate-admin/data-transfers",
    component: AdminDataTransfers,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "privacy.oversight", access: "read" },
  },
  {
    path: "/halogate-admin/pre-flight",
    component: PreFlightAuditCheck,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/mandatory-rules",
    component: MandatoryRulesCheck,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/audit-package",
    component: AuditPackageExport,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/findings",
    component: AuditFindings,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/policies",
    component: PolicyWorkspace,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.frameworks", access: "full" },
  },
  {
    path: "/halogate-admin/soa",
    component: StatementOfApplicability,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/risk-register",
    component: RiskTreatmentPlan,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/change-management",
    component: ChangeManagement,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "platform.settings", access: "full" },
  },
  {
    path: "/halogate-admin/sanctions",
    component: SanctionsScreening,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "security.iam", access: "read" },
  },
  {
    path: "/halogate-admin/audit-log",
    component: AuditLog,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/governance-signoff",
    component: GovernanceSignOff,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "full" },
  },
  {
    path: "/halogate-admin/iso-gap-analysis",
    component: ISOGapAnalysis,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "compliance.audit", access: "read" },
  },
  {
    path: "/halogate-admin/ai-trust-governance",
    component: AITrustGovernance,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "engineering.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/bitcoin-anchoring",
    component: BitcoinAnchoringOversight,
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "blockchain.monitoring", access: "read" },
  },
  {
    path: "/halogate-admin/regulatory-ingestion",
    component: lazy(() => import("@/pages/halogate-admin/RegulatoryIngestionDashboard")),
    category: "admin",
    requiresAuth: true,
    requiredPermission: { sectionId: "privacy.oversight", access: "full" },
  },
  { path: "/halogate-admin/burn-in", component: BurnInHUD, category: "admin", requiresAuth: true },
  {
    path: "/halogate-admin",
    component: GriotAdminDashboard,
    category: "admin",
    requiresAuth: true,
  },
];
