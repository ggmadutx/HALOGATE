import { ComponentType } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { PremiumFeature } from "@shared/schema";

export type RouteCategory = "public" | "authenticated" | "admin" | "partner";

export interface RouteConfig {
  path: string;
  component: ComponentType<any>;
  category: RouteCategory;
  requiresAuth?: boolean;
  premiumFeature?: PremiumFeature;
  auditDisclaimer?: boolean;
  redirectTo?: string;
}

const NotFound = lazy(() => import("@/pages/not-found"));

export { publicRoutes } from "./publicRoutes";
export { authenticatedRoutes } from "./authenticatedRoutes";
export { adminRoutes } from "./adminRoutes";
export { partnerRoutes } from "./partnerRoutes";

export const protectedRedirectPaths = [
  "/access-control",
  "/achievements",
  "/ai-assistant",
  "/ai-governance",
  "/ai-verification-hub",
  "/analytics-aggregator",
  "/assessment-hub",
  "/audit-package-export",
  "/audit-readiness",
  "/audit-report-builder",
  "/audit-workspace-hub",
  "/automation-studio",
  "/autonomous-agents",
  "/benchmarks",
  "/billing",
  "/biometric-privacy",
  "/blockchain-hub",
  "/capa",
  "/capa-register",
  "/carf-tax-reporting",
  "/casp-licensing",
  "/certification-hub",
  "/certifications",
  "/competence-matrix",
  "/complaint-tracking",
  "/compliance-autopilot",
  "/compliance-calendar",
  "/comprehensive-program",
  "/consent-hub",
  "/continual-improvement",
  "/control-gap-analysis",
  "/controls-library",
  "/cross-border-bridge",
  "/crypto-shredding",
  "/cyber-insurance",
  "/dao-governance",
  "/dashboard",
  "/data-discovery",
  "/data-inventory",
  "/data-portability",
  "/data-redaction",
  "/defi-compliance",
  "/dsar",
  "/enterprise-controls",
  "/evidence-hub",
  "/evidence-library",
  "/flash-loan-risk",
  "/global-market-access",
  "/healthcare-governance",
  "/implementation-roadmap",
  "/incident-hub",
  "/incidents",
  "/integrations",
  "/l2-bridge-monitoring",
  "/mev-protection",
  "/mica-dora",
  "/mica-dora-hub",
  "/mission-control",
  "/nft-compliance",
  "/policies",
  "/policy-workspace",
  "/privacy-assessments",
  "/privacy-by-design",
  "/privacy-portal-admin",
  "/proof-of-reserves",
  "/rcsa",
  "/readiness",
  "/regional-programs",
  "/readiness-paths",
  "/regulator-submissions",
  "/regulatory-intelligence",
  "/remediation-dashboard",
  "/reporting",
  "/ropa-generator",
  "/settings",
  "/smart-contract-audit",
  "/stablecoin-reserves",
  "/statement-of-applicability",
  "/strategic-resilience",
  "/third-party-risk",
  "/training",
  "/travel-rule",
  "/trust-center-settings",
  "/vendor-management",
  "/whistleblower",
  "/zk-attestation",
  "/halogate-admin/governance-signoff",
]

export const publicAuthenticatedPaths = [
  "/", "/pricing", "/roi-calculator", "/request-demo", "/compliance-guide",
  "/guides", "/guidance", "/compare", "/regulatory-news", "/partner-program",
  "/qualification", "/consultation", "/demos", "/dsar-portal", "/privacy-policy",
  "/terms", "/licensing-faq", "/cookie-policy", "/ai-transparency", "/activate", "/portal", "/trust-center", "/trust", "/reseller",
  "/security", "/security-posture", "/roadmap", "/metrics", "/chain-status", "/chain-networks",
  "/guided-tour", "/case-studies", "/compliance-calculator",
  "/trial-signup", "/trial-dashboard",
  "/occ-crypto-custody-audit-program",
  "/verify",
  "/insights", "/blog", "/about", "/free-scanner", "/verify-hash", "/product-tour",
  "/africa-eu-readiness", "/mica-readiness",
  "/compliance-scorecard", "/subprocessor-registry", "/subprocessors", "/sla",
  "/waitlist", "/auditor-guide"
];

export { NotFound };
