import { useState, useMemo, useEffect } from "react";
import { useLocation, Link } from "wouter";
import {
  Globe2,
  Network,
  ArrowLeftRight,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Building2,
  FileCheck,
  Zap,
  Star,
  Info,
  Download,
  PlayCircle,
  BarChart3,
  Filter,
  Search,
  Compass,
  X,
  Plus,
  Minus,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  JURISDICTION_DISPLAY,
  PATHWAY_SUMMARIES,
  MESH_EDGES,
  MESH_VALUE_PROPOSITION,
  getPrimaryBridgeJurisdictions,
  getPathwaysByOrigin,
  getComplexityColor,
  getStrengthColor,
  getRegionLabel,
  getFrameworksForJurisdictions,
  getOverlappingFrameworks,
  getApplicablePathways,
  getEdgesBetweenJurisdictions,
  type PathwaySummary,
  type JurisdictionDisplay,
  type JurisdictionRegion,
} from "@/lib/jurisdictionMesh";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function JurisdictionCard({
  jurisdiction,
  onClick,
  selected,
}: {
  jurisdiction: JurisdictionDisplay;
  onClick: () => void;
  selected?: boolean;
}) {
  const bridgeColors: Record<string, string> = {
    primary_bridge: "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20",
    secondary_bridge: "border-amber-500 bg-amber-50 dark:bg-amber-950/20",
    us_gateway: "border-blue-500 bg-blue-50 dark:bg-blue-950/20",
    none: "border-purple-500 bg-purple-50 dark:bg-purple-950/20",
  };

  const bridgeLabels: Record<string, string> = {
    primary_bridge: "Primary Bridge",
    secondary_bridge: "Secondary Bridge",
    us_gateway: "US Gateway",
    none: "Target Market",
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-xl border-2 p-4 transition-all hover:shadow-md",
        selected ? "ring-2 ring-primary ring-offset-2" : "",
        bridgeColors[jurisdiction.bridgeRole] || "border-border",
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{jurisdiction.flag}</span>
          <div>
            <p className="font-semibold text-sm">{jurisdiction.name}</p>
            <p className="text-xs text-muted-foreground">{getRegionLabel(jurisdiction.region)}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          {bridgeLabels[jurisdiction.bridgeRole]}
        </Badge>
      </div>
      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          {jurisdiction.gdprAdequacy ? (
            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          ) : (
            <AlertCircle className="h-3 w-3 text-amber-500" />
          )}
          <span>GDPR {jurisdiction.gdprAdequacy ? "Adequate" : "SCCs Req."}</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              jurisdiction.fatfStatus === "compliant"
                ? "bg-emerald-500"
                : jurisdiction.fatfStatus === "grey"
                  ? "bg-amber-500"
                  : "bg-red-500",
            )}
          />
          <span>FATF {jurisdiction.fatfStatus}</span>
        </div>
      </div>
    </button>
  );
}

function PathwayCard({ pathway, onClick }: { pathway: PathwaySummary; onClick: () => void }) {
  const [, navigate] = useLocation();
  const originFlags: Record<string, string> = { us: "🇺🇸", eu: "🇪🇺", africa: "🌍" };
  const complexityColors = {
    low: "text-emerald-600 bg-emerald-50 border-emerald-200",
    medium: "text-amber-600 bg-amber-50 border-amber-200",
    high: "text-red-600 bg-red-50 border-red-200",
  };

  const regionMap: Record<string, string> = { us: "US", eu: "EU", africa: "Africa" };
  const sourceRegion = regionMap[pathway.originRegion] || "Africa";
  const targetRegion = pathway.targetMarket.includes("EU")
    ? "EU"
    : pathway.targetMarket.includes("US")
      ? "US"
      : pathway.targetMarket.includes("Africa")
        ? "Africa"
        : "International";

  const handleBridgeAnalysis = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/cross-border-bridge?source=${sourceRegion}&target=${targetRegion}`);
  };

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{originFlags[pathway.originRegion]}</span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-lg">🎯</span>
            </div>
            <CardTitle className="text-base">{pathway.name}</CardTitle>
            <CardDescription className="text-xs mt-1">{pathway.targetMarket}</CardDescription>
          </div>
          <Badge
            variant="outline"
            className={cn("text-xs capitalize", complexityColors[pathway.complexity])}
          >
            {pathway.complexity} complexity
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{pathway.description}</p>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>~{pathway.totalEstimatedWeeks} weeks</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <FileCheck className="h-3 w-3" />
            <span>{pathway.stepCount} steps</span>
          </div>
          {pathway.bridgeJurisdictions.length > 0 && (
            <div className="flex items-center gap-1 text-emerald-600">
              <Network className="h-3 w-3" />
              <span>via {pathway.bridgeJurisdictions.join(", ")}</span>
            </div>
          )}
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full mt-3 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
          onClick={handleBridgeAnalysis}
          data-testid={`button-bridge-${pathway.originRegion}-${targetRegion.toLowerCase()}`}
        >
          <ArrowLeftRight className="h-3 w-3" />
          Start Bridge Analysis
        </Button>
      </CardContent>
    </Card>
  );
}

function MeshTopologyDiagram({
  onSelectJurisdiction,
}: {
  onSelectJurisdiction: (id: string) => void;
}) {
  const nodes = [
    { id: "US", x: 10, y: 45, color: "#3B82F6", flag: "🇺🇸", label: "US" },
    { id: "EU", x: 90, y: 45, color: "#8B5CF6", flag: "🇪🇺", label: "EU" },
    { id: "MU", x: 65, y: 15, color: "#10B981", flag: "🇲🇺", label: "Mauritius" },
    { id: "ZA", x: 50, y: 85, color: "#F59E0B", flag: "🇿🇦", label: "S. Africa" },
    { id: "KE", x: 72, y: 75, color: "#EF4444", flag: "🇰🇪", label: "Kenya" },
    { id: "NG", x: 32, y: 20, color: "#06B6D4", flag: "🇳🇬", label: "Nigeria" },
    { id: "RW", x: 55, y: 50, color: "#A855F7", flag: "🇷🇼", label: "Rwanda" },
  ];

  const edges = [
    { from: "US", to: "MU", strength: "strong" },
    { from: "MU", to: "EU", strength: "direct" },
    { from: "US", to: "ZA", strength: "moderate" },
    { from: "ZA", to: "EU", strength: "moderate" },
    { from: "EU", to: "US", strength: "moderate" },
    { from: "US", to: "EU", strength: "nascent" },
    { from: "KE", to: "EU", strength: "moderate" },
    { from: "NG", to: "EU", strength: "moderate" },
    { from: "NG", to: "US", strength: "moderate" },
    { from: "ZA", to: "NG", strength: "strong" },
    { from: "RW", to: "MU", strength: "moderate" },
  ];

  const strengthStyle: Record<string, string> = {
    direct: "#10B981",
    strong: "#3B82F6",
    moderate: "#F59E0B",
    nascent: "#9CA3AF",
  };

  return (
    <div
      className="relative w-full aspect-[16/9] bg-muted/30 rounded-xl border overflow-hidden"
      data-testid="mesh-topology-diagram"
    >
      <div className="absolute top-2 left-2 bg-primary/10 backdrop-blur rounded-md px-2 py-1 text-[9px] font-medium text-primary border border-primary/20">
        AFRICA BRIDGE MESH
      </div>
      <svg viewBox="0 0 100 60" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect
          x="25%"
          y="8%"
          width="55%"
          height="82%"
          rx="3"
          ry="3"
          fill="none"
          stroke="#10B981"
          strokeWidth="0.15"
          strokeDasharray="1.5,1"
          opacity="0.4"
        />
        <text
          x="52%"
          y="6%"
          textAnchor="middle"
          fontSize="1.6"
          fill="#10B981"
          opacity="0.6"
          fontWeight="600"
        >
          AFRICA
        </text>
        {edges.map((edge, i) => {
          const from = nodes.find((n) => n.id === edge.from)!;
          const to = nodes.find((n) => n.id === edge.to)!;
          return (
            <g key={i}>
              <line
                x1={`${from.x}%`}
                y1={`${from.y}%`}
                x2={`${to.x}%`}
                y2={`${to.y}%`}
                stroke={strengthStyle[edge.strength]}
                strokeWidth={edge.strength === "direct" ? "0.6" : "0.35"}
                strokeDasharray={edge.strength === "nascent" ? "1,1" : undefined}
                opacity="0.6"
              />
            </g>
          );
        })}
        {nodes.map((node) => (
          <g
            key={node.id}
            style={{ cursor: "pointer" }}
            onClick={() => onSelectJurisdiction(node.id)}
            data-testid={`mesh-node-${node.id}`}
          >
            <circle
              cx={`${node.x}%`}
              cy={`${node.y}%`}
              r={
                node.id === "US" || node.id === "EU"
                  ? "5"
                  : node.id === "MU" || node.id === "ZA"
                    ? "4.5"
                    : "3.8"
              }
              fill="white"
              stroke={node.color}
              strokeWidth="0.8"
              filter="url(#glow)"
            />
            <text
              x={`${node.x}%`}
              y={`${node.y}%`}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={node.id === "US" || node.id === "EU" ? "4" : "3.2"}
            >
              {node.flag}
            </text>
            <text
              x={`${node.x}%`}
              y={`${node.y + (node.id === "US" || node.id === "EU" ? 8 : 7)}%`}
              textAnchor="middle"
              fontSize="2"
              fill={node.color}
              fontWeight="600"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="absolute bottom-2 right-2 bg-background/80 backdrop-blur rounded-lg p-2 text-[10px] space-y-1">
        {[
          { color: "#10B981", label: "Direct" },
          { color: "#3B82F6", label: "Strong" },
          { color: "#F59E0B", label: "Moderate" },
          { color: "#9CA3AF", label: "Nascent" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="h-0.5 w-4 rounded" style={{ backgroundColor: color }} />
            <span className="text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ValuePropositionCard({ target }: { target: "us" | "eu" | "africa" | "halogate" }) {
  const vp = MESH_VALUE_PROPOSITION[target];
  const icons = {
    us: "🇺🇸",
    eu: "🇪🇺",
    africa: "🌍",
    halogate: "⚡",
  };
  const colors = {
    us: "border-blue-200 dark:border-blue-800",
    eu: "border-purple-200 dark:border-purple-800",
    africa: "border-emerald-200 dark:border-emerald-800",
    halogate: "border-yellow-200 dark:border-yellow-800",
  };

  return (
    <Card className={cn("h-full", colors[target])}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="text-xl">{icons[target]}</span>
          {vp.headline}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">{vp.description}</p>
        <Button size="sm" variant="outline" className="w-full text-xs">
          {vp.callToAction}
          <ChevronRight className="h-3 w-3 ml-1" />
        </Button>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// "Where Do You Operate?" Interactive Entry (front door)
// ---------------------------------------------------------------------------

function WhereDoYouOperate({
  onNavigateTab,
  onSelectPathway,
}: {
  onNavigateTab: (tab: string) => void;
  onSelectPathway: (p: PathwaySummary) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleJurisdiction = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const frameworkData = useMemo(() => getFrameworksForJurisdictions(selectedIds), [selectedIds]);
  const overlapping = useMemo(() => getOverlappingFrameworks(selectedIds), [selectedIds]);
  const applicablePathways = useMemo(() => getApplicablePathways(selectedIds), [selectedIds]);
  const relevantEdges = useMemo(() => getEdgesBetweenJurisdictions(selectedIds), [selectedIds]);

  const totalFrameworks = useMemo(() => {
    const all = new Set<string>();
    frameworkData.forEach((j) => j.frameworks.forEach((f) => all.add(f)));
    return all.size;
  }, [frameworkData]);

  return (
    <Card
      className="border-2 border-primary/30 bg-gradient-to-br from-primary/[0.03] to-primary/[0.08]"
      data-testid="card-where-operate"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Globe2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Where does your company operate?</CardTitle>
            <CardDescription className="text-sm">
              Select every jurisdiction you operate in or plan to expand to. We'll show exactly
              which frameworks apply.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {JURISDICTION_DISPLAY.map((j) => {
            const isSelected = selectedIds.includes(j.id);
            const roleColors: Record<string, string> = {
              primary_bridge: "border-emerald-300 dark:border-emerald-700",
              secondary_bridge: "border-amber-300 dark:border-amber-700",
              us_gateway: "border-blue-300 dark:border-blue-700",
              none: "border-purple-300 dark:border-purple-700",
            };
            return (
              <button
                key={j.id}
                onClick={() => toggleJurisdiction(j.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary shadow-sm"
                    : cn(
                        "hover:border-primary/50 text-muted-foreground hover:text-foreground bg-background",
                        roleColors[j.bridgeRole],
                      ),
                )}
                data-testid={`jurisdiction-toggle-${j.id}`}
              >
                <span className="text-lg">{j.flag}</span>
                <span>{j.shortName}</span>
                {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>

        {selectedIds.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-background border p-3 text-center">
                <p className="text-2xl font-bold text-primary">{selectedIds.length}</p>
                <p className="text-xs text-muted-foreground">Jurisdictions</p>
              </div>
              <div className="rounded-xl bg-background border p-3 text-center">
                <p className="text-2xl font-bold text-amber-600">{totalFrameworks}</p>
                <p className="text-xs text-muted-foreground">Frameworks Apply</p>
              </div>
              <div className="rounded-xl bg-background border p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600">{overlapping.length}</p>
                <p className="text-xs text-muted-foreground">Shared Controls</p>
              </div>
            </div>

            <div className="space-y-3">
              {frameworkData.map((j) => (
                <div key={j.jurisdictionId} className="rounded-lg border bg-background p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-base">{j.flag}</span>
                    <span className="font-semibold text-sm">{j.jurisdictionName}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {j.frameworks.map((f) => (
                      <Badge
                        key={f}
                        variant="outline"
                        className={cn(
                          "text-xs",
                          overlapping.includes(f) &&
                            "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-400",
                        )}
                      >
                        {f}
                        {overlapping.includes(f) && <span className="ml-1 text-[9px]">shared</span>}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {relevantEdges.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Cross-Border Connections
                </h4>
                <div className="grid sm:grid-cols-2 gap-2">
                  {relevantEdges.map((edge) => (
                    <div
                      key={edge.id}
                      className="flex items-center gap-2 rounded-lg border bg-background p-2 text-xs"
                    >
                      <div
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: getStrengthColor(edge.strength) }}
                      />
                      <span className="font-medium">
                        {edge.fromName} → {edge.toName}
                      </span>
                      <span className="text-muted-foreground truncate">{edge.edgeType}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {applicablePathways.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Recommended Expansion Pathways
                </h4>
                <div className="grid sm:grid-cols-2 gap-2">
                  {applicablePathways.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectPathway(p);
                        onNavigateTab("pathways");
                      }}
                      className="text-left p-3 rounded-lg border bg-background hover:border-primary/50 hover:bg-accent/30 transition-all"
                      data-testid={`pathway-suggestion-${p.id}`}
                    >
                      <p className="text-xs font-semibold mb-1">{p.name}</p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> ~{p.totalEstimatedWeeks}w
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] capitalize h-4",
                            p.complexity === "low" && "text-emerald-600 border-emerald-200",
                            p.complexity === "medium" && "text-amber-600 border-amber-200",
                            p.complexity === "high" && "text-red-600 border-red-200",
                          )}
                        >
                          {p.complexity}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedIds.length > 0 ? (
              <div className="flex gap-2">
                <Link href="/compliance-autopilot" className="flex-1">
                  <Button className="w-full" data-testid="button-build-readiness-plan">
                    <Zap className="h-4 w-4 mr-2" />
                    Build My Readiness Plan
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => onNavigateTab("mesh")}
                  data-testid="button-explore-full-mesh"
                >
                  <Network className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                className="w-full"
                onClick={() => onNavigateTab("mesh")}
                data-testid="button-explore-full-mesh"
              >
                <Network className="h-4 w-4 mr-2" />
                Explore Full Jurisdiction Mesh
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Guided Entry (T005 — "I want to expand from X to Y")
// ---------------------------------------------------------------------------

function GuidedEntry({
  onSelectPathway,
  onNavigateTab,
}: {
  onSelectPathway: (p: PathwaySummary) => void;
  onNavigateTab: (tab: string) => void;
}) {
  const [originFilter, setOriginFilter] = useState<string>("all");
  const [complexityFilter, setComplexityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"weeks" | "complexity" | "steps">("weeks");

  const filtered = useMemo(() => {
    let results = [...PATHWAY_SUMMARIES];
    if (originFilter !== "all") results = results.filter((p) => p.originRegion === originFilter);
    if (complexityFilter !== "all")
      results = results.filter((p) => p.complexity === complexityFilter);
    if (sortBy === "weeks") results.sort((a, b) => a.totalEstimatedWeeks - b.totalEstimatedWeeks);
    else if (sortBy === "complexity") {
      const order = { low: 0, medium: 1, high: 2 };
      results.sort((a, b) => order[a.complexity] - order[b.complexity]);
    } else if (sortBy === "steps") results.sort((a, b) => a.stepCount - b.stepCount);
    return results;
  }, [originFilter, complexityFilter, sortBy]);

  const originFlags: Record<string, string> = { us: "🇺🇸 US", eu: "🇪🇺 EU", africa: "🌍 Africa" };

  return (
    <Card className="border-primary/20 bg-primary/[0.02]" data-testid="card-guided-entry">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" />
          Find Your Expansion Path
        </CardTitle>
        <CardDescription className="text-xs">
          Tell us where you are and where you want to go. We'll show the best regulatory pathway.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground font-medium">I'm expanding from</label>
            <Select value={originFilter} onValueChange={setOriginFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs" data-testid="select-origin-filter">
                <SelectValue placeholder="Any region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any region</SelectItem>
                <SelectItem value="us">🇺🇸 United States</SelectItem>
                <SelectItem value="eu">🇪🇺 European Union</SelectItem>
                <SelectItem value="africa">🌍 Africa</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground font-medium">Complexity</label>
            <Select value={complexityFilter} onValueChange={setComplexityFilter}>
              <SelectTrigger
                className="w-[140px] h-8 text-xs"
                data-testid="select-complexity-filter"
              >
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground font-medium">Sort by</label>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-[140px] h-8 text-xs" data-testid="select-sort-by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weeks">Fastest first</SelectItem>
                <SelectItem value="complexity">Easiest first</SelectItem>
                <SelectItem value="steps">Fewest steps</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No pathways match your criteria. Try broadening your filters.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  onSelectPathway(p);
                  onNavigateTab("pathways");
                }}
                className="text-left p-3 rounded-lg border hover:border-primary/50 hover:bg-accent/50 transition-all"
                data-testid={`guided-pathway-${p.id}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">{originFlags[p.originRegion]}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs font-medium">{p.targetMarket}</span>
                </div>
                <p className="text-xs font-semibold">{p.name}</p>
                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> ~{p.totalEstimatedWeeks}w
                  </span>
                  <span className="flex items-center gap-1">
                    <FileCheck className="h-3 w-3" /> {p.stepCount} steps
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] capitalize h-4",
                      p.complexity === "low" && "text-emerald-600 border-emerald-200",
                      p.complexity === "medium" && "text-amber-600 border-amber-200",
                      p.complexity === "high" && "text-red-600 border-red-200",
                    )}
                  >
                    {p.complexity}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Pathway Comparison Tool (T004)
// ---------------------------------------------------------------------------

function PathwayComparisonTab() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const togglePathway = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 4 ? [...prev, id] : prev,
    );
  };

  const selected = selectedIds
    .map((id) => PATHWAY_SUMMARIES.find((p) => p.id === id))
    .filter(Boolean) as PathwaySummary[];

  const originFlags: Record<string, string> = { us: "🇺🇸", eu: "🇪🇺", africa: "🌍" };
  const complexityScore: Record<string, number> = { low: 1, medium: 2, high: 3 };

  const comparisonRows: {
    label: string;
    getValue: (p: PathwaySummary) => string;
    highlight?: "lower-better" | "higher-better";
  }[] = [
    { label: "Target Market", getValue: (p) => p.targetMarket },
    {
      label: "Origin",
      getValue: (p) => `${originFlags[p.originRegion]} ${getRegionLabel(p.originRegion)}`,
    },
    {
      label: "Bridge Jurisdictions",
      getValue: (p) =>
        p.bridgeJurisdictions.length > 0 ? p.bridgeJurisdictions.join(", ") : "Direct (no bridge)",
    },
    {
      label: "Estimated Timeline",
      getValue: (p) => `~${p.totalEstimatedWeeks} weeks`,
      highlight: "lower-better",
    },
    {
      label: "Complexity",
      getValue: (p) => p.complexity.charAt(0).toUpperCase() + p.complexity.slice(1),
      highlight: "lower-better",
    },
    { label: "Steps Required", getValue: (p) => `${p.stepCount} steps`, highlight: "lower-better" },
    { label: "Value for Your Firm", getValue: (p) => p.valueForOriginFirm },
    { label: "Value for Target Market", getValue: (p) => p.valueForTargetMarket },
  ];

  const getBestValue = (row: (typeof comparisonRows)[0]) => {
    if (!row.highlight || selected.length < 2) return -1;
    const values = selected.map((p, i) => ({
      index: i,
      numeric:
        row.label === "Estimated Timeline"
          ? p.totalEstimatedWeeks
          : row.label === "Complexity"
            ? complexityScore[p.complexity]
            : row.label === "Steps Required"
              ? p.stepCount
              : 0,
    }));
    if (row.highlight === "lower-better") {
      const min = Math.min(...values.map((v) => v.numeric));
      return values.find((v) => v.numeric === min)?.index ?? -1;
    }
    return -1;
  };

  return (
    <div className="space-y-4" data-testid="pathway-comparison-tab">
      <div className="space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Select Pathways to Compare (up to 4)
        </h3>
        <div className="flex flex-wrap gap-2">
          {PATHWAY_SUMMARIES.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => togglePathway(p.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground",
                )}
                data-testid={`compare-toggle-${p.id}`}
              >
                {isSelected ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                <span>{originFlags[p.originRegion]}</span>
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {selected.length < 2 ? (
        <Card className="py-12">
          <CardContent className="flex flex-col items-center justify-center text-center text-muted-foreground">
            <BarChart3 className="h-8 w-8 opacity-30 mb-2" />
            <p className="text-sm">
              Select at least 2 pathways above to see a side-by-side comparison
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs" data-testid="comparison-table">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold text-muted-foreground w-40 sticky left-0 bg-card">
                    Criteria
                  </th>
                  {selected.map((p) => (
                    <th key={p.id} className="text-left p-3 font-semibold min-w-[200px]">
                      <div className="flex items-center gap-1.5">
                        <span>{originFlags[p.originRegion]}</span>
                        <span className="truncate">{p.name}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => {
                  const bestIdx = getBestValue(row);
                  return (
                    <tr key={row.label} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="p-3 font-medium text-muted-foreground sticky left-0 bg-card">
                        {row.label}
                      </td>
                      {selected.map((p, i) => (
                        <td
                          key={p.id}
                          className={cn("p-3", bestIdx === i && "text-emerald-600 font-semibold")}
                        >
                          {row.getValue(p)}
                          {bestIdx === i && (
                            <Badge
                              variant="outline"
                              className="ml-1.5 text-[9px] h-4 text-emerald-600 border-emerald-200"
                            >
                              Best
                            </Badge>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Export Pathway utility (T003)
// ---------------------------------------------------------------------------

function exportPathwayAsText(pathway: PathwaySummary) {
  const originLabels: Record<string, string> = {
    us: "United States",
    eu: "European Union",
    africa: "Africa",
  };
  const lines = [
    `PATHWAY: ${pathway.name}`,
    `${"=".repeat(60)}`,
    ``,
    `Target Market: ${pathway.targetMarket}`,
    `Origin: ${originLabels[pathway.originRegion]}`,
    `Bridge Jurisdictions: ${pathway.bridgeJurisdictions.length > 0 ? pathway.bridgeJurisdictions.join(", ") : "Direct (no bridge)"}`,
    `Estimated Timeline: ~${pathway.totalEstimatedWeeks} weeks`,
    `Complexity: ${pathway.complexity.charAt(0).toUpperCase() + pathway.complexity.slice(1)}`,
    `Steps: ${pathway.stepCount}`,
    ``,
    `DESCRIPTION`,
    `${"-".repeat(40)}`,
    pathway.description,
    ``,
    `RATIONALE`,
    `${"-".repeat(40)}`,
    pathway.rationale,
    ``,
    `VALUE PROPOSITION`,
    `${"-".repeat(40)}`,
    `For Origin Firm: ${pathway.valueForOriginFirm}`,
    pathway.valueForBridgeFirm ? `For Bridge Firm: ${pathway.valueForBridgeFirm}` : "",
    `For Target Market: ${pathway.valueForTargetMarket}`,
    `For Halogate: ${pathway.valueForHalogate}`,
    ``,
    `Generated by Halogate — ${new Date().toLocaleDateString()}`,
  ].filter(Boolean);

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `halogate-pathway-${pathway.id.toLowerCase()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function GlobalMarketAccessPage() {
  const validTabs = ["overview", "mesh", "pathways", "compare", "africa-bridge"];
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split("?")[1] || "");
  const rawTab = urlParams.get("tab") || "overview";
  const defaultTab = validTabs.includes(rawTab) ? rawTab : "overview";
  const defaultPathwayId = urlParams.get("pathway") || null;

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState<PathwaySummary | null>(
    defaultPathwayId ? PATHWAY_SUMMARIES.find((p) => p.id === defaultPathwayId) || null : null,
  );
  const [startedPathways, setStartedPathways] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: meshReadiness } = useQuery({
    queryKey: ["/api/compliance/mesh-readiness"],
    queryFn: () => apiRequest("GET", "/api/compliance/mesh-readiness").then((res) => res.json()),
  });

  const readinessScore = meshReadiness?.scores?.overallMesh || 0;

  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1] || "");
    const tab = params.get("tab") || "overview";
    const pathwayId = params.get("pathway") || null;
    if (validTabs.includes(tab) && tab !== activeTab) setActiveTab(tab);
    if (pathwayId) {
      const p = PATHWAY_SUMMARIES.find((pw) => pw.id === pathwayId);
      if (p) setSelectedPathway(p);
    }
  }, [location]);

  const selectedJ = selectedJurisdiction
    ? JURISDICTION_DISPLAY.find((j) => j.id === selectedJurisdiction)
    : null;

  const handleStartPathway = (pathway: PathwaySummary) => {
    setStartedPathways((prev) => [...prev, pathway.id]);
    toast({
      title: "Pathway Started",
      description: `"${pathway.name}" has been added to your compliance roadmap. Track progress in your Action Items.`,
    });
  };

  const handleExportPathway = (pathway: PathwaySummary) => {
    exportPathwayAsText(pathway);
    toast({
      title: "Pathway Exported",
      description: `"${pathway.name}" details downloaded for stakeholder review.`,
    });
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Globe2 className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              Jurisdiction Mapper
            </h1>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              {readinessScore}% Mesh Readiness
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Your company crosses borders. Select where you operate — we show exactly which
            frameworks apply, where they overlap, and the fastest path to compliance across every
            jurisdiction.
          </p>
        </div>
      </div>

      {/* Value Proposition Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ValuePropositionCard target="us" />
        <ValuePropositionCard target="eu" />
        <ValuePropositionCard target="africa" />
        <ValuePropositionCard target="halogate" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="text-xs" data-testid="tab-overview">
            <Globe2 className="h-3.5 w-3.5 mr-1.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="mesh" className="text-xs" data-testid="tab-mesh">
            <Network className="h-3.5 w-3.5 mr-1.5" />
            Mesh
          </TabsTrigger>
          <TabsTrigger value="pathways" className="text-xs" data-testid="tab-pathways">
            <ArrowLeftRight className="h-3.5 w-3.5 mr-1.5" />
            Pathways
          </TabsTrigger>
          <TabsTrigger value="compare" className="text-xs" data-testid="tab-compare">
            <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
            Compare
          </TabsTrigger>
          <TabsTrigger value="africa-bridge" className="text-xs" data-testid="tab-africa-bridge">
            <Building2 className="h-3.5 w-3.5 mr-1.5" />
            Africa Bridge
          </TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="overview" className="space-y-4">
          <WhereDoYouOperate onNavigateTab={setActiveTab} onSelectPathway={setSelectedPathway} />

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Network className="h-4 w-4 text-primary" />
                Jurisdiction Topology
              </h3>
              <MeshTopologyDiagram onSelectJurisdiction={setSelectedJurisdiction} />
              <p className="text-xs text-muted-foreground text-center">
                Click a jurisdiction to explore details. 7 jurisdictions mapped across US, EU, and
                Africa.
              </p>
            </div>

            {/* Selected jurisdiction detail or primer */}
            <div className="space-y-3">
              {selectedJ ? (
                <Card className="h-full">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <span className="text-2xl">{selectedJ.flag}</span>
                      {selectedJ.name}
                      {selectedJ.bridgeRole === "primary_bridge" && (
                        <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                          Primary Bridge
                        </Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        EU Relationship
                      </p>
                      <p className="text-xs">{selectedJ.euRelationshipNote}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        Strategic Value
                      </p>
                      <p className="text-xs">{selectedJ.strategicValue}</p>
                    </div>
                    <Separator />
                    <div className="flex gap-4 text-xs">
                      <div className="flex items-center gap-1">
                        {selectedJ.gdprAdequacy ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-amber-500" />
                        )}
                        <span>GDPR {selectedJ.gdprAdequacy ? "Adequate" : "SCCs Required"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div
                          className={cn(
                            "h-2 w-2 rounded-full",
                            selectedJ.fatfStatus === "compliant"
                              ? "bg-emerald-500"
                              : "bg-amber-500",
                          )}
                        />
                        <span>FATF {selectedJ.fatfStatus}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedJ.frameworks.map((f) => (
                        <Badge key={f} variant="outline" className="text-xs">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    The Strategic Logic
                  </h3>
                  <Card className="bg-muted/30">
                    <CardContent className="pt-4 space-y-2 text-sm">
                      <p className="font-medium">Why EU licensing is the universal connector:</p>
                      <ul className="space-y-2 text-xs text-muted-foreground list-none">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">🇺🇸</span>
                          <span>
                            <strong className="text-foreground">US wants in</strong> — but has no EU
                            licensing knowledge or entity. African bridge solves this.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-purple-500 mt-0.5">🇪🇺</span>
                          <span>
                            <strong className="text-foreground">EU wants US marketing</strong> —
                            MiCA-licensed CASPs have product but lack US distribution reach.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5">🌍</span>
                          <span>
                            <strong className="text-foreground">Africa has the bridge</strong> —
                            Mauritius GDPR adequacy + VAITOS-MiCA alignment = the fastest EU
                            licensing path from outside the EU.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-500 mt-0.5">⚡</span>
                          <span>
                            <strong className="text-foreground">Africa gains US notoriety</strong> —
                            African VASPs listed on Halogate become sought-after partners commanding
                            higher valuations.
                          </span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>

          <GuidedEntry onSelectPathway={setSelectedPathway} onNavigateTab={setActiveTab} />

          {/* Quick pathway cards */}
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-primary" />
              Featured Pathways
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PATHWAY_SUMMARIES.map((p) => (
                <PathwayCard
                  key={p.id}
                  pathway={p}
                  onClick={() => {
                    setSelectedPathway(p);
                    setActiveTab("pathways");
                  }}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ── Mesh Topology Tab ─────────────────────────────────────────────── */}
        <TabsContent value="mesh" className="space-y-4">
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-semibold text-sm">Jurisdiction Topology Map</h3>
              <MeshTopologyDiagram onSelectJurisdiction={setSelectedJurisdiction} />
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-sm">Jurisdictions</h3>
              <div className="space-y-2">
                {JURISDICTION_DISPLAY.map((j) => (
                  <JurisdictionCard
                    key={j.id}
                    jurisdiction={j}
                    onClick={() =>
                      setSelectedJurisdiction(j.id === selectedJurisdiction ? null : j.id)
                    }
                    selected={selectedJurisdiction === j.id}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3">Licensing Edges</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {MESH_EDGES.map((edge) => (
                <Card key={edge.id} className="text-xs">
                  <CardContent className="pt-3 pb-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-medium">
                        <span>{JURISDICTION_DISPLAY.find((j) => j.id === edge.fromId)?.flag}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span>{JURISDICTION_DISPLAY.find((j) => j.id === edge.toId)?.flag}</span>
                        <span className="text-muted-foreground">
                          {edge.fromName} → {edge.toName}
                        </span>
                      </div>
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: getStrengthColor(edge.strength) }}
                      />
                    </div>
                    <p className="text-muted-foreground font-medium">{edge.edgeType}</p>
                    <p className="text-muted-foreground/70">{edge.notes}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ── Pathways Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="pathways" className="space-y-4">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-sm">All Pathways</h3>
              <div className="space-y-2">
                {PATHWAY_SUMMARIES.map((p) => (
                  <PathwayCard key={p.id} pathway={p} onClick={() => setSelectedPathway(p)} />
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              {selectedPathway ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{selectedPathway.name}</CardTitle>
                        <CardDescription>{selectedPathway.targetMarket}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />~{selectedPathway.totalEstimatedWeeks}w
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs capitalize",
                            selectedPathway.complexity === "low" && "text-emerald-600",
                            selectedPathway.complexity === "medium" && "text-amber-600",
                            selectedPathway.complexity === "high" && "text-red-600",
                          )}
                        >
                          {selectedPathway.complexity}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                        Why This Path
                      </p>
                      <p className="text-sm">{selectedPathway.rationale}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                        Value Proposition
                      </p>
                      <div className="space-y-2 text-sm">
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">
                            Origin firm:
                          </span>
                          <span className="text-xs">{selectedPathway.valueForOriginFirm}</span>
                        </div>
                        {selectedPathway.valueForBridgeFirm && (
                          <div className="flex gap-2">
                            <span className="text-muted-foreground text-xs w-24 shrink-0">
                              Bridge firm:
                            </span>
                            <span className="text-xs">{selectedPathway.valueForBridgeFirm}</span>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">
                            Target market:
                          </span>
                          <span className="text-xs">{selectedPathway.valueForTargetMarket}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">
                            Halogate:
                          </span>
                          <span className="text-xs">{selectedPathway.valueForHalogate}</span>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-2">
                      {startedPathways.includes(selectedPathway.id) ? (
                        <Button
                          size="sm"
                          className="flex-1"
                          variant="outline"
                          disabled
                          data-testid="button-pathway-started"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />
                          In Progress
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleStartPathway(selectedPathway)}
                          data-testid="button-start-pathway"
                        >
                          <PlayCircle className="h-3 w-3 mr-1" />
                          Start Pathway
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleExportPathway(selectedPathway)}
                        data-testid="button-export-pathway"
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Export
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setActiveTab("compare")}
                        data-testid="button-compare-pathway"
                      >
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Compare Pathways
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        data-testid="button-view-controls"
                      >
                        <Shield className="h-3 w-3 mr-1" />
                        View Controls
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="h-full flex items-center justify-center text-center text-muted-foreground">
                  <div className="space-y-2">
                    <ArrowLeftRight className="h-8 w-8 mx-auto opacity-30" />
                    <p className="text-sm">Select a pathway to see details</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Compare Tab ────────────────────────────────────────────────── */}
        <TabsContent value="compare" className="space-y-4">
          <PathwayComparisonTab />
        </TabsContent>

        {/* ── Africa Bridge Tab ─────────────────────────────────────────────── */}
        <TabsContent value="africa-bridge" className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
            {[
              {
                label: "Mauritius",
                flag: "🇲🇺",
                role: "Primary Bridge",
                color: "emerald",
                note: "GDPR Adequate · VAITOS · IOSCO",
              },
              {
                label: "South Africa",
                flag: "🇿🇦",
                role: "Primary Bridge",
                color: "amber",
                note: "138+ CASP licences · G20 · POPIA",
              },
              {
                label: "Kenya",
                flag: "🇰🇪",
                role: "Secondary Bridge",
                color: "blue",
                note: "VASP Act 2025 · Dual-regulator · DPA",
              },
              {
                label: "Nigeria",
                flag: "🇳🇬",
                role: "Secondary Bridge",
                color: "cyan",
                note: "NDPA/GAID · SEC VASP · Largest market",
              },
              {
                label: "Rwanda",
                flag: "🇷🇼",
                role: "Secondary Bridge",
                color: "violet",
                note: "KIFC · Innovation hub · Pro-business",
              },
            ].map(({ label, flag, role, color, note }) => (
              <Card
                key={label}
                className={cn(
                  "border-l-4",
                  color === "emerald" && "border-l-emerald-500",
                  color === "amber" && "border-l-amber-500",
                  color === "blue" && "border-l-blue-500",
                  color === "cyan" && "border-l-cyan-500",
                  color === "violet" && "border-l-violet-500",
                )}
              >
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{flag}</span>
                    <div>
                      <p className="font-semibold text-sm">{label}</p>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{note}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {/* Mauritius detail */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  🇲🇺 Mauritius — The Prime Bridge
                  <Badge className="bg-emerald-100 text-emerald-700 text-xs">Recommended</Badge>
                </CardTitle>
                <CardDescription>VAITOS Act 2021 · FSC · EU GDPR Adequacy</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="space-y-1.5">
                  {[
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "EU GDPR adequacy decision — free EU↔Mauritius data flows",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "VAITOS Act controls structurally aligned with MiCA Articles 59-79",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "FSC bilateral MoU with EU NCAs (AMF, BaFin, MFSA)",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "IOSCO MMoU signatory — US SEC cooperation",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "FATF-compliant (removed from grey list 2021)",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      text: "English common law jurisdiction familiar to US/UK counsel",
                    },
                    {
                      icon: Info,
                      color: "text-blue-500",
                      text: "Formal ESMA equivalence decision pending (expected 2025-2026)",
                    },
                  ].map(({ icon: Icon, color, text }) => (
                    <div key={text} className="flex items-start gap-2 text-xs">
                      <Icon className={cn("h-3.5 w-3.5 shrink-0 mt-0.5", color)} />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
                <Button size="sm" className="w-full mt-2">
                  Start Mauritius VAITOS Compliance
                  <Zap className="h-3 w-3 ml-1" />
                </Button>
              </CardContent>
            </Card>

            {/* How it works */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">How the Bridge Works</CardTitle>
                <CardDescription>US firm + African bridge → EU market</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {[
                    {
                      step: "1",
                      title: "US firm establishes or partners with Mauritius FSC-licensed VASP",
                      detail:
                        "Genuine substance required — office, local director, MLRO. US provides technology and liquidity.",
                    },
                    {
                      step: "2",
                      title: "Mauritius entity completes MiCA alignment on Halogate",
                      detail:
                        "Governance, prudential, custody, ICT controls mapped to MiCA Articles 59-79.",
                    },
                    {
                      step: "3",
                      title: "MiCA Article 60 application to EU NCA",
                      detail:
                        "Mauritius FSC licence + control matrix + equivalence assessment submitted to target EU NCA.",
                    },
                    {
                      step: "4",
                      title: "ESMA registration & EU NCA notifications",
                      detail:
                        "Register on ESMA third-country CASP register. Notify each EU member state 30 days before commencing services.",
                    },
                    {
                      step: "5",
                      title: "EU operations begin",
                      detail:
                        "Mauritius entity serves EU professional clients. US firm drives marketing and technology. Both managed on Halogate.",
                    },
                  ].map(({ step, title, detail }) => (
                    <li key={step} className="flex gap-3 text-xs">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                        {step}
                      </div>
                      <div>
                        <p className="font-medium text-sm leading-tight">{title}</p>
                        <p className="text-muted-foreground mt-0.5">{detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
