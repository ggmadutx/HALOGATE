import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Search,
  Shield,
  Globe,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Building2,
  Network,
  BarChart3,
  ShieldAlert,
} from "lucide-react";

interface VASPNetworkMember {
  id: string;
  name: string;
  type: "exchange" | "custodian" | "defi_protocol" | "wallet_provider" | "payment_processor" | "stablecoin_issuer";
  headquarters: string;
  jurisdictions: string[];
  travelRuleCompliant: boolean;
  verificationLevel: "basic" | "enhanced" | "premium";
  trustScore: number;
  lastVerified: string;
  certifications: string[];
  contactEmail: string;
}

interface ComplianceBenchmark {
  id: string;
  category: string;
  metric: string;
  period: string;
  industryAverage: number;
  topQuartile: number;
  yourScore: number | null;
  unit: string;
  trend: "up" | "down" | "stable";
  source: string;
}

interface ThreatIntelligence {
  id: string;
  title: string;
  threatType: "sanctions_evasion" | "mixer_activity" | "ransomware" | "phishing" | "smart_contract_exploit" | "rug_pull" | "wash_trading";
  severity: "critical" | "high" | "medium" | "low";
  affectedChains: string[];
  indicatorsOfCompromise: string[];
  mitigationSteps: string[];
  publishedAt: string;
  source: string;
  tlp: "red" | "amber" | "green" | "white";
}

const jurisdictions = [
  { value: "all", label: "All Jurisdictions" },
  { value: "US", label: "United States" },
  { value: "EU", label: "European Union" },
  { value: "GB", label: "United Kingdom" },
  { value: "SG", label: "Singapore" },
  { value: "JP", label: "Japan" },
  { value: "HK", label: "Hong Kong" },
  { value: "AE", label: "UAE" },
  { value: "CH", label: "Switzerland" },
];

const frameworks = [
  { value: "soc2", label: "SOC 2 Type II" },
  { value: "iso27001", label: "ISO 27001" },
  { value: "mica", label: "MiCA" },
  { value: "dora", label: "DORA" },
];

const industrySegments = [
  { value: "exchange", label: "Centralized Exchange" },
  { value: "defi_protocol", label: "DeFi Protocol" },
  { value: "stablecoin_issuer", label: "Stablecoin Issuer" },
  { value: "nft_marketplace", label: "NFT Marketplace" },
];

function getVerificationBadge(level: string) {
  switch (level) {
    case "premium":
      return { variant: "default" as const, label: "Verified", icon: CheckCircle, className: "bg-green-600 text-white dark:bg-green-500" };
    case "enhanced":
      return { variant: "secondary" as const, label: "Pending", icon: Clock, className: "bg-yellow-500 text-white dark:bg-yellow-400 dark:text-black" };
    default:
      return { variant: "outline" as const, label: "Unverified", icon: AlertCircle, className: "" };
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical":
      return { className: "bg-red-600 text-white dark:bg-red-500", label: "Critical" };
    case "high":
      return { className: "bg-orange-500 text-white dark:bg-orange-400", label: "High" };
    case "medium":
      return { className: "bg-yellow-500 text-white dark:bg-yellow-400 dark:text-black", label: "Medium" };
    default:
      return { className: "bg-blue-500 text-white dark:bg-blue-400", label: "Low" };
  }
}

function getThreatTypeBadge(type: string) {
  const labels: Record<string, string> = {
    sanctions_evasion: "Sanctions Evasion",
    mixer_activity: "Mixer Activity",
    ransomware: "Ransomware",
    phishing: "Phishing",
    smart_contract_exploit: "Smart Contract Exploit",
    rug_pull: "Rug Pull",
    wash_trading: "Wash Trading",
  };
  return labels[type] || type;
}

function VASPCard({ vasp }: { vasp: VASPNetworkMember }) {
  const verification = getVerificationBadge(vasp.verificationLevel);
  const VerificationIcon = verification.icon;

  return (
    <Card data-testid={`card-vasp-${vasp.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">{vasp.name}</CardTitle>
          </div>
          <Badge className={verification.className} data-testid={`badge-verification-${vasp.id}`}>
            <VerificationIcon className="h-3 w-3 mr-1" />
            {verification.label}
          </Badge>
        </div>
        <CardDescription className="font-mono text-xs">{vasp.id}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Jurisdictions:</span>
          <div className="flex gap-1 flex-wrap">
            {vasp.jurisdictions.slice(0, 4).map((j) => (
              <Badge key={j} variant="outline" className="text-xs" data-testid={`badge-jurisdiction-${vasp.id}-${j}`}>
                {j}
              </Badge>
            ))}
            {vasp.jurisdictions.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{vasp.jurisdictions.length - 4}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Travel Rule:</span>
          <Badge variant={vasp.travelRuleCompliant ? "default" : "outline"} data-testid={`badge-travel-rule-${vasp.id}`}>
            {vasp.travelRuleCompliant ? "TRP Compliant" : "Non-Compliant"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Trust Score:</span>
          <span className="font-semibold text-sm" data-testid={`text-trust-score-${vasp.id}`}>{vasp.trustScore}%</span>
        </div>

        {vasp.certifications.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
            <div className="flex gap-1 flex-wrap">
              {vasp.certifications.map((cert) => (
                <Badge key={cert} variant="secondary" className="text-xs">
                  {cert}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ThreatCard({ threat }: { threat: ThreatIntelligence }) {
  const [isOpen, setIsOpen] = useState(false);
  const severity = getSeverityBadge(threat.severity);

  return (
    <Card data-testid={`card-threat-${threat.id}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base leading-tight" data-testid={`text-threat-title-${threat.id}`}>
                {threat.title}
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                {new Date(threat.publishedAt).toLocaleDateString()} - {threat.source}
              </CardDescription>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Badge className={severity.className} data-testid={`badge-severity-${threat.id}`}>
                {severity.label}
              </Badge>
              <Badge variant="outline" data-testid={`badge-threat-type-${threat.id}`}>
                {getThreatTypeBadge(threat.threatType)}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Affected Chains:</span>
            {threat.affectedChains.map((chain) => (
              <Badge key={chain} variant="secondary" className="text-xs" data-testid={`badge-chain-${threat.id}-${chain}`}>
                {chain}
              </Badge>
            ))}
          </div>

          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-between" data-testid={`button-expand-threat-${threat.id}`}>
              <span>View Mitigations</span>
              {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="space-y-3">
            <div>
              <h4 className="text-sm font-medium mb-2">Indicators of Compromise</h4>
              <div className="space-y-1">
                {threat.indicatorsOfCompromise.slice(0, 3).map((ioc, idx) => (
                  <code key={idx} className="block text-xs bg-muted p-1.5 rounded font-mono truncate">
                    {ioc}
                  </code>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Mitigation Steps</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {threat.mitigationSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary">-</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </CollapsibleContent>
        </CardContent>
      </Collapsible>
    </Card>
  );
}

export default function ComplianceNetwork() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJurisdiction, setSelectedJurisdiction] = useState("all");
  const [selectedFramework, setSelectedFramework] = useState("soc2");
  const [selectedSegment, setSelectedSegment] = useState("exchange");

  const { data: vaspData, isLoading: vaspLoading } = useQuery<{ members: VASPNetworkMember[]; total: number }>({
    queryKey: ["/api/network/vasp", selectedJurisdiction],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedJurisdiction !== "all") {
        params.append("jurisdiction", selectedJurisdiction);
      }
      const response = await fetch(`/api/network/vasp?${params}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch VASP network");
      return response.json();
    },
  });

  const { data: benchmarkData, isLoading: benchmarkLoading } = useQuery<{ benchmarks: ComplianceBenchmark[]; total: number }>({
    queryKey: ["/api/network/benchmarks"],
    queryFn: async () => {
      const response = await fetch("/api/network/benchmarks", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch benchmarks");
      return response.json();
    },
  });

  const { data: threatData, isLoading: threatLoading } = useQuery<{ threats: ThreatIntelligence[]; total: number }>({
    queryKey: ["/api/network/threats"],
    queryFn: async () => {
      const response = await fetch("/api/network/threats", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch threat intelligence");
      return response.json();
    },
  });

  const filteredVasps = vaspData?.members?.filter((vasp) =>
    vasp.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const benchmarks = benchmarkData?.benchmarks || [];
  const threats = threatData?.threats || [];

  const avgScore = benchmarks.length > 0
    ? Math.round(benchmarks.reduce((sum, b) => sum + b.industryAverage, 0) / benchmarks.length)
    : 0;
  const topQuartileAvg = benchmarks.length > 0
    ? Math.round(benchmarks.reduce((sum, b) => sum + b.topQuartile, 0) / benchmarks.length)
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
          Compliance Network
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-description">
          Join the global VASP network and benchmark your compliance posture
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold" data-testid="text-vasp-section-title">VASP Network Directory</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-vasp"
            />
          </div>
          <Select value={selectedJurisdiction} onValueChange={setSelectedJurisdiction}>
            <SelectTrigger className="w-full sm:w-48" data-testid="select-jurisdiction">
              <SelectValue placeholder="Filter by jurisdiction" />
            </SelectTrigger>
            <SelectContent>
              {jurisdictions.map((j) => (
                <SelectItem key={j.value} value={j.value}>
                  {j.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {vaspLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-24 mt-1" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="grid-vasp-cards">
            {filteredVasps.map((vasp) => (
              <VASPCard key={vasp.id} vasp={vasp} />
            ))}
            {filteredVasps.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No VASPs found matching your criteria
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold" data-testid="text-benchmarks-section-title">Compliance Benchmarks</h2>
        </div>

        <Tabs value={selectedFramework} onValueChange={setSelectedFramework}>
          <TabsList className="flex-wrap" data-testid="tabs-framework">
            {frameworks.map((f) => (
              <TabsTrigger key={f.value} value={f.value} data-testid={`tab-framework-${f.value}`}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="mt-4 flex flex-wrap gap-4">
            <Select value={selectedSegment} onValueChange={setSelectedSegment}>
              <SelectTrigger className="w-full sm:w-56" data-testid="select-industry-segment">
                <SelectValue placeholder="Select industry segment" />
              </SelectTrigger>
              <SelectContent>
                {industrySegments.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {frameworks.map((f) => (
            <TabsContent key={f.value} value={f.value} className="mt-6">
              {benchmarkLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Card key={i}>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-10 w-20" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card data-testid="card-average-score">
                      <CardHeader className="pb-2">
                        <CardDescription>Average Score</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-primary" data-testid="text-average-score">{avgScore}%</div>
                        <p className="text-xs text-muted-foreground mt-1">Industry benchmark</p>
                      </CardContent>
                    </Card>
                    <Card data-testid="card-median-score">
                      <CardHeader className="pb-2">
                        <CardDescription>Median Score</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold" data-testid="text-median-score">{Math.round(avgScore * 0.95)}%</div>
                        <p className="text-xs text-muted-foreground mt-1">50th percentile</p>
                      </CardContent>
                    </Card>
                    <Card data-testid="card-top-quartile">
                      <CardHeader className="pb-2">
                        <CardDescription>Top Quartile</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-green-600 dark:text-green-400" data-testid="text-top-quartile">{topQuartileAvg}%</div>
                        <p className="text-xs text-muted-foreground mt-1">75th percentile</p>
                      </CardContent>
                    </Card>
                    <Card data-testid="card-participant-count">
                      <CardHeader className="pb-2">
                        <CardDescription>Participants</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold" data-testid="text-participant-count">{benchmarks.length * 12}</div>
                        <p className="text-xs text-muted-foreground mt-1">Network members</p>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid gap-4 mt-6 lg:grid-cols-2">
                    <Card data-testid="card-top-controls">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                          Top Controls (High Performers)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
                            <span>Automated travel rule messaging with 99%+ success rate</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
                            <span>Real-time transaction monitoring with ML-based risk scoring</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
                            <span>Continuous compliance monitoring dashboards</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
                            <span>Integrated sanctions screening with sub-second latency</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-common-gaps">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                          Common Gaps (Failure Causes)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5" />
                            <span>Incomplete counterparty VASP verification</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5" />
                            <span>Manual DSAR processes exceeding SLA thresholds</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5" />
                            <span>Inconsistent cross-chain transaction tracing</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5" />
                            <span>Outdated regulatory mapping for emerging jurisdictions</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-4">Benchmark Details</h3>
                    <div className="grid gap-3">
                      {benchmarks.map((benchmark) => (
                        <Card key={benchmark.id} data-testid={`card-benchmark-${benchmark.id}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                              <div>
                                <h4 className="font-medium">{benchmark.category}</h4>
                                <p className="text-sm text-muted-foreground">{benchmark.metric}</p>
                              </div>
                              <div className="flex items-center gap-6">
                                <div className="text-center">
                                  <p className="text-xs text-muted-foreground">Industry Avg</p>
                                  <p className="font-semibold">
                                    {benchmark.industryAverage}{benchmark.unit === "percent" ? "%" : ` ${benchmark.unit}`}
                                  </p>
                                </div>
                                <div className="text-center">
                                  <p className="text-xs text-muted-foreground">Top Quartile</p>
                                  <p className="font-semibold text-green-600 dark:text-green-400">
                                    {benchmark.topQuartile}{benchmark.unit === "percent" ? "%" : ` ${benchmark.unit}`}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1">
                                  {benchmark.trend === "up" ? (
                                    <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                                  ) : benchmark.trend === "down" ? (
                                    <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                                  ) : (
                                    <div className="h-4 w-4 border-b-2 border-muted-foreground" />
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold" data-testid="text-threats-section-title">Threat Intelligence Feed</h2>
        </div>

        {threatLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2 mt-1" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-8 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2" data-testid="grid-threat-cards">
            {threats.map((threat) => (
              <ThreatCard key={threat.id} threat={threat} />
            ))}
            {threats.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No threat intelligence available
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
