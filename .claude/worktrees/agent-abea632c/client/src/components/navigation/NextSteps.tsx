import { useMemo } from "react";
import { Link, useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  featureRegistry,
  domainMeta,
  type Feature,
} from "@/lib/featureRegistry";
import {
  getNextSteps,
  getWorkflowPathsForFeature,
} from "@/lib/workflowConnections";
import { useFeatureProgress } from "@/hooks/useFeatureProgress";
import { ArrowRight, ChevronRight, Route, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const domainAccents: Record<string, string> = {
  blockchain_web3: "text-cyan-600 dark:text-cyan-400",
  program_core: "text-blue-600 dark:text-blue-400",
  automation_intelligence: "text-purple-600 dark:text-purple-400",
  governance_evidence: "text-emerald-600 dark:text-emerald-400",
  system_services: "text-slate-600 dark:text-slate-400",
};

const domainBg: Record<string, string> = {
  blockchain_web3: "bg-cyan-500/10",
  program_core: "bg-blue-500/10",
  automation_intelligence: "bg-purple-500/10",
  governance_evidence: "bg-emerald-500/10",
  system_services: "bg-slate-500/10",
};

function getCurrentFeature(pathname: string): Feature | undefined {
  const fullUrl = pathname + window.location.search;
  const exactMatch = featureRegistry.find(
    (f) => f.url === fullUrl || f.url === pathname
  );
  if (exactMatch) return exactMatch;
  return featureRegistry.find(
    (f) => {
      const featurePath = f.url.split("?")[0];
      return pathname === featurePath || pathname.startsWith(featurePath + "/");
    }
  );
}

export default function NextSteps() {
  const [, params] = useRoute("/:rest*");
  const pathname = params?.rest ? `/${params.rest}` : "/";
  const { isFeatureExplored } = useFeatureProgress();

  const currentFeature = useMemo(
    () => getCurrentFeature(pathname),
    [pathname]
  );

  const nextSteps = useMemo(() => {
    if (!currentFeature) return [];
    const explored = new Set(
      featureRegistry.filter((f) => isFeatureExplored(f.id)).map((f) => f.id)
    );
    return getNextSteps(currentFeature.id, explored).slice(0, 3);
  }, [currentFeature, isFeatureExplored]);

  const workflowPaths = useMemo(() => {
    if (!currentFeature) return [];
    return getWorkflowPathsForFeature(currentFeature.id).slice(0, 1);
  }, [currentFeature]);

  if (!currentFeature || (nextSteps.length === 0 && workflowPaths.length === 0)) {
    return null;
  }

  return (
    <div
      className="px-6 py-3 border-b bg-gradient-to-r from-muted/30 to-transparent"
      data-testid="section-next-steps"
    >
      <div className="max-w-7xl mx-auto flex items-start gap-6 overflow-x-auto">
        {nextSteps.length > 0 && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Next
            </span>
            {nextSteps.map((step) => {
              const feature = featureRegistry.find(
                (f) => f.id === step.featureId
              );
              if (!feature) return null;
              const Icon = feature.icon;
              const explored = isFeatureExplored(feature.id);
              return (
                <Link key={step.featureId} href={feature.url}>
                  <div
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs cursor-pointer transition-all hover:shadow-sm group",
                      explored
                        ? "bg-muted/50 border-border/50 opacity-70"
                        : "bg-card border-border hover:bg-accent/50"
                    )}
                    title={step.reason}
                    data-testid={`next-step-${step.featureId}`}
                  >
                    <div
                      className={cn(
                        "h-5 w-5 rounded flex items-center justify-center shrink-0",
                        domainBg[feature.domain]
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            "h-3 w-3",
                            domainAccents[feature.domain]
                          )}
                        />
                      )}
                    </div>
                    <span className="font-medium whitespace-nowrap">
                      {feature.shortTitle}
                    </span>
                    {explored && (
                      <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                    )}
                    <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {workflowPaths.length > 0 && (
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {workflowPaths.map((path) => (
              <Link
                key={path.id}
                href={`/features/${path.domain}`}
              >
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid={`workflow-path-${path.id}`}
                >
                  <Route className="h-3 w-3" />
                  <span className="whitespace-nowrap">{path.name}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
