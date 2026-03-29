import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

const PartnerPortal = lazy(() => import("@/pages/partner-portal/PartnerPortal"));
const PartnerCommandCenter = lazy(() => import("@/pages/partner/PartnerCommandCenter"));
const PartnerResources = lazy(() => import("@/pages/partner-portal/PartnerResources"));
const PartnerCertification = lazy(() => import("@/pages/partner-portal/PartnerCertification"));
const ResellerClientForm = lazy(() => import("@/pages/partner-portal/ResellerClientForm"));
const PartnerDealRegistration = lazy(() => import("@/pages/partner-portal/PartnerDealRegistration"));
const PartnerTraining = lazy(() => import("@/pages/partner-portal/PartnerTraining"));
const PartnerCommissions = lazy(() => import("@/pages/partner-portal/PartnerCommissions"));
const PartnerClients = lazy(() => import("@/pages/partner-portal/PartnerClients"));
const PartnerTierProgress = lazy(() => import("@/pages/partner-portal/PartnerTierProgress"));
const PartnerProfitability = lazy(() => import("@/pages/partner-portal/PartnerProfitability"));
const PartnerDocs = lazy(() => import("@/pages/partner-portal/PartnerDocs"));
const PartnerEscalations = lazy(() => import("@/pages/partner-portal/PartnerEscalations"));
const ResellerSupport = lazy(() => import("@/pages/partner-portal/ResellerSupport"));
const PartnerOnboardingChecklist = lazy(() => import("@/pages/partner-portal/PartnerOnboardingChecklist"));
const PartnerGovernanceBuilder = lazy(() => import("@/pages/partner-portal/PartnerGovernanceBuilder"));
const PartnerClientHealth = lazy(() => import("@/pages/partner-portal/PartnerClientHealth"));
const PartnerAuditorAccess = lazy(() => import("@/pages/partner-portal/PartnerAuditorAccess"));
const PartnerMDF = lazy(() => import("@/pages/partner-portal/PartnerMDF"));
const PartnerQBR = lazy(() => import("@/pages/partner-portal/PartnerQBR"));
const PartnerLegal = lazy(() => import("@/pages/partner-portal/PartnerLegal"));
const PartnerDemoAccess = lazy(() => import("@/pages/partner-portal/PartnerDemoAccess"));
const PartnerDemoSandbox = lazy(() => import("@/pages/partner-portal/PartnerDemoSandbox"));
const ManagedServicesPackages = lazy(() => import("@/pages/partner/ManagedServicesPackages"));
const SalesBattlecard = lazy(() => import("@/pages/public/SalesBattlecard"));
const PartnerAIOverview = lazy(() => import("@/pages/partner-portal/PartnerAIOverview"));
const PartnerEvidenceAnchoring = lazy(() => import("@/pages/partner-portal/PartnerEvidenceAnchoring"));
const PartnerHipaaReadiness = lazy(() => import("@/pages/partner-portal/PartnerHipaaReadiness"));

export const partnerRoutes: RouteConfig[] = [
  { path: "/partners/portal", component: PartnerPortal, category: "partner", requiresAuth: true },
  { path: "/partners/command-center", component: PartnerCommandCenter, category: "partner", requiresAuth: true },
  { path: "/partners/clients", component: PartnerClients, category: "partner", requiresAuth: true },
  { path: "/partners/onboarding", component: PartnerOnboardingChecklist, category: "partner", requiresAuth: true },
  { path: "/partners/governance-builder", component: PartnerGovernanceBuilder, category: "partner", requiresAuth: true },
  { path: "/partners/client-health", component: PartnerClientHealth, category: "partner", requiresAuth: true },
  { path: "/partners/auditor-access", component: PartnerAuditorAccess, category: "partner", requiresAuth: true },
  { path: "/partners/submit-client", component: ResellerClientForm, category: "partner", requiresAuth: true },
  { path: "/partners/deals", component: PartnerDealRegistration, category: "partner", requiresAuth: true },
  { path: "/partners/battlecard", component: SalesBattlecard, category: "partner", requiresAuth: true },
  { path: "/partners/training", component: PartnerTraining, category: "partner", requiresAuth: true },
  { path: "/partners/resources", component: PartnerResources, category: "partner", requiresAuth: true },
  { path: "/partners/docs", component: PartnerDocs, category: "partner", requiresAuth: true },
  { path: "/partners/commissions", component: PartnerCommissions, category: "partner", requiresAuth: true },
  { path: "/partners/tier", component: PartnerTierProgress, category: "partner", requiresAuth: true },
  { path: "/partners/profitability", component: PartnerProfitability, category: "partner", requiresAuth: true },
  { path: "/partners/escalations", component: PartnerEscalations, category: "partner", requiresAuth: true },
  { path: "/partners/certification", component: PartnerCertification, category: "partner", requiresAuth: true },
  { path: "/partners/support", component: ResellerSupport, category: "partner", requiresAuth: true },
  { path: "/partners/mdf", component: PartnerMDF, category: "partner", requiresAuth: true },
  { path: "/partners/qbr", component: PartnerQBR, category: "partner", requiresAuth: true },
  { path: "/partners/legal", component: PartnerLegal, category: "partner", requiresAuth: true },
  { path: "/partners/demo-access", component: PartnerDemoAccess, category: "partner", requiresAuth: true },
  { path: "/partners/demo-sandbox", component: PartnerDemoSandbox, category: "partner", requiresAuth: true },
  { path: "/partners/managed-services", component: ManagedServicesPackages, category: "partner", requiresAuth: true },
  { path: "/partners/ai-overview", component: PartnerAIOverview, category: "partner", requiresAuth: true },
  { path: "/partners/evidence-anchoring", component: PartnerEvidenceAnchoring, category: "partner", requiresAuth: true },
  { path: "/partners/hipaa-readiness", component: PartnerHipaaReadiness, category: "partner", requiresAuth: true },
];
