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
  { path: "/command-center", label: "Dashboard" },
  { path: "/mission-control", label: "Operations Hub" },
  { path: "/lifecycle/onboarding", label: "Onboarding", parent: "/command-center" },
  { path: "/lifecycle", label: "Lifecycle Dashboard", parent: "/command-center" },
  { path: "/policy-workspace", label: "Policy Workspace", parent: "/command-center" },
  { path: "/controls", label: "Controls Library", parent: "/command-center" },
  { path: "/data-inventory", label: "Data Inventory", parent: "/command-center" },
  { path: "/data-discovery", label: "Data Discovery", parent: "/command-center" },
  { path: "/data-redaction", label: "Data Redaction", parent: "/command-center" },
  { path: "/consent-hub", label: "Consent Hub", parent: "/command-center" },
  { path: "/privacy-portal", label: "Privacy Portal", parent: "/command-center" },
  { path: "/biometric-privacy", label: "Biometric Privacy", parent: "/command-center" },
  { path: "/incident-hub", label: "Incident Hub", parent: "/command-center" },
  { path: "/autonomous-agents", label: "Autonomous Agents", parent: "/command-center" },
  { path: "/automation-hub?tab=studio", label: "Automation Studio", parent: "/command-center" },
  { path: "/diagrams", label: "Diagram Studio", parent: "/command-center" },
  { path: "/automation-hub?tab=workflows", label: "Workflow Builder", parent: "/command-center" },
  { path: "/template-landscape", label: "Templates", parent: "/command-center" },
  { path: "/template-content-studio", label: "Content Studio", parent: "/template-landscape" },
  { path: "/access-control", label: "Access Control", parent: "/command-center" },
  { path: "/audit-readiness", label: "Audit Readiness", parent: "/command-center" },
  { path: "/audit-preparation", label: "Audit Preparation", parent: "/command-center" },
  { path: "/security-posture", label: "Security Posture", parent: "/command-center" },
  { path: "/executive-dashboard", label: "Executive Dashboard", parent: "/command-center" },
  { path: "/compliance-processes", label: "Compliance Processes", parent: "/command-center" },
  { path: "/compliance-passport", label: "Compliance Passport", parent: "/command-center" },
  { path: "/playbooks", label: "Playbooks", parent: "/command-center" },
  { path: "/readiness-paths", label: "Readiness Paths", parent: "/command-center" },
  { path: "/regulatory-intelligence", label: "Regulatory Intelligence", parent: "/command-center" },
  { path: "/regional-compliance", label: "Regional Compliance", parent: "/command-center" },
  { path: "/gdpr-compliance", label: "GDPR Compliance", parent: "/regional-compliance" },
  { path: "/training", label: "Training Center", parent: "/command-center" },
  { path: "/billing", label: "Billing", parent: "/command-center" },
  { path: "/notifications", label: "Notifications", parent: "/command-center" },
  { path: "/trust-center", label: "Trust Center", parent: "/command-center" },
  { path: "/demo-hub", label: "Demo Hub", parent: "/command-center" },
  { path: "/crypto-shredding", label: "Crypto Shredding", parent: "/command-center" },
  { path: "/blockchain-hub", label: "Blockchain Hub", parent: "/crypto-shredding" },
  { path: "/byok-management", label: "BYOK Management", parent: "/crypto-shredding" },
  { path: "/sovereign-reporting", label: "Sovereign Reporting", parent: "/crypto-shredding" },
  { path: "/demos", label: "Demo Hub", parent: "/demo-hub" },
  { path: "/demos/smart-contract-audit", label: "Smart Contract Audit", parent: "/demo-hub" },
  { path: "/demos/mica-readiness", label: "MiCA Readiness", parent: "/demo-hub" },
  { path: "/demos/travel-rule", label: "Travel Rule", parent: "/demo-hub" },
  { path: "/demos/dao-governance", label: "DAO Governance", parent: "/demo-hub" },
  { path: "/demos/vasp-licensing", label: "VASP Licensing", parent: "/demo-hub" },
  { path: "/demos/dora-resilience", label: "DORA Resilience", parent: "/demo-hub" },
  { path: "/demos/stablecoin-reserve", label: "Stablecoin Reserve", parent: "/demo-hub" },
  { path: "/demos/capacity", label: "Capacity Dashboard", parent: "/demo-hub" },
  { path: "/guides/gdpr", label: "GDPR Guide", parent: "/command-center" },
  { path: "/guides/ccpa", label: "CCPA Guide", parent: "/command-center" },
  { path: "/guides/hipaa", label: "HIPAA Guide", parent: "/command-center" },
  { path: "/portal-analytics", label: "Analytics", parent: "/command-center" },
  { path: "/security-questionnaire", label: "Security Questionnaire", parent: "/command-center" },
];

const partnerPortalRoutes: BreadcrumbConfig[] = [
  { path: "/partners/portal", label: "Dashboard" },
  { path: "/partners/clients", label: "My Clients", parent: "/partners/portal" },
  { path: "/partners/onboarding", label: "Onboarding Checklist", parent: "/partners/portal" },
  { path: "/partners/governance-builder", label: "Governance Builder", parent: "/partners/portal" },
  { path: "/partners/client-health", label: "Client Health", parent: "/partners/portal" },
  { path: "/partners/auditor-access", label: "Auditor Access", parent: "/partners/portal" },
  { path: "/partners/deals", label: "Deal Registration", parent: "/partners/portal" },
  { path: "/partners/commissions", label: "Commissions", parent: "/partners/portal" },
  { path: "/partners/battlecard", label: "Sales Battlecard", parent: "/partners/portal" },
  { path: "/partners/training", label: "Training", parent: "/partners/portal" },
  { path: "/partners/mdf", label: "MDF Claims", parent: "/partners/portal" },
  { path: "/partners/qbr", label: "Quarterly Business Review", parent: "/partners/portal" },
  { path: "/partners/legal", label: "Legal Documents", parent: "/partners/portal" },
  { path: "/partners/escalations", label: "Escalations", parent: "/partners/portal" },
  { path: "/partners/resources", label: "Resources", parent: "/partners/portal" },
  { path: "/partners/docs", label: "Documentation", parent: "/partners/portal" },
  { path: "/partners/tier", label: "Tier Progress", parent: "/partners/portal" },
  { path: "/partners/profitability", label: "Profitability", parent: "/partners/portal" },
  { path: "/partners/support", label: "Support", parent: "/partners/portal" },
  { path: "/partners/demo-access", label: "Demo Access", parent: "/partners/portal" },
  { path: "/partners/managed-services", label: "Managed Services", parent: "/partners/portal" },
];

const adminPortalRoutes: BreadcrumbConfig[] = [
  { path: "/halogate-admin", label: "Dashboard" },
  { path: "/halogate-admin/pre-flight", label: "Pre-Flight Check", parent: "/halogate-admin" },
  { path: "/halogate-admin/mandatory-rules", label: "Mandatory Rules", parent: "/halogate-admin" },
  { path: "/halogate-admin/audit-package", label: "Audit Package", parent: "/halogate-admin" },
  { path: "/halogate-admin/findings", label: "Findings", parent: "/halogate-admin" },
  { path: "/halogate-admin/policies", label: "Policies", parent: "/halogate-admin" },
  { path: "/halogate-admin/governance-signoff", label: "Governance Sign-Off", parent: "/halogate-admin" },
  { path: "/halogate-admin/soa", label: "Statement of Applicability", parent: "/halogate-admin" },
  { path: "/halogate-admin/legal", label: "Legal Documents", parent: "/halogate-admin" },
  { path: "/halogate-admin/risk-register", label: "Risk Register", parent: "/halogate-admin" },
  { path: "/halogate-admin/controls-library", label: "Controls Library", parent: "/halogate-admin" },
  { path: "/halogate-admin/access-reviews", label: "Access Reviews", parent: "/halogate-admin" },
  { path: "/halogate-admin/change-management", label: "Change Management", parent: "/halogate-admin" },
  { path: "/halogate-admin/chain-evidence", label: "Chain Evidence", parent: "/halogate-admin" },
  { path: "/halogate-admin/bitcoin-anchoring", label: "Bitcoin Anchoring", parent: "/halogate-admin" },
  { path: "/halogate-admin/audit-log", label: "Audit Log", parent: "/halogate-admin" },
  { path: "/halogate-admin/kms", label: "Cloud KMS", parent: "/halogate-admin" },
  { path: "/halogate-admin/custody-oversight", label: "Custody Oversight", parent: "/halogate-admin" },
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
  { path: "/halogate-admin/template-content-studio", label: "Content Studio", parent: "/halogate-admin" },
  { path: "/halogate-admin/workflow-builder", label: "Workflow Builder", parent: "/halogate-admin" },
  { path: "/halogate-admin/ai-trust-governance", label: "AI Trust & Governance", parent: "/halogate-admin" },
  { path: "/halogate-admin/partners", label: "Partners", parent: "/halogate-admin" },
  { path: "/halogate-admin/partner-applications", label: "Partner Applications", parent: "/halogate-admin" },
  { path: "/halogate-admin/partner-analytics", label: "Partner Analytics", parent: "/halogate-admin" },
  { path: "/halogate-admin/commissions", label: "Commissions", parent: "/halogate-admin" },
  { path: "/halogate-admin/billing", label: "Billing", parent: "/halogate-admin" },
  { path: "/halogate-admin/demo-requests", label: "Demo Requests", parent: "/halogate-admin" },
  { path: "/halogate-admin/staff", label: "Staff & IAM", parent: "/halogate-admin" },
  { path: "/halogate-admin/infrastructure", label: "Infrastructure", parent: "/halogate-admin" },
  { path: "/halogate-admin/ops-manual", label: "Ops Manual", parent: "/halogate-admin" },
  { path: "/halogate-admin/ops-center", label: "Ops Center", parent: "/halogate-admin" },
  { path: "/halogate-admin/operations", label: "Operations Center", parent: "/halogate-admin" },
  { path: "/halogate-admin/cache-monitoring", label: "Cache Monitoring", parent: "/halogate-admin" },
  { path: "/halogate-admin/pulse", label: "Pulse Automation", parent: "/halogate-admin" },
  { path: "/halogate-admin/throttle", label: "Throttle", parent: "/halogate-admin" },
  { path: "/halogate-admin/portal-analytics", label: "Analytics", parent: "/halogate-admin" },
  { path: "/halogate-admin/settings", label: "Settings", parent: "/halogate-admin" },
  { path: "/halogate-admin/api-docs", label: "API Docs", parent: "/halogate-admin" },
  { path: "/halogate-admin/profile", label: "Profile", parent: "/halogate-admin" },
  { path: "/halogate-admin/rcsa-controls", label: "RCSA Controls", parent: "/halogate-admin" },
  { path: "/halogate-admin/iso-gap-analysis", label: "ISO Gap Analysis", parent: "/halogate-admin" },
  { path: "/halogate-admin/data-transfers", label: "Data Transfers", parent: "/halogate-admin" },
  { path: "/halogate-admin/questionnaires", label: "Questionnaires", parent: "/halogate-admin" },
  { path: "/halogate-admin/diagrams", label: "Diagrams", parent: "/halogate-admin" },
  { path: "/halogate-admin/bulk-operations", label: "Bulk Operations", parent: "/halogate-admin" },
  { path: "/halogate-admin/ai-monitoring", label: "AI Monitoring", parent: "/halogate-admin" },
  { path: "/halogate-admin/auth-analytics", label: "Auth Analytics", parent: "/halogate-admin" },
  { path: "/halogate-admin/training-admin", label: "Training Admin", parent: "/halogate-admin" },
  { path: "/halogate-admin/demo-access", label: "Demo Access", parent: "/halogate-admin" },
  { path: "/halogate-admin/command-center", label: "Command Center", parent: "/halogate-admin" },
  { path: "/halogate-admin/template-library", label: "Template Library", parent: "/halogate-admin" },
];

type PortalType = "customer" | "partner" | "admin";

function getPortalType(pathname: string): PortalType {
  if (pathname.startsWith("/partners")) return "partner";
  if (pathname.startsWith("/halogate-admin")) return "admin";
  return "customer";
}

function getRouteConfig(portalType: PortalType): BreadcrumbConfig[] {
  switch (portalType) {
    case "partner": return partnerPortalRoutes;
    case "admin": return adminPortalRoutes;
    default: return customerPortalRoutes;
  }
}

function getHomeRoute(portalType: PortalType): string {
  switch (portalType) {
    case "partner": return "/partners/portal";
    case "admin": return "/halogate-admin";
    default: return "/command-center";
  }
}

function getHomeLabel(portalType: PortalType): string {
  switch (portalType) {
    case "partner": return "Partner Portal";
    case "admin": return "Admin Portal";
    default: return "Dashboard";
  }
}

function buildBreadcrumbPath(pathname: string, routes: BreadcrumbConfig[]): BreadcrumbConfig[] {
  const currentRoute = routes.find(r => r.path === pathname);
  if (!currentRoute) {
    const baseRoute = routes.find(r => pathname.startsWith(r.path) && r.path !== pathname);
    if (baseRoute) {
      return [baseRoute, { path: pathname, label: formatPathLabel(pathname) }];
    }
    return [{ path: pathname, label: formatPathLabel(pathname) }];
  }

  const path: BreadcrumbConfig[] = [currentRoute];
  let current = currentRoute;

  while (current.parent) {
    const parent = routes.find(r => r.path === current.parent);
    if (parent) {
      path.unshift(parent);
      current = parent;
    } else {
      break;
    }
  }

  return path;
}

function formatPathLabel(path: string): string {
  const segments = path.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || "Page";
  return lastSegment
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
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
  
  const parentRoute = breadcrumbs.length > 1 
    ? breadcrumbs[breadcrumbs.length - 2] 
    : null;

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
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={homeRoute} data-testid="breadcrumb-home">
                      <Home className="h-3.5 w-3.5" />
                      <span className="sr-only">{homeLabel}</span>
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {breadcrumbs.length > 0 && <BreadcrumbSeparator />}
              </>
            )}
            
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              const isFirst = index === 0 && crumb.path === homeRoute;
              
              if (isFirst && showHome) return null;
              
              return (
                <Fragment key={crumb.path}>
                  {index > 0 && !isFirst && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage data-testid={`breadcrumb-current-${crumb.label.toLowerCase().replace(/\s+/g, '-')}`}>
                        {crumb.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link 
                          href={crumb.path}
                          data-testid={`breadcrumb-link-${crumb.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {crumb.label}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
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
