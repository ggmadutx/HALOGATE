import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Trophy,
  PartyPopper,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  OnboardingChecklist as ChecklistType,
  OnboardingProgress as ProgressType,
} from "@shared/schema";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function OnboardingChecklist() {
  const { toast } = useToast();
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const { data: checklists, isLoading: isLoadingChecklists } = useQuery<ChecklistType[]>({
    queryKey: ["/api/guidance/checklists"],
  });

  const { data: progress, isLoading: isLoadingProgress } = useQuery<ProgressType[]>({
    queryKey: ["/api/guidance/progress"],
  });

  const updateProgressMutation = useMutation({
    mutationFn: async ({ checklistId, status }: { checklistId: string; status: string }) => {
      const existingProgress = progress?.find((p) => p.checklistId === checklistId);

      if (existingProgress) {
        return apiRequest("PATCH", `/api/guidance/progress/${existingProgress.id}`, { status });
      } else {
        return apiRequest("POST", "/api/guidance/progress", { checklistId, status });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guidance/progress"] });
      toast({
        title: "Progress updated",
        description: "Your onboarding progress has been saved.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating progress",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoadingChecklists || isLoadingProgress) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const sortedChecklists = [...(checklists || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  const completedCount = progress?.filter((p) => p.status === "completed").length || 0;
  const totalCount = sortedChecklists.length || 1;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const isComplete = percentage === 100;

  return (
    <Card className="w-full border-halogen-teal/20" data-testid="widget-onboarding-checklist">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              Get Started with Griot
              {isComplete && <PartyPopper className="w-5 h-5 text-halogen-teal" />}
            </CardTitle>
            <CardDescription>Complete these steps to set up your privacy program</CardDescription>
          </div>
          {isComplete && (
            <div className="flex items-center gap-1 text-halogen-teal font-medium animate-bounce">
              <Trophy className="w-5 h-5" />
              <span>100% Complete!</span>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Overall Progress</span>
            <span>{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-2" data-testid="progress-onboarding" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedChecklists.map((item) => {
          const itemProgress = progress?.find((p) => p.checklistId === item.id);
          const isDone = itemProgress?.status === "completed";
          const isExpanded = expandedItems[item.id];

          return (
            <Collapsible
              key={item.id}
              open={isExpanded}
              onOpenChange={() => toggleExpand(item.id)}
              className={cn(
                "border rounded-lg p-3 transition-colors",
                isDone ? "bg-muted/30 border-muted" : "border-border hover:border-halogen-teal/30",
              )}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={`check-${item.id}`}
                  checked={isDone}
                  onCheckedChange={(checked) => {
                    updateProgressMutation.mutate({
                      checklistId: item.id,
                      status: checked ? "completed" : "in_progress",
                    });
                  }}
                  className="mt-1"
                  data-testid={`checkbox-complete-${item.id}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`check-${item.id}`}
                      className={cn(
                        "text-sm font-semibold cursor-pointer",
                        isDone && "text-muted-foreground line-through",
                      )}
                    >
                      {item.title}
                    </label>
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        data-testid={`button-toggle-expand-${item.id}`}
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <CollapsibleContent forceMount>
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm text-muted-foreground mt-2">{item.description}</p>
                          {item.actionUrl && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-3 w-full justify-between group"
                              asChild
                              data-testid={`button-action-${item.id}`}
                            >
                              <a href={item.actionUrl}>
                                {item.actionLabel || "Get Started"}
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                              </a>
                            </Button>
                          )}
                        </motion.div>
                      </CollapsibleContent>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Collapsible>
          );
        })}
      </CardContent>
    </Card>
  );
}
