import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DollarSign, TrendingDown, AlertTriangle, Info, ShieldAlert } from "lucide-react";

interface FrameworkExposure {
  framework: string;
  gapPercentage: number;
  maxFine: number;
  estimatedExposure: number;
  currency: string;
  recentPrecedent?: string;
  trend: "increasing" | "stable" | "decreasing";
}

const FRAMEWORK_FINE_DATA: Record<
  string,
  { maxFine: number; currency: string; basis: string; recentCase?: string }
> = {
  GDPR: {
    maxFine: 20_000_000,
    currency: "EUR",
    basis: "Up to 4% of annual global turnover or EUR 20M",
    recentCase: "Meta Platforms (EUR 1.2B, May 2023)",
  },
  MiCA: {
    maxFine: 15_000_000,
    currency: "EUR",
    basis: "Up to 12.5% of annual turnover for CASPs",
    recentCase: "Regulation effective June 2024",
  },
  DORA: {
    maxFine: 10_000_000,
    currency: "EUR",
    basis: "Up to 2% of annual worldwide turnover",
    recentCase: "ICT risk management penalties from Jan 2025",
  },
  CCPA: {
    maxFine: 7_500,
    currency: "USD",
    basis: "Up to USD 7,500 per intentional violation",
    recentCase: "Sephora (USD 1.2M, Aug 2022)",
  },
  "SOC 2": {
    maxFine: 5_000_000,
    currency: "USD",
    basis: "Contract penalties + litigation exposure",
    recentCase: "Reputational/contract risk",
  },
  NDPA: {
    maxFine: 10_000_000,
    currency: "NGN",
    basis: "Up to NGN 10M or 2% of annual gross revenue",
    recentCase: "NDPC enforcement from 2024",
  },
  POPIA: {
    maxFine: 10_000_000,
    currency: "ZAR",
    basis: "Up to ZAR 10M or imprisonment",
    recentCase: "South Africa Information Regulator active 2023",
  },
  "ISO 27001": {
    maxFine: 2_000_000,
    currency: "USD",
    basis: "Contract/insurance liability from certification loss",
    recentCase: "Certification withdrawal risk",
  },
};

function calculateExposure(framework: string, gapPct: number): FrameworkExposure {
  const fineData = FRAMEWORK_FINE_DATA[framework] || {
    maxFine: 1_000_000,
    currency: "USD",
    basis: "Estimated",
  };
  const exposureMultiplier = gapPct / 100;
  const estimatedExposure = Math.round(fineData.maxFine * exposureMultiplier * 0.3);

  return {
    framework,
    gapPercentage: gapPct,
    maxFine: fineData.maxFine,
    estimatedExposure,
    currency: fineData.currency,
    recentPrecedent: fineData.recentCase,
    trend: gapPct > 30 ? "increasing" : gapPct > 15 ? "stable" : "decreasing",
  };
}

function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    EUR: "\u20AC",
    USD: "$",
    GBP: "\u00A3",
    NGN: "\u20A6",
    ZAR: "R",
  };
  const symbol = symbols[currency] || currency;

  if (amount >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `${symbol}${(amount / 1_000).toFixed(0)}K`;
  }
  return `${symbol}${amount.toLocaleString()}`;
}

function getTrendIcon(trend: string) {
  switch (trend) {
    case "increasing":
      return <TrendingDown className="w-3.5 h-3.5 text-red-500 rotate-180" />;
    case "stable":
      return <div className="w-3.5 h-0.5 bg-amber-500 rounded-full" />;
    case "decreasing":
      return <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />;
    default:
      return null;
  }
}

function getExposureColor(exposure: number, maxFine: number): string {
  const ratio = exposure / maxFine;
  if (ratio > 0.15) return "text-red-600 dark:text-red-400";
  if (ratio > 0.05) return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
}

interface FinancialRiskCardProps {
  complianceScores?: { framework: string; score: number }[];
}

export function FinancialRiskCard({ complianceScores }: FinancialRiskCardProps) {
  const exposures: FrameworkExposure[] = (complianceScores || [])
    .filter((s) => FRAMEWORK_FINE_DATA[s.framework])
    .map((s) => calculateExposure(s.framework, 100 - s.score));

  const totalExposureEUR = exposures.reduce((sum, e) => {
    const eurRate: Record<string, number> = {
      EUR: 1,
      USD: 0.92,
      GBP: 1.16,
      NGN: 0.00062,
      ZAR: 0.052,
    };
    return sum + e.estimatedExposure * (eurRate[e.currency] || 0.5);
  }, 0);

  const criticalFrameworks = exposures.filter((e) => e.gapPercentage > 25);

  if (exposures.length === 0) {
    return null;
  }

  return (
    <Card
      className="overflow-hidden rounded-2xl border-amber-200/50 dark:border-amber-800/30"
      data-testid="card-financial-risk"
    >
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-amber-50/50 to-orange-50/30 dark:from-amber-950/20 dark:to-orange-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            Financial Liability Exposure
          </CardTitle>
          <Tooltip>
            <TooltipTrigger>
              <Info className="w-4 h-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">
              Estimated financial exposure based on compliance gap percentages and maximum
              regulatory fine schedules for each framework. These are directional estimates, not
              legal advice.
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Aggregate Exposure
            </p>
            <p
              className="text-2xl font-bold text-amber-700 dark:text-amber-300"
              data-testid="text-total-exposure"
            >
              {formatCurrency(totalExposureEUR, "EUR")}
            </p>
          </div>
          {criticalFrameworks.length > 0 && (
            <Badge
              variant="outline"
              className="bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800"
            >
              <AlertTriangle className="w-3 h-3 mr-1" />
              {criticalFrameworks.length} Critical Gap{criticalFrameworks.length > 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {exposures.map((exposure) => (
            <Tooltip key={exposure.framework}>
              <TooltipTrigger asChild>
                <div
                  className="p-3 rounded-xl border hover:border-primary/30 transition-all cursor-default group"
                  data-testid={`cell-exposure-${exposure.framework.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Badge
                      variant="outline"
                      className="text-xs font-semibold px-2 py-0 rounded-full"
                    >
                      {exposure.framework}
                    </Badge>
                    <div className="flex items-center gap-1">{getTrendIcon(exposure.trend)}</div>
                  </div>
                  <p
                    className={`text-lg font-bold tracking-tight ${getExposureColor(exposure.estimatedExposure, exposure.maxFine)}`}
                  >
                    {formatCurrency(exposure.estimatedExposure, exposure.currency)}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium">
                      Gap: {exposure.gapPercentage}%
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Max: {formatCurrency(exposure.maxFine, exposure.currency)}
                    </span>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs space-y-1">
                <p className="font-semibold">{exposure.framework} Exposure</p>
                <p>{FRAMEWORK_FINE_DATA[exposure.framework]?.basis}</p>
                {exposure.recentPrecedent && (
                  <p className="text-muted-foreground">Precedent: {exposure.recentPrecedent}</p>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-4 pt-3 border-t flex items-center gap-1.5">
          <ShieldAlert className="w-3 h-3 shrink-0" />
          Estimates based on published regulatory fine schedules and current compliance gap. Not
          legal advice. Consult your legal team for formal risk assessment.
        </p>
      </CardContent>
    </Card>
  );
}
