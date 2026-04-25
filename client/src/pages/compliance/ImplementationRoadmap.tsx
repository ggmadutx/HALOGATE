import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  Rocket,
  Target,
  RefreshCw,
  Plus,
} from "lucide-react";
import { format } from "date-fns";
import type { ImplementationMilestone } from "@shared/schema";
import {
  type CompletionStatus,
  getCompletionBadgeVariant,
  getCompletionLabel,
} from "@shared/status-enums";

const phaseConfig: Record<string, { label: string; color: string; icon: typeof Calendar }> = {
  month_4: {
    label: "Month 4",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    icon: Calendar,
  },
  month_5: {
    label: "Month 5",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    icon: Calendar,
  },
  month_6: {
    label: "Month 6",
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    icon: Calendar,
  },
  post_launch: {
    label: "Post-Launch",
    color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    icon: Rocket,
  },
};

const categoryConfig: Record<string, { label: string; color: string }> = {
  operational_readiness: {
    label: "Operational Readiness",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  external_validation: {
    label: "External Validation",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  },
  executive_signoff: {
    label: "Executive Sign-Off",
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
};

const statusIconMap: Record<string, typeof Clock> = {
  not_started: Clock,
  in_progress: RefreshCw,
  blocked: AlertCircle,
  completed: CheckCircle,
  verified: Target,
  cancelled: XCircle,
};

export default function ImplementationRoadmap() {
  const { toast } = useToast();

  const {
    data: milestones,
    isLoading,
    isError,
  } = useQuery<ImplementationMilestone[]>({
    queryKey: ["/api/implementation-milestones"],
  });

  const seedMilestonesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/implementation-milestones/seed", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/implementation-milestones"] });
      toast({ title: "Milestones Seeded", description: "Month 4-6 roadmap initialized." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Milestones may already exist.",
        variant: "destructive",
      });
    },
  });

  const updateMilestoneStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      percentComplete,
    }: {
      id: string;
      status: string;
      percentComplete?: number;
    }) => {
      const updates: any = { status };
      if (percentComplete !== undefined) updates.percentComplete = percentComplete;
      if (status === "completed" || status === "verified")
        updates.completedAt = new Date().toISOString();
      return apiRequest("PATCH", `/api/implementation-milestones/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/implementation-milestones"] });
      toast({ title: "Status Updated", description: "Milestone status updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    },
  });

  const groupedMilestones =
    milestones?.reduce(
      (acc, m) => {
        const phase = m.phase || "month_4";
        if (!acc[phase]) acc[phase] = [];
        acc[phase].push(m);
        return acc;
      },
      {} as Record<string, ImplementationMilestone[]>,
    ) || {};

  const totalMilestones = milestones?.length || 0;
  const completedMilestones =
    milestones?.filter((m) => m.status === "completed" || m.status === "verified").length || 0;
  const inProgressMilestones = milestones?.filter((m) => m.status === "in_progress").length || 0;
  const blockedMilestones = milestones?.filter((m) => m.status === "blocked").length || 0;
  const overallProgress =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Implementation Roadmap
          </h1>{" "}
          <p className="text-muted-foreground">Strategic implementation milestones</p>{" "}
        </div>{" "}
        {(!milestones || milestones.length === 0) && (
          <Button
            onClick={() => seedMilestonesMutation.mutate()}
            disabled={seedMilestonesMutation.isPending}
            data-testid="button-seed-milestones"
          >
            {" "}
            {seedMilestonesMutation.isPending && (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            )}
            <Plus className="h-4 w-4 mr-2" /> Initialize Roadmap
          </Button>
        )}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Milestones</CardTitle>{" "}
            <Target className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-total-milestones">
              {totalMilestones}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Implementation tasks</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completed</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-completed-milestones">
              {completedMilestones}
            </div>{" "}
            <p className="text-xs text-muted-foreground">{overallProgress}% complete</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>{" "}
            <RefreshCw className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-inprogress-milestones">
              {inProgressMilestones}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Currently active</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Blocked</CardTitle>{" "}
            {blockedMilestones > 0 ? (
              <AlertCircle className="h-4 w-4 text-red-500" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-blocked-milestones">
              {blockedMilestones}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {blockedMilestones === 0 ? "No blockers" : "Require attention"}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle>Overall Progress</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Progress value={overallProgress} className="h-3" />{" "}
          <p className="text-sm text-muted-foreground mt-2">
            {" "}
            {completedMilestones} of {totalMilestones} milestones completed
          </p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {!milestones || milestones.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="py-12">
            {" "}
            <div className="text-center text-muted-foreground">
              {" "}
              <Rocket className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No implementation milestones defined.</p>{" "}
              <p className="text-sm">
                Click "Initialize Roadmap" to set up the Month 4-6 implementation plan.
              </p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-6">
          {" "}
          {Object.entries(groupedMilestones)
            .sort()
            .map(([phase, phaseMilestones]) => {
              const config = phaseConfig[phase] || phaseConfig.month_4;
              return (
                <Card key={phase}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex flex-wrap items-center gap-3">
                      {" "}
                      <Badge className={config.color}>{config.label}</Badge>{" "}
                      <span className="text-sm text-muted-foreground">
                        {" "}
                        {
                          phaseMilestones.filter(
                            (m) => m.status === "completed" || m.status === "verified",
                          ).length
                        }{" "}
                        of {phaseMilestones.length} completed
                      </span>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    {phaseMilestones.map((milestone) => {
                      const status = (milestone.status as CompletionStatus) || "not_started";
                      const statusVariant = getCompletionBadgeVariant(status);
                      const statusLabel = getCompletionLabel(status);
                      const cConfig =
                        categoryConfig[milestone.category] || categoryConfig.operational_readiness;
                      const StatusIcon = statusIconMap[milestone.status || "not_started"] || Clock;
                      return (
                        <div
                          key={milestone.id}
                          className={`p-4 border rounded-md ${
                            milestone.status === "blocked"
                              ? "border-red-500/50 bg-red-50/50 dark:bg-red-900/10"
                              : ""
                          }`}
                          data-testid={`row-milestone-${milestone.id}`}
                        >
                          {" "}
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            {" "}
                            <div className="flex-1">
                              {" "}
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                {" "}
                                <StatusIcon className="h-4 w-4" />{" "}
                                <Badge className={cConfig.color}>{cConfig.label}</Badge>{" "}
                                <Badge variant={statusVariant}>{statusLabel}</Badge>{" "}
                              </div>{" "}
                              <div className="font-medium">{milestone.title}</div>{" "}
                              {milestone.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {milestone.description}
                                </p>
                              )}
                              {(milestone.deliverables || []).length > 0 && (
                                <div className="mt-3">
                                  {" "}
                                  <div className="text-xs font-medium text-muted-foreground mb-1">
                                    Deliverables:
                                  </div>{" "}
                                  <div className="flex flex-wrap gap-1">
                                    {" "}
                                    {(milestone.deliverables || []).map((d, i) => (
                                      <Badge key={i} variant="outline" className="text-xs">
                                        {d}
                                      </Badge>
                                    ))}
                                  </div>{" "}
                                </div>
                              )}
                              {(milestone.acceptanceCriteria || []).length > 0 && (
                                <div className="mt-2">
                                  {" "}
                                  <div className="text-xs font-medium text-muted-foreground mb-1">
                                    Acceptance Criteria:
                                  </div>{" "}
                                  <ul className="text-xs text-muted-foreground list-disc list-inside">
                                    {" "}
                                    {(milestone.acceptanceCriteria || []).map((c, i) => (
                                      <li key={i}>{c}</li>
                                    ))}
                                  </ul>{" "}
                                </div>
                              )}
                              {milestone.completedAt && (
                                <div className="text-xs text-green-600 mt-2">
                                  {" "}
                                  Completed:{" "}
                                  {format(new Date(milestone.completedAt), "MMM d, yyyy")}
                                </div>
                              )}
                            </div>{" "}
                            <Select
                              value={milestone.status || "not_started"}
                              onValueChange={(value) => {
                                const percentComplete =
                                  value === "completed" || value === "verified"
                                    ? 100
                                    : value === "in_progress"
                                      ? 50
                                      : 0;
                                updateMilestoneStatusMutation.mutate({
                                  id: milestone.id,
                                  status: value,
                                  percentComplete,
                                });
                              }}
                            >
                              {" "}
                              <SelectTrigger
                                className="w-36"
                                data-testid={`select-milestone-status-${milestone.id}`}
                              >
                                {" "}
                                <SelectValue />{" "}
                              </SelectTrigger>{" "}
                              <SelectContent>
                                {" "}
                                {Object.entries(statusConfig).map(([key, config]) => (
                                  <SelectItem key={key} value={key}>
                                    {config.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </CardContent>{" "}
                </Card>
              );
            })}
        </div>
      )}
    </div>
  );
}
