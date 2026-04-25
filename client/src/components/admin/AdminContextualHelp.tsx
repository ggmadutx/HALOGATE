import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle, Lightbulb, Target, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface PageHelp {
  title: string;
  whyHere: string;
  whatToDo: string[];
  proTips: string[];
  relatedPages: { label: string; href: string }[];
}

const ADMIN_PAGE_HELP: Record<string, PageHelp> = {
  "/halogate-admin": {
    title: "Admin Dashboard",
    whyHere:
      "This is your operations hub. Monitor platform health, key metrics, and system status across all tenants, partners, and compliance workstreams.",
    whatToDo: [
      "Review system health indicators and active alerts",
      "Check pending partner applications and demo requests",
      "Monitor compliance posture across organizations",
      "Jump to urgent items via quick actions",
    ],
    proTips: [
      "Personalize this view by selecting your admin role for tailored navigation",
      "The system status indicators at the top show real-time platform health",
      "Use Cmd+K / Ctrl+K to quickly search and navigate anywhere in the admin portal",
    ],
    relatedPages: [
      { label: "Pre-Flight Check", href: "/halogate-admin/pre-flight" },
      { label: "Customer Health", href: "/halogate-admin/customer-health" },
      { label: "Operations Center", href: "/halogate-admin/ops-center" },
    ],
  },
  "/halogate-admin/pre-flight": {
    title: "Pre-Flight Audit Check",
    whyHere:
      "Run comprehensive readiness checks before an external audit. This validates that policies, evidence, controls, and documentation are complete and current.",
    whatToDo: [
      "Run the full pre-flight checklist against your target framework",
      "Review any failing checks and their remediation steps",
      "Ensure all evidence artifacts are attached and up to date",
      "Export the readiness report for stakeholder review",
    ],
    proTips: [
      "Run pre-flight at least 2 weeks before any scheduled audit",
      "Focus on critical findings first - they can block certification",
      "Share the readiness report with governance sign-off owners",
    ],
    relatedPages: [
      { label: "Mandatory Rules", href: "/halogate-admin/mandatory-rules" },
      { label: "Audit Package", href: "/halogate-admin/audit-package" },
      { label: "Findings", href: "/halogate-admin/findings" },
    ],
  },
  "/halogate-admin/policies": {
    title: "Policy Workspace",
    whyHere:
      "Create, review, and manage organizational policies. Policies form the governance foundation that controls, procedures, and audit evidence are measured against.",
    whatToDo: [
      "Draft or update policies using the built-in templates",
      "Send policies for review and governance sign-off",
      "Track policy version history and acceptance records",
      "Map policies to the relevant compliance frameworks",
    ],
    proTips: [
      "Use the template library to accelerate policy creation",
      "Set review cadences to avoid stale policies during audits",
      "Link policies to controls for traceable compliance mapping",
    ],
    relatedPages: [
      { label: "Governance Sign-Off", href: "/halogate-admin/governance-signoff" },
      { label: "Controls Library", href: "/halogate-admin/controls-library" },
      { label: "Frameworks", href: "/halogate-admin/frameworks" },
    ],
  },
  "/halogate-admin/risk-register": {
    title: "Risk Treatment Plan",
    whyHere:
      "Identify, assess, and treat risks across the organization. The risk register maps risks to controls and tracks treatment plans through to completion.",
    whatToDo: [
      "Review open risks and their current treatment status",
      "Assess new risks with impact and likelihood scoring",
      "Assign risk owners and remediation timelines",
      "Map risks to controls for coverage visibility",
    ],
    proTips: [
      "Use the heat map view to quickly identify high-impact risks",
      "Risks without mapped controls are compliance blind spots",
      "Review the risk register quarterly at minimum",
    ],
    relatedPages: [
      { label: "Controls Library", href: "/halogate-admin/controls-library" },
      { label: "RCSA Controls", href: "/halogate-admin/rcsa-controls" },
      { label: "ISO Gap Analysis", href: "/halogate-admin/iso-gap-analysis" },
    ],
  },
  "/halogate-admin/audit-log": {
    title: "Audit Log",
    whyHere:
      "The system-wide audit trail records every significant action, change, and access event. Essential for compliance evidence and security incident investigation.",
    whatToDo: [
      "Search for specific user actions or system events",
      "Filter by date range, user, or event type",
      "Export audit log segments for external audit evidence",
      "Investigate suspicious access patterns",
    ],
    proTips: [
      "Audit logs are immutable - they cannot be modified or deleted",
      "Use advanced filters to narrow down large result sets",
      "Export logs regularly as part of your evidence collection process",
    ],
    relatedPages: [
      { label: "Access Reviews", href: "/halogate-admin/access-reviews" },
      { label: "Chain Evidence", href: "/halogate-admin/chain-evidence" },
      { label: "Auth Analytics", href: "/halogate-admin/auth-analytics" },
    ],
  },
  "/halogate-admin/organizations": {
    title: "Organizations Management",
    whyHere:
      "View and manage all tenant organizations on the platform. Each organization represents a separate client with isolated data, users, and compliance state.",
    whatToDo: [
      "Review the full list of registered organizations",
      "Check activation status and subscription tier",
      "Access individual organization details and configuration",
      "Monitor usage patterns and compliance engagement",
    ],
    proTips: [
      "Sort by last activity to identify dormant accounts",
      "Each organization has fully isolated data - tenant boundaries are enforced at every level",
      "Use the health dashboard for a more analytical view",
    ],
    relatedPages: [
      { label: "Client Onboarding", href: "/halogate-admin/onboarding" },
      { label: "Customer Health", href: "/halogate-admin/customer-health" },
      { label: "Tenant Health", href: "/halogate-admin/tenant-health" },
    ],
  },
  "/halogate-admin/customer-health": {
    title: "Customer Health Dashboard",
    whyHere:
      "Monitor the health scores and engagement levels across all client organizations. Identify at-risk accounts before they churn.",
    whatToDo: [
      "Review overall health distribution across clients",
      "Identify organizations with declining health scores",
      "Prioritize outreach to at-risk accounts",
      "Track engagement trends over time",
    ],
    proTips: [
      "Health scores below 50 warrant immediate intervention",
      "Combine health data with usage analytics for fuller picture",
      "Set up escalation thresholds for proactive alerting",
    ],
    relatedPages: [
      { label: "Organizations", href: "/halogate-admin/organizations" },
      { label: "Escalations", href: "/halogate-admin/escalations" },
      { label: "Communications", href: "/halogate-admin/communications" },
    ],
  },
  "/halogate-admin/infrastructure": {
    title: "Infrastructure Monitor",
    whyHere:
      "Monitor the technical health of the platform infrastructure. Track server resources, database connections, queue depths, and service availability.",
    whatToDo: [
      "Check current system resource utilization",
      "Review database connection pool status",
      "Monitor background job queue health",
      "Verify all microservices are responding",
    ],
    proTips: [
      "Set up alerts for resource utilization above 80%",
      "Database connection pool exhaustion causes cascading failures",
      "Check infrastructure after any deployment or scaling event",
    ],
    relatedPages: [
      { label: "Cache Monitoring", href: "/halogate-admin/cache-monitoring" },
      { label: "Throttle", href: "/halogate-admin/throttle" },
      { label: "Tenant Health", href: "/halogate-admin/tenant-health" },
    ],
  },
  "/halogate-admin/kms": {
    title: "KMS Management",
    whyHere:
      "Manage the Key Management Service - cryptographic key lifecycle, rotation schedules, and encryption infrastructure that protects all platform data.",
    whatToDo: [
      "Review active key inventory and rotation status",
      "Check for keys approaching rotation deadlines",
      "Verify encryption coverage across data stores",
      "Audit key access permissions and usage logs",
    ],
    proTips: [
      "Key rotation should happen on schedule - overdue keys are audit findings",
      "Monitor key usage anomalies for potential security incidents",
      "Document key ceremony procedures for compliance evidence",
    ],
    relatedPages: [
      { label: "Custody Oversight", href: "/halogate-admin/custody-oversight" },
      { label: "Chain Evidence", href: "/halogate-admin/chain-evidence" },
      { label: "Audit Log", href: "/halogate-admin/audit-log" },
    ],
  },
  "/halogate-admin/partners": {
    title: "Partner Management",
    whyHere:
      "View and manage all reseller partners. Track their tiers, client portfolios, commission rates, and overall partner program health.",
    whatToDo: [
      "Review active partner roster and tier distribution",
      "Check partner performance against tier thresholds",
      "Manage partner configurations and discount rates",
      "Identify top-performing and underperforming partners",
    ],
    proTips: [
      "Partners approaching tier thresholds may need support to cross over",
      "Regular QBR reviews improve partner retention and productivity",
      "Monitor partner-submitted client quality alongside volume",
    ],
    relatedPages: [
      { label: "Partner Applications", href: "/halogate-admin/partner-applications" },
      { label: "Commissions", href: "/halogate-admin/commissions" },
      { label: "Partner Analytics", href: "/halogate-admin/partner-analytics" },
    ],
  },
  "/halogate-admin/chain-evidence": {
    title: "Chain Evidence Dashboard",
    whyHere:
      "Monitor blockchain-anchored evidence records. Every piece of compliance evidence can be cryptographically anchored to Bitcoin for tamper-proof verification.",
    whatToDo: [
      "Review recent evidence anchoring transactions",
      "Verify Merkle proof integrity for specific records",
      "Check pending anchoring batches and confirmation status",
      "Generate anchoring certificates for audit evidence",
    ],
    proTips: [
      "Anchored evidence provides cryptographic proof of existence at a specific time",
      "Bitcoin confirmations take ~10 minutes per block - plan accordingly",
      "Anchoring certificates are powerful audit evidence for data integrity controls",
    ],
    relatedPages: [
      { label: "Bitcoin Anchoring", href: "/halogate-admin/bitcoin-anchoring" },
      { label: "Audit Package", href: "/halogate-admin/audit-package" },
      { label: "KMS", href: "/halogate-admin/kms" },
    ],
  },
  "/halogate-admin/billing": {
    title: "Billing Dashboard",
    whyHere:
      "Monitor platform revenue, subscription billing, and financial metrics. Track MRR, churn, and payment health across the client base.",
    whatToDo: [
      "Review current MRR and revenue trends",
      "Check for failed payments or past-due invoices",
      "Monitor subscription changes and churn rates",
      "Reconcile partner commission payouts",
    ],
    proTips: [
      "Failed payment recovery within 48 hours prevents involuntary churn",
      "Correlate billing health with customer health scores",
      "Track expansion revenue from upsells and tier upgrades",
    ],
    relatedPages: [
      { label: "Commissions", href: "/halogate-admin/commissions" },
      { label: "Organizations", href: "/halogate-admin/organizations" },
      { label: "Partner Analytics", href: "/halogate-admin/partner-analytics" },
    ],
  },
  "/halogate-admin/findings": {
    title: "Audit Findings",
    whyHere:
      "View and manage all audit findings across organizations. Track severity, remediation status, and corrective action plans for identified compliance gaps.",
    whatToDo: [
      "Review open findings by severity and status",
      "Assign findings to responsible owners",
      "Track corrective action plan progress",
      "Close remediated findings with evidence",
    ],
    proTips: [
      "Critical findings should have remediation plans within 24 hours",
      "Link findings to specific controls for gap analysis visibility",
      "Closed findings with evidence strengthen your compliance posture",
    ],
    relatedPages: [
      { label: "Pre-Flight Check", href: "/halogate-admin/pre-flight" },
      { label: "Risk Register", href: "/halogate-admin/risk-register" },
      { label: "ISO Gap Analysis", href: "/halogate-admin/iso-gap-analysis" },
    ],
  },
  "/halogate-admin/helpdesk": {
    title: "Helpdesk",
    whyHere:
      "Manage support tickets and client inquiries. Track resolution times, categorize issues, and ensure SLA compliance for support operations.",
    whatToDo: [
      "Review open ticket queue by priority",
      "Assign tickets to appropriate team members",
      "Track SLA compliance and resolution metrics",
      "Escalate stuck or critical tickets",
    ],
    proTips: [
      "First response time heavily impacts customer satisfaction",
      "Tag tickets by category to identify recurring issues",
      "Escalate tickets that breach SLA thresholds proactively",
    ],
    relatedPages: [
      { label: "Escalations", href: "/halogate-admin/escalations" },
      { label: "Customer Health", href: "/halogate-admin/customer-health" },
      { label: "Communications", href: "/halogate-admin/communications" },
    ],
  },
  "/halogate-admin/frameworks": {
    title: "Framework Management",
    whyHere:
      "Manage the compliance frameworks available on the platform. Configure framework requirements, control mappings, and assessment criteria.",
    whatToDo: [
      "Review available frameworks and their status",
      "Configure framework-specific control requirements",
      "Map controls across frameworks for cross-walking",
      "Enable or disable frameworks for specific organization tiers",
    ],
    proTips: [
      "Cross-framework mappings reduce duplicate work for multi-framework clients",
      "Update framework definitions when regulatory requirements change",
      "Test framework changes in a sandbox before publishing to production",
    ],
    relatedPages: [
      { label: "Controls Library", href: "/halogate-admin/controls-library" },
      { label: "Templates", href: "/halogate-admin/template-landscape" },
      { label: "Questionnaires", href: "/halogate-admin/questionnaires" },
    ],
  },
  "/halogate-admin/bitcoin-anchoring": {
    title: "Bitcoin Anchoring Oversight",
    whyHere:
      "Monitor and manage the Bitcoin-based evidence anchoring pipeline. Track anchoring batches, confirmation status, and the health of the anchoring infrastructure.",
    whatToDo: [
      "Review anchoring batch queue and processing status",
      "Monitor Bitcoin transaction confirmations",
      "Check anchoring wallet balance and funding status",
      "Verify Merkle tree construction integrity",
    ],
    proTips: [
      "Maintain sufficient wallet balance for uninterrupted anchoring",
      "6 confirmations is the gold standard for anchoring finality",
      "Batch anchoring is more cost-effective than individual transactions",
    ],
    relatedPages: [
      { label: "Chain Evidence", href: "/halogate-admin/chain-evidence" },
      { label: "KMS", href: "/halogate-admin/kms" },
      { label: "Custody Oversight", href: "/halogate-admin/custody-oversight" },
    ],
  },
};

function getAdminPageHelp(path: string): PageHelp | null {
  const clean = path.split("?")[0].replace(/\/$/, "") || "/halogate-admin";
  return ADMIN_PAGE_HELP[clean] || null;
}

export function AdminContextualHelpButton() {
  const [location] = useLocation();
  const help = getAdminPageHelp(location);

  if (!help) return null;

  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 relative"
              data-testid="button-admin-contextual-help"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
            </Button>
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>Page Guide</TooltipContent>
      </Tooltip>

      <SheetContent
        className="w-[360px] sm:w-[400px] overflow-y-auto"
        data-testid="sheet-admin-contextual-help"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            {help.title}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-3.5 w-3.5 text-primary" />
              <h3 className="text-sm font-semibold">Why You're Here</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{help.whyHere}</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <h3 className="text-sm font-semibold">What To Do</h3>
            </div>
            <ul className="space-y-1.5">
              {help.whatToDo.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-primary font-medium mt-0.5 shrink-0">{i + 1}.</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-3.5 w-3.5 text-emerald-500" />
              <h3 className="text-sm font-semibold">Pro Tips</h3>
            </div>
            <ul className="space-y-1.5">
              {help.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-emerald-500 shrink-0">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {help.relatedPages.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-2">Related Pages</h3>
              <div className="space-y-1">
                {help.relatedPages.map((page) => (
                  <Link key={page.href} href={page.href}>
                    <button
                      className={cn(
                        "w-full flex items-center justify-between p-2 rounded-md text-sm",
                        "hover:bg-muted/50 transition-colors text-left",
                      )}
                      data-testid={`link-admin-help-related-${page.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <span>{page.label}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t">
            <Badge variant="outline" className="text-[10px]">
              Context-aware help adapts to each page you visit
            </Badge>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export { AdminContextualHelpButton as AdminContextualHelp };
