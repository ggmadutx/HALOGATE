import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
  Activity,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";

function safeFormatDate(dateValue: string | Date | undefined | null, formatStr: string): string {
  if (!dateValue) return "N/A";
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return "N/A";
    return format(d, formatStr);
  } catch {
    return "N/A";
  }
}

interface RuleCheck {
  ruleId: string;
  ruleName: string;
  category: string;
  status: string;
  severity: string;
  details: string;
  evidence: string[];
  remediationAction?: string;
  lastChecked: string;
}

interface MandatoryRulesReport {
  overallCompliance: number;
  totalRules: number;
  passed: number;
  failed: number;
  warnings: number;
  criticalFailures: RuleCheck[];
  allChecks: RuleCheck[];
  runAt: string;
  runDurationMs: number;
}

interface HistoryEntry {
  id: number;
  overallCompliance: number;
  totalRules: number;
  passed: number;
  failed: number;
  warnings: number;
  triggeredBy: string;
  runAt: string;
}

function getComplianceColor(score: number) {
  if (score >= 90) return "text-green-600";
  if (score >= 70) return "text-yellow-600";
  return "text-red-600";
}

function getComplianceStrokeClass(score: number) {
  if (score >= 90) return "stroke-green-600";
  if (score >= 70) return "stroke-yellow-600";
  return "stroke-red-600";
}

function getStatusBadge(status: string) {
  switch (status) {
    case "pass":
      return (
        <Badge
          variant="outline"
          className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400"
          data-testid={`badge-status-${status}`}
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Pass
        </Badge>
      );
    case "fail":
      return (
        <Badge
          variant="outline"
          className="bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400"
          data-testid={`badge-status-${status}`}
        >
          {" "}
          <XCircle className="h-3 w-3 mr-1" /> Fail
        </Badge>
      );
    case "warning":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400"
          data-testid={`badge-status-${status}`}
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Warning
        </Badge>
      );
    case "not_applicable":
      return (
        <Badge
          variant="outline"
          className="bg-gray-500/10 dark:bg-gray-500/20 text-gray-700 dark:text-gray-400"
          data-testid={`badge-status-${status}`}
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> N/A
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical":
      return <Badge className="bg-red-600">Critical</Badge>;
    case "high":
      return <Badge className="bg-orange-500">High</Badge>;
    case "medium":
      return <Badge className="bg-yellow-500">Medium</Badge>;
    case "low":
      return <Badge className="bg-blue-500">Low</Badge>;
    default:
      return <Badge variant="secondary">{severity}</Badge>;
  }
}

export default function MandatoryRulesCheck() {
  const { toast } = useToast();
  const [historyOpen, setHistoryOpen] = useState(false);

  const {
    data: report,
    isLoading,
    isError,
  } = useQuery<MandatoryRulesReport>({
    queryKey: ["/api/mandatory-rules/latest"],
  });

  const {
    data: history,
    isLoading: historyLoading,
    isError: historyError,
  } = useQuery<HistoryEntry[]>({
    queryKey: ["/api/mandatory-rules/history"],
    enabled: historyOpen,
  });

  const runCheckMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/mandatory-rules/check", {
        triggeredBy: "manual",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mandatory-rules/latest"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mandatory-rules/history"] });
      toast({
        title: "Compliance Check Complete",
        description: "Mandatory rules check has been re-run successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Check Failed",
        description: error instanceof Error ? error.message : "Failed to run mandatory rules check",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Mandatory Rules Compliance
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Automated validation of all platform mandatory
          </p>{" "}
        </div>{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>{" "}
        <Skeleton className="h-64" /> <Skeleton className="h-96" />{" "}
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

  const circumference = 2 * Math.PI * 70;
  const complianceScore = report?.overallCompliance ?? 0;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Mandatory Rules Compliance
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Automated validation of all platform mandatory
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => runCheckMutation.mutate()}
          disabled={runCheckMutation.isPending}
          data-testid="button-rerun-check"
        >
          {" "}
          {runCheckMutation.isPending ? (
            <>
              {" "}
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running...
            </>
          ) : (
            <>
              {" "}
              <RefreshCw className="mr-2 h-4 w-4" /> Re-run Check
            </>
          )}
        </Button>{" "}
      </div>{" "}
      {report && (
        <>
          {" "}
          <Card data-testid="card-overall-score">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <div className="flex flex-col md:flex-row items-center gap-6">
                {" "}
                <div className="text-center">
                  {" "}
                  <div className="relative inline-flex">
                    {" "}
                    <svg width="160" height="160" className="transform -rotate-90">
                      {" "}
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-gray-200 dark:text-gray-700"
                      />{" "}
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        fill="none"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(complianceScore / 100) * circumference} ${circumference}`}
                        className={getComplianceStrokeClass(complianceScore)}
                      />{" "}
                    </svg>{" "}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      {" "}
                      <div
                        className={`text-4xl font-bold ${getComplianceColor(complianceScore)}`}
                        data-testid="text-compliance-score"
                      >
                        {" "}
                        {complianceScore}%
                      </div>{" "}
                      <div className="text-sm text-muted-foreground">Compliance</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex-1 space-y-3">
                  {" "}
                  <div>
                    {" "}
                    <h3
                      className="text-xl font-semibold mb-1 flex items-center gap-2"
                      data-testid="text-compliance-heading"
                    >
                      {" "}
                      <Shield className="h-5 w-5" /> Overall Compliance
                    </h3>{" "}
                    <p className="text-sm text-muted-foreground" data-testid="text-passed-total">
                      {" "}
                      {report.passed} of {report.totalRules} rules passed
                    </p>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <div className="text-muted-foreground">Last Run</div>{" "}
                      <div
                        className="font-medium flex items-center gap-1"
                        data-testid="text-run-at"
                      >
                        {" "}
                        <Clock className="h-3 w-3" />{" "}
                        {safeFormatDate(report.runAt, "MMM d, yyyy h:mm a")}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="text-muted-foreground">Run Duration</div>{" "}
                      <div
                        className="font-medium flex items-center gap-1"
                        data-testid="text-run-duration"
                      >
                        {" "}
                        <Activity className="h-3 w-3" /> {report.runDurationMs}ms
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid gap-4 md:grid-cols-4">
            {" "}
            <Card data-testid="card-stat-total">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Rules</CardTitle>{" "}
                <Shield className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-stat-total">
                  {report.totalRules}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Mandatory rules evaluated</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-passed">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Passed</CardTitle>{" "}
                <CheckCircle className="h-4 w-4 text-green-600" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold text-green-600" data-testid="text-stat-passed">
                  {report.passed}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Rules compliant</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-failed">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Failed</CardTitle>{" "}
                <XCircle className="h-4 w-4 text-red-600" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold text-red-600" data-testid="text-stat-failed">
                  {report.failed}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Rules non-compliant</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-warnings">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Warnings</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-yellow-600" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div
                  className="text-2xl font-bold text-yellow-600"
                  data-testid="text-stat-warnings"
                >
                  {report.warnings}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Rules need attention</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          {report.criticalFailures.length > 0 && (
            <Card
              className="border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20"
              data-testid="card-critical-failures"
            >
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  {" "}
                  <XCircle className="h-5 w-5" /> Critical Failures (
                  {report.criticalFailures.length})
                </CardTitle>{" "}
                <CardDescription>
                  These failures require immediate remediation to
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {report.criticalFailures.map((failure, idx) => (
                  <div
                    key={failure.ruleId}
                    className="p-4 rounded-md border bg-background space-y-2"
                    data-testid={`card-critical-failure-${failure.ruleId}`}
                  >
                    {" "}
                    <div className="flex flex-wrap items-center gap-2">
                      {" "}
                      <span className="font-mono text-sm text-muted-foreground">
                        #{idx + 1}
                      </span>{" "}
                      {getSeverityBadge(failure.severity)}
                      <span className="font-medium">{failure.ruleName}</span>{" "}
                      <Badge variant="outline" className="ml-auto">
                        {failure.category}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">{failure.details}</p>{" "}
                    {failure.remediationAction && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-800">
                        {" "}
                        <div className="text-sm font-medium mb-1">Remediation Action:</div>{" "}
                        <p className="text-sm text-blue-800 dark:text-blue-300">
                          {failure.remediationAction}
                        </p>{" "}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>{" "}
            </Card>
          )}
          <Card data-testid="card-all-checks">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> All Checks ({report.allChecks.length})
              </CardTitle>{" "}
              <CardDescription>list of all mandatory rule evaluations</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule ID</TableHead>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.allChecks.map((check) => (
                    <TableRow key={check.ruleId} data-testid={`row-check-${check.ruleId}`}>
                      {" "}
                      <TableCell className="font-mono text-sm">{check.ruleId}</TableCell>{" "}
                      <TableCell className="font-medium">{check.ruleName}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="outline">{check.category}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>{getStatusBadge(check.status)}</TableCell>{" "}
                      <TableCell>{getSeverityBadge(check.severity)}</TableCell>{" "}
                      <TableCell
                        className="max-w-xs truncate text-sm text-muted-foreground"
                        title={check.details}
                      >
                        {" "}
                        {check.details}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-history">
            {" "}
            <CardHeader>
              {" "}
              <Button
                variant="ghost"
                className="w-full flex items-center justify-between gap-2 p-0"
                onClick={() => setHistoryOpen(!historyOpen)}
                data-testid="button-toggle-history"
              >
                {" "}
                <CardTitle className="flex items-center gap-2 text-base">
                  {" "}
                  <Clock className="h-5 w-5" /> Run History
                </CardTitle>{" "}
                {historyOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>{" "}
            </CardHeader>{" "}
            {historyOpen && (
              <CardContent>
                {" "}
                {historyLoading ? (
                  <div className="space-y-3">
                    {" "}
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12" />
                    ))}
                  </div>
                ) : !history || history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    {" "}
                    <Clock className="h-12 w-12 mb-3 opacity-40" />{" "}
                    <p className="font-medium">No history available</p>{" "}
                    <p className="text-sm">
                      Run history will appear here after checks are completed
                    </p>{" "}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Run Date</TableHead>
                        <TableHead>Compliance</TableHead>
                        <TableHead>Passed</TableHead>
                        <TableHead>Failed</TableHead>
                        <TableHead>Warnings</TableHead>
                        <TableHead>Triggered By</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.slice(0, 10).map((entry, idx) => (
                        <TableRow
                          key={entry.id || idx}
                          data-testid={`row-history-${entry.id || idx}`}
                        >
                          {" "}
                          <TableCell
                            className="text-sm"
                            data-testid={`text-history-date-${entry.id || idx}`}
                          >
                            {" "}
                            {safeFormatDate(entry.runAt, "MMM d, yyyy h:mm a")}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Progress value={entry.overallCompliance} className="h-2 w-20" />{" "}
                              <span
                                className={`text-sm font-medium ${getComplianceColor(entry.overallCompliance)}`}
                                data-testid={`text-history-score-${entry.id || idx}`}
                              >
                                {" "}
                                {entry.overallCompliance}%
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-green-600 font-medium">
                            {entry.passed}
                          </TableCell>{" "}
                          <TableCell className="text-red-600 font-medium">{entry.failed}</TableCell>{" "}
                          <TableCell className="text-yellow-600 font-medium">
                            {entry.warnings}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="secondary"
                              data-testid={`badge-triggered-by-${entry.id || idx}`}
                            >
                              {" "}
                              {entry.triggeredBy}
                            </Badge>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>
                )}
              </CardContent>
            )}
          </Card>{" "}
        </>
      )}
      {!isLoading && !report && (
        <Card>
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            {" "}
            <Shield className="h-12 w-12 mb-4 text-muted-foreground opacity-40" />{" "}
            <h3 className="font-medium mb-1">No Compliance Data</h3>{" "}
            <p className="text-sm text-muted-foreground mb-4">Run a mandatory rules check to</p>{" "}
            <Button
              onClick={() => runCheckMutation.mutate()}
              disabled={runCheckMutation.isPending}
              data-testid="button-run-first-check"
            >
              {" "}
              {runCheckMutation.isPending ? (
                <>
                  {" "}
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running...
                </>
              ) : (
                <>
                  {" "}
                  <RefreshCw className="mr-2 h-4 w-4" /> Run First Check
                </>
              )}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}
