// SOX 404 Compliance Management
// IT General Controls (ITGC) and Entity-Level Controls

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Clock,
  FileText,
  Users,
  TrendingUp,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SoxControl {
  id: string;
  controlId: string;
  controlName: string;
  controlDescription: string;
  category: "entity_level" | "itgc" | "application" | "business_process";
  testStatus: "not_started" | "in_progress" | "passed" | "failed" | "remediation_required";
  effectiveness: "effective" | "needs_improvement" | "ineffective";
  lastTestDate: string | null;
  nextTestDate: string | null;
  controlOwner: string | null;
  isKeyControl: boolean;
}

interface SodConflict {
  id: string;
  function1: string;
  function2: string;
  conflictDescription: string;
  severity: "critical" | "high" | "medium" | "low";
  userName: string | null;
  status: "open" | "acknowledged" | "remediated" | "accepted_risk";
  detectedAt: string;
}

const categoryLabels = {
  entity_level: "Entity-Level Controls",
  itgc: "IT General Controls",
  application: "Application Controls",
  business_process: "Business Process Controls",
};

const statusColors = {
  not_started: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  passed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  remediation_required: "bg-orange-100 text-orange-800",
};

const severityColors = {
  critical: "bg-red-100 text-red-800 border-red-300",
  high: "bg-orange-100 text-orange-800 border-orange-300",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
  low: "bg-blue-100 text-blue-800 border-blue-300",
};

export default function SOXCompliance() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  // Fetch SOX Controls
  const { data: controls = [], isLoading: controlsLoading } = useQuery<SoxControl[]>({
    queryKey: ["/api/sox/controls"],
  });

  // Fetch SoD Conflicts
  const { data: sodConflicts = [], isLoading: conflictsLoading } = useQuery<SodConflict[]>({
    queryKey: ["/api/sox/sod-conflicts"],
  });

  // Update control test status
  const updateControlMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SoxControl> }) => {
      const res = await apiRequest("PATCH", `/api/sox/controls/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sox/controls"] });
      toast({
        title: "Control Updated",
        description: "SOX control has been updated successfully",
      });
    },
  });

  // Remediate SoD conflict
  const remediateMutation = useMutation({
    mutationFn: async ({ id, remediationPlan }: { id: string; remediationPlan: string }) => {
      const res = await apiRequest("PATCH", `/api/sox/sod-conflicts/${id}/remediate`, {
        remediationPlan,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sox/sod-conflicts"] });
      toast({
        title: "Conflict Remediated",
        description: "SoD conflict has been marked as remediated",
      });
    },
  });

  // Calculate statistics
  const stats = {
    totalControls: controls.length,
    tested: controls.filter(c => c.testStatus === "passed").length,
    failed: controls.filter(c => c.testStatus === "failed").length,
    keyControls: controls.filter(c => c.isKeyControl).length,
  };

  const filteredControls = selectedCategory === "all"
    ? controls
    : controls.filter(c => c.category === selectedCategory);

  const openSodConflicts = sodConflicts.filter(c => c.status === "open" || c.status === "acknowledged");
  const criticalConflicts = openSodConflicts.filter(c => c.severity === "critical").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold">SOX 404 Compliance</h1>
        <p className="text-muted-foreground mt-1">
          Internal Controls Over Financial Reporting (ICFR)
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Controls</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalControls}</div>
            <p className="text-xs text-muted-foreground">
              {stats.keyControls} key controls
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Controls Tested</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.tested}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((stats.tested / stats.totalControls) * 100)}% coverage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Control Deficiencies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <p className="text-xs text-muted-foreground">
              Requires remediation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SoD Conflicts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openSodConflicts.length}</div>
            <p className="text-xs text-muted-foreground">
              {criticalConflicts} critical
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="controls" className="w-full">
        <TabsList>
          <TabsTrigger value="controls">
            <Shield className="h-4 w-4 mr-2" />
            Controls
          </TabsTrigger>
          <TabsTrigger value="sod">
            <Users className="h-4 w-4 mr-2" />
            SoD Conflicts
          </TabsTrigger>
          <TabsTrigger value="testing">
            <FileText className="h-4 w-4 mr-2" />
            Testing
          </TabsTrigger>
        </TabsList>

        {/* Controls Tab */}
        <TabsContent value="controls">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>SOX Controls Library</CardTitle>
                  <CardDescription>
                    Entity-level, ITGC, and process-level controls
                  </CardDescription>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-[250px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="entity_level">Entity-Level Controls</SelectItem>
                    <SelectItem value="itgc">IT General Controls</SelectItem>
                    <SelectItem value="application">Application Controls</SelectItem>
                    <SelectItem value="business_process">Business Process Controls</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {controlsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading controls...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Control ID</TableHead>
                      <TableHead>Control Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Test Status</TableHead>
                      <TableHead>Effectiveness</TableHead>
                      <TableHead>Last Tested</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredControls.map((control) => (
                      <TableRow key={control.id}>
                        <TableCell className="font-medium">
                          {control.controlId}
                          {control.isKeyControl && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              KEY
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <div className="font-medium">{control.controlName}</div>
                            <div className="text-xs text-muted-foreground line-clamp-2">
                              {control.controlDescription}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {categoryLabels[control.category]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[control.testStatus]}>
                            {control.testStatus.replace("_", " ").toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {control.effectiveness ? (
                            <Badge variant="outline">
                              {control.effectiveness.replace("_", " ")}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {control.lastTestDate
                            ? new Date(control.lastTestDate).toLocaleDateString()
                            : "Not tested"
                          }
                        </TableCell>
                        <TableCell>
                          <Select
                            onValueChange={(value) => {
                              updateControlMutation.mutate({
                                id: control.id,
                                updates: { testStatus: value as any },
                              });
                            }}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue placeholder="Update" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="passed">Passed</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                              <SelectItem value="remediation_required">Needs Remediation</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SoD Conflicts Tab */}
        <TabsContent value="sod">
          <Card>
            <CardHeader>
              <CardTitle>Segregation of Duties (SoD) Conflicts</CardTitle>
              <CardDescription>
                Identify and remediate conflicting duties to prevent fraud
              </CardDescription>
            </CardHeader>
            <CardContent>
              {conflictsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading conflicts...</div>
              ) : openSodConflicts.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="text-lg font-medium">No Open SoD Conflicts</h3>
                  <p className="text-muted-foreground mt-2">
                    All segregation of duties conflicts have been remediated
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Severity</TableHead>
                      <TableHead>Conflicting Functions</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Detected</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {openSodConflicts.map((conflict) => (
                      <TableRow key={conflict.id}>
                        <TableCell>
                          <Badge className={severityColors[conflict.severity]}>
                            {conflict.severity.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-sm">
                            <div className="font-medium">
                              {conflict.function1} + {conflict.function2}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {conflict.conflictDescription}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {conflict.userName || "Unknown"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {conflict.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(conflict.detectedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                Remediate
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Remediate SoD Conflict</DialogTitle>
                                <DialogDescription>
                                  Document the remediation plan for this conflict
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                  <Label>Remediation Plan</Label>
                                  <Textarea
                                    id={`remediation-${conflict.id}`}
                                    placeholder="Remove conflicting access from user or implement mitigating controls..."
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button
                                  onClick={() => {
                                    const textarea = document.getElementById(`remediation-${conflict.id}`) as HTMLTextAreaElement;
                                    if (textarea.value) {
                                      remediateMutation.mutate({
                                        id: conflict.id,
                                        remediationPlan: textarea.value,
                                      });
                                    }
                                  }}
                                >
                                  Save Remediation
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Testing Tab */}
        <TabsContent value="testing">
          <Card>
            <CardHeader>
              <CardTitle>Control Testing Schedule</CardTitle>
              <CardDescription>
                Annual testing requirements for SOX 404 compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="py-8">
                  <p className="text-sm text-foreground">
                    Schedule and track SOX control testing activities. Configure test plans, assign testers, and manage evidence collection for each control.
                  </p>
                </div>
              </div>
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
            <Link href="/enterprise-controls">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls">
                <div>
                  <p className="font-medium">Enterprise Controls</p>
                  <p className="text-sm text-muted-foreground">1,390 controls across frameworks</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/audit-center">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center">
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">Audit findings and reviews</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/evidence-library">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-evidence-library">
                <div>
                  <p className="font-medium">Evidence Hub</p>
                  <p className="text-sm text-muted-foreground">Evidence repository</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/change-management">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-change-management">
                <div>
                  <p className="font-medium">Change Management</p>
                  <p className="text-sm text-muted-foreground">IT change control</p>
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
