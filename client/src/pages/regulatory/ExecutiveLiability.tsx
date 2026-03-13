import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  FileSignature,
  GraduationCap,
  AlertCircle,
  Users,
  BarChart3,
  FileText,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  ClipboardCheck,
  Scale,
  Ban,
  Award,
  Target,
  History,
  Building2,
  UserCheck,
  Pen,
} from "lucide-react";
import { format, addDays, differenceInDays, isPast, isFuture } from "date-fns";

interface Executive {
  id: string;
  name: string;
  role: "CEO" | "CFO" | "CCO" | "CTO";
  email: string;
  lastAttestationDate: string | null;
  nextAttestationDue: string;
  trainingModulesCompleted: number;
  trainingModulesTotal: number;
  liabilityScore: number;
  status: "compliant" | "at_risk" | "non_compliant";
  avatarInitials: string;
}

interface TrainingModule {
  id: string;
  name: string;
  regulation: string;
  dueDate: string;
  requiredFor: string[];
  status: "completed" | "in_progress" | "not_started" | "overdue";
  completedBy: string[];
}

interface Violation {
  id: string;
  date: string;
  regulation: string;
  description: string;
  executive: string;
  severity: "high" | "medium" | "low";
  status: "remediated" | "in_progress" | "open";
  remediationDeadline: string;
}

interface CertificationEvent {
  id: string;
  title: string;
  date: string;
  type: "attestation" | "training" | "board_report" | "audit";
  executive?: string;
  status: "upcoming" | "overdue" | "completed";
}

interface BoardReport {
  id: string;
  title: string;
  dueDate: string;
  frequency: "monthly" | "quarterly" | "annual";
  status: "pending" | "submitted" | "overdue";
  lastSubmitted?: string;
}

const seedExecutives: Executive[] = [
  {
    id: "exec-1",
    name: "Sarah Chen",
    role: "CEO",
    email: "s.chen@company.com",
    lastAttestationDate: "2025-11-15",
    nextAttestationDue: "2026-02-15",
    trainingModulesCompleted: 8,
    trainingModulesTotal: 8,
    liabilityScore: 92,
    status: "compliant",
    avatarInitials: "SC",
  },
  {
    id: "exec-2",
    name: "Marcus Williams",
    role: "CFO",
    email: "m.williams@company.com",
    lastAttestationDate: "2025-10-20",
    nextAttestationDue: "2026-01-20",
    trainingModulesCompleted: 6,
    trainingModulesTotal: 8,
    liabilityScore: 78,
    status: "at_risk",
    avatarInitials: "MW",
  },
  {
    id: "exec-3",
    name: "Elena Rodriguez",
    role: "CCO",
    email: "e.rodriguez@company.com",
    lastAttestationDate: "2025-12-01",
    nextAttestationDue: "2026-03-01",
    trainingModulesCompleted: 8,
    trainingModulesTotal: 8,
    liabilityScore: 95,
    status: "compliant",
    avatarInitials: "ER",
  },
  {
    id: "exec-4",
    name: "David Park",
    role: "CTO",
    email: "d.park@company.com",
    lastAttestationDate: "2025-08-10",
    nextAttestationDue: "2025-11-10",
    trainingModulesCompleted: 4,
    trainingModulesTotal: 8,
    liabilityScore: 52,
    status: "non_compliant",
    avatarInitials: "DP",
  },
];

const seedTrainingModules: TrainingModule[] = [
  {
    id: "train-1",
    name: "MiCA Executive Responsibilities",
    regulation: "MiCA",
    dueDate: "2026-01-31",
    requiredFor: ["CEO", "CFO", "CCO", "CTO"],
    status: "in_progress",
    completedBy: ["exec-1", "exec-3"],
  },
  {
    id: "train-2",
    name: "DORA ICT Risk Management",
    regulation: "DORA",
    dueDate: "2026-02-28",
    requiredFor: ["CEO", "CTO", "CCO"],
    status: "in_progress",
    completedBy: ["exec-1"],
  },
  {
    id: "train-3",
    name: "AML/KYC Compliance for Leadership",
    regulation: "AML",
    dueDate: "2026-01-15",
    requiredFor: ["CEO", "CFO", "CCO"],
    status: "completed",
    completedBy: ["exec-1", "exec-2", "exec-3"],
  },
  {
    id: "train-4",
    name: "Personal Liability Under MiCA",
    regulation: "MiCA",
    dueDate: "2025-12-31",
    requiredFor: ["CEO", "CCO"],
    status: "overdue",
    completedBy: ["exec-3"],
  },
  {
    id: "train-5",
    name: "Stablecoin Reserve Requirements",
    regulation: "MiCA",
    dueDate: "2026-03-15",
    requiredFor: ["CFO", "CCO"],
    status: "not_started",
    completedBy: [],
  },
  {
    id: "train-6",
    name: "Incident Reporting Obligations",
    regulation: "DORA",
    dueDate: "2026-02-15",
    requiredFor: ["CEO", "CTO", "CCO"],
    status: "in_progress",
    completedBy: ["exec-1", "exec-3"],
  },
];

const seedViolations: Violation[] = [
  {
    id: "viol-1",
    date: "2025-09-15",
    regulation: "MiCA",
    description: "Delayed submission of quarterly reserve attestation",
    executive: "Marcus Williams",
    severity: "medium",
    status: "remediated",
    remediationDeadline: "2025-10-15",
  },
  {
    id: "viol-2",
    date: "2025-11-20",
    regulation: "DORA",
    description: "Incomplete ICT risk assessment documentation",
    executive: "David Park",
    severity: "high",
    status: "in_progress",
    remediationDeadline: "2026-01-20",
  },
  {
    id: "viol-3",
    date: "2025-12-01",
    regulation: "AML",
    description: "Training certification expired for 15 days",
    executive: "David Park",
    severity: "low",
    status: "open",
    remediationDeadline: "2026-01-15",
  },
];

const seedCertificationEvents: CertificationEvent[] = [
  {
    id: "event-1",
    title: "Q1 2026 Executive Attestation",
    date: "2026-01-15",
    type: "attestation",
    status: "upcoming",
  },
  {
    id: "event-2",
    title: "CFO Quarterly Attestation",
    date: "2026-01-20",
    type: "attestation",
    executive: "Marcus Williams",
    status: "upcoming",
  },
  {
    id: "event-3",
    title: "Board Compliance Report",
    date: "2026-01-31",
    type: "board_report",
    status: "upcoming",
  },
  {
    id: "event-4",
    title: "MiCA Training Deadline",
    date: "2025-12-31",
    type: "training",
    status: "overdue",
  },
  {
    id: "event-5",
    title: "Annual Compliance Audit",
    date: "2026-03-15",
    type: "audit",
    status: "upcoming",
  },
  {
    id: "event-6",
    title: "CEO Attestation Due",
    date: "2026-02-15",
    type: "attestation",
    executive: "Sarah Chen",
    status: "upcoming",
  },
];

const seedBoardReports: BoardReport[] = [
  {
    id: "report-1",
    title: "Executive Liability Status Report",
    dueDate: "2026-01-31",
    frequency: "monthly",
    status: "pending",
    lastSubmitted: "2025-12-31",
  },
  {
    id: "report-2",
    title: "Regulatory Compliance Summary",
    dueDate: "2026-03-31",
    frequency: "quarterly",
    status: "pending",
    lastSubmitted: "2025-12-31",
  },
  {
    id: "report-3",
    title: "Annual MiCA Fitness Assessment",
    dueDate: "2026-06-30",
    frequency: "annual",
    status: "pending",
  },
  {
    id: "report-4",
    title: "DORA Compliance Board Briefing",
    dueDate: "2025-12-15",
    frequency: "quarterly",
    status: "overdue",
    lastSubmitted: "2025-09-15",
  },
];

const liabilityRiskByRegulation = [
  { regulation: "MiCA", score: 78, trend: "up", riskLevel: "medium" },
  { regulation: "DORA", score: 65, trend: "down", riskLevel: "high" },
  { regulation: "AML", score: 88, trend: "stable", riskLevel: "low" },
];

function getStatusBadge(status: Executive["status"]) {
  switch (status) {
    case "compliant":
      return (
        <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Compliant
        </Badge>
      );
    case "at_risk":
      return (
        <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-0">
          <AlertTriangle className="h-3 w-3 mr-1" />
          At Risk
        </Badge>
      );
    case "non_compliant":
      return (
        <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">
          <AlertCircle className="h-3 w-3 mr-1" />
          Non-Compliant
        </Badge>
      );
  }
}

function getTrainingStatusBadge(status: TrainingModule["status"]) {
  switch (status) {
    case "completed":
      return <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Completed</Badge>;
    case "in_progress":
      return <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0">In Progress</Badge>;
    case "not_started":
      return <Badge variant="secondary">Not Started</Badge>;
    case "overdue":
      return <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">Overdue</Badge>;
  }
}

function getViolationSeverityBadge(severity: Violation["severity"]) {
  switch (severity) {
    case "high":
      return <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">High</Badge>;
    case "medium":
      return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-0">Medium</Badge>;
    case "low":
      return <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0">Low</Badge>;
  }
}

function getLiabilityScoreColor(score: number) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

export default function ExecutiveLiability() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("roster");
  const [attestationDialogOpen, setAttestationDialogOpen] = useState(false);
  const [selectedExecutive, setSelectedExecutive] = useState<Executive | null>(null);
  const [signatureText, setSignatureText] = useState("");
  const [attestationAcknowledged, setAttestationAcknowledged] = useState(false);

  const stats = {
    totalExecutives: seedExecutives.length,
    compliant: seedExecutives.filter(e => e.status === "compliant").length,
    atRisk: seedExecutives.filter(e => e.status === "at_risk").length,
    nonCompliant: seedExecutives.filter(e => e.status === "non_compliant").length,
    avgLiabilityScore: Math.round(seedExecutives.reduce((sum, e) => sum + e.liabilityScore, 0) / seedExecutives.length),
    openViolations: seedViolations.filter(v => v.status !== "remediated").length,
    upcomingEvents: seedCertificationEvents.filter(e => e.status === "upcoming").length,
  };

  const handleOpenAttestation = (executive: Executive) => {
    setSelectedExecutive(executive);
    setSignatureText("");
    setAttestationAcknowledged(false);
    setAttestationDialogOpen(true);
  };

  const handleSubmitAttestation = () => {
    if (!signatureText || !attestationAcknowledged) {
      toast({
        title: "Incomplete Attestation",
        description: "Please complete all required fields and acknowledge the statement.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Attestation Submitted",
      description: `Compliance attestation for ${selectedExecutive?.name} has been recorded.`,
    });
    setAttestationDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Executive Liability & Accountability
          </h1>
          <p className="text-muted-foreground mt-1">
            Track personal compliance obligations and liability exposure under MiCA, DORA, and AML regulations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-export-report" onClick={() => {
            const reportData = {
              title: "Executive Liability & Accountability Report",
              generatedAt: new Date().toISOString(),
              executives: seedExecutives.map(e => ({
                name: e.name, role: e.role, status: e.status,
                liabilityScore: e.liabilityScore,
                trainingProgress: `${e.trainingModulesCompleted}/${e.trainingModulesTotal}`,
              })),
              openViolations: stats.openViolations,
              avgLiabilityScore: stats.avgLiabilityScore,
            };
            const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `executive-liability-report-${new Date().toISOString().split("T")[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast({ title: "Report Exported", description: "Executive liability report downloaded." });
          }}>
            <FileText className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button data-testid="button-new-attestation" onClick={() => {
            setSelectedExecutive(seedExecutives[0]);
            setSignatureText("");
            setAttestationAcknowledged(false);
            setAttestationDialogOpen(true);
          }}>
            <FileSignature className="h-4 w-4 mr-2" />
            New Attestation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-compliant">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Compliant Executives</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-compliant-count">
              {stats.compliant}/{stats.totalExecutives}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((stats.compliant / stats.totalExecutives) * 100)}% compliance rate
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-liability">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Avg Liability Score</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getLiabilityScoreColor(stats.avgLiabilityScore)}`} data-testid="text-avg-score">
              {stats.avgLiabilityScore}
            </div>
            <p className="text-xs text-muted-foreground">Target: 80+</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-violations">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Open Violations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-violations-count">
              {stats.openViolations}
            </div>
            <p className="text-xs text-muted-foreground">Requires remediation</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-events">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>
            <Calendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-events-count">
              {stats.upcomingEvents}
            </div>
            <p className="text-xs text-muted-foreground">Next 90 days</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="roster" data-testid="tab-roster">
            <Users className="h-4 w-4 mr-2" />
            Executive Roster
          </TabsTrigger>
          <TabsTrigger value="training" data-testid="tab-training">
            <GraduationCap className="h-4 w-4 mr-2" />
            Training Modules
          </TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">
            <BarChart3 className="h-4 w-4 mr-2" />
            Liability Risk
          </TabsTrigger>
          <TabsTrigger value="violations" data-testid="tab-violations">
            <AlertCircle className="h-4 w-4 mr-2" />
            Violations
          </TabsTrigger>
          <TabsTrigger value="calendar" data-testid="tab-calendar">
            <Calendar className="h-4 w-4 mr-2" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="board" data-testid="tab-board">
            <Building2 className="h-4 w-4 mr-2" />
            Board Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roster" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Executive Compliance Roster</CardTitle>
              <CardDescription>
                Personal accountability status for C-suite executives under MiCA Article 68
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Executive</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last Attestation</TableHead>
                    <TableHead>Next Due</TableHead>
                    <TableHead>Training</TableHead>
                    <TableHead>Liability Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {seedExecutives.map((exec) => (
                    <TableRow key={exec.id} data-testid={`row-executive-${exec.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">{exec.avatarInitials}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{exec.name}</div>
                            <div className="text-xs text-muted-foreground">{exec.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{exec.role}</Badge>
                      </TableCell>
                      <TableCell>
                        {exec.lastAttestationDate ? format(new Date(exec.lastAttestationDate), "MMM d, yyyy") : "Never"}
                      </TableCell>
                      <TableCell>
                        <div className={isPast(new Date(exec.nextAttestationDue)) ? "text-red-600 dark:text-red-400" : ""}>
                          {format(new Date(exec.nextAttestationDue), "MMM d, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(exec.trainingModulesCompleted / exec.trainingModulesTotal) * 100} 
                            className="w-16 h-2" 
                          />
                          <span className="text-sm text-muted-foreground">
                            {exec.trainingModulesCompleted}/{exec.trainingModulesTotal}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-semibold ${getLiabilityScoreColor(exec.liabilityScore)}`}>
                          {exec.liabilityScore}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(exec.status)}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleOpenAttestation(exec)}
                          data-testid={`button-attest-${exec.id}`}
                        >
                          <FileSignature className="h-3 w-3 mr-1" />
                          Attest
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Ban className="h-4 w-4 text-red-500" />
                  MiCA Personal Liability Warning
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Under MiCA Article 68, executives (CEOs, CCOs) of crypto-asset service providers can face:
                </p>
                <ul className="text-sm space-y-2">
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                    <span>Personal fines up to EUR 5 million for compliance failures</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Ban className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                    <span>Industry ban preventing future executive roles in crypto</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Scale className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                    <span>Personal liability for investor losses in certain cases</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-500" />
                  Compliance Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Quarterly attestations completed</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">3/4</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Annual fitness assessments</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Complete</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Good repute declarations</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">4/4</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Training certifications current</span>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-0">2/4</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Required Training Modules</CardTitle>
              <CardDescription>
                Mandatory compliance training for executive personal accountability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    <TableHead>Regulation</TableHead>
                    <TableHead>Required For</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {seedTrainingModules.map((module) => {
                    const requiredCount = module.requiredFor.length;
                    const completedCount = module.completedBy.length;
                    return (
                      <TableRow key={module.id} data-testid={`row-training-${module.id}`}>
                        <TableCell className="font-medium">{module.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{module.regulation}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {module.requiredFor.map((role) => (
                              <Badge key={role} variant="secondary" className="text-xs">{role}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className={isPast(new Date(module.dueDate)) ? "text-red-600 dark:text-red-400" : ""}>
                          {format(new Date(module.dueDate), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={(completedCount / requiredCount) * 100} className="w-16 h-2" />
                            <span className="text-sm text-muted-foreground">{completedCount}/{requiredCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getTrainingStatusBadge(module.status)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {liabilityRiskByRegulation.map((reg) => (
              <Card key={reg.regulation} data-testid={`card-risk-${reg.regulation.toLowerCase()}`}>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">{reg.regulation} Liability Risk</CardTitle>
                  {reg.trend === "up" && <TrendingUp className="h-4 w-4 text-green-500" />}
                  {reg.trend === "down" && <TrendingDown className="h-4 w-4 text-red-500" />}
                  {reg.trend === "stable" && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                </CardHeader>
                <CardContent>
                  <div className={`text-3xl font-bold ${getLiabilityScoreColor(reg.score)}`}>
                    {reg.score}
                  </div>
                  <Progress 
                    value={reg.score} 
                    className="mt-2 h-2"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Risk Level: <span className="capitalize">{reg.riskLevel}</span>
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Liability Risk Factors</CardTitle>
              <CardDescription>Key factors impacting executive personal liability exposure</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <ClipboardCheck className="h-5 w-5 text-green-500" />
                    <div>
                      <div className="font-medium">Attestation Compliance</div>
                      <div className="text-sm text-muted-foreground">Quarterly executive attestations on file</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Low Risk</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <GraduationCap className="h-5 w-5 text-yellow-500" />
                    <div>
                      <div className="font-medium">Training Completion</div>
                      <div className="text-sm text-muted-foreground">2 executives have overdue training modules</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-0">Medium Risk</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <History className="h-5 w-5 text-red-500" />
                    <div>
                      <div className="font-medium">Violation History</div>
                      <div className="text-sm text-muted-foreground">2 open violations requiring remediation</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">High Risk</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-green-500" />
                    <div>
                      <div className="font-medium">Fitness & Propriety</div>
                      <div className="text-sm text-muted-foreground">All executives pass good repute requirements</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Low Risk</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="violations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Violation History & Remediation</CardTitle>
              <CardDescription>
                Track compliance violations and remediation progress to reduce liability exposure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Regulation</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Executive</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Remediation Due</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {seedViolations.map((violation) => (
                    <TableRow key={violation.id} data-testid={`row-violation-${violation.id}`}>
                      <TableCell>{format(new Date(violation.date), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{violation.regulation}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{violation.description}</TableCell>
                      <TableCell>{violation.executive}</TableCell>
                      <TableCell>{getViolationSeverityBadge(violation.severity)}</TableCell>
                      <TableCell className={isPast(new Date(violation.remediationDeadline)) && violation.status !== "remediated" ? "text-red-600 dark:text-red-400" : ""}>
                        {format(new Date(violation.remediationDeadline), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        {violation.status === "remediated" && (
                          <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Remediated</Badge>
                        )}
                        {violation.status === "in_progress" && (
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0">In Progress</Badge>
                        )}
                        {violation.status === "open" && (
                          <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">Open</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Executive Certification Calendar</CardTitle>
              <CardDescription>
                Upcoming attestations, training deadlines, and compliance events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {seedCertificationEvents.map((event) => (
                  <div 
                    key={event.id} 
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      event.status === "overdue" ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30" : "bg-muted/30"
                    }`}
                    data-testid={`event-${event.id}`}
                  >
                    <div className="flex items-center gap-3">
                      {event.type === "attestation" && <FileSignature className="h-5 w-5 text-blue-500" />}
                      {event.type === "training" && <GraduationCap className="h-5 w-5 text-purple-500" />}
                      {event.type === "board_report" && <FileText className="h-5 w-5 text-green-500" />}
                      {event.type === "audit" && <ClipboardCheck className="h-5 w-5 text-orange-500" />}
                      <div>
                        <div className="font-medium">{event.title}</div>
                        {event.executive && (
                          <div className="text-sm text-muted-foreground">{event.executive}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`text-sm ${event.status === "overdue" ? "text-red-600 dark:text-red-400 font-medium" : "text-muted-foreground"}`}>
                        {format(new Date(event.date), "MMM d, yyyy")}
                      </div>
                      {event.status === "overdue" && (
                        <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">Overdue</Badge>
                      )}
                      {event.status === "upcoming" && (
                        <Badge variant="secondary">Upcoming</Badge>
                      )}
                      {event.status === "completed" && (
                        <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Completed</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="board" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Board-Level Reporting Requirements</CardTitle>
              <CardDescription>
                Mandatory executive liability reports for board oversight and regulatory compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Last Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {seedBoardReports.map((report) => (
                    <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
                      <TableCell className="font-medium">{report.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{report.frequency}</Badge>
                      </TableCell>
                      <TableCell className={report.status === "overdue" ? "text-red-600 dark:text-red-400" : ""}>
                        {format(new Date(report.dueDate), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        {report.lastSubmitted ? format(new Date(report.lastSubmitted), "MMM d, yyyy") : "Never"}
                      </TableCell>
                      <TableCell>
                        {report.status === "pending" && (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                        {report.status === "submitted" && (
                          <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-0">Submitted</Badge>
                        )}
                        {report.status === "overdue" && (
                          <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-0">Overdue</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" data-testid={`button-generate-${report.id}`} onClick={() => {
                          const reportContent = {
                            title: report.title,
                            frequency: report.frequency,
                            dueDate: report.dueDate,
                            generatedAt: new Date().toISOString(),
                            status: "generated",
                            executiveSummary: seedExecutives.map(e => ({
                              name: e.name, role: e.role, status: e.status, liabilityScore: e.liabilityScore,
                            })),
                          };
                          const blob = new Blob([JSON.stringify(reportContent, null, 2)], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `${report.title.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          toast({ title: "Report Generated", description: `${report.title} has been generated and downloaded.` });
                        }}>
                          Generate
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={attestationDialogOpen} onOpenChange={setAttestationDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              Personal Compliance Attestation
            </DialogTitle>
            <DialogDescription>
              Submit your quarterly compliance attestation as required under MiCA Article 68
            </DialogDescription>
          </DialogHeader>
          
          {selectedExecutive && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{selectedExecutive.avatarInitials}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{selectedExecutive.name}</div>
                  <div className="text-sm text-muted-foreground">{selectedExecutive.role} - {selectedExecutive.email}</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-medium mb-2">Attestation Statement</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    I, the undersigned, hereby attest that to the best of my knowledge and belief:
                  </p>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                    <li>All crypto-asset services are being provided in compliance with applicable regulations</li>
                    <li>Required capital and reserve requirements are being maintained</li>
                    <li>Customer assets are properly segregated and protected</li>
                    <li>All required disclosures have been made to regulators and customers</li>
                    <li>Internal controls and risk management systems are functioning effectively</li>
                  </ul>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox 
                    id="acknowledge" 
                    checked={attestationAcknowledged}
                    onCheckedChange={(checked) => setAttestationAcknowledged(checked as boolean)}
                    data-testid="checkbox-acknowledge"
                  />
                  <label htmlFor="acknowledge" className="text-sm leading-relaxed">
                    I acknowledge that false attestation may result in personal liability, including fines up to EUR 5 million and potential industry ban under MiCA regulations.
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Digital Signature</label>
                  <div className="relative">
                    <Pen className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Type your full legal name to sign"
                      value={signatureText}
                      onChange={(e) => setSignatureText(e.target.value)}
                      className="pl-10 font-serif italic"
                      data-testid="input-signature"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    By typing your name, you are providing a legally binding electronic signature.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setAttestationDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitAttestation}
              disabled={!signatureText || !attestationAcknowledged}
              data-testid="button-submit-attestation"
            >
              <FileSignature className="h-4 w-4 mr-2" />
              Submit Attestation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
