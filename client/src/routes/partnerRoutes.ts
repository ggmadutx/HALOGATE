import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

const PartnerPortal = lazy(() => import("@/pages/partner-portal/PartnerPortal"));
const PartnerResourcesHub = lazy(() => import("@/pages/partner-portal/PartnerResourcesHub"));
const PartnerSupportHub = lazy(() => import("@/pages/partner-portal/PartnerSupportHub"));
const PartnerDealsHub = lazy(() => import("@/pages/partner-portal/PartnerDealsHub"));
const ResellerClientForm = lazy(() => import("@/pages/partner-portal/ResellerClientForm"));
const PartnerTraining = lazy(() => import("@/pages/partner-portal/PartnerTraining"));
const PartnerClients = lazy(() => import("@/pages/partner-portal/PartnerClients"));
const PartnerGovernanceBuilder = lazy(
  () => import("@/pages/partner-portal/PartnerGovernanceBuilder"),
);
const PartnerClientHealthHub = lazy(() => import("@/pages/partner-portal/PartnerClientHealthHub"));
const PartnerLegal = lazy(() => import("@/pages/partner-portal/PartnerLegal"));
const PartnerDemoAccess = lazy(() => import("@/pages/partner-portal/PartnerDemoAccess"));
const PartnerRevenue = lazy(() => import("@/pages/partner-portal/PartnerRevenue"));
const ManagedServicesPackages = lazy(() => import("@/pages/partner/ManagedServicesPackages"));
const PartnerCommandCenter = lazy(() => import("@/pages/partner/PartnerCommandCenter"));
const DoraRegisterOfInformation = lazy(() => import("@/pages/partner/DoraRegisterOfInformation"));
const PartnerSettings = lazy(() => import("@/pages/partner-portal/PartnerSettings"));

export const partnerRoutes: RouteConfig[] = [
  { path: "/partners/portal", component: PartnerPortal, category: "partner", requiresAuth: true },
  { path: "/partners/clients", component: PartnerClients, category: "partner", requiresAuth: true },
  {
    path: "/partners/client-health",
    component: PartnerClientHealthHub,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/governance-builder",
    component: PartnerGovernanceBuilder,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/submit-client",
    component: ResellerClientForm,
    category: "partner",
    requiresAuth: true,
  },
  { path: "/partners/deals", component: PartnerDealsHub, category: "partner", requiresAuth: true },
  {
    path: "/partners/demo-access",
    component: PartnerDemoAccess,
    category: "partner",
    requiresAuth: true,
  },
  { path: "/partners/revenue", component: PartnerRevenue, category: "partner", requiresAuth: true },
  {
    path: "/partners/training",
    component: PartnerTraining,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/resources",
    component: PartnerResourcesHub,
    category: "partner",
    requiresAuth: true,
  },
  { path: "/partners/legal", component: PartnerLegal, category: "partner", requiresAuth: true },
  {
    path: "/partners/support",
    component: PartnerSupportHub,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/dora-roi",
    component: DoraRegisterOfInformation,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/settings",
    component: PartnerSettings,
    category: "partner",
    requiresAuth: true,
  },

  // Redirects — sub-pages now live as tabs within their hub
  {
    path: "/partners/onboarding",
    redirectTo: "/partners/client-health",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/auditor-access",
    redirectTo: "/partners/client-health",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/hipaa-readiness",
    redirectTo: "/partners/client-health",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/evidence-anchoring",
    redirectTo: "/partners/client-health",
    category: "partner",
    requiresAuth: true,
  },
  // Redirects — consolidated routes
  {
    path: "/partners/command-center",
    component: PartnerCommandCenter,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/managed-services",
    component: ManagedServicesPackages,
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/commissions",
    redirectTo: "/partners/revenue",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/profitability",
    redirectTo: "/partners/revenue",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/tier",
    redirectTo: "/partners/revenue",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/mdf",
    redirectTo: "/partners/revenue",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/qbr",
    redirectTo: "/partners/revenue",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/certification",
    redirectTo: "/partners/training",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/docs",
    redirectTo: "/partners/resources",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/escalations",
    redirectTo: "/partners/support",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/battlecard",
    redirectTo: "/partners/deals",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/ai-overview",
    redirectTo: "/partners/resources",
    category: "partner",
    requiresAuth: true,
  },
  {
    path: "/partners/demo-sandbox",
    redirectTo: "/partners/demo-access",
    category: "partner",
    requiresAuth: true,
  },
];
