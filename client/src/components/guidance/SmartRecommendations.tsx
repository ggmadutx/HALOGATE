import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

interface SmartRecommendation {
  id: string;
  userId: string | null;
  orgProfileId: string | null;
  type: string;
  priority: string;
  title: string;
  description: string;
  reason: string | null;
  actionUrl: string | null;
  actionLabel: string | null;
  isActive: boolean;
  isDismissed: boolean;
  isCompleted: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const priorityConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  critical: {
    color: "text-red-500",
    icon: <AlertTriangle className="w-4 h-4" />,
    label: "Critical",
  },
  high: {
    color: "text-orange-500",
    icon: <TrendingUp className="w-4 h-4" />,
    label: "High Priority",
  },
  medium: {
    color: "text-yellow-500",
    icon: <Clock className="w-4 h-4" />,
    label: "Medium",
  },
  low: {
    color: "text-muted-foreground",
    icon: <Lightbulb className="w-4 h-4" />,
    label: "Suggestion",
  },
};

const typeConfig: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> =
  {
    next_step: { label: "Next Step", variant: "default" },
    improvement: { label: "Improvement", variant: "secondary" },
    compliance_gap: { label: "Compliance Gap", variant: "default" },
    best_practice: { label: "Best Practice", variant: "outline" },
  };

export function SmartRecommendations() {
  const { toast } = useToast();

  const {
    data: recommendations,
    isLoading,
    refetch,
  } = useQuery<SmartRecommendation[]>({
    queryKey: ["/api/guidance/recommendations"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      isDismissed,
      isCompleted,
    }: {
      id: string;
      isDismissed?: boolean;
      isCompleted?: boolean;
    }) => {
      return apiRequest("PATCH", `/api/guidance/recommendations/${id}`, {
        isDismissed,
        isCompleted,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guidance/recommendations"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDismiss = (id: string) => {
    updateMutation.mutate({ id, isDismissed: true });
    toast({
      title: "Recommendation dismissed",
      description: "You can view dismissed recommendations in your history.",
    });
  };

  const handleComplete = (id: string) => {
    updateMutation.mutate({ id, isCompleted: true });
    toast({
      title: "Great job!",
      description: "Recommendation marked as complete.",
    });
  };

  const activeRecommendations =
    recommendations?.filter((r) => r.isActive && !r.isDismissed && !r.isCompleted) || [];
  const completedCount = recommendations?.filter((r) => r.isCompleted).length || 0;
  const totalCount = recommendations?.length || 0;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-recommendations">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-primary" />
            <CardTitle>Smart Recommendations</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refetch()}
            data-testid="button-refresh-recommendations"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <CardDescription>AI-powered suggestions to improve your compliance posture</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {totalCount > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Completion Progress</span>
              <span className="font-medium">
                {completedCount}/{totalCount}
              </span>
            </div>
            <Progress value={completionRate} className="h-2" />
          </div>
        )}

        {activeRecommendations.length === 0 ? (
          <div className="space-y-3 py-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider px-1">
              Start here
            </p>
            {[
              {
                label: "Set your target jurisdictions",
                desc: "Select where you operate — we'll generate applicable frameworks",
                href: "/market/mesh",
                priority: "critical",
              },
              {
                label: "Map your cross-border exposure",
                desc: "See which of your existing controls transfer between operating jurisdictions",
                href: "/cross-border-bridge",
                priority: "high",
              },
              {
                label: "Start a framework readiness assessment",
                desc: "Pick a target framework and get a scored report on your authorization readiness",
                href: "/compliance/autopilot",
                priority: "high",
              },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/60 p-3 transition-colors group"
              >
                <div
                  className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${item.priority === "critical" ? "bg-red-500" : "bg-amber-500"}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium group-hover:text-primary transition-colors">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {activeRecommendations.map((rec) => (
              <motion.div
                key={rec.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                layout
              >
                <RecommendationCard
                  recommendation={rec}
                  onDismiss={() => handleDismiss(rec.id)}
                  onComplete={() => handleComplete(rec.id)}
                  isPending={updateMutation.isPending}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}

function RecommendationCard({
  recommendation,
  onDismiss,
  onComplete,
  isPending,
}: {
  recommendation: SmartRecommendation;
  onDismiss: () => void;
  onComplete: () => void;
  isPending: boolean;
}) {
  const priority = priorityConfig[recommendation.priority] || priorityConfig.low;
  const type = typeConfig[recommendation.type] || {
    label: recommendation.type,
    variant: "outline" as const,
  };

  return (
    <div
      className="p-4 rounded-md border space-y-3"
      data-testid={`card-recommendation-${recommendation.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1">
          <div className={cn("mt-0.5", priority.color)}>{priority.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h4 className="font-medium">{recommendation.title}</h4>
              <Badge variant={type.variant} className="text-xs">
                {type.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{recommendation.description}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          disabled={isPending}
          className="flex-shrink-0"
          data-testid={`button-dismiss-${recommendation.id}`}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {recommendation.actionUrl && (
          <Button asChild size="sm" data-testid={`button-action-${recommendation.id}`}>
            <Link href={recommendation.actionUrl}>
              {recommendation.actionLabel || "Take Action"}
              <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={onComplete}
          disabled={isPending}
          data-testid={`button-complete-${recommendation.id}`}
        >
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Mark Complete
        </Button>
        <Badge variant="outline" className={cn("text-xs", priority.color)}>
          {priority.label}
        </Badge>
      </div>
    </div>
  );
}

export function SmartRecommendationsWidget() {
  const { data: recommendations } = useQuery<SmartRecommendation[]>({
    queryKey: ["/api/guidance/recommendations"],
  });

  const activeRecommendations =
    recommendations?.filter((r) => r.isActive && !r.isDismissed && !r.isCompleted) || [];
  const criticalCount = activeRecommendations.filter((r) => r.priority === "critical").length;
  const highCount = activeRecommendations.filter((r) => r.priority === "high").length;

  return (
    <Link href="/ai-recommendations">
      <div
        className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
        data-testid="widget-recommendations"
      >
        <div className="relative">
          <Lightbulb className="w-5 h-5 text-primary" />
          {criticalCount > 0 && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{activeRecommendations.length} Recommendations</p>
          <p className="text-xs text-muted-foreground">
            {criticalCount > 0 && `${criticalCount} critical, `}
            {highCount > 0 && `${highCount} high priority`}
            {criticalCount === 0 && highCount === 0 && "All normal priority"}
          </p>
        </div>
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
      </div>
    </Link>
  );
}
