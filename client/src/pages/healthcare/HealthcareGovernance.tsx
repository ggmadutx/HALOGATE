import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Building2,
  Database,
  FileText,
  Activity,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Heart,
  Lock,
  Users,
  Blocks,
  Bell,
  TrendingUp,
  Globe,
  ClipboardCheck,
  Calendar,
  GraduationCap,
  Eye,
  Stethoscope,
} from "lucide-react";
import { Link } from "wouter";

interface BreachNotificationRule {
  id: number;
  jurisdiction: string;
  regulation: string;
  description: string;
  authorityNotificationHours: number | null;
  individualNotificationHours: number | null;
  mediaNotificationRequired: boolean;
  thresholdRecords: number | null;
  authorityName: string;
  authorityContactUrl: string | null;
  regulatoryReference: string;
  isActive: boolean;
}

interface HipaaControl {
  id: string;
  title: string;
  description: string;
  domain: string;
  status: string;
  mappedFrameworks: string[];
}

interface CrossMapping {
  hipaaControl: string;
  soc2Control: string;
  iso27001Control: string;
  coverage: number;
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, { className: string; label: string }> = {
    implemented: { className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", label: "Implemented" },
    partial: { className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300", label: "Partial" },
    planned: { className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300", label: "Planned" },
    not_started: { className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300", label: "Not Started" },
    active: { className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", label: "Active" },
    expired: { className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", label: "Expired" },
    overdue: { className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", label: "Overdue" },
    upcoming: { className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300", label: "Upcoming" },
    compliant: { className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", label: "Compliant" },
  };
  const v = variants[status] || variants.not_started;
  return <Badge className={v.className} data-testid={`status-badge-${status}`}>{v.label}</Badge>;
}

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2" data-testid={`score-ring-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/20" />
          <circle cx="40" cy="40" r="36" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-1000" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">{score}%</span>
      </div>
      <span className="text-xs text-muted-foreground font-medium text-center">{label}</span>
    </div>
  );
}

function PriorityIndicator({ level }: { level: "critical" | "high" | "medium" | "low" }) {
  const colors = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
  };
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[level]}`} />;
}

export default function HealthcareGovernance() {
  const [activeTab, setActiveTab] = useState("officer-dashboard");

  const { data: dashboardData, isLoading } = useQuery<{
    breachRules: BreachNotificationRule[];
    hipaaControls: HipaaControl[];
    crossMappings: CrossMapping[];
    scores: { privacy: number; security: number; administrative: number; overall: number };
    ephiSystems: { name: string; type: string; dataCategories: string[]; encryptionStatus: string; accessControlLevel: string }[];
    baaVendors: { name: string; status: string; lastReviewDate: string; riskLevel: string; services: string }[];
  }>({
    queryKey: ["/api/healthcare-governance/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const scores = dashboardData?.scores || { privacy: 0, security: 0, administrative: 0, overall: 0 };
  const breachRules = dashboardData?.breachRules || [];
  const hipaaControls = dashboardData?.hipaaControls || [];
  const crossMappings = dashboardData?.crossMappings || [];
  const ephiSystems = dashboardData?.ephiSystems || [];
  const baaVendors = dashboardData?.baaVendors || [];

  const implementedControls = hipaaControls.filter(c => c.status === "implemented").length;
  const totalControls = hipaaControls.length;
  const controlsByDomain = hipaaControls.reduce((acc, c) => {
    acc[c.domain] = (acc[c.domain] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const expiredBaas = baaVendors.filter(v => v.status === "expired").length;
  const criticalVendors = baaVendors.filter(v => v.riskLevel === "critical" || v.riskLevel === "high").length;

  const obligationItems = [
    { id: "risk-assessment", title: "Annual Risk Analysis (SRA)", dueDate: "2026-06-30", status: "upcoming" as const, cfr: "164.308(a)(1)(ii)(A)", priority: "critical" as const, description: "Comprehensive security risk assessment of all ePHI systems" },
    { id: "training-refresh", title: "Workforce HIPAA Training Refresh", dueDate: "2026-04-15", status: "upcoming" as const, cfr: "164.308(a)(5)", priority: "high" as const, description: "Annual security awareness and HIPAA training for all workforce members" },
    { id: "contingency-test", title: "Contingency Plan Testing", dueDate: "2026-05-01", status: "upcoming" as const, cfr: "164.308(a)(7)(ii)(D)", priority: "high" as const, description: "Test and revise disaster recovery and emergency mode operation plans" },
    { id: "access-review", title: "ePHI Access Rights Review", dueDate: "2026-03-31", status: "upcoming" as const, cfr: "164.308(a)(4)", priority: "critical" as const, description: "Review workforce ePHI access rights to ensure minimum necessary compliance" },
    { id: "baa-review", title: "Business Associate Agreement Audit", dueDate: "2026-04-30", status: expiredBaas > 0 ? "overdue" as const : "upcoming" as const, cfr: "164.308(b)(1)", priority: expiredBaas > 0 ? "critical" as const : "medium" as const, description: `Review and renew BAAs for all business associates${expiredBaas > 0 ? ` (${expiredBaas} expired)` : ""}` },
    { id: "breach-log", title: "Annual Breach Log Submission to HHS", dueDate: "2026-03-01", status: "compliant" as const, cfr: "164.408", priority: "medium" as const, description: "Submit annual log of breaches affecting fewer than 500 individuals" },
    { id: "policy-review", title: "Privacy & Security Policy Review", dueDate: "2026-07-15", status: "upcoming" as const, cfr: "164.316(b)(2)(iii)", priority: "medium" as const, description: "Periodic review and update of all HIPAA policies and procedures" },
    { id: "phi-inventory", title: "ePHI Inventory Reconciliation", dueDate: "2026-05-15", status: "upcoming" as const, cfr: "164.310(d)(2)(iii)", priority: "high" as const, description: "Reconcile hardware and electronic media containing ePHI with asset inventory" },
  ];

  const workforceMetrics = {
    totalWorkforce: 247,
    trainedThisYear: 231,
    trainingComplianceRate: 94,
    sanctionEvents: 2,
    accessTerminations: 8,
    clearancesPending: 3,
    incidentReports: 5,
    lastTrainingDate: "2026-02-15",
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto" data-testid="healthcare-governance-page">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
              <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Healthcare Compliance Officer View</h1>
              <p className="text-muted-foreground text-sm">
                Your HIPAA compliance command center — obligations, safeguards, workforce, and breach readiness
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/enterprise-controls?framework=HIPAA">
            <Button variant="outline" size="sm" data-testid="button-view-controls">
              <ShieldCheck className="h-4 w-4 mr-1.5" />
              Controls Library
            </Button>
          </Link>
          <Link href="/incident-hub?tab=breach-sla">
            <Button variant="outline" size="sm" data-testid="button-view-incidents">
              <Bell className="h-4 w-4 mr-1.5" />
              Breach Monitor
            </Button>
          </Link>
          <Link href="/evidence-anchoring">
            <Button variant="outline" size="sm" data-testid="button-evidence-anchoring">
              <Blocks className="h-4 w-4 mr-1.5" />
              Evidence Proof
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-overall-score">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">HIPAA Compliance Score</p>
                <p className="text-3xl font-bold" data-testid="text-overall-score">{scores.overall}%</p>
                <p className="text-xs text-muted-foreground mt-1">{implementedControls}/{totalControls} safeguards active</p>
              </div>
              <ScoreRing score={scores.overall} label="" color={scores.overall >= 80 ? "#22c55e" : scores.overall >= 60 ? "#eab308" : "#ef4444"} />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-workforce-training">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                <GraduationCap className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Workforce Training</p>
                <p className="text-2xl font-bold" data-testid="text-training-rate">{workforceMetrics.trainingComplianceRate}%</p>
                <p className="text-xs text-muted-foreground">{workforceMetrics.trainedThisYear}/{workforceMetrics.totalWorkforce} trained</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-baa-status">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${expiredBaas > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-purple-50 dark:bg-purple-900/20"}`}>
                <Building2 className={`h-5 w-5 ${expiredBaas > 0 ? "text-red-500" : "text-purple-500"}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Business Associates</p>
                <p className="text-2xl font-bold" data-testid="text-baa-count">{baaVendors.length}</p>
                {expiredBaas > 0 ? (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">{expiredBaas} BAA(s) expired</p>
                ) : (
                  <p className="text-xs text-green-600 dark:text-green-400">All BAAs current</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-breach-readiness">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <Clock className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Breach Readiness</p>
                <p className="text-2xl font-bold" data-testid="text-breach-rules-count">{breachRules.length}</p>
                <p className="text-xs text-muted-foreground">Notification rules active</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-healthcare" className="flex-wrap h-auto">
          <TabsTrigger value="officer-dashboard" data-testid="tab-officer-dashboard">
            <ClipboardCheck className="h-3.5 w-3.5 mr-1.5" />
            My Obligations
          </TabsTrigger>
          <TabsTrigger value="safeguards" data-testid="tab-safeguards">
            <Shield className="h-3.5 w-3.5 mr-1.5" />
            Safeguard Status
          </TabsTrigger>
          <TabsTrigger value="workforce" data-testid="tab-workforce">
            <Users className="h-3.5 w-3.5 mr-1.5" />
            Workforce
          </TabsTrigger>
          <TabsTrigger value="ephi" data-testid="tab-ephi">
            <Database className="h-3.5 w-3.5 mr-1.5" />
            ePHI Systems
          </TabsTrigger>
          <TabsTrigger value="baa" data-testid="tab-baa">
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            BAA Tracker
          </TabsTrigger>
          <TabsTrigger value="breach" data-testid="tab-breach">
            <AlertTriangle className="h-3.5 w-3.5 mr-1.5" />
            Breach Playbook
          </TabsTrigger>
          <TabsTrigger value="crossmap" data-testid="tab-crossmap">
            <Activity className="h-3.5 w-3.5 mr-1.5" />
            Cross-Framework
          </TabsTrigger>
        </TabsList>

        <TabsContent value="officer-dashboard" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2" data-testid="card-obligations">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  Upcoming Compliance Obligations
                </CardTitle>
                <CardDescription>
                  Your regulatory deadlines and required actions under 45 CFR Parts 160 and 164
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {obligationItems.sort((a, b) => a.status === "overdue" ? -1 : b.status === "overdue" ? 1 : new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((item) => (
                    <div key={item.id} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${item.status === "overdue" ? "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10" : "bg-card hover:bg-accent/50"}`} data-testid={`row-obligation-${item.id}`}>
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <PriorityIndicator level={item.priority} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium">{item.title}</span>
                            <Badge variant="outline" className="text-[10px] font-mono px-1.5">{item.cfr}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 ml-3 shrink-0">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">Due {item.dueDate}</span>
                        <StatusBadge status={item.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card data-testid="card-officer-actions">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link href="/incident-hub">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-report-incident">
                      <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                      Report Security Incident
                    </Button>
                  </Link>
                  <Link href="/vendor-management">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-manage-baas">
                      <Building2 className="h-4 w-4 mr-2 text-purple-500" />
                      Manage BAAs
                    </Button>
                  </Link>
                  <Link href="/training?topic=hipaa">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-workforce-training">
                      <GraduationCap className="h-4 w-4 mr-2 text-green-500" />
                      Workforce Training
                    </Button>
                  </Link>
                  <Link href="/access-reviews">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-access-reviews">
                      <Eye className="h-4 w-4 mr-2 text-blue-500" />
                      Access Reviews
                    </Button>
                  </Link>
                  <Link href="/readiness-paths">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-readiness">
                      <TrendingUp className="h-4 w-4 mr-2 text-emerald-500" />
                      HIPAA Readiness Path
                    </Button>
                  </Link>
                  <Link href="/evidence-anchoring">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-anchor-evidence">
                      <Blocks className="h-4 w-4 mr-2 text-orange-500" />
                      Anchor Evidence to Chain
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card data-testid="card-risk-snapshot">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Risk Snapshot</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">High-risk vendors</span>
                    <Badge variant={criticalVendors > 0 ? "destructive" : "secondary"}>{criticalVendors}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Expired BAAs</span>
                    <Badge variant={expiredBaas > 0 ? "destructive" : "secondary"}>{expiredBaas}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Unencrypted systems</span>
                    <Badge variant="secondary">{ephiSystems.filter(s => s.encryptionStatus !== "encrypted").length}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Workforce incidents (YTD)</span>
                    <Badge variant="secondary">{workforceMetrics.incidentReports}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Sanction events</span>
                    <Badge variant={workforceMetrics.sanctionEvents > 0 ? "destructive" : "secondary"}>{workforceMetrics.sanctionEvents}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="safeguards" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1" data-testid="card-safeguard-scores">
              <CardHeader>
                <CardTitle className="text-base">HIPAA Safeguard Scores</CardTitle>
                <CardDescription>Your coverage across the three required safeguard domains</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-around">
                  <ScoreRing score={scores.administrative} label="Administrative" color="#3b82f6" />
                  <ScoreRing score={scores.security} label="Technical" color="#8b5cf6" />
                  <ScoreRing score={scores.privacy} label="Physical" color="#06b6d4" />
                </div>
                <div className="mt-6 space-y-3">
                  {Object.entries(controlsByDomain).map(([domain, count]) => (
                    <div key={domain} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground capitalize">{domain.replace(/_/g, ' ')}</span>
                      <Badge variant="secondary">{count} controls</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2" data-testid="card-controls-status">
              <CardHeader>
                <CardTitle className="text-base">HIPAA Controls Implementation</CardTitle>
                <CardDescription>Safeguard controls from 45 CFR 164.308, 164.310, and 164.312</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {hipaaControls.slice(0, 20).map((control) => (
                    <div key={control.id} className="flex items-center justify-between p-2.5 rounded-lg border bg-card hover:bg-accent/50 transition-colors" data-testid={`row-control-${control.id}`}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-muted-foreground">{control.id}</span>
                          <span className="text-sm font-medium truncate">{control.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{control.description}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-3 shrink-0">
                        {control.mappedFrameworks.length > 0 && (
                          <div className="flex gap-1">
                            {control.mappedFrameworks.slice(0, 2).map(fw => (
                              <Badge key={fw} variant="outline" className="text-[10px] px-1.5">{fw}</Badge>
                            ))}
                          </div>
                        )}
                        <StatusBadge status={control.status} />
                      </div>
                    </div>
                  ))}
                </div>
                {hipaaControls.length > 20 && (
                  <Link href="/enterprise-controls?framework=HIPAA">
                    <Button variant="ghost" size="sm" className="w-full mt-3" data-testid="button-view-all-controls">
                      View all {hipaaControls.length} controls <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workforce" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card data-testid="card-workforce-compliance">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-green-500" />
                  Workforce Compliance Status
                </CardTitle>
                <CardDescription>Training, clearance, and sanction tracking per 164.308(a)(3) and 164.308(a)(5)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">HIPAA Training Compliance</span>
                      <span className="text-sm font-bold">{workforceMetrics.trainingComplianceRate}%</span>
                    </div>
                    <Progress value={workforceMetrics.trainingComplianceRate} className="h-3" />
                    <p className="text-xs text-muted-foreground mt-1">
                      {workforceMetrics.trainedThisYear} of {workforceMetrics.totalWorkforce} workforce members completed training. Last session: {workforceMetrics.lastTrainingDate}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg border text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-workforce-total">{workforceMetrics.totalWorkforce}</p>
                      <p className="text-xs text-muted-foreground">Total Workforce</p>
                    </div>
                    <div className="p-3 rounded-lg border text-center">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">{workforceMetrics.trainedThisYear}</p>
                      <p className="text-xs text-muted-foreground">Trained This Year</p>
                    </div>
                    <div className="p-3 rounded-lg border text-center">
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{workforceMetrics.clearancesPending}</p>
                      <p className="text-xs text-muted-foreground">Clearances Pending</p>
                    </div>
                    <div className="p-3 rounded-lg border text-center">
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">{workforceMetrics.sanctionEvents}</p>
                      <p className="text-xs text-muted-foreground">Sanction Events</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-workforce-actions">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  Workforce Security Actions
                </CardTitle>
                <CardDescription>Recent access management and termination actions per 164.308(a)(3)(ii)(C)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">Access Terminations (YTD)</p>
                      <p className="text-xs text-muted-foreground">ePHI access revoked upon workforce separation</p>
                    </div>
                    <Badge variant="secondary" className="text-lg px-3">{workforceMetrics.accessTerminations}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">Incident Reports (YTD)</p>
                      <p className="text-xs text-muted-foreground">Security incidents reported by workforce</p>
                    </div>
                    <Badge variant="secondary" className="text-lg px-3">{workforceMetrics.incidentReports}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">Clearance Verifications Pending</p>
                      <p className="text-xs text-muted-foreground">New workforce members awaiting access authorization</p>
                    </div>
                    <Badge variant={workforceMetrics.clearancesPending > 0 ? "destructive" : "secondary"} className="text-lg px-3">{workforceMetrics.clearancesPending}</Badge>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link href="/access-control">
                    <Button variant="outline" size="sm" data-testid="button-access-control">
                      <Lock className="h-4 w-4 mr-1.5" />
                      Access Control
                    </Button>
                  </Link>
                  <Link href="/training">
                    <Button variant="outline" size="sm" data-testid="button-training-center">
                      <GraduationCap className="h-4 w-4 mr-1.5" />
                      Training Center
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ephi" className="space-y-4 mt-4">
          <Card data-testid="card-ephi-map">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-500" />
                ePHI Data Flow Map
              </CardTitle>
              <CardDescription>Systems that create, receive, maintain, or transmit electronic protected health information per 164.308(a)(1)(ii)(A)</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>System</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>PHI Categories</TableHead>
                    <TableHead>Encryption</TableHead>
                    <TableHead>Access Level</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ephiSystems.map((system, i) => (
                    <TableRow key={i} data-testid={`row-ephi-${i}`}>
                      <TableCell className="font-medium">{system.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{system.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {system.dataCategories.map(cat => (
                            <Badge key={cat} variant="secondary" className="text-[10px]">{cat}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        {system.encryptionStatus === "encrypted" ? (
                          <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                            <Lock className="h-3.5 w-3.5" /> Encrypted
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
                            <XCircle className="h-3.5 w-3.5" /> Unencrypted
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          system.accessControlLevel === "strict" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" :
                          system.accessControlLevel === "moderate" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" :
                          "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        }>{system.accessControlLevel}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {ephiSystems.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No ePHI systems tracked yet. Configure data inventory to identify ePHI data flows.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-end">
                <Link href="/data-inventory">
                  <Button variant="outline" size="sm" data-testid="button-data-inventory">
                    <Database className="h-4 w-4 mr-1.5" />
                    Full Data Inventory
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="baa" className="space-y-4 mt-4">
          <Card data-testid="card-baa-tracker">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-5 w-5 text-purple-500" />
                Business Associate Agreement Tracker
              </CardTitle>
              <CardDescription>BAA status for all vendors handling ePHI on your behalf per 45 CFR 164.314 and 164.308(b)(1)</CardDescription>
            </CardHeader>
            <CardContent>
              {expiredBaas > 0 && (
                <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {expiredBaas} business associate agreement(s) have expired. Expired BAAs create regulatory exposure under the HIPAA Omnibus Rule.
                  </p>
                </div>
              )}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor / Business Associate</TableHead>
                    <TableHead>Services</TableHead>
                    <TableHead>BAA Status</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Last Review</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {baaVendors.map((vendor, i) => (
                    <TableRow key={i} className={vendor.status === "expired" ? "bg-red-50/30 dark:bg-red-900/5" : ""} data-testid={`row-baa-${i}`}>
                      <TableCell className="font-medium">{vendor.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{vendor.services}</TableCell>
                      <TableCell><StatusBadge status={vendor.status} /></TableCell>
                      <TableCell>
                        <Badge className={
                          vendor.riskLevel === "critical" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" :
                          vendor.riskLevel === "high" ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300" :
                          vendor.riskLevel === "medium" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" :
                          "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        }>{vendor.riskLevel}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{vendor.lastReviewDate}</TableCell>
                    </TableRow>
                  ))}
                  {baaVendors.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No business associates tracked yet. Add vendors via Vendor Management.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-end">
                <Link href="/vendor-management">
                  <Button variant="outline" size="sm" data-testid="button-vendor-management">
                    <Building2 className="h-4 w-4 mr-1.5" />
                    Full Vendor Management
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breach" className="space-y-4 mt-4">
          <Card data-testid="card-breach-timeline">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-5 w-5 text-red-500" />
                Breach Notification Playbook
              </CardTitle>
              <CardDescription>
                Your jurisdictional notification requirements under HIPAA and applicable state laws. All timelines begin from date of breach discovery per 164.404(a)(2).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {breachRules.map((rule) => (
                  <div key={rule.id} className="border rounded-lg p-4 space-y-3" data-testid={`card-breach-rule-${rule.jurisdiction}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold text-sm">{rule.regulation}</span>
                        <Badge variant="outline" className="text-[10px]">{rule.jurisdiction}</Badge>
                      </div>
                      {rule.isActive ? (
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{rule.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="text-center p-2 rounded bg-muted/50">
                        <p className="text-lg font-bold text-red-600 dark:text-red-400">
                          {rule.authorityNotificationHours ? `${Math.round(rule.authorityNotificationHours / 24)}d` : "N/A"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Authority Notice</p>
                      </div>
                      <div className="text-center p-2 rounded bg-muted/50">
                        <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                          {rule.individualNotificationHours ? `${Math.round(rule.individualNotificationHours / 24)}d` : "N/A"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Individual Notice</p>
                      </div>
                      <div className="text-center p-2 rounded bg-muted/50">
                        <p className="text-lg font-bold">
                          {rule.mediaNotificationRequired ? (
                            <span className="text-red-600 dark:text-red-400">Required</span>
                          ) : (
                            <span className="text-muted-foreground">Not Required</span>
                          )}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Media Notice</p>
                      </div>
                      <div className="text-center p-2 rounded bg-muted/50">
                        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          {rule.thresholdRecords ? `${rule.thresholdRecords}+` : "Any"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Record Threshold</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Authority: {rule.authorityName}</span>
                      <span className="font-mono">{rule.regulatoryReference}</span>
                    </div>
                  </div>
                ))}
                {breachRules.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No breach notification rules configured yet.</p>
                    <p className="text-xs mt-1">Run seed data to populate HIPAA and state-specific notification requirements.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crossmap" className="space-y-4 mt-4">
          <Card data-testid="card-cross-framework">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-5 w-5 text-indigo-500" />
                Cross-Framework Coverage: HIPAA ↔ SOC 2 ↔ ISO 27001
              </CardTitle>
              <CardDescription>
                How your HIPAA safeguards map to SOC 2 Trust Services Criteria and ISO 27001 Annex A. Shared controls reduce duplicate compliance effort.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>HIPAA Safeguard</TableHead>
                    <TableHead>SOC 2 TSC</TableHead>
                    <TableHead>ISO 27001</TableHead>
                    <TableHead>Coverage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {crossMappings.map((mapping, i) => (
                    <TableRow key={i} data-testid={`row-crossmap-${i}`}>
                      <TableCell className="font-mono text-xs">{mapping.hipaaControl}</TableCell>
                      <TableCell className="font-mono text-xs">{mapping.soc2Control}</TableCell>
                      <TableCell className="font-mono text-xs">{mapping.iso27001Control}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={mapping.coverage} className="h-2 w-20" />
                          <span className="text-xs text-muted-foreground">{mapping.coverage}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {crossMappings.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Cross-framework mappings will be populated from the HIPAA controls library.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  A single implemented safeguard can satisfy requirements across HIPAA, SOC 2, and ISO 27001 simultaneously. This cross-mapping helps you demonstrate compliance to multiple auditors efficiently.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
