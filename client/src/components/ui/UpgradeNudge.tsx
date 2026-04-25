import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Crown,
  Check,
  ArrowRight,
  Trophy,
  FileText,
  Users,
  Bot,
  Download,
  Shield,
  Zap,
  AlertTriangle,
  Calendar,
  Building2,
  BarChart3,
} from "lucide-react";
import { Link } from "wouter";

// ─── Cooldown logic ───────────────────────────────────────────────────────────
// Rules:
//   1. Never show the same nudge type more than once per 14 days
//   2. Never show more than one nudge per browser session
//   3. Permanent dismiss persists indefinitely in localStorage

const SESSION_KEY = "hg_nudge_shown_this_session";
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

function getNudgeStorageKey(type: string) {
  return `hg_nudge_dismissed_${type}`;
}

export function useNudgeCooldown(type: string): {
  canShow: boolean;
  recordDismiss: (permanent?: boolean) => void;
} {
  const [canShow, setCanShow] = useState(false);

  useEffect(() => {
    // Block if another nudge was already shown this session
    if (sessionStorage.getItem(SESSION_KEY)) {
      setCanShow(false);
      return;
    }
    const stored = localStorage.getItem(getNudgeStorageKey(type));
    if (!stored) {
      setCanShow(true);
      return;
    }
    const { permanent, dismissedAt } = JSON.parse(stored);
    if (permanent) {
      setCanShow(false);
      return;
    }
    const elapsed = Date.now() - dismissedAt;
    setCanShow(elapsed > COOLDOWN_MS);
  }, [type]);

  const recordDismiss = (permanent = false) => {
    localStorage.setItem(
      getNudgeStorageKey(type),
      JSON.stringify({ permanent, dismissedAt: Date.now() }),
    );
    sessionStorage.setItem(SESSION_KEY, "1");
    setCanShow(false);
  };

  return { canShow, recordDismiss };
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type NudgeType =
  | "milestone_celebration"
  | "complexity_high"
  | "export_limit"
  | "ai_limit"
  | "team_limit"
  | "feature_preview"
  | "dsar_limit"
  | "framework_limit"
  | "vendor_limit"
  | "audit_approaching"
  | "evidence_manual";

export interface NudgeConfig {
  type: NudgeType;
  title: string;
  celebrationText?: string;
  description: string;
  benefits: string[];
  suggestedTier: "professional" | "business" | "enterprise";
  dismissable?: boolean;
  permanentDismiss?: boolean;
}

interface UpgradeNudgeProps {
  config: NudgeConfig;
  onDismiss?: () => void;
  onPermanentDismiss?: () => void;
  className?: string;
}

const tierColors = {
  professional: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  business: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  enterprise: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
};

const tierPrices = {
  professional: "$54,000/yr",
  business: "$108,000/yr",
  enterprise: "$216,000+/yr",
};

const tierIcons = {
  professional: Zap,
  business: Shield,
  enterprise: Trophy,
};

// ─── Main UpgradeNudge ────────────────────────────────────────────────────────

export function UpgradeNudge({
  config,
  onDismiss,
  onPermanentDismiss,
  className = "",
}: UpgradeNudgeProps) {
  const [isVisible, setIsVisible] = useState(true);
  const TierIcon = tierIcons[config.suggestedTier];

  if (!isVisible) return null;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const handlePermanentDismiss = () => {
    setIsVisible(false);
    onPermanentDismiss?.();
  };

  const isCelebration = config.type === "milestone_celebration";

  return (
    <Card className={`relative overflow-visible border-border/50 ${className}`}>
      {config.dismissable !== false && (
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 opacity-60"
          onClick={handleDismiss}
          data-testid="button-dismiss-nudge"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      <CardHeader className="pb-3">
        {isCelebration && (
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
              {config.celebrationText || "Milestone reached!"}
            </span>
          </div>
        )}
        <CardTitle className="text-lg pr-8">{config.title}</CardTitle>
        <CardDescription className="text-muted-foreground">{config.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-md bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className={tierColors[config.suggestedTier]}>
              <TierIcon className="h-3 w-3 mr-1" />
              {config.suggestedTier.charAt(0).toUpperCase() + config.suggestedTier.slice(1)}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {tierPrices[config.suggestedTier]}
            </span>
          </div>
          <ul className="space-y-2">
            {config.benefits.map((benefit, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild data-testid="button-view-pricing">
            <Link href="/pricing">
              <Crown className="h-4 w-4 mr-2" />
              See What's Included
            </Link>
          </Button>

          {config.permanentDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePermanentDismiss}
              className="text-muted-foreground"
              data-testid="button-dont-show-again"
            >
              Don't show again
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── MilestoneNudge ───────────────────────────────────────────────────────────

export function MilestoneNudge({
  policiesCount = 0,
  regulationsCount = 0,
  onDismiss,
  onPermanentDismiss,
}: {
  policiesCount?: number;
  regulationsCount?: number;
  onDismiss?: () => void;
  onPermanentDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("milestone_celebration");
  if (!canShow) return null;

  return (
    <Card className="relative overflow-visible border-border/50">
      <Button
        size="icon"
        variant="ghost"
        className="absolute top-2 right-2 opacity-60"
        onClick={() => {
          recordDismiss();
          onDismiss?.();
        }}
        data-testid="button-dismiss-milestone-nudge"
      >
        <X className="h-4 w-4" />
      </Button>

      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
            Great progress!
          </span>
        </div>
        <CardTitle className="text-lg pr-8">Your compliance program is growing</CardTitle>
        <CardDescription className="text-muted-foreground">
          You've built a solid foundation. Professional adds multi-framework coverage and full DSAR
          automation.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{policiesCount}</span>
            <span className="text-muted-foreground">policies</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{regulationsCount}</span>
            <span className="text-muted-foreground">regulations</span>
          </div>
        </div>

        <div className="rounded-md bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              <Zap className="h-3 w-3 mr-1" />
              Professional
            </Badge>
            <span className="text-sm text-muted-foreground">$54,000/yr</span>
          </div>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>3 frameworks — any combination from the full library</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Full DSAR workflow with automated notifications and redaction</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Vendor risk management — onboarding, scoring, and monitoring</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Guided onboarding and 1 business day email support</span>
            </li>
          </ul>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild data-testid="button-view-pricing-milestone">
            <Link href="/pricing">
              <Crown className="h-4 w-4 mr-2" />
              See What's Included
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              recordDismiss(true);
              onPermanentDismiss?.();
            }}
            className="text-muted-foreground"
            data-testid="button-dont-show-milestone-again"
          >
            Don't show again
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── DSARCapNudge ─────────────────────────────────────────────────────────────

export function DSARCapNudge({
  used = 0,
  limit = 50,
  onDismiss,
}: {
  used?: number;
  limit?: number;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("dsar_limit");
  const remaining = Math.max(0, limit - used);
  const pct = Math.round((used / limit) * 100);
  if (!canShow || pct < 80) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {remaining === 0
                ? "DSAR limit reached for this year"
                : `${remaining} DSAR${remaining === 1 ? "" : "s"} remaining — ${pct}% of your annual limit used`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Professional includes unlimited DSARs with multi-jurisdiction SLA tracking and
              automated notifications.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-dsar">
                <Link href="/pricing">
                  Upgrade to Professional
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-dsar-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── UserCapNudge ─────────────────────────────────────────────────────────────

export function UserCapNudge({
  used = 0,
  limit = 10,
  currentTier = "essentials",
  onDismiss,
}: {
  used?: number;
  limit?: number;
  currentTier?: string;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("team_limit");
  const pct = Math.round((used / limit) * 100);
  const nextTierLabel =
    currentTier === "essentials" ? "Professional (25 users)" : "Business (100 users)";
  const nextTierPrice = currentTier === "essentials" ? "$54,000/yr" : "$108,000/yr";
  const nextTierSlug = currentTier === "essentials" ? "professional" : "business";
  if (!canShow || pct < 80) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Users className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {used} of {limit} users — {pct}% of your seat limit
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {nextTierLabel} supports your growing team at {nextTierPrice}.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-users">
                <Link href={`/pricing?highlight=${nextTierSlug}`}>
                  See {nextTierLabel.split(" ")[0]} Plan
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-user-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── FrameworkLimitNudge ──────────────────────────────────────────────────────

export function FrameworkLimitNudge({
  currentFramework,
  onDismiss,
}: {
  currentFramework?: string;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("framework_limit");
  if (!canShow) return null;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">Additional frameworks start on Professional</p>
            <p className="text-sm text-muted-foreground mt-1">
              {currentFramework ? `Your current plan covers ${currentFramework}. ` : ""}
              Professional supports 3 frameworks simultaneously — pick any combination from the full
              library.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-framework">
                <Link href="/pricing">
                  See Professional — $54,000/yr
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-framework-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── VendorLimitNudge ─────────────────────────────────────────────────────────

export function VendorLimitNudge({
  vendorCount = 15,
  onDismiss,
}: {
  vendorCount?: number;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("vendor_limit");
  if (!canShow) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">Vendor limit reached ({vendorCount} vendors)</p>
            <p className="text-sm text-muted-foreground mt-1">
              Business includes unlimited vendors with continuous risk monitoring, DPA management,
              and automated renewal tracking.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-vendors">
                <Link href="/pricing">
                  See Business — $108,000/yr
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-vendor-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── AuditApproachingNudge ────────────────────────────────────────────────────

export function AuditApproachingNudge({
  daysUntilAudit,
  framework,
  onDismiss,
}: {
  daysUntilAudit: number;
  framework?: string;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("audit_approaching");
  if (!canShow || daysUntilAudit > 60) return null;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Calendar className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {framework ? `${framework} audit` : "Your audit"} is {daysUntilAudit} days away
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Business includes the full audit preparation suite — readiness scoring, pre-flight
              checks, auditor workspaces, and packaged evidence exports. Enough time to get ready.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-audit">
                <Link href="/pricing">
                  See Audit Preparation Tools
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-audit-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── EvidenceManualNudge ──────────────────────────────────────────────────────

export function EvidenceManualNudge({
  uploadCount = 0,
  onDismiss,
}: {
  uploadCount?: number;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("evidence_manual");
  if (!canShow) return null;

  return (
    <Card className="border-blue-500/30 bg-blue-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {uploadCount > 0
                ? `${uploadCount} manual evidence uploads this month`
                : "You're uploading evidence manually"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Business automates evidence collection through workflow-driven triggers — no more
              manual uploads. Your audit trail builds itself.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-evidence">
                <Link href="/pricing">
                  See Automated Evidence Collection
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-evidence-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── ExportLimitNudge ─────────────────────────────────────────────────────────

export function ExportLimitNudge({
  exportsUsed = 0,
  exportsLimit = 3,
  onDismiss,
}: {
  exportsUsed?: number;
  exportsLimit?: number;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("export_limit");
  const remaining = Math.max(0, exportsLimit - exportsUsed);
  if (!canShow) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Download className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {remaining === 0
                ? "Export limit reached"
                : `${remaining} export${remaining === 1 ? "" : "s"} remaining this month`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Professional includes unlimited policy and evidence exports for your whole team.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-exports">
                <Link href="/pricing">
                  Unlock Unlimited Exports
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              {remaining > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    recordDismiss();
                    onDismiss?.();
                  }}
                  data-testid="button-dismiss-export-nudge"
                >
                  Maybe later
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── AILimitNudge ─────────────────────────────────────────────────────────────

export function AILimitNudge({
  questionsUsed = 0,
  questionsLimit = 500,
  onDismiss,
}: {
  questionsUsed?: number;
  questionsLimit?: number;
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown("ai_limit");
  const remaining = Math.max(0, questionsLimit - questionsUsed);
  const pct = Math.round((questionsUsed / questionsLimit) * 100);
  if (!canShow || pct < 80) return null;

  return (
    <Card className="border-blue-500/30 bg-blue-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {remaining === 0
                ? "AI query limit reached for this month"
                : `${remaining.toLocaleString()} AI queries remaining — ${pct}% used`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Business includes 10,000 AI queries per month plus proactive AI compliance
              recommendations — not just answers to questions you ask.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-ai">
                <Link href="/pricing">
                  See Business AI Features
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              {remaining > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    recordDismiss();
                    onDismiss?.();
                  }}
                  data-testid="button-dismiss-ai-nudge"
                >
                  Maybe later
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── FeaturePreviewNudge ──────────────────────────────────────────────────────

export function FeaturePreviewNudge({
  feature,
  previewContent,
  onDismiss,
}: {
  feature:
    | "playbooks"
    | "reports"
    | "implementation"
    | "ai_recommendations"
    | "evidence_automation"
    | "predictive_analytics";
  previewContent?: string;
  onDismiss?: () => void;
}) {
  const featureConfig: Record<
    string,
    { title: string; description: string; tier: string; price: string; icon: typeof FileText }
  > = {
    playbooks: {
      title: "Implementation Playbooks",
      description: "Step-by-step guides for compliance program execution",
      tier: "Professional",
      price: "$54,000/yr",
      icon: FileText,
    },
    reports: {
      title: "Audit-Ready Reports",
      description: "PDF reports with evidence packages, ready for your auditor",
      tier: "Professional",
      price: "$54,000/yr",
      icon: FileText,
    },
    implementation: {
      title: "Implementation Guidance",
      description: "Detailed control implementation instructions mapped to your frameworks",
      tier: "Professional",
      price: "$54,000/yr",
      icon: Shield,
    },
    ai_recommendations: {
      title: "AI Compliance Recommendations",
      description:
        "Proactive gap remediation and control guidance — not just answers to questions you ask",
      tier: "Business",
      price: "$108,000/yr",
      icon: Bot,
    },
    evidence_automation: {
      title: "Automated Evidence Collection",
      description: "Workflow-driven evidence gathering that builds your audit trail continuously",
      tier: "Business",
      price: "$108,000/yr",
      icon: BarChart3,
    },
    predictive_analytics: {
      title: "Predictive Compliance Analytics",
      description:
        "Control failure forecasting and audit readiness scoring before problems surface",
      tier: "Enterprise",
      price: "$216,000+/yr",
      icon: BarChart3,
    },
  };

  const config = featureConfig[feature];
  const Icon = config.icon;

  return (
    <Card className="border-dashed border-2">
      <CardContent className="p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <Icon className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-1">{config.title}</h3>
        <p className="text-sm text-muted-foreground mb-2">{config.description}</p>
        <p className="text-xs text-muted-foreground mb-4">
          Available on {config.tier} · {config.price}
        </p>

        {previewContent && (
          <div className="text-left bg-muted/50 rounded-md p-4 mb-4 max-h-32 overflow-hidden relative">
            <p className="text-sm text-muted-foreground line-clamp-4">{previewContent}</p>
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-muted/50 to-transparent" />
          </div>
        )}

        <Button asChild data-testid="button-unlock-feature">
          <Link href="/pricing">
            <Crown className="h-4 w-4 mr-2" />
            See {config.tier} Plan
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── ComplexityNudge ──────────────────────────────────────────────────────────

export function ComplexityNudge({
  trigger,
  onDismiss,
}: {
  trigger: "multi_regulation" | "cross_border" | "high_pii" | "many_policies";
  onDismiss?: () => void;
}) {
  const { canShow, recordDismiss } = useNudgeCooldown(`complexity_${trigger}`);

  const triggerConfig = {
    multi_regulation: {
      title: "Managing multiple regulatory frameworks",
      description:
        "Professional supports 3 frameworks simultaneously with cross-framework gap analysis so you're not maintaining separate compliance programs.",
      benefit: "Cross-framework gap analysis included",
      tier: "Professional",
      price: "$54,000/yr",
    },
    cross_border: {
      title: "Cross-border data transfers detected",
      description:
        "International transfers require additional documentation. Professional includes automated transfer impact assessments and standard contractual clauses.",
      benefit: "Transfer Impact Assessments included",
      tier: "Professional",
      price: "$54,000/yr",
    },
    high_pii: {
      title: "High-volume PII processing",
      description:
        "Business includes AI-powered PII detection, automated redaction, and crypto shredding — the full DSAR automation stack.",
      benefit: "AI-powered PII detection and automated redaction",
      tier: "Business",
      price: "$108,000/yr",
    },
    many_policies: {
      title: "Comprehensive policy library",
      description:
        "Professional includes unlimited policy exports, employee sign-off workflows, and full version history — audit-ready from day one.",
      benefit: "Unlimited exports + employee acceptance workflows",
      tier: "Professional",
      price: "$54,000/yr",
    },
  };

  if (!canShow) return null;

  const config = triggerConfig[trigger];

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-primary mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">{config.title}</p>
            <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
            <div className="flex items-center gap-2 mt-2">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm">{config.benefit}</span>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-learn-more-complexity">
                <Link href="/pricing">
                  See {config.tier} — {config.price}
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  recordDismiss();
                  onDismiss?.();
                }}
                data-testid="button-dismiss-complexity-nudge"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
