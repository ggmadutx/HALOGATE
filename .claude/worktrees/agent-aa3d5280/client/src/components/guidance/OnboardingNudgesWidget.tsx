import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Lightbulb, CheckCircle2, Info, AlertTriangle, X, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

interface OnboardingNudge {
  id: string;
  type: "tip" | "warning" | "success" | "info";
  category: string;
  title: string;
  message: string;
  action?: {
    label: string;
    url: string;
  };
  dismissable: boolean;
  priority: number;
}

interface OnboardingProgress {
  overallProgress: number;
  completedSteps: string[];
  nextSteps: OnboardingNudge[];
  milestones: {
    programCreated: boolean;
    policiesGenerated: boolean;
    evidenceCollected: boolean;
    vendorsAdded: boolean;
    firstAuditReady: boolean;
  };
}

export default function OnboardingNudgesWidget() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: progress, isLoading } = useQuery<OnboardingProgress>({
    queryKey: ["/api/onboarding/progress"],
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/onboarding/nudges/${id}/dismiss`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/progress"] });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Getting Started
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-12 bg-muted animate-pulse rounded" />
            <div className="h-12 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!progress) {
    return null;
  }

  // Hide widget when 100% complete
  if (progress.overallProgress >= 100) {
    return null;
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case "info":
        return <Info className="h-4 w-4 text-blue-600" />;
      case "tip":
      default:
        return <Lightbulb className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getVariant = (type: string) => {
    switch (type) {
      case "success":
        return "default";
      case "warning":
        return "destructive";
      default:
        return "default";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Getting Started
            </CardTitle>
            <CardDescription>
              {progress.overallProgress}% complete
            </CardDescription>
          </div>
          <Badge variant="secondary" className="text-sm">
            {progress.completedSteps.length}/5 steps
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress value={progress.overallProgress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {progress.overallProgress < 30
              ? "Just getting started"
              : progress.overallProgress < 70
              ? "Making good progress"
              : "Almost there!"}
          </p>
        </div>

        {/* Completed Steps */}
        {progress.completedSteps.length > 0 && (
          <div className="space-y-1">
            <p className="text-sm font-medium">Completed:</p>
            {progress.completedSteps.slice(0, 2).map((step, index) => (
              <div key={index} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                {step}
              </div>
            ))}
          </div>
        )}

        {/* Next Steps */}
        {progress.nextSteps.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium">Next Steps:</p>
            {progress.nextSteps.map((nudge) => (
              <Alert key={nudge.id} variant={getVariant(nudge.type)} className="relative">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      {getIcon(nudge.type)}
                      <AlertTitle className="text-sm">{nudge.title}</AlertTitle>
                    </div>
                    <AlertDescription className="text-xs">
                      {nudge.message}
                    </AlertDescription>
                    <div className="flex gap-2">
                      {nudge.action && (
                        <Button
                          size="sm"
                          onClick={() => navigate(nudge.action.url)}
                          className="h-8"
                        >
                          {nudge.action.label}
                          <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      )}
                      {nudge.dismissable && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => dismissMutation.mutate(nudge.id)}
                          className="h-8"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        )}

        {/* Milestones Summary */}
        <div className="pt-2 border-t">
          <div className="grid grid-cols-2 gap-2 text-xs">
            {Object.entries(progress.milestones).map(([key, value]) => (
              <div key={key} className="flex items-center gap-1">
                {value ? (
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-muted-foreground" />
                )}
                <span className={value ? "text-muted-foreground" : "text-muted-foreground/60"}>
                  {key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())
                    .trim()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
