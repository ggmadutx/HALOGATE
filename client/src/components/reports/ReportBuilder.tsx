import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useMutation } from "@tanstack/react-query";
import {
  FileText,
  Calendar as CalendarIcon,
  Loader2,
  Download,
  Eye,
  FileSpreadsheet,
  BarChart3,
  FileCheck,
  AlertTriangle,
  Users,
  BookOpen,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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

const reportTypes = [
  {
    value: "compliance_summary",
    label: "Compliance Summary",
    icon: BarChart3,
    description: "Overall compliance status, scores, and trends",
  },
  {
    value: "dsar_status",
    label: "DSAR Status Report",
    icon: FileCheck,
    description: "Data subject access request statistics and SLA compliance",
  },
  {
    value: "training_progress",
    label: "Training Progress",
    icon: BookOpen,
    description: "Employee training completion rates and certifications",
  },
  {
    value: "incident_report",
    label: "Incident Report",
    icon: AlertTriangle,
    description: "Security incidents, breaches, and remediation status",
  },
  {
    value: "audit_log",
    label: "Audit Log Export",
    icon: FileText,
    description: "System activity and access logs for audit purposes",
  },
];

const filterOptions = {
  compliance_summary: [
    { id: "gdpr", label: "GDPR Compliance" },
    { id: "ccpa", label: "CCPA Compliance" },
    { id: "mica", label: "MiCA Compliance" },
    { id: "dora", label: "DORA Compliance" },
    { id: "scores", label: "Compliance Scores" },
    { id: "risks", label: "Risk Summary" },
  ],
  dsar_status: [
    { id: "access", label: "Access Requests" },
    { id: "erasure", label: "Erasure Requests" },
    { id: "portability", label: "Portability Requests" },
    { id: "pending", label: "Pending Requests" },
    { id: "completed", label: "Completed Requests" },
    { id: "sla", label: "SLA Metrics" },
  ],
  training_progress: [
    { id: "gdpr_training", label: "GDPR Training" },
    { id: "security_awareness", label: "Security Awareness" },
    { id: "data_handling", label: "Data Handling" },
    { id: "completion_rates", label: "Completion Rates" },
    { id: "overdue", label: "Overdue Assignments" },
  ],
  incident_report: [
    { id: "data_breaches", label: "Data Breaches" },
    { id: "security_incidents", label: "Security Incidents" },
    { id: "open_incidents", label: "Open Incidents" },
    { id: "resolved", label: "Resolved Incidents" },
    { id: "response_times", label: "Response Times" },
  ],
  audit_log: [
    { id: "user_actions", label: "User Actions" },
    { id: "data_access", label: "Data Access" },
    { id: "system_changes", label: "System Changes" },
    { id: "authentication", label: "Authentication Events" },
    { id: "api_calls", label: "API Calls" },
  ],
};

const columnOptions = {
  compliance_summary: [
    { id: "control_id", label: "Control ID" },
    { id: "control_name", label: "Control Name" },
    { id: "status", label: "Status" },
    { id: "implementation_date", label: "Implementation Date" },
    { id: "last_assessment", label: "Last Assessment" },
    { id: "risk_level", label: "Risk Level" },
    { id: "owner", label: "Owner" },
  ],
  dsar_status: [
    { id: "ticket_number", label: "Ticket Number" },
    { id: "requester_name", label: "Requester Name" },
    { id: "request_type", label: "Request Type" },
    { id: "status", label: "Status" },
    { id: "created_date", label: "Created Date" },
    { id: "deadline", label: "Deadline" },
    { id: "sla_status", label: "SLA Status" },
    { id: "assigned_to", label: "Assigned To" },
  ],
  training_progress: [
    { id: "employee_name", label: "Employee Name" },
    { id: "department", label: "Department" },
    { id: "module_name", label: "Module Name" },
    { id: "status", label: "Status" },
    { id: "completion_date", label: "Completion Date" },
    { id: "score", label: "Score" },
  ],
  incident_report: [
    { id: "incident_id", label: "Incident ID" },
    { id: "title", label: "Title" },
    { id: "severity", label: "Severity" },
    { id: "status", label: "Status" },
    { id: "reported_date", label: "Reported Date" },
    { id: "resolved_date", label: "Resolved Date" },
    { id: "impact", label: "Impact" },
  ],
  audit_log: [
    { id: "timestamp", label: "Timestamp" },
    { id: "user", label: "User" },
    { id: "action", label: "Action" },
    { id: "resource_type", label: "Resource Type" },
    { id: "resource_name", label: "Resource Name" },
    { id: "ip_address", label: "IP Address" },
  ],
};

const reportBuilderSchema = z
  .object({
    reportType: z.string().min(1, "Please select a report type"),
    format: z.enum(["pdf", "csv", "excel"]),
    dateFrom: z.date().optional(),
    dateTo: z.date().optional(),
    filters: z.array(z.string()).default([]),
    columns: z.array(z.string()).default([]),
  })
  .refine(
    (data) => {
      if (data.dateFrom && data.dateTo) {
        return data.dateTo >= data.dateFrom;
      }
      return true;
    },
    {
      message: "End date must be on or after the start date",
      path: ["dateTo"],
    },
  );

type ReportBuilderFormValues = z.infer<typeof reportBuilderSchema>;

interface PreviewData {
  reportType: string;
  format: string;
  dateRange: { from?: Date; to?: Date };
  filters: string[];
  estimatedRecords: number;
  estimatedSize: string;
  summary?: Record<string, any>;
}

export default function ReportBuilder() {
  const { toast } = useToast();
  const [dateFromOpen, setDateFromOpen] = useState(false);
  const [dateToOpen, setDateToOpen] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);

  const form = useForm<ReportBuilderFormValues>({
    resolver: zodResolver(reportBuilderSchema),
    defaultValues: {
      reportType: "",
      format: "pdf",
      filters: [],
      columns: [],
    },
  });

  const selectedReportType = form.watch("reportType");
  const currentFilters = filterOptions[selectedReportType as keyof typeof filterOptions] || [];
  const currentColumns = columnOptions[selectedReportType as keyof typeof columnOptions] || [];

  const generateReportMutation = useMutation({
    mutationFn: async (data: ReportBuilderFormValues) => {
      return apiRequest("POST", "/api/reports/generate", {
        reportType: data.reportType,
        format: data.format,
        filters: data.filters,
        columns: data.columns,
        dateRange: {
          from: data.dateFrom?.toISOString(),
          to: data.dateTo?.toISOString(),
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      toast({
        title: "Report Generation Started",
        description: "Your report is being generated. Check the Reports tab for download.",
      });
      setPreviewData(null);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate report.",
        variant: "destructive",
      });
    },
  });

  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const handlePreview = async () => {
    const values = form.getValues();
    if (!values.reportType) {
      toast({
        title: "Select Report Type",
        description: "Please select a report type to preview.",
        variant: "destructive",
      });
      return;
    }

    if (values.dateFrom && values.dateTo && values.dateTo < values.dateFrom) {
      toast({
        title: "Invalid Date Range",
        description: "End date must be on or after the start date.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingPreview(true);
    try {
      const params = new URLSearchParams({
        reportType: values.reportType,
      });
      if (values.dateFrom) params.append("dateFrom", values.dateFrom.toISOString());
      if (values.dateTo) params.append("dateTo", values.dateTo.toISOString());
      values.filters.forEach((f) => params.append("filters", f));

      const response = await fetch(`/api/reports/preview?${params.toString()}`, {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Failed to fetch preview");

      const data = await response.json();
      setPreviewData({
        reportType: values.reportType,
        format: values.format,
        dateRange: { from: values.dateFrom, to: values.dateTo },
        filters: values.filters,
        estimatedRecords: data.estimatedRecords || 0,
        estimatedSize: data.estimatedSize || "0 KB",
        summary: data.summary,
      });
    } catch (error) {
      toast({
        title: "Preview Error",
        description: "Failed to generate preview.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const onSubmit = (data: ReportBuilderFormValues) => {
    if (data.dateFrom && data.dateTo && data.dateTo < data.dateFrom) {
      toast({
        title: "Invalid Date Range",
        description: "End date must be on or after the start date.",
        variant: "destructive",
      });
      return;
    }
    generateReportMutation.mutate(data);
  };

  const getReportTypeIcon = (type: string) => {
    const reportType = reportTypes.find((r) => r.value === type);
    if (!reportType) return FileText;
    return reportType.icon;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Build Custom Report
              </CardTitle>
              <CardDescription>
                Select a report type, configure filters, and generate your custom compliance report
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="reportType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Report Type</FormLabel>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {reportTypes.map((type) => {
                            const Icon = type.icon;
                            const isSelected = field.value === type.value;
                            return (
                              <div
                                key={type.value}
                                onClick={() => {
                                  field.onChange(type.value);
                                  form.setValue("filters", []);
                                  form.setValue("columns", []);
                                }}
                                className={`p-4 border rounded-md cursor-pointer transition-colors ${
                                  isSelected
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover-elevate"
                                }`}
                                data-testid={`report-type-${type.value}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon
                                    className={`w-5 h-5 mt-0.5 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                  />
                                  <div>
                                    <p className="font-medium">{type.label}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {type.description}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                              <SelectItem value="pdf">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4" />
                                  PDF
                                </div>
                              </SelectItem>
                              <SelectItem value="csv">
                                <div className="flex items-center gap-2">
                                  <FileSpreadsheet className="w-4 h-4" />
                                  CSV
                                </div>
                              </SelectItem>
                              <SelectItem value="excel">
                                <div className="flex items-center gap-2">
                                  <FileSpreadsheet className="w-4 h-4" />
                                  Excel
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dateFrom"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date From</FormLabel>
                          <Popover open={dateFromOpen} onOpenChange={setDateFromOpen}>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className="justify-start text-left font-normal"
                                  data-testid="button-date-from"
                                >
                                  <CalendarIcon className="w-4 h-4 mr-2" />
                                  {field.value ? format(field.value, "PPP") : "Select date"}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={(date) => {
                                  field.onChange(date);
                                  setDateFromOpen(false);
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dateTo"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date To</FormLabel>
                          <Popover open={dateToOpen} onOpenChange={setDateToOpen}>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className="justify-start text-left font-normal"
                                  data-testid="button-date-to"
                                >
                                  <CalendarIcon className="w-4 h-4 mr-2" />
                                  {field.value ? format(field.value, "PPP") : "Select date"}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={(date) => {
                                  field.onChange(date);
                                  setDateToOpen(false);
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </FormItem>
                      )}
                    />
                  </div>

                  {selectedReportType && currentFilters.length > 0 && (
                    <FormField
                      control={form.control}
                      name="filters"
                      render={() => (
                        <FormItem>
                          <FormLabel>Data Filters</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                            {currentFilters.map((filter) => (
                              <FormField
                                key={filter.id}
                                control={form.control}
                                name="filters"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(filter.id)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, filter.id]);
                                          } else {
                                            field.onChange(current.filter((v) => v !== filter.id));
                                          }
                                        }}
                                        data-testid={`checkbox-filter-${filter.id}`}
                                      />
                                    </FormControl>
                                    <Label className="text-sm font-normal cursor-pointer">
                                      {filter.label}
                                    </Label>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />
                  )}

                  {selectedReportType && currentColumns.length > 0 && (
                    <FormField
                      control={form.control}
                      name="columns"
                      render={() => (
                        <FormItem>
                          <FormLabel>Columns to Include</FormLabel>
                          <p className="text-sm text-muted-foreground mb-2">
                            Select which data columns to include in the report
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2 p-3 border rounded-md">
                            {currentColumns.map((column) => (
                              <FormField
                                key={column.id}
                                control={form.control}
                                name="columns"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(column.id)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, column.id]);
                                          } else {
                                            field.onChange(current.filter((v) => v !== column.id));
                                          }
                                        }}
                                        data-testid={`checkbox-column-${column.id}`}
                                      />
                                    </FormControl>
                                    <Label className="text-sm font-normal cursor-pointer">
                                      {column.label}
                                    </Label>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                form.setValue(
                                  "columns",
                                  currentColumns.map((c) => c.id),
                                )
                              }
                              data-testid="button-select-all-columns"
                            >
                              Select All
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => form.setValue("columns", [])}
                              data-testid="button-clear-columns"
                            >
                              Clear
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="flex items-center gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePreview}
                      disabled={isLoadingPreview || generateReportMutation.isPending}
                      aria-disabled={isLoadingPreview || generateReportMutation.isPending}
                      data-testid="button-preview"
                    >
                      {isLoadingPreview ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Eye className="w-4 h-4 mr-2" />
                      )}
                      Preview
                    </Button>
                    <Button
                      type="submit"
                      disabled={generateReportMutation.isPending || isLoadingPreview}
                      aria-disabled={generateReportMutation.isPending || isLoadingPreview}
                      data-testid="button-generate"
                    >
                      {generateReportMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2" />
                          Generate Report
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Report Preview
              </CardTitle>
              <CardDescription>Review your report configuration before generating</CardDescription>
            </CardHeader>
            <CardContent>
              {previewData ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
                    {(() => {
                      const Icon = getReportTypeIcon(previewData.reportType);
                      return <Icon className="w-8 h-8 text-primary" />;
                    })()}
                    <div>
                      <p className="font-medium">
                        {reportTypes.find((r) => r.value === previewData.reportType)?.label}
                      </p>
                      <Badge size="sm" variant="secondary">
                        {previewData.format.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date Range:</span>
                      <span>
                        {previewData.dateRange.from
                          ? format(previewData.dateRange.from, "MMM d, yyyy")
                          : "Start"}
                        {" - "}
                        {previewData.dateRange.to
                          ? format(previewData.dateRange.to, "MMM d, yyyy")
                          : "Present"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Est. Records:</span>
                      <span>{previewData.estimatedRecords}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Est. Size:</span>
                      <span>{previewData.estimatedSize}</span>
                    </div>
                  </div>

                  {previewData.filters.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Included Sections:</p>
                      <div className="flex flex-wrap gap-1">
                        {previewData.filters.map((filter) => (
                          <Badge key={filter} variant="outline" size="sm">
                            {currentFilters.find((f) => f.id === filter)?.label || filter}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewData.summary && Object.keys(previewData.summary).length > 0 && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium mb-2">Data Summary:</p>
                      <div className="space-y-1 text-sm">
                        {Object.entries(previewData.summary).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-muted-foreground capitalize">
                              {key
                                .replace(/([A-Z])/g, " $1")
                                .replace(/_/g, " ")
                                .trim()}
                              :
                            </span>
                            <span className="font-medium">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Configure your report and click Preview</p>
                  <p className="text-sm">to see the estimated output</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
