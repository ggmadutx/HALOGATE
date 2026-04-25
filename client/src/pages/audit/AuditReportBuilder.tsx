import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FileText,
  Plus,
  Download,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Trash2,
  Eye,
  Lock,
  ArrowLeft,
  ClipboardList,
  Shield,
  BarChart3,
} from "lucide-react";

interface ReportTemplate {
  id: string;
  name: string;
  standard: string;
  sections: string[];
  description: string;
  createdAt: string;
}

interface AuditReport {
  id: string;
  templateId: string;
  title: string;
  standard: string;
  scope: string;
  auditPeriodStart: string;
  auditPeriodEnd: string;
  auditorName: string;
  auditorOrg: string;
  status: "draft" | "in-review" | "approved" | "finalized";
  executiveSummary: string;
  methodology: string;
  conclusion: string;
  recommendations: string;
  overallRating: string;
  createdAt: string;
  updatedAt: string;
}

interface ReportSection {
  id: string;
  reportId: string;
  sectionType: string;
  title: string;
  content: any;
  order: number;
}

interface ReportFinding {
  id: string;
  reportId: string;
  type: string;
  clauseRef: string;
  controlRef: string;
  description: string;
  evidence: string;
  recommendation: string;
  riskRating: string;
  status: string;
}

interface ReportControlAssessment {
  id: string;
  reportId: string;
  controlId: string;
  controlName: string;
  clauseRef: string;
  assessmentResult: string;
  evidenceReviewed: string;
  auditorNotes: string;
}

interface FullReport extends AuditReport {
  sections: ReportSection[];
  findings: ReportFinding[];
  controlAssessments: ReportControlAssessment[];
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  "in-review": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  approved: "bg-green-500/10 text-green-700 dark:text-green-400",
  finalized: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  "in-review": "In Review",
  approved: "Approved",
  finalized: "Finalized",
};

const FINDING_TYPE_COLORS: Record<string, string> = {
  "major-nonconformity": "bg-red-500/10 text-red-700 dark:text-red-400",
  "minor-nonconformity": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  observation: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  opportunity: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const RISK_COLORS: Record<string, string> = {
  critical: "bg-red-500/10 text-red-700 dark:text-red-400",
  high: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  low: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const ASSESSMENT_COLORS: Record<string, string> = {
  conforming: "bg-green-500/10 text-green-700 dark:text-green-400",
  "minor-nonconformity": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  "major-nonconformity": "bg-red-500/10 text-red-700 dark:text-red-400",
  "not-applicable": "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  "not-assessed": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

function formatLabel(s: string): string {
  return s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function AuditReportBuilder() {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  if (selectedReportId) {
    return <ReportEditor reportId={selectedReportId} onBack={() => setSelectedReportId(null)} />;
  }

  return <ReportList onSelectReport={setSelectedReportId} />;
}

function ReportList({ onSelectReport }: { onSelectReport: (id: string) => void }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    templateId: "",
    title: "",
    standard: "",
    scope: "",
    auditPeriodStart: "",
    auditPeriodEnd: "",
    auditorName: "",
    auditorOrg: "",
  });
  const { toast } = useToast();

  const {
    data: templatesResponse,
    isLoading: templatesLoading,
    isError: isErrorTemplates,
  } = useQuery<ApiResponse<ReportTemplate[]>>({
    queryKey: ["/api/audit-reports/templates"],
  });

  const {
    data: reportsResponse,
    isLoading: reportsLoading,
    isError: isErrorReports,
  } = useQuery<ApiResponse<AuditReport[]>>({
    queryKey: ["/api/audit-reports"],
  });

  const templates = templatesResponse?.data || [];
  const allReports = reportsResponse?.data || [];
  const filteredReports =
    statusFilter === "all" ? allReports : allReports.filter((r) => r.status === statusFilter);

  const createMutation = useMutation({
    mutationFn: (data: typeof createForm) => apiRequest("POST", "/api/audit-reports", data),
    onSuccess: async (res) => {
      const result = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports"] });
      setIsCreateDialogOpen(false);
      setCreateForm({
        templateId: "",
        title: "",
        standard: "",
        scope: "",
        auditPeriodStart: "",
        auditPeriodEnd: "",
        auditorName: "",
        auditorOrg: "",
      });
      toast({ title: "Report created successfully" });
      if (result?.data?.report?.id) {
        onSelectReport(result.data.report.id);
      }
    },
    onError: () => toast({ title: "Failed to create report", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/audit-reports/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports"] });
      toast({ title: "Report deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete report", variant: "destructive" }),
  });

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    setCreateForm((prev) => ({
      ...prev,
      templateId,
      standard: template?.standard || "",
    }));
  };

  const handleCreate = () => {
    if (!createForm.templateId || !createForm.title) {
      toast({ title: "Template and title are required", variant: "destructive" });
      return;
    }
    createMutation.mutate(createForm);
  };

  if (templatesLoading || reportsLoading) {
    return (
      <div className="container mx-auto space-y-6" data-testid="loading-skeleton">
        {" "}
        <Skeleton className="h-10 w-72" /> <Skeleton className="h-5 w-96" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-10 w-full" /> <Skeleton className="h-64 w-full" />{" "}
      </div>
    );
  }

  const draftCount = allReports.filter((r) => r.status === "draft").length;
  const reviewCount = allReports.filter((r) => r.status === "in-review").length;
  const approvedCount = allReports.filter((r) => r.status === "approved").length;
  const finalizedCount = allReports.filter((r) => r.status === "finalized").length;

  return (
    <div className="container mx-auto space-y-6">
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {" "}
        <div className="flex flex-col gap-1">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Audit Report Builder
          </h1>{" "}
          <p className="text-muted-foreground" data-testid="page-description">
            Create, manage, and export professional audit
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setCreateForm({
              templateId: "",
              title: "",
              standard: "",
              scope: "",
              auditPeriodStart: "",
              auditPeriodEnd: "",
              auditorName: "",
              auditorOrg: "",
            });
            setIsCreateDialogOpen(true);
          }}
          data-testid="button-create-report"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Create New Report
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-stat-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="stat-total">
              {allReports.length}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-draft">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>{" "}
            <Pencil className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-yellow-600 dark:text-yellow-400"
              data-testid="stat-draft"
            >
              {draftCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-approved">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-approved"
            >
              {approvedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-finalized">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Finalized</CardTitle>{" "}
            <Lock className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-purple-600 dark:text-purple-400"
              data-testid="stat-finalized"
            >
              {finalizedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Available Templates</CardTitle>{" "}
          <CardDescription>
            Select a template to start building a structured audit report — each template includes
            pre-configured sections for the chosen standard
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            {templates.map((template) => (
              <Card
                key={template.id}
                className="hover-elevate cursor-pointer"
                data-testid={`card-template-${template.id}`}
                onClick={() => {
                  handleTemplateSelect(template.id);
                  setCreateForm((prev) => ({
                    ...prev,
                    templateId: template.id,
                    standard: template.standard,
                  }));
                  setIsCreateDialogOpen(true);
                }}
              >
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {" "}
                    <CardTitle className="text-sm font-medium">{template.name}</CardTitle>{" "}
                    <Badge variant="outline" className="text-xs">
                      {template.standard}
                    </Badge>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {template.description}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground mt-2">
                    {template.sections.length} sections
                  </p>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Tabs value={statusFilter} onValueChange={setStatusFilter} className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-status-filter">
          {" "}
          <TabsTrigger value="all" data-testid="tab-all">
            All ({allReports.length})
          </TabsTrigger>{" "}
          <TabsTrigger value="draft" data-testid="tab-draft">
            Draft ({draftCount})
          </TabsTrigger>{" "}
          <TabsTrigger value="in-review" data-testid="tab-in-review">
            In Review ({reviewCount})
          </TabsTrigger>{" "}
          <TabsTrigger value="approved" data-testid="tab-approved">
            Approved ({approvedCount})
          </TabsTrigger>{" "}
          <TabsTrigger value="finalized" data-testid="tab-finalized">
            Finalized ({finalizedCount})
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value={statusFilter} className="mt-0">
          {" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Title</TableHead> <TableHead>Standard</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Audit Period</TableHead>{" "}
                  <TableHead>Auditor</TableHead> <TableHead>Last Updated</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredReports.map((report) => (
                  <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <Button
                        variant="link"
                        className="p-0 h-auto text-left justify-start"
                        onClick={() => onSelectReport(report.id)}
                        data-testid={`link-report-${report.id}`}
                      >
                        {" "}
                        <span className="truncate max-w-[280px]">{report.title}</span>{" "}
                      </Button>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className="text-xs"
                        data-testid={`badge-standard-${report.id}`}
                      >
                        {report.standard}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={STATUS_COLORS[report.status] || ""}
                        data-testid={`badge-status-${report.id}`}
                      >
                        {" "}
                        {STATUS_LABELS[report.status] || report.status}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground">
                      {" "}
                      {report.auditPeriodStart && report.auditPeriodEnd
                        ? `${new Date(report.auditPeriodStart).toLocaleDateString()} - ${new Date(report.auditPeriodEnd).toLocaleDateString()}`
                        : "Not set"}
                    </TableCell>{" "}
                    <TableCell className="text-sm">
                      {" "}
                      <div>{report.auditorName || "Not assigned"}</div>{" "}
                      {report.auditorOrg && (
                        <div className="text-xs text-muted-foreground">{report.auditorOrg}</div>
                      )}
                    </TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground">
                      {" "}
                      {report.updatedAt ? new Date(report.updatedAt).toLocaleDateString() : "N/A"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="View details"
                          onClick={() => onSelectReport(report.id)}
                          data-testid={`button-view-report-${report.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit"
                          onClick={() => onSelectReport(report.id)}
                          data-testid={`button-edit-report-${report.id}`}
                        >
                          {" "}
                          <Pencil className="h-4 w-4" />{" "}
                        </Button>{" "}
                        {report.status === "draft" && (
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete"
                            onClick={() => deleteMutation.mutate(report.id)}
                            data-testid={`button-delete-report-${report.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4" />{" "}
                          </Button>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {filteredReports.length === 0 && (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                      {" "}
                      <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                      <p>
                        No reports found
                        {statusFilter !== "all"
                          ? ` with status "${STATUS_LABELS[statusFilter]}"`
                          : ""}
                      </p>{" "}
                      <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => setIsCreateDialogOpen(true)}
                        data-testid="button-create-first-report"
                      >
                        {" "}
                        <Plus className="h-4 w-4 mr-2" />
                        Create Your First Report
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg" data-testid="dialog-create-report">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create New Audit Report</DialogTitle>{" "}
            <DialogDescription>
              Select a template and fill in the report metadata to get started.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Template</Label>{" "}
              <Select value={createForm.templateId} onValueChange={handleTemplateSelect}>
                {" "}
                <SelectTrigger data-testid="select-template">
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Report Title</Label>{" "}
              <Input
                value={createForm.title}
                onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. ISO 27001 Stage 2 Audit Report"
                data-testid="input-report-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Standard</Label>{" "}
              <Select
                value={createForm.standard}
                onValueChange={(v) => setCreateForm((p) => ({ ...p, standard: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-standard">
                  <SelectValue placeholder="Select standard" />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="ISO-27001">ISO 27001</SelectItem>{" "}
                  <SelectItem value="ISO-27701">ISO 27701</SelectItem>{" "}
                  <SelectItem value="EU-AI-ACT">EU AI Act</SelectItem>{" "}
                  <SelectItem value="MILA">MILA Forensic</SelectItem>{" "}
                  <SelectItem value="Combined">Combined</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Scope</Label>{" "}
              <Textarea
                value={createForm.scope}
                onChange={(e) => setCreateForm((p) => ({ ...p, scope: e.target.value }))}
                placeholder="Define the audit scope..."
                data-testid="input-scope"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Audit Period Start</Label>{" "}
                <Input
                  type="date"
                  value={createForm.auditPeriodStart}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, auditPeriodStart: e.target.value }))
                  }
                  data-testid="input-period-start"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Audit Period End</Label>{" "}
                <Input
                  type="date"
                  value={createForm.auditPeriodEnd}
                  onChange={(e) => setCreateForm((p) => ({ ...p, auditPeriodEnd: e.target.value }))}
                  data-testid="input-period-end"
                />{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Auditor Name</Label>{" "}
              <Input
                value={createForm.auditorName}
                onChange={(e) => setCreateForm((p) => ({ ...p, auditorName: e.target.value }))}
                placeholder="Lead auditor name"
                data-testid="input-auditor-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Auditor Organization</Label>{" "}
              <Input
                value={createForm.auditorOrg}
                onChange={(e) => setCreateForm((p) => ({ ...p, auditorOrg: e.target.value }))}
                placeholder="Certification body"
                data-testid="input-auditor-org"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              data-testid="button-submit-create"
            >
              {" "}
              {createMutation.isPending ? "Creating..." : "Create Report"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function ReportEditor({ reportId, onBack }: { reportId: string; onBack: () => void }) {
  const [activeTab, setActiveTab] = useState("sections");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [isFindingDialogOpen, setIsFindingDialogOpen] = useState(false);
  const [isSectionDialogOpen, setIsSectionDialogOpen] = useState(false);
  const [isFinalizeDialogOpen, setIsFinalizeDialogOpen] = useState(false);
  const [exportData, setExportData] = useState<any>(null);
  const [editingFinding, setEditingFinding] = useState<ReportFinding | null>(null);
  const [editingSectionContent, setEditingSectionContent] = useState<string>("");
  const [findingForm, setFindingForm] = useState({
    type: "observation",
    clauseRef: "",
    controlRef: "",
    evidence: "",
    recommendation: "",
    riskRating: "medium",
    status: "open",
  });
  const { toast } = useToast();

  const {
    data: reportResponse,
    isLoading,
    isError,
  } = useQuery<ApiResponse<FullReport>>({
    queryKey: ["/api/audit-reports", reportId],
  });

  const report = reportResponse?.data;
  const reportSections = report?.sections || [];
  const reportFindings = report?.findings || [];
  const reportAssessments = report?.controlAssessments || [];

  const selectedSection =
    reportSections.find((s) => s.id === selectedSectionId) || reportSections[0] || null;

  const updateReportMutation = useMutation({
    mutationFn: (data: Partial<AuditReport>) =>
      apiRequest("PATCH", `/api/audit-reports/${reportId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports", reportId] });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports"] });
      toast({ title: "Report updated successfully" });
    },
    onError: () => toast({ title: "Failed to update report", variant: "destructive" }),
  });

  const updateSectionMutation = useMutation({
    mutationFn: ({ sectionId, content }: { sectionId: string; content: any }) =>
      apiRequest("PATCH", `/api/audit-reports/${reportId}/sections/${sectionId}`, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports", reportId] });
      setIsSectionDialogOpen(false);
      toast({ title: "Section updated successfully" });
    },
    onError: () => toast({ title: "Failed to update section", variant: "destructive" }),
  });

  const createFindingMutation = useMutation({
    mutationFn: (data: typeof findingForm) =>
      apiRequest("POST", `/api/audit-reports/${reportId}/findings`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports", reportId] });
      setIsFindingDialogOpen(false);
      resetFindingForm();
      toast({ title: "Finding added successfully" });
    },
    onError: () => toast({ title: "Failed to add finding", variant: "destructive" }),
  });

  const updateFindingMutation = useMutation({
    mutationFn: ({ findingId, data }: { findingId: string; data: typeof findingForm }) =>
      apiRequest("PATCH", `/api/audit-reports/${reportId}/findings/${findingId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports", reportId] });
      setIsFindingDialogOpen(false);
      setEditingFinding(null);
      resetFindingForm();
      toast({ title: "Finding updated successfully" });
    },
    onError: () => toast({ title: "Failed to update finding", variant: "destructive" }),
  });

  const aiExportPdfMutation = useMutation({
    mutationFn: (reportType: "mila" | "eu-ai-act") =>
      fetch("/api/ai-governance/reporting/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportType }),
      }),
    onSuccess: async (res) => {
      if (!res.ok) throw new Error("Failed to generate PDF");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const reportType =
        report?.standard === "MILA" ? "MILA_Forensic_Report" : "EU_AI_Act_Readiness";
      a.download = `HALOGATE_${reportType}_${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      toast({ title: "Premium PDF generated successfully" });
    },
    onError: () => toast({ title: "Failed to generate premium AI report", variant: "destructive" }),
  });

  const exportMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/audit-reports/${reportId}/export`),
    onSuccess: async (res) => {
      const result = await res.json();
      setExportData(result?.data || result);
      setActiveTab("export");
      toast({ title: "Export generated successfully" });
    },
    onError: () => toast({ title: "Failed to export report", variant: "destructive" }),
  });

  const finalizeMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", `/api/audit-reports/${reportId}/finalize`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports", reportId] });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-reports"] });
      setIsFinalizeDialogOpen(false);
      toast({ title: "Report finalized successfully" });
    },
    onError: () => toast({ title: "Failed to finalize report", variant: "destructive" }),
  });

  const resetFindingForm = () => {
    setFindingForm({
      type: "observation",
      clauseRef: "",
      controlRef: "",
      evidence: "",
      recommendation: "",
      riskRating: "medium",
      status: "open",
    });
  };

  const handleEditFinding = (finding: ReportFinding) => {
    setEditingFinding(finding);
    setFindingForm({
      type: finding.type,
      clauseRef: finding.clauseRef,
      controlRef: finding.controlRef,
      description: finding.description,
      evidence: finding.evidence,
      recommendation: finding.recommendation,
      riskRating: finding.riskRating,
      status: finding.status,
    });
    setIsFindingDialogOpen(true);
  };

  const handleSubmitFinding = () => {
    if (editingFinding) {
      updateFindingMutation.mutate({ findingId: editingFinding.id, data: findingForm });
    } else {
      createFindingMutation.mutate(findingForm);
    }
  };

  const handleEditSection = (section: ReportSection) => {
    setSelectedSectionId(section.id);
    setEditingSectionContent(
      typeof section.content === "string"
        ? section.content
        : JSON.stringify(section.content, null, 2),
    );
    setIsSectionDialogOpen(true);
  };

  const handleSaveSection = () => {
    if (!selectedSectionId) return;
    let parsedContent: any;
    try {
      parsedContent = JSON.parse(editingSectionContent);
    } catch {
      parsedContent = { text: editingSectionContent };
    }
    updateSectionMutation.mutate({ sectionId: selectedSectionId, content: parsedContent });
  };

  if (isLoading || !report) {
    return (
      <div className="container mx-auto space-y-6" data-testid="loading-editor">
        {" "}
        <Skeleton className="h-9 w-32" /> <Skeleton className="h-10 w-96" />{" "}
        <div className="flex gap-6">
          {" "}
          <Skeleton className="h-[500px] w-64" /> <Skeleton className="h-[500px] flex-1" />{" "}
        </div>{" "}
      </div>
    );
  }

  const isFinalized = report.status === "finalized";

  return (
    <div className="container mx-auto space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="flex flex-wrap items-center gap-3">
          {" "}
          <Button variant="outline" onClick={onBack} data-testid="button-back-to-list">
            {" "}
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Reports
          </Button>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center gap-2">
          {" "}
          {!isFinalized && (
            <Button
              variant="outline"
              onClick={() => updateReportMutation.mutate({ status: "in-review" })}
              disabled={updateReportMutation.isPending}
              data-testid="button-submit-review"
            >
              {" "}
              <Eye className="h-4 w-4 mr-2" />
              Submit for Review
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            data-testid="button-export"
          >
            {" "}
            <Download className="h-4 w-4 mr-2" />
            {exportMutation.isPending ? "Exporting..." : "Export"}
          </Button>{" "}
          {!isFinalized && (
            <Button
              variant="default"
              onClick={() => setIsFinalizeDialogOpen(true)}
              data-testid="button-finalize"
            >
              {" "}
              <Lock className="h-4 w-4 mr-2" />
              Finalize
            </Button>
          )}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-wrap items-start justify-between gap-4">
            {" "}
            <div className="flex flex-col gap-1 min-w-0">
              {" "}
              <CardTitle className="text-xl" data-testid="report-title">
                {report.title}
              </CardTitle>{" "}
              <CardDescription data-testid="report-scope">
                {" "}
                {report.scope || "No scope defined"}
              </CardDescription>{" "}
            </div>{" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Badge
                variant="outline"
                className={STATUS_COLORS[report.status] || ""}
                data-testid="badge-report-status"
              >
                {" "}
                {STATUS_LABELS[report.status] || report.status}
              </Badge>{" "}
              <Badge variant="outline" data-testid="badge-report-standard">
                {report.standard}
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Auditor:</span>{" "}
              <p className="font-medium" data-testid="text-auditor">
                {report.auditorName || "Not assigned"}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Organization:</span>{" "}
              <p className="font-medium" data-testid="text-auditor-org">
                {report.auditorOrg || "N/A"}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Audit Period:</span>{" "}
              <p className="font-medium" data-testid="text-audit-period">
                {" "}
                {report.auditPeriodStart && report.auditPeriodEnd
                  ? `${new Date(report.auditPeriodStart).toLocaleDateString()} - ${new Date(report.auditPeriodEnd).toLocaleDateString()}`
                  : "Not set"}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Overall Rating:</span>{" "}
              <p className="font-medium" data-testid="text-overall-rating">
                {formatLabel(report.overallRating)}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
      </Card>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-editor">
          {" "}
          <TabsTrigger value="sections" data-testid="tab-sections">
            {" "}
            <ClipboardList className="h-4 w-4 mr-1" />
            Sections
          </TabsTrigger>{" "}
          <TabsTrigger value="findings" data-testid="tab-findings">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-1" />
            Findings ({reportFindings.length})
          </TabsTrigger>{" "}
          <TabsTrigger value="assessments" data-testid="tab-assessments">
            {" "}
            <Shield className="h-4 w-4 mr-1" />
            Control Assessments ({reportAssessments.length})
          </TabsTrigger>{" "}
          <TabsTrigger value="preview" data-testid="tab-preview">
            {" "}
            <Eye className="h-4 w-4 mr-1" />
            Preview
          </TabsTrigger>{" "}
          <TabsTrigger value="export" data-testid="tab-export">
            {" "}
            <Download className="h-4 w-4 mr-1" />
            Export
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="sections" className="mt-0">
          {" "}
          <div className="flex gap-6">
            {" "}
            <Card className="w-64 shrink-0">
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <CardTitle className="text-sm">Report Sections</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="p-2">
                {" "}
                <div className="space-y-1">
                  {" "}
                  {reportSections.map((section) => (
                    <Button
                      key={section.id}
                      variant={selectedSection?.id === section.id ? "secondary" : "ghost"}
                      className="w-full justify-start text-sm"
                      onClick={() => setSelectedSectionId(section.id)}
                      data-testid={`button-section-nav-${section.id}`}
                    >
                      {" "}
                      <span className="text-xs text-muted-foreground mr-2">
                        {section.order}.
                      </span>{" "}
                      <span className="truncate">{section.title}</span>{" "}
                    </Button>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="flex-1 min-w-0">
              {" "}
              {selectedSection ? (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg" data-testid="text-section-title">
                          {selectedSection.title}
                        </CardTitle>{" "}
                        <CardDescription>
                          Section {selectedSection.order} -{" "}
                          {formatLabel(selectedSection.sectionType)}
                        </CardDescription>{" "}
                      </div>{" "}
                      {!isFinalized && (
                        <Button
                          variant="outline"
                          onClick={() => handleEditSection(selectedSection)}
                          data-testid="button-edit-section"
                        >
                          {" "}
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      )}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <SectionContentViewer
                      content={selectedSection.content}
                      sectionType={selectedSection.sectionType}
                    />{" "}
                  </CardContent>{" "}
                </Card>
              ) : (
                <Card>
                  {" "}
                  <CardContent className="py-12 text-center text-muted-foreground">
                    {" "}
                    <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                    <p>Select a section from the sidebar to view its content</p>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </div>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="findings" className="mt-0">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg">Audit Findings</CardTitle>{" "}
                {!isFinalized && (
                  <Button
                    onClick={() => {
                      setEditingFinding(null);
                      resetFindingForm();
                      setIsFindingDialogOpen(true);
                    }}
                    data-testid="button-add-finding"
                  >
                    {" "}
                    <Plus className="h-4 w-4 mr-2" />
                    Add Finding
                  </Button>
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Type</TableHead> <TableHead>Clause</TableHead>{" "}
                    <TableHead>Control</TableHead> <TableHead>Description</TableHead>{" "}
                    <TableHead>Risk</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {reportFindings.map((finding) => (
                    <TableRow key={finding.id} data-testid={`row-finding-${finding.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={FINDING_TYPE_COLORS[finding.type] || ""}
                          data-testid={`badge-finding-type-${finding.id}`}
                        >
                          {" "}
                          {formatLabel(finding.type)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell
                        className="text-sm font-medium"
                        data-testid={`text-clause-${finding.id}`}
                      >
                        {finding.clauseRef}
                      </TableCell>{" "}
                      <TableCell className="text-sm" data-testid={`text-control-${finding.id}`}>
                        {finding.controlRef}
                      </TableCell>{" "}
                      <TableCell
                        className="max-w-[250px] truncate text-sm"
                        data-testid={`text-description-${finding.id}`}
                      >
                        {finding.description}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={RISK_COLORS[finding.riskRating] || ""}
                          data-testid={`badge-risk-${finding.id}`}
                        >
                          {" "}
                          {formatLabel(finding.riskRating)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={
                            finding.status === "resolved"
                              ? "bg-green-500/10 text-green-700 dark:text-green-400"
                              : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
                          }
                          data-testid={`badge-finding-status-${finding.id}`}
                        >
                          {" "}
                          {formatLabel(finding.status)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit finding"
                            onClick={() => handleEditFinding(finding)}
                            disabled={isFinalized}
                            data-testid={`button-edit-finding-${finding.id}`}
                          >
                            {" "}
                            <Pencil className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {reportFindings.length === 0 && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        {" "}
                        <AlertTriangle className="h-6 w-6 mx-auto mb-2 opacity-50" /> No findings
                        recorded
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="assessments" className="mt-0">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg">Control Assessments</CardTitle>{" "}
                <div className="flex flex-wrap items-center gap-2">
                  {" "}
                  <Badge
                    variant="outline"
                    className="bg-green-500/10 text-green-700 dark:text-green-400"
                  >
                    {" "}
                    {
                      reportAssessments.filter((a) => a.assessmentResult === "conforming").length
                    }{" "}
                    Conforming
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-orange-500/10 text-orange-700 dark:text-orange-400"
                  >
                    {" "}
                    {
                      reportAssessments.filter((a) => a.assessmentResult.includes("nonconformity"))
                        .length
                    }{" "}
                    Nonconformities
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Control ID</TableHead> <TableHead>Control Name</TableHead>{" "}
                    <TableHead>Clause</TableHead> <TableHead>Result</TableHead>{" "}
                    <TableHead>Evidence Reviewed</TableHead>{" "}
                    <TableHead>Auditor Notes</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {reportAssessments.map((assessment) => (
                    <TableRow key={assessment.id} data-testid={`row-assessment-${assessment.id}`}>
                      {" "}
                      <TableCell
                        className="font-medium text-sm"
                        data-testid={`text-control-id-${assessment.id}`}
                      >
                        {assessment.controlId}
                      </TableCell>{" "}
                      <TableCell
                        className="text-sm"
                        data-testid={`text-control-name-${assessment.id}`}
                      >
                        {assessment.controlName}
                      </TableCell>{" "}
                      <TableCell className="text-sm">{assessment.clauseRef}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={ASSESSMENT_COLORS[assessment.assessmentResult] || ""}
                          data-testid={`badge-assessment-${assessment.id}`}
                        >
                          {" "}
                          {formatLabel(assessment.assessmentResult)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                        {assessment.evidenceReviewed}
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                        {assessment.auditorNotes}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {reportAssessments.length === 0 && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        {" "}
                        <Shield className="h-6 w-6 mx-auto mb-2 opacity-50" /> No control
                        assessments recorded
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="preview" className="mt-0">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Report Preview</CardTitle>{" "}
              <CardDescription>
                Full preview of the audit report content — review all sections before finalizing and
                exporting
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6" data-testid="preview-content">
              {" "}
              <div className="border-b pb-4">
                {" "}
                <h2 className="text-xl font-bold mb-2">{report.title}</h2>{" "}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {" "}
                  <div>
                    <span className="text-muted-foreground">Standard:</span> {report.standard}
                  </div>{" "}
                  <div>
                    <span className="text-muted-foreground">Status:</span>{" "}
                    {STATUS_LABELS[report.status]}
                  </div>{" "}
                  <div>
                    <span className="text-muted-foreground">Auditor:</span> {report.auditorName} (
                    {report.auditorOrg})
                  </div>{" "}
                  <div>
                    <span className="text-muted-foreground">Period:</span> {report.auditPeriodStart}{" "}
                    to {report.auditPeriodEnd}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {reportSections.map((section) => (
                <div
                  key={section.id}
                  className="border-b pb-4 last:border-b-0"
                  data-testid={`preview-section-${section.id}`}
                >
                  {" "}
                  <h3 className="text-lg font-semibold mb-2">
                    {section.order}. {section.title}
                  </h3>{" "}
                  <SectionContentViewer
                    content={section.content}
                    sectionType={section.sectionType}
                  />{" "}
                </div>
              ))}
              {reportFindings.length > 0 && (
                <div className="border-b pb-4">
                  {" "}
                  <h3 className="text-lg font-semibold mb-2">Findings Summary</h3>{" "}
                  <div className="space-y-3">
                    {" "}
                    {reportFindings.map((f) => (
                      <div key={f.id} className="p-3 rounded-md border">
                        {" "}
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          {" "}
                          <Badge variant="outline" className={FINDING_TYPE_COLORS[f.type] || ""}>
                            {formatLabel(f.type)}
                          </Badge>{" "}
                          <Badge variant="outline" className={RISK_COLORS[f.riskRating] || ""}>
                            {formatLabel(f.riskRating)}
                          </Badge>{" "}
                          <span className="text-sm font-medium">
                            {f.clauseRef} - {f.controlRef}
                          </span>{" "}
                        </div>{" "}
                        <p className="text-sm">{f.description}</p>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>
              )}
              {report.conclusion && (
                <div>
                  {" "}
                  <h3 className="text-lg font-semibold mb-2">Conclusion</h3>{" "}
                  <p className="text-sm">{report.conclusion}</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="export" className="mt-0">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="text-lg">Export Report</CardTitle>{" "}
                  <CardDescription>
                    Generate and download the report in your preferred format for distribution to
                    auditors and stakeholders
                  </CardDescription>{" "}
                </div>{" "}
                <Button
                  onClick={() => exportMutation.mutate()}
                  disabled={exportMutation.isPending}
                  data-testid="button-generate-export"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" />
                  {exportMutation.isPending ? "Generating..." : "Generate Export"}
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {exportData ? (
                <div className="space-y-4">
                  {" "}
                  <div className="flex flex-wrap items-center gap-2">
                    {" "}
                    <Badge
                      variant="outline"
                      className="bg-green-500/10 text-green-700 dark:text-green-400"
                    >
                      {" "}
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Export Ready
                    </Badge>{" "}
                    <Button
                      variant="outline"
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                          type: "application/json",
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `audit-report-${reportId}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      data-testid="button-download-json"
                    >
                      {" "}
                      <Download className="h-4 w-4 mr-2" />
                      Download JSON
                    </Button>{" "}
                  </div>{" "}
                  <pre
                    className="bg-muted/50 p-4 rounded-md overflow-auto max-h-[500px] text-xs font-mono"
                    data-testid="export-preview"
                  >
                    {" "}
                    {JSON.stringify(exportData, null, 2)}
                  </pre>{" "}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-12 space-y-4">
                  <Download className="h-8 w-8 mx-auto opacity-50" />
                  <p>Click "Generate Export" to create a downloadable report</p>
                  {(report.standard === "EU-AI-ACT" || report.standard === "MILA") && (
                    <div className="pt-4 border-t w-full max-w-md">
                      <p className="text-sm font-medium text-foreground mb-4">
                        Boardroom-Grade AI Governance Export
                      </p>
                      <Button
                        variant="default"
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg"
                        onClick={() =>
                          aiExportPdfMutation.mutate(
                            report.standard === "MILA" ? "mila" : "eu-ai-act",
                          )
                        }
                        disabled={aiExportPdfMutation.isPending}
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        {aiExportPdfMutation.isPending
                          ? "Generating Premium PDF..."
                          : `Generate Premium ${report.standard} PDF Report`}
                      </Button>
                      <p className="text-[10px] mt-2 opacity-70">
                        Forensic-level certification included. Optimized for executive review.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isSectionDialogOpen} onOpenChange={setIsSectionDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl" data-testid="dialog-edit-section">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Edit Section: {selectedSection?.title}</DialogTitle>{" "}
            <DialogDescription>
              Edit the section content in JSON format. For simple text, just type your content.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <Textarea
              value={editingSectionContent}
              onChange={(e) => setEditingSectionContent(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
              data-testid="textarea-section-content"
            />{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsSectionDialogOpen(false)}
              data-testid="button-cancel-section"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSaveSection}
              disabled={updateSectionMutation.isPending}
              data-testid="button-save-section"
            >
              {" "}
              {updateSectionMutation.isPending ? "Saving..." : "Save Section"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isFindingDialogOpen} onOpenChange={setIsFindingDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg" data-testid="dialog-finding-form">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingFinding ? "Edit Finding" : "Add Finding"}</DialogTitle>{" "}
            <DialogDescription>
              Record an audit finding with details and recommendations.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Finding Type</Label>{" "}
              <Select
                value={findingForm.type}
                onValueChange={(v) => setFindingForm((p) => ({ ...p, type: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-finding-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="major-nonconformity">Major Nonconformity</SelectItem>{" "}
                  <SelectItem value="minor-nonconformity">Minor Nonconformity</SelectItem>{" "}
                  <SelectItem value="observation">Observation</SelectItem>{" "}
                  <SelectItem value="opportunity">Opportunity for Improvement</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Clause Reference</Label>{" "}
                <Input
                  value={findingForm.clauseRef}
                  onChange={(e) => setFindingForm((p) => ({ ...p, clauseRef: e.target.value }))}
                  placeholder="e.g. A.5.19"
                  data-testid="input-clause-ref"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Control Reference</Label>{" "}
                <Input
                  value={findingForm.controlRef}
                  onChange={(e) => setFindingForm((p) => ({ ...p, controlRef: e.target.value }))}
                  placeholder="e.g. Supplier Relationships"
                  data-testid="input-control-ref"
                />{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Description</Label>{" "}
              <Textarea
                value={findingForm.description}
                onChange={(e) => setFindingForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe the finding..."
                data-testid="input-finding-description"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Evidence</Label>{" "}
              <Textarea
                value={findingForm.evidence}
                onChange={(e) => setFindingForm((p) => ({ ...p, evidence: e.target.value }))}
                placeholder="Evidence observed..."
                data-testid="input-finding-evidence"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Recommendation</Label>{" "}
              <Textarea
                value={findingForm.recommendation}
                onChange={(e) => setFindingForm((p) => ({ ...p, recommendation: e.target.value }))}
                placeholder="Recommended corrective action..."
                data-testid="input-finding-recommendation"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Risk Rating</Label>{" "}
                <Select
                  value={findingForm.riskRating}
                  onValueChange={(v) => setFindingForm((p) => ({ ...p, riskRating: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-risk-rating">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="critical">Critical</SelectItem>{" "}
                    <SelectItem value="high">High</SelectItem>{" "}
                    <SelectItem value="medium">Medium</SelectItem>{" "}
                    <SelectItem value="low">Low</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Status</Label>{" "}
                <Select
                  value={findingForm.status}
                  onValueChange={(v) => setFindingForm((p) => ({ ...p, status: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-finding-status">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="open">Open</SelectItem>{" "}
                    <SelectItem value="resolved">Resolved</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setIsFindingDialogOpen(false);
                setEditingFinding(null);
              }}
              data-testid="button-cancel-finding"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmitFinding}
              disabled={createFindingMutation.isPending || updateFindingMutation.isPending}
              data-testid="button-submit-finding"
            >
              {" "}
              {createFindingMutation.isPending || updateFindingMutation.isPending
                ? "Saving..."
                : editingFinding
                  ? "Update Finding"
                  : "Add Finding"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isFinalizeDialogOpen} onOpenChange={setIsFinalizeDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-finalize">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Finalize Report</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Are you sure you want to finalize this report? Once finalized, the report cannot be
              modified. This action is irreversible.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="p-4 rounded-md border border-yellow-500/30 bg-yellow-500/5">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />{" "}
              <div className="text-sm">
                {" "}
                <p className="font-medium text-yellow-700 dark:text-yellow-400">Warning</p>{" "}
                <p className="text-muted-foreground mt-1">
                  Finalizing will lock the report and all its
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsFinalizeDialogOpen(false)}
              data-testid="button-cancel-finalize"
            >
              Cancel
            </Button>{" "}
            <Button
              variant="destructive"
              onClick={() => finalizeMutation.mutate()}
              disabled={finalizeMutation.isPending}
              data-testid="button-confirm-finalize"
            >
              {" "}
              <Lock className="h-4 w-4 mr-2" />
              {finalizeMutation.isPending ? "Finalizing..." : "Finalize Report"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function SectionContentViewer({ content, sectionType }: { content: any; sectionType: string }) {
  if (!content || (typeof content === "object" && Object.keys(content).length === 0)) {
    return <p className="text-muted-foreground italic">is empty</p>;
  }

  if (typeof content === "string") {
    return <p className="text-sm whitespace-pre-wrap">{content}</p>;
  }

  if (content.text) {
    return <p className="text-sm whitespace-pre-wrap">{content.text}</p>;
  }

  const renderValue = (value: any, key: string): JSX.Element | null => {
    if (Array.isArray(value)) {
      return (
        <div key={key} className="space-y-1">
          {" "}
          <p className="text-sm font-medium">{formatLabel(key)}</p>{" "}
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
            {" "}
            {value.map((item, i) => (
              <li key={i}>{String(item)}</li>
            ))}
          </ul>{" "}
        </div>
      );
    }
    if (typeof value === "object" && value !== null) {
      return (
        <div key={key} className="space-y-1">
          {" "}
          <p className="text-sm font-medium">{formatLabel(key)}</p>{" "}
          <div className="pl-4 border-l-2 border-muted space-y-2">
            {" "}
            {Object.entries(value).map(([k, v]) => renderValue(v, k))}
          </div>{" "}
        </div>
      );
    }
    return (
      <div key={key} className="space-y-0.5">
        {" "}
        <p className="text-sm font-medium">{formatLabel(key)}</p>{" "}
        <p className="text-sm text-muted-foreground">{String(value)}</p>{" "}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {" "}
      {Object.entries(content).map(([key, value]) => renderValue(value, key))}
    </div>
  );
}
