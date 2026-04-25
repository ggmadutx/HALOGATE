import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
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
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Pencil,
  Trash2,
  Shield,
  Target,
} from "lucide-react";

interface CAPA {
  id: number;
  capaNumber: string;
  title: string;
  type: string;
  source: string;
  description: string;
  rootCauseAnalysis: string;
  correctiveAction: string;
  preventiveAction: string;
  owner: string;
  priority: string;
  status: string;
  dueDate: string;
  completedDate: string;
  verificationMethod: string;
  effectivenessReview: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  Open: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Verification: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Closed: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const PRIORITY_COLORS: Record<string, string> = {
  Critical: "bg-red-500/10 text-red-700 dark:text-red-400",
  High: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  Medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Low: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const initialFormData = {
  capaNumber: "",
  title: "",
  type: "Corrective",
  source: "",
  rootCauseAnalysis: "",
  correctiveAction: "",
  preventiveAction: "",
  owner: "",
  priority: "Medium",
  status: "Open",
  dueDate: "",
  completedDate: "",
  verificationMethod: "",
  effectivenessReview: "",
};

export function CAPARegisterTab() {
  return <CAPARegisterContent showHeader={false} />;
}

export default function CAPARegister() {
  return <CAPARegisterContent />;
}

function CAPARegisterContent({ showHeader = true }: { showHeader?: boolean }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CAPA | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const { toast } = useToast();

  const { data: capas, isLoading, isError } = useQuery<CAPA[]>({ queryKey: ["/api/capa"] });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/capa/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/capa"] }),
  });

  useEffect(() => {
    if (capas && capas.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [capas]);

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/capa", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/capa"] });
      setIsAddDialogOpen(false);
      setFormData(initialFormData);
      toast({ title: "CAPA created successfully" });
    },
    onError: () => toast({ title: "Failed to create CAPA", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData & { id: number }) =>
      apiRequest("PATCH", `/api/capa/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/capa"] });
      setIsAddDialogOpen(false);
      setEditingItem(null);
      toast({ title: "CAPA updated successfully" });
    },
    onError: () => toast({ title: "Failed to update CAPA", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/capa/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/capa"] });
      toast({ title: "CAPA deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete CAPA", variant: "destructive" }),
  });

  const handleEdit = (item: CAPA) => {
    setEditingItem(item);
    setFormData({
      capaNumber: item.capaNumber,
      title: item.title,
      type: item.type,
      source: item.source,
      description: item.description,
      rootCauseAnalysis: item.rootCauseAnalysis,
      correctiveAction: item.correctiveAction,
      preventiveAction: item.preventiveAction,
      owner: item.owner,
      priority: item.priority,
      status: item.status,
      dueDate: item.dueDate || "",
      completedDate: item.completedDate || "",
      verificationMethod: item.verificationMethod || "",
      effectivenessReview: item.effectivenessReview || "",
    });
    setIsAddDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateMutation.mutate({ ...formData, id: editingItem.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const certConfig = getCertificationConfig("capa-register");

  const totalCapas = capas?.length || 0;
  const openCount = capas?.filter((c) => c.status === "Open").length || 0;
  const criticalCount =
    capas?.filter((c) => c.priority === "Critical" || c.priority === "High").length || 0;
  const closedCount = capas?.filter((c) => c.status === "Closed").length || 0;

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
                ? (capas?.some((c) => c.rootCauseAnalysis && c.rootCauseAnalysis.length > 0) ??
                  false)
                : i === 1
                  ? (capas?.some((c) => c.correctiveAction && c.correctiveAction.length > 0) ??
                    false)
                  : i === 2
                    ? (capas?.some((c) => c.preventiveAction && c.preventiveAction.length > 0) ??
                      false)
                    : i === 3
                      ? (capas?.some(
                          (c) =>
                            c.status === "Closed" &&
                            c.effectivenessReview &&
                            c.effectivenessReview.length > 0,
                        ) ?? false)
                      : i === 4
                        ? (capas?.length ?? 0) > 0
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={capas?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            CAPA Register
          </h1>{" "}
          <p className="text-muted-foreground">Track corrective and preventive actions</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-capas">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total CAPAs</CardTitle>{" "}
            <Target className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-capa">
              {totalCapas}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-open">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Open</CardTitle>{" "}
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-blue-600 dark:text-blue-400"
              data-testid="stat-open-capa"
            >
              {openCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-critical-high">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Critical/High</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-red-600 dark:text-red-400"
              data-testid="stat-critical-capa"
            >
              {criticalCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-closed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Closed</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-closed-capa"
            >
              {closedCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <h2 className="text-lg font-medium">CAPA Records</h2>{" "}
        <Button
          onClick={() => {
            setEditingItem(null);
            setFormData(initialFormData);
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-capa"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add CAPA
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
              <TableHead>CAPA ID</TableHead> <TableHead>Title</TableHead>{" "}
              <TableHead>Type</TableHead> <TableHead>Source</TableHead>{" "}
              <TableHead>Priority</TableHead> <TableHead>Status</TableHead>{" "}
              <TableHead>Owner</TableHead> <TableHead>Due Date</TableHead>{" "}
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {capas?.map((capa) => (
              <TableRow key={capa.id} data-testid={`row-capa-${capa.id}`}>
                {" "}
                <TableCell className="font-medium">{capa.capaNumber}</TableCell>{" "}
                <TableCell className="max-w-[200px] truncate">{capa.title}</TableCell>{" "}
                <TableCell>
                  <Badge variant="outline" data-testid={`badge-type-capa-${capa.id}`}>
                    {capa.type}
                  </Badge>
                </TableCell>{" "}
                <TableCell>{capa.source}</TableCell>{" "}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={PRIORITY_COLORS[capa.priority] || ""}
                    data-testid={`badge-priority-capa-${capa.id}`}
                  >
                    {capa.priority}
                  </Badge>
                </TableCell>{" "}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={STATUS_COLORS[capa.status] || ""}
                    data-testid={`badge-status-capa-${capa.id}`}
                  >
                    {capa.status}
                  </Badge>
                </TableCell>{" "}
                <TableCell>{capa.owner}</TableCell>{" "}
                <TableCell>
                  {capa.dueDate ? new Date(capa.dueDate).toLocaleDateString() : "N/A"}
                </TableCell>{" "}
                <TableCell>
                  {" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Edit"
                      onClick={() => handleEdit(capa)}
                      data-testid={`button-edit-capa-${capa.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>{" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Delete"
                      onClick={() => deleteMutation.mutate(capa.id)}
                      data-testid={`button-delete-capa-${capa.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>{" "}
                  </div>{" "}
                </TableCell>{" "}
              </TableRow>
            ))}
            {(!capas || capas.length === 0) && (
              <TableRow>
                <TableCell colSpan={9} className="p-0">
                  {" "}
                  <CertificationEmptyState
                    title={certConfig?.emptyStateTitle ?? "No CAPA records found"}
                    description={
                      certConfig?.emptyStateDescription ?? "Add your first corrective action."
                    }
                    actionLabel="Add CAPA"
                    onAction={() => {
                      setEditingItem(null);
                      setFormData(initialFormData);
                      setIsAddDialogOpen(true);
                    }}
                    steps={certConfig?.gettingStartedSteps}
                  />{" "}
                </TableCell>
              </TableRow>
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-testid="dialog-capa-form"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingItem ? "Edit CAPA" : "Create CAPA"}</DialogTitle>{" "}
            <DialogDescription>
              Fill in the corrective/preventive action details.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>CAPA Number</Label>{" "}
              <Input
                value={formData.capaNumber}
                onChange={(e) => setFormData({ ...formData, capaNumber: e.target.value })}
                placeholder="CAPA-001"
                data-testid="input-capa-number"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Title</Label>{" "}
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Action title"
                data-testid="input-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Type</Label>{" "}
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Corrective">Corrective</SelectItem>{" "}
                  <SelectItem value="Preventive">Preventive</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Source</Label>{" "}
              <Input
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                placeholder="Internal Audit, Incident, etc."
                data-testid="input-source"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Owner</Label>{" "}
              <Input
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                placeholder="Responsible person"
                data-testid="input-owner"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Priority</Label>{" "}
              <Select
                value={formData.priority}
                onValueChange={(v) => setFormData({ ...formData, priority: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-priority">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Critical">Critical</SelectItem>{" "}
                  <SelectItem value="High">High</SelectItem>{" "}
                  <SelectItem value="Medium">Medium</SelectItem>{" "}
                  <SelectItem value="Low">Low</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Status</Label>{" "}
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Open">Open</SelectItem>{" "}
                  <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                  <SelectItem value="Verification">Verification</SelectItem>{" "}
                  <SelectItem value="Closed">Closed</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Due Date</Label>{" "}
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                data-testid="input-due-date"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Completed Date</Label>{" "}
              <Input
                type="date"
                value={formData.completedDate}
                onChange={(e) => setFormData({ ...formData, completedDate: e.target.value })}
                data-testid="input-completed-date"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Description</Label>{" "}
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the issue"
                rows={2}
                data-testid="input-description"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Root Cause Analysis</Label>{" "}
              <Textarea
                value={formData.rootCauseAnalysis}
                onChange={(e) => setFormData({ ...formData, rootCauseAnalysis: e.target.value })}
                placeholder="Root cause analysis"
                rows={2}
                data-testid="input-root-cause"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Corrective Action</Label>{" "}
              <Textarea
                value={formData.correctiveAction}
                onChange={(e) => setFormData({ ...formData, correctiveAction: e.target.value })}
                placeholder="Corrective action taken"
                rows={2}
                data-testid="input-corrective-action"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Preventive Action</Label>{" "}
              <Textarea
                value={formData.preventiveAction}
                onChange={(e) => setFormData({ ...formData, preventiveAction: e.target.value })}
                placeholder="Preventive action planned"
                rows={2}
                data-testid="input-preventive-action"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Verification Method</Label>{" "}
              <Textarea
                value={formData.verificationMethod}
                onChange={(e) => setFormData({ ...formData, verificationMethod: e.target.value })}
                placeholder="How will effectiveness be verified?"
                rows={2}
                data-testid="input-verification"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Effectiveness Review</Label>{" "}
              <Textarea
                value={formData.effectivenessReview}
                onChange={(e) => setFormData({ ...formData, effectivenessReview: e.target.value })}
                placeholder="Effectiveness review results"
                rows={2}
                data-testid="input-effectiveness"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
