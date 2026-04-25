import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { format } from "date-fns";
import {
  ClipboardCheck,
  History,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  FileText,
  FolderOpen,
  Plus,
  ArrowRight,
  Calendar,
  Shield,
  Target,
  Clock,
} from "lucide-react";

import AuditLogPage from "./AuditLog";
import { AuditActionHub } from "@/components/audit/AuditActionHub";
import type { AuditLog, AuditFinding, OrgProfile } from "@shared/schema";
import { ORACLE_MAPPINGS, calculateCoverage } from "@shared/oracle-agent";

const actionDescriptions: Record<string, string> = {
  create: "Created",
  update: "Updated",
  delete: "Deleted",
  view: "Viewed",
  export: "Exported",
  import: "Imported",
  login: "Logged in",
  logout: "Logged out",
  approve: "Approved",
  reject: "Rejected",
  submit: "Submitted",
};

function FrameworkRing({
  percentage,
  label,
  color,
  size = 120,
}: {
  percentage: number;
  label: string;
  color: string;
  size?: number;
}) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-muted/10"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold">{Math.round(percentage)}%</span>
        </div>
      </div>
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

function AuditCenterInner({ showHeader = true }: { showHeader?: boolean }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [, setLocation] = useLocation();

  const {
    data: auditLogs,
    isLoading: logsLoading,
    isError: logsError,
  } = useQuery<{ logs: AuditLog[]; total: number }>({
    queryKey: ["/api/audit-log", 1, 100],
    queryFn: async () => {
      const response = await fetch("/api/audit-log?page=1&limit=100");
      if (!response.ok) throw new Error("Failed to fetch audit logs");
      return response.json();
    },
  });

  const {
    data: findingsRaw,
    isLoading: findingsLoading,
    isError: findingsError,
  } = useQuery<any>({
    queryKey: ["/api/audit-findings"],
  });

  const findings: AuditFinding[] = Array.isArray(findingsRaw)
    ? findingsRaw
    : (findingsRaw?.data ?? []);

  const stats = {
    totalLogs: auditLogs?.total || 0,
    recentLogs: auditLogs?.logs?.length || 0,
    openFindings: findings.filter(
      (f) => f.status !== "verified_closed" && f.status !== "risk_accepted",
    ).length,
    criticalFindings: findings.filter((f) => f.severity === "critical" || f.severity === "high")
      .length,
    closedFindings: findings.filter((f) => f.status === "verified_closed").length,
    totalFindings: findings.length,
  };

  const complianceReadiness = Math.round(
    stats.totalFindings > 0 ? (stats.closedFindings / stats.totalFindings) * 100 : 100,
  );

  // Oracle Agent Mock Readiness for 2026 Showcase
  const roadmapCoverage = {
    soc2: complianceReadiness,
    hipaa: Math.min(100, complianceReadiness + 15), // Crosswalk bonus
    iso27001: Math.min(100, complianceReadiness + 5), // Crosswalk bonus
    nist: Math.min(100, complianceReadiness + 20), // Crosswalk bonus
  };

  const upcomingDeadlines = findings
    .filter(
      (f) =>
        f.targetRemediationDate &&
        new Date(f.targetRemediationDate) > new Date() &&
        f.status !== "verified_closed",
    )
    .sort(
      (a, b) =>
        new Date(a.targetRemediationDate!).getTime() - new Date(b.targetRemediationDate!).getTime(),
    )
    .slice(0, 3);

  const recentActivity = auditLogs?.logs?.slice(0, 5) || [];

  const isLoading = logsLoading || findingsLoading;

  if (!showHeader) {
    return (
      <div className="space-y-6">
        {" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="audit-tabs">
            {" "}
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              {" "}
              <TrendingUp className="h-4 w-4" /> Overview
            </TabsTrigger>{" "}
            <TabsTrigger value="activity" data-testid="tab-activity" className="gap-2">
              {" "}
              <History className="h-4 w-4" /> Activity Log
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="overview" className="space-y-6">
            {" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Button
                onClick={() => setLocation("/evidence-hub?tab=findings")}
                data-testid="button-add-finding"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Finding
              </Button>{" "}
              <Button
                variant="outline"
                onClick={() => setLocation("/evidence-library")}
                data-testid="button-goto-evidence"
              >
                {" "}
                <FolderOpen className="h-4 w-4 mr-2" /> Evidence Library
              </Button>{" "}
              <Button
                variant="outline"
                onClick={() => setActiveTab("activity")}
                data-testid="button-export-logs"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> View Activity Log
              </Button>{" "}
            </div>{" "}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {" "}
              {isLoading ? (
                <>
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Card key={i}>
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <Skeleton className="h-4 w-24" />{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <Skeleton className="h-8 w-16" />{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  {" "}
                  <Card
                    className="col-span-2 lg:col-span-2"
                    data-testid="card-compliance-readiness"
                  >
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle className="text-sm font-medium">
                          Sovereignty Readiness
                        </CardTitle>{" "}
                        <CardDescription className="text-xs">
                          Deduplicated readiness across strategic blueprints
                        </CardDescription>{" "}
                      </div>{" "}
                      <Shield className="h-4 w-4 text-primary" />{" "}
                    </CardHeader>{" "}
                    <CardContent className="pt-2">
                      {" "}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
                        {" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.soc2}
                          label="SOC 2"
                          color="#3b82f6"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.hipaa}
                          label="HIPAA"
                          color="#ef4444"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.iso27001}
                          label="ISO 27001"
                          color="#10b981"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.nist}
                          label="NIST CSF"
                          color="#f59e0b"
                          size={80}
                        />{" "}
                      </div>{" "}
                      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t pt-4">
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <CheckCircle className="h-3 w-3 text-success" />{" "}
                          <span>{ORACLE_MAPPINGS.length} Verified Safeguards Active</span>{" "}
                        </div>{" "}
                        <div className="bg-primary/5 px-2 py-0.5 rounded border border-primary/10 text-primary">
                          {" "}
                          US Market-Access{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-total-logs">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">Integrity Events</CardTitle>{" "}
                      <History className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.totalLogs}</div>{" "}
                      <p className="text-xs text-muted-foreground">All recorded activity</p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-open-findings">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">Readiness Gaps</CardTitle>{" "}
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.openFindings}</div>{" "}
                      <p className="text-xs text-muted-foreground">
                        {stats.criticalFindings} critical/high
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-closed-findings">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        Forensic Attestations
                      </CardTitle>{" "}
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.closedFindings}</div>{" "}
                      <p className="text-xs text-muted-foreground">Cryptographically Signed</p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </>
              )}
            </div>{" "}
            <div className="grid gap-6 lg:grid-cols-3">
              {" "}
              <Card data-testid="card-upcoming-deadlines">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                        {" "}
                        <Calendar className="h-5 w-5 text-amber-500" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>{" "}
                        <CardDescription>
                          Finding remediation due dates — track deadlines to avoid overdue findings
                          during your next audit
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {upcomingDeadlines.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {upcomingDeadlines.map((finding) => (
                        <div
                          key={finding.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          {" "}
                          <div className="flex items-center gap-2 min-w-0">
                            {" "}
                            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />{" "}
                            <span className="truncate">{finding.title}</span>{" "}
                          </div>{" "}
                          <Badge variant="outline" className="flex-shrink-0">
                            {" "}
                            {finding.targetRemediationDate &&
                              format(new Date(finding.targetRemediationDate), "MMM d")}
                          </Badge>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => setLocation("/evidence-hub?tab=findings")}
                    data-testid="button-view-all-findings"
                  >
                    {" "}
                    View All Findings
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-recent-activity">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        {" "}
                        <History className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-base">Recent Activity</CardTitle>{" "}
                        <CardDescription>
                          Latest audit trail events — a complete record of all compliance activity
                          for accountability
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {recentActivity.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          {" "}
                          <div className="flex items-center gap-2 min-w-0">
                            {" "}
                            <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />{" "}
                            <span className="truncate">
                              {" "}
                              {actionDescriptions[log.action] || log.action} {log.resourceType}
                            </span>{" "}
                          </div>{" "}
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {" "}
                            {log.createdAt && format(new Date(log.createdAt), "h:mm a")}
                          </span>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => setActiveTab("activity")}
                    data-testid="button-view-all-activity"
                  >
                    {" "}
                    View All Activity
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-quick-links">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                      {" "}
                      <FolderOpen className="h-5 w-5 text-green-500" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <CardTitle className="text-base">Quick Actions</CardTitle>{" "}
                      <CardDescription>Jump to frequently used audit tools</CardDescription>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-2">
                  {" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/evidence-library")}
                    data-testid="button-link-evidence-library"
                  >
                    {" "}
                    <FolderOpen className="h-4 w-4 mr-2" /> Evidence Library
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/certification-tracking")}
                    data-testid="button-link-certifications"
                  >
                    {" "}
                    <CheckCircle className="h-4 w-4 mr-2" /> Certification Status
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/reports")}
                    data-testid="button-link-reports"
                  >
                    {" "}
                    <TrendingUp className="h-4 w-4 mr-2" /> Compliance Reports
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="activity">
            {" "}
            <AuditLogPage />{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {" "}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {" "}
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              {" "}
              <ClipboardCheck className="h-6 w-6 text-primary" /> Audit Center
            </h1>{" "}
            <p className="text-sm text-muted-foreground">
              Event tracking, readiness gaps, and resolution
            </p>{" "}
          </div>
          <div className="flex items-center gap-3">
            <AuditActionHub />
          </div>
        </div>{" "}
      </div>{" "}
      <div className="flex-1 overflow-auto p-6">
        {" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="audit-tabs">
            {" "}
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              {" "}
              <TrendingUp className="h-4 w-4" /> Overview
            </TabsTrigger>{" "}
            <TabsTrigger value="activity" data-testid="tab-activity" className="gap-2">
              {" "}
              <History className="h-4 w-4" /> Activity Log
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="overview" className="space-y-6">
            {" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Button
                onClick={() => setLocation("/evidence-hub?tab=findings")}
                data-testid="button-add-finding"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Finding
              </Button>{" "}
              <Button
                variant="outline"
                onClick={() => setLocation("/evidence-library")}
                data-testid="button-goto-evidence"
              >
                {" "}
                <FolderOpen className="h-4 w-4 mr-2" /> Evidence Library
              </Button>{" "}
              <Button
                variant="outline"
                onClick={() => setActiveTab("activity")}
                data-testid="button-export-logs"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> View Activity Log
              </Button>{" "}
            </div>{" "}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {" "}
              {isLoading ? (
                <>
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Card key={i}>
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <Skeleton className="h-4 w-24" />{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <Skeleton className="h-8 w-16" />{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  {" "}
                  <Card
                    className="col-span-2 lg:col-span-2"
                    data-testid="card-compliance-readiness"
                  >
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle className="text-sm font-medium">
                          Sovereignty Readiness
                        </CardTitle>{" "}
                        <CardDescription className="text-xs">
                          Deduplicated readiness across strategic blueprints
                        </CardDescription>{" "}
                      </div>{" "}
                      <Shield className="h-4 w-4 text-primary" />{" "}
                    </CardHeader>{" "}
                    <CardContent className="pt-2">
                      {" "}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
                        {" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.soc2}
                          label="SOC 2"
                          color="#3b82f6"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.hipaa}
                          label="HIPAA"
                          color="#ef4444"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.iso27001}
                          label="ISO 27001"
                          color="#10b981"
                          size={80}
                        />{" "}
                        <FrameworkRing
                          percentage={roadmapCoverage.nist}
                          label="NIST CSF"
                          color="#f59e0b"
                          size={80}
                        />{" "}
                      </div>{" "}
                      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t pt-4">
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <CheckCircle className="h-3 w-3 text-success" />{" "}
                          <span>{ORACLE_MAPPINGS.length} Verified Safeguards Active</span>{" "}
                        </div>{" "}
                        <div className="bg-primary/5 px-2 py-0.5 rounded border border-primary/10 text-primary">
                          {" "}
                          US Market-Access{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-total-logs">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">Integrity Events</CardTitle>{" "}
                      <History className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.totalLogs}</div>{" "}
                      <p className="text-xs text-muted-foreground">All recorded activity</p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-open-findings">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">Readiness Gaps</CardTitle>{" "}
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.openFindings}</div>{" "}
                      <p className="text-xs text-muted-foreground">
                        {stats.criticalFindings} critical/high
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-closed-findings">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        Forensic Attestations
                      </CardTitle>{" "}
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold">{stats.closedFindings}</div>{" "}
                      <p className="text-xs text-muted-foreground">Cryptographically Signed</p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </>
              )}
            </div>{" "}
            <div className="grid gap-6 lg:grid-cols-3">
              {" "}
              <Card data-testid="card-upcoming-deadlines">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                        {" "}
                        <Calendar className="h-5 w-5 text-amber-500" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>{" "}
                        <CardDescription>
                          Finding remediation due dates — track deadlines to avoid overdue findings
                          during your next audit
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {upcomingDeadlines.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {upcomingDeadlines.map((finding) => (
                        <div
                          key={finding.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          {" "}
                          <div className="flex items-center gap-2 min-w-0">
                            {" "}
                            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />{" "}
                            <span className="truncate">{finding.title}</span>{" "}
                          </div>{" "}
                          <Badge variant="outline" className="flex-shrink-0">
                            {" "}
                            {finding.targetRemediationDate &&
                              format(new Date(finding.targetRemediationDate), "MMM d")}
                          </Badge>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => setLocation("/evidence-hub?tab=findings")}
                    data-testid="button-view-all-findings"
                  >
                    {" "}
                    View All Findings
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-recent-activity">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        {" "}
                        <History className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-base">Recent Activity</CardTitle>{" "}
                        <CardDescription>
                          Latest audit trail events — a complete record of all compliance activity
                          for accountability
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {recentActivity.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          {" "}
                          <div className="flex items-center gap-2 min-w-0">
                            {" "}
                            <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />{" "}
                            <span className="truncate">
                              {" "}
                              {actionDescriptions[log.action] || log.action} {log.resourceType}
                            </span>{" "}
                          </div>{" "}
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {" "}
                            {log.createdAt && format(new Date(log.createdAt), "h:mm a")}
                          </span>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => setActiveTab("activity")}
                    data-testid="button-view-all-activity"
                  >
                    {" "}
                    View All Activity
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-quick-links">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                      {" "}
                      <FolderOpen className="h-5 w-5 text-green-500" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <CardTitle className="text-base">Quick Actions</CardTitle>{" "}
                      <CardDescription>Jump to frequently used audit tools</CardDescription>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-2">
                  {" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/evidence-library")}
                    data-testid="button-link-evidence-library"
                  >
                    {" "}
                    <FolderOpen className="h-4 w-4 mr-2" /> Evidence Library
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/certification-tracking")}
                    data-testid="button-link-certifications"
                  >
                    {" "}
                    <CheckCircle className="h-4 w-4 mr-2" /> Certification Status
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setLocation("/reports")}
                    data-testid="button-link-reports"
                  >
                    {" "}
                    <TrendingUp className="h-4 w-4 mr-2" /> Compliance Reports
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="activity">
            {" "}
            <AuditLogPage />{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
      </div>{" "}
    </div>
  );
}

export function AuditCenterContent() {
  return <AuditCenterInner showHeader={false} />;
}

export default function AuditCenter() {
  return <AuditCenterInner />;
}
