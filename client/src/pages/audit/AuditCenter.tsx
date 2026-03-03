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
import AuditFindings from "./AuditFindings";
import type { AuditLog, AuditFinding } from "@shared/schema";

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

function AuditCenterInner({ showHeader = true }: { showHeader?: boolean }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [, setLocation] = useLocation();

  const { data: auditLogs, isLoading: logsLoading } = useQuery<{ logs: AuditLog[]; total: number }>({
    queryKey: ["/api/audit-log", 1, 100],
    queryFn: async () => {
      const response = await fetch("/api/audit-log?page=1&limit=100");
      if (!response.ok) throw new Error("Failed to fetch audit logs");
      return response.json();
    },
  });

  const { data: findingsRaw, isLoading: findingsLoading } = useQuery<any>({
    queryKey: ["/api/audit-findings"],
  });
  
  const findings: AuditFinding[] = Array.isArray(findingsRaw) ? findingsRaw : (findingsRaw?.data ?? []);

  const stats = {
    totalLogs: auditLogs?.total || 0,
    recentLogs: auditLogs?.logs?.length || 0,
    openFindings: findings.filter((f) => f.status !== "verified_closed" && f.status !== "risk_accepted").length,
    criticalFindings: findings.filter((f) => f.severity === "critical" || f.severity === "high").length,
    closedFindings: findings.filter((f) => f.status === "verified_closed").length,
    totalFindings: findings.length,
  };

  const complianceReadiness = Math.round(
    stats.totalFindings > 0
      ? (stats.closedFindings / stats.totalFindings) * 100
      : 100
  );

  const upcomingDeadlines = findings
    .filter((f) => f.targetRemediationDate && new Date(f.targetRemediationDate) > new Date() && f.status !== "verified_closed")
    .sort((a, b) => new Date(a.targetRemediationDate!).getTime() - new Date(b.targetRemediationDate!).getTime())
    .slice(0, 3);

  const recentActivity = auditLogs?.logs?.slice(0, 5) || [];

  const isLoading = logsLoading || findingsLoading;

  if (!showHeader) {
    return (
      <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-xl grid-cols-3" data-testid="audit-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity" className="gap-2">
              <History className="h-4 w-4" />
              Activity Log
            </TabsTrigger>
            <TabsTrigger value="findings" data-testid="tab-findings" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Findings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setActiveTab("findings")} data-testid="button-add-finding">
                <Plus className="h-4 w-4 mr-2" />
                New Finding
              </Button>
              <Button variant="outline" onClick={() => setLocation("/evidence-library")} data-testid="button-goto-evidence">
                <FolderOpen className="h-4 w-4 mr-2" />
                Evidence Library
              </Button>
              <Button variant="outline" onClick={() => setActiveTab("activity")} data-testid="button-export-logs">
                <FileText className="h-4 w-4 mr-2" />
                View Activity Log
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Card key={i}>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  <Card data-testid="card-compliance-readiness">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Audit Readiness</CardTitle>
                      <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{complianceReadiness}%</div>
                      <Progress value={complianceReadiness} className="h-2 mt-2" />
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-logs">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Audit Events</CardTitle>
                      <History className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalLogs}</div>
                      <p className="text-xs text-muted-foreground">All recorded activity</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-open-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.openFindings}</div>
                      <p className="text-xs text-muted-foreground">{stats.criticalFindings} critical/high</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-closed-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Closed Findings</CardTitle>
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.closedFindings}</div>
                      <p className="text-xs text-muted-foreground">Verified and resolved</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
                      <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalFindings}</div>
                      <p className="text-xs text-muted-foreground">All time recorded</p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card data-testid="card-upcoming-deadlines">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                        <Calendar className="h-5 w-5 text-amber-500" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
                        <CardDescription>Finding remediation due dates</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingDeadlines.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
                  ) : (
                    <div className="space-y-3">
                      {upcomingDeadlines.map((finding) => (
                        <div key={finding.id} className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <span className="truncate">{finding.title}</span>
                          </div>
                          <Badge variant="outline" className="flex-shrink-0">
                            {finding.targetRemediationDate && format(new Date(finding.targetRemediationDate), "MMM d")}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full mt-4"
                    onClick={() => setActiveTab("findings")}
                    data-testid="button-view-all-findings"
                  >
                    View All Findings
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-recent-activity">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <History className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Recent Activity</CardTitle>
                        <CardDescription>Latest audit trail events</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  ) : (
                    <div className="space-y-3">
                      {recentActivity.map((log) => (
                        <div key={log.id} className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                            <span className="truncate">
                              {actionDescriptions[log.action] || log.action} {log.resourceType}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {log.createdAt && format(new Date(log.createdAt), "h:mm a")}
                          </span>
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
                    View All Activity
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-quick-links">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                      <FolderOpen className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Quick Actions</CardTitle>
                      <CardDescription>Common audit tasks</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/evidence-library")}
                    data-testid="button-link-evidence-library"
                  >
                    <FolderOpen className="h-4 w-4 mr-2" />
                    Evidence Library
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/certification-tracking")}
                    data-testid="button-link-certifications"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Certification Status
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/reports")}
                    data-testid="button-link-reports"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Compliance Reports
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <AuditLogPage />
          </TabsContent>

          <TabsContent value="findings">
            <AuditFindings />
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              <ClipboardCheck className="h-6 w-6 text-primary" />
              Audit Center
            </h1>
            <p className="text-sm text-muted-foreground">
              Activity logs, audit findings, and remediation tracking
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-xl grid-cols-3" data-testid="audit-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity" className="gap-2">
              <History className="h-4 w-4" />
              Activity Log
            </TabsTrigger>
            <TabsTrigger value="findings" data-testid="tab-findings" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Findings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setActiveTab("findings")} data-testid="button-add-finding">
                <Plus className="h-4 w-4 mr-2" />
                New Finding
              </Button>
              <Button variant="outline" onClick={() => setLocation("/evidence-library")} data-testid="button-goto-evidence">
                <FolderOpen className="h-4 w-4 mr-2" />
                Evidence Library
              </Button>
              <Button variant="outline" onClick={() => setActiveTab("activity")} data-testid="button-export-logs">
                <FileText className="h-4 w-4 mr-2" />
                View Activity Log
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Card key={i}>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  <Card data-testid="card-compliance-readiness">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Audit Readiness</CardTitle>
                      <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{complianceReadiness}%</div>
                      <Progress value={complianceReadiness} className="h-2 mt-2" />
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-logs">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Audit Events</CardTitle>
                      <History className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalLogs}</div>
                      <p className="text-xs text-muted-foreground">All recorded activity</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-open-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.openFindings}</div>
                      <p className="text-xs text-muted-foreground">{stats.criticalFindings} critical/high</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-closed-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Closed Findings</CardTitle>
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.closedFindings}</div>
                      <p className="text-xs text-muted-foreground">Verified and resolved</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-findings">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
                      <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalFindings}</div>
                      <p className="text-xs text-muted-foreground">All time recorded</p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card data-testid="card-upcoming-deadlines">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                        <Calendar className="h-5 w-5 text-amber-500" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
                        <CardDescription>Finding remediation due dates</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingDeadlines.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
                  ) : (
                    <div className="space-y-3">
                      {upcomingDeadlines.map((finding) => (
                        <div key={finding.id} className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <span className="truncate">{finding.title}</span>
                          </div>
                          <Badge variant="outline" className="flex-shrink-0">
                            {finding.targetRemediationDate && format(new Date(finding.targetRemediationDate), "MMM d")}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full mt-4"
                    onClick={() => setActiveTab("findings")}
                    data-testid="button-view-all-findings"
                  >
                    View All Findings
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-recent-activity">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <History className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Recent Activity</CardTitle>
                        <CardDescription>Latest audit trail events</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  ) : (
                    <div className="space-y-3">
                      {recentActivity.map((log) => (
                        <div key={log.id} className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                            <span className="truncate">
                              {actionDescriptions[log.action] || log.action} {log.resourceType}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {log.createdAt && format(new Date(log.createdAt), "h:mm a")}
                          </span>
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
                    View All Activity
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-quick-links">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                      <FolderOpen className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Quick Actions</CardTitle>
                      <CardDescription>Common audit tasks</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/evidence-library")}
                    data-testid="button-link-evidence-library"
                  >
                    <FolderOpen className="h-4 w-4 mr-2" />
                    Evidence Library
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/certification-tracking")}
                    data-testid="button-link-certifications"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Certification Status
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setLocation("/reports")}
                    data-testid="button-link-reports"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Compliance Reports
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <AuditLogPage />
          </TabsContent>

          <TabsContent value="findings">
            <AuditFindings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export function AuditCenterContent() {
  return <AuditCenterInner showHeader={false} />;
}

export default function AuditCenter() {
  return <AuditCenterInner />;
}
