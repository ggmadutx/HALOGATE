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
  TrendingUp,
  Target,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";

const SOURCES = ["Internal Audit", "Management Review", "Incident", "Customer Feedback"];
const PRIORITIES = ["High", "Medium", "Low"];
const STATUSES = ["Identified", "Assessed", "Planned", "Implementing", "Completed", "Rejected"];

const STATUS_COLORS: Record<string, string> = {
  Identified: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Assessed: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Planned: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Implementing: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  Completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  Rejected: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const PRIORITY_COLORS: Record<string, string> = {
  High: "bg-red-500/10 text-red-700 dark:text-red-400",
  Medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Low: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const emptyForm = {
  title: "",
  source: "",
  category: "",
  currentState: "",
  proposedImprovement: "",
  expectedBenefit: "",
  owner: "",
  priority: "Medium",
  status: "Identified",
  targetDate: "",
  completedDate: "",
  actualOutcome: "",
};

export function ContinualImprovementTab() {
  return <ContinualImprovement showHeader={false} />;
}

export default function ContinualImprovement({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const { toast } = useToast();

  const {
    data: items,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/continual-improvement"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/continual-improvement"] }),
  });

  useEffect(() => {
    if (items && Array.isArray(items) && items.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [items]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/continual-improvement", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/continual-improvement"] });
      closeDialog();
      toast({ title: "Improvement item created successfully" });
    },
    onError: () => toast({ title: "Failed to create item", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PATCH", `/api/continual-improvement/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/continual-improvement"] });
      closeDialog();
      toast({ title: "Improvement item updated successfully" });
    },
    onError: () => toast({ title: "Failed to update item", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/continual-improvement/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/continual-improvement"] });
      toast({ title: "Improvement item deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete item", variant: "destructive" }),
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      title: item.title || "",
      source: item.source || "",
      category: item.category || "",
      description: item.description || "",
      currentState: item.currentState || "",
      proposedImprovement: item.proposedImprovement || "",
      expectedBenefit: item.expectedBenefit || "",
      owner: item.owner || "",
      priority: item.priority || "Medium",
      status: item.status || "Identified",
      targetDate: item.targetDate || "",
      completedDate: item.completedDate || "",
      actualOutcome: item.actualOutcome || "",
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
    items?.filter(
      (i) =>
        i.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.owner?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("continual-improvement");

  const total = items?.length || 0;
  const completed = items?.filter((i) => i.status === "Completed").length || 0;
  const highPriority = items?.filter((i) => i.priority === "High").length || 0;
  const inProgress =
    items?.filter((i) => i.status === "Implementing" || i.status === "Planned").length || 0;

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
                  ? completed >= 1
                  : i === 2
                    ? completed >= 1
                    : i === 3
                      ? total >= 3
                      : total >= 5,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={items?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Continual Improvement
          </h1>{" "}
          <p className="text-muted-foreground">
            Track improvement opportunities across the ISMS
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-improvement">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-completed-improvement">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completed}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-in-progress-improvement">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgress}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-high-priority-improvement">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{highPriority}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search improvements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-improvement"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-improvement"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Improvement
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
              <TableHead>ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Source</TableHead> <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead> <TableHead>Owner</TableHead>
              <TableHead>Expected Benefit</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  No improvement items found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item: any) => (
                <TableRow key={item.id} data-testid={`row-improvement-${item.id}`}>
                  {" "}
                  <TableCell className="font-mono">{item.id}</TableCell>{" "}
                  <TableCell className="font-medium">{item.title}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline">{item.source}</Badge>
                  </TableCell>{" "}
                  <TableCell>{item.category}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline" className={PRIORITY_COLORS[item.priority] || ""}>
                      {item.priority}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[item.status] || ""}>
                      {item.status}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>{item.owner}</TableCell>{" "}
                  <TableCell className="max-w-xs truncate">{item.expectedBenefit}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => openEdit(item)}
                        data-testid={`button-edit-improvement-${item.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(item.id)}
                        data-testid={`button-delete-improvement-${item.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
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
          data-testid="dialog-add-improvement"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editing ? "Edit Improvement" : "Add Improvement"}</DialogTitle>{" "}
            <DialogDescription>Track improvement opportunities for the ISMS</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="input-title"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Source</Label>{" "}
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger data-testid="select-source">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Category</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                data-testid="input-category"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Owner</Label>
              <Input
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                data-testid="input-owner"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Priority</Label>{" "}
              <Select
                value={form.priority}
                onValueChange={(v) => setForm({ ...form, priority: v })}
              >
                <SelectTrigger data-testid="select-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Status</Label>{" "}
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Target Date</Label>
              <Input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                data-testid="input-target-date"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Completed Date</Label>
              <Input
                type="date"
                value={form.completedDate}
                onChange={(e) => setForm({ ...form, completedDate: e.target.value })}
                data-testid="input-completed-date"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                data-testid="input-description"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Current State</Label>
              <Textarea
                value={form.currentState}
                onChange={(e) => setForm({ ...form, currentState: e.target.value })}
                data-testid="input-current-state"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Proposed Improvement</Label>
              <Textarea
                value={form.proposedImprovement}
                onChange={(e) => setForm({ ...form, proposedImprovement: e.target.value })}
                data-testid="input-proposed-improvement"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Expected Benefit</Label>
              <Textarea
                value={form.expectedBenefit}
                onChange={(e) => setForm({ ...form, expectedBenefit: e.target.value })}
                data-testid="input-expected-benefit"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Actual Outcome</Label>
              <Textarea
                value={form.actualOutcome}
                onChange={(e) => setForm({ ...form, actualOutcome: e.target.value })}
                data-testid="input-actual-outcome"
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
