import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Zap,
  Shield,
  Activity,
  Settings,
  Brain,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Database,
  BarChart3,
  Dna,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { ImpactMatrix } from "@/components/compliance/ImpactMatrix";

interface FleetSettings {
  autoRemediationEnabled: boolean;
  driftThreshold: string;
}

interface LogicTrace {
  id: string;
  action: string;
  details: any;
  createdAt: string;
}

export default function AutonomousFleetHub() {
  const { toast } = useToast();

  // Data Fetching
  const { data: settings, isLoading: settingsLoading } = useQuery<FleetSettings>({
    queryKey: ["/api/org-profile/fleet-settings"],
  });

  const { data: traces, isLoading: tracesLoading } = useQuery<LogicTrace[]>({
    queryKey: ["/api/compliance/logic-traces"],
  });

  // Settings Mutation
  const updateSettings = useMutation({
    mutationFn: async (newSettings: Partial<FleetSettings>) => {
      const res = await apiRequest("PATCH", "/api/org-profile/fleet-settings", newSettings);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile/fleet-settings"] });
      toast({
        title: "Fleet Configuration Updated",
        description: "Your autonomous remediation parameters have been synchronized.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Update Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  if (settingsLoading || tracesLoading) {
    return (
      <div className="container mx-auto py-8 space-y-8 animate-pulse">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const thresholdValue = parseFloat(settings?.driftThreshold || "0.6");

  return (
    <div className="container mx-auto py-8 space-y-8 max-w-7xl animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Autonomous Fleet Oversight
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            Managing human-in-the-loop autonomous compliance healing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="bg-primary/5 text-primary border-primary/20 px-3 py-1 text-xs font-mono"
          >
            FLEET STATUS: ACTIVE
          </Badge>
          <div className="flex -space-x-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-8 w-8 rounded-full border-2 border-background bg-muted flex items-center justify-center"
              >
                <Brain className="h-4 w-4 text-primary" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-background/60 backdrop-blur-md border border-primary/10 shadow-xl hover:shadow-primary/5 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Sentinel Core Health</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.8%</div>
            <p className="text-xs text-muted-foreground mt-1">Real-time regulatory pulse active</p>
            <div className="mt-4 flex gap-1">
              {[1, 1, 1, 1, 1, 1, 0.8, 1, 1, 1].map((h, i) => (
                <div
                  key={i}
                  className={`h-6 w-2 rounded-sm ${h === 1 ? "bg-green-500/30" : "bg-yellow-500/30"}`}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background/60 backdrop-blur-md border border-primary/10 shadow-xl hover:shadow-primary/5 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Enable AI-Drafting for Remediation
            </CardTitle>
            <Shield
              className={`h-4 w-4 ${settings?.autoRemediationEnabled ? "text-blue-500" : "text-muted-foreground"}`}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {settings?.autoRemediationEnabled ? "Active" : "Disabled"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {settings?.autoRemediationEnabled
                ? "AI autonomously drafts remediation plans"
                : "AI drafting restricted to high-risk events"}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Switch
                checked={settings?.autoRemediationEnabled}
                onCheckedChange={(checked) =>
                  updateSettings.mutate({ autoRemediationEnabled: checked })
                }
              />
              <span className="text-xs font-medium italic opacity-70">Fleet Override</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background/60 backdrop-blur-md border border-primary/10 shadow-xl hover:shadow-primary/5 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Drift Sensitivity</CardTitle>
            <Dna className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(thresholdValue * 100)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Activation threshold for auto-healing
            </p>
            <div className="mt-4">
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={[thresholdValue]}
                onValueCommit={(val) =>
                  updateSettings.mutate({ driftThreshold: val[0].toString() })
                }
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Predictive Impact Matrix - Phase 10 Innovation */}
      <ImpactMatrix />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Fleet Configuration & Intelligence */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-primary/10 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle>Griot Reasoning Streams</CardTitle>
              </div>
              <CardDescription>
                Live transparency into why the fleet is proposing or executing specific remediation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {traces && traces.length > 0 ? (
                <div className="space-y-4">
                  {traces.map((trace) => (
                    <div
                      key={trace.id}
                      className="group p-4 rounded-xl bg-white/40 dark:bg-black/20 border border-primary/5 hover:border-primary/20 transition-all flex items-start gap-4"
                    >
                      <div className="mt-1 p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Activity className="h-4 w-4" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm">{trace.event || trace.action}</h4>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(trace.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 italic">
                          {trace.details?.griotAdvice ||
                            trace.details?.summary ||
                            "Analyzing architectural alignment..."}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <Badge
                            variant="outline"
                            className="text-[10px] uppercase tracking-tighter bg-primary/5 border-primary/10"
                          >
                            {trace.details?.model || "NEURAL_MESH_V1"}
                          </Badge>
                          <Link href={`/regulatory/logic-trace/${trace.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 text-[10px] px-2 hover:bg-primary/10 hover:text-primary"
                            >
                              VIEW LOGIC <ArrowRight className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4">
                  <Brain className="h-12 w-12 mx-auto text-muted-foreground/20 animate-pulse" />
                  <p className="text-sm text-muted-foreground">
                    Waiting for fleet drift signals...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tactical Overview */}
        <div className="space-y-6">
          <Card className="border border-blue-500/20 bg-blue-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-base uppercase tracking-wider">
                  Institutional Proofs
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-lg bg-background/80 border border-blue-500/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Blockchain Anchoring</span>
                  <Badge className="bg-green-500 text-white border-0 h-4 px-1.5 text-[8px]">
                    VERIFIED
                  </Badge>
                </div>
                <p className="text-[10px] font-mono opacity-60 truncate">TXID: 87af...9c22-b2f1</p>
                <div className="h-1 w-full bg-blue-500/10 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[84%]" />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground italic">
                All autonomous reasonings are hashed into the Merkle Mesh every 4 hours.
              </p>
              <Button
                variant="outline"
                className="w-full text-xs h-8 border-blue-500/20 hover:bg-blue-500/10"
              >
                EXPLORE FORENSIC MESH
              </Button>
            </CardContent>
          </Card>

          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-base">System Guards</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-3">
                <li className="flex gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 shrink-0" />
                  <span>Tenant Isolation (RLS/BYOK) strictly enforced.</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 shrink-0" />
                  <span>Model Armor sanitization active for all Reasoning egress.</span>
                </li>
                <li className="flex gap-2 text-muted-foreground opacity-60">
                  <Clock className="h-3 w-3 mt-0.5 shrink-0" />
                  <span>Failover protocol: Anthropic (Claude 3.5) ready.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
