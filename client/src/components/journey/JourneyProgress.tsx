import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useCustomerArchetype, useJourneyProgress } from "@/hooks/useCustomerArchetype";
import { featureRegistry } from "@/lib/featureRegistry";
import {
  CheckCircle2,
  Circle,
  ChevronRight,
  ArrowRight,
  Clock,
  Target,
  TrendingUp,
} from "lucide-react";

function PhaseCard({
  phase,
  completedCount,
  totalCount,
  percentage,
  phaseIndex,
  isCurrentPhase,
}: {
  phase: {
    id: string;
    title: string;
    description: string;
    featureIds: string[];
    estimatedWeeks: number;
  };
  completedCount: number;
  totalCount: number;
  percentage: number;
  phaseIndex: number;
  isCurrentPhase: boolean;
}) {
  const isComplete = percentage === 100;
  const isNotStarted = percentage === 0;

  return (
    <div
      className={cn(
        "relative flex flex-col gap-2 p-4 rounded-lg border transition-all",
        isCurrentPhase && "border-primary/40 bg-primary/5 shadow-sm",
        isComplete && "border-emerald-500/30 bg-emerald-500/5",
        !isCurrentPhase && !isComplete && "border-border",
      )}
      data-testid={`journey-phase-${phase.id}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold shrink-0 mt-0.5",
            isComplete
              ? "bg-emerald-500 text-white"
              : isCurrentPhase
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
          )}
        >
          {isComplete ? <CheckCircle2 className="h-4 w-4" /> : phaseIndex + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-sm">{phase.title}</h4>
            {isCurrentPhase && !isComplete && (
              <Badge variant="default" className="text-[10px]">
                Current
              </Badge>
            )}
            {isComplete && (
              <Badge
                variant="outline"
                className="text-[10px] text-emerald-600 border-emerald-500/30"
              >
                Complete
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{phase.description}</p>
        </div>
      </div>

      <div className="ml-10">
        <div className="flex items-center gap-2 mb-1.5">
          <Progress value={percentage} className="h-1.5 flex-1" />
          <span className="text-xs text-muted-foreground font-medium w-8 text-right">
            {percentage}%
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            {completedCount}/{totalCount} features explored
          </span>
          {phase.estimatedWeeks > 0 && (
            <>
              <span className="text-muted-foreground/30">•</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />~{phase.estimatedWeeks} weeks
              </span>
            </>
          )}
          {phase.estimatedWeeks === 0 && (
            <>
              <span className="text-muted-foreground/30">•</span>
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Ongoing
              </span>
            </>
          )}
        </div>

        {isCurrentPhase && !isComplete && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {phase.featureIds.map((fId) => {
              const feature = featureRegistry.find((f) => f.id === fId);
              if (!feature) return null;
              const isExplored = completedCount > 0;
              return (
                <Tooltip key={fId}>
                  <TooltipTrigger asChild>
                    <Link href={feature.url}>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] cursor-pointer hover:bg-accent transition-colors",
                          "flex items-center gap-1",
                        )}
                      >
                        {feature.shortTitle}
                        <ArrowRight className="h-2.5 w-2.5" />
                      </Badge>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">{feature.description}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function JourneyProgressWidget() {
  const { selectedArchetype, archetype } = useCustomerArchetype();
  const { phaseProgress, overallProgress } = useJourneyProgress(selectedArchetype);

  if (!archetype || !selectedArchetype) return null;

  const currentPhaseIndex = phaseProgress.findIndex((p) => p.percentage < 100);
  const effectiveCurrentPhase =
    currentPhaseIndex >= 0 ? currentPhaseIndex : phaseProgress.length - 1;

  const Icon = archetype.icon;

  return (
    <Card data-testid="card-journey-progress">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("p-1.5 rounded-lg", archetype.bgColor)}>
              <Icon className={cn("h-4 w-4", archetype.color)} />
            </div>
            <CardTitle className="text-base">{archetype.title} Journey</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{overallProgress.percentage}%</span>
            <Progress value={overallProgress.percentage} className="w-20 h-2" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-4 text-xs text-muted-foreground pb-2 border-b">
          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {overallProgress.completed}/{overallProgress.total} features explored
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {archetype.journeyPhases.reduce((sum, p) => sum + p.estimatedWeeks, 0)} weeks total
          </span>
        </div>

        {phaseProgress.map((pp, index) => (
          <PhaseCard
            key={pp.phase.id}
            phase={pp.phase}
            completedCount={pp.completedCount}
            totalCount={pp.totalCount}
            percentage={pp.percentage}
            phaseIndex={index}
            isCurrentPhase={index === effectiveCurrentPhase}
          />
        ))}
      </CardContent>
    </Card>
  );
}

export function JourneyProgressCompact() {
  const { selectedArchetype, archetype } = useCustomerArchetype();
  const { phaseProgress, overallProgress } = useJourneyProgress(selectedArchetype);

  if (!archetype || !selectedArchetype) return null;

  const currentPhase = phaseProgress.find((p) => p.percentage < 100);
  const Icon = archetype.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border",
        archetype.borderColor,
        archetype.bgColor,
      )}
      data-testid="section-journey-compact"
    >
      <div className={cn("p-1.5 rounded-lg", archetype.bgColor)}>
        <Icon className={cn("h-4 w-4", archetype.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium truncate">{archetype.title} Journey</span>
          <Badge variant="outline" className="text-[10px]">
            {overallProgress.percentage}%
          </Badge>
        </div>
        {currentPhase && (
          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
            Phase {phaseProgress.indexOf(currentPhase) + 1}: {currentPhase.phase.title}
          </p>
        )}
      </div>
      <Progress value={overallProgress.percentage} className="w-16 h-1.5" />
    </div>
  );
}
