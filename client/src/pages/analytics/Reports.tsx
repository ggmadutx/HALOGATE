import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  FileText,
  Plus,
  Download,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  FileCheck,
  AlertTriangle,
  BarChart3,
  Shield,
  Trash2,
  Calendar as CalendarIcon,
  Wrench,
  CalendarClock,
  ArrowRight,
  Building2,
  Landmark,
  Blocks,
} from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Report } from "@shared/schema";
import ReportBuilder from "@/components/reports/ReportBuilder";
import ScheduledReports from "@/components/reports/ScheduledReports";

const reportTypes = [
  {
    value: "executive_summary",
    label: "Executive Summary",
    icon: BarChart3,
    description: "KPIs, compliance scores, risk overview",
  },
  {
    value: "audit_report",
    label: "Audit Report",
    icon: FileCheck,
    description: "Detailed compliance status, findings, recommendations",
  },
  {
    value: "dsar_summary",
    label: "DSAR Summary",
    icon: FileText,
    description: "Request statistics, completion rates, response times",
  },
  {
    value: "incident_report",
    label: "Incident Report",
    icon: AlertTriangle,
    description: "Security incidents, remediation status",
  },
];

const sectionOptions = [
  { id: "kpis", label: "Key Performance Indicators" },
  { id: "compliance_scores", label: "Compliance Scores" },
  { id: "risk_overview", label: "Risk Overview" },
  { id: "dsar_stats", label: "DSAR Statistics" },
  { id: "incidents", label: "Incident Summary" },
  { id: "recommendations", label: "Recommendations" },
];

const reportFormSchema = z.object({
  name: z.string().min(1, "Report name is required"),
  type: z.string().min(1, "Report type is required"),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  sections: z.array(z.string()).default([]),
});

type ReportFormValues = z.infer<typeof reportFormSchema>;

function StatusBadge({ status }: { status: string | null }) {
  switch (status) {
    case "completed":
      return (
        <Badge variant="default" className="bg-green-600/20 text-green-400 border-green-600/30">
          {" "}
          <CheckCircle className="w-3 h-3 mr-1" /> Completed
        </Badge>
      );
    case "generating":
      return (
        <Badge variant="default" className="bg-blue-600/20 text-blue-400 border-blue-600/30">
          {" "}
          <Loader2 className="w-3 h-3 mr-1 animate-spin" /> Generating
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="destructive">
          {" "}
          <XCircle className="w-3 h-3 mr-1" /> Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          {" "}
          <Clock className="w-3 h-3 mr-1" /> Draft
        </Badge>
      );
  }
}

function ReportTypeIcon({ type }: { type: string | null }) {
  const reportType = reportTypes.find((r) => r.value === type);
  if (!reportType) return <FileText className="w-5 h-5" />;
  const Icon = reportType.icon;
  return <Icon className="w-5 h-5" />;
}

function GeneratedReportsTab() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dateFromOpen, setDateFromOpen] = useState(false);
  const [dateToOpen, setDateToOpen] = useState(false);

  const {
    data: reportsData,
    isLoading,
    isError,
  } = useQuery<{ data: Report[] }>({
    queryKey: ["/api/reports"],
  });

  const reports = Array.isArray(reportsData?.data) ? reportsData.data : [];

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      name: "",
      type: "",
      sections: ["kpis", "compliance_scores", "risk_overview"],
    },
  });

  const createReportMutation = useMutation({
    mutationFn: async (data: ReportFormValues) => {
      return apiRequest("POST", "/api/reports", {
        name: data.name,
        type: data.type,
        parameters: {
          dateFrom: data.dateFrom?.toISOString(),
          dateTo: data.dateTo?.toISOString(),
          sections: data.sections,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Report Created",
        description: "Your report has been created successfully.",
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.message || error?.error || "Failed to create report. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const generateReportMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/reports/${id}/generate`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      toast({
        title: "Report Generated",
        description: "Your PDF report has been generated and is ready for download.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate report.",
        variant: "destructive",
      });
    },
  });

  const deleteReportMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/reports/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      toast({
        title: "Report Deleted",
        description: "The report has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete report.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ReportFormValues) => {
    createReportMutation.mutate(data);
  };

  const handleDownload = (id: number, name: string) => {
    const link = document.createElement("a");
    link.href = `/api/reports/${id}/download`;
    link.download = `${name}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        {" "}
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />{" "}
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
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-end">
        {" "}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-generate-report">
              {" "}
              <Plus className="w-4 h-4 mr-2" /> Generate Report
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-lg">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Generate New Report</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Create a new compliance report with customizable sections and date range
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Report Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="Q4 2024 Executive Summary"
                          data-testid="input-report-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Report Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-report-type">
                            {" "}
                            <SelectValue placeholder="Select report type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {reportTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <type.icon className="w-4 h-4" /> <span>{type.label}</span>{" "}
                              </div>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="dateFrom"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        {" "}
                        <FormLabel>Date From</FormLabel>{" "}
                        <Popover open={dateFromOpen} onOpenChange={setDateFromOpen}>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className="justify-start text-left font-normal"
                                data-testid="button-date-from"
                              >
                                {" "}
                                <CalendarIcon className="w-4 h-4 mr-2" />{" "}
                                {field.value ? format(field.value, "PPP") : "Pick a date"}
                              </Button>{" "}
                            </FormControl>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                field.onChange(date);
                                setDateFromOpen(false);
                              }}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="dateTo"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        {" "}
                        <FormLabel>Date To</FormLabel>{" "}
                        <Popover open={dateToOpen} onOpenChange={setDateToOpen}>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className="justify-start text-left font-normal"
                                data-testid="button-date-to"
                              >
                                {" "}
                                <CalendarIcon className="w-4 h-4 mr-2" />{" "}
                                {field.value ? format(field.value, "PPP") : "Pick a date"}
                              </Button>{" "}
                            </FormControl>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                field.onChange(date);
                                setDateToOpen(false);
                              }}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <FormField
                  control={form.control}
                  name="sections"
                  render={() => (
                    <FormItem>
                      {" "}
                      <FormLabel>Include Sections</FormLabel>{" "}
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {" "}
                        {sectionOptions.map((section) => (
                          <FormField
                            key={section.id}
                            control={form.control}
                            name="sections"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <Checkbox
                                    checked={field.value?.includes(section.id)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || [];
                                      if (checked) {
                                        field.onChange([...current, section.id]);
                                      } else {
                                        field.onChange(current.filter((v) => v !== section.id));
                                      }
                                    }}
                                    data-testid={`checkbox-section-${section.id}`}
                                  />{" "}
                                </FormControl>{" "}
                                <Label className="text-sm font-normal cursor-pointer">
                                  {" "}
                                  {section.label}
                                </Label>{" "}
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>{" "}
                    </FormItem>
                  )}
                />{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    type="submit"
                    disabled={createReportMutation.isPending}
                    data-testid="button-submit-report"
                  >
                    {" "}
                    {createReportMutation.isPending && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    Create Report
                  </Button>{" "}
                </DialogFooter>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Total Reports</CardDescription>{" "}
            <CardTitle className="text-3xl" data-testid="text-total-reports">
              {" "}
              {reports?.length || 0}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Completed</CardDescription>{" "}
            <CardTitle className="text-3xl text-green-500" data-testid="text-completed-reports">
              {" "}
              {reports?.filter((r) => r.status === "completed").length || 0}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Generating</CardDescription>{" "}
            <CardTitle className="text-3xl text-blue-500" data-testid="text-generating-reports">
              {" "}
              {reports?.filter((r) => r.status === "generating").length || 0}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Draft</CardDescription>{" "}
            <CardTitle className="text-3xl text-muted-foreground" data-testid="text-draft-reports">
              {" "}
              {reports?.filter((r) => r.status === "draft").length || 0}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="w-5 h-5" /> Generated Reports
              </CardTitle>{" "}
              <CardDescription>
                Manage your compliance reports — generate, review, and export reports for auditors
                and leadership
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {!reports || reports.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No reports generated yet</p>{" "}
              <p className="text-sm">Click "Generate Report" to create your first report</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Report</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Created</TableHead>{" "}
                  <TableHead>Generated</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {reports.map((report) => (
                  <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <ReportTypeIcon type={report.type} />{" "}
                        <span className="font-medium">{report.name}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {reportTypes.find((r) => r.value === report.type)?.label || report.type}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <StatusBadge status={report.status} />{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {report.createdAt ? format(new Date(report.createdAt), "MMM d, yyyy") : "-"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {report.generatedAt
                        ? format(new Date(report.generatedAt), "MMM d, yyyy HH:mm")
                        : "-"}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <div className="flex items-center justify-end gap-2">
                        {" "}
                        {report.status === "draft" && (
                          <Button
                            size="sm"
                            onClick={() => generateReportMutation.mutate(report.id)}
                            disabled={generateReportMutation.isPending}
                            data-testid={`button-generate-${report.id}`}
                          >
                            {" "}
                            {generateReportMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                {" "}
                                <Shield className="w-4 h-4 mr-1" /> Generate
                              </>
                            )}
                          </Button>
                        )}
                        {report.status === "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownload(report.id, report.name)}
                            data-testid={`button-download-${report.id}`}
                          >
                            {" "}
                            <Download className="w-4 h-4 mr-1" /> Download
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteReportMutation.mutate(report.id)}
                          disabled={deleteReportMutation.isPending}
                          data-testid={`button-delete-${report.id}`}
                        >
                          {" "}
                          <Trash2 className="w-4 h-4" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

const complianceReportTypes = [
  {
    type: "iso-soa",
    title: "ISO 27001 Statement of Applicability",
    description: "Control-by-control status with evidence references",
    icon: Shield,
    endpoint: "/api/reports/generate/iso-soa",
  },
  {
    type: "dora-summary",
    title: "DORA Compliance Summary",
    description: "ICT risk, incident management, oversight coverage",
    icon: Building2,
    endpoint: "/api/reports/generate/dora-summary",
  },
  {
    type: "mica-readiness",
    title: "MiCA Readiness Assessment",
    description: "Token requirements, CASP conditions, obligations",
    icon: Landmark,
    endpoint: "/api/reports/generate/mica-readiness",
  },
  {
    type: "executive-posture",
    title: "Executive Compliance Posture",
    description: "Cross-framework summary with overall scores",
    icon: BarChart3,
    endpoint: "/api/reports/generate/executive-posture",
  },
  {
    type: "attestation-certificate",
    title: "Blockchain Attestation Certificate",
    description: "Merkle tree proofs and anchoring certificates",
    icon: Blocks,
    endpoint: "/api/reports/generate/attestation-certificate",
  },
];

function ComplianceReportCard({ report }: { report: (typeof complianceReportTypes)[number] }) {
  const { toast } = useToast();
  const [wasGenerated, setWasGenerated] = useState(false);
  const Icon = report.icon;

  const mutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", report.endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      setWasGenerated(true);
      toast({
        title: "Report Generated",
        description: `${report.title} generated successfully`,
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.message || error?.error || "Failed to generate report. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  return (
    <Card data-testid={`card-compliance-${report.type}`}>
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted">
            {" "}
            <Icon className="w-5 h-5" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <CardTitle className="text-sm font-medium leading-tight">{report.title}</CardTitle>{" "}
          </div>{" "}
        </div>{" "}
        <CardDescription className="text-xs mt-2">{report.description}</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="pt-0">
        {" "}
        <div className="space-y-2">
          {" "}
          <Button
            className="w-full"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            data-testid={`button-generate-${report.type}`}
          >
            {" "}
            {mutation.isPending ? (
              <>
                {" "}
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...
              </>
            ) : (
              <>
                {" "}
                <FileCheck className="w-4 h-4 mr-2" /> Generate Report
              </>
            )}
          </Button>{" "}
          {wasGenerated && (
            <p className="text-xs text-center text-muted-foreground">
              {" "}
              Generated — view in the Generated Reports tab
            </p>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ComplianceReportsTab() {
  return (
    <div className="space-y-6">
      {" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <FileCheck className="w-5 h-5" /> Compliance Reports
          </CardTitle>{" "}
          <CardDescription>
            One-click generation of audit-ready compliance reports — create board reports,
            regulatory filings, and certification documentation
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {complianceReportTypes.map((report) => (
              <ComplianceReportCard key={report.type} report={report} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function Reports() {
  return (
    <div className="space-y-6">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold">Reports</h1>{" "}
        <p className="text-muted-foreground">
          Generate, customize, and schedule compliance reports
        </p>{" "}
      </div>{" "}
      <Tabs defaultValue="generated" className="space-y-6">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="generated" data-testid="tab-generated">
            {" "}
            <FileText className="w-4 h-4 mr-2" /> Generated Reports
          </TabsTrigger>{" "}
          <TabsTrigger value="builder" data-testid="tab-builder">
            {" "}
            <Wrench className="w-4 h-4 mr-2" /> Report Builder
          </TabsTrigger>{" "}
          <TabsTrigger value="compliance" data-testid="tab-compliance">
            {" "}
            <FileCheck className="w-4 h-4 mr-2" /> Compliance Reports
          </TabsTrigger>{" "}
          <TabsTrigger value="scheduled" data-testid="tab-scheduled">
            {" "}
            <CalendarClock className="w-4 h-4 mr-2" /> Scheduled Reports
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="generated">
          {" "}
          <GeneratedReportsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="builder">
          {" "}
          <ReportBuilder />{" "}
        </TabsContent>{" "}
        <TabsContent value="compliance">
          {" "}
          <ComplianceReportsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="scheduled">
          {" "}
          <ScheduledReports />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related compliance tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/maturity-assessment">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-maturity-assessment"
              >
                {" "}
                <div>
                  <p className="font-medium">Compliance Analytics</p>
                  <p className="text-sm text-muted-foreground">
                    View your maturity assessment scores and track improvement over time
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-readiness">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-readiness"
              >
                {" "}
                <div>
                  <p className="font-medium">Audit Readiness</p>
                  <p className="text-sm text-muted-foreground">
                    Check your controls and evidence status before scheduling an audit
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-package-export">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-export"
              >
                {" "}
                <div>
                  <p className="font-medium">Audit Package Export</p>
                  <p className="text-sm text-muted-foreground">
                    Bundle evidence and controls into auditor-ready packages
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/certification-tracking">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-certification"
              >
                {" "}
                <div>
                  <p className="font-medium">Certification Tracking</p>
                  <p className="text-sm text-muted-foreground">
                    Monitor certification status, renewal dates, and compliance coverage
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
