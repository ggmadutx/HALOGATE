import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Globe2,
  Network,
  ArrowLeftRight,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  ArrowRight,
  Building2,
  FileCheck,
  Zap,
  Star,
  Info,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  type PathwaySummary,
  type JurisdictionDisplay,
} from "@/lib/jurisdictionMesh";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function JurisdictionCard({ jurisdiction, onClick, selected }: {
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
        bridgeColors[jurisdiction.bridgeRole] || "border-border"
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
              jurisdiction.fatfStatus === "compliant" ? "bg-emerald-500" :
              jurisdiction.fatfStatus === "grey" ? "bg-amber-500" : "bg-red-500"
            )}
          />
          <span>FATF {jurisdiction.fatfStatus}</span>
        </div>
      </div>
    </button>
  );
}

function PathwayCard({ pathway, onClick }: {
  pathway: PathwaySummary;
  onClick: () => void;
}) {
  const originFlags: Record<string, string> = { us: "🇺🇸", eu: "🇪🇺", africa: "🌍" };
  const complexityColors = {
    low: "text-emerald-600 bg-emerald-50 border-emerald-200",
    medium: "text-amber-600 bg-amber-50 border-amber-200",
    high: "text-red-600 bg-red-50 border-red-200",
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
      </CardContent>
    </Card>
  );
}

function MeshTopologyDiagram({ onSelectJurisdiction }: {
  onSelectJurisdiction: (id: string) => void;
}) {
  const nodes = [
    { id: "US", x: 15, y: 50, color: "#3B82F6", flag: "🇺🇸", label: "US" },
    { id: "EU", x: 85, y: 50, color: "#8B5CF6", flag: "🇪🇺", label: "EU" },
    { id: "MU", x: 50, y: 20, color: "#10B981", flag: "🇲🇺", label: "Mauritius" },
    { id: "ZA", x: 50, y: 80, color: "#F59E0B", flag: "🇿🇦", label: "S. Africa" },
  ];

  const edges = [
    { from: "US", to: "MU", strength: "strong", label: "Bridge Partnership" },
    { from: "MU", to: "EU", strength: "direct", label: "GDPR Adequacy + VAITOS" },
    { from: "US", to: "ZA", strength: "moderate", label: "Bridge Partnership" },
    { from: "ZA", to: "EU", strength: "moderate", label: "G20/FSB + MiCA" },
    { from: "EU", to: "US", strength: "moderate", label: "Reg S + FinCEN" },
    { from: "US", to: "EU", strength: "nascent", label: "Direct (MiCA hard)" },
  ];

  const strengthStyle: Record<string, string> = {
    direct: "#10B981",
    strong: "#3B82F6",
    moderate: "#F59E0B",
    nascent: "#9CA3AF",
  };

  return (
    <div className="relative w-full aspect-[16/9] bg-muted/30 rounded-xl border overflow-hidden">
      <svg viewBox="0 0 100 60" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        {/* Draw edges */}
        {edges.map((edge, i) => {
          const from = nodes.find(n => n.id === edge.from)!;
          const to = nodes.find(n => n.id === edge.to)!;
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          return (
            <g key={i}>
              <line
                x1={`${from.x}%`} y1={`${from.y}%`}
                x2={`${to.x}%`} y2={`${to.y}%`}
                stroke={strengthStyle[edge.strength]}
                strokeWidth="0.4"
                strokeDasharray={edge.strength === "nascent" ? "1,1" : undefined}
                opacity="0.7"
              />
            </g>
          );
        })}
        {/* Draw nodes */}
        {nodes.map(node => (
          <g
            key={node.id}
            style={{ cursor: "pointer" }}
            onClick={() => onSelectJurisdiction(node.id)}
          >
            <circle
              cx={`${node.x}%`}
              cy={`${node.y}%`}
              r="4.5"
              fill="white"
              stroke={node.color}
              strokeWidth="0.8"
            />
            <text
              x={`${node.x}%`}
              y={`${node.y}%`}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="3.5"
            >
              {node.flag}
            </text>
            <text
              x={`${node.x}%`}
              y={`${node.y + 7}%`}
              textAnchor="middle"
              fontSize="2.2"
              fill={node.color}
              fontWeight="600"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      {/* Legend */}
      <div className="absolute bottom-2 right-2 bg-background/80 backdrop-blur rounded-lg p-2 text-[10px] space-y-1">
        {[
          { color: "#10B981", label: "Direct / Strong" },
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
// Main Page
// ---------------------------------------------------------------------------

export default function GlobalMarketAccessPage() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split("?")[1] || "");
  const defaultTab = urlParams.get("tab") || "overview";

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState<PathwaySummary | null>(null);

  const selectedJ = selectedJurisdiction
    ? JURISDICTION_DISPLAY.find(j => j.id === selectedJurisdiction)
    : null;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Globe2 className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Global Market Access</h1>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              US · EU · Africa
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm max-w-2xl">
            The three-way market connectivity mesh. US firms access EU markets via African bridge jurisdictions.
            EU MiCA-authorised CASPs reach US distribution. African VASPs gain international standing.
            Halogate is the compliance infrastructure connecting all three.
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="text-xs">
            <Globe2 className="h-3.5 w-3.5 mr-1.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="mesh" className="text-xs">
            <Network className="h-3.5 w-3.5 mr-1.5" />
            Mesh Topology
          </TabsTrigger>
          <TabsTrigger value="pathways" className="text-xs">
            <ArrowLeftRight className="h-3.5 w-3.5 mr-1.5" />
            Pathways
          </TabsTrigger>
          <TabsTrigger value="africa-bridge" className="text-xs">
            <Building2 className="h-3.5 w-3.5 mr-1.5" />
            Africa Bridge
          </TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Mesh diagram */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Network className="h-4 w-4 text-primary" />
                Jurisdiction Topology
              </h3>
              <MeshTopologyDiagram onSelectJurisdiction={setSelectedJurisdiction} />
              <p className="text-xs text-muted-foreground text-center">
                Click a jurisdiction to see details. Mauritius is the recommended bridge.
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
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">EU Relationship</p>
                      <p className="text-xs">{selectedJ.euRelationshipNote}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Strategic Value</p>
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
                        <div className={cn(
                          "h-2 w-2 rounded-full",
                          selectedJ.fatfStatus === "compliant" ? "bg-emerald-500" : "bg-amber-500"
                        )} />
                        <span>FATF {selectedJ.fatfStatus}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedJ.frameworks.map(f => (
                        <Badge key={f} variant="outline" className="text-xs">{f}</Badge>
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
                          <span><strong className="text-foreground">US wants in</strong> — but has no EU licensing knowledge or entity. African bridge solves this.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-purple-500 mt-0.5">🇪🇺</span>
                          <span><strong className="text-foreground">EU wants US marketing</strong> — MiCA-licensed CASPs have product but lack US distribution reach.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5">🌍</span>
                          <span><strong className="text-foreground">Africa has the bridge</strong> — Mauritius GDPR adequacy + VAITOS-MiCA alignment = the fastest EU licensing path from outside the EU.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-500 mt-0.5">⚡</span>
                          <span><strong className="text-foreground">Africa gains US notoriety</strong> — African VASPs listed on Halogate become sought-after partners commanding higher valuations.</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>

          {/* Quick pathway cards */}
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-primary" />
              Featured Pathways
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PATHWAY_SUMMARIES.map(p => (
                <PathwayCard
                  key={p.id}
                  pathway={p}
                  onClick={() => { setSelectedPathway(p); setActiveTab("pathways"); }}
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
                {JURISDICTION_DISPLAY.map(j => (
                  <JurisdictionCard
                    key={j.id}
                    jurisdiction={j}
                    onClick={() => setSelectedJurisdiction(j.id === selectedJurisdiction ? null : j.id)}
                    selected={selectedJurisdiction === j.id}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3">Licensing Edges</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {MESH_EDGES.map(edge => (
                <Card key={edge.id} className="text-xs">
                  <CardContent className="pt-3 pb-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-medium">
                        <span>{JURISDICTION_DISPLAY.find(j => j.id === edge.fromId)?.flag}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span>{JURISDICTION_DISPLAY.find(j => j.id === edge.toId)?.flag}</span>
                        <span className="text-muted-foreground">{edge.fromName} → {edge.toName}</span>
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
                {PATHWAY_SUMMARIES.map(p => (
                  <PathwayCard
                    key={p.id}
                    pathway={p}
                    onClick={() => setSelectedPathway(p)}
                  />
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
                          <Clock className="h-3 w-3 mr-1" />
                          ~{selectedPathway.totalEstimatedWeeks}w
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
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Why This Path</p>
                      <p className="text-sm">{selectedPathway.rationale}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Value Proposition</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">Origin firm:</span>
                          <span className="text-xs">{selectedPathway.valueForOriginFirm}</span>
                        </div>
                        {selectedPathway.valueForBridgeFirm && (
                          <div className="flex gap-2">
                            <span className="text-muted-foreground text-xs w-24 shrink-0">Bridge firm:</span>
                            <span className="text-xs">{selectedPathway.valueForBridgeFirm}</span>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">Target market:</span>
                          <span className="text-xs">{selectedPathway.valueForTargetMarket}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-muted-foreground text-xs w-24 shrink-0">Halogate:</span>
                          <span className="text-xs">{selectedPathway.valueForHalogate}</span>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1">
                        Start This Pathway
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        View Controls
                        <Shield className="h-3 w-3 ml-1" />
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

        {/* ── Africa Bridge Tab ─────────────────────────────────────────────── */}
        <TabsContent value="africa-bridge" className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3 mb-4">
            {[
              { label: "Mauritius", flag: "🇲🇺", role: "Primary Bridge", color: "emerald", note: "GDPR Adequate · VAITOS · IOSCO" },
              { label: "South Africa", flag: "🇿🇦", role: "Primary Bridge", color: "amber", note: "FSCA · G20 · FSB" },
              { label: "Kenya / Nigeria", flag: "🇰🇪🇳🇬", role: "Secondary Bridge", color: "blue", note: "CMA · SEC · Growing market" },
            ].map(({ label, flag, role, color, note }) => (
              <Card key={label} className={cn(
                "border-l-4",
                color === "emerald" && "border-l-emerald-500",
                color === "amber" && "border-l-amber-500",
                color === "blue" && "border-l-blue-500",
              )}>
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
                    { icon: CheckCircle2, color: "text-emerald-500", text: "EU GDPR adequacy decision — free EU↔Mauritius data flows" },
                    { icon: CheckCircle2, color: "text-emerald-500", text: "VAITOS Act controls structurally aligned with MiCA Articles 59-79" },
                    { icon: CheckCircle2, color: "text-emerald-500", text: "FSC bilateral MoU with EU NCAs (AMF, BaFin, MFSA)" },
                    { icon: CheckCircle2, color: "text-emerald-500", text: "IOSCO MMoU signatory — US SEC cooperation" },
                    { icon: CheckCircle2, color: "text-emerald-500", text: "FATF-compliant (removed from grey list 2021)" },
                    { icon: CheckCircle2, color: "text-emerald-500", text: "English common law jurisdiction familiar to US/UK counsel" },
                    { icon: Info, color: "text-blue-500", text: "Formal ESMA equivalence decision pending (expected 2025-2026)" },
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
                    { step: "1", title: "US firm establishes or partners with Mauritius FSC-licensed VASP", detail: "Genuine substance required — office, local director, MLRO. US provides technology and liquidity." },
                    { step: "2", title: "Mauritius entity completes MiCA alignment on Halogate", detail: "Governance, prudential, custody, ICT controls mapped to MiCA Articles 59-79." },
                    { step: "3", title: "MiCA Article 60 application to EU NCA", detail: "Mauritius FSC licence + control matrix + equivalence assessment submitted to target EU NCA." },
                    { step: "4", title: "ESMA registration & EU NCA notifications", detail: "Register on ESMA third-country CASP register. Notify each EU member state 30 days before commencing services." },
                    { step: "5", title: "EU operations begin", detail: "Mauritius entity serves EU professional clients. US firm drives marketing and technology. Both managed on Halogate." },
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
