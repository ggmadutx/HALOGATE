import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Lock,
  Send,
  FileCode,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Eye,
  PenTool,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  Key,
  Shield,
} from "lucide-react";
import { format } from "date-fns";
import type { SovereignReport, SovereignReportAuditLog, ByokClientKey, ReportSignature } from "@shared/schema";

const REPORT_TYPES = [
  { value: "esma_esef", label: "ESMA ESEF" },
  { value: "mica_white_paper", label: "MiCA White Paper" },
  { value: "dora_resilience", label: "DORA Resilience" },
  { value: "vasp_registration", label: "VASP Registration" },
  { value: "travel_rule", label: "Travel Rule" },
  { value: "carf_dac8", label: "CARF DAC8" },
  { value: "nca_passport", label: "NCA Passport" },
  { value: "market_abuse", label: "Market Abuse" },
];

const REPORTING_PERIODS = [
  { value: "annual", label: "Annual" },
  { value: "semi-annual", label: "Semi-Annual" },
  { value: "quarterly", label: "Quarterly" },
];

function StatusBadge({ status }: { status: SovereignReport["status"] }) {
  const config: Record<NonNullable<SovereignReport["status"]>, { label: string; className: string }> = {
    draft: { label: "Draft", className: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
    pending_validation: { label: "Pending Validation", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
    validation_failed: { label: "Validation Failed", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
    validated: { label: "Validated", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
    pending_signature: { label: "Pending Signature", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
    signed: { label: "Signed", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    submitted: { label: "Submitted", className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
    accepted: { label: "Accepted", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    rejected: { label: "Rejected", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
    archived: { label: "Archived", className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  };
  const { label, className } = config[status || "draft"];
  return (
    <Badge className={className} data-testid={`badge-status-${status}`}>
      {label}
    </Badge>
  );
}

function ReportTypeBadge({ type }: { type: SovereignReport["reportType"] }) {
  const typeInfo = REPORT_TYPES.find(t => t.value === type) || { value: type, label: type };
  return (
    <Badge variant="outline" data-testid={`badge-type-${type}`}>
      {typeInfo.label}
    </Badge>
  );
}

interface ReportWithDetails extends SovereignReport {
  auditLog?: SovereignReportAuditLog[];
  signatures?: ReportSignature[];
}

export default function SovereignReporting() {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [detailsPanelOpen, setDetailsPanelOpen] = useState(false);
  const [newReportData, setNewReportData] = useState({
    title: "",
    reportType: "esma_esef",
    fiscalYear: new Date().getFullYear().toString(),
    reportingPeriod: "annual",
    byokKeyId: "",
  });

  const { data: reports = [], isLoading: reportsLoading } = useQuery<SovereignReport[]>({
    queryKey: ["/api/sovereign-reports"],
  });

  const { data: byokKeys = [], isLoading: keysLoading } = useQuery<ByokClientKey[]>({
    queryKey: ["/api/byok/keys"],
  });

  const { data: reportDetails, isLoading: detailsLoading } = useQuery<ReportWithDetails>({
    queryKey: ["/api/sovereign-reports", selectedReportId],
    enabled: selectedReportId !== null,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newReportData) => {
      return apiRequest("POST", "/api/sovereign-reports", {
        ...data,
        byokKeyId: data.byokKeyId ? parseInt(data.byokKeyId) : undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports"] });
      setCreateDialogOpen(false);
      setNewReportData({
        title: "",
        reportType: "esma_esef",
        fiscalYear: new Date().getFullYear().toString(),
        reportingPeriod: "annual",
        byokKeyId: "",
      });
      toast({ title: "Report Created", description: "Sovereign report has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Creation Failed", description: error.message, variant: "destructive" });
    },
  });

  const generateIxbrlMutation = useMutation({
    mutationFn: async (reportId: number) => {
      return apiRequest("POST", `/api/sovereign-reports/${reportId}/generate-ixbrl`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports"] });
      if (selectedReportId) {
        queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports", selectedReportId] });
      }
      toast({ title: "iXBRL Generated", description: "iXBRL content has been generated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Generation Failed", description: error.message, variant: "destructive" });
    },
  });

  const encryptMutation = useMutation({
    mutationFn: async (reportId: number) => {
      return apiRequest("POST", `/api/sovereign-reports/${reportId}/encrypt`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports"] });
      if (selectedReportId) {
        queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports", selectedReportId] });
      }
      toast({ title: "Report Encrypted", description: "Report has been encrypted with your BYOK key." });
    },
    onError: (error: Error) => {
      toast({ title: "Encryption Failed", description: error.message, variant: "destructive" });
    },
  });

  const signMutation = useMutation({
    mutationFn: async (reportId: number) => {
      return apiRequest("POST", `/api/sovereign-reports/${reportId}/sign`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports"] });
      if (selectedReportId) {
        queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports", selectedReportId] });
      }
      toast({ title: "Report Signed", description: "Digital signature has been applied to the report." });
    },
    onError: (error: Error) => {
      toast({ title: "Signing Failed", description: error.message, variant: "destructive" });
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (reportId: number) => {
      return apiRequest("POST", `/api/sovereign-reports/${reportId}/submit`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports"] });
      if (selectedReportId) {
        queryClient.invalidateQueries({ queryKey: ["/api/sovereign-reports", selectedReportId] });
      }
      toast({ title: "Report Submitted", description: "Report has been submitted to the regulatory authority." });
    },
    onError: (error: Error) => {
      toast({ title: "Submission Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleViewDetails = (reportId: number) => {
    setSelectedReportId(reportId);
    setDetailsPanelOpen(true);
  };

  const stats = {
    total: reports.length,
    draft: reports.filter(r => r.status === "draft").length,
    validated: reports.filter(r => r.status === "validated").length,
    signed: reports.filter(r => r.status === "signed").length,
    submitted: reports.filter(r => r.status === "submitted").length,
  };

  const activeKeys = byokKeys.filter(k => k.status === "active");

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
              ESMA/ESEF Sovereign Reporting
            </h1>
            <p className="text-muted-foreground">
              Generate and submit regulatory reports with encryption key sovereignty. Your BYOK keys ensure complete control over sensitive data.
            </p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-report">
                <Plus className="h-4 w-4 mr-1" />
                Create Report
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Sovereign Report</DialogTitle>
                <DialogDescription>
                  Initialize a new regulatory report with optional BYOK encryption key binding.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Report Title</Label>
                  <Input
                    id="title"
                    value={newReportData.title}
                    onChange={(e) => setNewReportData({ ...newReportData, title: e.target.value })}
                    placeholder="e.g., Annual ESEF Report 2025"
                    data-testid="input-report-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Report Type</Label>
                  <Select
                    value={newReportData.reportType}
                    onValueChange={(v) => setNewReportData({ ...newReportData, reportType: v })}
                  >
                    <SelectTrigger data-testid="select-report-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fiscalYear">Fiscal Year</Label>
                  <Input
                    id="fiscalYear"
                    value={newReportData.fiscalYear}
                    onChange={(e) => setNewReportData({ ...newReportData, fiscalYear: e.target.value })}
                    placeholder="2025"
                    data-testid="input-fiscal-year"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Reporting Period</Label>
                  <Select
                    value={newReportData.reportingPeriod}
                    onValueChange={(v) => setNewReportData({ ...newReportData, reportingPeriod: v })}
                  >
                    <SelectTrigger data-testid="select-reporting-period">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORTING_PERIODS.map((period) => (
                        <SelectItem key={period.value} value={period.value}>
                          {period.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>BYOK Encryption Key</Label>
                  <Select
                    value={newReportData.byokKeyId}
                    onValueChange={(v) => setNewReportData({ ...newReportData, byokKeyId: v })}
                  >
                    <SelectTrigger data-testid="select-byok-key">
                      <SelectValue placeholder="Select a BYOK key (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No encryption key</SelectItem>
                      {keysLoading ? (
                        <SelectItem value="loading" disabled>Loading keys...</SelectItem>
                      ) : activeKeys.length === 0 ? (
                        <SelectItem value="no-keys-available" disabled>No active BYOK keys available</SelectItem>
                      ) : (
                        activeKeys.map((key) => (
                          <SelectItem key={key.id} value={key.id.toString()}>
                            {key.keyAlias || `Key ${key.id}`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Bind a BYOK key for sovereign encryption of report data.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => createMutation.mutate(newReportData)}
                  disabled={!newReportData.title || createMutation.isPending}
                  data-testid="button-submit-create"
                >
                  {createMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4 mr-1" />
                  )}
                  Create Report
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-total-reports">
                  {stats.total}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Draft</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-draft-count">
                  {stats.draft}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Validated</CardTitle>
              <CheckCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-validated-count">
                  {stats.validated}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Signed</CardTitle>
              <PenTool className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-signed-count">
                  {stats.signed}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Submitted</CardTitle>
              <Send className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-submitted-count">
                  {stats.submitted}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Sovereign Reports
            </CardTitle>
            <CardDescription>
              Regulatory reports with BYOK encryption key sovereignty
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reportsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">No sovereign reports yet</p>
                <p className="text-sm">Create your first report to get started with regulatory compliance.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Fiscal Year</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
                      <TableCell className="font-medium" data-testid={`text-report-title-${report.id}`}>
                        {report.title}
                      </TableCell>
                      <TableCell>
                        <ReportTypeBadge type={report.reportType} />
                      </TableCell>
                      <TableCell data-testid={`text-fiscal-year-${report.id}`}>
                        {report.fiscalYear || "-"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={report.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground" data-testid={`text-created-${report.id}`}>
                        {report.createdAt ? format(new Date(report.createdAt), "MMM d, yyyy") : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${report.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleViewDetails(report.id)}
                              data-testid={`menu-view-${report.id}`}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => generateIxbrlMutation.mutate(report.id)}
                              disabled={generateIxbrlMutation.isPending}
                              data-testid={`menu-generate-ixbrl-${report.id}`}
                            >
                              <FileCode className="h-4 w-4 mr-2" />
                              Generate iXBRL
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => encryptMutation.mutate(report.id)}
                              disabled={!report.byokKeyId || encryptMutation.isPending}
                              data-testid={`menu-encrypt-${report.id}`}
                            >
                              <Lock className="h-4 w-4 mr-2" />
                              Encrypt
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => signMutation.mutate(report.id)}
                              disabled={report.status !== "pending_signature" && report.status !== "validated" || signMutation.isPending}
                              data-testid={`menu-sign-${report.id}`}
                            >
                              <PenTool className="h-4 w-4 mr-2" />
                              Sign
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => submitMutation.mutate(report.id)}
                              disabled={report.status !== "signed" || submitMutation.isPending}
                              data-testid={`menu-submit-${report.id}`}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Submit
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {selectedReportId && (
          <Collapsible open={detailsPanelOpen} onOpenChange={setDetailsPanelOpen}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Report Details
                    </CardTitle>
                    <ChevronRight className={`h-5 w-5 transition-transform ${detailsPanelOpen ? "rotate-90" : ""}`} />
                  </div>
                  <CardDescription>
                    View report metadata, iXBRL content, signatures, and audit log
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-6">
                  {detailsLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-32 w-full" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  ) : reportDetails ? (
                    <>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Metadata</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Title</span>
                              <span className="text-sm font-medium" data-testid="text-detail-title">{reportDetails.title}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Type</span>
                              <ReportTypeBadge type={reportDetails.reportType} />
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Status</span>
                              <StatusBadge status={reportDetails.status} />
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Fiscal Year</span>
                              <span className="text-sm" data-testid="text-detail-fiscal-year">{reportDetails.fiscalYear || "-"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Reporting Period</span>
                              <span className="text-sm" data-testid="text-detail-period">{reportDetails.reportingPeriod || "-"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Taxonomy Version</span>
                              <span className="text-sm font-mono" data-testid="text-detail-taxonomy">{reportDetails.taxonomyVersion || "-"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Encryption & Signature</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">BYOK Key</span>
                              {reportDetails.byokKeyId ? (
                                <Badge variant="outline" className="flex items-center gap-1">
                                  <Key className="h-3 w-3" />
                                  Key #{reportDetails.byokKeyId}
                                </Badge>
                              ) : (
                                <span className="text-sm text-muted-foreground">Not bound</span>
                              )}
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Signed At</span>
                              <span className="text-sm" data-testid="text-detail-signed-at">
                                {reportDetails.signedAt ? format(new Date(reportDetails.signedAt), "MMM d, yyyy HH:mm") : "-"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Signed By</span>
                              <span className="text-sm" data-testid="text-detail-signed-by">{reportDetails.signedBy || "-"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Submitted At</span>
                              <span className="text-sm" data-testid="text-detail-submitted-at">
                                {reportDetails.submittedAt ? format(new Date(reportDetails.submittedAt), "MMM d, yyyy HH:mm") : "-"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Submitted To</span>
                              <span className="text-sm" data-testid="text-detail-submitted-to">{reportDetails.submittedTo || "-"}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {reportDetails.ixbrlContent && (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <FileCode className="h-4 w-4" />
                            iXBRL Content Preview
                          </h4>
                          <div className="bg-muted rounded-md p-4 overflow-auto max-h-64">
                            <pre className="text-xs font-mono whitespace-pre-wrap" data-testid="text-ixbrl-preview">
                              {reportDetails.ixbrlContent.slice(0, 2000)}
                              {reportDetails.ixbrlContent.length > 2000 && "..."}
                            </pre>
                          </div>
                          {reportDetails.ixbrlHash && (
                            <p className="text-xs text-muted-foreground">
                              Hash: <code className="font-mono">{reportDetails.ixbrlHash}</code>
                            </p>
                          )}
                        </div>
                      )}

                      {reportDetails.signatures && reportDetails.signatures.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <PenTool className="h-4 w-4" />
                            Signatures
                          </h4>
                          <div className="space-y-2">
                            {reportDetails.signatures.map((sig, index) => (
                              <div key={sig.id || index} className="flex items-center justify-between p-3 bg-muted rounded-md" data-testid={`signature-${sig.id || index}`}>
                                <div className="flex items-center gap-3">
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                  <div>
                                    <p className="text-sm font-medium">{sig.signatureAlgorithm}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {sig.signedAt ? format(new Date(sig.signedAt), "MMM d, yyyy HH:mm") : "-"}
                                    </p>
                                  </div>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {sig.verificationStatus || "unverified"}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {reportDetails.auditLog && reportDetails.auditLog.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Audit Log Timeline
                          </h4>
                          <div className="relative pl-6 space-y-4">
                            <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-border" />
                            {reportDetails.auditLog.map((event, index) => (
                              <div key={event.id || index} className="relative" data-testid={`audit-event-${event.id || index}`}>
                                <div className="absolute -left-4 w-3 h-3 rounded-full bg-background border-2 border-primary" />
                                <div className="bg-muted rounded-md p-3">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium">{event.eventType}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {event.timestamp ? format(new Date(event.timestamp), "MMM d, HH:mm") : "-"}
                                    </span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{event.description}</p>
                                  {event.performedBy && (
                                    <p className="text-xs text-muted-foreground mt-1">By: {event.performedBy}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Failed to load report details</p>
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}
      </div>
    </ScrollArea>
  );
}
