import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  ShieldCheck,
  TestTube,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Trash2,
  Calendar,
  Link2,
} from "lucide-react";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";

const TEST_TYPES = ["Design", "Operating", "Both"];
const RESULTS = ["Effective", "Partially Effective", "Ineffective", "Not Tested"];

const RESULT_COLORS: Record<string, string> = {
  Effective: "bg-green-500/10 text-green-700 dark:text-green-400",
  "Partially Effective": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Ineffective: "bg-red-500/10 text-red-700 dark:text-red-400",
  "Not Tested": "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const emptyForm = {
  testId: "",
  controlName: "",
  controlId: "",
  testType: "Design",
  testProcedure: "",
  result: "Not Tested",
  evidence: "",
  tester: "",
  testDate: "",
  nextTestDate: "",
  findings: "",
  recommendations: "",
};

export function ControlTestingTab() {
  return <ControlEffectivenessTesting showHeader={false} />;
}

export default function ControlEffectivenessTesting({
  showHeader = true,
}: {
  showHeader?: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const { toast } = useToast();

  const {
    data: tests,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/control-tests"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/control-tests"] }),
  });

  useEffect(() => {
    if (tests && Array.isArray(tests) && tests.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [tests]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/control-tests", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-tests"] });
      closeDialog();
      toast({ title: "Control test created successfully" });
    },
    onError: () => toast({ title: "Failed to create control test", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("PATCH", `/api/control-tests/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-tests"] });
      closeDialog();
      toast({ title: "Control test updated successfully" });
    },
    onError: () => toast({ title: "Failed to update control test", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/control-tests/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-tests"] });
      toast({ title: "Control test deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete control test", variant: "destructive" }),
  });

  const { data: attestations } = useQuery<any[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const attestedSourceIds = new Set(
    (attestations || [])
      .filter((a: any) => a.sourceType === "control_test")
      .map((a: any) => a.sourceId),
  );

  const anchorMutation = useMutation({
    mutationFn: async (test: any) => {
      const res = await apiRequest("POST", "/api/blockchain-attestations", {
        sourceType: "control_test",
        sourceId: test.id.toString(),
        sourceTitle: test.controlName,
        network: "ethereum_sepolia",
      });
      const created = await res.json();
      await apiRequest("POST", `/api/blockchain-attestations/${created.id}/anchor`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      toast({ title: "Control test anchored on Ethereum" });
    },
    onError: () => toast({ title: "Failed to anchor control test", variant: "destructive" }),
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      testId: item.testId || "",
      controlName: item.controlName || "",
      controlId: item.controlId || "",
      testType: item.testType || "Design",
      testProcedure: item.testProcedure || "",
      result: item.result || "Not Tested",
      evidence: item.evidence || "",
      tester: item.tester || "",
      testDate: item.testDate || "",
      nextTestDate: item.nextTestDate || "",
      findings: item.findings || "",
      recommendations: item.recommendations || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateMutation.mutate({ ...form, id: editing.id });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered =
    tests?.filter(
      (t) =>
        t.controlName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.testId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.tester?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("control-effectiveness-testing");

  const total = tests?.length || 0;
  const effective = tests?.filter((t) => t.result === "Effective").length || 0;
  const ineffective = tests?.filter((t) => t.result === "Ineffective").length || 0;
  const notTested = tests?.filter((t) => t.result === "Not Tested").length || 0;

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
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

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? total >= 1
                : i === 1
                  ? total >= 1
                  : i === 2
                    ? effective >= 1
                    : i === 3
                      ? total >= 3
                      : total >= 5,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={tests?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Control Effectiveness Testing
          </h1>{" "}
          <p className="text-muted-foreground">Track control effectiveness tests</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-control-tests">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-effective-control-tests">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Effective</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{effective}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-ineffective-control-tests">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ineffective</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{ineffective}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-not-tested-control-tests">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Not Tested</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notTested}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search control tests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-control-tests"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-control-tests"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Test
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Test ID</TableHead>
              <TableHead>Control Name</TableHead>
              <TableHead>Test Type</TableHead> <TableHead>Result</TableHead>
              <TableHead>Tester</TableHead>
              <TableHead>Test Date</TableHead> <TableHead>Next Test Date</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No control tests found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((test: any) => (
                <TableRow key={test.id} data-testid={`row-control-tests-${test.id}`}>
                  {" "}
                  <TableCell className="font-mono">{test.testId}</TableCell>{" "}
                  <TableCell className="font-medium">{test.controlName}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline">{test.testType}</Badge>
                  </TableCell>{" "}
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className={RESULT_COLORS[test.result] || ""}>
                        {test.result}
                      </Badge>
                      {attestedSourceIds.has(test.id.toString()) && (
                        <Link2 className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                  </TableCell>{" "}
                  <TableCell>{test.tester}</TableCell> <TableCell>{test.testDate}</TableCell>{" "}
                  <TableCell>{test.nextTestDate}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => openEdit(test)}
                        data-testid={`button-edit-control-tests-${test.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(test.id)}
                        data-testid={`button-delete-control-tests-${test.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Attest"
                        onClick={() => anchorMutation.mutate(test)}
                        disabled={
                          anchorMutation.isPending || attestedSourceIds.has(test.id.toString())
                        }
                        data-testid={`button-attest-control-tests-${test.id}`}
                      >
                        <Link2 className="h-4 w-4" />
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[80vh] overflow-y-auto"
          data-testid="dialog-add-control-tests"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editing ? "Edit Control Test" : "Add Control Test"}</DialogTitle>{" "}
            <DialogDescription>Define test procedures and record results</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Test ID</Label>
              <Input
                value={form.testId}
                onChange={(e) => setForm({ ...form, testId: e.target.value })}
                data-testid="input-test-id"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Control Name</Label>
              <Input
                value={form.controlName}
                onChange={(e) => setForm({ ...form, controlName: e.target.value })}
                data-testid="input-control-name"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Control ID</Label>
              <Input
                value={form.controlId}
                onChange={(e) => setForm({ ...form, controlId: e.target.value })}
                data-testid="input-control-id"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Test Type</Label>{" "}
              <Select
                value={form.testType}
                onValueChange={(v) => setForm({ ...form, testType: v })}
              >
                <SelectTrigger data-testid="select-test-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEST_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Result</Label>{" "}
              <Select value={form.result} onValueChange={(v) => setForm({ ...form, result: v })}>
                <SelectTrigger data-testid="select-result">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESULTS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Tester</Label>
              <Input
                value={form.tester}
                onChange={(e) => setForm({ ...form, tester: e.target.value })}
                data-testid="input-tester"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Test Date</Label>
              <Input
                type="date"
                value={form.testDate}
                onChange={(e) => setForm({ ...form, testDate: e.target.value })}
                data-testid="input-test-date"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Next Test Date</Label>
              <Input
                type="date"
                value={form.nextTestDate}
                onChange={(e) => setForm({ ...form, nextTestDate: e.target.value })}
                data-testid="input-next-test-date"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Test Procedure</Label>
              <Textarea
                value={form.testProcedure}
                onChange={(e) => setForm({ ...form, testProcedure: e.target.value })}
                data-testid="input-test-procedure"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Evidence</Label>
              <Textarea
                value={form.evidence}
                onChange={(e) => setForm({ ...form, evidence: e.target.value })}
                data-testid="input-evidence"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Findings</Label>
              <Textarea
                value={form.findings}
                onChange={(e) => setForm({ ...form, findings: e.target.value })}
                data-testid="input-findings"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Recommendations</Label>
              <Textarea
                value={form.recommendations}
                onChange={(e) => setForm({ ...form, recommendations: e.target.value })}
                data-testid="input-recommendations"
              />
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {editing ? "Update" : "Create"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
