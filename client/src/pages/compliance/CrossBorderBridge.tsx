import { useState, useMemo, useCallback } from "react";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Globe,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Shield,
  FileCheck,
  Layers,
  Zap,
  Link2,
  Workflow,
  Map,
  Copy,
  Check,
  Activity,
} from "lucide-react";
import {
  getCorridorMappings,
  getCorridorSummary,
  FRAMEWORK_METADATA,
  formatLogicTrace,
  type Region,
  type ControlMapping,
} from "@/lib/crossBorderEngine";
import { useTabUrl } from "@/hooks/use-tab-url";
import { CrossBorderLifecycleCard } from "@/components/compliance/CrossBorderLifecycle";
import { GapAnalysisDashboard } from "@/components/compliance/GapAnalysisDashboard";
import { AuditorProofEngine } from "@/components/compliance/AuditorProofEngine";
import { useBridge } from "@/hooks/useBridge";
import { GriotContextPanel } from "@/components/compliance/GriotContextPanel";

const VALID_TABS = [
  "control-mappings",
  "gap-analysis",
  "bridge-lifecycle",
  "audit-package",
] as const;

const REGIONS: { id: Region; label: string; flag: string; desc: string }[] = [
  { id: "EU", label: "European Union", flag: "🇪🇺", desc: "GDPR, MiCA, DORA, EU AI Act" },
  { id: "Africa", label: "Africa", flag: "🌍", desc: "POPIA, NDPA, Kenya DPA" },
  { id: "US", label: "United States", flag: "🇺🇸", desc: "NIST CSF, GLBA, HIPAA" },
  { id: "International", label: "International", flag: "🌐", desc: "ISO 27001" },
];

function getUrlParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function isValidRegion(value: string | null): value is Region {
  return value === "EU" || value === "Africa" || value === "US" || value === "International";
}

const relationshipConfig = (r: ControlMapping["relationship"]) => {
  const m: Record<string, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
    equivalent: {
      label: "Equivalent",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: CheckCircle2,
    },
    overlapping: {
      label: "Overlapping",
      cls: "bg-blue-500/10 text-blue-600 border-blue-500/30",
      icon: Link2,
    },
    conflicting: {
      label: "Conflict",
      cls: "bg-red-500/10 text-red-600 border-red-500/30",
      icon: XCircle,
    },
    gap: {
      label: "Gap",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
      icon: HelpCircle,
    },
  };
  return m[r];
};

export default function CrossBorderBridge() {
  const [activeTab, handleTabChange] = useTabUrl(
    "/cross-border-bridge",
    "control-mappings",
    VALID_TABS,
  );
  const {
    state: bridgeState,
    corridorSummary: liveSummary,
    isLoadingReadiness,
    isMauritiusBridgeCandidate,
  } = useBridge();
  const [source, setSource] = useState<Region>(() => {
    const urlSource = getUrlParam("source");
    if (isValidRegion(urlSource)) return urlSource;
    return bridgeState.sourceCountry?.region ?? "Africa";
  });
  const [target, setTarget] = useState<Region>(() => {
    const urlTarget = getUrlParam("target");
    if (isValidRegion(urlTarget)) return urlTarget;
    return bridgeState.targetCountry?.region ?? "EU";
  });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "equivalent" | "overlapping" | "conflicting" | "gap"
  >("all");
  const [reportCopied, setReportCopied] = useState(false);

  const summary = useMemo(() => {
    const staticSummary = getCorridorSummary(source, target);
    // Overlay live readiness if the selection matches the active bridge
    if (
      liveSummary &&
      bridgeState.sourceCountry?.region === source &&
      bridgeState.targetCountry?.region === target
    ) {
      return { ...staticSummary, ...liveSummary };
    }
    return staticSummary;
  }, [source, target, liveSummary, bridgeState]);

  const mappings = useMemo(() => {
    const all = getCorridorMappings(source, target);
    return filter === "all" ? all : all.filter((m) => m.relationship === filter);
  }, [source, target, filter]);

  const handleSwap = () => {
    setSource(target);
    setTarget(source);
  };

  const handleCopyReport = useCallback(() => {
    const allMappings = getCorridorMappings(source, target);
    const conflicts = allMappings.filter((m) => m.relationship === "conflicting");
    const gaps = allMappings.filter((m) => m.relationship === "gap");
    const equiv = allMappings.filter((m) => m.relationship === "equivalent");

    const conflictLines = conflicts
      .map((m) => `  • ${m.controlName} — ${m.conflictDetail ?? m.bridgeNote}`)
      .join("\n");
    const gapLines = gaps
      .map((m) => `  • ${m.controlName} (${m.targetRef}) — ${m.bridgeNote}`)
      .join("\n");
    const equivLines = equiv
      .map(
        (m) =>
          `  • ${m.controlName}: ${m.sourceFramework} ${m.sourceRef} → ${m.targetFramework} ${m.targetRef}`,
      )
      .join("\n");

    const report = [
      `Halogate Cross-Border Gap Report — ${source} → ${target} Corridor`,
      `Generated: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`,
      "",
      `SUMMARY`,
      `  Total mappings: ${allMappings.length}`,
      `  Transferable controls: ${summary.equivalentCount + summary.overlappingCount}`,
      `  Conflicts (fix first): ${summary.conflictingCount}`,
      `  Gaps (build new): ${summary.gapCount}`,
      `  Est. remediation: ${summary.estimatedWeeks} weeks`,
      "",
      conflicts.length > 0
        ? `CONFLICTS — must resolve before authorization\n${conflictLines}`
        : null,
      gaps.length > 0 ? `GAPS — new controls required\n${gapLines}` : null,
      equiv.length > 0 ? `TRANSFERABLE CONTROLS — evidence reusable\n${equivLines}` : null,
      "",
      `Source: halogate.io | Africa–EU Cross-Border Compliance Intelligence`,
    ]
      .filter(Boolean)
      .join("\n");

    navigator.clipboard.writeText(report).then(() => {
      setReportCopied(true);
      setTimeout(() => setReportCopied(false), 2500);
    });
  }, [source, target, summary]);

  return (
    <div className="p-6" data-testid="page-cross-border-bridge">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                className="text-2xl font-bold tracking-tight"
                data-testid="title-cross-border-bridge"
              >
                Cross-Border Market Access Engine
              </h1>
              <p
                className="text-muted-foreground mt-1"
                data-testid="description-cross-border-bridge"
              >
                Map your Africa compliance to MiCA and GDPR — see exactly what transfers and what
                still needs work.
              </p>
              {bridgeState.isActive && bridgeState.sourceCountry && bridgeState.targetCountry && (
                <p className="text-xs text-primary mt-1">
                  Showing corridor for {bridgeState.sourceCountry.name} →{" "}
                  {bridgeState.targetCountry.name}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyReport}
              className="shrink-0 mt-1"
              data-testid="button-copy-gap-report"
            >
              {reportCopied ? (
                <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 mr-1.5" />
              )}
              {reportCopied ? "Copied!" : "Copy gap report"}
            </Button>
          </div>

          {isMauritiusBridgeCandidate && (
            <Card
              className="border-primary/50 bg-primary/5 overflow-hidden relative"
              data-testid="mauritius-bridge-recommendation"
            >
              <div className="absolute top-0 right-0 p-1">
                <Badge
                  variant="secondary"
                  className="text-[9px] bg-primary/20 text-primary uppercase font-bold tracking-tighter"
                >
                  Optimal Path
                </Badge>
              </div>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    Strategic Shortcut: The Mauritius Bridge
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    Companies targeting the EU from {source} can bypass complex direct subsidiary
                    requirements via Mauritius (VAITOS).
                    <strong>82% overlap</strong> with GDPR and MiCA.
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="h-7 text-[10px] px-3 gap-1"
                      asChild
                    >
                      <a
                        href="https://halogate.io/insights/mauritius-bridge-whitepaper"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Workflow className="h-3 w-3" /> View Implementation Guide
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-[10px] px-3 gap-1"
                      asChild
                    >
                      <a
                        href="https://www.fscmauritius.org/en/regulated-entities/virtual-asset-and-initial-token-offering-services"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Globe className="h-3 w-3" /> Official VAITOS Registry
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="bg-muted/50 p-1" data-testid="tabs-cross-border">
              <TabsTrigger
                value="control-mappings"
                className="gap-1.5 text-xs"
                data-testid="tab-control-mappings"
              >
                <Map className="h-3.5 w-3.5" /> Control Mappings
              </TabsTrigger>
              <TabsTrigger
                value="gap-analysis"
                className="gap-1.5 text-xs"
                data-testid="tab-gap-analysis"
              >
                <Shield className="h-3.5 w-3.5" /> Gap Analysis
              </TabsTrigger>
              <TabsTrigger
                value="bridge-lifecycle"
                className="gap-1.5 text-xs"
                data-testid="tab-bridge-lifecycle"
              >
                <Workflow className="h-3.5 w-3.5" /> Bridge Lifecycle
              </TabsTrigger>
              <TabsTrigger
                value="audit-package"
                className="gap-1.5 text-xs"
                data-testid="tab-audit-package"
              >
                <Shield className="h-3.5 w-3.5" /> Audit Package
              </TabsTrigger>
            </TabsList>

            <TabsContent value="control-mappings" className="mt-4 space-y-6">
              <Card data-testid="card-corridor-selector">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 flex-wrap justify-center">
                    <div className="space-y-2 min-w-[200px]">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center">
                        Source Jurisdiction
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {REGIONS.map((r) => (
                          <button
                            key={r.id}
                            className={`rounded-lg border p-3 text-left transition-colors ${source === r.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted/30"}`}
                            onClick={() => {
                              setSource(r.id);
                              if (r.id === target) setTarget(source);
                            }}
                            data-testid={`button-source-${r.id.toLowerCase()}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{r.flag}</span>
                              <div>
                                <p className="text-sm font-medium">{r.label}</p>
                                <p className="text-[10px] text-muted-foreground">{r.desc}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-10 w-10 rounded-full p-0"
                        onClick={handleSwap}
                        data-testid="button-swap-corridors"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                      <span className="text-[10px] text-muted-foreground">Swap</span>
                    </div>

                    <div className="space-y-2 min-w-[200px]">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center">
                        Target Jurisdiction
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {REGIONS.map((r) => (
                          <button
                            key={r.id}
                            className={`rounded-lg border p-3 text-left transition-colors ${target === r.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted/30"} ${r.id === source ? "opacity-30 pointer-events-none" : ""}`}
                            onClick={() => setTarget(r.id)}
                            data-testid={`button-target-${r.id.toLowerCase()}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{r.flag}</span>
                              <div>
                                <p className="text-sm font-medium">{r.label}</p>
                                <p className="text-[10px] text-muted-foreground">{r.desc}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div
                  className="rounded-lg border p-3 bg-muted/30 text-center"
                  data-testid="stat-total-mappings"
                >
                  <Layers className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Total Mappings</p>
                  <p className="text-lg font-bold">{summary.totalMappings}</p>
                </div>
                <div
                  className="rounded-lg border p-3 bg-muted/30 text-center cursor-pointer hover:bg-emerald-500/5"
                  onClick={() => setFilter((f) => (f === "equivalent" ? "all" : "equivalent"))}
                  data-testid="stat-equivalent"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Equivalent</p>
                  <p className="text-lg font-bold text-emerald-600">{summary.equivalentCount}</p>
                </div>
                <div
                  className="rounded-lg border p-3 bg-muted/30 text-center cursor-pointer hover:bg-blue-500/5"
                  onClick={() => setFilter((f) => (f === "overlapping" ? "all" : "overlapping"))}
                  data-testid="stat-overlapping"
                >
                  <Link2 className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Overlapping</p>
                  <p className="text-lg font-bold text-blue-600">{summary.overlappingCount}</p>
                </div>
                <div
                  className="rounded-lg border p-3 bg-muted/30 text-center cursor-pointer hover:bg-red-500/5"
                  onClick={() => setFilter((f) => (f === "conflicting" ? "all" : "conflicting"))}
                  data-testid="stat-conflicting"
                >
                  <XCircle className="h-5 w-5 text-red-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Conflicts</p>
                  <p className="text-lg font-bold text-red-600">{summary.conflictingCount}</p>
                </div>
                <div
                  className="rounded-lg border p-3 bg-muted/30 text-center cursor-pointer hover:bg-amber-500/5"
                  onClick={() => setFilter((f) => (f === "gap" ? "all" : "gap"))}
                  data-testid="stat-gaps"
                >
                  <HelpCircle className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Gaps</p>
                  <p className="text-lg font-bold text-amber-600">{summary.gapCount}</p>
                </div>
              </div>

              {(summary.conflictingCount > 0 || summary.gapCount > 0) && (
                <div
                  className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3"
                  data-testid="card-action-plan"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <h3 className="font-semibold text-sm">
                          {summary.conflictingCount + summary.gapCount} items need remediation
                          before you can operate in {target === "EU" ? "the EU" : target}
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Address conflicts first — they block authorization. Gaps can run in
                        parallel.
                      </p>
                    </div>
                    <Link href="/compliance-autopilot">
                      <Button
                        size="sm"
                        className="shrink-0"
                        data-testid="button-create-action-plan"
                      >
                        <Zap className="h-3.5 w-3.5 mr-1.5" />
                        Open Remediation Plan
                      </Button>
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {summary.conflictingCount > 0 && (
                      <div
                        className="rounded-lg border border-red-500/20 bg-red-500/5 p-2.5 cursor-pointer hover:bg-red-500/10 transition-colors"
                        onClick={() => setFilter("conflicting")}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <XCircle className="h-3.5 w-3.5 text-red-500" />
                          <span className="text-xs font-semibold text-red-600">
                            {summary.conflictingCount} Conflicts — fix first
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Directly block authorization. Must be resolved before submission.
                        </p>
                      </div>
                    )}
                    {summary.gapCount > 0 && (
                      <div
                        className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 cursor-pointer hover:bg-amber-500/10 transition-colors"
                        onClick={() => setFilter("gap")}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-xs font-semibold text-amber-600">
                            {summary.gapCount} Gaps — build in parallel
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          New controls needed. Can run alongside conflict remediation.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground pt-1 border-t border-amber-500/20">
                    <FileCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>
                      <strong className="text-foreground">
                        {summary.equivalentCount + summary.overlappingCount} controls transfer
                      </strong>{" "}
                      — evidence from your {source} compliance work is reusable in{" "}
                      {target === "EU" ? "the EU" : target}.
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${summary.complexity === "high" ? "bg-red-500/10 text-red-600 border-red-500/30" : summary.complexity === "medium" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"}`}
                  >
                    Complexity: {summary.complexity}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    Est. {summary.estimatedWeeks} weeks
                  </Badge>
                  {(summary as any).readinessScore !== undefined && (
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-primary/10 text-primary border-primary/30 gap-1.5"
                      data-testid="badge-live-readiness"
                    >
                      <Activity className="h-3 w-3" />
                      Live Readiness: {(summary as any).readinessScore}%
                      <span className="opacity-70 text-[8px] uppercase">
                        ({(summary as any).status})
                      </span>
                    </Badge>
                  )}
                  {filter !== "all" && (
                    <Badge
                      variant="outline"
                      className="text-[10px] gap-1 cursor-pointer"
                      onClick={() => setFilter("all")}
                    >
                      Filtered: {filter} <XCircle className="h-3 w-3" />
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {mappings.length} control mapping{mappings.length !== 1 ? "s" : ""} shown
                </p>
              </div>

              <Card data-testid="card-control-mappings">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Globe className="h-5 w-5 text-blue-500" />
                    {summary.corridorName} — Control Mappings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {mappings.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">
                        No control mappings found for this corridor combination.
                      </p>
                    </div>
                  ) : (
                    mappings.map((mapping) => {
                      const isExpanded = expanded === mapping.controlId;
                      const rc = relationshipConfig(mapping.relationship);
                      const RelIcon = rc.icon;
                      const srcMeta = FRAMEWORK_METADATA[mapping.sourceFramework];
                      const tgtMeta = FRAMEWORK_METADATA[mapping.targetFramework];
                      return (
                        <div
                          key={mapping.controlId}
                          className={`rounded-lg border bg-card ${mapping.relationship === "conflicting" ? "border-red-500/30" : ""}`}
                          data-testid={`mapping-${mapping.controlId}`}
                        >
                          <button
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                            onClick={() => setExpanded(isExpanded ? null : mapping.controlId)}
                            data-testid={`button-expand-${mapping.controlId}`}
                          >
                            <RelIcon
                              className={`h-4 w-4 shrink-0 ${rc.cls.includes("emerald") ? "text-emerald-500" : rc.cls.includes("red") ? "text-red-500" : rc.cls.includes("amber") ? "text-amber-500" : "text-blue-500"}`}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{mapping.controlName}</p>
                              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <span>
                                  {srcMeta.flag} {srcMeta.shortName} {mapping.sourceRef}
                                </span>
                                <ArrowRight className="h-3 w-3" />
                                <span>
                                  {tgtMeta.flag} {tgtMeta.shortName} {mapping.targetRef}
                                </span>
                              </div>
                            </div>
                            <Badge variant="outline" className={`${rc.cls} text-[10px]`}>
                              {rc.label}
                            </Badge>
                            {mapping.evidenceReusable && (
                              <Badge
                                variant="outline"
                                className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px] gap-1"
                              >
                                <FileCheck className="h-3 w-3" /> Reusable
                              </Badge>
                            )}
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="border-t p-3 space-y-2 bg-muted/10">
                              <div
                                className="rounded-lg border bg-blue-500/5 p-2.5"
                                data-testid={`bridge-note-${mapping.controlId}`}
                              >
                                <div className="flex items-center gap-1.5 mb-1">
                                  <Globe className="h-3 w-3 text-blue-500" />
                                  <span className="text-[10px] font-semibold text-blue-600">
                                    Bridge Analysis
                                  </span>
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                  {mapping.bridgeNote}
                                </p>
                              </div>
                              {mapping.conflictDetail && (
                                <div
                                  className="rounded-lg border border-red-500/30 bg-red-500/5 p-2.5"
                                  data-testid={`conflict-detail-${mapping.controlId}`}
                                >
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <AlertTriangle className="h-3 w-3 text-red-500" />
                                    <span className="text-[10px] font-semibold text-red-600">
                                      Regulatory Conflict
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {mapping.conflictDetail}
                                  </p>
                                </div>
                              )}
                              <div
                                className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-2.5"
                                data-testid={`logic-trace-${mapping.controlId}`}
                              >
                                <div className="flex items-center gap-1.5 mb-1">
                                  <Zap className="h-3 w-3 text-violet-500" />
                                  <span className="text-[10px] font-semibold text-violet-600">
                                    Logic Trace (Recursive Citation)
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-[8px] ml-auto border-violet-500/30 text-violet-500"
                                  >
                                    {mapping.logicTrace.validation}
                                  </Badge>
                                </div>
                                <p className="text-[10px] font-mono text-violet-700 dark:text-violet-300 leading-relaxed break-all bg-violet-500/5 rounded p-1.5 border border-violet-500/10">
                                  {formatLogicTrace(mapping.logicTrace)}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                                <span>
                                  Evidence reusable:{" "}
                                  {mapping.evidenceReusable
                                    ? "✓ Yes — evidence from source framework transfers to target"
                                    : "✗ No — separate evidence required for each framework"}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gap-analysis" className="mt-4">
              <GapAnalysisDashboard />
            </TabsContent>

            <TabsContent value="bridge-lifecycle" className="mt-4">
              <CrossBorderLifecycleCard />
            </TabsContent>

            <TabsContent value="audit-package" className="mt-4">
              <AuditorProofEngine />
            </TabsContent>
          </Tabs>
        </div>

        {/* Contextual Griot Sidebar */}
        <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-6">
          <GriotContextPanel source={source} target={target} />

          <Card className="bg-muted/30 border-dashed">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
                Corridor Resources
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-tighter">
                  Regulatory Portals
                </p>
                <div className="flex flex-col gap-1.5">
                  <a
                    href="https://gdpr-info.eu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline flex items-center gap-1.5"
                  >
                    <Globe className="h-3 w-3" /> EU GDPR Legal Portal
                  </a>
                  <a
                    href="https://www.esma.europa.eu/sections/crypto-assets"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline flex items-center gap-1.5"
                  >
                    <Shield className="h-3 w-3" /> ESMA MiCA Framework
                  </a>
                  {source === "Africa" && (
                    <a
                      href="https://nitda.gov.ng/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1.5"
                    >
                      <Globe className="h-3 w-3" /> NITDA Regulatory Body
                    </a>
                  )}
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-muted-foreground/10">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-tighter">
                  Templates & Tools
                </p>
                <div className="flex flex-col gap-1.5">
                  <a
                    href="https://ec.europa.eu/info/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-scc_en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline flex items-center gap-1.5"
                  >
                    <FileCheck className="h-3 w-3" /> Official SCC Generator
                  </a>
                  <a
                    href="#"
                    className="text-xs text-muted-foreground/60 italic flex items-center gap-1.5 cursor-not-allowed"
                  >
                    <Copy className="h-3 w-3" /> NITDA Whitelist Procedure (Coming Soon)
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
