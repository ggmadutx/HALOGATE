import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronRight,
  Calendar,
  Globe,
  Shield,
  Building2,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RegulatoryUpdate {
  id: string;
  frameworkId: string;
  frameworkName: string;
  shortName: string;
  effectiveDate: string;
  region: string;
  category: string;
  description: string;
  keyRequirements: string[];
  controlCount: number;
  enforcementBody?: string;
  maxPenalty?: string;
  updateReferenceDate: string;
  updateType: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
}

interface RegulatoryUpdatesResponse {
  updates: RegulatoryUpdate[];
  unacknowledgedCount: number;
}

const regionLabels: Record<string, string> = {
  global: "Global",
  us: "United States",
  eu: "European Union",
  uk: "United Kingdom",
  apac: "Asia-Pacific",
  latam: "Latin America",
  mena: "Middle East & North Africa",
  "us-state": "US State",
};

const categoryColors: Record<string, string> = {
  security: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  privacy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  financial: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  blockchain: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  healthcare: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  ai: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
};

export function RegulatoryUpdateNotifications() {
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery<RegulatoryUpdatesResponse>({
    queryKey: ["/api/regulatory-updates"],
  });

  const acknowledgeMutation = useMutation({
    mutationFn: async (frameworkId: string) => {
      return await apiRequest("POST", `/api/regulatory-updates/${frameworkId}/acknowledge`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-updates"] });
      toast({
        title: "Update acknowledged",
        description: "This regulatory update has been marked as reviewed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to acknowledge update. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Card data-testid="card-regulatory-updates-loading">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5" />
            <Skeleton className="h-5 w-40" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return null;
  }

  const unacknowledgedUpdates = data.updates.filter((u) => !u.acknowledged);

  if (unacknowledgedUpdates.length === 0) {
    return null;
  }

  return (
    <Card
      className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-background to-background"
      data-testid="card-regulatory-updates"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-amber-500/10">
              <Bell className="w-4 h-4 text-amber-500" />
            </div>
            <CardTitle className="text-base font-semibold">Regulatory Updates</CardTitle>
            <Badge variant="secondary" className="ml-1">
              {unacknowledgedUpdates.length} pending
            </Badge>
          </div>
          <Button variant="ghost" size="sm" asChild data-testid="link-view-all-updates">
            <Link href="/regulatory-intelligence">
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-[320px]">
          <div className="space-y-3">
            {unacknowledgedUpdates.slice(0, 5).map((update) => (
              <div
                key={update.id}
                className="p-3 rounded-md border bg-card/50 hover-elevate"
                data-testid={`card-update-${update.id}`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className={
                          categoryColors[update.category] || "bg-muted text-muted-foreground"
                        }
                      >
                        {update.category}
                      </Badge>
                      <span className="font-medium text-sm">{update.shortName}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => acknowledgeMutation.mutate(update.id)}
                      disabled={acknowledgeMutation.isPending}
                      data-testid={`button-acknowledge-${update.id}`}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Acknowledge
                    </Button>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">{update.description}</p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Effective: {new Date(update.effectiveDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      <span>{regionLabels[update.region] || update.region}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      <span>{update.controlCount} controls</span>
                    </div>
                    {update.enforcementBody && (
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        <span>{update.enforcementBody}</span>
                      </div>
                    )}
                  </div>

                  {update.maxPenalty && (
                    <div className="flex items-center gap-1 text-xs">
                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                      <span className="text-amber-600 dark:text-amber-400">
                        Max Penalty: {update.maxPenalty}
                      </span>
                    </div>
                  )}

                  <div className="flex gap-2 mt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      data-testid={`link-framework-${update.id}`}
                    >
                      <Link href={`/enterprise-controls?framework=${update.id}`}>
                        View Controls
                        <ChevronRight className="w-3 h-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {unacknowledgedUpdates.length > 5 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-sm text-muted-foreground text-center">
              +{unacknowledgedUpdates.length - 5} more updates requiring review
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
