import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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

const PARTNER_PAGE_HELP: Record<string, PageHelp> = {
  "/partners/portal": {
    title: "Partner Dashboard",
    whyHere: "This is your command center for managing your Halogate partnership. See pipeline metrics, client status, commission earnings, and tier progress at a glance.",
    whatToDo: [
      "Review your active clients and their compliance status",
      "Check pending commissions and earnings",
      "Track your tier progress and unlock new benefits",
      "Use quick actions to jump to your most common workflows",
    ],
    proTips: [
      "Personalize your dashboard by selecting your partner type",
      "Keep an eye on the client health scores - proactive outreach prevents churn",
      "Tier advancement unlocks higher bounty and residual rates",
    ],
    relatedPages: [
      { label: "My Clients", href: "/partners/clients" },
      { label: "Tier Progress", href: "/partners/tier" },
      { label: "Commissions", href: "/partners/commissions" },
    ],
  },
  "/partners/clients": {
    title: "Client Portfolio",
    whyHere: "View and manage all your submitted and active clients. Track their onboarding status, compliance progress, and subscription health.",
    whatToDo: [
      "Review the status of each client submission",
      "Monitor which clients are active vs. in provisioning",
      "Identify clients needing attention or follow-up",
    ],
    proTips: [
      "Active clients generate residual commissions - focus on getting submissions approved",
      "Use the client health dashboard for deeper compliance insights",
    ],
    relatedPages: [
      { label: "Submit Client", href: "/partners/submit-client" },
      { label: "Client Health", href: "/partners/client-health" },
      { label: "Onboarding", href: "/partners/onboarding" },
    ],
  },
  "/partners/onboarding": {
    title: "Onboarding Checklist",
    whyHere: "Step-by-step guide for onboarding new clients onto Halogate. Ensures no critical steps are missed during client setup.",
    whatToDo: [
      "Follow the checklist for each new client",
      "Complete all required configuration steps",
      "Verify client access and initial data setup",
    ],
    proTips: [
      "Complete onboarding within 14 days to qualify for accelerator bonuses",
      "Use governance builder alongside onboarding for the best client experience",
    ],
    relatedPages: [
      { label: "Governance Builder", href: "/partners/governance-builder" },
      { label: "My Clients", href: "/partners/clients" },
      { label: "Client Health", href: "/partners/client-health" },
    ],
  },
  "/partners/governance-builder": {
    title: "Governance Builder",
    whyHere: "Build compliance governance frameworks for your clients. Configure controls, policies, and evidence requirements based on their regulatory obligations.",
    whatToDo: [
      "Select the frameworks relevant to your client",
      "Configure governance controls and policies",
      "Map evidence requirements to controls",
      "Generate the governance foundation for your client's compliance program",
    ],
    proTips: [
      "Start with the most critical framework first, then layer additional ones",
      "Use pre-built templates to accelerate governance setup",
    ],
    relatedPages: [
      { label: "Client Health", href: "/partners/client-health" },
      { label: "HIPAA Readiness", href: "/partners/hipaa-readiness" },
      { label: "Evidence Anchoring", href: "/partners/evidence-anchoring" },
    ],
  },
  "/partners/client-health": {
    title: "Client Health Dashboard",
    whyHere: "Monitor the compliance health of your entire client portfolio. Identify at-risk clients before problems escalate.",
    whatToDo: [
      "Review compliance scores across all clients",
      "Identify clients with declining health scores",
      "Plan proactive interventions for at-risk clients",
    ],
    proTips: [
      "Clients below 60% health are at high churn risk - reach out immediately",
      "Healthy clients are your best referral sources",
    ],
    relatedPages: [
      { label: "My Clients", href: "/partners/clients" },
      { label: "Governance Builder", href: "/partners/governance-builder" },
      { label: "Escalate Issue", href: "/partners/escalations" },
    ],
  },
  "/partners/deals": {
    title: "Deal Registration",
    whyHere: "Register and protect your sales opportunities. Deal registration gives you pricing protection and ensures you get proper commission credit.",
    whatToDo: [
      "Register new deals before competitors engage",
      "Track deal status through the pipeline",
      "Update deal information as opportunities progress",
    ],
    proTips: [
      "Register deals early - first-to-register gets pricing protection",
      "Higher tiers get longer deal protection windows (up to 180 days at Platinum)",
    ],
    relatedPages: [
      { label: "Submit Client", href: "/partners/submit-client" },
      { label: "Sales Battlecard", href: "/partners/battlecard" },
      { label: "Demo Sandbox", href: "/partners/demo-sandbox" },
    ],
  },
  "/partners/demo-sandbox": {
    title: "Demo Sandbox",
    whyHere: "Spin up isolated demo environments to showcase Halogate to prospects. Each sandbox has sample data and configurable scenarios.",
    whatToDo: [
      "Create a sandbox for your upcoming demo",
      "Configure the demo scenario for your prospect's industry",
      "Practice the demo flow before client meetings",
    ],
    proTips: [
      "Tailor demos to the prospect's specific compliance challenges",
      "Use the battlecard alongside demos for maximum impact",
    ],
    relatedPages: [
      { label: "Demo Access", href: "/partners/demo-access" },
      { label: "Sales Battlecard", href: "/partners/battlecard" },
      { label: "Register a Deal", href: "/partners/deals" },
    ],
  },
  "/partners/training": {
    title: "Training & Certification",
    whyHere: "Complete training modules to build your compliance and platform expertise. Certifications are required for tier advancement.",
    whatToDo: [
      "Complete required training for your current tier",
      "Work toward advanced certifications for tier advancement",
      "Review updated training materials as new features launch",
    ],
    proTips: [
      "Gold tier requires 2 certifications and minimum 85% training score",
      "Advanced tracks count toward Platinum requirements",
    ],
    relatedPages: [
      { label: "Certification", href: "/partners/certification" },
      { label: "Tier Progress", href: "/partners/tier" },
      { label: "Documentation", href: "/partners/docs" },
    ],
  },
  "/partners/profitability": {
    title: "Path to Profitability",
    whyHere: "Model your revenue potential and track progress toward profitability milestones. See how tier advancement impacts your economics.",
    whatToDo: [
      "Review your current revenue run rate",
      "Model scenarios for adding more clients",
      "Understand how tier upgrades improve your margins",
    ],
    proTips: [
      "Platinum partners earn 30% bounty and 5% residual - it compounds fast",
      "Use MDF funds to accelerate growth at Gold tier and above",
    ],
    relatedPages: [
      { label: "Commissions", href: "/partners/commissions" },
      { label: "Tier Progress", href: "/partners/tier" },
      { label: "MDF Requests", href: "/partners/mdf" },
    ],
  },
  "/partners/commissions": {
    title: "Commissions",
    whyHere: "Track your earned commissions - both bounty payments for new clients and residual revenue from active subscriptions.",
    whatToDo: [
      "Review pending and paid commissions",
      "Verify commission calculations are correct",
      "Submit any disputes within 30 days",
    ],
    proTips: [
      "Residual commissions are paid quarterly for as long as the client remains active",
      "Accelerated bounties are available during promotional periods",
    ],
    relatedPages: [
      { label: "Path to Profitability", href: "/partners/profitability" },
      { label: "Tier Progress", href: "/partners/tier" },
      { label: "My Clients", href: "/partners/clients" },
    ],
  },
  "/partners/tier": {
    title: "Tier Progress",
    whyHere: "Track your progress toward the next partner tier. Each tier unlocks higher commission rates, more benefits, and greater support.",
    whatToDo: [
      "Review your ARR and client count against tier thresholds",
      "Check training and certification requirements",
      "Plan your path to the next tier",
    ],
    proTips: [
      "Tier evaluation happens quarterly - plan your push before quarter end",
      "Certifications are often the blocker, not revenue - start early",
    ],
    relatedPages: [
      { label: "Training", href: "/partners/training" },
      { label: "Profitability", href: "/partners/profitability" },
      { label: "Commissions", href: "/partners/commissions" },
    ],
  },
  "/partners/evidence-anchoring": {
    title: "Evidence Anchoring",
    whyHere: "View and verify blockchain-anchored evidence for your clients. Bitcoin anchoring provides tamper-proof timestamps for audit evidence.",
    whatToDo: [
      "Review anchored evidence across your client portfolio",
      "Verify anchor status for upcoming audits",
      "Download verification certificates for clients",
    ],
    proTips: [
      "Anchored evidence significantly reduces audit preparation time",
      "Use anchoring reports in your QBR presentations to demonstrate value",
    ],
    relatedPages: [
      { label: "Auditor Access", href: "/partners/auditor-access" },
      { label: "Client Health", href: "/partners/client-health" },
      { label: "Governance Builder", href: "/partners/governance-builder" },
    ],
  },
  "/partners/legal": {
    title: "Agreements & Documents",
    whyHere: "Access and manage your partner agreements, NDAs, service level agreements, and other legal documents.",
    whatToDo: [
      "Review your current partner agreement terms",
      "Sign pending documents",
      "Download executed agreements for your records",
    ],
    proTips: [
      "Keep your agreements current to maintain active partner status",
      "Review updated terms when you advance to a new tier",
    ],
    relatedPages: [
      { label: "Partner Dashboard", href: "/partners/portal" },
      { label: "Tier Progress", href: "/partners/tier" },
    ],
  },
  "/partners/battlecard": {
    title: "Sales Battlecard",
    whyHere: "Competitive positioning, objection handling, and value propositions for selling Halogate. Your essential sales preparation tool.",
    whatToDo: [
      "Review competitive positioning before prospect meetings",
      "Practice objection handling responses",
      "Customize value propositions for your target verticals",
    ],
    proTips: [
      "Focus on the Web3/blockchain compliance differentiation - no competitor matches it",
      "The Africa market coverage story is uniquely powerful",
    ],
    relatedPages: [
      { label: "Demo Sandbox", href: "/partners/demo-sandbox" },
      { label: "Marketing Resources", href: "/partners/resources" },
      { label: "Register a Deal", href: "/partners/deals" },
    ],
  },
  "/partners/hipaa-readiness": {
    title: "HIPAA Readiness",
    whyHere: "Assess and track your clients' HIPAA compliance readiness. Essential for healthcare-focused clients.",
    whatToDo: [
      "Run readiness assessments for healthcare clients",
      "Review gap analysis results",
      "Create remediation plans for identified gaps",
    ],
    proTips: [
      "HIPAA readiness assessments are a strong upsell for healthcare clients",
      "Combine with governance builder for comprehensive compliance programs",
    ],
    relatedPages: [
      { label: "Governance Builder", href: "/partners/governance-builder" },
      { label: "Client Health", href: "/partners/client-health" },
      { label: "Evidence Anchoring", href: "/partners/evidence-anchoring" },
    ],
  },
  "/partners/auditor-access": {
    title: "Auditor Access",
    whyHere: "Manage auditor permissions and workspaces for your clients. Control what auditors can see and access during compliance audits.",
    whatToDo: [
      "Set up auditor access for upcoming audit engagements",
      "Review and manage existing auditor permissions",
      "Monitor audit activity logs",
    ],
    proTips: [
      "Set up auditor access at least a week before the audit begins",
      "Use read-only access by default and escalate only when needed",
    ],
    relatedPages: [
      { label: "Evidence Anchoring", href: "/partners/evidence-anchoring" },
      { label: "Client Health", href: "/partners/client-health" },
      { label: "Governance Builder", href: "/partners/governance-builder" },
    ],
  },
};

export function PartnerContextualHelpButton() {
  const [location] = useLocation();
  const basePath = location.split("?")[0];
  const help = PARTNER_PAGE_HELP[basePath];

  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              data-testid="button-partner-contextual-help"
            >
              <HelpCircle className="h-4 w-4" />
            </Button>
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>Page Help</TooltipContent>
      </Tooltip>

      <SheetContent className="w-[380px] sm:w-[420px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle data-testid="title-partner-help-panel">
            {help?.title || "Partner Portal Help"}
          </SheetTitle>
        </SheetHeader>

        {help ? (
          <div className="space-y-5 mt-4">
            <section>
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">Why am I here?</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-partner-help-why">
                {help.whyHere}
              </p>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4 text-blue-500" />
                <h4 className="text-sm font-semibold">What to do here</h4>
              </div>
              <ul className="space-y-1.5" data-testid="list-partner-help-actions">
                {help.whatToDo.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary mt-1 text-xs">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h4 className="text-sm font-semibold">Pro tips</h4>
              </div>
              <ul className="space-y-1.5" data-testid="list-partner-help-tips">
                {help.proTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Lightbulb className="h-3 w-3 text-amber-500 mt-1 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            {help.relatedPages.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-2">
                  <ArrowRight className="h-4 w-4 text-green-500" />
                  <h4 className="text-sm font-semibold">Related pages</h4>
                </div>
                <div className="space-y-1" data-testid="list-partner-help-related">
                  {help.relatedPages.map((page) => (
                    <Link key={page.href} href={page.href}>
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-accent/50 transition-colors cursor-pointer">
                        <span className="text-sm">{page.label}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="mt-4 text-center py-8">
            <HelpCircle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Contextual help is not yet available for this page.
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Visit the Partner Dashboard for guidance on getting started.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
