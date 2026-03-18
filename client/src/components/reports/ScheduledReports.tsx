import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Clock,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit,
  Loader2,
  CheckCircle,
  XCircle,
  Calendar,
  FileText,
  Mail,
  BarChart3,
  FileCheck,
  AlertTriangle,
  BookOpen,
  History,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
  FormDescription,
} from "@/components/ui/form";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ScheduledReport, ReportRunHistory } from "@shared/schema";

const reportTypes = [
  { value: "compliance_summary", label: "Compliance Summary", icon: BarChart3 },
  { value: "dsar_status", label: "DSAR Status", icon: FileCheck },
  { value: "training_progress", label: "Training Progress", icon: BookOpen },
  { value: "incident_report", label: "Incident Report", icon: AlertTriangle },
  { value: "audit_log", label: "Audit Log", icon: FileText },
];

const scheduleOptions = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
];

const formatOptions = [
  { value: "pdf", label: "PDF" },
  { value: "csv", label: "CSV" },
  { value: "excel", label: "Excel" },
];

const scheduledReportSchema = z.object({
  name: z.string().min(1, "Name is required"),
  reportType: z.enum(["compliance_summary", "dsar_status", "training_progress", "incident_report", "audit_log"]),
  schedule: z.enum(["daily", "weekly", "monthly", "quarterly"]),
  recipients: z.string().min(1, "At least one recipient email is required"),
  format: z.enum(["pdf", "csv", "excel"]),
});

type ScheduledReportFormValues = z.infer<typeof scheduledReportSchema>;

function StatusBadge({ status }: { status: string | null }) {
  switch (status) {
    case "completed":
      return (
        <Badge variant="default" className="bg-green-600/20 text-green-400 border-green-600/30">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </Badge>
      );
    case "running":
      return (
        <Badge variant="default" className="bg-blue-600/20 text-blue-400 border-blue-600/30">
          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
          Running
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="destructive">
          <XCircle className="w-3 h-3 mr-1" />
          Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          <Clock className="w-3 h-3 mr-1" />
          Pending
        </Badge>
      );
  }
}

function ReportTypeIcon({ type }: { type: string }) {
  const reportType = reportTypes.find(r => r.value === type);
  if (!reportType) return <FileText className="w-5 h-5" />;
  const Icon = reportType.icon;
  return <Icon className="w-5 h-5" />;
}

function RunHistoryPanel({ scheduledReportId }: { scheduledReportId: number }) {
  const { data: history, isLoading } = useQuery<ReportRunHistory[]>({
    queryKey: ["/api/reports/scheduled", scheduledReportId, "history"],
  });

  if (isLoading) {
    return (
      <div className="p-4 flex justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm">
        No run history yet
      </div>
    );
  }

  return (
    <div className="p-4 space-y-2">
      {history.slice(0, 5).map((run) => (
        <div key={run.id} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
          <div className="flex items-center gap-2">
            <StatusBadge status={run.status} />
            {run.startedAt && (
              <span className="text-muted-foreground">
                {format(new Date(run.startedAt), "MMM d, yyyy HH:mm")}
              </span>
            )}
          </div>
          <span className="text-muted-foreground">
            {run.recordCount ? `${run.recordCount} records` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ScheduledReports() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<ScheduledReport | null>(null);
  const [expandedReports, setExpandedReports] = useState<Set<number>>(new Set());

  const { data: scheduledReportsRaw, isLoading } = useQuery<any>({
    queryKey: ["/api/reports/scheduled"],
  });
  const scheduledReports: ScheduledReport[] = Array.isArray(scheduledReportsRaw) ? scheduledReportsRaw : (scheduledReportsRaw?.data ?? []);

  const form = useForm<ScheduledReportFormValues>({
    resolver: zodResolver(scheduledReportSchema),
    defaultValues: {
      name: "",
      reportType: "compliance_summary",
      schedule: "weekly",
      recipients: "",
      format: "pdf",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ScheduledReportFormValues) => {
      const payload = {
        ...data,
        recipients: data.recipients.split(",").map(e => e.trim()).filter(Boolean),
      };
      if (editingReport) {
        return apiRequest("PATCH", `/api/reports/scheduled/${editingReport.id}`, payload);
      }
      return apiRequest("POST", "/api/reports/scheduled", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/scheduled"] });
      setIsDialogOpen(false);
      setEditingReport(null);
      form.reset();
      toast({
        title: editingReport ? "Schedule Updated" : "Schedule Created",
        description: editingReport
          ? "The scheduled report has been updated."
          : "Your report has been scheduled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save scheduled report.",
        variant: "destructive",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/reports/scheduled/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/scheduled"] });
    },
  });

  const runNowMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/reports/scheduled/${id}/run`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/scheduled"] });
      toast({
        title: "Report Started",
        description: "The report is being generated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to run report.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/reports/scheduled/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/scheduled"] });
      toast({
        title: "Deleted",
        description: "The scheduled report has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete scheduled report.",
        variant: "destructive",
      });
    },
  });

  const openEditDialog = (report: ScheduledReport) => {
    setEditingReport(report);
    form.reset({
      name: report.name,
      reportType: report.reportType as any,
      schedule: report.schedule as any,
      recipients: report.recipients?.join(", ") || "",
      format: (report.format || "pdf") as any,
    });
    setIsDialogOpen(true);
  };

  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedReports);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedReports(newExpanded);
  };

  const onSubmit = (data: ScheduledReportFormValues) => {
    createMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Scheduled Reports</h2>
          <p className="text-sm text-muted-foreground">
            Automate report generation on daily, weekly, monthly, or quarterly basis
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingReport(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button
              data-testid="button-add-schedule"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingReport ? "Edit Scheduled Report" : "Schedule New Report"}
              </DialogTitle>
              <DialogDescription>
                Configure automated report generation and delivery
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Schedule Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Weekly Compliance Report"
                          data-testid="input-schedule-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="reportType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Report Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-report-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {reportTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                <div className="flex items-center gap-2">
                                  <type.icon className="w-4 h-4" />
                                  <span>{type.label}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="schedule"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-schedule">
                              <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {scheduleOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Export Format</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-format">
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {formatOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="recipients"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipients</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="email1@company.com, email2@company.com"
                          data-testid="input-recipients"
                        />
                      </FormControl>
                      <FormDescription>
                        Separate multiple emails with commas
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-save-schedule"
                  >
                    {createMutation.isPending && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    {editingReport ? "Update Schedule" : "Create Schedule"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Active Schedules
          </CardTitle>
          <CardDescription>
            Manage your automated report generation schedules
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!scheduledReports || scheduledReports.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No scheduled reports</p>
              <p className="text-sm">Click "Add Schedule" to automate your first report</p>
            </div>
          ) : (
            <div className="space-y-3">
              {scheduledReports.map((report) => (
                <Collapsible
                  key={report.id}
                  open={expandedReports.has(report.id)}
                  onOpenChange={() => toggleExpanded(report.id)}
                >
                  <div className="border rounded-md">
                    <div className="flex items-center justify-between p-4 gap-4">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <ReportTypeIcon type={report.reportType} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium truncate">{report.name}</p>
                            <Badge size="sm" variant="outline">
                              {reportTypes.find(r => r.value === report.reportType)?.label}
                            </Badge>
                            <Badge size="sm" variant="secondary">
                              {scheduleOptions.find(s => s.value === report.schedule)?.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {report.recipients?.length || 0} recipient(s)
                            </span>
                            {report.nextRun && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Next: {format(new Date(report.nextRun), "MMM d, yyyy")}
                              </span>
                            )}
                            {report.lastRun && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Last: {format(new Date(report.lastRun), "MMM d, yyyy")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={report.isActive ?? true}
                          onCheckedChange={(checked) =>
                            toggleActiveMutation.mutate({ id: report.id, isActive: checked })
                          }
                          data-testid={`switch-active-${report.id}`}
                        />
                        <CollapsibleTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-history-${report.id}`}
                           aria-label="Action">
                            <History className="w-4 h-4" />
                          </Button>
                        </CollapsibleTrigger>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Action" onClick={() => runNowMutation.mutate(report.id)}
                          disabled={runNowMutation.isPending}
                          data-testid={`button-run-${report.id}`}
                        >
                          {runNowMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Action" onClick={() => openEditDialog(report)}
                          data-testid={`button-edit-${report.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Action" onClick={() => deleteMutation.mutate(report.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${report.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CollapsibleContent>
                      <div className="border-t">
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted/30">
                          <History className="w-4 h-4" />
                          <span className="text-sm font-medium">Run History</span>
                        </div>
                        <RunHistoryPanel scheduledReportId={report.id} />
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
