import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  featureRegistry,
  clusterMeta,
  domainMeta,
  getFeaturesByCluster,
  type Feature,
  type FeatureCluster,
} from "@/lib/featureRegistry";
import { ArrowRight, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

const CROSS_CLUSTER_MAP: Record<string, string[]> = {
  rights_ops: ["policy_consent", "program_ops"],
  policy_consent: ["rights_ops", "audit_evidence"],
  third_party: ["audit_evidence", "enterprise_security"],
  program_ops: ["rights_ops", "intel_analytics"],
  ai_automation: ["intel_analytics", "audit_evidence"],
  intel_analytics: ["ai_automation", "program_ops"],
  audit_evidence: ["policy_consent", "journeys"],
  journeys: ["audit_evidence", "regulatory_legal"],
  regulatory_legal: ["journeys", "program_ops"],
  enterprise_security: ["audit_evidence", "third_party"],
  mica_licensing: ["token_assets", "vasp_crossborder"],
  token_assets: ["mica_licensing", "protocol_security"],
  protocol_security: ["token_assets", "privacy_infra"],
  vasp_crossborder: ["mica_licensing", "protocol_security"],
  privacy_infra: ["protocol_security", "vasp_crossborder"],
  settings: [],
  support: [],
};

const domainColorMap: Record<string, string> = {
  blockchain_web3: "border-cyan-500/20 bg-cyan-500/5",
  program_core: "border-blue-500/20 bg-blue-500/5",
  automation_intelligence: "border-purple-500/20 bg-purple-500/5",
  governance_evidence: "border-emerald-500/20 bg-emerald-500/5",
  system_services: "border-slate-500/20 bg-slate-500/5",
};

export function FeatureDiscoveryBar() {
  const [location] = useLocation();

  const currentFeature = useMemo(() => {
    return featureRegistry.find((f) => {
      if (f.url === location) return true;
      if (location.startsWith(f.url) && f.url !== "/") return true;
      const baseLocation = location.split("?")[0];
      if (f.url.split("?")[0] === baseLocation) return true;
      return false;
    });
  }, [location]);

  const { siblings, crossCluster } = useMemo(() => {
    if (!currentFeature) return { siblings: [], crossCluster: [] };

    const clusterSiblings = getFeaturesByCluster(currentFeature.cluster)
      .filter((f) => f.id !== currentFeature.id);

    const relatedClusterIds = CROSS_CLUSTER_MAP[currentFeature.cluster] || [];
    const crossFeatures: Feature[] = [];
    for (const clusterId of relatedClusterIds) {
      const features = getFeaturesByCluster(clusterId as FeatureCluster);
      if (features.length > 0) {
        crossFeatures.push(features[0]);
      }
    }

    return { siblings: clusterSiblings.slice(0, 4), crossCluster: crossFeatures.slice(0, 2) };
  }, [currentFeature]);

  if (!currentFeature || currentFeature.cluster === "settings" || currentFeature.cluster === "support") {
    return null;
  }

  const clusterInfo = clusterMeta[currentFeature.cluster];
  const domainInfo = domainMeta[currentFeature.domain];
  const colorClass = domainColorMap[currentFeature.domain] || "border-border bg-muted/20";

  if (siblings.length === 0 && crossCluster.length === 0) {
    return null;
  }

  return (
    <div
      className={cn("border-b px-4 py-2 flex items-center gap-3 overflow-x-auto", colorClass)}
      data-testid="feature-discovery-bar"
      role="navigation"
      aria-label="Related features"
    >
      <div className="flex items-center gap-2 shrink-0">
        <Compass className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
          {clusterInfo?.title || domainInfo?.title}
        </span>
      </div>

      <div className="h-4 w-px bg-border shrink-0" />

      <div className="flex items-center gap-1.5 overflow-x-auto">
        {siblings.map((feature) => {
          const Icon = feature.icon;
          return (
            <Tooltip key={feature.id}>
              <TooltipTrigger asChild>
                <Link href={feature.url}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2.5 text-xs gap-1.5 shrink-0 text-muted-foreground hover:text-foreground"
                    data-testid={`discovery-link-${feature.id}`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{feature.shortTitle}</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-medium">{feature.title}</p>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}

        {crossCluster.length > 0 && siblings.length > 0 && (
          <div className="h-4 w-px bg-border shrink-0 mx-1" />
        )}

        {crossCluster.map((feature) => {
          const featureCluster = clusterMeta[feature.cluster];
          return (
            <Tooltip key={feature.id}>
              <TooltipTrigger asChild>
                <Link href={feature.url}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2.5 text-xs gap-1.5 shrink-0 text-muted-foreground/60 hover:text-foreground"
                    data-testid={`discovery-cross-link-${feature.id}`}
                  >
                    <ArrowRight className="h-3 w-3" />
                    <span className="hidden sm:inline">{feature.shortTitle}</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="text-xs text-muted-foreground">Related: {featureCluster?.title}</p>
                <p className="font-medium">{feature.title}</p>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
