import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { featureRegistry, domainMeta, type Feature } from "@/lib/featureRegistry";
import { getWorkflowPathsForFeature } from "@/lib/workflowConnections";
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import {
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Route,
  Sparkles,
  BookOpen,
  Target,
  ChevronRight,
} from "lucide-react";

interface PageHelpContent {
  pageId: string;
  title: string;
  whyHere: string;
  whatToDo: string[];
  tips: string[];
  relatedFeatureIds: string[];
}

const PAGE_HELP: Record<string, PageHelpContent> = {
  "/dsar": {
    pageId: "dsar",
    title: "DSAR Management",
    whyHere:
      "Manage data subject access requests (DSARs) to comply with GDPR, CCPA, and other privacy regulations that give individuals rights over their personal data.",
    whatToDo: [
      "Review and respond to pending DSARs within regulatory deadlines",
      "Track request status and response timelines",
      "Generate DSAR response packages with relevant data",
      "Set up automated DSAR processing workflows",
    ],
    tips: [
      "GDPR requires a 30-day response deadline — set up alerts",
      "Use the privacy portal to let individuals submit requests directly",
      "Connect your data inventory to auto-locate relevant data for each request",
    ],
    relatedFeatureIds: ["data_landscape", "privacy_portal", "consent", "incident_hub"],
  },
  "/enterprise-controls": {
    pageId: "controls",
    title: "Controls & Risk Hub",
    whyHere:
      "Your central controls library maps security and compliance controls to frameworks like ISO 27001, SOC 2, and HIPAA. This is where you assess, implement, and track control effectiveness.",
    whatToDo: [
      "Review control implementation status across frameworks",
      "Identify and prioritize control gaps",
      "Assign control owners and track remediation",
      "Run effectiveness testing to validate controls",
    ],
    tips: [
      "Start with a gap analysis to understand your full scope of work",
      "Link controls to evidence in the Evidence Hub for audit readiness",
      "Use the remediation dashboard to track corrective actions",
    ],
    relatedFeatureIds: ["evidence_hub", "remediation_capa", "soa", "audit_hub"],
  },
  "/evidence-library": {
    pageId: "evidence",
    title: "Evidence Hub",
    whyHere:
      "Collect, organize, and attest evidence for compliance controls. Each evidence item can be cryptographically hashed for tamper-proof audit trails.",
    whatToDo: [
      "Upload or collect evidence for assigned controls",
      "Set up automated evidence collection schedules",
      "Review evidence completeness by framework",
      "Generate evidence packages for auditors",
    ],
    tips: [
      "Evidence collection can be partially automated — set schedules for recurring items",
      "Use blockchain attestation for critical evidence to create immutable audit trails",
      "Map evidence to specific ISO clauses using the Clause Mapping feature",
    ],
    relatedFeatureIds: ["controls_risk", "iso_clause_mapping", "audit_hub", "internal_audit"],
  },
  "/audit-readiness": {
    pageId: "audit",
    title: "Audit Hub",
    whyHere:
      "Prepare for certification audits (ISO 27001, SOC 2, HIPAA). Track audit readiness, manage findings, run pre-flight checks, and export audit packages.",
    whatToDo: [
      "Run pre-flight readiness scan to identify blockers",
      "Review and address open audit findings",
      "Prepare Stage 1 and Stage 2 documentation",
      "Export audit package for external auditors",
    ],
    tips: [
      "Complete internal audit before requesting external certification audit",
      "Management review should be finalized before Stage 2",
      "Use the auditor portal to share evidence securely with your audit firm",
    ],
    relatedFeatureIds: ["internal_audit", "management_review", "evidence_hub", "certification_hub"],
  },
  "/mica-dora": {
    pageId: "mica_dora",
    title: "MiCA & DORA Hub",
    whyHere:
      "Understand and manage your obligations under the EU Markets in Crypto-Assets Regulation (MiCA) and Digital Operational Resilience Act (DORA).",
    whatToDo: [
      "Assess which MiCA classification applies to your organization",
      "Review DORA operational resilience requirements",
      "Track MiCA authorization timeline and deadlines",
      "Set up incident reporting under Article 19 DORA",
    ],
    tips: [
      "MiCA classification determines your specific obligations — start here",
      "DORA requires ICT risk management framework documentation",
      "CASP authorization application should be started early — the process takes months",
    ],
    relatedFeatureIds: [
      "casp_licensing",
      "mica_white_papers",
      "market_surveillance",
      "incident_hub",
    ],
  },
  "/stablecoin-reserves": {
    pageId: "stablecoin_reserves",
    title: "Stablecoin Reserves",
    whyHere:
      "Monitor and attest stablecoin reserve backing. GENIUS Act requires 1:1 reserve backing with permitted assets held by qualified custodians.",
    whatToDo: [
      "Check current reserve-to-liability ratio",
      "Review asset composition against permitted categories",
      "Track custodian arrangements and attestation schedules",
      "Generate reserve attestation reports for regulators",
    ],
    tips: [
      "GENIUS Act requires reserves in US Treasuries ≤93 days, insured deposits, or central bank reserves",
      "Attestations must be performed by registered public accounting firms",
      "Set up daily reconciliation to catch reserve shortfalls early",
    ],
    relatedFeatureIds: ["casp_licensing", "bsa_aml", "controls_risk", "evidence_hub"],
  },
  "/smart-contract-audit": {
    pageId: "smart_contracts",
    title: "Smart Contract Audit",
    whyHere:
      "Manage the security audit lifecycle for your smart contracts. Track audit firms, findings, remediation, and re-audit cycles.",
    whatToDo: [
      "Submit contracts for audit by registered firms",
      "Review and prioritize audit findings",
      "Track remediation of critical and high-severity issues",
      "Schedule re-audits after major code changes",
    ],
    tips: [
      "Complete audits before any mainnet deployment",
      "Critical findings should be remediated and re-verified before launch",
      "Store audit reports in the Evidence Hub for compliance documentation",
    ],
    relatedFeatureIds: [
      "protocol_playbooks",
      "defi_risk_playbooks",
      "evidence_hub",
      "vulnerability_management",
    ],
  },
  "/casp-licensing": {
    pageId: "casp_licensing",
    title: "CASP Licensing",
    whyHere:
      "Manage your Crypto Asset Service Provider licensing application. Track application progress, required documentation, and regulatory milestones.",
    whatToDo: [
      "Complete the licensing application checklist",
      "Upload required governance and capital documentation",
      "Track application status with the relevant authority",
      "Prepare for any regulatory inquiries or requests for information",
    ],
    tips: [
      "CASP licensing requires documented governance arrangements, capital requirements, and operational policies",
      "Engage with the regulatory authority early for pre-application guidance",
      "MiCA white papers are required documentation for certain token types",
    ],
    relatedFeatureIds: ["mica_dora", "mica_white_papers", "bsa_aml", "controls_risk"],
  },
  "/policy-workspace": {
    pageId: "policies",
    title: "Policy Workspace",
    whyHere:
      "Create, manage, and version your compliance policies. Policies form the foundation of your compliance program and are required evidence for audits.",
    whatToDo: [
      "Draft and publish required policies for your frameworks",
      "Review and update existing policies on schedule",
      "Track policy acknowledgments and training completion",
      "Version control policies with BYOK signing",
    ],
    tips: [
      "Policies should align with your data inventory and control framework",
      "Set up annual review cycles for all published policies",
      "Train staff on new policies using the Training Portal",
    ],
    relatedFeatureIds: ["training_competence", "consent", "evidence_hub", "controls_risk"],
  },
  "/data-inventory": {
    pageId: "data_landscape",
    title: "Data Landscape",
    whyHere:
      "Map your organization's data processing activities, data flows, and data categories. This is the foundation for your privacy program.",
    whatToDo: [
      "Catalog all personal data processing activities",
      "Map data flows between systems and third parties",
      "Classify data by sensitivity and regulatory category",
      "Identify legal bases for each processing activity",
    ],
    tips: [
      "Data mapping is the foundation — complete this before drafting policies",
      "Cross-reference with your vendor inventory for third-party data flows",
      "Use data discovery to auto-scan systems for personal data",
    ],
    relatedFeatureIds: ["policies", "consent", "dsars", "third_party_risk"],
  },
  "/consent-hub": {
    pageId: "consent",
    title: "Consent Hub",
    whyHere:
      "Manage consent collection, preferences, and cookie consent across your digital properties. Required for GDPR, CCPA, and ePrivacy compliance.",
    whatToDo: [
      "Configure consent collection mechanisms",
      "Review consent rates and opt-in/opt-out trends",
      "Manage cookie consent banners and preference centers",
      "Audit consent records for regulatory compliance",
    ],
    tips: [
      "Consent mechanisms should align with your published privacy policies",
      "Keep records of consent as evidence for regulatory inquiries",
      "Set up the Privacy Portal for self-service consent management",
    ],
    relatedFeatureIds: ["policies", "privacy_portal", "dsars", "data_landscape"],
  },
  "/incident-hub": {
    pageId: "incident_hub",
    title: "Incident Hub",
    whyHere:
      "Detect, respond to, and manage security and privacy incidents. Includes breach notification workflows for GDPR, HIPAA, and other frameworks.",
    whatToDo: [
      "Log and triage new incidents",
      "Assess breach severity and notification obligations",
      "Track containment and remediation actions",
      "Generate breach notification reports",
    ],
    tips: [
      "GDPR requires breach notification within 72 hours — set up automated alerts",
      "Document all incident response actions as evidence",
      "Conduct post-incident reviews and update the improvement register",
    ],
    relatedFeatureIds: [
      "controls_risk",
      "remediation_capa",
      "evidence_hub",
      "continual_improvement",
    ],
  },
  "/bsa-aml": {
    pageId: "bsa_aml",
    title: "BSA/AML Compliance",
    whyHere:
      "Manage Bank Secrecy Act and anti-money laundering compliance for digital asset operations. Includes KYC/CDD, SAR filing, and sanctions screening.",
    whatToDo: [
      "Review KYC/CDD procedures and thresholds",
      "Monitor suspicious activity and file SARs",
      "Run sanctions screening against OFAC lists",
      "Track FinCEN reporting deadlines",
    ],
    tips: [
      "BSA/AML compliance is required for all GENIUS Act stablecoin issuers",
      "SAR filing has strict timelines — automate detection where possible",
      "Sanctions screening must cover OFAC SDN, consolidated, and sectoral lists",
    ],
    relatedFeatureIds: [
      "stablecoin_reserves",
      "casp_licensing",
      "vasp_travel_rule",
      "training_competence",
    ],
  },
  "/travel-rule": {
    pageId: "vasp_travel_rule",
    title: "VASP & Travel Rule",
    whyHere:
      "Implement FATF Travel Rule messaging for cross-border crypto transfers. Manage VASP counterparty information exchange.",
    whatToDo: [
      "Configure travel rule messaging protocols",
      "Manage VASP counterparty registry",
      "Monitor compliance with transfer thresholds",
      "Review cross-border transfer reports",
    ],
    tips: [
      "Travel rule applies to transfers above jurisdictional thresholds",
      "Ensure counterparty VASP verification before processing transfers",
      "Integrate with TRISA or other travel rule protocols for automated messaging",
    ],
    relatedFeatureIds: [
      "bsa_aml",
      "casp_licensing",
      "market_surveillance",
      "regulatory_intelligence",
    ],
  },
  "/vendor-management": {
    pageId: "third_party_risk",
    title: "Third-Party Risk Operations",
    whyHere:
      "Manage vendor inventory, due diligence assessments, custody arrangements, and ongoing monitoring of third-party processors.",
    whatToDo: [
      "Maintain vendor inventory with risk classifications",
      "Conduct due diligence assessments for new vendors",
      "Review and renew vendor agreements",
      "Monitor vendor risk indicators continuously",
    ],
    tips: [
      "High-risk vendors (data processors) need enhanced due diligence",
      "Document vendor assessments as evidence for audits",
      "Set up annual vendor review cycles with automated reminders",
    ],
    relatedFeatureIds: ["data_landscape", "controls_risk", "evidence_hub", "policies"],
  },
  "/training": {
    pageId: "training_competence",
    title: "Training & Competence",
    whyHere:
      "Manage compliance training programs, track completion, and assess competence across your organization.",
    whatToDo: [
      "Assign training courses to team members",
      "Track completion rates and deadlines",
      "Assess competence through quizzes and assessments",
      "Generate training completion reports for auditors",
    ],
    tips: [
      "ISO 27001 and HIPAA both require documented training programs",
      "Record training completion as evidence in the Evidence Hub",
      "Schedule annual refresher training for all staff",
    ],
    relatedFeatureIds: ["policies", "evidence_hub", "controls_risk", "compliance_analytics"],
  },
  "/ai-assistant": {
    pageId: "ai_copilot",
    title: "Halo",
    whyHere:
      "Your AI compliance guide. Ask questions about regulations, get implementation guidance, or analyze your compliance posture.",
    whatToDo: [
      "Ask compliance questions in natural language",
      "Get implementation guidance for specific controls",
      "Analyze documents for regulatory compliance",
      "Generate policy drafts and assessment reports",
    ],
    tips: [
      "Be specific in your questions for better responses",
      "The AI can analyze your current control status and suggest priorities",
      "Use Halo to draft initial policy documents for review",
    ],
    relatedFeatureIds: ["controls_risk", "policies", "regulatory_intelligence", "evidence_hub"],
  },
  "/regulatory-intelligence": {
    pageId: "regulatory_intelligence",
    title: "Regulatory Intelligence",
    whyHere:
      "Monitor regulatory changes, predictions, and their impact on your compliance program. Stay ahead of new requirements.",
    whatToDo: [
      "Review recent regulatory updates for your frameworks",
      "Assess impact of regulatory changes on your controls",
      "Track rulemaking timelines and comment periods",
      "Set up alerts for relevant regulatory developments",
    ],
    tips: [
      "Focus on regulations that affect your specific archetype and jurisdiction",
      "Connect regulatory changes to your control framework for impact analysis",
      "Use predictive insights to prepare for upcoming requirements",
    ],
    relatedFeatureIds: ["controls_risk", "policies", "compliance_analytics", "regulatory_ops"],
  },
};

function getCurrentFeature(pathname: string): Feature | undefined {
  const basePath = pathname.split("?")[0];
  return (
    featureRegistry.find((f) => {
      const featurePath = f.url.split("?")[0];
      return basePath === featurePath || basePath.startsWith(featurePath + "/");
    }) || featureRegistry.find((f) => f.url === pathname)
  );
}

export function ContextualHelpButton() {
  const [location] = useLocation();
  const basePath = location.split("?")[0];
  const helpContent = PAGE_HELP[basePath];
  const currentFeature = getCurrentFeature(location);
  const { archetype } = useCustomerArchetype();

  if (!helpContent && !currentFeature) return null;

  const workflowPaths = currentFeature ? getWorkflowPathsForFeature(currentFeature.id) : [];

  const relatedFeatures = (helpContent?.relatedFeatureIds || [])
    .map((id) => featureRegistry.find((f) => f.id === id))
    .filter(Boolean) as Feature[];

  const archetypeTip = archetype?.helpTips?.find(
    (tip) => currentFeature && archetype.primaryFeatureIds.includes(currentFeature.id),
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          data-testid="button-contextual-help"
        >
          <HelpCircle className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[380px] sm:w-[420px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            {helpContent?.title || currentFeature?.title || "Help"}
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-100px)] pr-4">
          <div className="space-y-5 py-4">
            {helpContent?.whyHere && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Why am I here?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {helpContent.whyHere}
                </p>
              </div>
            )}

            {helpContent?.whatToDo && helpContent.whatToDo.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  What to do here
                </h4>
                <ul className="space-y-1.5">
                  {helpContent.whatToDo.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ChevronRight className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {helpContent?.tips && helpContent.tips.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  Pro tips
                </h4>
                <ul className="space-y-1.5">
                  {helpContent.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-purple-500 mt-0.5 shrink-0">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {archetypeTip && (
              <div
                className={cn("p-3 rounded-lg border", archetype?.borderColor, archetype?.bgColor)}
              >
                <p className="text-xs font-medium flex items-center gap-1.5 mb-1">
                  <Sparkles className={cn("h-3.5 w-3.5", archetype?.color)} />
                  Tip for {archetype?.title}
                </p>
                <p className="text-xs text-muted-foreground">{archetypeTip}</p>
              </div>
            )}

            {workflowPaths.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                  <Route className="h-4 w-4 text-emerald-500" />
                  Part of these journeys
                </h4>
                <div className="space-y-2">
                  {workflowPaths.slice(0, 3).map((path) => {
                    const domain = domainMeta[path.domain];
                    return (
                      <div
                        key={path.id}
                        className="flex items-center gap-2 p-2 rounded-lg border text-sm"
                      >
                        <Badge variant="outline" className="text-[10px]">
                          {path.steps.length} steps
                        </Badge>
                        <span className="font-medium text-xs">{path.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {relatedFeatures.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                  <BookOpen className="h-4 w-4 text-cyan-500" />
                  Related features
                </h4>
                <div className="space-y-1">
                  {relatedFeatures.map((feature) => {
                    const FeatureIcon = feature.icon;
                    return (
                      <Link
                        key={feature.id}
                        href={feature.url}
                        className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-accent transition-colors group"
                      >
                        <FeatureIcon className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium">{feature.shortTitle}</span>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {feature.description}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {currentFeature && (
              <div className="pt-2 border-t">
                <p className="text-[11px] text-muted-foreground">
                  Domain: {domainMeta[currentFeature.domain]?.title} • Feature: {currentFeature.id}
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

export function InlineHelpTooltip({
  featureId,
  children,
}: {
  featureId: string;
  children: React.ReactNode;
}) {
  const feature = featureRegistry.find((f) => f.id === featureId);
  if (!feature) return <>{children}</>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" className="max-w-64">
        <p className="text-xs font-medium">{feature.title}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{feature.description}</p>
        <p className="text-[10px] text-muted-foreground/70 mt-1">
          {domainMeta[feature.domain]?.title}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
