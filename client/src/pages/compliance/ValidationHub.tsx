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
  Heart
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ValidationHub() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [feedbackNotes, setFeedbackNotes] = useState<Record<string, string>>({});

  const orgId = user?.orgProfileId || "F4R5_VnJ6rP3JqF97g8_k"; // Fallback for drill/demo

  // Fetch justifications for the organization
  const { data: justifications, isLoading } = useQuery<any[]>({
    queryKey: [`/api/compliance-justifications/org/${orgId}`],
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string, status: string, notes: string }) => {
      const res = await apiRequest("POST", `/api/compliance-justifications/${id}/feedback`, { status, notes });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/compliance-justifications/org/${orgId}`] });
      toast({ title: "Feedback Recorded", description: "The AI reasoning cache has been updated." });
    }
  });

  const triggerDrillMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/compliance-justifications/drill/${orgId}`, {});
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ 
        title: "Muscle Memory Drill Started", 
        description: `Targeting control: ${data.targetControlId}. Griot is regenerating defense narratives.` 
      });
      // Invalidate after a delay to allow the autonomous pipeline to process
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: [`/api/compliance-justifications/org/${orgId}`] });
      }, 3000);
    }
  });

  const handleFeedback = (id: string, status: 'accepted' | 'rejected') => {
    feedbackMutation.mutate({ id, status, notes: feedbackNotes[id] || "" });
  };

  if (isLoading) {
    return <div className="p-8 space-y-6 bg-[#0a0b0d] min-h-screen text-slate-200"><Skeleton className="h-[600px] w-full" /></div>;
  }

  return (
    <div className="p-8 space-y-8 bg-[#0a0b0d] min-h-screen text-slate-200">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Scale className="h-8 w-8 text-blue-500" />
            Validation Hub
          </h1>
          <p className="text-slate-400 mt-2">
            Dual-Lens Auditor Portal: Verify Griot's Legal Defense and Ethical CDR reasoning.
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="flex gap-4">
            <Badge variant="outline" className="border-blue-500/30 bg-blue-500/5 text-blue-400 px-3 py-1">
              <BrainCircuit className="h-4 w-4 mr-2" />
              Socio-Ethical Reasoning: Active
            </Badge>
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/5 text-emerald-400 px-3 py-1">
              <ShieldCheck className="h-4 w-4 mr-2" />
              Audit Readiness: 98.4%
            </Badge>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="border-purple-500/30 bg-purple-500/5 text-purple-400 hover:bg-purple-500/10"
            onClick={() => triggerDrillMutation.mutate()}
            disabled={triggerDrillMutation.isPending}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Trigger Hardening Drill
          </Button>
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
            <CardTitle className="text-sm font-medium text-slate-400">Avg Combined Adequacy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {justifications && justifications.length > 0 
                ? Math.round(justifications.reduce((acc, curr) => acc + curr.score, 0) / justifications.length) 
                : 0}%
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {justifications?.filter(j => j.status === 'draft').length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {justifications?.length === 0 && (
          <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-xl">
            <p className="text-slate-500 mb-4">No defense narratives identified. Run a hardening drill to stimulate Griot's dual-lens logic.</p>
            <Button onClick={() => triggerDrillMutation.mutate()}>Start Drill</Button>
          </div>
        )}
        {justifications?.map((just) => (
          <Card key={just.id} className="bg-slate-900/80 border-slate-800 overflow-hidden hover:border-slate-700 transition-colors">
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
                    Sovereign Trace: <span className="font-mono text-xs">{just.reasoningTraceId}</span>
                  </CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Legal</span>
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                        {just.legalScore}%
                      </Badge>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Ethical</span>
                      <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                        {just.ethicalScore}%
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Legal Lens */}
                <div className="bg-slate-950/50 rounded-lg p-5 border border-blue-500/10 relative">
                  <div className="absolute top-3 right-3 opacity-20"><Lock className="h-8 w-8 text-blue-400" /></div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-400 mb-3 uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4" />
                    Legal Defense Narrative
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {just.justificationText}
                  </p>
                </div>

                {/* Ethical Lens */}
                <div className="bg-slate-950/50 rounded-lg p-5 border border-emerald-500/10 relative">
                  <div className="absolute top-3 right-3 opacity-20"><Heart className="h-8 w-8 text-emerald-400" /></div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-400 mb-3 uppercase tracking-wider">
                    <Heart className="h-4 w-4" />
                    Ethical CDR Analysis
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {just.ethicalJustificationText || "Analyzing socio-economic impact signals..."}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/30 rounded-lg p-4 border border-slate-800/30">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-purple-400 mb-2">
                  <TrendingUp className="h-4 w-4" />
                  Reasoning Disclaimers & Grounding
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 uppercase font-bold">Regulatory Citations</p>
                    <div className="flex flex-wrap gap-2">
                      {just.verifiableCitations?.citations?.map((cit: any, i: number) => (
                        <Badge key={i} variant="outline" className="bg-slate-900 border-slate-800 text-[10px]">
                          {cit.article || cit}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 uppercase font-bold text-amber-500/70">Human-in-the-Loop Mandatory</p>
                    <p className="text-[10px] leading-tight text-slate-500 italic">
                      This narrative is a cognitive synthesis intended for decision support. Organizations must exert final judgment and verify all legal interpretations with qualified counsel.
                    </p>
                  </div>
                </div>
              </div>

              {just.status === 'draft' && (
                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Auditor Affirmation (Optional Notes)</label>
                    <Textarea 
                      placeholder="Add observations on the dual-lens narrative..."
                      className="bg-slate-950 border-slate-800 focus:border-blue-500"
                      value={feedbackNotes[just.id] || ""}
                      onChange={(e) => setFeedbackNotes({ ...feedbackNotes, [just.id]: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={feedbackMutation.isPending}
                      onClick={() => handleFeedback(just.id, 'accepted')}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Thrust Result
                    </Button>
                    <Button 
                      variant="destructive" 
                      className="flex-1"
                      disabled={feedbackMutation.isPending}
                      onClick={() => handleFeedback(just.id, 'rejected')}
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
    </div>
  );
}
