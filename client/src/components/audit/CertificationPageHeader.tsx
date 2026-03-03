import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Info,
  Shield,
  Target,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export interface AuditorExpectation {
  label: string;
  met?: boolean;
}

export interface CertificationPageHeaderProps {
  isoClause: string;
  clauseTitle: string;
  description: string;
  standard?: "ISO 27001:2022" | "ISO 27701:2019" | "Both";
  auditorExpects: AuditorExpectation[];
  gettingStartedSteps?: string[];
  recordCount?: number;
  completionPercent?: number;
}

export function CertificationPageHeader({
  isoClause,
  clauseTitle,
  description,
  standard = "ISO 27001:2022",
  auditorExpects,
  gettingStartedSteps,
  recordCount,
  completionPercent,
}: CertificationPageHeaderProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const metCount = auditorExpects.filter((e) => e.met).length;
  const totalExpectations = auditorExpects.length;
  const readinessPercent =
    totalExpectations > 0 ? Math.round((metCount / totalExpectations) * 100) : 0;

  const standardBadges =
    standard === "Both"
      ? ["ISO 27001:2022", "ISO 27701:2019"]
      : [standard];

  return (
    <Card className="border-primary/20 bg-primary/[0.02] dark:bg-primary/[0.04]" data-testid="certification-page-header">
      <CardContent className="pt-4 pb-3 px-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0 mt-0.5">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs font-mono shrink-0" data-testid="badge-iso-clause">
                    {isoClause}
                  </Badge>
                  {standardBadges.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs shrink-0" data-testid={`badge-standard-${s.replace(/[:\s]/g, "-").toLowerCase()}`}>
                      {s}
                    </Badge>
                  ))}
                </div>
                <h3 className="text-sm font-semibold mt-1">{clauseTitle}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              {recordCount !== undefined && (
                <div className="text-center px-3" data-testid="text-record-count">
                  <div className="text-lg font-bold">{recordCount}</div>
                  <div className="text-xs text-muted-foreground">Records</div>
                </div>
              )}
              {completionPercent !== undefined && (
                <div className="text-center px-3" data-testid="text-completion-percent">
                  <div className={`text-lg font-bold ${completionPercent >= 80 ? "text-emerald-600 dark:text-emerald-400" : completionPercent >= 50 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}`}>
                    {completionPercent}%
                  </div>
                  <div className="text-xs text-muted-foreground">Complete</div>
                </div>
              )}
              <div className="text-center px-3" data-testid="text-audit-readiness">
                <div className={`text-lg font-bold ${readinessPercent >= 80 ? "text-emerald-600 dark:text-emerald-400" : readinessPercent >= 50 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}`}>
                  {readinessPercent}%
                </div>
                <div className="text-xs text-muted-foreground">Audit Ready</div>
              </div>
            </div>
          </div>

          <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-between text-xs text-muted-foreground"
                data-testid="toggle-audit-guidance"
              >
                <span className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  What the auditor expects ({metCount}/{totalExpectations} met)
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <FileCheck className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-medium">Auditor Expectations</span>
                    </div>
                    <ul className="space-y-1">
                      {auditorExpects.map((exp, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              exp.met
                                ? "text-emerald-500"
                                : "text-muted-foreground/40"
                            }`}
                          />
                          <span className={exp.met ? "" : "text-muted-foreground"}>
                            {exp.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {gettingStartedSteps && gettingStartedSteps.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs font-medium">Getting Started</span>
                      </div>
                      <ol className="space-y-1 list-decimal list-inside">
                        {gettingStartedSteps.map((step, i) => (
                          <li key={i} className="text-xs text-muted-foreground">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CardContent>
    </Card>
  );
}

export function CertificationEmptyState({
  icon: Icon = Target,
  title,
  description,
  actionLabel,
  onAction,
  steps,
}: {
  icon?: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  steps?: string[];
}) {
  return (
    <Card className="border-dashed" data-testid="certification-empty-state">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-md mb-4">
          {description}
        </p>
        {steps && steps.length > 0 && (
          <div className="text-left mb-4 max-w-sm">
            <p className="text-xs font-medium mb-2">Quick start:</p>
            <ol className="space-y-1 list-decimal list-inside">
              {steps.map((step, i) => (
                <li key={i} className="text-xs text-muted-foreground">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}
        {actionLabel && onAction && (
          <Button onClick={onAction} data-testid="button-empty-state-action">
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
