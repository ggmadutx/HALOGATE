import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { BarChart3, Info, AlertTriangle, Zap, ArrowUpRight, Target } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";

interface ControlImpact {
  framework: string;
  clause: string;
  severity: number;
  remediation_hint: string;
}

interface Regulation {
  id: string;
  sourceName: string;
  jurisdiction: string;
  griotSummary: {
    summary: string;
    control_impacts: ControlImpact[];
  };
}

export function ImpactMatrix() {
  const { toast } = useToast();
  const [selectedCell, setSelectedCell] = useState<{
    reg: string;
    control: string;
    impact: ControlImpact;
  } | null>(null);

  const { data: regulations, isLoading } = useQuery<Regulation[]>({
    queryKey: ["/api/regulatory-ingestion/pending"], // We'll show pending impacts
  });

  const healMutation = useMutation({
    mutationFn: async (vars: { framework: string; clause: string }) => {
      const res = await apiRequest("POST", "/api/remediation/initiate-healing", vars);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/remediation-plans"] });
      toast({
        title: "Remediation Initiated",
        description: `Plan "${data.title}" has been created with status: ${data.status.toUpperCase()}.`,
        action: (
          <Link href={`/operations/remediation-dashboard`}>
            <Badge className="cursor-pointer bg-primary">VIEW PLAN</Badge>
          </Link>
        ),
      });
    },
    onError: (err: any) => {
      toast({
        title: "Healing Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <Skeleton className="h-[400px] w-full rounded-2xl" />;
  }

  // Aggregate all unique controls from the regulations
  const allControls = Array.from(
    new Set(
      regulations?.flatMap(
        (r) => r.griotSummary.control_impacts?.map((ci) => `${ci.framework}:${ci.clause}`) || [],
      ),
    ),
  ).slice(0, 10); // Limit for the matrix view

  const getImpact = (reg: Regulation, controlKey: string) => {
    return reg.griotSummary.control_impacts?.find(
      (ci) => `${ci.framework}:${ci.clause}` === controlKey,
    );
  };

  const getSeverityColor = (severity: number) => {
    if (severity >= 8) return "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]";
    if (severity >= 6) return "bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.3)]";
    if (severity >= 4) return "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.2)]";
    return "bg-blue-500/40";
  };

  return (
    <Card className="border border-primary/10 bg-background/50 backdrop-blur-xl overflow-hidden sovereign-glow">
      <CardHeader className="border-b border-primary/5 bg-primary/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <CardTitle>Predictive Impact Matrix</CardTitle>
          </div>
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
            MATURITY LEVEL: 4
          </Badge>
        </div>
        <CardDescription>
          Mapping neural regulatory signals to granular internal compliance controls.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Matrix Grid */}
          <div className="flex-1 overflow-x-auto">
            <div className="inline-block min-w-full align-middle">
              <table className="min-w-full divide-y divide-primary/10 border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-[10px] uppercase font-black tracking-widest text-muted-foreground w-32 border-b border-r border-primary/10">
                      CONTROL
                    </th>
                    {regulations?.map((reg) => (
                      <th
                        key={reg.id}
                        className="p-2 text-center text-[10px] uppercase font-black tracking-widest text-muted-foreground border-b border-primary/10 min-w-[100px]"
                      >
                        <div className="rotate-[-45deg] origin-bottom-left inline-block truncate w-24">
                          {reg.sourceName}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {allControls.map((controlKey) => {
                    const [framework, clause] = controlKey.split(":");
                    return (
                      <tr key={controlKey} className="hover:bg-primary/5 transition-colors">
                        <td className="p-2 text-[10px] font-mono border-r border-primary/10 whitespace-nowrap">
                          <span className="text-primary font-bold">{framework}</span>
                          <span className="text-muted-foreground ml-1">{clause}</span>
                        </td>
                        {regulations?.map((reg) => {
                          const impact = getImpact(reg, controlKey);
                          return (
                            <td
                              key={`${reg.id}-${controlKey}`}
                              className="p-1 border-r border-primary/5 last:border-r-0 text-center"
                            >
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <motion.div
                                      whileHover={{ scale: 1.1 }}
                                      onClick={() =>
                                        impact &&
                                        setSelectedCell({
                                          reg: reg.sourceName,
                                          control: controlKey,
                                          impact,
                                        })
                                      }
                                      className={`h-6 w-full rounded-sm cursor-pointer transition-all ${
                                        impact
                                          ? getSeverityColor(impact.severity)
                                          : "bg-muted/20 opacity-20"
                                      } ${selectedCell?.reg === reg.sourceName && selectedCell?.control === controlKey ? "ring-2 ring-primary ring-offset-1" : ""}`}
                                    />
                                  </TooltipTrigger>
                                  {impact && (
                                    <TooltipContent className="bg-black/90 text-white border-primary/20">
                                      <p className="font-bold text-xs">
                                        {impact.framework} {impact.clause}
                                      </p>
                                      <p className="text-[10px] text-primary">
                                        Severity: {impact.severity}/10
                                      </p>
                                    </TooltipContent>
                                  )}
                                </Tooltip>
                              </TooltipProvider>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Impact Details Panel */}
          <div className="w-full lg:w-72 space-y-4">
            {selectedCell ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4 p-4 rounded-2xl bg-primary/5 border border-primary/10"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-primary">Drift analysis</h4>
                  <Zap className="h-3 w-3 text-primary" />
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    Target Control
                  </p>
                  <p className="text-sm font-bold">{selectedCell.control}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    Source Regulator
                  </p>
                  <p className="text-sm font-bold">{selectedCell.reg}</p>
                </div>

                <div className="p-3 rounded-xl bg-background/50 border border-primary/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold">Predicted Drift</span>
                    <span
                      className={`text-[10px] font-black ${selectedCell.impact.severity >= 7 ? "text-red-500" : "text-orange-500"}`}
                    >
                      {selectedCell.impact.severity * 10}% SEVERITY
                    </span>
                  </div>
                  <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ${selectedCell.impact.severity >= 7 ? "bg-red-500" : "bg-primary"}`}
                      style={{ width: `${selectedCell.impact.severity * 10}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground underline decoration-primary/20">
                    <Info className="h-3 w-3" /> REMEDIATION HINT
                  </div>
                  <p className="text-[11px] leading-relaxed italic opacity-80">
                    "{selectedCell.impact.remediation_hint}"
                  </p>
                </div>

                <Button
                  className="w-full h-8 text-[10px] font-black uppercase tracking-widest bg-primary hover:bg-primary/90"
                  onClick={() =>
                    selectedCell &&
                    healMutation.mutate({
                      framework: selectedCell.impact.framework,
                      clause: selectedCell.impact.clause,
                    })
                  }
                  disabled={healMutation.isPending}
                >
                  {healMutation.isPending ? "GENERATING PLAN..." : "INITIATE HEALING"}{" "}
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                </Button>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center glass-panel rounded-2xl border-dashed">
                <BarChart3 className="h-10 w-10 text-muted-foreground/30 mb-4" />
                <p className="text-xs text-muted-foreground font-medium">
                  Select an impact cell in the matrix to view Griot forensic advice.
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
