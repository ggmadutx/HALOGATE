import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  Brain,
  FileText,
  Lock,
  TrendingUp,
  AlertOctagon,
  ChevronRight,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const RISK_COLORS: Record<string, string> = {
  unacceptable: "#000000",
  high: "#ef4444",
  limited: "#f59e0b",
  minimal: "#10b981",
  unknown: "#94a3b8",
};

export default function MilaEnforcementReport() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: summary,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["/api/ai-governance/reporting/summary"],
  });

  const certifyMutation = useMutation({
    mutationFn: async (notes: string) => {
      return apiRequest("POST", "/api/ai-governance/reporting/certify", { notes });
    },
    onSuccess: () => {
      toast({
        title: "Posture Certified",
        description: "The AI governance state has been anchored in the Forensic Ledger.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/forensic-ledger/decisions"] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 p-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-destructive">
        <AlertOctagon className="w-12 h-12 mb-4" />
        <h2 className="text-xl font-semibold">Failed to generate enforcement report</h2>
        <p className="text-muted-foreground">
          Please ensure you have appropriate governance authority.
        </p>
      </div>
    );
  }

  const riskData = Object.entries(summary.riskDistribution).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: RISK_COLORS[name] || RISK_COLORS.unknown,
  }));

  const statusData = Object.entries(summary.statusDistribution).map(([name, value]) => ({
    name: name.replace("_", " ").toUpperCase(),
    value,
  }));

  return (
    <div className="space-y-8 p-0">
      {/* Header / Hero Section */}
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-800 dark:from-black dark:to-zinc-900 text-white p-8 rounded-2xl shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <ShieldCheck className="w-64 h-64 -mr-20 -mt-20" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">MILA Board Enforcement Report</h1>
            <p className="text-zinc-400 max-w-xl">
              Board-level executive summary of AI risk posture, regulatory implementation status,
              and forensic audit readiness for Q4 2026.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="bg-white/10 hover:bg-white/20 border-white/20 text-white"
              onClick={() => window.print()}
            >
              <FileText className="w-4 h-4 mr-2" /> Export PDF
            </Button>
            <Button
              className="bg-emerald-500 hover:bg-emerald-600 text-white border-0"
              onClick={() => certifyMutation.mutate("Q3 Executive Certification")}
              disabled={certifyMutation.isPending}
            >
              {certifyMutation.isPending ? (
                <Activity className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Lock className="w-4 h-4 mr-2" />
              )}
              Certify Posture
            </Button>
          </div>
        </div>
      </div>

      {/* Top Level Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none bg-emerald-500/5 dark:bg-emerald-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Audit Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
              {summary.avgCompliance}%
            </div>
            <Progress
              value={summary.avgCompliance}
              className="h-2 mt-3 bg-emerald-200 dark:bg-emerald-900"
            />
            <p className="text-xs text-emerald-600/70 mt-2">
              Aggregate implementation across all systems
            </p>
          </CardContent>
        </Card>

        <Card className="border-none bg-red-500/5 dark:bg-red-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">
              Critical Systems
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700 dark:text-red-300">
              {summary.riskDistribution.high || 0 + (summary.riskDistribution.unacceptable || 0)}
            </div>
            <p className="text-xs text-red-600/70 mt-4">Systems in High or Unacceptable tiers</p>
          </CardContent>
        </Card>

        <Card className="border-none bg-blue-500/5 dark:bg-blue-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">
              Inventory Size
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
              {summary.totalSystems}
            </div>
            <p className="text-xs text-blue-600/70 mt-4">Total registered AI systems</p>
          </CardContent>
        </Card>

        <Card className="border-none bg-zinc-500/5 dark:bg-zinc-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Review Velocity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-zinc-700 dark:text-zinc-300">
              {summary.statusDistribution.approved || 0}
            </div>
            <p className="text-xs text-zinc-600/70 mt-4">Validated governance profiles</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Risk Distribution Chart */}
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle>EU AI Act Risk Density</CardTitle>
            <CardDescription>
              Aggregate distribution of AI systems across regulatory risk tiers
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution Chart */}
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle>Governance Workflow Status</CardTitle>
            <CardDescription>
              Pipeline status of AI systems through the MILA review lifecycle
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Critical Gaps Section */}
      <Card className="border-red-500/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5" /> Executive Focus: Critical Gaps
            </CardTitle>
            <CardDescription>
              Systems requiring immediate remediation or human review
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {summary.criticalSystems.length > 0 ? (
              summary.criticalSystems.map((system: any) => (
                <div
                  key={system.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 group hover:border-red-500/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600">
                      <Brain className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{system.name}</h4>
                      <p className="text-xs text-muted-foreground">{system.purpose}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge
                      variant="outline"
                      className="bg-red-500/10 text-red-600 border-red-500/30"
                    >
                      {system.riskCategory?.toUpperCase()} RISK
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-orange-500/10 text-orange-600 border-orange-500/30"
                    >
                      {system.status?.toUpperCase().replace("_", " ")}
                    </Badge>
                    <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-muted-foreground italic">
                No high-risk critical gaps detected in the current inventory.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
