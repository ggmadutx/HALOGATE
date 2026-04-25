import { Fragment } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface BreadcrumbConfig {
  path: string;
  label: string;
  parent?: string;
}

const customerPortalRoutes: BreadcrumbConfig[] = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/mission-control", label: "Operations Hub" },
  { path: "/lifecycle/onboarding", label: "Onboarding", parent: "/dashboard" },
  { path: "/lifecycle", label: "Lifecycle Dashboard", parent: "/dashboard" },
  { path: "/settings", label: "Settings", parent: "/dashboard" },
  { path: "/notifications", label: "Notifications", parent: "/dashboard" },
  { path: "/billing", label: "Billing", parent: "/dashboard" },
  { path: "/compliance-calendar", label: "Compliance Calendar", parent: "/dashboard" },
  { path: "/implementation-roadmap", label: "Implementation Roadmap", parent: "/dashboard" },
  { path: "/features", label: "Features", parent: "/dashboard" },

  // Corridor Mesh
  { path: "/cross-border-bridge", label: "Cross-Border Corridors", parent: "/dashboard" },
  { path: "/market", label: "Market Access", parent: "/dashboard" },
  { path: "/casp-licensing", label: "Licensing Pathways", parent: "/market" },
  { path: "/carf-tax-reporting", label: "CARF Tax Reporting", parent: "/dashboard" },

  // Compliance
  { path: "/certifications", label: "Certifications", parent: "/dashboard" },
  { path: "/control-gap-analysis", label: "Controls & Gaps", parent: "/dashboard" },
  { path: "/us-compliance", label: "US Compliance", parent: "/dashboard" },
  { path: "/healthcare-governance", label: "Healthcare (HIPAA)", parent: "/dashboard" },
  { path: "/rcsa", label: "RCSA", parent: "/dashboard" },
  { path: "/benchmarks", label: "Benchmarks", parent: "/dashboard" },
  { path: "/compliance-processes", label: "Compliance Processes", parent: "/dashboard" },
  { path: "/compliance-passport", label: "Compliance Passport", parent: "/dashboard" },
  { path: "/playbooks", label: "Playbooks", parent: "/dashboard" },
  { path: "/readiness-paths", label: "Readiness Paths", parent: "/dashboard" },
  { path: "/regional-compliance", label: "Regional Compliance", parent: "/dashboard" },
  { path: "/gdpr-compliance", label: "GDPR Compliance", parent: "/regional-compliance" },

  // Audit & Evidence
  { path: "/audit", label: "Audit Workspace", parent: "/dashboard" },
  { path: "/evidence-hub", label: "Evidence Hub", parent: "/audit" },
  { path: "/audit-report-builder", label: "Report Builder", parent: "/audit" },
  { path: "/capa-register", label: "CAPA Register", parent: "/audit" },
  { path: "/continual-improvement", label: "Continual Improvement", parent: "/audit" },
  { path: "/auditor-verification", label: "Auditor Portal", parent: "/audit" },
  { path: "/audit-readiness", label: "Audit Readiness", parent: "/audit" },
  { path: "/audit-preparation", label: "Audit Preparation", parent: "/audit" },
  { path: "/security-posture", label: "Security Posture", parent: "/dashboard" },

  // Privacy & Data
  { path: "/sovereign", label: "Privacy Center", parent: "/dashboard" },
  { path: "/privacy-assessments", label: "Privacy Assessments", parent: "/sovereign" },
  { path: "/data-redaction", label: "Data Redaction", parent: "/sovereign" },
  { path: "/biometric-privacy", label: "Biometric Privacy", parent: "/sovereign" },
  { path: "/data-inventory", label: "Data Inventory", parent: "/sovereign" },
  { path: "/data-discovery", label: "Data Discovery", parent: "/sovereign" },
  { path: "/consent-hub", label: "Consent Hub", parent: "/sovereign" },
  { path: "/privacy-portal-admin", label: "Privacy Portal", parent: "/sovereign" },
  { path: "/crypto-shredding", label: "Crypto Shredding", parent: "/sovereign" },
  { path: "/byok-management", label: "BYOK Management", parent: "/sovereign" },
  { path: "/sovereign-reporting", label: "Sovereign Reporting", parent: "/sovereign" },

  // Risk & Governance
  { path: "/policies", label: "Policy Manager", parent: "/dashboard" },
  { path: "/policy-workspace", label: "Policy Workspace", parent: "/policies" },
  { path: "/enterprise-controls", label: "Controls Library", parent: "/dashboard" },
  { path: "/tprm", label: "Vendor Risk", parent: "/dashboard" },
  { path: "/access-control", label: "Access Control", parent: "/dashboard" },
  { path: "/incidents", label: "Incidents", parent: "/dashboard" },
  { path: "/incident-hub", label: "Incident Hub", parent: "/incidents" },
  { path: "/whistleblower", label: "Whistleblower", parent: "/dashboard" },
  { path: "/cyber-insurance", label: "Cyber Insurance", parent: "/dashboard" },
  { path: "/strategic-resilience", label: "Resilience Hub", parent: "/dashboard" },
  { path: "/security-questionnaire", label: "Security Questionnaire", parent: "/dashboard" },

  // AI & Automation
  { path: "/ops/griot", label: "Griot AI", parent: "/dashboard" },
  { path: "/ops/ai-gov", label: "AI Governance", parent: "/dashboard" },
  { path: "/ops/intel", label: "Regulatory Intelligence", parent: "/dashboard" },
  { path: "/automation-studio", label: "Automation Studio", parent: "/dashboard" },
  { path: "/automation-hub", label: "Automation Hub", parent: "/dashboard" },
  { path: "/autonomous-agents", label: "Autonomous Agents", parent: "/automation-studio" },
  { path: "/regulatory-intelligence", label: "Regulatory Intelligence", parent: "/dashboard" },

  // Tools
  { path: "/training", label: "Training Center", parent: "/dashboard" },
  { path: "/analytics-aggregator", label: "Analytics", parent: "/dashboard" },
  { path: "/trust-center", label: "Trust Center", parent: "/dashboard" },
  { path: "/trust-center-settings", label: "Trust Center", parent: "/dashboard" },
  { path: "/executive-dashboard", label: "Executive Dashboard", parent: "/dashboard" },
  { path: "/diagrams", label: "Diagram Studio", parent: "/dashboard" },
  { path: "/template-landscape", label: "Templates", parent: "/dashboard" },

  // Demos & Guides
  { path: "/demos/smart-contract-audit", label: "Smart Contract Audit", parent: "/dashboard" },
  { path: "/demos/mica-readiness", label: "MiCA Readiness", parent: "/dashboard" },
  { path: "/demos/travel-rule", label: "Travel Rule", parent: "/dashboard" },
  { path: "/demos/dao-governance", label: "DAO Governance", parent: "/dashboard" },
  { path: "/demos/vasp-licensing", label: "VASP Licensing", parent: "/dashboard" },
  { path: "/demos/dora-resilience", label: "DORA Resilience", parent: "/dashboard" },
  { path: "/demos/stablecoin-reserve", label: "Stablecoin Reserve", parent: "/dashboard" },
  { path: "/demos/capacity", label: "Capacity Dashboard", parent: "/dashboard" },
  { path: "/guides/gdpr", label: "GDPR Guide", parent: "/dashboard" },
  { path: "/guides/ccpa", label: "CCPA Guide", parent: "/dashboard" },
  { path: "/guides/hipaa", label: "HIPAA Guide", parent: "/dashboard" },
];

const partnerPortalRoutes: BreadcrumbConfig[] = [
  { path: "/partners/portal", label: "Dashboard" },

  // Clients
  { path: "/partners/clients", label: "My Clients", parent: "/partners/portal" },
  { path: "/partners/client-health", label: "Client Hub", parent: "/partners/portal" },
  { path: "/partners/submit-client", label: "Submit Client", parent: "/partners/clients" },
  { path: "/partners/auditor-access", label: "Auditor Access", parent: "/partners/portal" },

  // Pipeline
  { path: "/partners/governance-builder", label: "Governance Builder", parent: "/partners/portal" },
  { path: "/partners/deals", label: "Deal Pipeline", parent: "/partners/portal" },
  { path: "/partners/demo-access", label: "Demo Access", parent: "/partners/portal" },
  { path: "/partners/managed-services", label: "Managed Services", parent: "/partners/portal" },

  // Earnings
  { path: "/partners/commissions", label: "Commissions", parent: "/partners/portal" },
  { path: "/partners/profitability", label: "Profitability", parent: "/partners/portal" },
  { path: "/partners/mdf", label: "MDF Claims", parent: "/partners/portal" },

  // Operations
  { path: "/partners/command-center", label: "Command Center", parent: "/partners/portal" },
  { path: "/partners/qbr", label: "Quarterly Business Review", parent: "/partners/portal" },
  { path: "/partners/escalations", label: "Escalations", parent: "/partners/portal" },

  // Enablement
  { path: "/partners/training", label: "Training & Certs", parent: "/partners/portal" },
  { path: "/partners/battlecard", label: "Sales Battlecard", parent: "/partners/portal" },
  { path: "/partners/tier", label: "Tier Progress", parent: "/partners/portal" },
  { path: "/partners/onboarding", label: "Onboarding Checklist", parent: "/partners/portal" },

  // Resources
  { path: "/partners/resources", label: "Resources & Docs", parent: "/partners/portal" },
  { path: "/partners/docs", label: "Documentation", parent: "/partners/resources" },
  { path: "/partners/legal", label: "Legal Documents", parent: "/partners/portal" },
  { path: "/partners/support", label: "Support", parent: "/partners/portal" },
];

const adminPortalRoutes: BreadcrumbConfig[] = [
  { path: "/halogate-admin", label: "Dashboard" },
  { path: "/halogate-admin/pre-flight", label: "Pre-Flight Check", parent: "/halogate-admin" },
  { path: "/halogate-admin/mandatory-rules", label: "Mandatory Rules", parent: "/halogate-admin" },
  { path: "/halogate-admin/audit-package", label: "Audit Package", parent: "/halogate-admin" },
  { path: "/halogate-admin/findings", label: "Findings", parent: "/halogate-admin" },
  { path: "/halogate-admin/policies", label: "Policies", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/governance-signoff",
    label: "Governance Sign-Off",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/soa", label: "Statement of Applicability", parent: "/halogate-admin" },
  { path: "/halogate-admin/legal", label: "Legal Documents", parent: "/halogate-admin" },
  { path: "/halogate-admin/risk-register", label: "Risk Register", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/controls-library",
    label: "Controls Library",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/access-reviews", label: "Access Reviews", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/change-management",
    label: "Change Management",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/chain-evidence", label: "Chain Evidence", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/bitcoin-anchoring",
    label: "Bitcoin Anchoring",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/audit-log", label: "Audit Log", parent: "/halogate-admin" },
  { path: "/halogate-admin/kms", label: "Cloud KMS", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/custody-oversight",
    label: "Custody Oversight",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/organizations", label: "Organizations", parent: "/halogate-admin" },
  { path: "/halogate-admin/onboarding", label: "Client Onboarding", parent: "/halogate-admin" },
  { path: "/halogate-admin/tenant-health", label: "Tenant Health", parent: "/halogate-admin" },
  { path: "/halogate-admin/customer-health", label: "Customer Health", parent: "/halogate-admin" },
  { path: "/halogate-admin/helpdesk", label: "Helpdesk", parent: "/halogate-admin" },
  { path: "/halogate-admin/escalations", label: "Escalations", parent: "/halogate-admin" },
  { path: "/halogate-admin/sanctions", label: "Sanctions Screening", parent: "/halogate-admin" },
  { path: "/halogate-admin/communications", label: "Communications", parent: "/halogate-admin" },
  { path: "/halogate-admin/frameworks", label: "Frameworks", parent: "/halogate-admin" },
  { path: "/halogate-admin/template-landscape", label: "Templates", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/template-content-studio",
    label: "Content Studio",
    parent: "/halogate-admin",
  },
  {
    path: "/halogate-admin/workflow-builder",
    label: "Workflow Builder",
    parent: "/halogate-admin",
  },
  {
    path: "/halogate-admin/ai-trust-governance",
    label: "AI Trust & Governance",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/partners", label: "Partners", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/partner-applications",
    label: "Partner Applications",
    parent: "/halogate-admin",
  },
  {
    path: "/halogate-admin/partner-analytics",
    label: "Partner Analytics",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/commissions", label: "Commissions", parent: "/halogate-admin" },
  { path: "/halogate-admin/billing", label: "Billing", parent: "/halogate-admin" },
  { path: "/halogate-admin/demo-requests", label: "Demo Requests", parent: "/halogate-admin" },
  { path: "/halogate-admin/staff", label: "Staff & IAM", parent: "/halogate-admin" },
  { path: "/halogate-admin/infrastructure", label: "Infrastructure", parent: "/halogate-admin" },
  { path: "/halogate-admin/ops-manual", label: "Ops Manual", parent: "/halogate-admin" },
  { path: "/halogate-admin/ops-center", label: "Ops Center", parent: "/halogate-admin" },
  { path: "/halogate-admin/operations", label: "Operations Center", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/cache-monitoring",
    label: "Cache Monitoring",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/pulse", label: "Pulse Automation", parent: "/halogate-admin" },
  { path: "/halogate-admin/throttle", label: "Throttle", parent: "/halogate-admin" },
  { path: "/halogate-admin/portal-analytics", label: "Analytics", parent: "/halogate-admin" },
  { path: "/halogate-admin/settings", label: "Settings", parent: "/halogate-admin" },
  { path: "/halogate-admin/api-docs", label: "API Docs", parent: "/halogate-admin" },
  { path: "/halogate-admin/profile", label: "Profile", parent: "/halogate-admin" },
  { path: "/halogate-admin/rcsa-controls", label: "RCSA Controls", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/iso-gap-analysis",
    label: "ISO Gap Analysis",
    parent: "/halogate-admin",
  },
  { path: "/halogate-admin/data-transfers", label: "Data Transfers", parent: "/halogate-admin" },
  { path: "/halogate-admin/questionnaires", label: "Questionnaires", parent: "/halogate-admin" },
  { path: "/halogate-admin/diagrams", label: "Diagrams", parent: "/halogate-admin" },
  { path: "/halogate-admin/bulk-operations", label: "Bulk Operations", parent: "/halogate-admin" },
  { path: "/halogate-admin/ai-monitoring", label: "AI Monitoring", parent: "/halogate-admin" },
  { path: "/halogate-admin/auth-analytics", label: "Auth Analytics", parent: "/halogate-admin" },
  { path: "/halogate-admin/training-admin", label: "Training Admin", parent: "/halogate-admin" },
  { path: "/halogate-admin/demo-access", label: "Demo Access", parent: "/halogate-admin" },
  { path: "/halogate-admin/command-center", label: "Command Center", parent: "/halogate-admin" },
  {
    path: "/halogate-admin/template-library",
    label: "Template Library",
    parent: "/halogate-admin",
  },
];

type PortalType = "customer" | "partner" | "admin";

function getPortalType(pathname: string): PortalType {
  if (pathname.startsWith("/partners")) return "partner";
  if (pathname.startsWith("/halogate-admin")) return "admin";
  return "customer";
}

function getRouteConfig(portalType: PortalType): BreadcrumbConfig[] {
  switch (portalType) {
    case "partner":
      return partnerPortalRoutes;
    case "admin":
      return adminPortalRoutes;
    default:
      return customerPortalRoutes;
  }
}

function getHomeRoute(portalType: PortalType): string {
  switch (portalType) {
    case "partner":
      return "/partners/portal";
    case "admin":
      return "/halogate-admin";
    default:
      return "/dashboard";
  }
}

function getHomeLabel(portalType: PortalType): string {
  switch (portalType) {
    case "partner":
      return "Partner Portal";
    case "admin":
      return "Admin Portal";
    default:
      return "Dashboard";
  }
}

function buildBreadcrumbPath(pathname: string, routes: BreadcrumbConfig[]): BreadcrumbConfig[] {
  const currentRoute = routes.find((r) => r.path === pathname);
  if (!currentRoute) {
    const baseRoute = routes.find((r) => pathname.startsWith(r.path) && r.path !== pathname);
    if (baseRoute) {
      return [baseRoute, { path: pathname, label: formatPathLabel(pathname) }];
    }
    return [{ path: pathname, label: formatPathLabel(pathname) }];
  }

  const path: BreadcrumbConfig[] = [currentRoute];
  let current = currentRoute;

  while (current.parent) {
    const parent = routes.find((r) => r.path === current.parent);
    if (parent) {
      path.unshift(parent);
      current = parent;
    } else {
      break;
    }
  }

  return path;
}

const ACRONYMS = new Set([
  "ai",
  "api",
  "apis",
  "sdk",
  "sdks",
  "ml",
  "nlp",
  "kpi",
  "kpis",
  "iso",
  "nist",
  "soc",
  "hipaa",
  "gdpr",
  "ccpa",
  "cpra",
  "ndpa",
  "popia",
  "pci",
  "dss",
  "dsar",
  "dsars",
  "dpia",
  "dpias",
  "pia",
  "pias",
  "lia",
  "mica",
  "dora",
  "fatf",
  "fsca",
  "finra",
  "fincen",
  "ofac",
  "occ",
  "cftc",
  "sec",
  "bsa",
  "aml",
  "kyc",
  "kyb",
  "cdd",
  "edd",
  "sar",
  "ctr",
  "nft",
  "nfts",
  "defi",
  "dao",
  "kms",
  "byok",
  "hsm",
  "tee",
  "tls",
  "ssl",
  "mfa",
  "saml",
  "oauth",
  "sso",
  "iam",
  "rbac",
  "bcdr",
  "bcp",
  "dr",
  "rto",
  "rpo",
  "mev",
  "zk",
  "evm",
  "casp",
  "casps",
  "carf",
  "ixbrl",
  "xbrl",
  "capa",
  "rcsa",
  "soa",
  "grc",
  "eu",
  "us",
  "uk",
  "eea",
  "efta",
  "emea",
  "apac",
  "latam",
  "mena",
  "lgpd",
  "dpdpa",
  "dpb",
  "dpc",
  "dpo",
  "nca",
  "ncas",
  "cert",
  "csirt",
  "it",
  "ot",
  "iot",
  "cms",
  "crm",
  "hr",
  "tprm",
  "ciso",
  "cto",
  "ceo",
  "cfo",
  "coo",
  "b2b",
  "b2c",
  "saas",
  "paas",
  "iaas",
  "json",
  "xml",
  "csv",
  "pdf",
  "yaml",
  "graphql",
  "rest",
  "grpc",
  "openapi",
  "gdp",
  "irs",
  "tin",
  "ein",
]);

const SPECIAL_CASE: Record<string, string> = {
  mica: "MiCA",
  fincen: "FinCEN",
  finra: "FINRA",
  defi: "DeFi",
  oauth: "OAuth",
  ixbrl: "iXBRL",
  graphql: "GraphQL",
  grpc: "gRPC",
  openapi: "OpenAPI",
  saas: "SaaS",
  paas: "PaaS",
  iaas: "IaaS",
};

function formatWord(word: string): string {
  const lc = word.toLowerCase();
  if (SPECIAL_CASE[lc]) return SPECIAL_CASE[lc];
  if (ACRONYMS.has(lc)) return lc.toUpperCase();
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function formatPathLabel(path: string): string {
  const segments = path.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || "Page";
  return lastSegment.split("-").map(formatWord).join(" ");
}

interface PageNavigationProps {
  showHome?: boolean;
  className?: string;
  backLabel?: string;
  customBreadcrumbs?: { path: string; label: string }[];
}

export function PageNavigation({
  showHome = true,
  className = "",
  backLabel,
  customBreadcrumbs,
}: PageNavigationProps) {
  const [location] = useLocation();
  const portalType = getPortalType(location);
  const routes = getRouteConfig(portalType);
  const homeRoute = getHomeRoute(portalType);
  const homeLabel = getHomeLabel(portalType);

  const breadcrumbs = customBreadcrumbs || buildBreadcrumbPath(location, routes);
  const isHome = location === homeRoute;

  const parentRoute = breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 2] : null;

  const handleBack = () => {
    if (parentRoute) {
      window.history.pushState(null, "", parentRoute.path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    } else if (window.history.length > 1) {
      window.history.back();
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center gap-3">
        {!isHome && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="gap-1.5 text-muted-foreground"
            data-testid="button-back-navigation"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">
              {backLabel || (parentRoute ? parentRoute.label : "Back")}
            </span>
          </Button>
        )}

        <Breadcrumb data-testid="breadcrumb-navigation">
          <BreadcrumbList>
            {showHome && (
              <span className="contents">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={homeRoute} data-testid="breadcrumb-home">
                      <Home className="h-3.5 w-3.5" />
                      <span className="sr-only">{homeLabel}</span>
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {breadcrumbs.length > 0 && <BreadcrumbSeparator />}
              </span>
            )}

            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              const isFirst = index === 0 && crumb.path === homeRoute;

              if (isFirst && showHome) return null;

              return (
                <div key={crumb.path} className="contents">
                  {index > 0 && !isFirst && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage
                        data-testid={`breadcrumb-current-${crumb.label.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {crumb.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link
                          href={crumb.path}
                          data-testid={`breadcrumb-link-${crumb.label.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {crumb.label}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </div>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </div>
  );
}

export function useNavigationContext() {
  const [location] = useLocation();
  const portalType = getPortalType(location);
  const routes = getRouteConfig(portalType);
  const homeRoute = getHomeRoute(portalType);
  const breadcrumbs = buildBreadcrumbPath(location, routes);

  return {
    location,
    portalType,
    homeRoute,
    breadcrumbs,
    isHome: location === homeRoute,
    parentRoute: breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 2] : null,
  };
}
