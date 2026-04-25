import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileCheck,
  Shield,
  Users,
  BookOpen,
  Briefcase,
  TrendingUp,
  Download,
  ExternalLink,
  Calendar,
  Target,
  ClipboardCheck,
  LifeBuoy,
  FolderOpen,
  Package,
  ArrowRight,
  Brain,
} from "lucide-react";
import { useLocation } from "wouter";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { useToast } from "@/hooks/use-toast";
import {
  type ReadinessStatus,
  getReadinessBadgeVariant,
  getReadinessLabel,
} from "@shared/status-enums";

interface CategoryStatus {
  completed: number;
  total: number;
  percentage: number;
  status: "good" | "warning" | "critical";
}

interface AuditReadinessData {
  overallScore: number;
  overallStatus: "audit_ready" | "needs_work" | "critical_gaps";
  categories: Record<string, CategoryStatus>;
  blockers: Array<{
    id: string;
    title: string;
    description: string;
    severity: "critical" | "high" | "medium";
    category: string;
    link: string;
  }>;
  frameworkReadiness: Array<{
    framework: string;
    status: "ready" | "needs_work" | "not_started";
    percentage: number;
    missingItems: number;
  }>;
  upcomingDeadlines: Array<{
    id: string;
    title: string;
    date: string;
    daysUntil: number;
    type: "audit" | "evidence" | "policy" | "training" | "certification";
  }>;
  recentProgress: Array<{
    id: string;
    title: string;
    type: string;
    completedAt: string;
    completedBy: string;
  }>;
}

const categoryIcons: Record<string, typeof FileCheck> = {
  evidence: FileCheck,
  policies: BookOpen,
  controls: Shield,
  training: Users,
  vendors: Briefcase,
  capa: ClipboardCheck,
  bcdr: LifeBuoy,
  documents: FolderOpen,
  risks: AlertTriangle,
  ai_governance: Brain,
};

// Demo data for when API is unavailable or user not authenticated
const demoReadinessData: AuditReadinessData = {
  overallScore: 78,
  overallStatus: "needs_work",
  categories: {
    evidence: { completed: 45, total: 60, percentage: 75, status: "warning" },
    policies: { completed: 38, total: 50, percentage: 76, status: "warning" },
    controls: { completed: 1876, total: 2336, percentage: 80, status: "good" },
    training: { completed: 12, total: 18, percentage: 67, status: "warning" },
    vendors: { completed: 8, total: 15, percentage: 53, status: "critical" },
  },
  blockers: [
    {
      id: "blocker-1",
      title: "Missing Vendor Security Assessments",
      description: "7 critical vendors have not completed security questionnaires",
      severity: "critical",
      category: "vendors",
      link: "/vendor-management",
    },
    {
      id: "blocker-2",
      title: "Incomplete Training Records",
      description: "6 employees have not completed required security awareness training",
      severity: "high",
      category: "training",
      link: "/training",
    },
    {
      id: "blocker-3",
      title: "Evidence Collection Gap",
      description: "15 controls missing required evidence for SOC 2 audit",
      severity: "medium",
      category: "evidence",
      link: "/evidence-library",
    },
  ],
  frameworkReadiness: [
    { framework: "SOC 2 Type II", status: "needs_work", percentage: 82, missingItems: 23 },
    { framework: "ISO 27001", status: "needs_work", percentage: 75, missingItems: 45 },
    { framework: "GDPR", status: "ready", percentage: 91, missingItems: 8 },
    { framework: "MiCA", status: "needs_work", percentage: 68, missingItems: 52 },
    { framework: "DORA", status: "not_started", percentage: 45, missingItems: 78 },
  ],
  upcomingDeadlines: [
    {
      id: "dl-1",
      title: "SOC 2 Audit Window Opens",
      date: "2026-02-15",
      daysUntil: 35,
      type: "audit",
    },
    {
      id: "dl-2",
      title: "Q1 Evidence Collection Due",
      date: "2026-01-31",
      daysUntil: 20,
      type: "evidence",
    },
    {
      id: "dl-3",
      title: "Annual Policy Review",
      date: "2026-02-28",
      daysUntil: 48,
      type: "policy",
    },
  ],
  recentProgress: [
    {
      id: "prog-1",
      title: "Access Control Policy Updated",
      type: "policy",
      completedAt: "2026-01-10",
      completedBy: "Compliance Team",
    },
    {
      id: "prog-2",
      title: "Penetration Test Evidence Uploaded",
      type: "evidence",
      completedAt: "2026-01-09",
      completedBy: "Security Team",
    },
    {
      id: "prog-3",
      title: "Vendor Risk Assessment Completed",
      type: "vendor",
      completedAt: "2026-01-08",
      completedBy: "GRC Analyst",
    },
  ],
};

export function ReadinessDashboardTab() {
  return <AuditReadinessDashboard showHeader={false} />;
}

export default function AuditReadinessDashboard({ showHeader = true }: { showHeader?: boolean }) {
  const [location, navigate] = useLocation();
  const [selectedFramework, setSelectedFramework] = useState<string>("all");
  const { toast } = useToast();

  const {
    data: apiData,
    isLoading,
    isError,
  } = useQuery<AuditReadinessData>({
    queryKey: ["/api/audit-readiness/dashboard"],
    retry: 1,
  });

  const { data: packagePreview } = useQuery<{
    sections: Array<{ name: string; count: number; fileFormats: string[] }>;
    estimatedFileCount: number;
  }>({
    queryKey: ["/api/audit-package/preview"],
    retry: false,
    staleTime: 60_000,
  });

  const handleExportReport = () => {
    toast({
      title: "Report Export Started",
      description: "Your audit readiness report is being generated and",
    });
  };

  const hasValidShape = (data: any): data is AuditReadinessData => {
    return (
      data &&
      typeof data.overallScore === "number" &&
      !isNaN(data.overallScore) &&
      data.categories &&
      typeof data.categories === "object"
    );
  };

  const readinessData = apiData && hasValidShape(apiData) ? apiData : demoReadinessData;
  const isUsingDemoData = !apiData || !hasValidShape(apiData);

  if (isLoading) {
    return (
      <div className={showHeader ? "container mx-auto p-6" : ""}>
        {" "}
        <div className="flex items-center justify-center h-64">
          {" "}
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>{" "}
        </div>{" "}
      </div>
    );
  }

  const getOverallStatusBadge = () => {
    if (readinessData.overallScore >= 85) {
      return <Badge className="bg-green-600">Audit Ready</Badge>;
    } else if (readinessData.overallScore >= 70) {
      return <Badge className="bg-yellow-600">Needs Work</Badge>;
    } else {
      return <Badge className="bg-red-600">Critical Gaps</Badge>;
    }
  };

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {isUsingDemoData && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-3 flex items-center gap-2">
          {" "}
          <AlertTriangle className="w-4 h-4 text-amber-600" />{" "}
          <span className="text-sm text-amber-700 dark:text-amber-300">
            {" "}
            You are viewing illustrative data. Sign in to load your organization's live compliance
            posture and audit readiness metrics.
          </span>{" "}
        </div>
      )}
      {showHeader && (
        <div className="flex items-center justify-between flex-wrap gap-2">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight">Audit Readiness Dashboard</h1>{" "}
            <p className="text-muted-foreground mt-1">view of your compliance readiness</p>{" "}
          </div>{" "}
          <div className="flex gap-2">
            {" "}
            <Button variant="outline" onClick={() => navigate("/control-gap-analysis")}>
              {" "}
              <AlertTriangle className="w-4 h-4 mr-2" /> Gap Analysis
            </Button>{" "}
            <Button variant="outline" onClick={() => navigate("/audit-center")}>
              {" "}
              <ExternalLink className="w-4 h-4 mr-2" /> Audit Center
            </Button>{" "}
            <Button
              variant="outline"
              onClick={handleExportReport}
              data-testid="button-export-report"
            >
              {" "}
              <Download className="w-4 h-4 mr-2" /> Export Report
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      {/* Overall Score Card */}
      <Card className="border-2">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div className="space-y-2">
              {" "}
              <CardTitle className="text-2xl">Overall Audit Readiness</CardTitle>{" "}
              <div className="flex items-center gap-3">
                {" "}
                {getOverallStatusBadge()}
                <span className="text-4xl font-bold">{readinessData.overallScore ?? 0}%</span>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex flex-col items-end gap-2">
              {" "}
              <Target className="w-16 h-16 text-primary" />{" "}
              <span className="text-sm text-muted-foreground">
                {" "}
                {(readinessData.overallScore ?? 0) >= 85
                  ? "Ready for audit!"
                  : `${85 - (readinessData.overallScore ?? 0)}% to audit ready`}
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Progress value={readinessData.overallScore} className="h-3" />{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Critical Blockers */}
      {readinessData.blockers?.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2 text-red-700">
              {" "}
              <AlertTriangle className="w-5 h-5" /> Critical Blockers (
              {readinessData.blockers?.length})
            </CardTitle>{" "}
            <CardDescription className="text-red-600">
              These issues must be resolved before audit
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-3">
            {" "}
            {readinessData.blockers?.map((blocker) => (
              <div
                key={blocker.id}
                className="flex items-start justify-between p-3 bg-white rounded-lg border border-red-200"
              >
                {" "}
                <div className="flex-1">
                  {" "}
                  <div className="flex items-center gap-2 mb-1">
                    {" "}
                    <Badge variant="destructive">
                      {(blocker.severity || "unknown").toUpperCase()}
                    </Badge>{" "}
                    <Badge variant="outline">{blocker.category}</Badge>{" "}
                  </div>{" "}
                  <h4 className="font-semibold">{blocker.title}</h4>{" "}
                  <p className="text-sm text-muted-foreground">{blocker.description}</p>{" "}
                </div>{" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(blocker.link)}
                  className="ml-4"
                >
                  {" "}
                  Resolve
                </Button>{" "}
              </div>
            ))}
          </CardContent>{" "}
        </Card>
      )}
      {/* Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        {Object.entries(readinessData.categories || {}).map(([key, category]) => {
          const Icon = categoryIcons[key] || FileCheck;
          const statusValue = (category.status as ReadinessStatus) || "warning";
          const variant = getReadinessBadgeVariant(statusValue);
          const label = getReadinessLabel(statusValue);

          return (
            <Card
              key={key}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(getCategoryLink(key))}
            >
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <Icon className="w-5 h-5" /> <Badge variant={variant}> {label}</Badge>{" "}
                </div>{" "}
                <CardTitle className="text-sm font-medium mt-2">
                  {" "}
                  {categoryLabels[key] || key.replace("_", " ")}
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-baseline justify-between">
                    {" "}
                    <span className="text-2xl font-bold">{category.completed}</span>{" "}
                    <span className="text-sm text-muted-foreground">/ {category.total}</span>{" "}
                  </div>{" "}
                  <Progress value={category.percentage} className="h-2" />{" "}
                  <p className="text-xs text-muted-foreground">
                    {category.percentage}% Complete
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          );
        })}
      </div>{" "}
      {/* Framework Readiness & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        {/* Framework Readiness */}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Shield className="w-5 h-5" /> Framework Readiness
            </CardTitle>{" "}
            <CardDescription>
              Compliance status by framework — see which frameworks are on track and which need
              attention before your next audit
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {(readinessData.frameworkReadiness || []).map((framework) => (
              <div key={framework.framework} className="space-y-2">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="font-semibold">{framework.framework}</span>{" "}
                    {framework.status === "ready" && (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    )}
                    {framework.status === "needs_work" && (
                      <Clock className="w-4 h-4 text-yellow-600" />
                    )}
                    {framework.status === "not_started" && (
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    )}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {framework.percentage}%
                    </span>{" "}
                    {framework.missingItems > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        {framework.missingItems} missing
                      </Badge>
                    )}
                  </div>{" "}
                </div>{" "}
                <Progress value={framework.percentage} className="h-2" />{" "}
              </div>
            ))}
          </CardContent>{" "}
        </Card>{" "}
        {/* Upcoming Deadlines */}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Calendar className="w-5 h-5" /> Upcoming Deadlines
            </CardTitle>{" "}
            <CardDescription>
              Important compliance dates in the next 30 days — certification renewals, audit
              deadlines, and submission due dates
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-3">
            {" "}
            {!readinessData.upcomingDeadlines?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                {" "}
                No upcoming deadlines in the next 30 days
              </p>
            ) : (
              readinessData.upcomingDeadlines?.map((deadline) => (
                <div
                  key={deadline.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  {" "}
                  <div className="flex-1">
                    {" "}
                    <div className="flex items-center gap-2 mb-1">
                      {" "}
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        {deadline.type}
                      </Badge>{" "}
                      {deadline.daysUntil <= 7 && (
                        <Badge variant="destructive" className="text-xs">
                          {" "}
                          {deadline.daysUntil}d
                        </Badge>
                      )}
                      {deadline.daysUntil > 7 && deadline.daysUntil <= 14 && (
                        <Badge variant="warning" className="text-xs">
                          {" "}
                          {deadline.daysUntil}d
                        </Badge>
                      )}
                      {deadline.daysUntil > 14 && (
                        <Badge variant="secondary" className="text-xs">
                          {" "}
                          {deadline.daysUntil}d
                        </Badge>
                      )}
                    </div>{" "}
                    <p className="text-sm font-medium">{deadline.title}</p>{" "}
                    <p className="text-xs text-muted-foreground">
                      {" "}
                      {new Date(deadline.date).toLocaleDateString()}
                    </p>{" "}
                  </div>{" "}
                </div>
              ))
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Audit Package Contents */}
      {packagePreview && packagePreview.sections.length > 0 && (
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Package className="w-5 h-5" /> Audit Package Contents
                </CardTitle>{" "}
                <CardDescription>
                  Auto-captured evidence ready for export — review and bundle evidence collected by
                  automated collectors
                </CardDescription>{" "}
              </div>{" "}
              <Button variant="outline" size="sm" onClick={() => navigate("/audit-package-export")}>
                {" "}
                <ArrowRight className="w-4 h-4 mr-1" /> Export
              </Button>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {" "}
              {packagePreview.sections.map((section) => (
                <div key={section.name} className="text-center p-3 bg-muted rounded-lg">
                  {" "}
                  <p className="text-2xl font-bold">{section.count}</p>{" "}
                  <p className="text-xs text-muted-foreground mt-1">{section.name}</p>{" "}
                </div>
              ))}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-3 text-right">
              ~{packagePreview.estimatedFileCount} files in next export
            </p>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {/* Recent Progress */}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <TrendingUp className="w-5 h-5" /> Recent Progress
          </CardTitle>{" "}
          <CardDescription>Latest completed items</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {!readinessData.recentProgress?.length ? (
            <p className="text-sm text-muted-foreground text-center py-4"> No recent activity</p>
          ) : (
            <div className="space-y-2">
              {" "}
              {readinessData.recentProgress?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-600" />{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">{item.title}</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        {" "}
                        {item.type} • Completed by {item.completedBy}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <span className="text-xs text-muted-foreground">
                    {" "}
                    {new Date(item.completedAt).toLocaleDateString()}
                  </span>{" "}
                </div>
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function getCategoryLink(category: string): string {
  const links: Record<string, string> = {
    evidence: "/evidence-library",
    policies: "/policy-workspace",
    controls: "/controls-library",
    training: "/training",
    vendors: "/vendor-management",
    capa: "/operations/capa",
    bcdr: "/operations/bcdr",
    documents: "/documents",
    risks: "/risk-register",
  };
  return links[category] || "/dashboard";
}

const categoryLabels: Record<string, string> = {
  evidence: "Evidence",
  policies: "Policies",
  controls: "Controls",
  training: "Training",
  vendors: "Vendors",
  capa: "CAPA",
  bcdr: "BCDR",
  documents: "Documents",
  risks: "Risk Register",
  ai_governance: "AI Governance",
};
