import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Play,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowRight,
  FileText,
  Shield,
  GraduationCap,
  Users,
  AlertOctagon,
  TrendingUp,
  Loader2,
  History,
  CalendarDays,
} from "lucide-react";
import { useLocation } from "wouter";

interface PreFlightResult {
  overallReadiness: number;
  status: "ready" | "needs_work" | "critical_gaps";
  criticalBlockers: CheckItem[];
  warnings: CheckItem[];
  recommendations: CheckItem[];
  estimatedAuditDuration: string;
  checksPassed: number;
  checksTotal: number;
  categories: CategoryResult[];
  runAt: string;
}

interface CheckItem {
  id: string;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  fixAction: string;
  link?: string;
  affectedItems?: string[];
}

interface CategoryResult {
  category: string;
  score: number;
  passed: number;
  total: number;
  status: "pass" | "warning" | "fail";
}

interface ApiReadinessResponse {
  id: number;
  checkId: string;
  checkName: string;
  checkDate: string;
  overallScore: number;
  overallStatus: "not_ready" | "partially_ready" | "ready";
  clauseScores: Record<string, number>;
  findings: Array<{
    id?: string;
    title?: string;
    description?: string;
    severity?: string;
    category?: string;
    fixAction?: string;
    link?: string;
    affectedItems?: string[];
  }>;
  gaps: Array<{
    id?: string;
    title?: string;
    description?: string;
    severity?: string;
    category?: string;
    fixAction?: string;
    link?: string;
  }>;
  recommendations: Array<{
    id?: string;
    title?: string;
    description?: string;
    severity?: string;
    category?: string;
    fixAction?: string;
    link?: string;
  }>;
}

function mapStatusFromApi(overallStatus: string): "ready" | "needs_work" | "critical_gaps" {
  switch (overallStatus) {
    case "ready":
      return "ready";
    case "partially_ready":
      return "needs_work";
    case "not_ready":
      return "critical_gaps";
    default:
      return "critical_gaps";
  }
}

function mapApiResponseToResult(data: ApiReadinessResponse): PreFlightResult {
  const status = mapStatusFromApi(data.overallStatus);

  const mapFinding = (f: any, idx: number): CheckItem => ({
    id: f.id || `finding-${idx}`,
    title: f.title || "Untitled Finding",
    description: f.description || "",
    severity: f.severity || "medium",
    category: f.category || "General",
    fixAction: f.fixAction || "",
    link: f.link,
    affectedItems: f.affectedItems,
  });

  const criticalBlockers = (data.findings || [])
    .filter((f) => f.severity === "critical" || f.severity === "high")
    .map(mapFinding);

  const warnings = (data.findings || []).filter((f) => f.severity === "medium").map(mapFinding);

  const lowFindings = (data.findings || []).filter((f) => f.severity === "low").map(mapFinding);

  const recItems = (data.recommendations || []).map((r, idx) => ({
    id: r.id || `rec-${idx}`,
    title: r.title || "Recommendation",
    description: r.description || "",
    severity: (r.severity || "low") as "critical" | "high" | "medium" | "low",
    category: r.category || "General",
    fixAction: r.fixAction || "",
    link: r.link,
  }));

  const allRecommendations = [...lowFindings, ...recItems];

  const clauseEntries = Object.entries(data.clauseScores || {});
  const categories: CategoryResult[] = clauseEntries.map(([key, score]) => {
    const numScore = typeof score === "number" ? score : 0;
    return {
      category: key,
      score: numScore,
      passed: numScore >= 70 ? 1 : 0,
      total: 1,
      status:
        numScore >= 70
          ? ("pass" as const)
          : numScore >= 40
            ? ("warning" as const)
            : ("fail" as const),
    };
  });

  const checksPassed = clauseEntries.filter(
    ([, score]) => (typeof score === "number" ? score : 0) >= 70,
  ).length;
  const checksTotal = clauseEntries.length;

  return {
    overallReadiness: data.overallScore,
    status,
    criticalBlockers,
    warnings,
    recommendations: allRecommendations,
    estimatedAuditDuration:
      status === "ready" ? "2-3 weeks" : status === "needs_work" ? "4-6 weeks" : "8+ weeks",
    checksPassed,
    checksTotal,
    categories,
    runAt: data.checkDate || new Date().toISOString(),
  };
}

function mapStatusBadge(overallStatus: string) {
  switch (overallStatus) {
    case "ready":
      return (
        <Badge data-testid="badge-status-ready" className="bg-green-600">
          <CheckCircle className="h-3 w-3 mr-1" />
          Ready
        </Badge>
      );
    case "partially_ready":
      return (
        <Badge data-testid="badge-status-partial" className="bg-yellow-500">
          <AlertTriangle className="h-3 w-3 mr-1" />
          Partially Ready
        </Badge>
      );
    case "not_ready":
      return (
        <Badge data-testid="badge-status-not-ready" className="bg-red-600">
          <XCircle className="h-3 w-3 mr-1" />
          Not Ready
        </Badge>
      );
    default:
      return <Badge>{overallStatus}</Badge>;
  }
}

export default function PreFlightAuditCheck() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [framework, setFramework] = useState<string>("all");
  const [result, setResult] = useState<PreFlightResult | null>(null);

  const previousChecksQuery = useQuery<ApiReadinessResponse[]>({
    queryKey: ["/api/audit-readiness-checks"],
  });

  const runCheckMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/audit-readiness-checks/run", {
        framework: framework === "all" ? undefined : framework,
      });
      return response.json();
    },
    onSuccess: (data: ApiReadinessResponse) => {
      const mapped = mapApiResponseToResult(data);
      setResult(mapped);
      queryClient.invalidateQueries({ queryKey: ["/api/audit-readiness-checks"] });
      toast({
        title: "Pre-Flight Check Complete",
        description: `Readiness:${mapped.overallReadiness}% -${(mapped.status || "unknown").replace("_", " ")}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Check Failed",
        description: error instanceof Error ? error.message : "Failed to run pre-flight check",
        variant: "destructive",
      });
    },
  });

  const handleRunCheck = () => {
    runCheckMutation.mutate();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "text-green-600 bg-green-50 border-green-200";
      case "needs_work":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "critical_gaps":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getSeverityBadge = (severity: string) => {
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
        return <Badge>{severity}</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Evidence":
        return <FileText className="h-4 w-4" />;
      case "Policies":
        return <Shield className="h-4 w-4" />;
      case "Controls":
        return <Shield className="h-4 w-4" />;
      case "Findings":
        return <AlertTriangle className="h-4 w-4" />;
      case "Training":
        return <GraduationCap className="h-4 w-4" />;
      case "Vendors":
        return <Users className="h-4 w-4" />;
      default:
        return <CheckCircle className="h-4 w-4" />;
    }
  };

  const frameworks = [
    { value: "all", label: "All Frameworks" },
    { value: "SOC2", label: "SOC 2" },
    { value: "GDPR", label: "GDPR" },
    { value: "ISO27001", label: "ISO 27001" },
    { value: "HIPAA", label: "HIPAA" },
    { value: "MiCA", label: "MiCA" },
  ];

  const previousChecks = previousChecksQuery.data || [];

  return (
    <div className="space-y-6">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Pre-Flight Audit Checker
        </h1>{" "}
        <p className="text-muted-foreground mt-1">
          Identify and fix issues BEFORE your audit starts
        </p>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Run Audit Readiness Check</CardTitle>{" "}
          <CardDescription>
            Comprehensive scan of your compliance program to identify blockers, warnings, and
            improvement opportunities before your audit begins
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="flex gap-4">
            {" "}
            <div className="flex-1">
              {" "}
              <Select value={framework} onValueChange={setFramework}>
                {" "}
                <SelectTrigger data-testid="select-framework">
                  {" "}
                  <SelectValue placeholder="Select framework" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {frameworks.map((fw) => (
                    <SelectItem key={fw.value} value={fw.value}>
                      {" "}
                      {fw.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button
              onClick={handleRunCheck}
              disabled={runCheckMutation.isPending}
              className="min-w-[160px]"
              data-testid="button-run-check"
            >
              {" "}
              {runCheckMutation.isPending ? (
                <>
                  {" "}
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running Check...
                </>
              ) : (
                <>
                  {" "}
                  <Play className="mr-2 h-4 w-4" /> Run Check
                </>
              )}
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {result && (
        <>
          {" "}
          <Card
            className={getStatusColor(result.status) + " border-2"}
            data-testid="card-overall-score"
          >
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
                        className="text-gray-200"
                      />{" "}
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        fill="none"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(result.overallReadiness / 100) * 439.6} 439.6`}
                        className={
                          result.status === "ready"
                            ? "text-green-600"
                            : result.status === "needs_work"
                              ? "text-yellow-600"
                              : "text-red-600"
                        }
                      />{" "}
                    </svg>{" "}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      {" "}
                      <div className="text-4xl font-bold" data-testid="text-readiness-score">
                        {result.overallReadiness}%
                      </div>{" "}
                      <div className="text-sm text-muted-foreground">Ready</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex-1 space-y-3">
                  {" "}
                  <div>
                    {" "}
                    <h3
                      className="text-xl font-semibold mb-1 flex items-center gap-2"
                      data-testid="text-status-heading"
                    >
                      {" "}
                      {result.status === "ready" ? (
                        <>
                          <CheckCircle className="h-5 w-5 text-green-600" /> Audit Ready!
                        </>
                      ) : result.status === "needs_work" ? (
                        <>
                          <AlertTriangle className="h-5 w-5 text-yellow-600" /> Needs Work
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-red-600" /> Critical Gaps Found
                        </>
                      )}
                    </h3>{" "}
                    <p className="text-sm text-muted-foreground" data-testid="text-checks-summary">
                      {" "}
                      {result.checksPassed} of {result.checksTotal} checks passed
                    </p>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <div className="text-muted-foreground">Estimated Audit Duration</div>{" "}
                      <div className="font-medium flex items-center gap-1">
                        {" "}
                        <Clock className="h-3 w-3" /> {result.estimatedAuditDuration}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="text-muted-foreground">Issues Found</div>{" "}
                      <div className="font-medium" data-testid="text-issues-count">
                        {" "}
                        {result.criticalBlockers.length + result.warnings.length}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  {result.status === "ready" && (
                    <div className="p-3 bg-green-100 rounded-lg border border-green-200">
                      {" "}
                      <p
                        className="text-sm text-green-800 flex items-center gap-2"
                        data-testid="text-ready-message"
                      >
                        {" "}
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" /> Your
                        organization is audit-ready! You can schedule your audit with confidence.
                      </p>{" "}
                    </div>
                  )}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            {" "}
            {result.categories.map((cat) => (
              <Card key={cat.category} data-testid={`card-category-${cat.category}`}>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    {getCategoryIcon(cat.category)}
                    <div className="text-sm font-medium">{cat.category}</div>{" "}
                  </div>{" "}
                  <div className="text-2xl font-bold mb-1">{cat.score}%</div>{" "}
                  <Progress value={cat.score} className="h-2" />{" "}
                  <div className="text-xs text-muted-foreground mt-1">
                    {" "}
                    {cat.passed}/{cat.total} passed
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          {result.criticalBlockers.length > 0 && (
            <Card className="border-red-200 bg-red-50/50" data-testid="card-critical-blockers">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-red-700">
                  {" "}
                  <AlertOctagon className="h-5 w-5" /> Critical Blockers (
                  {result.criticalBlockers.length})
                </CardTitle>{" "}
                <CardDescription>Must be fixed before audit</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Accordion type="single" collapsible className="w-full">
                  {" "}
                  {result.criticalBlockers.map((item, idx) => (
                    <AccordionItem key={item.id} value={item.id}>
                      {" "}
                      <AccordionTrigger className="hover:no-underline">
                        {" "}
                        <div className="flex items-center gap-3 text-left">
                          {" "}
                          <span className="font-mono text-sm text-muted-foreground">
                            {" "}
                            #{idx + 1}
                          </span>{" "}
                          {getSeverityBadge(item.severity)}
                          <span className="font-medium">{item.title}</span>{" "}
                        </div>{" "}
                      </AccordionTrigger>{" "}
                      <AccordionContent>
                        {" "}
                        <div className="space-y-3 pt-2 pl-4">
                          {" "}
                          <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            {" "}
                            <div className="text-sm font-medium mb-1">How to Fix:</div>{" "}
                            <p className="text-sm text-blue-800">{item.fixAction}</p>{" "}
                          </div>{" "}
                          {item.affectedItems && item.affectedItems.length > 0 && (
                            <div>
                              {" "}
                              <div className="text-sm font-medium mb-1">Affected Items:</div>{" "}
                              <div className="text-sm text-muted-foreground">
                                {" "}
                                {item.affectedItems.slice(0, 5).join(", ")}
                                {item.affectedItems.length > 5 &&
                                  ` ... and ${item.affectedItems.length - 5} more`}
                              </div>{" "}
                            </div>
                          )}
                          {item.link && (
                            <Button
                              size="sm"
                              onClick={() => navigate(item.link!)}
                              className="gap-1"
                              data-testid={`button-fix-${item.id}`}
                            >
                              {" "}
                              Fix Now
                              <ArrowRight className="h-3 w-3" />{" "}
                            </Button>
                          )}
                        </div>{" "}
                      </AccordionContent>{" "}
                    </AccordionItem>
                  ))}
                </Accordion>{" "}
              </CardContent>{" "}
            </Card>
          )}
          {result.warnings.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50/50" data-testid="card-warnings">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-yellow-700">
                  {" "}
                  <AlertTriangle className="h-5 w-5" /> Warnings ({result.warnings.length})
                </CardTitle>{" "}
                <CardDescription>Should be addressed but won't block audit</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Accordion type="single" collapsible className="w-full">
                  {" "}
                  {result.warnings.map((item, idx) => (
                    <AccordionItem key={item.id} value={item.id}>
                      {" "}
                      <AccordionTrigger className="hover:no-underline">
                        {" "}
                        <div className="flex items-center gap-3 text-left">
                          {" "}
                          <span className="font-mono text-sm text-muted-foreground">
                            {" "}
                            #{idx + 1}
                          </span>{" "}
                          {getSeverityBadge(item.severity)}
                          <span className="font-medium">{item.title}</span>{" "}
                        </div>{" "}
                      </AccordionTrigger>{" "}
                      <AccordionContent>
                        {" "}
                        <div className="space-y-3 pt-2 pl-4">
                          {" "}
                          <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            {" "}
                            <div className="text-sm font-medium mb-1">How to Fix:</div>{" "}
                            <p className="text-sm text-blue-800">{item.fixAction}</p>{" "}
                          </div>{" "}
                          {item.link && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(item.link!)}
                              className="gap-1"
                              data-testid={`button-address-${item.id}`}
                            >
                              {" "}
                              Address Issue
                              <ArrowRight className="h-3 w-3" />{" "}
                            </Button>
                          )}
                        </div>{" "}
                      </AccordionContent>{" "}
                    </AccordionItem>
                  ))}
                </Accordion>{" "}
              </CardContent>{" "}
            </Card>
          )}
          {result.recommendations.length > 0 && (
            <Card className="border-blue-200 bg-blue-50/50" data-testid="card-recommendations">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  {" "}
                  <TrendingUp className="h-5 w-5" /> Recommendations (
                  {result.recommendations.length})
                </CardTitle>{" "}
                <CardDescription>
                  Optional improvements to strengthen your compliance
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-2">
                  {" "}
                  {result.recommendations.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-white rounded-lg border"
                      data-testid={`card-recommendation-${item.id}`}
                    >
                      {" "}
                      <div className="flex-1">
                        {" "}
                        <div className="flex items-center gap-2 mb-1">
                          {" "}
                          {getSeverityBadge(item.severity)}
                          <span className="font-medium text-sm">{item.title}</span>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground">{item.description}</p>{" "}
                      </div>{" "}
                      {item.link && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(item.link!)}
                          data-testid={`button-view-${item.id}`}
                        >
                          {" "}
                          View
                        </Button>
                      )}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </>
      )}
      {!result && !previousChecksQuery.isLoading && (
        <Card>
          {" "}
          <CardContent className="pt-12 pb-12 text-center">
            {" "}
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              {" "}
              <Play className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <h3 className="text-lg font-semibold mb-2">Ready to Check Audit Readiness?</h3>{" "}
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              Run a scan to identify any issues
            </p>{" "}
            <Button onClick={handleRunCheck} className="gap-2" data-testid="button-run-first-check">
              {" "}
              <Play className="h-4 w-4" /> Run Your First Check
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {previousChecks.length > 0 && (
        <Card data-testid="card-previous-checks">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <History className="h-5 w-5" /> Previous Checks
            </CardTitle>{" "}
            <CardDescription>History of past audit readiness checks</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-2">
              {" "}
              {previousChecks.map((check, idx) => (
                <div
                  key={check.id || check.checkId || idx}
                  className="flex items-center justify-between p-3 rounded-lg border"
                  data-testid={`row-previous-check-${check.id || idx}`}
                >
                  {" "}
                  <div className="flex items-center gap-4 flex-1">
                    {" "}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {" "}
                      <CalendarDays className="h-4 w-4" />{" "}
                      <span data-testid={`text-check-date-${check.id || idx}`}>
                        {" "}
                        {check.checkDate
                          ? new Date(check.checkDate).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Unknown date"}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <span
                        className="text-sm font-medium"
                        data-testid={`text-check-name-${check.id || idx}`}
                      >
                        {" "}
                        {check.checkName || "Readiness Check"}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <span
                      className="text-sm font-bold"
                      data-testid={`text-check-score-${check.id || idx}`}
                    >
                      {" "}
                      {check.overallScore}%
                    </span>{" "}
                    {mapStatusBadge(check.overallStatus)}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {previousChecksQuery.isLoading && (
        <Card>
          {" "}
          <CardContent className="py-8 text-center">
            {" "}
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground" />{" "}
            <p className="text-sm text-muted-foreground">Loading previous checks...</p>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {previousChecksQuery.isError && (
        <Card data-testid="error-previous-checks">
          {" "}
          <CardContent className="py-6 flex items-center justify-center gap-2 text-destructive">
            {" "}
            <AlertTriangle className="h-4 w-4 shrink-0" />{" "}
            <span className="text-sm">Failed to load previous checks. Please refresh.</span>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}
