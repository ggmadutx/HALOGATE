import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PARTNER_ARCHETYPES, type PartnerArchetypeId } from "@/lib/partnerArchetypes";
import { usePartnerArchetype, usePartnerJourneyProgress } from "@/hooks/usePartnerArchetype";
import { Sparkles, ArrowRight, ChevronRight, X, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function PartnerArchetypeSelectorDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { selectedArchetype, setSelectedArchetype } = usePartnerArchetype();
  const archetypes = Object.values(PARTNER_ARCHETYPES);

  const handleSelect = (id: PartnerArchetypeId) => {
    setSelectedArchetype(id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="title-partner-archetype-dialog">
            What type of partner are you?
          </DialogTitle>
          <DialogDescription>
            Select your partner type to personalize your portal experience with relevant tools,
            workflows, and recommended actions.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 mt-2">
          {archetypes.map((arch) => {
            const Icon = arch.icon;
            const isSelected = selectedArchetype === arch.id;
            return (
              <button
                key={arch.id}
                onClick={() => handleSelect(arch.id)}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-lg border text-left transition-all hover:border-primary/50 hover:bg-accent/50",
                  isSelected && "border-primary bg-primary/5 ring-1 ring-primary/20",
                )}
                data-testid={`partner-archetype-card-${arch.id}`}
              >
                <div className={cn("mt-0.5 p-2 rounded-lg bg-muted", arch.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{arch.name}</span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{arch.tagline}</p>
                  <p className="text-xs text-muted-foreground/80 mt-1">{arch.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PartnerArchetypeBanner() {
  const { archetype, setSelectedArchetype } = usePartnerArchetype();
  const [selectorOpen, setSelectorOpen] = useState(false);

  if (!archetype) return null;

  const Icon = archetype.icon;

  return (
    <>
      <Card
        className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent"
        data-testid="card-partner-archetype-banner"
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={cn("p-2 rounded-lg bg-primary/10", archetype.color)}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm" data-testid="text-partner-archetype-name">
                  {archetype.name}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{archetype.tagline}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectorOpen(true)}
                data-testid="button-change-partner-archetype"
              >
                Change
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSelectedArchetype(null)}
                data-testid="button-dismiss-partner-archetype"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <PartnerArchetypeSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
    </>
  );
}

export function PartnerQuickActions() {
  const { archetype } = usePartnerArchetype();
  const [, setLocation] = useLocation();

  if (!archetype) return null;

  return (
    <Card data-testid="card-partner-quick-actions">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          Recommended Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {archetype.quickActions.map((action) => (
            <button
              key={action.href}
              onClick={() => setLocation(action.href)}
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors text-left"
              data-testid={`button-partner-quick-${action.href.split("/").pop()}`}
            >
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">{action.label}</span>
                <p className="text-xs text-muted-foreground truncate">{action.description}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function PartnerOnboardingPrompt() {
  const { selectedArchetype } = usePartnerArchetype();
  const [selectorOpen, setSelectorOpen] = useState(false);

  if (selectedArchetype) return null;

  return (
    <>
      <Card
        className="border-dashed border-2 border-primary/30 bg-primary/5"
        data-testid="card-partner-archetype-prompt"
      >
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm">Personalize your portal</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select your partner type to see relevant tools, recommended workflows, and a
                tailored journey view.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setSelectorOpen(true)}
              data-testid="button-partner-personalize-prompt"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <PartnerArchetypeSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
    </>
  );
}

export function PartnerJourneyProgressWidget() {
  const { selectedArchetype, archetype } = usePartnerArchetype();
  const { phaseProgress, overallProgress } = usePartnerJourneyProgress(selectedArchetype);

  if (!archetype || phaseProgress.length === 0) return null;

  return (
    <Card data-testid="card-partner-journey-progress">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Your Journey</CardTitle>
          <Badge variant="outline" className="text-xs">
            {overallProgress.percentage}% complete
          </Badge>
        </div>
        <Progress value={overallProgress.percentage} className="h-1.5 mt-1" />
      </CardHeader>
      <CardContent className="pb-4">
        <div className="space-y-3">
          {phaseProgress.map((phase, idx) => (
            <div key={phase.id} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border-2",
                    phase.percentage === 100
                      ? "bg-green-500/20 border-green-500 text-green-600 dark:text-green-400"
                      : phase.percentage > 0
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-muted border-muted-foreground/30 text-muted-foreground",
                  )}
                >
                  {phase.percentage === 100 ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </div>
                {idx < phaseProgress.length - 1 && <div className="w-0.5 h-4 bg-border mt-1" />}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{phase.name}</span>
                  {phase.percentage > 0 && phase.percentage < 100 && (
                    <Badge variant="secondary" className="text-[10px] px-1.5">
                      {phase.completed}/{phase.total}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{phase.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function PartnerJourneyCompact() {
  const { selectedArchetype, archetype } = usePartnerArchetype();
  const { overallProgress } = usePartnerJourneyProgress(selectedArchetype);

  if (!archetype) return null;

  return (
    <div className="px-3 py-2" data-testid="section-partner-journey-compact">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-medium text-muted-foreground">Journey Progress</span>
        <span className="text-[11px] text-muted-foreground">{overallProgress.percentage}%</span>
      </div>
      <Progress value={overallProgress.percentage} className="h-1" />
    </div>
  );
}
