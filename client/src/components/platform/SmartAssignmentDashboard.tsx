import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, UserCheck, Scale, BarChart3, Zap, Target } from "lucide-react";

interface AgentWorkload {
  id: number | string;
  agentName: string;
  totalScore: number;
  maxCapacity: number;
  openTasks: number;
  activeIncidents: number;
  pendingDsars: number;
  pendingEscalations: number;
}

interface AssignmentRule {
  id: number | string;
  name: string;
  entityType: string;
  strategy: string;
  targetRoles: string[];
  slaHours: number;
  isActive: boolean;
}

interface AssignmentSuggestion {
  assignee: string;
  assigneeId: string;
  currentWorkload: number;
  maxCapacity: number;
  reason: string;
}

function getWorkloadColor(percent: number): string {
  if (percent < 50) return "bg-green-500";
  if (percent <= 80) return "bg-yellow-500";
  return "bg-red-500";
}

function getWorkloadTextColor(percent: number): string {
  if (percent < 50) return "text-green-600 dark:text-green-400";
  if (percent <= 80) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

export default function SmartAssignmentDashboard() {
  const [entityType, setEntityType] = useState("dsar");
  const [suggestion, setSuggestion] = useState<AssignmentSuggestion | null>(null);

  const { data: workloads = [], isLoading: workloadsLoading } = useQuery<AgentWorkload[]>({
    queryKey: ["/api/smart-assignment/workload"],
  });

  const { data: rules = [], isLoading: rulesLoading } = useQuery<AssignmentRule[]>({
    queryKey: ["/api/smart-assignment/rules"],
  });

  const rebalanceMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/smart-assignment/rebalance"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/smart-assignment/workload"] });
    },
  });

  const toggleRuleMutation = useMutation({
    mutationFn: (id: number | string) =>
      apiRequest("PATCH", `/api/smart-assignment/rules/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/smart-assignment/rules"] });
    },
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/smart-assignment/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/smart-assignment"] });
    },
  });

  const suggestMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/smart-assignment/suggest", { entityType });
      return res.json();
    },
    onSuccess: (data: AssignmentSuggestion) => {
      setSuggestion(data);
    },
  });

  return (
    <div className="space-y-4" data-testid="smart-assignment-dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Workload Distribution</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => rebalanceMutation.mutate()}
              disabled={rebalanceMutation.isPending}
              data-testid="button-rebalance"
            >
              <Scale className="h-4 w-4" />
              {rebalanceMutation.isPending ? "Rebalancing..." : "Rebalance"}
            </Button>
          </CardHeader>
          <CardContent>
            {workloadsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-full bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : workloads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Users className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No workload data available</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => seedMutation.mutate()}
                  disabled={seedMutation.isPending}
                  data-testid="button-seed-workload"
                >
                  {seedMutation.isPending ? "Seeding..." : "Seed Default Rules"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {workloads.map((agent) => {
                  const percent =
                    agent.maxCapacity > 0
                      ? Math.round((agent.totalScore / agent.maxCapacity) * 100)
                      : 0;
                  return (
                    <div
                      key={agent.id}
                      className="space-y-1"
                      data-testid={`workload-agent-${agent.id}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{agent.agentName}</span>
                        <span className={`text-sm font-semibold ${getWorkloadTextColor(percent)}`}>
                          {percent}%
                        </span>
                      </div>
                      <div className="relative h-2 w-full rounded-full bg-secondary">
                        <div
                          className={`h-full rounded-full transition-all ${getWorkloadColor(percent)}`}
                          style={{ width: `${Math.min(percent, 100)}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <span>Tasks: {agent.openTasks}</span>
                        <span>Incidents: {agent.activeIncidents}</span>
                        <span>DSARs: {agent.pendingDsars}</span>
                        <span>Escalations: {agent.pendingEscalations}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Assignment Rules</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {rulesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-3 rounded-md border">
                    <div className="h-4 w-40 bg-muted animate-pulse rounded mb-2" />
                    <div className="h-3 w-56 bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : rules.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Target className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No assignment rules configured</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => seedMutation.mutate()}
                  disabled={seedMutation.isPending}
                  data-testid="button-seed-rules"
                >
                  {seedMutation.isPending ? "Seeding..." : "Seed Default Rules"}
                </Button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-md border p-3 space-y-2"
                    data-testid={`rule-${rule.id}`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">{rule.name}</span>
                        <Badge
                          variant={rule.isActive ? "success" : "secondary"}
                          className="no-default-hover-elevate"
                        >
                          {rule.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <Switch
                        checked={rule.isActive}
                        onCheckedChange={() => toggleRuleMutation.mutate(rule.id)}
                        disabled={toggleRuleMutation.isPending}
                        data-testid={`switch-rule-${rule.id}`}
                      />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      <span>Type: {rule.entityType}</span>
                      <span>Strategy: {rule.strategy}</span>
                      <span>SLA: {rule.slaHours}h</span>
                      {rule.targetRoles && rule.targetRoles.length > 0 && (
                        <span>Roles: {rule.targetRoles.join(", ")}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Assignment Suggestion</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={entityType} onValueChange={setEntityType}>
              <SelectTrigger className="w-[180px]" data-testid="select-entity-type">
                <SelectValue placeholder="Entity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dsar">DSAR</SelectItem>
                <SelectItem value="incident">Incident</SelectItem>
                <SelectItem value="task">Task</SelectItem>
                <SelectItem value="escalation">Escalation</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => suggestMutation.mutate()}
              disabled={suggestMutation.isPending}
              data-testid="button-get-suggestion"
            >
              <Target className="h-4 w-4" />
              {suggestMutation.isPending ? "Finding..." : "Get Suggestion"}
            </Button>
          </div>

          {suggestion && (
            <div className="mt-4 rounded-md border p-4" data-testid="suggestion-result">
              <div className="flex items-center gap-3 flex-wrap">
                <UserCheck className="h-8 w-8 text-green-500" />
                <div className="flex-1">
                  <p className="text-sm font-semibold" data-testid="text-suggested-assignee">
                    {suggestion.assignee}
                  </p>
                  <p className="text-xs text-muted-foreground">{suggestion.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {suggestion.currentWorkload}/{suggestion.maxCapacity}
                  </p>
                  <p className="text-xs text-muted-foreground">Current Load</p>
                  <Progress
                    value={
                      suggestion.maxCapacity > 0
                        ? (suggestion.currentWorkload / suggestion.maxCapacity) * 100
                        : 0
                    }
                    className="h-2 w-24 mt-1"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
