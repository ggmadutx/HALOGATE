import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Shield,
  AlertTriangle,
  Clock,
  Wrench,
  AlertOctagon,
  FileWarning,
  Calendar,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { format } from "date-fns";

interface ComplianceGap {
  id: string;
  framework: string;
  article: string;
  status: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  requiredEvidence: string;
  remediationAction: string;
  remediationTarget?: string;
  estimatedEffort: string;
  dueDate: string;
}

interface FrameworkSummary {
  framework: string;
  compliance: number;
  total: number;
  compliant: number;
}

interface ComplianceGapsData {
  gaps: ComplianceGap[];
  frameworkSummary: FrameworkSummary[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

function SeverityBadge({ severity }: { severity: string }) {
  const config: Record<string, string> = {
    critical: "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400",
    high: "bg-orange-500/10 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400",
    medium: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400",
    low: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400",
  };
  return (
    <Badge
      variant="outline"
      className={config[severity] || ""}
      data-testid={`badge-severity-${severity}`}
    >
      {" "}
      {severity === "critical" && <AlertOctagon className="h-3 w-3 mr-1" />}
      {severity === "high" && <AlertTriangle className="h-3 w-3 mr-1" />}
      {severity === "medium" && <FileWarning className="h-3 w-3 mr-1" />}
      {severity.charAt(0).toUpperCase() + severity.slice(1)}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label = status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const isPartial = status === "partial";
  const isMissing = status === "missing_evidence";
  return (
    <Badge
      variant="outline"
      className={
        isMissing
          ? "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400"
          : isPartial
            ? "bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"
            : ""
      }
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {label}
    </Badge>
  );
}

export function ComplianceGapsPanel() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<ComplianceGapsData>({
    queryKey: ["/api/blockchain/compliance-gaps"],
  });

  const remediateMutation = useMutation({
    mutationFn: async ({ gapId, action }: { gapId: string; action: string }) => {
      return apiRequest("POST", `/api/blockchain/compliance-gaps/${gapId}/remediate`, { action });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/compliance-gaps"] });
      toast({
        title:
          variables.action === "create_incident" ? "Incident Created" : "Remediation Task Created",
        description:
          variables.action === "create_incident"
            ? "A compliance incident created and assigned for review."
            : "A remediation task created for this compliance gap.",
      });
    },
    onError: () => {
      toast({
        title: "Action failed",
        description: "Could not complete the remediation action.",
        variant: "destructive",
      });
    },
  });

  const handleFixThis = (gap: ComplianceGap) => {
    if (gap.remediationAction === "anchor_evidence" && gap.remediationTarget) {
      setLocation(gap.remediationTarget);
    } else if (gap.remediationAction === "upload_evidence") {
      setLocation("/evidence-hub");
    } else {
      remediateMutation.mutate({ gapId: gap.id, action: "create_task" });
    }
  };

  const handleCreateIncident = (gapId: string) => {
    remediateMutation.mutate({ gapId, action: "create_incident" });
  };

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="loading-compliance-gaps">
        {" "}
        <Skeleton className="h-20" /> <Skeleton className="h-32" />{" "}
        <div className="space-y-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>{" "}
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

  const gaps = data?.gaps || [];
  const summary = data?.summary || { total: 0, critical: 0, high: 0, medium: 0, low: 0 };
  const frameworkSummary = data?.frameworkSummary || [];

  return (
    <div className="space-y-6" data-testid="compliance-gaps-panel">
      {" "}
      <Card data-testid="card-gaps-summary">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5 text-primary" /> Compliance Gaps Overview
          </CardTitle>{" "}
          <CardDescription>Identified gaps requiring remediation</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-wrap items-center gap-3">
            {" "}
            <Badge variant="outline" data-testid="badge-total-gaps">
              {" "}
              {summary.total} Total Gaps
            </Badge>{" "}
            {summary.critical > 0 && (
              <Badge
                variant="outline"
                className="bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                data-testid="badge-critical-count"
              >
                {" "}
                <AlertOctagon className="h-3 w-3 mr-1" /> {summary.critical} Critical
              </Badge>
            )}
            {summary.high > 0 && (
              <Badge
                variant="outline"
                className="bg-orange-500/10 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400"
                data-testid="badge-high-count"
              >
                {" "}
                <AlertTriangle className="h-3 w-3 mr-1" /> {summary.high} High
              </Badge>
            )}
            {summary.medium > 0 && (
              <Badge
                variant="outline"
                className="bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"
                data-testid="badge-medium-count"
              >
                {" "}
                <FileWarning className="h-3 w-3 mr-1" /> {summary.medium} Medium
              </Badge>
            )}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {frameworkSummary.length > 0 && (
        <Card data-testid="card-framework-summary">
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-base">Framework Compliance</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {frameworkSummary.map((fw) => (
              <div key={fw.framework} data-testid={`framework-progress-${fw.framework}`}>
                {" "}
                <div className="flex items-center justify-between text-sm mb-1">
                  {" "}
                  <span className="font-medium">{fw.framework}</span>{" "}
                  <span className="text-muted-foreground">
                    {" "}
                    {fw.compliant}/{fw.total} ({fw.compliance}%)
                  </span>{" "}
                </div>{" "}
                <Progress value={fw.compliance} className="h-2" />{" "}
              </div>
            ))}
          </CardContent>{" "}
        </Card>
      )}
      <div className="space-y-4">
        {" "}
        {gaps.map((gap) => (
          <Card key={gap.id} data-testid={`card-gap-${gap.id}`}>
            {" "}
            <CardContent className="p-4 space-y-3">
              {" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <Badge variant="outline" data-testid={`badge-framework-${gap.id}`}>
                  {" "}
                  {gap.framework}
                </Badge>{" "}
                <span className="text-sm text-muted-foreground">{gap.article}</span>{" "}
                <SeverityBadge severity={gap.severity} /> <StatusBadge status={gap.status} />{" "}
              </div>{" "}
              <p className="text-sm" data-testid={`text-description-${gap.id}`}>
                {" "}
                {gap.description}
              </p>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                {" "}
                <div>
                  {" "}
                  <p className="text-xs text-muted-foreground uppercase font-medium mb-1">
                    Required Evidence
                  </p>{" "}
                  <p className="text-sm" data-testid={`text-required-evidence-${gap.id}`}>
                    {gap.requiredEvidence}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-xs text-muted-foreground uppercase font-medium mb-1">
                    Estimated Effort
                  </p>{" "}
                  <p
                    className="text-sm flex items-center gap-1"
                    data-testid={`text-effort-${gap.id}`}
                  >
                    {" "}
                    <Clock className="h-3 w-3" /> {gap.estimatedEffort}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-xs text-muted-foreground uppercase font-medium mb-1">
                    Due Date
                  </p>{" "}
                  <p
                    className="text-sm flex items-center gap-1"
                    data-testid={`text-due-date-${gap.id}`}
                  >
                    {" "}
                    <Calendar className="h-3 w-3" /> {format(new Date(gap.dueDate), "MMM d, yyyy")}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {" "}
                <Button
                  size="sm"
                  onClick={() => handleFixThis(gap)}
                  disabled={remediateMutation.isPending}
                  data-testid={`button-fix-${gap.id}`}
                >
                  {" "}
                  {remediateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : gap.remediationAction === "anchor_evidence" ||
                    gap.remediationAction === "upload_evidence" ? (
                    <ExternalLink className="h-4 w-4 mr-1" />
                  ) : (
                    <Wrench className="h-4 w-4 mr-1" />
                  )}
                  Fix This
                </Button>{" "}
                {(gap.severity === "critical" || gap.severity === "high") && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCreateIncident(gap.id)}
                    disabled={remediateMutation.isPending}
                    data-testid={`button-incident-${gap.id}`}
                  >
                    {" "}
                    {remediateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 mr-1" />
                    )}
                    Create Incident
                  </Button>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        ))}
        {gaps.length === 0 && (
          <div className="text-center py-12 text-muted-foreground" data-testid="text-no-gaps">
            {" "}
            <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
            <p className="text-sm">No compliance gaps detected.</p>{" "}
            <p className="text-xs mt-1">All regulatory requirements are currently met.</p>{" "}
          </div>
        )}
      </div>{" "}
    </div>
  );
}
