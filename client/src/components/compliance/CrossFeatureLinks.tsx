import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  Shield,
  Target,
  AlertTriangle,
  FileSearch,
  BarChart3,
  Layers,
  ArrowRight,
  CheckCircle2,
  Clock,
  Scale,
  Bell,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface CrossFeatureLink {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  countKey?: string;
  countLabel?: string;
  variant?: "default" | "warning" | "success" | "info";
}

interface CrossFeatureLinksProps {
  links: CrossFeatureLink[];
  title?: string;
}

const variantStyles = {
  default: "bg-muted/30 border-border/50",
  warning: "bg-amber-500/5 border-amber-500/20",
  success: "bg-green-500/5 border-green-500/20",
  info: "bg-primary/5 border-primary/20",
};

const iconVariantStyles = {
  default: "bg-muted text-muted-foreground",
  warning: "bg-amber-500/10 text-amber-500",
  success: "bg-green-500/10 text-green-500",
  info: "bg-primary/10 text-primary",
};

export function CrossFeatureLinks({ links, title = "Related Workflows" }: CrossFeatureLinksProps) {
  const { data: counts } = useQuery<Record<string, number>>({
    queryKey: ["/api/insights/cross-feature-counts"],
    staleTime: 60000,
  });

  if (links.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t" data-testid="cross-feature-links">
      <div className="flex items-center gap-2 mb-4">
        <Layers className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </h3>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {links.map((link) => {
          const count = link.countKey && counts ? counts[link.countKey] : undefined;
          const variant = link.variant || "default";

          return (
            <Link key={link.href} href={link.href}>
              <Card
                className={`cursor-pointer transition-all duration-200 hover-elevate ${variantStyles[variant]}`}
                data-testid={`link-feature-${link.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconVariantStyles[variant]}`}
                    >
                      <link.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium truncate">{link.title}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {link.description}
                      </p>
                      {count !== undefined && count > 0 && (
                        <Badge
                          variant="secondary"
                          className="mt-2 text-xs"
                          data-testid={`badge-count-${link.countKey}`}
                        >
                          {count} {link.countLabel || "items"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export const FEATURE_LINKS = {
  riskAssessment: {
    title: "Risk Assessment",
    description: "View risk register and heat map for identified compliance risks",
    href: "/assessment-hub?tab=risk",
    icon: Target,
    countKey: "openRisks",
    countLabel: "open risks",
  } as CrossFeatureLink,

  controlsLibrary: {
    title: "Controls Library",
    description: "Browse and manage compliance controls across all frameworks",
    href: "/controls-library",
    icon: Shield,
    countKey: "totalControls",
    countLabel: "controls",
  } as CrossFeatureLink,

  incidentResponse: {
    title: "Incident Response",
    description: "Track security incidents and breach notifications",
    href: "/incident-hub",
    icon: AlertTriangle,
    countKey: "openIncidents",
    countLabel: "open incidents",
    variant: "warning" as const,
  } as CrossFeatureLink,

  dsarManagement: {
    title: "DSAR Management",
    description: "Manage data subject access requests and SLA tracking",
    href: "/sovereign/rights",
    icon: FileSearch,
    countKey: "activeDsars",
    countLabel: "active requests",
  } as CrossFeatureLink,

  maturityAssessment: {
    title: "Maturity Assessment",
    description: "Evaluate organizational privacy maturity across domains",
    href: "/maturity-assessment",
    icon: BarChart3,
    countKey: "maturityScore",
    countLabel: "overall score",
  } as CrossFeatureLink,

  gapAssessment: {
    title: "Gap Assessment",
    description: "Run compliance gap analysis wizard for your organization",
    href: "/compliance-gap-assessment",
    icon: Scale,
    countKey: "policyGaps",
    countLabel: "gaps identified",
    variant: "info" as const,
  } as CrossFeatureLink,

  aiCopilot: {
    title: "Griot",
    description: "Griot AI: deep regulatory analysis with citations",
    href: "/compliance-copilot",
    icon: CheckCircle2,
    variant: "info" as const,
  } as CrossFeatureLink,

  policyWorkspace: {
    title: "Policy Workspace",
    description: "Manage compliance policies with versioning and approvals",
    href: "/policy-workspace",
    icon: Shield,
    countKey: "draftPolicies",
    countLabel: "draft policies",
  } as CrossFeatureLink,

  vendorManagement: {
    title: "Vendor Management",
    description: "Third-party risk management and vendor assessments",
    href: "/tprm/vendors",
    icon: Scale,
    countKey: "vendorsNeedingReview",
    countLabel: "need review",
  } as CrossFeatureLink,

  complianceCalendar: {
    title: "Compliance Calendar",
    description: "Track regulatory deadlines and compliance events",
    href: "/compliance-calendar",
    icon: Clock,
  } as CrossFeatureLink,
};
