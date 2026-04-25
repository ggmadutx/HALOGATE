import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { CertificationPageHeader } from "@/components/audit/CertificationPageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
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
  Shield,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  Trash2,
  Target,
  ShieldAlert,
} from "lucide-react";

interface RiskTreatmentPlan {
  id: string;
  planId: string;
  riskTitle: string;
  riskDescription: string;
  treatmentOption: string;
  treatmentDescription: string;
  owner: string;
  status: string;
  residualRiskLevel: string;
  dueDate: string;
  implementedDate: string;
  acceptanceCriteria: string;
  resourcesRequired: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  Planned: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Implemented: "bg-green-500/10 text-green-700 dark:text-green-400",
  Closed: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const TREATMENT_COLORS: Record<string, string> = {
  Accept: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Mitigate: "bg-green-500/10 text-green-700 dark:text-green-400",
  Transfer: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Avoid: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const RISK_LEVEL_COLORS: Record<string, string> = {
  Critical: "bg-red-500/10 text-red-700 dark:text-red-400",
  High: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  Medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Low: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const initialFormData = {
  planId: "",
  riskTitle: "",
  riskDescription: "",
  treatmentOption: "Mitigate",
  treatmentDescription: "",
  owner: "",
  status: "Planned",
  residualRiskLevel: "Medium",
  dueDate: "",
  implementedDate: "",
  acceptanceCriteria: "",
  resourcesRequired: "",
};

export function RiskTreatmentPlanTab() {
  return <RiskTreatmentPlanContent showHeader={false} />;
}

export default function RiskTreatmentPlan() {
  return <RiskTreatmentPlanContent />;
}

function RiskTreatmentPlanContent({ showHeader = true }: { showHeader?: boolean }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RiskTreatmentPlan | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const { toast } = useToast();

  const {
    data: plans,
    isLoading,
    isError,
  } = useQuery<RiskTreatmentPlan[]>({ queryKey: ["/api/risk-treatment-plans"] });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/risk-treatment-plans/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/risk-treatment-plans"] }),
  });

  useEffect(() => {
    if (plans && plans.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [plans]);

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/risk-treatment-plans", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risk-treatment-plans"] });
      setIsAddDialogOpen(false);
      setFormData(initialFormData);
      toast({ title: "Risk treatment plan created successfully" });
    },
    onError: () => toast({ title: "Failed to create risk treatment", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData & { id: string }) =>
      apiRequest("PATCH", `/api/risk-treatment-plans/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risk-treatment-plans"] });
      setIsAddDialogOpen(false);
      setEditingItem(null);
      toast({ title: "Risk treatment plan updated successfully" });
    },
    onError: () => toast({ title: "Failed to update risk treatment", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/risk-treatment-plans/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risk-treatment-plans"] });
      toast({ title: "Risk treatment plan deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete risk treatment", variant: "destructive" }),
  });

  const handleEdit = (item: RiskTreatmentPlan) => {
    setEditingItem(item);
    setFormData({
      planId: item.planId,
      riskTitle: item.riskTitle,
      riskDescription: item.riskDescription,
      treatmentOption: item.treatmentOption,
      treatmentDescription: item.treatmentDescription,
      owner: item.owner,
      status: item.status,
      residualRiskLevel: item.residualRiskLevel,
      dueDate: item.dueDate || "",
      implementedDate: item.implementedDate || "",
      acceptanceCriteria: item.acceptanceCriteria || "",
      resourcesRequired: item.resourcesRequired || "",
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

  const certConfig = getCertificationConfig("risk-treatment-plan");

  const totalPlans = plans?.length || 0;
  const plannedCount = plans?.filter((p) => p.status === "Planned").length || 0;
  const implementedCount = plans?.filter((p) => p.status === "Implemented").length || 0;
  const highRiskCount =
    plans?.filter((p) => p.residualRiskLevel === "Critical" || p.residualRiskLevel === "High")
      .length || 0;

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
                ? (plans?.length ?? 0) > 0
                : i === 1
                  ? (plans?.length ?? 0) > 0
                  : i === 2
                    ? (plans?.some((p) => p.residualRiskLevel) ?? false)
                    : i === 3
                      ? (plans?.some((p) => p.owner && p.owner.length > 0) ?? false)
                      : i === 4
                        ? (plans?.length ?? 0) > 0
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={plans?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Risk Mitigation Architecture
          </h1>{" "}
          <p className="text-muted-foreground">
            Govern institutional mitigation and treatment strategies
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-plans">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Plans</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-plans">
              {totalPlans}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-planned">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Planned</CardTitle>{" "}
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-blue-600 dark:text-blue-400"
              data-testid="stat-planned-rtp"
            >
              {plannedCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-implemented">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Implemented</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-implemented-rtp"
            >
              {implementedCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-high-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">High/Critical Risk</CardTitle>{" "}
            <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-red-600 dark:text-red-400"
              data-testid="stat-highrisk-rtp"
            >
              {highRiskCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <h2 className="text-lg font-medium">Mitigation Protocols</h2>{" "}
        <Button
          onClick={() => {
            setEditingItem(null);
            setFormData(initialFormData);
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-plan"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Protocol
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
              <TableHead>Plan ID</TableHead> <TableHead>Risk Title</TableHead>{" "}
              <TableHead>Treatment Option</TableHead> <TableHead>Status</TableHead>{" "}
              <TableHead>Owner</TableHead> <TableHead>Residual Risk</TableHead>{" "}
              <TableHead>Due Date</TableHead> <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {plans?.map((plan) => (
              <TableRow key={plan.id} data-testid={`row-plan-${plan.id}`}>
                {" "}
                <TableCell className="font-medium">{plan.planId}</TableCell>{" "}
                <TableCell className="max-w-[200px] truncate">{plan.riskTitle}</TableCell>{" "}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={TREATMENT_COLORS[plan.treatmentOption] || ""}
                    data-testid={`badge-treatment-plan-${plan.id}`}
                  >
                    {plan.treatmentOption}
                  </Badge>
                </TableCell>{" "}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={STATUS_COLORS[plan.status] || ""}
                    data-testid={`badge-status-plan-${plan.id}`}
                  >
                    {plan.status}
                  </Badge>
                </TableCell>{" "}
                <TableCell>{plan.owner}</TableCell>{" "}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={RISK_LEVEL_COLORS[plan.residualRiskLevel] || ""}
                    data-testid={`badge-risk-plan-${plan.id}`}
                  >
                    {plan.residualRiskLevel}
                  </Badge>
                </TableCell>{" "}
                <TableCell>
                  {plan.dueDate ? new Date(plan.dueDate).toLocaleDateString() : "N/A"}
                </TableCell>{" "}
                <TableCell>
                  {" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Edit"
                      onClick={() => handleEdit(plan)}
                      data-testid={`button-edit-plan-${plan.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>{" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Delete"
                      onClick={() => deleteMutation.mutate(plan.id)}
                      data-testid={`button-delete-plan-${plan.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>{" "}
                  </div>{" "}
                </TableCell>{" "}
              </TableRow>
            ))}
            {(!plans || plans.length === 0) && (
              <TableRow>
                <TableCell colSpan={8} className="p-0">
                  {" "}
                  <EmptyState
                    variant="forensic"
                    showGriot={true}
                    title={certConfig?.emptyStateTitle ?? "Architecting Mitigation Protocols"}
                    description={
                      certConfig?.emptyStateDescription ??
                      "No mitigation protocols are registered. Define institutional strategies to neutralize identified risks."
                    }
                    actions={[
                      {
                        label: "Add Protocol",
                        onClick: () => {
                          setEditingItem(null);
                          setFormData(initialFormData);
                          setIsAddDialogOpen(true);
                        },
                        variant: "premium",
                      },
                    ]}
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
          data-testid="dialog-plan-form"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingItem ? "Edit Risk Treatment Plan" : "Create Risk Treatment Plan"}
            </DialogTitle>{" "}
            <DialogDescription>
              Define the risk treatment strategy and implementation details.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Plan ID</Label>{" "}
              <Input
                value={formData.planId}
                onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
                placeholder="RTP-001"
                data-testid="input-plan-id"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Risk Title</Label>{" "}
              <Input
                value={formData.riskTitle}
                onChange={(e) => setFormData({ ...formData, riskTitle: e.target.value })}
                placeholder="Risk name"
                data-testid="input-risk-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Treatment Option</Label>{" "}
              <Select
                value={formData.treatmentOption}
                onValueChange={(v) => setFormData({ ...formData, treatmentOption: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-treatment">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Accept">Accept</SelectItem>{" "}
                  <SelectItem value="Mitigate">Mitigate</SelectItem>{" "}
                  <SelectItem value="Transfer">Transfer</SelectItem>{" "}
                  <SelectItem value="Avoid">Avoid</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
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
                  <SelectItem value="Planned">Planned</SelectItem>{" "}
                  <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                  <SelectItem value="Implemented">Implemented</SelectItem>{" "}
                  <SelectItem value="Closed">Closed</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Residual Risk Level</Label>{" "}
              <Select
                value={formData.residualRiskLevel}
                onValueChange={(v) => setFormData({ ...formData, residualRiskLevel: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-residual-risk">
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
              <Label>Implemented Date</Label>{" "}
              <Input
                type="date"
                value={formData.implementedDate}
                onChange={(e) => setFormData({ ...formData, implementedDate: e.target.value })}
                data-testid="input-implemented-date"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Risk Description</Label>{" "}
              <Textarea
                value={formData.riskDescription}
                onChange={(e) => setFormData({ ...formData, riskDescription: e.target.value })}
                placeholder="Describe the risk"
                rows={2}
                data-testid="input-risk-description"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Treatment Description</Label>{" "}
              <Textarea
                value={formData.treatmentDescription}
                onChange={(e) => setFormData({ ...formData, treatmentDescription: e.target.value })}
                placeholder="Describe the treatment approach"
                rows={2}
                data-testid="input-treatment-description"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Acceptance Criteria</Label>{" "}
              <Textarea
                value={formData.acceptanceCriteria}
                onChange={(e) => setFormData({ ...formData, acceptanceCriteria: e.target.value })}
                placeholder="Define acceptance criteria"
                rows={2}
                data-testid="input-acceptance-criteria"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Resources Required</Label>{" "}
              <Textarea
                value={formData.resourcesRequired}
                onChange={(e) => setFormData({ ...formData, resourcesRequired: e.target.value })}
                placeholder="Budget, personnel, tools"
                rows={2}
                data-testid="input-resources"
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
