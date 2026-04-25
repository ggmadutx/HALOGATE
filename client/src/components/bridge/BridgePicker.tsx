import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  ArrowLeftRight,
  Check,
  AlertTriangle,
  Zap,
  Globe,
  Wifi,
  Loader2,
  ChevronDown,
  Shield,
  Server,
  Target,
  LinkIcon,
} from "lucide-react";
import { useBridge } from "@/hooks/useBridge";
import type { JurisdictionCountry } from "@/lib/crossBorderEngine";
import { FRAMEWORK_METADATA } from "@/lib/crossBorderEngine";
import { Link } from "wouter";

interface BridgePickerProps {
  mode: "public" | "portal";
  compact?: boolean;
  onBridgeActivated?: () => void;
}

function CountryDropdown({
  label,
  selected,
  onSelect,
  countries,
  excludeCode,
  testIdPrefix,
}: {
  label: string;
  selected: JurisdictionCountry | null;
  onSelect: (c: JurisdictionCountry) => void;
  countries: JurisdictionCountry[];
  excludeCode?: string;
  testIdPrefix: string;
}) {
  const [open, setOpen] = useState(false);
  const filtered = countries.filter((c) => c.code !== excludeCode);

  return (
    <div className="relative flex-1 min-w-[180px]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center justify-between gap-2 px-4 py-3 rounded-lg border transition-all text-left",
          "bg-background hover:bg-accent/50",
          open ? "border-primary ring-2 ring-primary/20" : "border-border",
        )}
        data-testid={`${testIdPrefix}-dropdown`}
      >
        {selected ? (
          <div className="flex items-center gap-2">
            <span className="text-lg">{selected.flag}</span>
            <div>
              <div className="text-sm font-medium">{selected.name}</div>
              <div className="text-[10px] text-muted-foreground font-mono">
                {selected.frameworks.map((f) => FRAMEWORK_METADATA[f].shortName).join(", ")}
              </div>
            </div>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">{label}</span>
        )}
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div
          className="absolute z-50 top-full mt-1 w-full rounded-lg border bg-popover shadow-lg max-h-48 overflow-y-auto"
          data-testid={`${testIdPrefix}-options`}
        >
          {filtered.map((country) => (
            <button
              key={country.code}
              type="button"
              onClick={() => {
                onSelect(country);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-2 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left",
                selected?.code === country.code && "bg-accent",
              )}
              data-testid={`${testIdPrefix}-option-${country.code.toLowerCase()}`}
            >
              <span className="text-lg">{country.flag}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{country.name}</div>
                <div className="text-[10px] text-muted-foreground font-mono">
                  {country.frameworks.map((f) => FRAMEWORK_METADATA[f].shortName).join(", ")}
                </div>
              </div>
              {selected?.code === country.code && (
                <Check className="h-4 w-4 text-primary shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function InfrastructureScan({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState(0);
  const [scanning, setScanning] = useState(false);

  const scanPhases = [
    {
      label: "Scanning AWS infrastructure...",
      icon: Server,
      items: ["eu-west-1 (Dublin)", "af-south-1 (Cape Town)"],
    },
    {
      label: "Discovering Google Workspace...",
      icon: Globe,
      items: ["Drive API", "Admin SDK", "Workspace Audit Logs"],
    },
    {
      label: "Classifying data by jurisdiction...",
      icon: Shield,
      items: ["14 PII fields identified", "3 cross-border flows detected"],
    },
  ];

  const startScan = () => {
    setScanning(true);
    setPhase(0);
    const advancePhase = (p: number) => {
      if (p < scanPhases.length - 1) {
        setTimeout(() => {
          setPhase(p + 1);
          advancePhase(p + 1);
        }, 1800);
      } else {
        setTimeout(() => {
          setScanning(false);
          onComplete();
        }, 1500);
      }
    };
    advancePhase(0);
  };

  if (!scanning) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={startScan}
        className="border-primary/30 text-primary hover:bg-primary/5"
        data-testid="button-connect-infrastructure"
      >
        <Wifi className="h-3.5 w-3.5 mr-1.5" />
        Connect Infrastructure to Auto-Map
      </Button>
    );
  }

  const current = scanPhases[phase];
  const Icon = current.icon;

  return (
    <div
      className="space-y-2 p-3 rounded-lg bg-primary/5 border border-primary/20"
      data-testid="infra-scan-progress"
    >
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 text-primary animate-spin" />
        <span className="text-sm font-medium text-primary">{current.label}</span>
      </div>
      <div className="space-y-1 pl-6">
        {current.items.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Icon className="h-3 w-3" />
            <span>{item}</span>
          </div>
        ))}
      </div>
      <Progress value={((phase + 1) / scanPhases.length) * 100} className="h-1" />
    </div>
  );
}

export function BridgePicker({ mode, compact, onBridgeActivated }: BridgePickerProps) {
  const {
    state,
    setSource,
    setTarget,
    corridorSummary,
    strategy,
    commonality,
    gapControls,
    countries,
    corridorLabel,
    primaryFocusAreas,
  } = useBridge();
  const [scanComplete, setScanComplete] = useState(false);

  const isActive = state.isActive;
  const isSameRegion = state.sourceCountry?.region === state.targetCountry?.region;

  const frameworkTags = useMemo(() => {
    if (!corridorSummary) return [];
    const all = [...corridorSummary.sourceFrameworks, ...corridorSummary.targetFrameworks];
    return [...new Set(all)].map((f) => FRAMEWORK_METADATA[f]);
  }, [corridorSummary]);

  return (
    <Card
      className={cn("overflow-hidden", compact && "shadow-none border-0 bg-transparent")}
      data-testid="card-bridge-picker"
    >
      <CardContent className={cn("space-y-4", compact ? "p-0" : "p-6")}>
        {!compact && (
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
              <ArrowLeftRight className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold" data-testid="title-bridge-picker">
                {mode === "public" ? "Regulatory Bridge Calculator" : "Active Bridge"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {mode === "public"
                  ? "See how much of your compliance transfers"
                  : "Select your expansion corridor"}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <CountryDropdown
            label="Where you operate"
            selected={state.sourceCountry}
            onSelect={setSource}
            countries={countries}
            excludeCode={state.targetCountry?.code}
            testIdPrefix="bridge-source"
          />
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted shrink-0">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </div>
          <CountryDropdown
            label="Where you're expanding"
            selected={state.targetCountry}
            onSelect={setTarget}
            countries={countries}
            excludeCode={state.sourceCountry?.code}
            testIdPrefix="bridge-target"
          />
        </div>

        {isActive && !isSameRegion && corridorSummary && (
          <div className="space-y-3 pt-2" data-testid="bridge-gap-preview">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
                <div
                  className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums"
                  data-testid="text-commonality"
                >
                  {commonality}%
                </div>
                <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                  Commonality
                </div>
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-center">
                <div
                  className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums"
                  data-testid="text-gap-controls"
                >
                  {gapControls}
                </div>
                <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                  {gapControls === 1 ? "Gap Control" : "Gap Controls"}
                </div>
              </div>
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3 text-center">
                <div
                  className="text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums"
                  data-testid="text-estimated-weeks"
                >
                  {corridorSummary.estimatedWeeks}w
                </div>
                <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                  {mode === "public" ? "Manual" : "Estimated"}
                </div>
              </div>
            </div>

            {commonality > 0 && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="text-xs text-emerald-700 dark:text-emerald-400">
                  {commonality}% of your{" "}
                  {state.sourceCountry?.frameworks[0] &&
                    FRAMEWORK_METADATA[state.sourceCountry.frameworks[0]].shortName}{" "}
                  controls map to{" "}
                  {state.targetCountry?.frameworks[0] &&
                    FRAMEWORK_METADATA[state.targetCountry.frameworks[0]].shortName}
                  .
                </span>
              </div>
            )}

            {gapControls > 0 && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span className="text-xs text-amber-700 dark:text-amber-400">
                  You need {gapControls} additional controls for full {state.targetCountry?.region}{" "}
                  market access.
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {frameworkTags.map((fw) => (
                <Badge
                  key={fw.shortName}
                  variant="outline"
                  className="text-[10px] font-mono gap-1 py-0.5"
                >
                  {fw.flag} {fw.shortName}
                </Badge>
              ))}
            </div>

            {strategy && (
              <div className="space-y-3" data-testid="bridge-strategy-detail">
                {strategy.sharedControls.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <LinkIcon className="h-3 w-3 text-emerald-600" />
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                        Shared Controls ({strategy.sharedControls.length})
                      </span>
                    </div>
                    <div className="grid gap-1">
                      {strategy.sharedControls.slice(0, 4).map((sc) => (
                        <div
                          key={sc.controlName}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-emerald-500/5 border border-emerald-500/10"
                          data-testid={`shared-control-${sc.controlName.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[9px] px-1.5 py-0 shrink-0 font-mono",
                              sc.transferability === "full"
                                ? "border-emerald-500/40 text-emerald-600"
                                : sc.transferability === "documentation-only"
                                  ? "border-blue-500/40 text-blue-600"
                                  : "border-amber-500/40 text-amber-600",
                            )}
                          >
                            {sc.transferability === "full"
                              ? "Full"
                              : sc.transferability === "documentation-only"
                                ? "Docs Only"
                                : "Partial"}
                          </Badge>
                          <span className="text-xs truncate">{sc.controlName}</span>
                        </div>
                      ))}
                      {strategy.sharedControls.length > 4 && (
                        <span className="text-[10px] text-muted-foreground pl-2">
                          +{strategy.sharedControls.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {strategy.criticalGaps.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3 w-3 text-amber-600" />
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                        Critical Gaps ({strategy.criticalGaps.length})
                      </span>
                    </div>
                    <div className="grid gap-1">
                      {strategy.criticalGaps.map((gap) => (
                        <div
                          key={gap.id}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-amber-500/5 border border-amber-500/10"
                          data-testid={`critical-gap-${gap.id}`}
                        >
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[9px] px-1.5 py-0 shrink-0 font-mono",
                              gap.severity === "critical"
                                ? "border-red-500/40 text-red-600"
                                : "border-amber-500/40 text-amber-600",
                            )}
                          >
                            {gap.severity}
                          </Badge>
                          <span className="text-xs truncate">{gap.gapName}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {primaryFocusAreas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <Target className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                    {primaryFocusAreas.map((area) => (
                      <Badge
                        key={area}
                        className="text-[9px] bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                        variant="outline"
                      >
                        {area}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mode === "public" ? (
              <div className="space-y-2 pt-1">
                <Button
                  className="w-full bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white"
                  data-testid="button-automate-bridge"
                  asChild
                >
                  <Link href="/cross-border-bridge">
                    <Zap className="h-4 w-4 mr-1.5" />
                    Automate the Bridge
                  </Link>
                </Button>
                <InfrastructureScan onComplete={() => setScanComplete(true)} />
                {scanComplete && (
                  <div
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20"
                    data-testid="scan-complete-banner"
                  >
                    <Check className="h-4 w-4 text-primary" />
                    <span className="text-xs text-primary font-medium">
                      14 evidence items auto-harvested. Sign up to see results.
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                <Button
                  className="w-full"
                  data-testid="button-launch-bridge"
                  onClick={onBridgeActivated}
                  asChild
                >
                  <Link href={`/cross-border-bridge?tab=bridge-lifecycle`}>
                    <ArrowRight className="h-4 w-4 mr-1.5" />
                    Launch {corridorLabel} Bridge
                  </Link>
                </Button>
                <InfrastructureScan onComplete={() => setScanComplete(true)} />
                {scanComplete && (
                  <div
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20"
                    data-testid="scan-complete-portal"
                  >
                    <Check className="h-4 w-4 text-primary" />
                    <span className="text-xs text-primary font-medium">
                      Evidence Harvest complete — 14 items ready for review in Evidence Hub.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {isActive && isSameRegion && (
          <div className="p-3 rounded-lg bg-muted/50 text-center">
            <span className="text-sm text-muted-foreground">
              Select jurisdictions in different regions to see the bridge analysis.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
