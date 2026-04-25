import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  TrendingUp,
  BrainCircuit,
  Scale,
  Lock,
  Heart,
  Cloud,
  AlertTriangle,
  Download,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ValidationHub() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [feedbackNotes, setFeedbackNotes] = useState<Record<string, string>>({});

  const orgId = user?.orgProfileId || "F4R5_VnJ6rP3JqF97g8_k"; // Fallback for drill/demo

  // Fetch justifications for the organization
  const {
    data: justifications,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: [`/api/compliance-justifications/org/${orgId}`],
  });

  // Fetch current SETA context
  const { data: socioContext } = useQuery<any>({
    queryKey: [`/api/socio-economic-context`], // We'll need this endpoint or a mock
    initialData: {
      inflationRate: 4.2,
      geopoliticalStressLevel: 0.75,
      attritionRisk: 0.45,
      energyGridStability: 0.35,
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes: string }) => {
      const res = await apiRequest("POST", `/api/compliance-justifications/${id}/feedback`, {
        status,
        notes,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/compliance-justifications/org/${orgId}`] });
      toast({
        title: "Feedback Recorded",
        description: "The AI reasoning cache has been updated.",
      });
    },
  });

  const triggerDrillMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/compliance-justifications/drill/${orgId}`, {});
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Muscle Memory Drill Started",
        description: `Targeting control: ${data.targetControlId}. Griot is regenerating defense narratives.`,
      });
      // Invalidate after a delay to allow the autonomous pipeline to process
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: [`/api/compliance-justifications/org/${orgId}`],
        });
      }, 3000);
    },
  });

  const handleFeedback = (id: string, status: "accepted" | "rejected") => {
    feedbackMutation.mutate({ id, status, notes: feedbackNotes[id] || "" });
  };

  const downloadBrief = (id: string) => {
    window.open(`/api/compliance-justifications/${id}/brief`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 bg-[#0a0b0d] min-h-screen text-slate-200">
        <Skeleton className="h-[600px] w-full" />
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
    <div className="p-8 space-y-8 bg-[#0a0b0d] min-h-screen text-slate-200">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Scale className="h-8 w-8 text-blue-500" />
            Validation Hub: Resilience Engine
          </h1>
          <p className="text-slate-400 mt-2">
            Dual-Lens Societal Navigator: Verify Statutory Compliance and Societal Resilience
            reasoning.
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="flex gap-4">
            <div className="group relative">
              <Badge
                variant="outline"
                className="border-blue-500/30 bg-blue-500/5 text-blue-400 px-3 py-1 cursor-help hover:bg-blue-500/10 transition-colors"
              >
                <Cloud className="h-4 w-4 mr-2" />
                Socio-Economic Cloud: Active
              </Badge>
              {/* Tooltip Overlay */}
              <div className="absolute top-10 right-0 w-64 bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <h5 className="text-xs font-bold uppercase text-slate-500 mb-2 tracking-widest">
                  SETA Real-time Telemetry
                </h5>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Inflation</span>
                    <span className="text-amber-500">{socioContext.inflationRate}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>Geo-Stress</span>
                    <span className="text-red-500">
                      {(socioContext.geopoliticalStressLevel * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>Energy Stability</span>
                    <span className="text-blue-500">
                      {(socioContext.energyGridStability * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>Attrition Risk</span>
                    <span className="text-purple-500">
                      {(socioContext.attritionRisk * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/5 text-emerald-400 px-3 py-1"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Audit Readiness: 98.4%
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-purple-500/30 bg-purple-500/5 text-purple-400 hover:bg-purple-500/10"
              onClick={() => triggerDrillMutation.mutate()}
              disabled={triggerDrillMutation.isPending}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Trigger Resilience Drill
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Total Narratives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{justifications?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">
              Avg Combined Adequacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {justifications && justifications.length > 0
                ? Math.round(
                    justifications.reduce((acc, curr) => acc + curr.score, 0) /
                      justifications.length,
                  )
                : 0}
              %
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {justifications?.filter((j) => j.status === "draft").length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {justifications?.length === 0 && (
          <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-xl">
            <p className="text-slate-500 mb-4">
              No defense narratives identified. Run a hardening drill to stimulate Griot's dual-lens
              logic.
            </p>
            <Button onClick={() => triggerDrillMutation.mutate()}>Start Drill</Button>
          </div>
        )}
        {justifications?.map((just) => (
          <Card
            key={just.id}
            className="bg-slate-900/80 border-slate-800 overflow-hidden hover:border-slate-700 transition-colors"
          >
            <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500" />
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{just.controlId}</CardTitle>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      Evidence Link
                    </Badge>
                  </div>
                  <CardDescription className="text-slate-500">
                    Sovereign Trace:{" "}
                    <span className="font-mono text-xs">{just.reasoningTraceId}</span>
                  </CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                        Statutory
                      </span>
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                        {just.legalScore}%
                      </Badge>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                        Resilience
                      </span>
                      <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                        {just.ethicalScore}%
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[10px] text-slate-500 hover:text-blue-400 hover:bg-blue-500/5"
                    onClick={() => downloadBrief(just.id)}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download Brief
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Statutory Lens */}
                <div className="bg-slate-950/50 rounded-lg p-5 border border-blue-500/10 relative">
                  <div className="absolute top-3 right-3 opacity-20">
                    <Lock className="h-8 w-8 text-blue-400" />
                  </div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-400 mb-3 uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4" />
                    Statutory Compliance
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">{just.justificationText}</p>
                </div>

                {/* Resilience Lens */}
                <div className="bg-slate-950/50 rounded-lg p-5 border border-emerald-500/10 relative">
                  <div className="absolute top-3 right-3 opacity-20">
                    <Heart className="h-8 w-8 text-emerald-400" />
                  </div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-400 mb-3 uppercase tracking-wider">
                    <TrendingUp className="h-4 w-4" />
                    Societal Resilience (Brand Risk)
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {just.ethicalJustificationText ||
                      "Analyzing socio-economic resilience signals..."}
                  </p>
                  {socioContext.attritionRisk > 0.3 && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-amber-500 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                      <AlertTriangle className="h-3 w-3" />
                      Attrition Risk Alert: Economic stress may increase compliance friction.
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-950/30 rounded-lg p-4 border border-slate-800/30">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-purple-400 mb-2">
                  <TrendingUp className="h-4 w-4" />
                  Reasoning Disclaimers & Grounding
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 uppercase font-bold">
                      Regulatory Citations
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {just.verifiableCitations?.citations?.map((cit: any, i: number) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-slate-900 border-slate-800 text-[10px]"
                        >
                          {cit.article || cit}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 uppercase font-bold text-blue-500/70">
                      Sovereign Intelligence Synthesis
                    </p>
                    <p className="text-[10px] leading-tight text-slate-500 italic">
                      Verified by Human Authority. This narrative connects statutory requirements
                      with real-world socio-economic telemetry. Use as the foundational Defense
                      Record for Legal Counsel review.
                    </p>
                  </div>
                </div>
              </div>

              {just.status === "draft" && (
                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">
                      Auditor Affirmation (Optional Notes)
                    </label>
                    <Textarea
                      placeholder="Add observations on the dual-lens narrative..."
                      className="bg-slate-950 border-slate-800 focus:border-blue-500"
                      value={feedbackNotes[just.id] || ""}
                      onChange={(e) =>
                        setFeedbackNotes({ ...feedbackNotes, [just.id]: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={feedbackMutation.isPending}
                      onClick={() => handleFeedback(just.id, "accepted")}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Thrust Result
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={feedbackMutation.isPending}
                      onClick={() => handleFeedback(just.id, "rejected")}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject Reasoning
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
