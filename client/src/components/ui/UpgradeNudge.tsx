import { useState } from "react";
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
  Zap
} from "lucide-react";
import { Link } from "wouter";

export type NudgeType = 
  | "milestone_celebration"
  | "complexity_high"
  | "export_limit"
  | "ai_limit"
  | "team_limit"
  | "feature_preview";

export interface NudgeConfig {
  type: NudgeType;
  title: string;
  celebrationText?: string;
  description: string;
  benefits: string[];
  suggestedTier: "professional" | "business" | "enterprise" | "institutional";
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
  institutional: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
};

const tierPrices = {
  professional: "$3,999/mo",
  business: "$7,999/mo",
  enterprise: "$24,999/mo",
  institutional: "From $49,999/mo",
};

const tierIcons = {
  professional: Zap,
  business: Shield,
  enterprise: Trophy,
  institutional: Trophy,
};

export function UpgradeNudge({ config, onDismiss, onPermanentDismiss, className = "" }: UpgradeNudgeProps) {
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
        <CardDescription className="text-muted-foreground">
          {config.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-md bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className={tierColors[config.suggestedTier]}>
              <TierIcon className="h-3 w-3 mr-1" />
              {config.suggestedTier.charAt(0).toUpperCase() + config.suggestedTier.slice(1)} Tier
            </Badge>
            <span className="text-sm text-muted-foreground">{tierPrices[config.suggestedTier]}</span>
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
              View Pricing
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
  return (
    <Card className="relative overflow-visible border-border/50">
      <Button
        size="icon"
        variant="ghost"
        className="absolute top-2 right-2 opacity-60"
        onClick={onDismiss}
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
        <CardTitle className="text-lg pr-8">Your program is growing!</CardTitle>
        <CardDescription className="text-muted-foreground">
          You've built a solid foundation. Unlock more tools to take it further.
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
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
              <Zap className="h-3 w-3 mr-1" />
              Growth Tier
            </Badge>
            <span className="text-sm text-muted-foreground">$2,500/mo</span>
          </div>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Export all policies as Word/PDF for auditors</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Team collaboration (5 seats included)</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>AI compliance assistant for instant answers</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>Priority email support</span>
            </li>
          </ul>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild data-testid="button-view-pricing-milestone">
            <Link href="/pricing">
              <Crown className="h-4 w-4 mr-2" />
              View Pricing
            </Link>
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onPermanentDismiss}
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

export function ExportLimitNudge({
  exportsUsed = 0,
  exportsLimit = 3,
  onDismiss,
}: {
  exportsUsed?: number;
  exportsLimit?: number;
  onDismiss?: () => void;
}) {
  const remaining = Math.max(0, exportsLimit - exportsUsed);
  
  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Download className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {remaining === 0 
                ? "Export limit reached for this month" 
                : `${remaining} export${remaining === 1 ? '' : 's'} remaining this month`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {remaining === 0 
                ? "Upgrade to Growth for unlimited policy exports"
                : "Growth tier includes unlimited exports for your whole team"}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-exports">
                <Link href="/pricing">
                  Unlock Unlimited
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              {remaining > 0 && onDismiss && (
                <Button size="sm" variant="ghost" onClick={onDismiss} data-testid="button-dismiss-export-nudge">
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

export function AILimitNudge({
  questionsUsed = 0,
  questionsLimit = 5,
  onDismiss,
}: {
  questionsUsed?: number;
  questionsLimit?: number;
  onDismiss?: () => void;
}) {
  const remaining = Math.max(0, questionsLimit - questionsUsed);
  
  return (
    <Card className="border-blue-500/30 bg-blue-500/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {remaining === 0 
                ? "AI assistant limit reached for this month" 
                : `${remaining} AI question${remaining === 1 ? '' : 's'} remaining this month`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Growth tier includes 500 AI-assisted compliance questions per month
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-upgrade-ai">
                <Link href="/pricing">
                  Unlock AI Assistant
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              {remaining > 0 && onDismiss && (
                <Button size="sm" variant="ghost" onClick={onDismiss} data-testid="button-dismiss-ai-nudge">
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

export function FeaturePreviewNudge({
  feature,
  previewContent,
  onDismiss,
}: {
  feature: "playbooks" | "reports" | "implementation";
  previewContent?: string;
  onDismiss?: () => void;
}) {
  const featureConfig = {
    playbooks: {
      title: "Implementation Playbooks",
      description: "Step-by-step guides for compliance transformations",
      icon: FileText,
    },
    reports: {
      title: "Professional Reports",
      description: "Audit-ready PDF reports with executive summaries",
      icon: FileText,
    },
    implementation: {
      title: "Implementation Guidance",
      description: "Detailed control implementation instructions",
      icon: Shield,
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
        <p className="text-sm text-muted-foreground mb-4">{config.description}</p>
        
        {previewContent && (
          <div className="text-left bg-muted/50 rounded-md p-4 mb-4 max-h-32 overflow-hidden relative">
            <p className="text-sm text-muted-foreground line-clamp-4">{previewContent}</p>
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-muted/50 to-transparent" />
          </div>
        )}

        <Button asChild data-testid="button-unlock-feature">
          <Link href="/pricing">
            <Crown className="h-4 w-4 mr-2" />
            Unlock with Growth
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function ComplexityNudge({
  trigger,
  onDismiss,
}: {
  trigger: "multi_regulation" | "cross_border" | "high_pii" | "many_policies";
  onDismiss?: () => void;
}) {
  const triggerConfig = {
    multi_regulation: {
      title: "Managing multi-jurisdictional compliance",
      description: "You're covering multiple regulatory frameworks. Growth tier includes automated conflict resolution.",
      benefit: "Regulatory conflict detection engine",
    },
    cross_border: {
      title: "Cross-border data transfers detected",
      description: "International transfers require additional documentation. Growth tier auto-generates SCCs & TIAs.",
      benefit: "Transfer Impact Assessments included",
    },
    high_pii: {
      title: "High-volume PII processing",
      description: "Managing significant personal data requires robust breach workflows.",
      benefit: "Advanced breach notification automation",
    },
    many_policies: {
      title: "Comprehensive policy library",
      description: "You've built extensive documentation. Make it auditor-ready with professional exports.",
      benefit: "Unlimited Word/PDF exports",
    },
  };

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
              <Check className="h-4 w-4 text-primary" />
              <span className="text-sm">{config.benefit}</span>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" asChild data-testid="button-learn-more-complexity">
                <Link href="/pricing">
                  Learn More
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
              {onDismiss && (
                <Button size="sm" variant="ghost" onClick={onDismiss} data-testid="button-dismiss-complexity-nudge">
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
