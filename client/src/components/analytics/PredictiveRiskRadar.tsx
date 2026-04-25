import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Radar,
  TrendingUp,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Eye,
  Target,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RegulatoryForecast {
  id: string;
  title: string;
  jurisdiction: string;
  status: "draft" | "proposed" | "committee" | "adopted" | "enforcement";
  probability: number;
  expectedDate: string;
  impactLevel: "low" | "medium" | "high" | "critical";
  controlsNeeded: number;
  currentCoverage: number;
  description: string;
  recommendation: string;
}

const FORECASTS: RegulatoryForecast[] = [
  {
    id: "forecast-1",
    title: "EU AI Liability Directive",
    jurisdiction: "EU",
    status: "proposed",
    probability: 82,
    expectedDate: "Q4 2026",
    impactLevel: "high",
    controlsNeeded: 5,
    currentCoverage: 40,
    description:
      "Establishes strict liability for AI system operators. Shifts burden of proof to providers for high-risk AI systems.",
    recommendation:
      "Add 3 new AI governance controls and update your AI risk assessment framework to include liability provisions.",
  },
  {
    id: "forecast-2",
    title: "US Federal Privacy Act (APRA)",
    jurisdiction: "US",
    status: "committee",
    probability: 45,
    expectedDate: "2027",
    impactLevel: "critical",
    controlsNeeded: 12,
    currentCoverage: 65,
    description:
      "Comprehensive federal privacy law establishing national data protection standards, preempting state laws.",
    recommendation:
      "Map your current CCPA/state-level controls to draft APRA requirements. 7 gaps identified in consent management.",
  },
  {
    id: "forecast-3",
    title: "Nigeria NDPC Enforcement Guidelines v2",
    jurisdiction: "Nigeria",
    status: "draft",
    probability: 91,
    expectedDate: "Q2 2026",
    impactLevel: "medium",
    controlsNeeded: 3,
    currentCoverage: 78,
    description:
      "Updated enforcement guidelines with sector-specific rules for fintech and digital asset operators.",
    recommendation:
      "Update cross-border transfer documentation. Fintech-specific controls need 2 additional safeguards.",
  },
  {
    id: "forecast-4",
    title: "Digital Operational Resilience Act (DORA) - Phase 2",
    jurisdiction: "EU",
    status: "adopted",
    probability: 100,
    expectedDate: "Q1 2026",
    impactLevel: "high",
    controlsNeeded: 4,
    currentCoverage: 72,
    description:
      "Phase 2 introduces ICT subcontracting oversight register and advanced penetration testing requirements.",
    recommendation:
      "Register critical ICT third-party providers. Schedule TLPT (Threat-Led Penetration Testing) before deadline.",
  },
  {
    id: "forecast-5",
    title: "South Africa POPIA Amendment (Biometric Data)",
    jurisdiction: "South Africa",
    status: "proposed",
    probability: 68,
    expectedDate: "Q3 2026",
    impactLevel: "medium",
    controlsNeeded: 2,
    currentCoverage: 85,
    description:
      "New conditions for processing biometric information including facial recognition and voice patterns.",
    recommendation:
      "Audit biometric data flows. Add specific consent mechanisms for biometric processing activities.",
  },
];

function getStatusColor(status: string) {
  switch (status) {
    case "enforcement":
      return "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-800";
    case "adopted":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    case "committee":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "proposed":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    case "draft":
      return "bg-slate-100 text-slate-800 dark:bg-slate-950/40 dark:text-slate-300 border-slate-200 dark:border-slate-800";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getImpactColor(level: string) {
  switch (level) {
    case "critical":
      return "text-red-600 dark:text-red-400";
    case "high":
      return "text-orange-600 dark:text-orange-400";
    case "medium":
      return "text-amber-600 dark:text-amber-400";
    case "low":
      return "text-emerald-600 dark:text-emerald-400";
    default:
      return "text-muted-foreground";
  }
}

export function PredictiveRiskRadarCard() {
  const [expandedForecast, setExpandedForecast] = useState<string | null>(null);

  const highImpact = FORECASTS.filter(
    (f) => f.impactLevel === "critical" || f.impactLevel === "high",
  ).length;
  const totalGaps = FORECASTS.reduce(
    (sum, f) =>
      sum +
      Math.max(0, f.controlsNeeded - Math.round((f.controlsNeeded * f.currentCoverage) / 100)),
    0,
  );

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-predictive-radar">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-orange-50/50 to-red-50/30 dark:from-orange-950/20 dark:to-red-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Radar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            Predictive Risk Radar
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              Regulatory Forecasting
            </Badge>
          </CardTitle>
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-orange-500" />
            <span className="font-semibold">{FORECASTS.length} regulations</span>
            <span className="text-muted-foreground">on radar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            <span className="font-semibold text-red-600 dark:text-red-400">
              {highImpact} high impact
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              {totalGaps} gaps projected
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-2">
        {FORECASTS.map((forecast) => {
          const isExpanded = expandedForecast === forecast.id;
          const gapCount = Math.max(
            0,
            forecast.controlsNeeded -
              Math.round((forecast.controlsNeeded * forecast.currentCoverage) / 100),
          );

          return (
            <div
              key={forecast.id}
              className={cn(
                "p-3 rounded-xl border cursor-pointer transition-all hover:border-primary/20",
                isExpanded && "border-primary/30 bg-muted/20",
              )}
              onClick={() => setExpandedForecast(isExpanded ? null : forecast.id)}
              data-testid={`forecast-${forecast.id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{forecast.title}</span>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] capitalize", getStatusColor(forecast.status))}
                    >
                      {forecast.status}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {forecast.jurisdiction}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Expected: {forecast.expectedDate}
                    </span>
                    <span>
                      Probability:{" "}
                      <strong
                        className={
                          forecast.probability >= 75
                            ? "text-red-600 dark:text-red-400"
                            : "text-amber-600 dark:text-amber-400"
                        }
                      >
                        {forecast.probability}%
                      </strong>
                    </span>
                    <span
                      className={cn(
                        "font-semibold capitalize",
                        getImpactColor(forecast.impactLevel),
                      )}
                    >
                      {forecast.impactLevel} impact
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1">
                    {gapCount > 0 ? (
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800"
                      >
                        {gapCount} gap{gapCount > 1 ? "s" : ""}
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                      >
                        Covered
                      </Badge>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {forecast.currentCoverage}% ready
                  </p>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-3 pt-3 border-t space-y-2">
                  <p className="text-xs text-muted-foreground">{forecast.description}</p>
                  <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/10">
                    <p className="text-xs font-medium flex items-center gap-1.5 text-primary mb-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Recommended Action
                    </p>
                    <p className="text-xs text-muted-foreground">{forecast.recommendation}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="default"
                      className="h-6 text-[10px] px-3"
                      data-testid={`button-gap-analysis-${forecast.id}`}
                    >
                      View Gap Analysis <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                    <div className="flex-1">
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            forecast.currentCoverage >= 80
                              ? "bg-emerald-500"
                              : forecast.currentCoverage >= 50
                                ? "bg-amber-500"
                                : "bg-red-500",
                          )}
                          style={{ width: `${forecast.currentCoverage}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      {forecast.currentCoverage}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
