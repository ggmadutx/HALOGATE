import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Brain,
  ShieldAlert,
  ArrowRight,
  Activity,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function AiGovernanceCard() {
  const { data: summary, isLoading } = useQuery<any>({
    queryKey: ["/api/ai-governance/reporting/summary"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48 mt-1" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-full mb-4" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskDistribution = summary?.riskDistribution || {};
  const highRiskCount = (riskDistribution.high || 0) + (riskDistribution.unacceptable || 0);
  const avgCompliance = summary?.avgCompliance || 0;

  return (
    <Card className="hover:shadow-md transition-all border-purple-500/20 bg-gradient-to-br from-background to-purple-500/5">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Brain className="h-4 w-4 text-purple-600" />
            AI Governance Posture
          </CardTitle>
          <Badge
            variant="outline"
            className={cn(
              "border-0 text-[10px] uppercase font-bold",
              avgCompliance > 80
                ? "bg-green-500/10 text-green-700"
                : avgCompliance > 50
                  ? "bg-orange-500/10 text-orange-700"
                  : "bg-red-500/10 text-red-700",
            )}
          >
            Mila / EU AI Act
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Monitoring {summary?.totalSystems || 0} AI systems in the registry
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">Aggregate Compliance</span>
            <span className="font-semibold">{avgCompliance}%</span>
          </div>
          <Progress value={avgCompliance} className="h-1.5" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-background border flex flex-col gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              High Risk
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "text-lg font-bold",
                  highRiskCount > 0 ? "text-red-500" : "text-foreground",
                )}
              >
                {highRiskCount}
              </span>
              {highRiskCount > 0 && <ShieldAlert className="h-3 w-3 text-red-500" />}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-background border flex flex-col gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Pending Review
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold">
                {summary?.statusDistribution?.pending_review || 0}
              </span>
              <Activity className="h-3 w-3 text-orange-500" />
            </div>
          </div>
        </div>

        {summary?.criticalSystems?.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              Attention Required
            </p>
            {summary.criticalSystems.map((system: any) => (
              <div
                key={system.id}
                className="flex items-center justify-between p-2 rounded border bg-background/50 text-xs"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-3 w-3 text-orange-500" />
                  <span className="font-medium truncate max-w-[120px]">{system.name}</span>
                </div>
                <Badge
                  variant="outline"
                  className="text-[9px] h-4 bg-red-500/5 text-red-700 border-red-500/20"
                >
                  {system.riskCategory}
                </Badge>
              </div>
            ))}
          </div>
        )}

        <Link href="/ai-governance">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs hover:bg-purple-500/10 hover:text-purple-700 h-8 mt-1 gap-2"
          >
            Enter Governance Hub
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
