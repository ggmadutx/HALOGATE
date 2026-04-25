import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { ArrowRight, Sparkles, X, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { type AdminArchetypeId, ADMIN_ARCHETYPES } from "@/lib/adminArchetypes";
import { useAdminArchetype, useAdminJourneyProgress } from "@/hooks/useAdminArchetype";

export function AdminArchetypeSelectorDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { setSelectedArchetype } = useAdminArchetype();
  const archetypeList = Object.values(ADMIN_ARCHETYPES);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="text-admin-archetype-dialog-title">
            Select Your Admin Role
          </DialogTitle>
          <DialogDescription>
            Choose your primary function to personalize navigation, quick actions, and workflow
            guidance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 mt-2">
          {archetypeList.map((arch) => {
            const Icon = arch.icon;
            return (
              <button
                key={arch.id}
                className="flex items-start gap-4 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                onClick={() => {
                  setSelectedArchetype(arch.id);
                  onOpenChange(false);
                }}
                data-testid={`button-admin-archetype-${arch.id}`}
              >
                <div className={cn("p-2.5 rounded-lg bg-primary/10 shrink-0", arch.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                    {arch.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{arch.tagline}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">
                    {arch.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-1 shrink-0" />
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminArchetypeBanner() {
  const { archetype, setSelectedArchetype } = useAdminArchetype();
  const [selectorOpen, setSelectorOpen] = useState(false);

  if (!archetype) return null;

  const Icon = archetype.icon;

  return (
    <>
      <Card
        className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent"
        data-testid="card-admin-archetype-banner"
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={cn("p-2 rounded-lg bg-primary/10", archetype.color)}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm" data-testid="text-admin-archetype-name">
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
                data-testid="button-change-admin-archetype"
              >
                Change
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSelectedArchetype(null)}
                data-testid="button-dismiss-admin-archetype"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <AdminArchetypeSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
    </>
  );
}

export function AdminQuickActions() {
  const { archetype } = useAdminArchetype();
  if (!archetype || archetype.quickActions.length === 0) return null;

  return (
    <Card data-testid="card-admin-quick-actions">
      <CardContent className="p-4">
        <h3 className="text-sm font-medium mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {archetype.quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <button
                className="w-full p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left"
                data-testid={`button-admin-quick-action-${action.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <p className="text-xs font-medium truncate">{action.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                  {action.description}
                </p>
              </button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminOnboardingPrompt() {
  const { selectedArchetype } = useAdminArchetype();
  const [selectorOpen, setSelectorOpen] = useState(false);

  if (selectedArchetype) return null;

  return (
    <>
      <Card
        className="border-dashed border-2 border-primary/30 bg-primary/5"
        data-testid="card-admin-archetype-prompt"
      >
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm">Personalize your admin view</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select your admin role to see relevant tools, recommended workflows, and a tailored
                navigation experience.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setSelectorOpen(true)}
              data-testid="button-admin-personalize-prompt"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <AdminArchetypeSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
    </>
  );
}

export function AdminJourneyProgressWidget() {
  const { selectedArchetype, archetype } = useAdminArchetype();
  const { phaseProgress, overallProgress } = useAdminJourneyProgress(selectedArchetype);

  if (!archetype || phaseProgress.length === 0) return null;

  return (
    <Card data-testid="card-admin-journey-progress">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Your Journey</CardTitle>
          <Badge variant="outline" className="text-xs">
            {overallProgress.percentage}% complete
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress
          value={overallProgress.percentage}
          className="h-2"
          data-testid="progress-admin-overall"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {phaseProgress.map((phase) => (
            <div
              key={phase.id}
              className="p-3 rounded-lg border border-border space-y-1.5"
              data-testid={`admin-journey-phase-${phase.id}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium truncate pr-1">{phase.name}</p>
                {phase.percentage === 100 && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                )}
              </div>
              <Progress value={phase.percentage} className="h-1" />
              <p className="text-[10px] text-muted-foreground">
                {phase.completed}/{phase.total} explored
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminJourneyCompact() {
  const { selectedArchetype, archetype } = useAdminArchetype();
  const { overallProgress } = useAdminJourneyProgress(selectedArchetype);

  if (!archetype) return null;

  return (
    <div className="px-3 py-2" data-testid="admin-journey-compact">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
          Journey
        </span>
        <span className="text-[10px] text-muted-foreground">{overallProgress.percentage}%</span>
      </div>
      <Progress value={overallProgress.percentage} className="h-1" />
    </div>
  );
}
