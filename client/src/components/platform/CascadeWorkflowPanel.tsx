import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Workflow, Zap, ArrowDown, Play, Pause, CheckCircle, XCircle, Clock } from "lucide-react";

interface CascadeStep {
  name: string;
  action: string;
  order: number;
}

interface CascadeDefinition {
  id: number | string;
  name: string;
  description?: string;
  triggerEventType: string;
  steps: CascadeStep[];
  isActive: boolean;
  executionCount: number;
  lastExecutedAt?: string | null;
}

interface CascadeExecution {
  id: number | string;
  definitionName: string;
  triggerEvent: string;
  status: string;
  stepsCompleted: number;
  stepsTotal: number;
  startedAt: string;
  duration?: number | null;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const executionStatusStyles: Record<
  string,
  { variant: "success" | "default" | "destructive" | "secondary"; pulse?: boolean }
> = {
  completed: { variant: "success" },
  running: { variant: "default", pulse: true },
  failed: { variant: "destructive" },
  pending: { variant: "secondary" },
};

export default function CascadeWorkflowPanel() {
  const { data: definitions = [], isLoading: defsLoading } = useQuery<CascadeDefinition[]>({
    queryKey: ["/api/cascade-workflows"],
  });

  const { data: executions = [], isLoading: execsLoading } = useQuery<CascadeExecution[]>({
    queryKey: ["/api/cascade-workflows/executions"],
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number | string) => apiRequest("PATCH", `/api/cascade-workflows/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cascade-workflows"] });
    },
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/cascade-workflows/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cascade-workflows"] });
    },
  });

  return (
    <Card data-testid="cascade-workflow-panel">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <Workflow className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg">Cascade Workflows</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="definitions">
          <TabsList>
            <TabsTrigger value="definitions" data-testid="tab-definitions">
              Cascade Definitions
            </TabsTrigger>
            <TabsTrigger value="executions" data-testid="tab-executions">
              Execution History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="definitions">
            {defsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-4 rounded-md border">
                    <div className="h-5 w-48 bg-muted animate-pulse rounded mb-2" />
                    <div className="h-4 w-64 bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : definitions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Workflow className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No cascade workflows defined</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => seedMutation.mutate()}
                  disabled={seedMutation.isPending}
                  data-testid="button-seed-cascades"
                >
                  {seedMutation.isPending ? "Seeding..." : "Seed Default Cascades"}
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-4 pr-3">
                  {definitions.map((def) => (
                    <div
                      key={def.id}
                      className="rounded-md border p-4 space-y-3"
                      data-testid={`cascade-def-${def.id}`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold">{def.name}</span>
                            <Badge
                              variant={def.isActive ? "success" : "secondary"}
                              className="no-default-hover-elevate"
                            >
                              {def.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          {def.description && (
                            <p className="text-xs text-muted-foreground mt-1">{def.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <Switch
                            checked={def.isActive}
                            onCheckedChange={() => toggleMutation.mutate(def.id)}
                            disabled={toggleMutation.isPending}
                            data-testid={`switch-toggle-${def.id}`}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Zap className="h-3 w-3" />
                          Trigger: {def.triggerEventType}
                        </span>
                        <span>{def.steps?.length ?? 0} steps</span>
                        <span>{def.executionCount} executions</span>
                        {def.lastExecutedAt && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Last: {timeAgo(def.lastExecutedAt)}
                          </span>
                        )}
                      </div>

                      {def.steps && def.steps.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          <Badge variant="outline" className="no-default-hover-elevate text-xs">
                            <Zap className="h-3 w-3 mr-1" />
                            Trigger
                          </Badge>
                          {def.steps
                            .sort((a, b) => a.order - b.order)
                            .map((step, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <ArrowDown className="h-3 w-3 text-muted-foreground" />
                                <Badge
                                  variant="secondary"
                                  className="no-default-hover-elevate text-xs"
                                >
                                  {step.name || step.action}
                                </Badge>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="executions">
            {execsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-3 rounded-md border">
                    <div className="h-4 w-40 bg-muted animate-pulse rounded mb-2" />
                    <div className="h-3 w-56 bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : executions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Play className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No execution history yet</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-2 pr-3">
                  {executions.map((exec) => {
                    const style =
                      executionStatusStyles[exec.status] || executionStatusStyles.pending;
                    return (
                      <div
                        key={exec.id}
                        className="rounded-md border p-3 flex items-center gap-3 flex-wrap"
                        data-testid={`execution-${exec.id}`}
                      >
                        {exec.status === "completed" && (
                          <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        )}
                        {exec.status === "failed" && (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                        {exec.status === "running" && (
                          <Play className="h-4 w-4 text-blue-500 shrink-0 animate-pulse" />
                        )}
                        {exec.status === "pending" && (
                          <Pause className="h-4 w-4 text-gray-400 shrink-0" />
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium">{exec.definitionName}</span>
                            <Badge
                              variant={style.variant}
                              className={`no-default-hover-elevate ${style.pulse ? "animate-pulse" : ""}`}
                            >
                              {exec.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{exec.triggerEvent}</p>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0 flex-wrap">
                          <span>
                            {exec.stepsCompleted}/{exec.stepsTotal} steps
                          </span>
                          {exec.duration != null && <span>{exec.duration}ms</span>}
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {timeAgo(exec.startedAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
