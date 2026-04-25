import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  REGULATORY_FRAMEWORKS,
  type Framework,
  type FrameworkRegion,
  type BusinessType,
} from "@shared/regulatoryData";
import { Search, X, ChevronDown, ChevronUp, Star, Circle, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

type CoverageLevel = "full" | "partial" | "roadmap";
type FrameworkStatus = "in_effect" | "future" | "bill";

const COVERAGE_MAP: Record<string, CoverageLevel> = {
  soc2: "full",
  iso27001: "full",
  iso27701: "full",
  gdpr: "full",
  mica: "full",
  dora: "full",
  travel_rule: "full",
  vasp_licensing: "full",
  "ng-ndpa": "full",
  "za-popia": "full",
  "za-fsca": "full",
  "ng-sec-vasp": "full",
  "mu-vaitos": "full",
  ccpa: "partial",
  hipaa: "partial",
  eu_ai_act: "partial",
  "ke-dpa": "partial",
  "gh-dpa": "partial",
};

const BILL_FRAMEWORKS = new Set(["fit21", "us_ai_act"]);

function getStatus(fw: Framework): FrameworkStatus {
  if (BILL_FRAMEWORKS.has(fw.id)) return "bill";
  const effective = new Date(fw.effectiveDate);
  return effective <= new Date() ? "in_effect" : "future";
}

function getCoverage(id: string): CoverageLevel {
  return COVERAGE_MAP[id] ?? "roadmap";
}

const REGION_LABELS: Record<FrameworkRegion, string> = {
  global: "Global",
  us: "US Federal",
  "us-state": "US State",
  eu: "EU",
  uk: "UK",
  apac: "APAC",
  latam: "LatAm",
  mena: "MENA",
  africa: "Africa",
};

const REGION_COLORS: Record<FrameworkRegion, string> = {
  global: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  us: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  "us-state": "bg-blue-400/10 text-blue-600 dark:text-blue-300 border-blue-400/20",
  eu: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
  uk: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
  apac: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
  latam: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  mena: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
  africa: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
};

const CATEGORY_COLORS: Record<string, string> = {
  security: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  privacy: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
  financial: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  blockchain: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
  healthcare: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20",
  ai: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
};

const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  crypto_exchange: "Exchange",
  defi_protocol: "DeFi",
  nft_marketplace: "NFT",
  stablecoin_issuer: "Stablecoin",
  custodian: "Custodian",
  payment_processor: "Payments",
  healthcare_provider: "Healthcare",
  financial_institution: "Financial Inst.",
  technology_company: "Technology",
  data_processor: "Data Processor",
  ai_developer: "AI Developer",
  saas_provider: "SaaS",
  consulting: "Consulting",
  retail: "Retail",
  government_contractor: "Gov Contractor",
  fintech: "Fintech",
};

const DIGITAL_ASSET_TYPES: BusinessType[] = [
  "crypto_exchange",
  "custodian",
  "defi_protocol",
  "stablecoin_issuer",
  "payment_processor",
  "fintech",
];

function CoveragePill({ level }: { level: CoverageLevel }) {
  if (level === "full")
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400"
              data-testid="coverage-full"
            >
              <Star className="h-3.5 w-3.5 fill-cyan-500 text-cyan-500" />
              Covered
            </span>
          </TooltipTrigger>
          <TooltipContent>Halogate fully addresses this framework today</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  if (level === "partial")
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400"
              data-testid="coverage-partial"
            >
              <CircleDot className="h-3.5 w-3.5 text-amber-500" />
              Partial
            </span>
          </TooltipTrigger>
          <TooltipContent>Halogate partially addresses this framework</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
            data-testid="coverage-roadmap"
          >
            <Circle className="h-3.5 w-3.5" />
            Roadmap
          </span>
        </TooltipTrigger>
        <TooltipContent>Planned for a future Halogate release</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function StatusPill({ status }: { status: FrameworkStatus }) {
  if (status === "in_effect")
    return (
      <span
        className="inline-flex items-center gap-1 text-xs font-medium"
        data-testid="status-in-effect"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-emerald-700 dark:text-emerald-400">In Effect</span>
      </span>
    );
  if (status === "future")
    return (
      <span
        className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400"
        data-testid="status-future"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Upcoming
      </span>
    );
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500"
      data-testid="status-bill"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Active Bill
    </span>
  );
}

function ExpandedRow({ fw }: { fw: Framework }) {
  return (
    <tr className="bg-muted/30 dark:bg-muted/10">
      <td colSpan={7} className="px-6 pb-4 pt-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
              Description
            </p>
            <p className="text-sm text-foreground leading-relaxed">{fw.description}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
              Key Requirements
            </p>
            <ul className="space-y-1">
              {fw.keyRequirements.slice(0, 5).map((req, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                  <span className="mt-1 h-1 w-1 rounded-full bg-cyan-500 shrink-0" />
                  {req}
                </li>
              ))}
              {fw.keyRequirements.length > 5 && (
                <li className="text-xs text-muted-foreground pl-2.5">
                  +{fw.keyRequirements.length - 5} more
                </li>
              )}
            </ul>
          </div>
        </div>
        {fw.maxPenalty && (
          <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Max Penalty:
            </span>
            <span className="text-xs font-medium text-red-600 dark:text-red-400">
              {fw.maxPenalty}
            </span>
            {fw.enforcementBody && (
              <>
                <span className="text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">
                  Enforced by {fw.enforcementBody}
                </span>
              </>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

const ALL_REGIONS: Array<FrameworkRegion | "all"> = [
  "all",
  "global",
  "us",
  "us-state",
  "eu",
  "africa",
  "uk",
  "apac",
];
const ALL_CATEGORIES = [
  "all",
  "security",
  "privacy",
  "blockchain",
  "financial",
  "ai",
  "healthcare",
] as const;
const ALL_COVERAGE: Array<CoverageLevel | "all"> = ["all", "full", "partial", "roadmap"];
const ALL_STATUSES: Array<FrameworkStatus | "all"> = ["all", "in_effect", "future", "bill"];

export default function ComplianceCoverageMatrix() {
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<FrameworkRegion | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [coverageFilter, setCoverageFilter] = useState<CoverageLevel | "all">("all");
  const [statusFilter, setStatusFilter] = useState<FrameworkStatus | "all">("all");
  const [activityFilter, setActivityFilter] = useState<BusinessType | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const enriched = useMemo(
    () =>
      REGULATORY_FRAMEWORKS.map((fw) => ({
        ...fw,
        status: getStatus(fw),
        coverage: getCoverage(fw.id),
      })),
    [],
  );

  const filtered = useMemo(
    () =>
      enriched.filter((fw) => {
        if (regionFilter !== "all" && fw.region !== regionFilter) return false;
        if (categoryFilter !== "all" && fw.category !== categoryFilter) return false;
        if (coverageFilter !== "all" && fw.coverage !== coverageFilter) return false;
        if (statusFilter !== "all" && fw.status !== statusFilter) return false;
        if (
          activityFilter !== "all" &&
          !fw.applicableBusinessTypes.includes(activityFilter as BusinessType)
        )
          return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            !fw.name.toLowerCase().includes(q) &&
            !fw.shortName.toLowerCase().includes(q) &&
            !fw.description.toLowerCase().includes(q)
          )
            return false;
        }
        return true;
      }),
    [enriched, regionFilter, categoryFilter, coverageFilter, statusFilter, activityFilter, search],
  );

  const stats = useMemo(
    () => ({
      total: enriched.length,
      inEffect: enriched.filter((f) => f.status === "in_effect").length,
      fullCoverage: enriched.filter((f) => f.coverage === "full").length,
      jurisdictions: new Set(enriched.map((f) => f.region)).size,
    }),
    [enriched],
  );

  const hasActiveFilters =
    regionFilter !== "all" ||
    categoryFilter !== "all" ||
    coverageFilter !== "all" ||
    statusFilter !== "all" ||
    activityFilter !== "all" ||
    search !== "";

  function resetFilters() {
    setRegionFilter("all");
    setCategoryFilter("all");
    setCoverageFilter("all");
    setStatusFilter("all");
    setActivityFilter("all");
    setSearch("");
  }

  return (
    <div className="space-y-6">
      <Card className="border border-border/70 bg-card/95 shadow-sm">
        <CardContent className="p-5 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Regulatory coverage
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                Halogate AI Law Matrix
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Real-time coverage map across jurisdictions, law status, and Halogate’s current
                product support.
              </p>
            </div>
            <div className="rounded-2xl border bg-muted/40 px-4 py-3 text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Current scope</p>
              <p className="text-sm font-semibold text-foreground">Digital asset compliance</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Frameworks Tracked", value: stats.total },
              { label: "In Effect Now", value: stats.inEffect },
              { label: "Fully Covered", value: stats.fullCoverage },
              { label: "Jurisdictions", value: stats.jurisdictions },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border bg-background/80 p-4 shadow-sm">
                <p className="text-3xl font-semibold tracking-tight text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wide">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Coverage:</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 fill-cyan-500 text-cyan-500" /> Halogate addresses this today
            </span>
            <span className="inline-flex items-center gap-1">
              <CircleDot className="h-3 w-3 text-amber-500" /> Partially addressed
            </span>
            <span className="inline-flex items-center gap-1">
              <Circle className="h-3 w-3 text-muted-foreground" /> Planned roadmap feature
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="rounded-2xl border bg-card/95 p-4 space-y-3 shadow-sm">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search frameworks, regulations, jurisdictions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-matrix-search"
          />
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2">
          {/* Region */}
          <div className="flex flex-wrap gap-1">
            {ALL_REGIONS.map((r) => (
              <button
                key={r}
                data-testid={`filter-region-${r}`}
                onClick={() => setRegionFilter(r)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors",
                  regionFilter === r
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
                )}
              >
                {r === "all" ? "All Regions" : REGION_LABELS[r as FrameworkRegion]}
              </button>
            ))}
          </div>

          <div className="w-px bg-border" />

          {/* Category */}
          <div className="flex flex-wrap gap-1">
            {ALL_CATEGORIES.map((c) => (
              <button
                key={c}
                data-testid={`filter-category-${c}`}
                onClick={() => setCategoryFilter(c)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors capitalize",
                  categoryFilter === c
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
                )}
              >
                {c === "all" ? "All Types" : c === "blockchain" ? "Crypto/Blockchain" : c}
              </button>
            ))}
          </div>

          <div className="w-px bg-border" />

          {/* Coverage */}
          <div className="flex flex-wrap gap-1">
            {ALL_COVERAGE.map((c) => (
              <button
                key={c}
                data-testid={`filter-coverage-${c}`}
                onClick={() => setCoverageFilter(c)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors capitalize",
                  coverageFilter === c
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
                )}
              >
                {c === "all" ? "All Coverage" : c}
              </button>
            ))}
          </div>

          <div className="w-px bg-border" />

          {/* Status */}
          <div className="flex flex-wrap gap-1">
            {ALL_STATUSES.map((s) => (
              <button
                key={s}
                data-testid={`filter-status-${s}`}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors",
                  statusFilter === s
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
                )}
              >
                {s === "all"
                  ? "All Status"
                  : s === "in_effect"
                    ? "In Effect"
                    : s === "future"
                      ? "Upcoming"
                      : "Active Bill"}
              </button>
            ))}
          </div>

          <div className="w-px bg-border" />

          {/* Activity type */}
          <div className="flex flex-wrap gap-1">
            <button
              data-testid="filter-activity-all"
              onClick={() => setActivityFilter("all")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors",
                activityFilter === "all"
                  ? "bg-cyan-500 text-white border-cyan-500"
                  : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
              )}
            >
              All Activities
            </button>
            {DIGITAL_ASSET_TYPES.map((t) => (
              <button
                key={t}
                data-testid={`filter-activity-${t}`}
                onClick={() => setActivityFilter(t)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium border transition-colors",
                  activityFilter === t
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "bg-background text-muted-foreground border-border hover:border-cyan-500/50",
                )}
              >
                {BUSINESS_TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 gap-1 text-xs text-muted-foreground"
              data-testid="button-reset-filters"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filtered.length}</span> of{" "}
          {enriched.length} frameworks
        </p>
      </div>

      {/* Matrix Table */}
      <div className="rounded-2xl border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/60">
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide w-32">
                  Jurisdiction
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                  Framework / Law
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide w-28">
                  Status
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide w-28">
                  Coverage
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide w-36">
                  Category
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                  Activity Types
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wide w-10" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No frameworks match your current filters.
                  </td>
                </tr>
              )}
              {filtered.map((fw, i) => {
                const isExpanded = expandedId === fw.id;
                return [
                  <tr
                    key={fw.id}
                    data-testid={`row-framework-${fw.id}`}
                    className={cn(
                      "border-b transition-colors cursor-pointer",
                      i % 2 === 0 ? "bg-background" : "bg-muted/20",
                      isExpanded ? "bg-cyan-500/5 dark:bg-cyan-500/10" : "hover:bg-muted/40",
                    )}
                    onClick={() => setExpandedId(isExpanded ? null : fw.id)}
                  >
                    {/* Jurisdiction */}
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border",
                          REGION_COLORS[fw.region],
                        )}
                        data-testid={`badge-region-${fw.id}`}
                      >
                        {REGION_LABELS[fw.region]}
                      </span>
                    </td>

                    {/* Framework name */}
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-semibold text-foreground">{fw.shortName}</span>
                        <span className="text-muted-foreground ml-2 text-xs hidden lg:inline">
                          {fw.name}
                        </span>
                      </div>
                      {fw.enforcementBody && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[280px]">
                          {fw.enforcementBody}
                        </p>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <StatusPill status={fw.status} />
                    </td>

                    {/* Coverage */}
                    <td className="px-4 py-3">
                      <CoveragePill level={fw.coverage} />
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border capitalize",
                          CATEGORY_COLORS[fw.category] ??
                            "bg-muted text-muted-foreground border-border",
                        )}
                        data-testid={`badge-category-${fw.id}`}
                      >
                        {fw.category === "blockchain" ? "Crypto/Blockchain" : fw.category}
                      </span>
                    </td>

                    {/* Activity types */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {fw.applicableBusinessTypes
                          .filter((t) => DIGITAL_ASSET_TYPES.includes(t))
                          .slice(0, 3)
                          .map((t) => (
                            <span
                              key={t}
                              className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border"
                            >
                              {BUSINESS_TYPE_LABELS[t]}
                            </span>
                          ))}
                        {fw.applicableBusinessTypes.filter((t) => DIGITAL_ASSET_TYPES.includes(t))
                          .length > 3 && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                            +
                            {fw.applicableBusinessTypes.filter((t) =>
                              DIGITAL_ASSET_TYPES.includes(t),
                            ).length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Expand */}
                    <td className="px-4 py-3">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </td>
                  </tr>,
                  isExpanded && <ExpandedRow key={`${fw.id}-expanded`} fw={fw} />,
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center pb-2">
        Coverage reflects Halogate platform capabilities as of April 2026. Regulatory data sourced
        from official government publications.
      </p>
    </div>
  );
}
