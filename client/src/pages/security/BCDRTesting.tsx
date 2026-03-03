// Business Continuity & Disaster Recovery (BCDR) Testing
// Track DR tests, RTO/RPO compliance, and backup verifications

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  Database,
  Activity,
  FileCheck,
  PlayCircle,
  Server,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BcdrPlan {
  id: string;
  planName: string;
  planType: string;
  scope: string;
  rto: number | null;
  rpo: number | null;
  lastTestDate: string | null;
  nextTestDate: string | null;
  testFrequency: number | null;
  status: string | null;
}

interface BcdrTest {
  id: string;
  planId: string;
  testDate: string;
  testType: "tabletop" | "walkthrough" | "simulation" | "full_interruption";
  testResult: "passed" | "passed_with_findings" | "failed";
  objectives: string | null;
  findings: string | null;
  lessonsLearned: string | null;
  rtoActual: number | null;
  rpoActual: number | null;
}

interface BackupVerification {
  id: string;
  backupSystem: string;
  verificationDate: string;
  backupDate: string;
  restoreTestPerformed: boolean;
  restoreTestResult: string | null;
  dataIntegrityVerified: boolean | null;
  rtoMet: boolean | null;
  rpoMet: boolean | null;
}

interface BcdrDashboardData {
  trend: {
    passRate3m: number | null;
    passRate3to6m: number | null;
    passRate6to12m: number | null;
    avgRtoAchieved: number | null;
    avgRpoAchieved: number | null;
  };
  gaps: string[];
  tests: {
    total: number;
    rtoCompliance: number | null;
    rpoCompliance: number | null;
  };
}

const testTypeLabels = {
  tabletop: "Tabletop Exercise",
  walkthrough: "Walk-through",
  simulation: "Simulation",
  full_interruption: "Full Interruption",
};

const testResultColors = {
  passed: "bg-green-100 text-green-800",
  passed_with_findings: "bg-yellow-100 text-yellow-800",
  failed: "bg-red-100 text-red-800",
};

export default function BCDRTesting() {
  const [isCreateTestDialogOpen, setIsCreateTestDialogOpen] = useState(false);
  const [isVerifyBackupDialogOpen, setIsVerifyBackupDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch BCDR Plans
  const { data: plans = [], isLoading: plansLoading } = useQuery<BcdrPlan[]>({
    queryKey: ["/api/bcdr/plans"],
  });

  // Fetch BCDR Tests
  const { data: tests = [], isLoading: testsLoading } = useQuery<BcdrTest[]>({
    queryKey: ["/api/bcdr/tests"],
  });

  // Fetch Backup Verifications
  const { data: backupVerifications = [], isLoading: backupsLoading } = useQuery<BackupVerification[]>({
    queryKey: ["/api/backups/verifications"],
  });

  // Fetch BCDR Dashboard (trend + gaps)
  const { data: dashboardRaw } = useQuery<any>({
    queryKey: ["/api/bcdr/dashboard"],
  });
  const bcdrDashboard: BcdrDashboardData | null = dashboardRaw?.data ?? dashboardRaw ?? null;

  // Create BCDR Test
  const createTestMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/bcdr/tests", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bcdr/tests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bcdr/plans"] });
      setIsCreateTestDialogOpen(false);
      toast({
        title: "DR Test Recorded",
        description: "BCDR test has been documented successfully",
      });
    },
  });

  // Create Backup Verification
  const createBackupVerificationMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/backups/verifications", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/backups/verifications"] });
      setIsVerifyBackupDialogOpen(false);
      toast({
        title: "Backup Verified",
        description: "Backup verification has been recorded",
      });
    },
  });

  // Calculate statistics
  const stats = {
    totalPlans: plans.length,
    testsDue: plans.filter(p => {
      if (!p.nextTestDate) return false;
      const due = new Date(p.nextTestDate);
      const now = new Date();
      const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 30 && daysUntil >= 0;
    }).length,
    testsCompleted: tests.length,
    testsPassed: tests.filter(t => t.testResult === "passed").length,
  };

  const recentTests = tests.slice(0, 10); // Most recent 10 tests
  const recentBackupVerifications = backupVerifications.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">BCDR Testing</h1>
          <p className="text-muted-foreground mt-1">
            Business Continuity & Disaster Recovery Testing and Backup Verification
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isVerifyBackupDialogOpen} onOpenChange={setIsVerifyBackupDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Database className="h-4 w-4 mr-2" />
                Verify Backup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Verify Backup</DialogTitle>
                <DialogDescription>
                  Record backup verification and restore test results
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  createBackupVerificationMutation.mutate({
                    backupSystem: formData.get("backupSystem"),
                    backupDate: formData.get("backupDate"),
                    restoreTestPerformed: formData.get("restoreTestPerformed") === "true",
                    restoreTestResult: formData.get("restoreTestResult"),
                    dataIntegrityVerified: formData.get("dataIntegrityVerified") === "true",
                    rtoMet: formData.get("rtoMet") === "true",
                    rpoMet: formData.get("rpoMet") === "true",
                    notes: formData.get("notes"),
                  });
                }}
              >
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="backupSystem">Backup System *</Label>
                    <Input
                      id="backupSystem"
                      name="backupSystem"
                      required
                      placeholder="e.g., Veeam, AWS Backup"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="backupDate">Backup Date *</Label>
                    <Input id="backupDate" name="backupDate" type="date" required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="restoreTestPerformed">Restore Test Performed?</Label>
                    <Select name="restoreTestPerformed" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="restoreTestResult">Restore Test Result</Label>
                    <Input
                      id="restoreTestResult"
                      name="restoreTestResult"
                      placeholder="Success / Partial / Failed"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dataIntegrityVerified">Data Integrity OK?</Label>
                      <Select name="dataIntegrityVerified">
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rtoMet">RTO Met?</Label>
                      <Select name="rtoMet">
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rpoMet">RPO Met?</Label>
                      <Select name="rpoMet">
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea id="notes" name="notes" placeholder="Additional details..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createBackupVerificationMutation.isPending}>
                    {createBackupVerificationMutation.isPending ? "Recording..." : "Record Verification"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateTestDialogOpen} onOpenChange={setIsCreateTestDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlayCircle className="h-4 w-4 mr-2" />
                Record DR Test
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Record DR Test</DialogTitle>
                <DialogDescription>
                  Document a disaster recovery test execution
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  createTestMutation.mutate({
                    planId: formData.get("planId"),
                    testType: formData.get("testType"),
                    testResult: formData.get("testResult"),
                    objectives: formData.get("objectives"),
                    findings: formData.get("findings"),
                    lessonsLearned: formData.get("lessonsLearned"),
                    rtoActual: formData.get("rtoActual") ? parseInt(formData.get("rtoActual") as string) : null,
                    rpoActual: formData.get("rpoActual") ? parseInt(formData.get("rpoActual") as string) : null,
                  });
                }}
              >
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="planId">BCDR Plan *</Label>
                    <Select name="planId" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            {plan.planName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="testType">Test Type *</Label>
                      <Select name="testType" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tabletop">Tabletop Exercise</SelectItem>
                          <SelectItem value="walkthrough">Walk-through</SelectItem>
                          <SelectItem value="simulation">Simulation</SelectItem>
                          <SelectItem value="full_interruption">Full Interruption</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="testResult">Test Result *</Label>
                      <Select name="testResult" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select result" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="passed">Passed</SelectItem>
                          <SelectItem value="passed_with_findings">Passed with Findings</SelectItem>
                          <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="objectives">Test Objectives</Label>
                    <Textarea
                      id="objectives"
                      name="objectives"
                      placeholder="What were the test objectives?"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rtoActual">Actual RTO (minutes)</Label>
                      <Input
                        id="rtoActual"
                        name="rtoActual"
                        type="number"
                        placeholder="Time to recover"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rpoActual">Actual RPO (minutes)</Label>
                      <Input
                        id="rpoActual"
                        name="rpoActual"
                        type="number"
                        placeholder="Data loss"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="findings">Findings</Label>
                    <Textarea
                      id="findings"
                      name="findings"
                      placeholder="What issues were discovered?"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lessonsLearned">Lessons Learned</Label>
                    <Textarea
                      id="lessonsLearned"
                      name="lessonsLearned"
                      placeholder="What did we learn from this test?"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createTestMutation.isPending}>
                    {createTestMutation.isPending ? "Recording..." : "Record Test"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">BCDR Plans</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPlans}</div>
            <p className="text-xs text-muted-foreground">
              Active DR plans
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tests Due</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.testsDue}</div>
            <p className="text-xs text-muted-foreground">
              Due within 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tests Completed</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.testsCompleted}</div>
            <p className="text-xs text-muted-foreground">
              Total DR tests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.testsCompleted > 0
                ? `${Math.round((stats.testsPassed / stats.testsCompleted) * 100)}%`
                : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">
              Tests passed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trend & Gaps Card */}
      {bcdrDashboard && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Pass Rate Trend */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                Pass Rate Trend
              </CardTitle>
              <CardDescription className="text-xs">Rolling 12-month windows</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "Last 3 months", rate: bcdrDashboard.trend.passRate3m },
                  { label: "3–6 months ago", rate: bcdrDashboard.trend.passRate3to6m },
                  { label: "6–12 months ago", rate: bcdrDashboard.trend.passRate6to12m },
                ].map(({ label, rate }) => {
                  const Icon = rate === null ? Minus : rate >= 80 ? TrendingUp : TrendingDown;
                  const color = rate === null ? "text-muted-foreground" : rate >= 80 ? "text-green-600" : "text-red-500";
                  return (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className={`flex items-center gap-1 text-sm font-semibold ${color}`}>
                        <Icon className="h-3.5 w-3.5" />
                        {rate !== null ? `${rate}%` : "No data"}
                      </span>
                    </div>
                  );
                })}
                {(bcdrDashboard.trend.avgRtoAchieved !== null || bcdrDashboard.trend.avgRpoAchieved !== null) && (
                  <div className="pt-2 border-t space-y-1.5">
                    {bcdrDashboard.trend.avgRtoAchieved !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Avg RTO achieved</span>
                        <span className="text-xs font-medium">{bcdrDashboard.trend.avgRtoAchieved} min</span>
                      </div>
                    )}
                    {bcdrDashboard.trend.avgRpoAchieved !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Avg RPO achieved</span>
                        <span className="text-xs font-medium">{bcdrDashboard.trend.avgRpoAchieved} min</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Gaps */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                Identified Gaps
              </CardTitle>
              <CardDescription className="text-xs">Issues requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              {bcdrDashboard.gaps.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  No gaps identified — programme is on track
                </div>
              ) : (
                <ul className="space-y-2">
                  {bcdrDashboard.gaps.map((gap, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-orange-500" />
                      <span className="text-muted-foreground">{gap}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="tests" className="w-full">
        <TabsList>
          <TabsTrigger value="tests">
            <PlayCircle className="h-4 w-4 mr-2" />
            DR Tests
          </TabsTrigger>
          <TabsTrigger value="backups">
            <Database className="h-4 w-4 mr-2" />
            Backup Verifications
          </TabsTrigger>
          <TabsTrigger value="plans">
            <FileCheck className="h-4 w-4 mr-2" />
            BCDR Plans
          </TabsTrigger>
        </TabsList>

        {/* DR Tests Tab */}
        <TabsContent value="tests">
          <Card>
            <CardHeader>
              <CardTitle>Disaster Recovery Tests</CardTitle>
              <CardDescription>
                Track DR test executions and results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {testsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading tests...</div>
              ) : recentTests.length === 0 ? (
                <div className="text-center py-12">
                  <PlayCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No DR Tests Recorded</h3>
                  <p className="text-muted-foreground mt-2">
                    Record your first disaster recovery test
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Test Date</TableHead>
                      <TableHead>Test Type</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>RTO Actual</TableHead>
                      <TableHead>RPO Actual</TableHead>
                      <TableHead>Findings</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTests.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell className="font-medium">
                          {new Date(test.testDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {testTypeLabels[test.testType]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={testResultColors[test.testResult]}>
                            {test.testResult.replace(/_/g, " ").toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {test.rtoActual ? `${test.rtoActual} min` : "—"}
                        </TableCell>
                        <TableCell>
                          {test.rpoActual ? `${test.rpoActual} min` : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs text-sm line-clamp-2">
                            {test.findings || "—"}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Verifications Tab */}
        <TabsContent value="backups">
          <Card>
            <CardHeader>
              <CardTitle>Backup Verifications</CardTitle>
              <CardDescription>
                Backup restore tests and verification records
              </CardDescription>
            </CardHeader>
            <CardContent>
              {backupsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading verifications...</div>
              ) : recentBackupVerifications.length === 0 ? (
                <div className="text-center py-12">
                  <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No Backup Verifications</h3>
                  <p className="text-muted-foreground mt-2">
                    Start verifying your backups
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Backup System</TableHead>
                      <TableHead>Backup Date</TableHead>
                      <TableHead>Verified Date</TableHead>
                      <TableHead>Restore Test</TableHead>
                      <TableHead>Data Integrity</TableHead>
                      <TableHead>RTO/RPO</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentBackupVerifications.map((verification) => (
                      <TableRow key={verification.id}>
                        <TableCell className="font-medium">
                          {verification.backupSystem}
                        </TableCell>
                        <TableCell>
                          {new Date(verification.backupDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {new Date(verification.verificationDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {verification.restoreTestPerformed ? (
                            <Badge variant="outline" className="bg-green-100 text-green-800">
                              {verification.restoreTestResult || "Tested"}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-gray-100 text-gray-800">
                              Not Tested
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {verification.dataIntegrityVerified !== null ? (
                            verification.dataIntegrityVerified ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            )
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {verification.rtoMet && (
                              <Badge variant="outline" className="text-xs">RTO ✓</Badge>
                            )}
                            {verification.rpoMet && (
                              <Badge variant="outline" className="text-xs">RPO ✓</Badge>
                            )}
                            {!verification.rtoMet && !verification.rpoMet && (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* BCDR Plans Tab */}
        <TabsContent value="plans">
          <Card>
            <CardHeader>
              <CardTitle>BCDR Plans</CardTitle>
              <CardDescription>
                Active business continuity and disaster recovery plans
              </CardDescription>
            </CardHeader>
            <CardContent>
              {plansLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading plans...</div>
              ) : plans.length === 0 ? (
                <div className="text-center py-12">
                  <Server className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No BCDR Plans</h3>
                  <p className="text-muted-foreground mt-2">
                    Contact your administrator to add BCDR plans
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Plan Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>RTO Target</TableHead>
                      <TableHead>RPO Target</TableHead>
                      <TableHead>Last Test</TableHead>
                      <TableHead>Next Test</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-medium">{plan.planName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{plan.planType}</Badge>
                        </TableCell>
                        <TableCell>
                          {plan.rto ? `${plan.rto} min` : "—"}
                        </TableCell>
                        <TableCell>
                          {plan.rpo ? `${plan.rpo} min` : "—"}
                        </TableCell>
                        <TableCell>
                          {plan.lastTestDate
                            ? new Date(plan.lastTestDate).toLocaleDateString()
                            : "Never"}
                        </TableCell>
                        <TableCell>
                          {plan.nextTestDate
                            ? new Date(plan.nextTestDate).toLocaleDateString()
                            : "Not scheduled"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/readiness-paths">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-readiness-paths">
                <div>
                  <p className="font-medium">Compliance Journeys</p>
                  <p className="text-sm text-muted-foreground">Readiness playbooks</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/certification-tracking">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-certification-tracking">
                <div>
                  <p className="font-medium">Certification Tracking</p>
                  <p className="text-sm text-muted-foreground">SOC 2, ISO certifications</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/incident-command">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-incident-command">
                <div>
                  <p className="font-medium">Incident Command</p>
                  <p className="text-sm text-muted-foreground">Incident response</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/physical-security">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-physical-security">
                <div>
                  <p className="font-medium">Physical Security</p>
                  <p className="text-sm text-muted-foreground">Facility controls</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
