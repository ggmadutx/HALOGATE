import { useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  domainMeta,
  clusterMeta,
  getFeaturesByDomain,
  searchFeatures,
  featureRegistry,
  type FeatureDomain,
  type FeatureCluster,
  type Feature,
} from "@/lib/featureRegistry";
import { getWorkflowPathsForDomain } from "@/lib/workflowConnections";
import { useFeatureProgress } from "@/hooks/useFeatureProgress";
import {
  ArrowRight,
  Search,
  Sparkles,
  Crown,
  ChevronRight,
  LayoutGrid,
  ArrowLeft,
  Compass,
  Lightbulb,
  CheckCircle2,
  Circle,
  Route,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRoleAccess } from "@/hooks/useRoleAccess";

const domainGradients: Record<FeatureDomain, string> = {
  blockchain_web3: "from-cyan-500/10 to-cyan-500/5 border-cyan-500/20 hover:border-cyan-500/40",
  program_core: "from-blue-500/10 to-blue-500/5 border-blue-500/20 hover:border-blue-500/40",
  automation_intelligence:
    "from-purple-500/10 to-purple-500/5 border-purple-500/20 hover:border-purple-500/40",
  governance_evidence:
    "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40",
  system_services: "from-slate-500/10 to-slate-500/5 border-slate-500/20 hover:border-slate-500/40",
};

const domainAccents: Record<FeatureDomain, string> = {
  blockchain_web3: "text-cyan-600 dark:text-cyan-400",
  program_core: "text-blue-600 dark:text-blue-400",
  automation_intelligence: "text-purple-600 dark:text-purple-400",
  governance_evidence: "text-emerald-600 dark:text-emerald-400",
  system_services: "text-slate-600 dark:text-slate-400",
};

const domainBg: Record<FeatureDomain, string> = {
  blockchain_web3: "bg-cyan-500/10",
  program_core: "bg-blue-500/10",
  automation_intelligence: "bg-purple-500/10",
  governance_evidence: "bg-emerald-500/10",
  system_services: "bg-slate-500/10",
};

const FRAMEWORK_FEATURE_MAP: Record<string, string[]> = {
  GDPR: ["dsars", "consent", "policies", "crypto_shredding", "data_landscape", "incident_hub"],
  "UK GDPR": ["dsars", "consent", "policies", "data_landscape", "incident_hub"],
  CCPA: ["dsars", "consent", "policies", "data_landscape", "privacy_portal"],
  "CCPA/CPRA": ["dsars", "consent", "policies", "data_landscape", "privacy_portal"],
  MiCA: [
    "mica_dora",
    "casp_licensing",
    "mica_white_papers",
    "stablecoin_reserves",
    "market_surveillance",
  ],
  DORA: ["mica_dora", "controls_risk", "bcdr_testing", "change_management", "incident_hub"],
  "ISO 27001": [
    "audit_hub",
    "evidence_hub",
    "controls_risk",
    "soa",
    "internal_audit",
    "management_review",
    "iso_clause_mapping",
    "asset_register",
  ],
  "ISO 27701": [
    "audit_hub",
    "evidence_hub",
    "controls_risk",
    "iso_clause_mapping",
    "dsars",
    "consent",
  ],
  "SOC 2": ["audit_hub", "evidence_hub", "controls_risk", "remediation_capa", "internal_audit"],
  SOC2: ["audit_hub", "evidence_hub", "controls_risk", "remediation_capa", "internal_audit"],
  HIPAA: [
    "healthcare_governance",
    "incident_hub",
    "training_competence",
    "controls_risk",
    "evidence_hub",
  ],
  "PCI DSS": ["controls_risk", "vulnerability_management", "change_management", "evidence_hub"],
  PCI_DSS: ["controls_risk", "vulnerability_management", "change_management", "evidence_hub"],
  NIS2: ["incident_hub", "controls_risk", "vulnerability_management", "bcdr_testing"],
  "NIS 2": ["incident_hub", "controls_risk", "vulnerability_management", "bcdr_testing"],
  SOX: ["sox_compliance", "controls_risk", "change_management", "internal_audit"],
  "EU AI Act": ["ai_governance", "ai_copilot", "controls_risk"],
  "AI Governance": ["ai_governance", "ai_copilot", "controls_risk"],
  "NG-NDPA": ["dsars", "consent", "data_landscape", "incident_hub", "policies"],
  "KE-DPA": ["dsars", "consent", "data_landscape", "incident_hub"],
  "ZA-POPIA": ["dsars", "consent", "data_landscape", "incident_hub", "policies"],
  LGPD: ["dsars", "consent", "data_landscape", "regulatory_ops"],
  "FCA SYSC": ["controls_risk", "incident_hub", "internal_audit"],
  "FCA Crypto": ["mica_dora", "controls_risk", "market_surveillance"],
  "FCA CASS": ["controls_risk", "evidence_hub"],
  "UK MLR": ["controls_risk", "incident_hub"],
  "NIST CSF": ["controls_risk", "evidence_hub", "vulnerability_management", "incident_hub"],
  ePrivacy: ["consent", "data_landscape", "policies"],
};

const DOMAIN_GETTING_STARTED: Record<FeatureDomain, { text: string; featureId: string } | null> = {
  blockchain_web3: {
    text: "Start with MiCA & DORA compliance to set up your regulatory foundation",
    featureId: "mica_dora",
  },
  program_core: {
    text: "Begin with your Data Inventory to map what data you hold and where it flows",
    featureId: "data_landscape",
  },
  automation_intelligence: {
    text: "Try Halo to get instant answers to compliance questions",
    featureId: "ai_copilot",
  },
  governance_evidence: {
    text: "Run a Gap Assessment first to see where you stand",
    featureId: "controls_risk",
  },
  system_services: null,
};

function ProgressRing({
  explored,
  total,
  size = 32,
}: {
  explored: number;
  total: number;
  size?: number;
}) {
  const pct = total > 0 ? explored / total : 0;
  const r = (size - 4) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
      data-testid={`progress-ring-${explored}-${total}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="text-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={pct === 1 ? "text-green-500" : "text-primary"}
        />
      </svg>
      <span className="absolute text-[9px] font-medium tabular-nums">
        {explored}/{total}
      </span>
    </div>
  );
}

function useOrgProfile() {
  return useQuery<any>({ queryKey: ["/api/org-profile"] });
}

function RecommendedSection() {
  const { data: orgProfile } = useOrgProfile();
  const frameworks: string[] = orgProfile?.regulations || [];

  const recommendations = useMemo(() => {
    if (frameworks.length === 0) return [];

    const featureScores = new Map<string, number>();
    for (const fw of frameworks) {
      const mapped = FRAMEWORK_FEATURE_MAP[fw] || [];
      for (const featureId of mapped) {
        featureScores.set(featureId, (featureScores.get(featureId) || 0) + 1);
      }
    }

    const scored = [...featureScores.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

    const results: Feature[] = [];
    for (const [featureId] of scored) {
      const feature = featureRegistry.find((f) => f.id === featureId);
      if (feature) results.push(feature);
    }
    return results;
  }, [frameworks]);

  if (recommendations.length === 0) return null;

  return (
    <div className="mb-8" data-testid="section-recommended">
      <div className="flex items-center gap-2 mb-4">
        <Compass className="h-4 w-4 text-primary" />
        <h2 className="font-semibold text-sm">Recommended for You</h2>
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          Based on {frameworks.length} framework{frameworks.length !== 1 ? "s" : ""}
        </Badge>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {recommendations.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.id} href={feature.url}>
              <Card
                className="border bg-card hover:bg-accent/50 hover:shadow-sm transition-all duration-200 cursor-pointer group h-full"
                data-testid={`card-recommended-${feature.id}`}
              >
                <CardContent className="p-4 flex items-start gap-3">
                  <div
                    className={cn(
                      "h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                      domainBg[feature.domain],
                    )}
                  >
                    {Icon && <Icon className={cn("h-4 w-4", domainAccents[feature.domain])} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{feature.shortTitle}</span>
                      {feature.new && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {feature.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function FeatureHubIndex() {
  const [searchQuery, setSearchQuery] = useState("");
  const { getDomainProgress, getTotalProgress } = useFeatureProgress();

  const domains = useMemo(() => {
    return (Object.keys(domainMeta) as FeatureDomain[])
      .filter((d) => d !== "system_services")
      .map((domainId) => {
        const meta = domainMeta[domainId];
        const features = getFeaturesByDomain(domainId);
        const clusters = [...new Set(features.map((f) => f.cluster))];
        const newCount = features.filter((f) => f.new).length;
        return {
          id: domainId,
          ...meta,
          featureCount: features.length,
          clusterCount: clusters.length,
          newCount,
        };
      });
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchFeatures(searchQuery).filter((f) => f.domain !== "system_services");
  }, [searchQuery]);

  const showSearch = searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 pt-8 pb-6 border-b bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <LayoutGrid className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1
                className="page-header text-2xl font-bold tracking-tight"
                data-testid="text-feature-hub-title"
              >
                Feature Hub
              </h1>
              <p className="text-sm text-muted-foreground">
                Browse all platform capabilities by category
              </p>
            </div>
          </div>

          <div className="relative mt-5 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10"
              data-testid="input-feature-hub-search"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          {showSearch ? (
            <div>
              <p
                className="text-sm text-muted-foreground mb-4"
                data-testid="text-search-results-count"
              >
                {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for "
                {searchQuery}"
              </p>
              <div className="grid gap-2">
                {searchResults.map((feature) => {
                  const Icon = feature.icon;
                  const domain = domainMeta[feature.domain];
                  return (
                    <Link key={feature.id} href={feature.url}>
                      <div
                        className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer group"
                        data-testid={`card-search-result-${feature.id}`}
                      >
                        <div
                          className={cn(
                            "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                            domainBg[feature.domain],
                          )}
                        >
                          {Icon && (
                            <Icon className={cn("h-4.5 w-4.5", domainAccents[feature.domain])} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{feature.title}</span>
                            {feature.new && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                New
                              </Badge>
                            )}
                            {feature.premium && <Crown className="h-3 w-3 text-amber-500" />}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {feature.description}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {domain.title}
                        </Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </div>
                    </Link>
                  );
                })}
                {searchResults.length === 0 && (
                  <p
                    className="text-sm text-muted-foreground text-center py-12"
                    data-testid="text-search-no-results"
                  >
                    No features match your search. Try different keywords.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <RecommendedSection />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {domains.map((domain) => {
                  const Icon = domainMeta[domain.id as FeatureDomain].icon;
                  const progress = getDomainProgress(domain.id as FeatureDomain);
                  return (
                    <Link key={domain.id} href={`/features/${domain.id}`}>
                      <Card
                        className={cn(
                          "border bg-gradient-to-br transition-all duration-200 cursor-pointer group hover:shadow-md",
                          domainGradients[domain.id as FeatureDomain],
                        )}
                        data-testid={`card-domain-${domain.id}`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div
                              className={cn(
                                "h-12 w-12 rounded-xl flex items-center justify-center",
                                domainBg[domain.id as FeatureDomain],
                              )}
                            >
                              {Icon && (
                                <Icon
                                  className={cn(
                                    "h-6 w-6",
                                    domainAccents[domain.id as FeatureDomain],
                                  )}
                                />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {progress.explored > 0 && (
                                <ProgressRing
                                  explored={progress.explored}
                                  total={progress.total}
                                  size={36}
                                />
                              )}
                              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                          <h2 className="font-semibold text-lg mb-1">{domain.title}</h2>
                          <p className="text-sm text-muted-foreground mb-3">{domain.description}</p>
                          {progress.explored > 0 && (
                            <div className="mb-3">
                              <div className="h-1.5 rounded-full bg-border overflow-hidden">
                                <div
                                  className={cn(
                                    "h-full rounded-full transition-all duration-500",
                                    progress.explored === progress.total
                                      ? "bg-green-500"
                                      : "bg-primary",
                                  )}
                                  style={{
                                    width: `${(progress.explored / progress.total) * 100}%`,
                                  }}
                                />
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">
                                {progress.explored} of {progress.total} explored
                              </p>
                            </div>
                          )}
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{domain.clusterCount} categories</span>
                            <span className="text-border">|</span>
                            <span>{domain.featureCount} features</span>
                            {domain.newCount > 0 && (
                              <>
                                <span className="text-border">|</span>
                                <span className="flex items-center gap-1">
                                  <Sparkles className="h-3 w-3 text-amber-500" />
                                  {domain.newCount} new
                                </span>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function DomainDetail({ domainId }: { domainId: FeatureDomain }) {
  const domain = domainMeta[domainId];
  const DomainIcon = domain?.icon;
  const gettingStarted = DOMAIN_GETTING_STARTED[domainId];
  const { getClusterProgress, getDomainProgress, isFeatureExplored } = useFeatureProgress();
  const { can, isShadow } = useRoleAccess();

  const clusters = useMemo(() => {
    const domainFeatures = getFeaturesByDomain(domainId);
    const clusterIds = [...new Set(domainFeatures.map((f) => f.cluster))];
    return clusterIds.map((clusterId) => {
      const meta = clusterMeta[clusterId];
      const clusterFeatures = domainFeatures.filter((f) => f.cluster === clusterId);
      return { id: clusterId, ...meta, features: clusterFeatures };
    });
  }, [domainId]);

  const workflowPaths = useMemo(() => getWorkflowPathsForDomain(domainId), [domainId]);
  const domainProgress = getDomainProgress(domainId);

  const startFeature = gettingStarted
    ? featureRegistry.find((f) => f.id === gettingStarted.featureId)
    : null;

  if (!domain) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <p className="text-muted-foreground" data-testid="text-domain-not-found">
          Domain not found
        </p>
        <Link href="/features">
          <Button variant="outline" size="sm" data-testid="button-domain-not-found-back">
            Back to Feature Hub
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <div
        className={cn(
          "px-6 pt-8 pb-6 border-b bg-gradient-to-b",
          `from-${domain.color}-500/5 to-background`,
        )}
      >
        <div className="max-w-5xl mx-auto">
          <Link href="/features">
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
              data-testid="button-back-to-hub"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Feature Hub
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center",
                domainBg[domainId],
              )}
            >
              {DomainIcon && <DomainIcon className={cn("h-5 w-5", domainAccents[domainId])} />}
            </div>
            <div className="flex-1">
              <h1
                className="page-header text-2xl font-bold tracking-tight"
                data-testid="text-domain-title"
              >
                {domain.title}
              </h1>
              <p className="text-sm text-muted-foreground">{domain.description}</p>
            </div>
            {domainProgress.explored > 0 && (
              <div className="hidden sm:flex items-center gap-3">
                <ProgressRing
                  explored={domainProgress.explored}
                  total={domainProgress.total}
                  size={44}
                />
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{domainProgress.explored}</span> of{" "}
                  {domainProgress.total} explored
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {gettingStarted && startFeature && (
            <Link href={startFeature.url}>
              <div
                className={cn(
                  "flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm",
                  "bg-gradient-to-r from-primary/5 to-transparent border-primary/20 hover:border-primary/40",
                )}
                data-testid="banner-getting-started"
              >
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Lightbulb className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Getting Started</p>
                  <p className="text-xs text-muted-foreground">{gettingStarted.text}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-primary shrink-0" />
              </div>
            </Link>
          )}

          {workflowPaths.length > 0 && (
            <div data-testid="section-workflow-paths">
              <div className="flex items-center gap-2 mb-4">
                <Route className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-sm">Suggested Workflows</h2>
              </div>
              <div className="grid gap-4">
                {workflowPaths.map((path) => (
                  <Card
                    key={path.id}
                    className="border bg-card"
                    data-testid={`card-workflow-${path.id}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-sm">{path.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{path.description}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {path.steps.length} steps
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 overflow-x-auto pb-1">
                        {path.steps.map((step, idx) => {
                          const feature = featureRegistry.find((f) => f.id === step.featureId);
                          const explored = isFeatureExplored(step.featureId);
                          const StepIcon = feature?.icon;
                          return (
                            <div key={step.featureId} className="flex items-center shrink-0">
                              <Link href={feature?.url || "#"}>
                                <div
                                  className={cn(
                                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-all cursor-pointer",
                                    explored
                                      ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400"
                                      : "bg-card border-border hover:bg-accent/50",
                                  )}
                                  title={step.why}
                                  data-testid={`step-${path.id}-${step.featureId}`}
                                >
                                  {explored ? (
                                    <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                                  ) : (
                                    StepIcon && (
                                      <StepIcon
                                        className={cn("h-3 w-3 shrink-0", domainAccents[domainId])}
                                      />
                                    )
                                  )}
                                  <span className="whitespace-nowrap font-medium">
                                    {step.label}
                                  </span>
                                </div>
                              </Link>
                              {idx < path.steps.length - 1 && (
                                <ChevronRight className="h-3 w-3 text-muted-foreground mx-0.5 shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {clusters.map((cluster) => {
            const clusterProgress = getClusterProgress(cluster.id as FeatureCluster);
            return (
              <div key={cluster.id} data-testid={`section-cluster-${cluster.id}`}>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="font-semibold text-base">{cluster.title}</h2>
                  <Badge variant="outline" className="text-[10px]">
                    {cluster.features.length}
                  </Badge>
                  {clusterProgress.explored > 0 && (
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-full",
                        clusterProgress.explored === clusterProgress.total
                          ? "bg-green-500/10 text-green-600 dark:text-green-400"
                          : "bg-primary/10 text-primary",
                      )}
                      data-testid={`progress-cluster-${cluster.id}`}
                    >
                      {clusterProgress.explored}/{clusterProgress.total} explored
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {cluster.features.map((feature) => {
                    const Icon = feature.icon;
                    const explored = isFeatureExplored(feature.id);
                    const locked = !isShadow && !!feature.roleKey && !can(feature.roleKey);
                    return (
                      <Link
                        key={feature.id}
                        href={locked ? "#" : feature.url}
                        onClick={locked ? (e) => e.preventDefault() : undefined}
                      >
                        <Card
                          className={cn(
                            "border transition-all duration-200 h-full relative",
                            locked
                              ? "bg-muted/30 cursor-not-allowed opacity-60"
                              : explored
                                ? "bg-card/80 cursor-pointer hover:shadow-sm"
                                : "bg-card cursor-pointer hover:bg-accent/50 hover:shadow-sm group",
                          )}
                          data-testid={`card-feature-${feature.id}`}
                        >
                          <CardContent className="p-4 flex items-start gap-3">
                            <div
                              className={cn(
                                "h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                                domainBg[domainId],
                              )}
                            >
                              {Icon && <Icon className={cn("h-4 w-4", domainAccents[domainId])} />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm">{feature.shortTitle}</span>
                                {locked && (
                                  <Lock className="h-3 w-3 text-muted-foreground shrink-0" />
                                )}
                                {!locked && explored && (
                                  <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                                )}
                                {!locked && feature.new && !explored && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                    New
                                  </Badge>
                                )}
                                {feature.premium && !locked && (
                                  <Crown className="h-3 w-3 text-amber-500" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {locked
                                  ? "Not available on your current plan"
                                  : feature.description}
                              </p>
                            </div>
                            {!locked && (
                              <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                            )}
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function FeatureHub() {
  const [, params] = useRoute("/features/:domainId");
  const domainId = params?.domainId as FeatureDomain | undefined;

  if (domainId && domainId in domainMeta) {
    return <DomainDetail domainId={domainId} />;
  }

  return <FeatureHubIndex />;
}
